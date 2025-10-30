import { Router } from "express";
import roomController from "../controllers/room.controller";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();
router.use(authMiddleware);


/**
 * @swagger
 * tags:
 *   name: Rooms
 *   description: Room management
 */
/**
 * @swagger
 * /api/rooms/group:
 *   get:
 *     summary: Kullanıcının ait olduğu grup odalarını getirir
 *     tags:
 *       - Rooms
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Kullanıcının grup odaları başarıyla döndü
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     example: "68eb968f4cf57614b1fd5fda"
 *                   name:
 *                     type: string
 *                     example: "Deneme Grubu"
 *                   roomType:
 *                     type: string
 *                     example: "group"
 *                   members:
 *                     type: array
 *                     items:
 *                       type: string
 *                       example: "68e8dba9f9498a13481c27e1"
 *       401:
 *         description: Unauthorized - Token geçersiz veya eksik
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       400:
 *         description: Hata durumu
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Some error message"
 */
router.get("/group", roomController.getUserGroupRooms.bind(roomController));
/**
 * @swagger
 * /api/rooms/allRooms:
 *   get:
 *     summary: Get all rooms of the authenticated user
 *     tags: [Rooms]
 *     responses:
 *       200:
 *         description: List of rooms
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   roomType:
 *                     type: string
 *                     enum: [private, group]
 *                   members:
 *                     type: array
 *                     items:
 *                       type: string
 *                   createdBy:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *                   updatedAt:
 *                     type: string
 *       401:
 *         description: Unauthorized
 */
router.get("/allRooms", roomController.getUserRooms.bind(roomController));
/**
 * @swagger
 * /api/rooms/createRoom:
 *   post:
 *     summary: Create a new room (Private, Group, or Protected)
 *     tags: [Rooms]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Study Group"
 *                 description: Room name (required for group and protected rooms)
 *               roomType:
 *                 type: string
 *                 enum: [private, group, protected]
 *                 example: protected
 *                 description: Room type (private, group, or protected)
 *               members:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["60f7d8f8a2e6c91234567890", "60f7d8f8a2e6c98765432109"]
 *                 description: Array of member IDs
 *               pin:
 *                 type: string
 *                 example: "1234"
 *                 description: Required only if roomType is 'protected'
 *     responses:
 *       201:
 *         description: Room created successfully
 *       400:
 *         description: Bad request (missing fields or invalid type)
 *       401:
 *         description: Unauthorized (invalid token)
 */
router.post("/createRoom", roomController.createRoom.bind(roomController));
/**
 * @swagger
 * /api/rooms/{roomId}:
 *   put:
 *     summary: Update a room (only creator or admin can update)
 *     tags: [Rooms]
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         description: The ID of the room to update
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Yeni Grup Adı"
 *                 description: Optional — update the room name
 *               members:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["66f8a77d4a1b5e9f4b2c1234", "66f8a77d4a1b5e9f4b2c5678"]
 *                 description: Optional — replace room members
 *               roles:
 *                 type: object
 *                 description: Optional — update user roles within the room
 *                 additionalProperties:
 *                   type: string
 *                   enum: [admin, moderator, member]
 *                 example:
 *                   "66f8a77d4a1b5e9f4b2c1234": "admin"
 *                   "66f8a77d4a1b5e9f4b2c5678": "moderator"
 *     responses:
 *       200:
 *         description: Room updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Room updated successfully"
 *                 data:
 *                   type: object
 *                   description: Updated room details
 *       403:
 *         description: Unauthorized - Only creator or admin can update
 *       404:
 *         description: Room not found
 */
router.put("/:roomId", roomController.updateRoom.bind(roomController));

/**
 * @swagger
 * /api/rooms/{roomId}:
 *   delete:
 *     summary: Delete a room (only creator can delete)
 *     tags: [Rooms]
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Room deleted successfully
 *       403:
 *         description: Unauthorized - Only creator can delete
 */
router.delete("/:roomId", roomController.deleteRoom.bind(roomController));
export default router;
