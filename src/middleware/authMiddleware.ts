import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest";
import { config } from "dotenv";

config();

export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided" });
        }

        const token = authHeader.split(" ")[1];
        const secret = process.env.JWT_SECRET || "default_secret";

        const decoded = jwt.verify(token, secret) as { id: string; email: string };
        req.user = decoded;

        next();
    } catch (error) {
        res.status(401).json({ message: "Unauthorized" });
    }
};
