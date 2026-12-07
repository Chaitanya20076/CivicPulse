const axios = require("axios");
const { db, admin } = require("../config/firebaseAdmin");
const { evaluateComplaintImage } = require("../services/sarvamService");
const {
  findResponsibleDepartments,
} = require("../services/authorityService");
const {
  reverseGeocodeCoordinates,
} = require("../services/geocodingService");
const {
  automateComplaintEmail,
} = require("../services/emailAutomationService");

const COMPLAINTS = "complaints";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const COORDINATE_TOLERANCE = Number(
  process.env.GPS_COORDINATE_TOLERANCE || 0.002
);

function validCoordinates(location) {
  return (
    location &&
    Number.isFinite(Number(location.latitude)) &&
    Number.isFinite(Number(location.longitude)) &&
    Number(location.latitude) >= -90 &&
    Number(location.latitude) <= 90 &&
    Number(location.longitude) >= -180 &&
    Number(location.longitude) <= 180
  );
}

function coordinatesMatch(vision, ocr) {
  const lat = Number(vision.visible_latitude);
  const lon = Number(vision.visible_longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return false;
  }

  return (
    Math.abs(lat - Number(ocr.latitude)) <= COORDINATE_TOLERANCE &&
    Math.abs(lon - Number(ocr.longitude)) <= COORDINATE_TOLERANCE
  );
}

async function downloadImageKitImage(imageUrl) {
  let parsed;

  try {
    parsed = new URL(imageUrl);
  } catch {
    throw new Error("Complaint image URL is invalid.");
  }

  const configuredEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

  let allowedHosts = ["ik.imagekit.io"];

  if (configuredEndpoint) {
    try {
      allowedHosts.push(
        new URL(configuredEndpoint).hostname.toLowerCase()
      );
    } catch {
      throw new Error(
        "IMAGEKIT_URL_ENDPOINT is invalid in backend .env."
      );
    }
  }

  if (
    parsed.protocol !== "https:" ||
    !allowedHosts.includes(parsed.hostname.toLowerCase())
  ) {
    throw new Error(
      "Complaint image must be hosted on the configured ImageKit domain."
    );
  }

  const response = await axios.get(imageUrl, {
    responseType: "arraybuffer",
    timeout: 30000,
    maxContentLength: MAX_IMAGE_BYTES,
    maxBodyLength: MAX_IMAGE_BYTES,
    validateStatus: (status) => status >= 200 && status < 300,
  });

  const contentType = String(
    response.headers["content-type"] || ""
  )
    .split(";")[0]
    .trim()
    .toLowerCase();

  if (
    ![
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ].includes(contentType)
  ) {
    throw new Error(
      "The complaint URL did not return a supported image."
    );
  }

  const buffer = Buffer.from(response.data);

  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error(
      "Complaint image is empty or exceeds the 8 MB evaluation limit."
    );
  }

  return `data:${contentType};base64,${buffer.toString("base64")}`;
}

