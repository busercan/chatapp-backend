import { Router } from "express";
import  agoraController  from "../controllers/agora.controller";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();
router.use(authMiddleware);
/**
 * @swagger
 * tags:
 *   - name: Agora
 *     description: Real-time video & voice call API endpoints
 *
 * /api/agora/generateToken:
 *   get:
 *     summary: Generate an Agora RTC token
 *     tags: [Agora]
 *     description: Returns an Agora RTC token wrapped in a ServiceResponse structure.
 *     parameters:
 *       - name: channelName
 *         in: query
 *         required: true
 *         description: The unique name of the Agora channel to join.
 *         schema:
 *           type: string
 *           example: busechat
 *     responses:
 *       200:
 *         description: Token generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ServiceResponse'
 *       400:
 *         description: Missing or invalid parameters
 *       500:
 *         description: Internal server error
 *
 * components:
 *   schemas:
 *     ServiceResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Agora token generated successfully
 *         data:
 *           type: object
 *           nullable: true
 *           properties:
 *             token:
 *               type: string
 *               example: 007eJxTYGD4...
 *             appID:
 *               type: string
 *               example: 3cadxxxxxxxxxxxx
 *             channelName:
 *               type: string
 *               example: busechat
 *             uid:
 *               type: integer
 *               example: 15
 *             expiresAt:
 *               type: string
 *               format: date-time
 */
router.get("/generateToken", agoraController.generateToken.bind(agoraController));

export default router;