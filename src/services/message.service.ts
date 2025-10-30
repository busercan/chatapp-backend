import messageRepository from "../repositories/message.repository";
import mongoose from "mongoose";
import { validateAttachments } from "../utils/fileValidator";
import { ServiceResponse } from "../utils/ServiceResponse"; 

export class MessageService {
    async sendMessage(
        senderId: string,
        roomId: string,
        text?: string,
        attachments?: { fileName: string; url: string; type: string; size: number }[]
    ): Promise<ServiceResponse<any>> {
        try {
            if (!text && (!attachments || attachments.length === 0)) {
                return new ServiceResponse(true, "Message must contain text or attachments", null);
            }
            
            if (attachments && attachments.length > 0) {
                const validationError = validateAttachments(attachments);
                if (validationError) {
                    return new ServiceResponse(true, validationError, null);
                }
            }

            const message = await messageRepository.createMessage({
                senderId: new mongoose.Types.ObjectId(senderId),
                roomId: roomId ? new mongoose.Types.ObjectId(roomId) : null,
                text: text || "",
                attachments,
                isMine : true,
            });

            return new ServiceResponse(false, "Message sent successfully", message);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async getRoomMessages(roomId: string): Promise<ServiceResponse<any>> {
        try {
            const messages = await messageRepository.findAllMessages(roomId);
            if (!messages || messages.length === 0) {
                return new ServiceResponse(true, "Messages not found", null);
            }
            return new ServiceResponse(false, "Messages retrieved successfully", messages);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async deleteMessage(messageId: string, userId: string): Promise<ServiceResponse<null>> {
        try {
            const message = await messageRepository.findById(messageId);
            if (!message) return new ServiceResponse(true, "Message not found", null);

            if (message.senderId.toString() !== userId) {
                return new ServiceResponse(true, "You can only delete your own messages", null);
            }

            await messageRepository.deleteById(messageId);
            return new ServiceResponse(false, "Message deleted successfully", null);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async editMessage(messageId: string, userId: string, newText: string): Promise<ServiceResponse<any>> {
        try {
            const message = await messageRepository.findById(messageId);
            if (!message) return new ServiceResponse(true, "Message not found", null);

            if (message.senderId.toString() !== userId) {
                return new ServiceResponse(true, "You can only edit your own messages", null);
            }

            const fiveMinutes = 5 * 60 * 1000;
            const isExpired = Date.now() - new Date(message.createdAt).getTime() > fiveMinutes;
            if (isExpired) {
                return new ServiceResponse(true, "You can only edit messages within 5 minutes", null);
            }

            message.text = newText;
            message.updatedAt = new Date();
            await message.save();

            return new ServiceResponse(false, "Message edited successfully", message);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }
}

export default new MessageService();
