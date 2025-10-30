import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

export const redis = new Redis({
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: Number(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    tls: process.env.NODE_ENV === "production" ? undefined : undefined, // İstersen TLS ekleyebiliriz
});

redis.on("connect", () => console.log("✅ Redis bağlantısı kuruldu:", process.env.REDIS_HOST));
redis.on("error", (err: any) => console.error("❌ Redis hatası:", err));
