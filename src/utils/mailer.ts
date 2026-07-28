import nodemailer from 'nodemailer';
import { AppConfig } from '../config/config';

const transporter = nodemailer.createTransport({
    host:AppConfig.mail.smtp.smtphost,
    port:AppConfig.mail.smtp.smtpport,
    secure: false,
    tls:{
        rejectUnauthorized: false
    }
});

export async function simpleEmail(
    from: string,
    to: string,
    subject: string,
    Body: string
): Promise<boolean> {

     try {
        await transporter.sendMail({
            from: from,
            to: to,
            subject: subject,
            text: Body
        });

        return true;
    }
    catch (error) {
        console.error("Email failed:", error);
        return false;
    }
}