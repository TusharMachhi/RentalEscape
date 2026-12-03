import { getMailTransporter } from "../config/mail.config.js";
import { logger } from "../config/logger.js";

export const emailService = {
  sendEmail: async ({ to, subject, html }) => {
    const transporter = getMailTransporter();
    const result = await transporter.sendMail({ from: process.env.SMTP_FROM, to, subject, html });
    logger.info("Account email sent", { messageId: result.messageId, subject });
    return result;
  },
};
