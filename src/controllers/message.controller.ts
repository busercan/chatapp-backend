import { Request, Response } from "express";
import messageService from "../services/message.service";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest";
import { ServiceResponse } from "../utils/ServiceResponse";

export class MessageController {
    async sendMessage(req: AuthenticatedRequest, res: Response) {
        if (!req.user) 
            return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));

        const { roomId, text } = req.body;

        const files = req.files as Express.Multer.File[] | undefined;
        let attachments;
        if (files && files.length > 0) {
            attachments = files.map(file => ({
                fileName: file.originalname,
                url: `${process.env.BASE_URL}/uploads/${file.filename}`, 
                type: file.mimetype,             
                size: file.size
            }));
        }

        const result = await messageService.sendMessage(req.user.id, roomId, text, attachments);

        res.status(result.error ? 400 : 201).json(result);
    }

    async getRoomMessages(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));

        const roomId = req.params.roomId;
        const result = await messageService.getRoomMessages(roomId);

        res.status(result.error ? 404 : 200).json(result);
    }
    
    async deleteMessage(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));

        const messageId = req.params.id;
        const result = await messageService.deleteMessage(messageId, req.user.id);
        res.status(result.error ? 400 : 200).json(result);
    }

    async editMessage(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));

        const messageId = req.params.id;
        const { text } = req.body;

        const result = await messageService.editMessage(messageId, req.user.id, text);
        res.status(result.error ? 400 : 200).json(result);
    }
}

export default new MessageController();
