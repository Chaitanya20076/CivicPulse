const axios = require("axios");

async function sendOtpEmail(to, otp) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "CivicPulse";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo is not configured. Set BREVO_API_KEY and BREVO_SENDER_EMAIL in backend/.env.");
  }

  await axios.post(
    "https://api.brevo.com/v3/smtp/email",
    {
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject: "Your CivicPulse verification code",
      htmlContent: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;color:#07131f">
          <div style="font-size:24px;font-weight:700;color:#0c9f91">CivicPulse</div>
          <h2>Verify your email address</h2>
          <p>Use the verification code below to finish creating your CivicPulse account.</p>
          <div style="font-size:34px;font-weight:700;letter-spacing:10px;background:#f1faf8;padding:18px;text-align:center;border-radius:12px;color:#07131f">${otp}</div>
          <p>This code expires in <b>10 minutes</b>. Do not share it with anyone.</p>
          <p style="color:#64748b;font-size:13px">If you did not request this code, you can ignore this email.</p>
        </div>`,
      textContent: `Your CivicPulse verification code is ${otp}. It expires in 10 minutes. Do not share it with anyone.`,
    },
    {
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      timeout: 15000,
    }
  );
}

module.exports = { sendOtpEmail };