async function updateComplaint(ref, data) {
  await ref.set(
    {
      ...data,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

async function evaluateComplaint(req, res) {
  const complaintId = String(
    req.params.complaintId || ""
  ).trim();

  if (!complaintId || complaintId.length > 150) {
    return res.status(400).json({
      message: "A valid complaint ID is required.",
    });
  }

  const complaintRef = db
    .collection(COMPLAINTS)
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
        message: "You are not allowed to evaluate this complaint.",
      });
    }

    const forceReevaluation =
      String(req.query.force || "").toLowerCase() === "true";

    if (
      complaint.evaluation?.status === "completed" &&
      !forceReevaluation
    ) {
      return res.json({
        message: "Evaluation has already been completed.",
        complaintId,
        evaluation: complaint.evaluation,
        departments: complaint.departments || [],
      });
    }

    if (complaint.evaluation?.status === "running") {
      return res.status(409).json({
        message: "Evaluation is already running for this complaint.",
      });
    }

    if (
      !complaint.issue ||
      !complaint.imageUrl ||
      !validCoordinates(complaint.location)
    ) {
      return res.status(422).json({
        message:
          "Complaint is missing its issue description, image URL, or valid OCR coordinates.",
      });
    }

    // STEP 1: Start image evaluation.
    await updateComplaint(complaintRef, {
      status: "Evaluating",
      statusDetail: "Checking image evidence",
      evaluation: {
        status: "running",
        startedAt:
          admin.firestore.FieldValue.serverTimestamp(),
      },
    });

    // STEP 2: Download the original ImageKit image.
    const imageDataUri = await downloadImageKitImage(
      complaint.imageUrl
    );

    // STEP 3: AI image evaluation.
    const vision = await evaluateComplaintImage({
      imageDataUri,
      issue: complaint.issue,
      ocrLocation: complaint.location,
    });

    const geotagVisible =
      vision.geotag_visible === true;

    const coordinateMatch =
      geotagVisible &&
      coordinatesMatch(vision, complaint.location);

    const contextMatches =
      vision.context_matches === true;

    const aiGenerated =
      vision.ai_generated === true;

    const checks = {
      geotaggedPhoto:
        geotagVisible && coordinateMatch,

      coordinatesMatch: coordinateMatch,

      issueContextMatches: contextMatches,

      appearsAiGenerated: aiGenerated,

      confidence: Math.max(
        0,
        Math.min(1, Number(vision.confidence) || 0)
      ),

      reasons: {
        geotag: String(vision.reasons?.geotag || ""),
        context: String(vision.reasons?.context || ""),
        aiGenerated: String(
          vision.reasons?.ai_generated || ""
        ),
      },

      visibleCoordinates: {
        latitude: Number.isFinite(
          Number(vision.visible_latitude)
        )
          ? Number(vision.visible_latitude)
          : null,

        longitude: Number.isFinite(
          Number(vision.visible_longitude)
        )
          ? Number(vision.visible_longitude)
          : null,
      },

      ocrCoordinates: {
        latitude: Number(complaint.location.latitude),
        longitude: Number(complaint.location.longitude),
      },
    };

    const passed =
      checks.geotaggedPhoto &&
      checks.issueContextMatches &&
      !checks.appearsAiGenerated;

    // STEP 4: Save evaluation result.
    await updateComplaint(complaintRef, {
      status: passed
        ? "Finding Department"
        : "Evaluation Rejected",

      statusDetail: passed
        ? "Image checks passed; researching responsible departments"
        : "Image evidence did not pass all checks",

      evaluation: {
        status: passed ? "researching" : "rejected",
        checks,
        passed,
        evaluatedAt:
          admin.firestore.FieldValue.serverTimestamp(),
      },
    });

    if (!passed) {
      return res.json({
        message:
          "The complaint did not pass all image-evaluation checks.",
        complaintId,
        passed: false,
        checks,
        departments: [],
      });
    }

    // STEP 5: Reverse geocode coordinates.
    let resolvedLocation;

    try {
      resolvedLocation = await reverseGeocodeCoordinates({
        latitude: complaint.location.latitude,
        longitude: complaint.location.longitude,
      });
    } catch (geocodeError) {
      console.error(
        "Complaint reverse geocoding failed:",
        geocodeError.message
      );

      await complaintRef.set(
        {
          status: "Location Resolution Failed",

          statusDetail:
            "Image checks passed, but the complaint location could not be reliably resolved. Department search was not run.",

          departments: [],

          departmentResearch: {
            status: "location-unresolved",
            notes: geocodeError.message,
            researchedAt:
              admin.firestore.FieldValue.serverTimestamp(),
          },

          evaluation: {
            status: "completed",
            completedAt:
              admin.firestore.FieldValue.serverTimestamp(),
          },

          updatedAt:
            admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      return res.json({
        message:
          "Image evaluation passed, but department research was safely stopped because the location could not be resolved.",

        complaintId,
        passed: true,
        checks,
        departments: [],
        departmentResearchStatus: "location-unresolved",
        researchNotes: geocodeError.message,
      });
    }

    // STEP 6: Discover responsible departments.
    const authorityResults =
      await findResponsibleDepartments({
        issue: complaint.issue,
        location: complaint.location,
        resolvedLocation,
      });

    const departments =
      authorityResults.departments || [];

    const hasEmailContact = departments.some(
      (department) =>
        Array.isArray(department.emails) &&
        department.emails.some(
          (email) => String(email || "").trim()
        )
    );

    // STEP 7: Save departments before email generation.
    await complaintRef.set(
      {
        status: hasEmailContact
          ? "Generating Email"
          : departments.length
            ? "Department Found"
            : "Department Not Found",

        statusDetail: hasEmailContact
          ? "Departments identified. Automatically preparing the complaint email."
          : departments.length
            ? "Departments identified, but no usable email contact was found."
            : "No responsible department could be confidently identified.",

        resolvedLocation,

        departments,

        departmentResearch: {
          status: "completed",
          notes: authorityResults.notes,
          sources: authorityResults.sources,
          tavilyAnswers: authorityResults.tavilyAnswers,
          researchedAt:
            admin.firestore.FieldValue.serverTimestamp(),
        },

        evaluation: {
          status: "completed",
          completedAt:
            admin.firestore.FieldValue.serverTimestamp(),
        },

        updatedAt:
          admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    // STEP 8: Automatically generate and send the email.
    let emailAutomation = {
      status: "skipped",
      reason: "No department email contact was found.",
    };

    if (hasEmailContact) {
      emailAutomation = await automateComplaintEmail({
        complaintId,
        complaintRef,

        complaint: {
          ...complaint,
          resolvedLocation,

          evaluation: {
            ...(complaint.evaluation || {}),
            checks,
            passed: true,
            status: "completed",
          },
        },

        departments,
      });
    }

    // STEP 9: Read final Firestore state.
    const finalSnapshot = await complaintRef.get();

    const finalComplaint = finalSnapshot.exists
      ? finalSnapshot.data()
      : {};

    return res.json({
      message:
        "Image evaluation, department research, and configured email automation completed.",

      complaintId,
      passed: true,
      checks,
      resolvedLocation,
      departments,
      researchNotes: authorityResults.notes,
      sources: authorityResults.sources,
      emailAutomation,
      emailDraft: finalComplaint.emailDraft || null,
      emailDelivery: finalComplaint.emailDelivery || null,
    });
  } catch (error) {
    console.error(
      "Complaint evaluation failed:",
      error.response?.data || error.message
    );

    await complaintRef.set(
      {
        status: "Evaluation Failed",

        statusDetail:
          error.message || "Evaluation service failed",

        evaluation: {
          status: "failed",
          error: error.message || "Unknown evaluation error",
          failedAt:
            admin.firestore.FieldValue.serverTimestamp(),
        },

        updatedAt:
          admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    ).catch((writeError) => {
      console.error(
        "Could not save evaluation failure:",
        writeError.message
      );
    });

    return res.status(502).json({
      message:
        "Evaluation could not be completed. Check backend logs and API configuration.",

      detail: error.message,
    });
  }
}

module.exports = { evaluateComplaint };