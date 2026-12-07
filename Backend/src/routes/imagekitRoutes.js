const express = require("express");
const crypto = require("crypto");
const { admin } = require("../config/firebaseAdmin");

const router = express.Router();

router.get("/auth", async (req, res) => {
  try {
    const authorization = req.headers.authorization || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);

    if (!match) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const decodedToken = await admin.auth().verifyIdToken(match[1]);

    if (!decodedToken?.uid) {
      return res.status(401).json({ message: "Invalid Firebase session." });
    }

    const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

    if (!publicKey || !privateKey) {
      console.error("ImageKit credentials are missing from backend .env.");
      return res.status(500).json({
        message: "Image upload service is not configured on the server.",
      });
    }

    // ImageKit expects expiry as a Unix timestamp in seconds.
    const token = crypto.randomUUID();
    const expire = Math.floor(Date.now() / 1000) + 30 * 60;
    const signature = crypto
      .createHmac("sha1", privateKey)
      .update(token + expire)
      .digest("hex");

    return res.json({
      publicKey,
      token,
      expire,
      signature,
    });
  } catch (error) {
    console.error("ImageKit auth error:", error.message);
    return res.status(401).json({
      message: "Could not authorize image upload. Please log in again.",
    });
  }
});

module.exports = router;
