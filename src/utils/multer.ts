import multer from "multer"
import path from "path"
import { MAX_FILE_SIZE, FILE_RULES } from "../config/constant"

const allowedExtensions = Object.values(FILE_RULES)
    .flatMap((rule) => rule.extensions)
    .map((ext) => ext.toLowerCase())

    const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(process.cwd(), "uploads"))
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}${path.extname(file.originalname)}`
        cb(null, uniqueName)
    },
    })

    const fileFilter: multer.Options["fileFilter"] = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(".", "")
    if (!allowedExtensions.includes(ext)) {
        return cb(new Error(`File type not allowed: .${ext}`))
    }
    cb(null, true)
}

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE, 
        files: Object.keys(FILE_RULES).length, 
    },
})
