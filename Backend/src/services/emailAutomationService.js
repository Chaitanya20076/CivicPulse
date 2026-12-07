
const axios = require("axios");
const { admin } = require("../config/firebaseAdmin");
const { generateComplaintEmail } = require("./emailDraftService");
const { sendComplaintEmail } = require("./emailService");

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function htmlEscape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function makeHtml(body) {
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222">
      ${htmlEscape(body).replace(/\n/g, "<br>")}
      <br><br>
      <p>Regards,<br>CivicPulse Citizen Grievance Platform</p>
    </div>
  `;
}

function getImageHosts() {
  const hosts = ["ik.imagekit.io"];

  if (process.env.IMAGEKIT_URL_ENDPOINT) {
    let endpoint;

    try {
      endpoint = new URL(process.env.IMAGEKIT_URL_ENDPOINT);
    } catch {
      throw new Error("IMAGEKIT_URL_ENDPOINT is invalid.");
    }

    hosts.push(endpoint.hostname.toLowerCase());
  }

  return hosts;
}

async function getImageAttachment(imageUrl) {
  let parsed;

  try {
    parsed = new URL(imageUrl);
  } catch {
    throw new Error("Complaint image URL is invalid.");
  }

  if (
    parsed.protocol !== "https:" ||
    !getImageHosts().includes(parsed.hostname.toLowerCase())
  ) {
    throw new Error("Email attachment must be hosted on ImageKit.");
  }

  const response = await axios.get(imageUrl, {
    responseType: "arraybuffer",
    timeout: 30000,
    maxContentLength: MAX_IMAGE_BYTES,
    maxBodyLength: MAX_IMAGE_BYTES,
    validateStatus: (status) => status >= 200 && status < 300,
  });

  const contentType = String(response.headers["content-type"] || "")
    .split(";")[0]
    .trim()
    .toLowerCase();

  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  if (!extensions[contentType]) {
    throw new Error("Unsupported image format for email attachment.");
  }

  const content = Buffer.from(response.data);

  if (!content.length || content.length > MAX_IMAGE_BYTES) {
    throw new Error("Complaint image is empty or exceeds 8 MB.");
  }

  return {
    filename: `CivicPulse-Complaint.${extensions[contentType]}`,
    content,
    contentType,
  };
}

function choosePrimaryDepartment(departments) {
  const candidates = (departments || [])
    .map((department, index) => ({
      department,
      index,
      emails: (department.emails || [])
        .map((email) => String(email || "").trim().toLowerCase())
        .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)),
    }))
    .filter(({ department, emails }) =>
      emails.length > 0 &&
      department.sourceUrls?.length > 0 &&
      Number(department.confidence || 0) >= 0.5
    )
    .sort((a, b) => {
      const officialA = a.department.officialSourceUrls?.length > 0;
      const officialB = b.department.officialSourceUrls?.length > 0;

      if (officialA !== officialB) {
        return Number(officialB) - Number(officialA);
      }

      return Number(b.department.confidence || 0) -
        Number(a.department.confidence || 0);
    });

  if (!candidates.length) return null;

  const selected = candidates[0];

  return {
    department: selected.department,
    departmentIndex: selected.index,
    authorityRecipient: selected.emails[0],
  };
}
async function automateComplaintEmail({
  complaintId,
  complaintRef,
  complaint,
  departments,
}) {
  const autoSend =
    String(process.env.EMAIL_AUTO_SEND || "false").toLowerCase() === "true";

  const testMode =
    String(process.env.EMAIL_TEST_MODE || "true").toLowerCase() === "true";

  const testRecipient = String(process.env.EMAIL_TEST_RECIPIENT || "")
    .trim()
    .toLowerCase();

  try {
    const currentSnapshot = await complaintRef.get();

    const current = currentSnapshot.exists
      ? currentSnapshot.data()
      : {};

    if (current.emailDelivery?.status === "sent") {
      return {
        status: "already-sent",
        recipient: current.emailDelivery.recipient || null,
        messageId: current.emailDelivery.messageId || null,
      };
    }

    const selected = choosePrimaryDepartment(departments);

    if (!selected) {
      await complaintRef.set(
        {
          status: "Department Contact Missing",
          statusDetail:
            "No department email contact was found; no email was sent.",
          emailAutomation: {
            status: "skipped",
            reason: "No department email contact was found.",
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          },
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      return {
        status: "skipped",
        reason: "No department email contact was found.",
      };
    }

    if (testMode && autoSend && !testRecipient) {
      throw new Error(
        "EMAIL_TEST_RECIPIENT is required when EMAIL_TEST_MODE=true and EMAIL_AUTO_SEND=true."
      );
    }

    const deliveryRecipient = testMode
      ? testRecipient
      : selected.authorityRecipient;

    const draft = await generateComplaintEmail({
      complaint: {
        ...complaint,
        resolvedLocation:
          complaint.resolvedLocation || current.resolvedLocation,
      },
      department: selected.department,
      recipient: selected.authorityRecipient,
    });

    const emailDraft = {
      status: autoSend ? "ready-to-send" : "draft",
      recipient: deliveryRecipient || selected.authorityRecipient,
      authorityRecipient: selected.authorityRecipient,
      departmentIndex: selected.departmentIndex,
      departmentName:
        selected.department.departmentName || "Responsible department",
      subject: draft.subject,
      body: draft.body,
      testMode,
      generatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await complaintRef.set(
      {
        status: autoSend ? "Sending Email" : "Email Draft Ready",
        statusDetail: autoSend
          ? `Submitting email through Gmail to ${deliveryRecipient}`
          : "AI-generated complaint email is ready. Automatic sending is disabled.",
        emailDraft,
        emailAutomation: {
          status: autoSend ? "sending" : "draft-ready",
          provider: "gmail",
          testMode,
          autoSend,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    if (!autoSend) {
      return {
        status: "draft-ready",
        recipient: deliveryRecipient || selected.authorityRecipient,
        authorityRecipient: selected.authorityRecipient,
        testMode,
      };
    }

    const attachment = await getImageAttachment(complaint.imageUrl);

    const sendResult = await sendComplaintEmail({
      to: deliveryRecipient,
      subject: draft.subject,
      text: draft.body,
      html: makeHtml(draft.body),
      attachments: [attachment],
    });

    const emailDelivery = {
      status: "sent",
      provider: "gmail",
      sender: process.env.GMAIL_USER || null,
      recipient: deliveryRecipient,
      authorityRecipient: selected.authorityRecipient,
      departmentName:
        selected.department.departmentName || "Responsible department",
      subject: draft.subject,
      messageId: sendResult.messageId || null,
      threadId: sendResult.threadId || null,
      testMode,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await complaintRef.set(
      {
        emailDraft: {
          ...emailDraft,
          status: "sent",
        },
        emailDelivery,
        emailAutomation: {
          status: "sent",
          provider: "gmail",
          testMode,
          messageId: sendResult.messageId || null,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        status: "Email Sent",
        statusDetail: testMode
          ? `Gmail accepted the test email for ${deliveryRecipient}. Intended authority: ${selected.authorityRecipient}`
          : `Gmail accepted the complaint email for ${deliveryRecipient}`,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return {
      status: "sent",
      provider: "gmail",
      sender: process.env.GMAIL_USER || null,
      recipient: deliveryRecipient,
      authorityRecipient: selected.authorityRecipient,
      department: emailDelivery.departmentName,
      messageId: emailDelivery.messageId,
      testMode,
    };
  } catch (error) {
    console.error(
      "Automatic complaint email workflow failed:",
      error.message
    );

    await complaintRef.set(
      {
        status: "Email Failed",
        statusDetail:
          `AI evaluation and department discovery completed, but Gmail email delivery failed: ${error.message}`,
        emailAutomation: {
          status: "failed",
          provider: "gmail",
          error: error.message,
          failedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    ).catch((writeError) => {
      console.error(
        "Could not save email failure:",
        writeError.message
      );
    });

    return {
      status: "failed",
      provider: "gmail",
      error: error.message,
    };
  }
}

module.exports = { automateComplaintEmail };
