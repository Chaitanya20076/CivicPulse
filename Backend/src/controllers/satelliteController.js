
const { db, admin } = require("../config/firebaseAdmin");
const {
  verifySatelliteChange,
} = require("../services/satelliteVerificationService");

async function verifyComplaintSatellite(req, res) {
  const complaintId = String(
    req.params.complaintId || ""
  ).trim();

  if (!complaintId) {
    return res.status(400).json({
      message: "Complaint ID is required.",
    });
  }

  const complaintRef = db
    .collection("complaints")
    .doc(complaintId);

  try {
    const snapshot = await complaintRef.get();

    if (!snapshot.exists) {
      return res.status(404).json({
        message: "Complaint not found.",
      });
    }

    const complaint = snapshot.data();

    if (complaint.userId !== req.user.uid) {
      return res.status(403).json({
        message: "You cannot verify another user's complaint.",
      });
    }

    if (complaint.evaluation?.passed !== true) {
      return res.status(409).json({
        message:
          "The complaint must pass image evaluation before satellite verification.",
      });
    }

    const latitude = complaint.location?.latitude;
    const longitude = complaint.location?.longitude;

    if (
      !Number.isFinite(Number(latitude)) ||
      !Number.isFinite(Number(longitude))
    ) {
      return res.status(422).json({
        message: "Valid OCR coordinates are missing.",
      });
    }

    await complaintRef.set(
      {
        satelliteVerification: {
          status: "running",
          startedAt:
            admin.firestore.FieldValue.serverTimestamp(),
        },
        updatedAt:
          admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    const result = await verifySatelliteChange({
      latitude,
      longitude,
    });

    await complaintRef.set(
      {
        satelliteVerification: {
          ...result,
          completedAt:
            admin.firestore.FieldValue.serverTimestamp(),
        },
        updatedAt:
          admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return res.json({
      message: "Satellite verification completed.",
      complaintId,
      satelliteVerification: result,
    });
  } catch (error) {
    console.error(
      "Satellite verification error:",
      error.response?.data || error.message
    );

    await complaintRef.set(
      {
        satelliteVerification: {
          status: "failed",
          error: error.message,
          failedAt:
            admin.firestore.FieldValue.serverTimestamp(),
        },
        updatedAt:
          admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    ).catch((writeError) => {
      console.error(
        "Could not save satellite failure:",
        writeError.message
      );
    });

    return res.status(502).json({
      message: "Satellite verification failed.",
      detail: error.message,
    });
  }
}

module.exports = {
  verifyComplaintSatellite,
};
