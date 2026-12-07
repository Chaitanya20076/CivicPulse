
const express = require("express");

const requireFirebaseAuth = require("../middleware/requireFirebaseAuth");

const {
  verifyComplaintSatellite,
} = require("../controllers/satelliteController");

const router = express.Router();

router.post(
  "/:complaintId",
  requireFirebaseAuth,
  verifyComplaintSatellite
);

module.exports = router;
