const express = require("express");
const requireFirebaseAuth = require("../middleware/requireFirebaseAuth");
const { evaluateComplaint } = require("../controllers/evaluationController");

const router = express.Router();

router.post("/:complaintId", requireFirebaseAuth, evaluateComplaint);

module.exports = router;
