const crypto = require("crypto");

function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOtp(email, otp) {
  const secret = process.env.OTP_HASH_SECRET;
  if (!secret) throw new Error("OTP_HASH_SECRET is missing from backend/.env.");
  return crypto.createHmac("sha256", secret)
    .update(`${email.toLowerCase()}:${otp}`)
    .digest("hex");
}

function safeCompareHex(a, b) {
  const left = Buffer.from(a || "", "hex");
  const right = Buffer.from(b || "", "hex");
  return left.length === right.length && left.length > 0 && crypto.timingSafeEqual(left, right);
}

function emailKey(email) {
  return crypto.createHash("sha256").update(email.toLowerCase()).digest("hex");
}

module.exports = { generateOtp, hashOtp, safeCompareHex, emailKey };
