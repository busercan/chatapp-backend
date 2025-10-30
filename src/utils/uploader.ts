import fs from "fs"
import path from "path"
import mime from "mime-types"
import { MAX_FILE_SIZE } from "../config/constant"

export const uploadBase64ToLocal = async (base64Data: string, fileName: string) => {
    const uploadDir = path.join(process.cwd(), "uploads")
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
    }

    const ext = path.extname(fileName).toLowerCase().replace(/[^a-z0-9.]/g, "")
    const safeName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`
    const filePath = path.join(uploadDir, safeName)

    const base64 = base64Data.includes(";base64,")
        ? base64Data.split(";base64,").pop()
        : base64Data
    const buffer = Buffer.from(base64!, "base64")

    if (buffer.length > MAX_FILE_SIZE) {
        throw new Error("File size exceeds the maximum allowed limit")
    }

    fs.writeFileSync(filePath, buffer)

    const mimeType = mime.lookup(filePath) || "application/octet-stream"
    const bytes = fs.statSync(filePath).size

    return {
        secure_url: `${process.env.SERVER_URL || "http://localhost:3000"}/uploads/${safeName}`,
        resource_type: mimeType,
        bytes,
        file_name: safeName,
    }
}
