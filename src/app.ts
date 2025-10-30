import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/database";
import authRoutes from "./routes/auth.route";
import userRoutes from "./routes/user.route";
import messageRoutes from "./routes/mesages.route";
import roomRoutes from "./routes/room.route";
import notifRoutes from "./routes/notification.route";
import agoraRoutes from "./routes/agora.route";
import { swaggerDocs } from "./config/swagger";
import http from "http";
import { initSocket } from './socket/socketMeneger';
import path from "path";

dotenv.config();

const app = express();
app.use(cors({
    origin: "*", 
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());

app.use(express.static("public"));
const uploadPath = path.join(process.cwd(), "uploads");
console.log("🟢 Serving uploads from:", uploadPath);
app.use("/uploads", express.static(uploadPath));

const PORT = parseInt(process.env.PORT || "3000", 10);
const HOST ="0.0.0.0";

// MongoDB
connectDB();

//Socket.io
const server = http.createServer(app);
const io = initSocket(server);


//Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/notifications", notifRoutes);
app.use("/api/agora", agoraRoutes)


//Swagger
swaggerDocs(app, PORT);

server.listen(PORT, HOST, () => {
    console.log(`Server running on port ${PORT}`);
});
