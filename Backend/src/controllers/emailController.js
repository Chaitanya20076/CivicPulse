
const axios = require("axios");
const { db, admin } = require("../config/firebaseAdmin");

const {
  generateComplaintEmail,
} = require("../services/emailDraftService");

const {
  sendComplaintEmail,
} = require("../services/emailService");

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function createHtmlEmail(body) {
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222">
      ${escapeHtml(body).replace(/\n/g, "<br>")}
      <br><br>
      <p>Regards,<br>CivicPulse Citizen Grievance Platform</p>
    </div>
  `;
}

function getAllowedImageHosts() {
  const hosts = ["ik.imagekit.io"];

  if (process.env.IMAGEKIT_URL_ENDPOINT) {
    const endpoint = new URL(process.env.IMAGEKIT_URL_ENDPOINT);
    hosts.push(endpoint.hostname.toLowerCase());
  }

  return hosts;
}

async function downloadComplaintImage(imageUrl) {
  let parsed;

  try {
    parsed = new URL(imageUrl);
  } catch {
    throw new Error("Complaint image URL is invalid.");
  }

  if (
    parsed.protocol !== "https:" ||
    !getAllowedImageHosts().includes(parsed.hostname.toLowerCase())
  ) {
    throw new Error("Image attachment must be hosted on ImageKit.");
  }

  const response = await axios.get(imageUrl, {
    responseType: "arraybuffer",
    timeout: 30000,
    maxContentLength: MAX_IMAGE_BYTES,
    maxBodyLength: MAX_IMAGE_BYTES,
  });

  const contentType = String(
    response.headers["content-type"] || ""
  )
    .split(";")[0]
    .trim()
    .toLowerCase();

  const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  if (!allowedTypes[contentType]) {
    throw new Error("Unsupported complaint image format.");
  }

  const buffer = Buffer.from(response.data);

  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) {
    throw new Error("Complaint image is empty or exceeds 8 MB.");
  }

  return {
    filename: `CivicPulse-Complaint.${allowedTypes[contentType]}`,
    content: buffer,
    contentType,
  };
}

async function getOwnedComplaint(req) {
  const complaintId = String(req.params.complaintId || "").trim();

  if (!complaintId || complaintId.length > 150) {
    throw new Error("A valid complaint ID is required.");
  }

  const ref = db.collection("complaints").doc(complaintId);
  const snapshot = await ref.get();

  if (!snapshot.exists) {
    const error = new Error("Complaint not found.");
    error.statusCode = 404;
    throw error;
  }

  const complaint = snapshot.data();

  if (complaint.userId !== req.user.uid) {
    const error = new Error("You are not allowed to access this complaint.");
    error.statusCode = 403;
    throw error;
  }

  if (complaint.evaluation?.passed !== true) {
    const error = new Error(
      "Only complaints that passed image evaluation can be emailed."
    );
    error.statusCode = 422;
    throw error;
  }

  if (!complaint.imageUrl || !complaint.issue) {
    const error = new Error(
      "Complaint is missing its image or issue description."
    );
    error.statusCode = 422;
    throw error;
  }

  return { ref, complaint, complaintId };
}

function getDepartmentRecipient(complaint, body) {
  const departmentIndex = Number(body.departmentIndex);

  if (
    !Number.isInteger(departmentIndex) ||
    departmentIndex < 0 ||
    departmentIndex >= (complaint.departments || []).length
  ) {
    throw new Error("Select a valid departmentIndex.");
  }

  const department = complaint.departments[departmentIndex];

  const recipient = String(body.recipient || "")
    .trim()
    .toLowerCase();

  const allowedEmails = (department.emails || []).map((email) =>
    String(email).trim().toLowerCase()
  );

  if (!recipient || !allowedEmails.includes(recipient)) {
    throw new Error(
      "Recipient must be an email listed under the selected department."
    );
  }

  return { department, recipient, departmentIndex };
}

async function generateEmailDraft(req, res) {
  try {
    const { ref, complaint, complaintId } =
      await getOwnedComplaint(req);

    const {
      department,
      recipient,
      departmentIndex,
    } = getDepartmentRecipient(complaint, req.body || {});

    const draft = await generateComplaintEmail({
      complaint,
      department,
      recipient,
    });

    const emailDraft = {
      status: "draft",
      recipient,
      departmentIndex,
      departmentName: department.departmentName,
      subject: draft.subject,
      body: draft.body,
      generatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await ref.set(
      {
        emailDraft,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return res.json({
      message: "Email draft generated successfully. No email has been sent.",
      complaintId,
      emailDraft: {
        ...emailDraft,
        generatedAt: new Date().toISOString(),
      },
      attachment: {
        filename: "CivicPulse-Complaint",
        includedWhenSent: true,
      },
    });
  } catch (error) {
    console.error("Email draft generation failed:", error.message);

    return res.status(error.statusCode || 502).json({
      message: error.message || "Could not generate email draft.",
    });
  }
}

async function sendGeneratedEmail(req, res) {
  try {
    const { ref, complaint, complaintId } =
      await getOwnedComplaint(req);

    const draft = complaint.emailDraft;

    if (!draft || draft.status !== "draft") {
      return res.status(409).json({
        message: "Generate an email draft before sending.",
      });
    }

    if (req.body?.confirmSend !== true) {
      return res.status(400).json({
        message: "Set confirmSend to true to authorize email delivery.",
      });
    }

    const {
      department,
      recipient,
      departmentIndex,
    } = getDepartmentRecipient(complaint, {
      departmentIndex: req.body?.departmentIndex,
      recipient: req.body?.recipient,
    });

    if (
      recipient !== draft.recipient ||
      departmentIndex !== draft.departmentIndex ||
      department.departmentName !== draft.departmentName
    ) {
      return res.status(409).json({
        message:
          "The selected recipient does not match the saved email draft. Generate a new draft first.",
      });
    }

    if (complaint.emailDelivery?.status === "sent") {
      return res.status(409).json({
        message: "An email has already been sent for this complaint draft.",
        emailDelivery: complaint.emailDelivery,
      });
    }

    const attachment = await downloadComplaintImage(
      complaint.imageUrl
    );

    const result = await sendComplaintEmail({
      to: recipient,
      subject: draft.subject,
      text: draft.body,
      html: createHtmlEmail(draft.body),
      attachments: [attachment],
    });

    const accepted = (result.accepted || []).map((email) =>
      String(email).toLowerCase()
    );

    if (!accepted.includes(recipient)) {
      throw new Error(
        "Gmail did not confirm acceptance of the selected recipient."
      );
    }

    const emailDelivery = {
      status: "sent",
      recipient,
      departmentName: department.departmentName,
      subject: draft.subject,
      messageId: result.messageId || null,
      accepted,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await ref.set(
      {
        emailDraft: {
          ...draft,
          status: "sent",
        },
        emailDelivery,
        status: "Email Sent",
        statusDetail: `Complaint email sent to ${recipient}`,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return res.json({
      message: "Complaint email sent successfully.",
      complaintId,
      recipient,
      department: department.departmentName,
      subject: draft.subject,
      attachment: attachment.filename,
      messageId: result.messageId || null,
      status: "sent",
    });
  } catch (error) {
    console.error(
      "Complaint email sending failed:",
      error.response?.data || error.message
    );

    return res.status(error.statusCode || 502).json({
      message: error.message || "Could not send complaint email.",
    });
  }
}

module.exports = {
  generateEmailDraft,
  sendGeneratedEmail,
};
