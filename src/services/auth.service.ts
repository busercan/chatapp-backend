import userRepository from "../repositories/user.repository";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { IUser } from "../models/User";
import { config } from "dotenv";
import { sendTokenMail , sendVerificationEmail } from "../middleware/nodemailler";
import { ServiceResponse } from "../utils/ServiceResponse";
import { randomInt } from "crypto";

config();

class AuthService {
    private generateVerificationCode() {
        const code = crypto.randomUUID(); 
        const expires = new Date( Date.now() + 1000 * 60 * 60); 
        return { code, expires };
    }
    private generateToken(user: IUser) { 
        const secret = process.env.JWT_SECRET || "default_secret"; 
        return jwt.sign({ id: user._id, email: user.email }, secret, { expiresIn: "1d" }); 
    }

    private sanitizeUser(user: IUser) {
        if (!user || typeof user.toObject !== "function") return user;
        const { password, resetPasswordToken, resetPasswordExpires, verificationCode, verificationExpires, pendingRequests, sentRequests, friends, ...rest } = user.toObject();
        return rest;
    }

    async register(data: Partial<IUser>): Promise<ServiceResponse<{ user: any } | null>> {
        try {
            const { email, userName, password, fullName, privacyAccepted } = data;
            if (!email || !userName || !password || !fullName)
                return new ServiceResponse(true, "All fields are required", null);

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) return new ServiceResponse(true, "Invalid email format", null);

            if (await userRepository.findByEmail(email))
                return new ServiceResponse(true, "Email already exists", null);

            if (await userRepository.findByUsername(userName))
                return new ServiceResponse(true, "Username already taken", null);

            if(privacyAccepted !== true) {
                return new ServiceResponse(true, "Privacy policy must be accepted", null);
            }
            const agoraUid = Math.floor(100000 + Math.random() * 900000);
            const { code, expires } = this.generateVerificationCode();
            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = await userRepository.create({ email, userName, fullName, password: hashedPassword });
            newUser.verificationCode = code;
            newUser.verificationExpires = expires;
            newUser.isVerified = false;
            newUser.privacyAccepted = privacyAccepted;
            newUser.agoraUid = agoraUid;
            await newUser.save();

            await sendVerificationEmail(email, code);

            return new ServiceResponse(false, "User registered. Verification email sent.", 
                this.sanitizeUser(newUser),
            );
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
        
    }

    async verifyEmail(code: string): Promise<ServiceResponse<null>> {
        try {
            const user = await userRepository.userFindVerificyCode(code);
            if (!user) return new ServiceResponse(true, "Invalid verification code", null);

            if (user.verificationCode !== code) {
                return new ServiceResponse(true, "Invalid verification code", null);
            }

            if (!user.verificationExpires || user.verificationExpires < new Date()) {
                return new ServiceResponse(true, "Verification code expired", null);
            }

            user.isVerified = true;
            user.verificationCode = undefined; 
            await user.save();

            return new ServiceResponse(false, "Email verified successfully", null);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async login(email: string, password: string): Promise<ServiceResponse<{ user: any; token: string } | null>> {
        try {
            const user = await userRepository.findByEmail(email);
            if (!user) return new ServiceResponse(true, "Invalid email or password", null);

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return new ServiceResponse(true, "Invalid email or password", null);
            if (!user.isVerified) return new ServiceResponse(true, "Please verify your email before logging in", null);

            const token = this.generateToken(user);
            return new ServiceResponse(false, "Login successful", {...this.sanitizeUser(user), token });
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async forgetPassword(email: string): Promise<ServiceResponse<{ token: string } | null>> {
        try {
            const user = await userRepository.findByEmail(email);
            if (!user) return new ServiceResponse(true, "Invalid email", null);

            const token = this.generateToken(user);
            user.resetPasswordToken = token;
            user.resetPasswordExpires = new Date(Date.now() + 3600000);
            await user.save();

            await sendTokenMail(user.email, token);

            return new ServiceResponse(false, "Reset link generated", null);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async resetPassword(token: string, newPassword: string): Promise<ServiceResponse<null>> {
        try {
            const user = await userRepository.findByResetPasswordToken(token);
            if (!user) return new ServiceResponse(true, "Invalid token", null);

            if (!user.resetPasswordExpires) return new ServiceResponse(true, "Reset token expiration not set", null);
            if (new Date(user.resetPasswordExpires).getTime() < Date.now())
                return new ServiceResponse(true, "Token expired", null);

            user.password = await bcrypt.hash(newPassword, 10);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;

            await user.save();
            return new ServiceResponse(false, "Password successfully reset", null);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }
}

export default new AuthService();
