import { Request, Response } from "express";
import roomService from "../services/room.service";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest";
import { ServiceResponse } from "../utils/ServiceResponse"; 

export class RoomController {
    async createRoom(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));

        const { name, roomType, members, pin } = req.body;
        const result = await roomService.createRoom(req.user.id, name, roomType, members, pin);
        res.status(result.error ? 400 : 201).json(result);
    }

    async getUserRooms(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));

        const result = await roomService.getRooms(req.user.id);
        res.status(result.error ? 404 : 200).json(result);
    }

    async getUserGroupRooms(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));

        const result = await roomService.getGroupRooms(req.user.id);
        res.status(result.error ? 404 : 200).json(result);
    }

    async updateRoom(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));
        const { roomId } = req.params;
        const { name, members, roles } = req.body;

        const result = await roomService.updateRoom(req.user.id, roomId, name, members, roles);
        res.status(result.error ? (result.message === "Room not found" ? 404 : 403) : 200).json(result);
    }

    async deleteRoom(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));
        const { roomId } = req.params;  
        const result = await roomService.deleteRoom(req.user.id, roomId);
        res.status(result.error ? (result.message === "Room not found" ? 404 : 403) : 200).json(result);
    }
}

export default new RoomController();
