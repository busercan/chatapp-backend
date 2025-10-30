import { INotification, Notification } from "../models/Notification";
import mongoose from "mongoose";

class NotificationRepository {
    async create(notificationData: Partial<INotification>): Promise<INotification> {
        const notification = new Notification(notificationData);
        return await notification.save();
    }
    async findByUserId(userId: string): Promise<INotification[]> {
        return await Notification.find({ userId: userId }).sort({ createdAt: -1 });
    }   
    async markAsRead(notificationId: string): Promise<INotification | null> {
        if (!mongoose.Types.ObjectId.isValid(notificationId)) return null;
        return await Notification.findByIdAndUpdate(
            notificationId, 
            { isRead: true },
            { new: true }
        );
    }
    async markAllAsRead(userId: string): Promise<{ modifiedCount: number }> {
        const result = await Notification.updateMany(
            { userId: userId, isRead: false },
            { isRead: true }
        );
        return { modifiedCount: result.modifiedCount };
    }
    async delete(notificationId: string): Promise<INotification | null> {
        if (!mongoose.Types.ObjectId.isValid(notificationId)) return null;
        return await Notification.findByIdAndDelete(notificationId);
    }
}
export default new NotificationRepository();
