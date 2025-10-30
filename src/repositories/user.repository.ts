import { User, IUser } from "../models/User";
import mongoose from "mongoose";

class UserRepository {
    async create(userData: Partial<IUser>): Promise<IUser> {
        const user = new User(userData);
        return await user.save();
    }

    async findAll(): Promise<IUser[]> {
        return await User.find();
    }

    async findById(id: string): Promise<IUser | null> {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await User.findById(id);
    }

    async findByEmail(email: string): Promise<IUser | null> {
        return await User.findOne({ email });
    }

    async findByUsername(userName: string): Promise<IUser | null> {
        return await User.findOne({ userName });
    }

    async findByResetPasswordToken(resetPasswordToken: string): Promise<IUser | null> {
        return await User.findOne({ resetPasswordToken });
    }

    async updateById(id: string, data: Partial<IUser>): Promise<IUser | null> {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await User.findByIdAndUpdate(id, data, { new: true });
    }

    async deleteById(id: string): Promise<IUser | null> {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await User.findByIdAndDelete(id);
    }

    async searchFriend(myid: string, query: String): Promise<IUser[]> {
        return User.find({
        _id: { $ne: myid },
        $or: [
            { userName: { $regex: query, $options: "i" } },
            { email: { $regex: query, $options: "i" } }
        ]
    }).select("_id userName fullName email");;
    }

    async removeUserReferences(userId: string) {
        try {
            await User.updateMany(
                {},
                {
                    $pull: {
                        friends: userId,
                        pendingRequests: userId,
                        sentRequests: userId,
                    },
                }
            );
            console.log(`References to user ${userId} removed`);
        } catch (error) {
            console.error("Error cleaning up user references:", error);
        }
    }

    async userFindVerificyCode(code: string): Promise<IUser | null> {
        return await User.findOne({ verificationCode: code }); 
    }
    async getFriends(userId: string): Promise<string[]> {
        const user = await User.findById(userId).select("friends");
        return user?.friends?.map((f) => f.toString()) || [];
    }

    async getUsersByIds(ids: string[]) {
        return await User.find({ _id: { $in: ids } }).select("_id fullName email lastSeen");
    }
}

export default new UserRepository();
