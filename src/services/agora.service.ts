import { RtcRole, RtcTokenBuilder } from "agora-access-token";
import { ServiceResponse } from "../utils/ServiceResponse";

class AgoraService {
    async generateToken(channelName: string, uid: number | string) {
        const appID = process.env.AGORA_APP_ID!;
        const appCertificate = process.env.AGORA_APP_CERTIFICATE!;
        const role = RtcRole.PUBLISHER;

        const expirationTimeInSeconds = 3600; // 1 saat
        const currentTimestamp = Math.floor(Date.now() / 1000);
        const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

        const parsedUid = Number(uid);
        if (isNaN(parsedUid)) {
            console.warn("⚠️ Agora UID numeric değil, default olarak 0 kullanılıyor:", uid);
        }

        const token = RtcTokenBuilder.buildTokenWithUid(
            appID,
            appCertificate,
            channelName,
            Number(uid),
            role,
            privilegeExpiredTs
        );
        console.log("✅ Agora token created:", {
            channelName,
            uid: parsedUid,
            expiresAt: new Date(privilegeExpiredTs * 1000).toISOString(),
        });
        
        return new ServiceResponse(false, "Agora token generated successfully", {
            token,
            appID,
            channelName,
            uid,
            expiresAt: new Date(privilegeExpiredTs * 1000),
        });
    }
}

export default new AgoraService();