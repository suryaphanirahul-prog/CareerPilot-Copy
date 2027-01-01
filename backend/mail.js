import nodemailer from "nodemailer";

export const mailReady = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

export function sendMail(to, subject, text) {
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS.replace(/\s/g, "") },
  });
  return transport.sendMail({ from: `CareerPilot <${process.env.SMTP_USER}>`, to, subject, text });
}
