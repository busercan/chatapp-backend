import admin from "../config/firebase";

export const sendNotification = async (
    fcmToken: string,
    title: string,
    body: string
    ) => {
    if (!fcmToken) {
        console.warn("⚠️ Kullanıcının FCM tokenı yok, bildirim atlanıyor");
        return;
    }

    const message: admin.messaging.Message = {
        token: fcmToken,
        notification: { title, body },
        android: {
        priority: "high" as const, // 🔹 burada as const ekledik
        notification: { sound: "default" },
        },
        apns: {
        payload: {
            aps: { sound: "default" },
        },
        },
    };

    try {
        const response = await admin.messaging().send(message);
        console.log("✅ Bildirim gönderildi:", response);
    } catch (error) {
        console.error("❌ Bildirim gönderilirken hata:", error);
    }
};
