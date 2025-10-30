import admin from "firebase-admin";
import path from "path";

const serviceAccountPath = path.join(__dirname, "busebe-app-firebase-adminsdk-fbsvc-3553b2501d.json");
admin.initializeApp({
    credential: admin.credential.cert(serviceAccountPath),
});

export default admin;
