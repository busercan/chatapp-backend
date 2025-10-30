import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import notificationController from "../controllers/notification.controller";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Bildirim yönetimi (notification system)
 */

router.use(authMiddleware);

/**
 * @swagger
 * /api/notifications:
 *   post:
 *     summary: Yeni bildirim oluştur (genelde sistem içi kullanım)
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 example: "NEW_MESSAGE"
 *               title:
 *                 type: string
 *                 example: "Yeni mesaj"
 *               body:
 *                 type: string
 *                 example: "Buse sana bir mesaj gönderdi."
 *               data:
 *                 type: object
 *                 example: { roomId: "64d8a0...", senderId: "64d8b0..." }
 *     responses:
 *       201:
 *         description: Bildirim başarıyla oluşturuldu
 *       400:
 *         description: Geçersiz istek
 *       401:
 *         description: Yetkisiz erişim
 */
router.post("/", notificationController.createNotification.bind(notificationController));

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Giriş yapan kullanıcının tüm bildirimlerini getirir
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bildirim listesi başarıyla getirildi
 *       401:
 *         description: Yetkisiz erişim
 */
router.get("/", notificationController.getUserNotifications.bind(notificationController));

/**
 * @swagger
 * /api/notifications/{notificationId}/read:
 *   put:
 *     summary: Belirli bir bildirimi okundu olarak işaretler
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         schema:
 *           type: string
 *         required: true
 *         description: Okunacak bildirimin ID’si
 *     responses:
 *       200:
 *         description: Bildirim okundu olarak işaretlendi
 *       404:
 *         description: Bildirim bulunamadı
 *       401:
 *         description: Yetkisiz erişim
 */
router.put("/:notificationId/read", notificationController.markNotificationAsRead.bind(notificationController));

/**
 * @swagger
 * /api/notifications/read-all:
 *   put:
 *     summary: Tüm bildirimi okundu olarak işaretler
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tüm bildirimler okundu olarak işaretlendi
 *       401:
 *         description: Yetkisiz erişim
 */
router.put("/read-all", notificationController.markAllNotificationsAsRead.bind(notificationController));

/**
 * @swagger
 * /api/notifications/{notificationId}:
 *   delete:
 *     summary: Belirli bir bildirimi siler
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         schema:
 *           type: string
 *         required: true
 *         description: Silinecek bildirimin ID’si
 *     responses:
 *       200:
 *         description: Bildirim başarıyla silindi
 *       404:
 *         description: Bildirim bulunamadı
 *       401:
 *         description: Yetkisiz erişim
 */
router.delete("/:notificationId", notificationController.deleteNotification.bind(notificationController));

export default router;
