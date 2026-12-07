const nodemailer = require("nodemailer");

let transporter;

function getTransporter() {
  if (transporter) return transporter;

  const user = String(process.env.GMAIL_USER || "").trim();
  const appPassword = String(process.env.GMAIL_APP_PASSWORD || "")
    .replace(/\s/g, "");

  if (!user || !appPassword) {
    throw new Error(
      "GMAIL_USER and GMAIL_APP_PASSWORD must be configured in backend .env."
    );
  }

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass: appPassword,
    },
  });

  return transporter;
}

async function sendComplaintEmail({
  to,
  subject,
  text,
  html,
  attachments = [],
}) {
  const fromName = process.env.EMAIL_FROM_NAME || "CivicPulse";

  return getTransporter().sendMail({
    from: {
      name: fromName,
      address: process.env.GMAIL_USER,
    },
    to,
    subject,
    text,
    html,
    attachments,
  });
}

module.exports = { sendComplaintEmail };