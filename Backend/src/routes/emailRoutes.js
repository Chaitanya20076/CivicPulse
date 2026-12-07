
const express = require("express");

const requireFirebaseAuth = require("../middleware/requireFirebaseAuth");

const {
  generateEmailDraft,
  sendGeneratedEmail,
} = require("../controllers/emailController");

const router = express.Router();

router.post(
  "/:complaintId/generate",
  requireFirebaseAuth,
  generateEmailDraft
);

router.post(
  "/:complaintId/send",
  requireFirebaseAuth,
  sendGeneratedEmail
);

module.exports = router;
