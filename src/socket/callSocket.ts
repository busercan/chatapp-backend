import { Server, Socket } from "socket.io";
import { Room } from "../models/Room";

export const setupCallSocket = (io: Server, socket: Socket) => {
    const userId = socket.data.userId;
    if (!userId) return;
    socket.join(userId);
    console.log(`Kullanıcı ${userId} için çağrı socket hazır`);

    socket.on("call_user", ({ calleeId, callType, channelName }: { calleeId: string; callType: "audio" | "video", channelName: string }) => {
        if (!calleeId || !callType) return;

        io.to(calleeId).emit("incoming_call", { callerId: userId, callType, channelName });
        console.log(`📞 call_user received from ${userId} to ${calleeId}, channel: ${channelName}`);

    });

    socket.on("call_group", async ({ roomId, callType, channelName }: { roomId: string, callType: "audio" | "video", channelName: string }) => {
        if (!roomId || !callType) return;
        const room = await Room.findById(roomId).populate("members", "_id");
        if (!room) return;
        socket.join(roomId);
        console.log(`📞 Grup çağrısı: ${roomId}, başlatan: ${userId}`);

        room.members.forEach((member: any) => {
            if (member._id.toString() !== userId.toString()) {
                io.to(member._id.toString()).emit("incoming_call", {
                    callerId: userId,
                    callType,
                    channelName,
                    roomId
                });
            }
        });
    });

    socket.on("accept_call", ({ callerId, channelName, roomId }: { callerId: string, channelName: string, roomId: string }) => {
        if (roomId) {
            io.to(roomId).emit("call_accepted", { userId, channelName });
        } else if (callerId) {
            io.to(callerId).emit("call_accepted", { calleeId: userId, channelName });
        }
    });

    socket.on("reject_call", ({ callerId, channelName, roomId }: { callerId: string, channelName: string, roomId:string }) => {
        if (roomId) {
            io.to(roomId).emit("call_rejected", { userId, channelName });
        } else if (callerId) {
            io.to(callerId).emit("call_rejected", { calleeId: userId, channelName });
    }
    });

    socket.on("end_call", ({ otherUserId, roomId }: { otherUserId?: string, roomId?: string }) => {
        if (roomId) {
            io.to(roomId).emit("call_ended", { userId });
        } else if (otherUserId) {
            io.to(otherUserId).emit("call_ended", { userId });
        }
    });
};
