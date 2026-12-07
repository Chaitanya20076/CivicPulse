const { admin, db } = require("../config/firebaseAdmin");
const { sendOtpEmail } = require("../services/brevoService");
const { generateOtp, hashOtp, safeCompareHex, emailKey } = require("../utils/otpUtils");

const OTP_COLLECTION = "civicpulse_email_otp";
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

async function sendOtp(req, res) {
  try {
    const email = normalizeEmail(req.body.email);
    if (!validEmail(email)) return res.status(400).json({ message: "Enter a valid email address." });

    // Avoid creating OTP challenges for existing Firebase accounts.
    try {
      await admin.auth().getUserByEmail(email);
      return res.status(409).json({ message: "An account already exists with this email. Please sign in instead." });
    } catch (error) {
      if (error.code !== "auth/user-not-found") throw error;
    }

    const ref = db.collection(OTP_COLLECTION).doc(emailKey(email));
    const existing = await ref.get();
    const now = Date.now();
    if (existing.exists && existing.data().resendAfter > now) {
      const seconds = Math.ceil((existing.data().resendAfter - now) / 1000);
      return res.status(429).json({ message: `Please wait ${seconds} seconds before requesting another code.` });
    }

    const otp = generateOtp();
    await sendOtpEmail(email, otp);

    await ref.set({
      email,
      otpHash: hashOtp(email, otp),
      expiresAt: now + OTP_TTL_MS,
      resendAfter: now + RESEND_COOLDOWN_MS,
      attempts: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return res.json({ message: "Verification code sent. Check your inbox and spam folder." });
  } catch (error) {
    console.error("sendOtp:", error.response?.data || error.message);
    return res.status(500).json({ message: "Unable to send the verification code. Check the email configuration and try again." });
  }
}

async function verifyOtp(req, res) {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const code = String(req.body.code || "").trim();

    if (!validEmail(email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
    if (!/^\d{6}$/.test(code)) return res.status(400).json({ message: "Enter the 6-digit verification code." });

    const ref = db.collection(OTP_COLLECTION).doc(emailKey(email));
    const snapshot = await ref.get();
    if (!snapshot.exists) return res.status(400).json({ message: "No active verification code found. Request a new code." });

    const challenge = snapshot.data();
    const now = Date.now();
    if (challenge.expiresAt <= now) {
      await ref.delete();
      return res.status(400).json({ message: "This code has expired. Request a new one." });
    }
    if (challenge.attempts >= MAX_ATTEMPTS) {
      await ref.delete();
      return res.status(429).json({ message: "Too many incorrect attempts. Request a new code." });
    }

    const submittedHash = hashOtp(email, code);
    if (!safeCompareHex(challenge.otpHash, submittedHash)) {
      await ref.update({ attempts: admin.firestore.FieldValue.increment(1) });
      const remaining = Math.max(0, MAX_ATTEMPTS - challenge.attempts - 1);
      return res.status(400).json({ message: `Incorrect verification code. ${remaining} attempt(s) remaining.` });
    }

    // OTP is valid: create a verified Firebase user, then issue a short-lived custom token.
    let userRecord;
    try {
      userRecord = await admin.auth().createUser({
        email,
        password,
        emailVerified: true,
        disabled: false,
      });
    } catch (error) {
      if (error.code === "auth/email-already-exists") {
        await ref.delete();
        return res.status(409).json({ message: "An account already exists with this email. Please sign in." });
      }
      throw error;
    }

    const customToken = await admin.auth().createCustomToken(userRecord.uid);
    await ref.delete();

    return res.json({
      message: "Email verified and account created successfully.",
      customToken,
      user: { uid: userRecord.uid, email: userRecord.email, emailVerified: true },
    });
  } catch (error) {
    console.error("verifyOtp:", error.message);
    return res.status(500).json({ message: "Unable to verify the code and create your account. Please try again." });
  }
}

module.exports = { sendOtp, verifyOtp };
