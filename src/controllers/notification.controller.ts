import {Request, Response} from 'express';
import notificationService from '../services/notification.service';
import { AuthenticatedRequest } from '../types/AuthenticatedRequest';
import { ServiceResponse } from '../utils/ServiceResponse'; 

export class NotificationController {
    async createNotification(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));    
        const { type, title, body, data } = req.body;
        const result = await notificationService.createNotification(req.user.id, type, title, body, data);
        res.status(result.error ? 400 : 201).json(result);
    }   
    async getUserNotifications(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));
        const result = await notificationService.getUserNotifications(req.user.id);
        res.status(result.error ? 404 : 200).json(result);
    }
    async markNotificationAsRead(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));
        const { notificationId } = req.params;
        const result = await notificationService.markNotificationAsRead(notificationId);
        res.status(result.error ? (result.message === "Notification not found" ? 404 : 400) : 200).json(result);
    }   
    async markAllNotificationsAsRead(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));
        const result = await notificationService.markAllNotificationsAsRead(req.user.id);
        res.status(result.error ? 400 : 200).json(result);
    }   
    async deleteNotification(req: AuthenticatedRequest, res: Response) {
        if (!req.user) return res.status(401).json(new ServiceResponse(true, "Unauthorized", null));
        const { notificationId } = req.params;
        const result = await notificationService.deleteNotification(notificationId);
        res.status(result.error ? (result.message === "Notification not found" ? 404 : 400) : 200).json(result);
    }
}
export default new NotificationController();

