import { Router } from "express";
import messageController from "../controllers/message.controller";
import { authMiddleware } from "../middleware/authMiddleware";
import {upload} from "../utils/multer"

const router = Router();
router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Messages
 *   description: Message management
 */
/**
 * @swagger
 * /api/messages/send:
 *   post:
 *     summary: Send a message (text + file attachments)
 *     tags: [Messages]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               roomId:
 *                 type: string
 *               text:
 *                 type: string
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Message sent
 *       400:
 *         description: Bad request
 */
router.post("/send", upload.array("files", 5), messageController.sendMessage.bind(messageController));

/**
 * @swagger
 * /api/messages/room/{roomId}:
 *   get:
 *     summary: Get messages from a room
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of messages
 *       400:
 *         description: Bad request
 */
router.get("/room/:roomId", messageController.getRoomMessages.bind(messageController));


/**
 * @swagger
 * /api/messages/{id}:
 *   delete:
 *     summary: Delete a message (only sender can delete)
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Message deleted successfully
 *       403:
 *         description: Not allowed
 *       404:
 *         description: Message not found
 */
router.delete("/:id", messageController.deleteMessage.bind(messageController));

/**
 * @swagger
 * /api/messages/{id}:
 *   patch:
 *     summary: Edit a message (only sender can edit within 5 min)
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *     responses:
 *       200:
 *         description: Message edited successfully
 *       403:
 *         description: Not allowed
 *       404:
 *         description: Message not found
 */
router.patch("/:id", messageController.editMessage.bind(messageController));

export default router;
