const { sarvamChat } = require("./sarvamService");

async function generateComplaintEmail({
  complaint,
  department,
  recipient,
}) {
  const location = complaint.resolvedLocation || {};
  const coordinates = complaint.location || {};

  const prompt = `
You are CivicPulse's AI civic grievance communication assistant.

Write a professional, respectful, clear complaint email to a government authority in India.

COMPLAINT:
Issue: ${complaint.issue}

LOCATION:
City: ${location.city || "Not available"}
District: ${location.district || "Not available"}
State: ${location.state || "Not available"}
Country: ${location.country || "India"}

COORDINATES:
Latitude: ${coordinates.latitude ?? "Not available"}
Longitude: ${coordinates.longitude ?? "Not available"}

RESPONSIBLE AUTHORITY:
Department: ${department.departmentName || "Responsible department"}
Responsibility: ${department.responsibility || "Not specified"}
Recipient: ${recipient}

INSTRUCTIONS:
1. Write as a concerned citizen.
2. Explain the reported civic issue and its location.
3. Politely request inspection and appropriate action.
4. Mention that a photograph is attached.
5. Include coordinates when available.
6. Keep it professional, concise and specific.
7. Do not invent dates, incidents, impacts or personal details.
8. Do not claim the authority has already been contacted.
9. Do not mention AI or internal evaluation.
10. Do not threaten or blame officials.

Return ONLY valid JSON:
{
  "subject": "Professional email subject",
  "body": "Complete plain-text email body"
}
`;

  const result = await sarvamChat({
    model: process.env.SARVAM_TEXT_MODEL || "sarvam-105b",
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    maxTokens: 1200,
    temperature: 0.2,
  });

  const subject = String(result.subject || "").trim();
  const body = String(result.body || "").trim();

  if (!subject || !body) {
    throw new Error("Sarvam returned an incomplete email draft.");
  }

  if (subject.length > 200 || body.length > 10000) {
    throw new Error("Sarvam generated an email exceeding the allowed length.");
  }

  return { subject, body };
}

module.exports = { generateComplaintEmail };