import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { config } from "dotenv";
import { setupPrivateChatSocket } from "./chatSocket";
import { setupGroupChatSocket } from "./groupChatSocket";
import { redis } from "../config/redis";
import { clear } from "console";
import { User } from "../models/User";
import { set } from "mongoose";
import { setupCallSocket } from "./callSocket";

config();

let io: Server;

export const initSocket = (server: any) => {
    io = new Server(server, {
        cors: { origin: "*" },
    });

    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            if (!token) {
                return next(new Error("Unauthorized: No token provided"));
            }

            const secret = process.env.JWT_SECRET || "default_secret";
            const decoded = jwt.verify(token, secret) as { id: string; email: string };

            socket.data.userId = decoded.id;
            socket.data.email = decoded.email;

            next();
        } catch (err) {
            console.error("Socket auth failed:", err);
            next(new Error("Unauthorized"));
        }
    });

    io.on("connection", (socket) =>{
        const userId = socket.data.userId;
        if (!userId) {
            console.error("User ID not found in socket data");
            socket.disconnect();
            return;
        }
        console.log("new client coneected", socket.id, "User:", userId);

        redis.set(`online:${userId}`,1, "EX",300);
        io.emit("userOnline", { userId });
        socket.join(userId);

        const interval = setInterval(() => {
            redis.expire(`online:${userId}`, 300);
        }, 240000); 

        setupPrivateChatSocket(io, socket);
        setupGroupChatSocket(io,socket);
        setupCallSocket(io,socket);
        
        socket.on("disconnect", async () =>{
            clearInterval(interval);

            const sockets= await io.in(userId).fetchSockets();

            if(sockets.length === 0){
                redis.del(`online:${userId}`);
                await User.findByIdAndUpdate(userId, { lastSeen: new Date() });
                io.emit("userOffline", { userId , lastSeen: new Date()});
                console.log("client disconnected: ", socket.id);
            }
            console.log(`User ${userId} still has ${sockets.length} active socket(s)`);
        })
    });

    return io;
};
