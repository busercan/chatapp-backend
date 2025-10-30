import {Request, Response} from 'express';
import agoraService from '../services/agora.service';
import { ServiceResponse } from "../utils/ServiceResponse";
import {User} from '../models/User';

export class AgoraController {
    async generateToken(req: Request, res: Response){
        const { channelName } = req.query;
        const userId = (req as any).user.id; 

        if (!channelName) {
        const response = new ServiceResponse(false, "channelName is required", null);
        return res.status(400).json(response);
        }

        const user = await User.findById(userId);
        if (!user) {
            return res
            .status(404)
            .json(new ServiceResponse(true, "User not found", null));
        }

        if (!user.agoraUid) {
            user.agoraUid = Math.floor(100000 + Math.random() * 900000);
            await user.save();
        }

        const agoraUid = String(user.agoraUid);

        console.log("🎯 Agora token request:", {
            userId,
            agoraUid,
            channelName,
        });

        const result = await agoraService.generateToken(
            channelName as string,
            user.agoraUid
        );
        return res.status(result.error ? 400 : 200).json(result);
        }
}

export default new AgoraController();