import mongoose, {Document, Schema, Types} from "mongoose";

export interface IMessage extends Document{
    senderId: Types.ObjectId;
    senderName: string;
    text: string;
    roomId: Types.ObjectId | null;
    attachments?:{
        fileName: string;
        url: string;
        type: string;
        size: number;
        downloadCount: number;
    }[];
    readBy?: Types.ObjectId[];
    isRead: boolean;
    isMine: boolean;
    reactions?: {
        userId: Types.ObjectId;
        reaction: string;
    }[];
    isEdited?: boolean;
    createdAt: Date;
    updatedAt: Date
}

const MessageSchema = new mongoose.Schema<IMessage>({
    senderId: {type: Schema.Types.ObjectId,  ref: "User"},
    senderName: {type: String},
    text:{type: String},
    roomId: {type: Schema.Types.ObjectId,  ref: "Room"},
    attachments:{
        type: [
        {
            fileName: {type: String, required: true},
            url: {type: String, required: true},
            type: {type: String, required: true},
            size: {type: Number, required: true},
            downloadCount: { type: Number, default: 0 }
    }],
    },
    readBy: [{type: Schema.Types.ObjectId,  ref: "User"}],
    isRead: { type: Boolean, default: false },
    isMine: { type: Boolean, default: false },
    reactions: [
        {
            userId: {type: Schema.Types.ObjectId, ref: "User"}, 
            reaction: {type: String}
        }
    ],
    isEdited: { type: Boolean, default: false },
},{timestamps:true});

export const Message = mongoose.model<IMessage>("Message", MessageSchema);