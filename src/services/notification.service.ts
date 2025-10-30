import notificationRepository from "../repositories/notification.repository";
import { ServiceResponse } from "../utils/ServiceResponse";

export class NotificationService {
    async createNotification(
        userId: string,
        type: string,
        title: string,
        body: string,

        data: any
    ): Promise<ServiceResponse<any>> {
        try {   
            const notification = await notificationRepository.create({
                userId: new (require("mongoose").Types.ObjectId)(userId),
                type,
                title,
                body,
                data
            });
            return new ServiceResponse(false, "Notification created successfully", notification);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async getUserNotifications(userId: string): Promise<ServiceResponse<any>> {
        try {
            const notifications = await notificationRepository.findByUserId(userId);
            return new ServiceResponse(false, "Notifications retrieved successfully", notifications);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }
    async markNotificationAsRead(notificationId: string): Promise<ServiceResponse<any>> {
        try {
            const notification = await notificationRepository.markAsRead(notificationId);
            if (!notification) {
                return new ServiceResponse(true, "Notification not found", null);
            }
            return new ServiceResponse(false, "Notification marked as read", notification);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async markAllNotificationsAsRead(userId: string): Promise<ServiceResponse<any>> {
        try {
            const result = await notificationRepository.markAllAsRead(userId);
            return new ServiceResponse(false, `${result.modifiedCount} notifications marked as read`, result);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }   
    }
    async deleteNotification(notificationId: string): Promise<ServiceResponse<any>> {
        try {
            const notification = await notificationRepository.delete(notificationId);
            if (!notification) {    
                return new ServiceResponse(true, "Notification not found", null);
            }   
            return new ServiceResponse(false, "Notification deleted successfully", notification);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }
}

export default new NotificationService();