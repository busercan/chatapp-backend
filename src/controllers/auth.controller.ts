import { Request, Response } from "express";
import authService from "../services/auth.service";

export class AuthController {

    async register(req: Request, res: Response) {
        const result = await authService.register(req.body);
        res.status(result.error ? 400 : 201).json(result);
    }

    async verifyEmail(req: Request, res: Response) {
        const { code } = req.body;
        if (!code) {
            return res.status(400).json({ error: true, message: "userId and code are required", data: null });
        }
        const result = await authService.verifyEmail(code);
        return res.status(result.error ? 400 : 200).json(result);
    }

    async login(req: Request, res: Response) {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        res.status(result.error ? 401 : 200).json(result);
    }

    async forgetPassword(req: Request, res: Response) {
        const { email } = req.body;
        const result = await authService.forgetPassword(email);
        res.status(result.error ? 400 : 200).json(result);
    }

    async resetPassword(req: Request, res: Response) {
        const { token, newPassword } = req.body;
        const result = await authService.resetPassword(token, newPassword);
        res.status(result.error ? 400 : 200).json(result);
    }
}

export default new AuthController();
