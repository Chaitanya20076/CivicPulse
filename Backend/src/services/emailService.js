
const axios = require("axios");
const crypto = require("crypto");

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GMAIL_SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";

function getGmailConfig() {
  const config = {
    user: String(process.env.GMAIL_USER || "").trim().toLowerCase(),
    clientId: String(process.env.GMAIL_CLIENT_ID || "").trim(),
    clientSecret: String(process.env.GMAIL_CLIENT_SECRET || "").trim(),
    refreshToken: String(process.env.GMAIL_REFRESH_TOKEN || "").trim(),
  };

  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(
      `Missing Gmail OAuth configuration: ${missing.join(", ")}`
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.user)) {
    throw new Error("GMAIL_USER is not a valid email address.");
  }

  return config;
}

async function getGmailAccessToken(config) {
  try {
    const response = await axios.post(
      GOOGLE_TOKEN_URL,
      new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        refresh_token: config.refreshToken,
        grant_type: "refresh_token",
      }).toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        timeout: 20000,
      }
    );

    if (!response.data?.access_token) {
      throw new Error("Google did not return an access token.");
    }

    return response.data.access_token;
  } catch (error) {
    const message =
      error.response?.data?.error_description ||
      error.response?.data?.error ||
      error.message;

    throw new Error(`Gmail OAuth failed: ${message}`);
  }
}

function encodeSubject(subject) {
  return `=?UTF-8?B?${Buffer.from(String(subject), "utf8").toString("base64")}?=`;
}

function encodeBase64Lines(buffer) {
  return Buffer.from(buffer).toString("base64").match(/.{1,76}/g)?.join("\r\n") || "";
}

function sanitizeHeader(value) {
  return String(value || "").replace(/[\r\n]/g, " ").trim();
}

function normalizeRecipients(to) {
  const recipients = (Array.isArray(to) ? to : [to])
    .map((item) => {
      if (typeof item === "string") return item.trim().toLowerCase();
      if (item && typeof item.email === "string") {
        return item.email.trim().toLowerCase();
      }
      return "";
    })
    .filter(Boolean);

  const unique = [...new Set(recipients)];

  if (!unique.length) {
    throw new Error("At least one email recipient is required.");
  }

  for (const email of unique) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(`Invalid email recipient: ${email}`);
    }
  }

  return unique;
}

function buildRawEmail({
  from,
  to,
  subject,
  text,
  html,
  attachments = [],
}) {
  const safeSubject = sanitizeHeader(subject);

  if (!safeSubject) {
    throw new Error("Email subject is required.");
  }

  if (!String(text || html || "").trim()) {
    throw new Error("Email body is empty.");
  }

  const mixedBoundary = `mixed_${crypto.randomBytes(12).toString("hex")}`;
  const altBoundary = `alt_${crypto.randomBytes(12).toString("hex")}`;

  const headers = [
    `From: CivicPulse <${from}>`,
    `To: ${to.join(", ")}`,
    `Subject: ${encodeSubject(safeSubject)}`,
    "MIME-Version: 1.0",
  ];

  const parts = [];

  if (attachments.length) {
    headers.push(`Content-Type: multipart/mixed; boundary="${mixedBoundary}"`);
  } else {
    headers.push(`Content-Type: multipart/alternative; boundary="${altBoundary}"`);
  }

  const alternativeParts = [];

  if (text) {
    alternativeParts.push(
      `--${altBoundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      encodeBase64Lines(Buffer.from(String(text), "utf8"))
    );
  }

  if (html) {
    alternativeParts.push(
      `--${altBoundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      encodeBase64Lines(Buffer.from(String(html), "utf8"))
    );
  }

  alternativeParts.push(`--${altBoundary}--`);

  if (attachments.length) {
    parts.push(
      `--${mixedBoundary}`,
      `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
      "",
      ...alternativeParts
    );

    for (const attachment of attachments) {
      if (!attachment || !attachment.content) {
        throw new Error("An email attachment is missing its content.");
      }

      const content = Buffer.isBuffer(attachment.content)
        ? attachment.content
        : Buffer.from(attachment.content);

      if (!content.length) {
        throw new Error("An email attachment is empty.");
      }

      const filename = sanitizeHeader(
        attachment.filename || attachment.name || "attachment"
      ).replace(/[\\/"]/g, "_");

      const contentType = sanitizeHeader(
        attachment.contentType || "application/octet-stream"
      );

      parts.push(
        `--${mixedBoundary}`,
        `Content-Type: ${contentType}; name="${filename}"`,
        "Content-Transfer-Encoding: base64",
        `Content-Disposition: attachment; filename="${filename}"`,
        "",
        encodeBase64Lines(content)
      );
    }

    parts.push(`--${mixedBoundary}--`);
  } else {
    parts.push(...alternativeParts);
  }

  const mimeMessage = [...headers, "", ...parts].join("\r\n");

  return Buffer.from(mimeMessage, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function sendComplaintEmail({
  to,
  subject,
  text,
  html,
  attachments = [],
}) {
  const config = getGmailConfig();
  const recipients = normalizeRecipients(to);

  const accessToken = await getGmailAccessToken(config);

  const raw = buildRawEmail({
    from: config.user,
    to: recipients,
    subject,
    text,
    html,
    attachments,
  });

  try {
    const response = await axios.post(
      GMAIL_SEND_URL,
      { raw },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    const messageId = response.data?.id || null;

    if (!messageId) {
      throw new Error("Gmail did not return a message ID.");
    }

    console.log("Gmail API accepted complaint email:", {
      messageId,
      recipientCount: recipients.length,
    });

    return {
      provider: "gmail",
      messageId,
      threadId: response.data?.threadId || null,
      accepted: recipients,
    };
  } catch (error) {
    const status = error.response?.status;
    const details =
      error.response?.data?.error?.message ||
      error.response?.data?.error_description ||
      error.message;

    console.error("Gmail API send failed:", {
      status: status || null,
      details,
    });

    throw new Error(
      status
        ? `Gmail API returned HTTP ${status}: ${details}`
        : `Could not send through Gmail API: ${details}`
    );
  }
}

module.exports = { sendComplaintEmail };
