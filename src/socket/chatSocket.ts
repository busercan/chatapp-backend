import { Server, Socket } from "socket.io";
import mongoose from "mongoose";
import { Message } from "../models/Message";
import { Room } from "../models/Room";
import { validateAttachments } from "../utils/fileValidator";
import { ALLOWED_REACTIONS } from "../config/constant";
import { User } from "../models/User";
import { uploadBase64ToLocal } from "../utils/uploader";
import { sendNotification } from "../utils/notificationSender";
import { read } from "fs";

export const setupPrivateChatSocket = (io: Server, socket: Socket) => {
  const userId = socket.data.userId;
  if (!userId) return;

  console.log(`Kullanıcı ${userId} için özel chat socket hazır`);

  socket.on("join_private_chat", async ({ receiverId }: { receiverId: string }) => {
    if (!receiverId) return;

    const currentUser = await User.findById(userId);
    if (!currentUser) return; 

    const isFriend = currentUser.friends?.some(friendId => friendId.toString() === receiverId);
    if (!isFriend) {
      socket.emit("error_message", { message: "You can only chat with your friends." });
      return;
    }
    
    let room = await Room.findOne({
      roomType: "private",
      members: { $all: [userId, receiverId] },
      $expr: { $eq: [{ $size: "$members" }, 2] },
    });

    if (!room) {
      room = await Room.create({
        name: null,
        roomType: "private",
        members: [userId, receiverId].map(id => new mongoose.Types.ObjectId(id)),
        createdBy: userId,
      });
    }

    socket.join(room._id.toString());

    const messages = await Message.find({ roomId: room._id }).sort({ createdAt: 1 });
    socket.emit("private_messages_history", messages.map(m => ({
      _id: m._id,
      senderId: m.senderId.toString(),
      text: m.text,
      attachments: m.attachments,
      createdAt: m.createdAt,
      reactions: m.reactions || [],
      isMine: String(m.senderId) === String(userId),
      isRead: Array.isArray(m.readBy) ? m.readBy.includes(userId) : false,
      isEdited: m.isEdited || false, 
      readBy: m.readBy||[],
    })));

    socket.data.currentRoomId = room._id.toString();
  });

  socket.on("private_message", async ({ text, attachments = [] }: { text: string; attachments?: { fileName: string; data: string; type: string; size: number }[] }) => {
    const roomId = socket.data.currentRoomId;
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
        url: uploaded.secure_url, // 🔥 burası kritik
        type: uploaded.resource_type,
        size: uploaded.bytes,
        downloadCount: 0,
        isMine: true,
      };
    })
  );

    const message = await Message.create({
      senderId: userId,
      roomId: new mongoose.Types.ObjectId(roomId),
      text,
      attachments: uploadedAttachments,
      readBy: [userId],
    });

    const messageForSender = {
      ...message.toObject(),
      isMine: true,
      isRead: true,
    };

    const messageForReceiver = {
      ...message.toObject(),
      isMine: false,
      isRead: false,
    };

    socket.emit("new_private_message", messageForSender);
    socket.to(roomId).emit("new_private_message", messageForReceiver);

    try {
      const receiverRoom = await Room.findById(roomId);
      if (!receiverRoom) return;

      const receiverId = receiverRoom.members.find(
        (id: any) => id.toString() !== userId.toString()
      );
      if (!receiverId) return;

      const receiver = await User.findById(receiverId);
      const sender = await User.findById(userId);

      if (receiver?.fcmToken) {
        await sendNotification(
          receiver.fcmToken,
          `${sender?.fullName || "Yeni mesaj"}`,
          text || "📎 Dosya gönderildi"
        );
        console.log(`📲 Push notification sent to ${receiver.fullName}`);
      }
    } catch (err) {
      console.error("🔥 Notification send error:", err);
    }
  });

  socket.on("private_message_read", async ({ messageId }: { messageId: string }) => {
    if (!messageId) return;

    const message = await Message.findByIdAndUpdate(
      messageId,
      { $addToSet: { readBy: userId } }, 
      { new: true }
    );
    
    if (!message) return;
    const msgForClients = {
      ...message.toObject(),
      isMine: message.isMine || String(message.senderId) === String(userId),
      isRead: Array.isArray(message.readBy) ? message.readBy.includes(userId) : false,
      readBy: message.readBy||[],
    };
      
    if (!message.roomId) return; 
    io.to(message.roomId.toString()).emit("private_message_read_update", msgForClients);
    
  });

  socket.on("private_chat_update", async ({ messageId , newText }: { messageId: string; newText: string }) => {
    if (!messageId || !newText) return;
    const message = await Message.findById(messageId);
    if (!message) return; 
    
    if(message.senderId.toString() !== userId) return;

    message.text = newText;
    message.updatedAt = new Date();
    message.isEdited = true;
    await message.save();

    const msgForClients = {
      ...message.toObject(),
      isMine: message.isMine || String(message.senderId) === String(userId),
      isEdited: true,
    };

    if (!message.roomId) return;
    socket.emit("private_chat_message_updated", msgForClients);
    socket.to(message.roomId.toString()).emit("private_chat_message_updated", msgForClients);
  });

  socket.on("private_chat_delete", async ({ messageId }: { messageId: string }) => {
    if (!messageId) return;
    const message = await Message.findById(messageId);
    if (!message) return;   
    if(message.senderId.toString() !== userId) return;

    await Message.findByIdAndDelete(messageId);
    if (!message.roomId) return;
    io.to(message.roomId.toString()).emit("private_chat_message_deleted", { messageId });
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
