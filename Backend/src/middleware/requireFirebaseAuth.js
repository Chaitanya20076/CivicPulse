const { admin } = require("../config/firebaseAdmin");

async function requireFirebaseAuth(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);

    if (!match) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const decoded = await admin.auth().verifyIdToken(match[1]);
    req.user = { uid: decoded.uid, email: decoded.email || null };
    return next();
  } catch (error) {
    console.error("Firebase token verification failed:", error.message);
    return res.status(401).json({ message: "Your session is invalid or expired. Please sign in again." });
  }
}

module.exports = requireFirebaseAuth;
