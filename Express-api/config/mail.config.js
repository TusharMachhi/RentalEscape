import nodemailer from "nodemailer";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { logger } from "./logger.js";

let transporter;
export const getMailTransporter = () => {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  if (!host || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.SMTP_FROM || !Number.isInteger(port)) {
    throw new ApiError(503, "Email delivery is not configured");
  }
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
};

export const resetMailTransportForTests = () => { transporter = undefined; };

export const validateMailConfiguration = () => {
  const required = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"];
  const configured = required.filter((key) => Boolean(process.env[key])).length;
  if (configured > 0 && configured < required.length) throw new Error(`Incomplete SMTP configuration; set ${required.join(", ")}`);
  if (configured === 0 && process.env.NODE_ENV === "production") throw new Error("SMTP_HOST, SMTP_USER, SMTP_PASS, and SMTP_FROM are required in production");
  if (configured === 0) logger.warn("SMTP is not configured; password and email verification messages cannot be delivered");
};
