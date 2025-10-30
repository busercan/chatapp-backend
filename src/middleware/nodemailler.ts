import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

export async function sendTokenMail(userEmail: string, token: string) {
    const mailOptions = {
        from: '"Busebe Destek" <${process.env.MAIL_USER}>',
        to: userEmail,
        subject: "Şifre Sıfırlama Tokeni",
        html: `
            <p>Merhaba,</p>
            <p>Şifre sıfırlama talebiniz alındı. Aşağıdaki tokeni şifre sıfırlama formuna giriniz:</p>
            <p><b>${token}</b></p>
            <p>Token 1 saat geçerlidir. Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz.</p>
        `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Şifre sıfırlama maili gönderildi:", info.messageId);
}

export async function sendVerificationEmail(userEmail: string, token: string) {
    const mailOptions = {
        from: `"Busebe Doğrulama" <${process.env.MAIL_USER}>`,
        to: userEmail,
        subject: "Email Verification Code",
        html: `
            <p>Merhaba,</p>
            <p>Hesabınızı doğrulamak için aşağıdaki kodu kullanın:</p>
            <h2>${token}</h2>
            <p>Bu kod ${process.env.VERIFICATION_TOKEN_TTL_MINUTES} dakika geçerlidir.</p>
        `,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("Doğrulama maili gönderildi:", info.messageId);
}