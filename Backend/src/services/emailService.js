
const axios = require("axios");

const BREVO_EMAIL_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

function getBrevoConfig() {
  const apiKey = String(process.env.BREVO_API_KEY || "").trim();
  const senderEmail = String(process.env.BREVO_SENDER_EMAIL || "").trim();
  const senderName = String(
    process.env.BREVO_SENDER_NAME || process.env.EMAIL_FROM_NAME || "CivicPulse"
  ).trim();

  if (!apiKey) {
    throw new Error("BREVO_API_KEY is missing from the backend environment.");
  }

  if (!senderEmail) {
    throw new Error("BREVO_SENDER_EMAIL is missing from the backend environment.");
  }

  return { apiKey, senderEmail, senderName };
}

function normalizeAttachment(attachment) {
  if (!attachment || !attachment.content) {
    throw new Error("An email attachment is missing its file content.");
  }

  const content = Buffer.isBuffer(attachment.content)
    ? attachment.content
    : Buffer.from(attachment.content);

  if (!content.length) {
    throw new Error("An email attachment is empty.");
  }

  return {
    name: String(attachment.filename || attachment.name || "attachment")
      .replace(/[\\/\r\n]/g, "_"),
    content: content.toString("base64"),
  };
}

async function sendComplaintEmail({
  to,
  subject,
  text,
  html,
  attachments = [],
}) {
  const { apiKey, senderEmail, senderName } = getBrevoConfig();

  const recipients = (Array.isArray(to) ? to : [to])
    .map((item) => {
      if (typeof item === "string") return { email: item.trim() };

      if (item && typeof item.email === "string") {
        return {
          email: item.email.trim(),
          ...(item.name ? { name: String(item.name).trim() } : {}),
        };
      }

      return null;
    })
    .filter((item) => item && item.email);

  if (!recipients.length) {
    throw new Error("At least one valid complaint email recipient is required.");
  }

  if (!String(subject || "").trim()) {
    throw new Error("Complaint email subject is required.");
  }

  if (!String(text || html || "").trim()) {
    throw new Error("Complaint email body is empty.");
  }

  const payload = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    to: recipients,
    subject: String(subject).trim(),
    ...(html ? { htmlContent: String(html) } : {}),
    ...(text ? { textContent: String(text) } : {}),
    ...(attachments.length
      ? { attachment: attachments.map(normalizeAttachment) }
      : {}),
  };

  try {
    const response = await axios.post(BREVO_EMAIL_ENDPOINT, payload, {
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      timeout: 30000,
    });

    return {
      provider: "brevo",
      messageId: response.data?.messageId || null,
      response: response.data || {},
    };
  } catch (error) {
    const status = error.response?.status;

    const providerMessage =
      error.response?.data?.message ||
      error.response?.data?.code ||
      error.message ||
      "Unknown Brevo API error";

    const detail = status
      ? `Brevo email API returned HTTP ${status}: ${providerMessage}`
      : `Could not connect to Brevo email API: ${providerMessage}`;

    console.error("Brevo complaint email request failed:", {
      status: status || null,
      message: providerMessage,
    });

    throw new Error(detail);
  }
}

module.exports = { sendComplaintEmail };
