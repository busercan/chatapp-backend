import { Server, Socket } from "socket.io";
import { Message } from "../models/Message";
import { User } from "../models/User";
import { Room } from "../models/Room";
import { validateAttachments } from "../utils/fileValidator";
import mongoose from "mongoose";
import { ALLOWED_REACTIONS } from "../config/constant";
import { uploadBase64ToLocal  } from "../utils/uploader";
import { sendNotification } from "../utils/notificationSender";
import bcrypt from "bcryptjs";


export const setupGroupChatSocket = (io: Server, socket: Socket) => {
    const userId = socket.data.userId;
    if (!userId) return;
    socket.on("get_groups", async () => {
        try {
            const groups = await Room.find({
                roomType: { $in: ["group", "protected"] },
                members: { $in: [userId] }
            }).select("_id name roomType");
            socket.emit("group_list", groups);
        } catch (err) {
            console.error("Grup listesi alınamadı:", err);
        }
    });

    socket.on("join_group_chat", async ({ roomId, pin }: { roomId: string, pin?: string }) => {
        if (!roomId) return;
        const room = await Room.findById(roomId);
        if (!room) {
            socket.emit("error_message", { message: "Room not found" });
            return;
        }

        if (room.roomType === "protected") {
            const isMember = room.members.some((m) => m.toString() === userId.toString());
            if (!isMember) {
                socket.emit("join_failed", { message: "You are not a member of this protected room." });
                return;
            }
            if (!room.pin) {
                socket.emit("error_message", {
                    message: "Protected room has no PIN set.",
                });
                return;
            }
            if (!pin) {
                socket.emit("join_failed", { message: "PIN is required" });
                return;
            }

            const isValid = await bcrypt.compare(pin, room.pin);
            if (!isValid) {
                socket.emit("join_failed", { message: "Incorrect PIN" });
                return;
            }
            socket.join(roomId);
            if (room.roomType === "protected") {
                socket.emit("join_success", "Joined protected room successfully");
            }
        }else {
            socket.join(roomId);
            //socket.emit("join_success", { message: "Joined group room successfully" });
        }
        

        const messages = await Message.find({ roomId }).sort({ createdAt: 1 });
        const messagesWithNames = await Promise.all(messages.map(async m => {
            const sender = await User.findById(m.senderId).lean();
            const readers = await User.find({ _id: { $in: m.readBy || [] } })
            .select("userName fullName")
            .lean();

            return {
                _id: m._id,
                senderId: m.senderId.toString(),
                senderName: sender?.userName || sender?.fullName || "Unknown",
                text: m.text,
                attachments: m.attachments,
                createdAt: m.createdAt,
                reactions: m.reactions || [],
                isMine: m.isMine || String(m.senderId) === String(userId),  
                isRead: m.readBy?.includes(userId) || false ,
                isEdited: m.isEdited || false, 
                readBy: m.readBy||[],
                readByUsers: readers.map((r) => r.userName || r.fullName || "Unknown"),
            };
        }));

        socket.emit("group_messages_history", messagesWithNames);
    });

    socket.on("group_message", async (data: { roomId: string; text: string; attachments?: { fileName: string; data: string; type: string; size: number }[] }) => {
        const { roomId, text, attachments = [] } = data;
        if (!roomId || (!text && (!attachments || attachments.length === 0))) return;
        
        const validationError = validateAttachments(attachments);
        if (validationError) {
            socket.emit("error_message", { message: validationError });
            return;
        }

        const uploadedAttachments = await Promise.all(
            attachments.map(async (a) => {
            const uploaded = await uploadBase64ToLocal (a.data, a.fileName);
            return {
                fileName: a.fileName,
                url: uploaded.secure_url, 
                type: uploaded.resource_type,
                size: uploaded.bytes,
                downloadCount: 0,
            };
            })
        );
        console.log("uploadedAttachments");

        const user = await User.findById(userId).lean();
        const senderName = user?.userName || user?.fullName || "Unknown";

        const message = await Message.create({
            senderId: userId,
            roomId,
            senderName,
            text,
            attachments: uploadedAttachments,
            readBy: [userId], 
            isRead: true,
            isMine: true,
        });

        socket.emit("new_group_message", {
            ...message.toObject(),
            isMine: true,
            isRead: true
        });

        const messageForOthers = {
            ...message.toObject(),
            isMine: false,
            isRead: false,
        };
        socket.to(roomId).emit("new_group_message", messageForOthers);

        try {
        const room = await Room.findById(roomId).lean();
        if (room && Array.isArray(room.members)) {
            const receivers = await User.find({
            _id: { $in: room.members.filter((id) => id.toString() !== userId) },
            }).select("fcmToken fullName");

            for (const receiver of receivers) {
            if (receiver?.fcmToken) {
                await sendNotification(
                    receiver.fcmToken,
                    `${senderName} (${room.name || "Grup Mesajı"})`,
                    text || "📎 Dosya gönderildi"
                );
                console.log(`📲 Push notification sent to ${receiver.fullName}`);
            }
            }
        }
        } catch (err) {
            console.error("🔥 Notification send error (group):", err);
        }
    });

    socket.on("group_message_read", async ({ roomId, messageId }: { roomId: string; messageId: string }) => {
        if (!roomId || !messageId) return;

        
        const message = await Message.findByIdAndUpdate(
            messageId,
            { $addToSet: { readBy: userId } },
            { new: true }
        );
        
        if (!message) return;
        const readers = await User.find({ _id: { $in: message.readBy } })
        .select("userName fullName")
        .lean();

        const msgForClients = {
            messageId: (message._id as any).toString(),
            readBy: message.readBy || [],
            readByUsers: readers.map((r) => r.userName || r.fullName || "Unknown"),
            isMine: message.isMine || String(message.senderId) === String(userId),
        };

        io.to(roomId).emit("group_message_read_update", msgForClients);
    });

    socket.on("group_chat_update", async ({ messageId , newText }: { messageId: string; newText: string }) => {
        if (!messageId || !newText) return;
        const message = await Message.findById(messageId);
        if (!message) return;   

        if(message.senderId.toString() !== userId) return;

        message.text = newText;
        message.isEdited = true;
        message.updatedAt = new Date();
        await message.save();

        const msgForClients = {
            ...message.toObject(),
            isMine: message.isMine || String(message.senderId) === String(userId),
            isEdited: true,
        };      
        if (!message.roomId) return;
        socket.emit("group_chat_message_updated", msgForClients);
        socket.to(message.roomId.toString()).emit("group_chat_message_updated", msgForClients);
    });

    socket.on("group_message_delete", async ({ messageId }: { messageId: string }) => {
        if (!messageId) return;
        const message = await Message.findById(messageId);
        if (!message) return;   

        if(message.senderId.toString() !== userId) return;

        await Message.deleteOne({ _id: messageId });

        if (!message.roomId) return;
        socket.emit("group_chat_message_deleted", { messageId });
        socket.to(message.roomId.toString()).emit("group_chat_message_deleted", { messageId });
    });

    socket.on("message_reaction", async ({ messageId, reaction }: { messageId: string; reaction: string }) => {
        if (!messageId || !reaction) return;

        if (!ALLOWED_REACTIONS.includes(reaction)) {
            socket.emit("error_message", { message: `Reaction '${reaction}' is not allowed.` });
            return;
        }

        const message = await Message.findById(messageId);
        if (!message) return;   

        const hasReacted = message.reactions?.some(
            (r: any) => r.userId.toString() === userId && r.reaction === reaction
        );

        let updatedReactions;
        if (hasReacted) {
            updatedReactions = message.reactions?.filter(
            (r: any) => !(r.userId.toString() === userId && r.reaction === reaction)
            );
        } else {

            updatedReactions = [
            ...(message.reactions || []),
            { userId: new mongoose.Types.ObjectId(userId), reaction },
            ];
        }
        const updated = await Message.findByIdAndUpdate(
            messageId,
            { $set: { reactions: updatedReactions } },
            { new: true }
        );

        if (updated && updated.roomId) {
            io.to(updated.roomId.toString()).emit("message_reaction_update", {
            messageId,
            reactions: updated.reactions || [],
            });
        }
        
    }); 

    socket.on("file_downloaded", async ({ messageId, fileName }: { messageId: string; fileName: string }) => {
        if (!messageId || !fileName) return;
        const message = await Message.findById(messageId);
        if (!message) return; 
        const attachment = message.attachments?.find((att: any) => att.fileName === fileName);
        if (!attachment) return;      

        attachment.downloadCount = (attachment.downloadCount || 0) + 1;
        await message.save();

        console.log(`📁 ${fileName} downloaded by user ${socket.data.userId} — total: ${attachment.downloadCount}`);
    });
};
