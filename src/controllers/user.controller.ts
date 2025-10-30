import { Request, Response } from "express";
import userService from "../services/user.service";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest";
import { ServiceResponse } from "../utils/ServiceResponse";

export class UserController {
        
    async getAllUsers(_req: Request, res: Response) {
        const result = await userService.getAllUsers();
        return res.status(result.error ? 500 : 200).json(result);
    }

    async getUserById(req: Request, res: Response) {
        const result = await userService.getUserById(req.params.id);
        return res.status(result.error ? 404 : 200).json(result);
    }

    async updateUser(req: Request, res: Response) {
        const result = await userService.updateUser(req.params.id, req.body);
        return res.status(result.error ? 400 : 200).json(result);
    }

    async deleteUser(req: Request, res: Response) {
        const result = await userService.deleteUser(req.params.id);
        return res.status(result.error ? 404 : 200).json(result);
    }

    async getFriends(req: AuthenticatedRequest, res: Response){
        if (!req.user) return res.status(401).json(ServiceResponse.fail("Unauthorized"));

        const result = await userService.getFriends(req.user.id);
        return res.status(result.error ? 500 : 200).json(result);
    }

    async searchFriend(req: AuthenticatedRequest, res: Response){
        if (!req.user) return res.status(401).json(ServiceResponse.fail("Unauthorized"));

        const query =(req.body.query || req.query.q)?.toString().trim();
        if (!query) return res.status(400).json(ServiceResponse.fail("Search query is required"));

        const result = await userService.searchFriend(req.user.id, query);
        return res.status(result.error ? 500 : 200).json(result);
    }

    async sendRequest(req: AuthenticatedRequest, res: Response){
        if (!req.user) return res.status(401).json(ServiceResponse.fail("Unauthorized"));

        const result = await userService.sendRequest(req.user.id, req.body.id);
        return res.status(result.error ? 400 : 200).json(result);
    }

    async acceptRequest(req: AuthenticatedRequest, res: Response){
        if (!req.user) return res.status(401).json(ServiceResponse.fail("Unauthorized"));

        const result = await userService.acceptRequest(req.user.id, req.body.id);
        return res.status(result.error ? 400 : 200).json(result);
    }

    async rejectRequest(req: AuthenticatedRequest, res: Response){
        if (!req.user) return res.status(401).json(ServiceResponse.fail("Unauthorized"));

        const result = await userService.rejectRequest(req.user.id, req.body.id);
        return res.status(result.error ? 400 : 200).json(result);
    }

    async pendingRequests(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(ServiceResponse.fail("Unauthorized"));

        const result = await userService.getIncomingRequests(req.user.id);
        return res.status(result.error ? 500 : 200).json(result);
    }

    async getChatList(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(ServiceResponse.fail("Unauthorized"));   
        
        const result = await userService.getChatList(req.user.id);
        return res.status(result.error ? 500 : 200).json(result);
    }

    async updateFcmToken(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(ServiceResponse.fail("Unauthorized"));   
        const fcmToken = req.body.fcmToken;
        if (!fcmToken) return res.status(400).json(ServiceResponse.fail("FCM token is required"));
        const result = await userService.updateFcmToken(req.user.id, fcmToken);
        return res.status(result.error ? 500 : 200).json(result);
    }
}

export default new UserController();
