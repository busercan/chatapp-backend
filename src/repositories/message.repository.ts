import { Message, IMessage } from "../models/Message";
import mongoose from "mongoose";

class MessageRepository {
    async createMessage(data: {
    senderId: mongoose.Types.ObjectId;
    roomId: mongoose.Types.ObjectId | null;
    text?: string;
    attachments?: {
        fileName: string;
        url: string;
        type: string;
        size: number;
    }[];
    isMine?: boolean; 
}) {
        const message = new Message(data);
        return await message.save();
    }

    async findAllMessages(roomId: string){
        return await Message.find({roomId: roomId}).sort({createdAt:1}).lean();
    }

    async findById(id: string) {
        return await Message.findById(id);
    }

    async deleteById(id: string) {
        return await Message.findByIdAndDelete(id);
    }
}

export default new MessageRepository();
