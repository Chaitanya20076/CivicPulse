
const axios = require("axios");

const SARVAM_URL = "https://api.sarvam.ai/v2/chat/completions";

// ======================================================
// 1. JSON EXTRACTION
// ======================================================

function extractJson(content) {
  if (Array.isArray(content)) {
    content = content
      .map((part) => part.text || "")
      .join("\n");
  }

  if (typeof content !== "string") {
    throw new Error("Sarvam returned an empty response.");
  }

  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start < 0 || end <= start) {
    throw new Error(
      "Sarvam response did not contain valid JSON."
    );
  }

  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch (error) {
    throw new Error(
      `Failed to parse Sarvam JSON: ${error.message}`
    );
  }
}

// ======================================================
// 2. SARVAM CHAT API
// ======================================================

async function sarvamChat({
  messages,
  model,
  maxTokens = 1400,
  temperature = 0.1,
}) {
  const apiKey = process.env.SARVAM_API_KEY;

  if (!apiKey) {
    throw new Error(
      "SARVAM_API_KEY is missing from backend .env."
    );
  }

  const response = await axios.post(
    SARVAM_URL,
    {
      model:
        model ||
        process.env.SARVAM_VISION_MODEL ||
        "glm5.3-flash",

      messages,
      temperature,
      max_tokens: maxTokens,

      response_format: {
        type: "json_object",
      },

      reasoning_effort: "low",
    },
    {
      headers: {
        "api-subscription-key": apiKey,
        "Content-Type": "application/json",
      },

      timeout: 120000,
      maxBodyLength: 12 * 1024 * 1024,
    }
  );

  const content =
    response.data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error(
      "Sarvam returned no message content."
    );
  }

  return extractJson(content);
}

// ======================================================
// 3. COMPLAINT IMAGE EVALUATION
// ======================================================

async function evaluateComplaintImage({
  imageDataUri,
  issue,
  ocrLocation,
}) {
  if (!imageDataUri || !issue || !ocrLocation) {
    throw new Error(
      "Image data, complaint issue, and OCR location are required."
    );
  }

  const prompt = `
You are an evidence-screening assistant for a civic issue reporting platform in India.

Inspect the attached photograph and the citizen's issue description.

Return ONLY a JSON object with this exact shape:

{
  "geotag_visible": boolean,
  "visible_latitude": number|null,
  "visible_longitude": number|null,
  "context_matches": boolean,
  "ai_generated": boolean,
  "confidence": number,
  "reasons": {
    "geotag": "short explanation",
    "context": "short explanation",
    "ai_generated": "short explanation"
  }
}

STRICT RULES:

1. geotag_visible is true only if the photo itself visibly shows both latitude and longitude coordinates.

2. Never infer GPS coordinates from the surrounding scene.

3. Read the visible coordinates if possible.
   Use decimal degrees.
   If unreadable, return null.

4. context_matches is true only if the visible scene reasonably depicts the issue described by the citizen.

5. If the image is unclear, unrelated, or does not provide sufficient evidence, return false for context_matches.

6. ai_generated is true only when there are noticeable visual signs that the image is AI-generated.

7. Do not classify ordinary image compression, blur, lighting, or normal camera photographs as AI-generated.

8. This is a visual screening estimate, not forensic proof.

9. If uncertain, explain the uncertainty and use conservative values.

10. confidence must be a number between 0 and 1.

CITIZEN'S COMPLAINT:
${issue}

COORDINATES EXTRACTED EARLIER BY OCR:
Latitude: ${ocrLocation.latitude}
Longitude: ${ocrLocation.longitude}

Check whether the coordinates visible in the photograph are consistent with the OCR coordinates.
`;

  const result = await sarvamChat({
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: prompt,
          },
          {
            type: "image_url",
            image_url: {
              url: imageDataUri,
            },
          },
        ],
      },
    ],

    maxTokens: 1200,
  });

  return result;
}

// ======================================================
// 4. DEPARTMENT CONTACT EXTRACTION
// ======================================================

async function extractDepartmentContacts({
  issue,
  location,
  resolvedLocation,
  searchResults,
  category,
}) {
  const place = [
    resolvedLocation.city,
    resolvedLocation.district,
    resolvedLocation.state,
    resolvedLocation.country,
  ]
    .filter(Boolean)
    .filter(
      (value, index, array) =>
        array.indexOf(value) === index
    )
    .join(", ");

  const categoryName =
    category?.label || "General civic infrastructure";

  const prompt = `
You are a government authority research assistant for CivicPulse, an Indian civic grievance platform.

YOUR TASK:
Identify up to FIVE genuinely relevant government departments or public authorities that can handle the citizen's exact complaint.

CITIZEN COMPLAINT:
${issue}

COMPLAINT CATEGORY:
${categoryName}

AUTHORITATIVE REVERSE-GEOCODED LOCATION:
${place}

STRICT RULES:

1. The reverse-geocoded location is authoritative. Do not infer another city.

2. Select departments based on the actual complaint, not generic municipal search results.

3. A lift/elevator/escalator complaint must relate to lift maintenance, public infrastructure, building engineering, accessibility, or the authority managing that facility.

4. A road complaint must relate to roads, public works, or municipal engineering.

5. A streetlight complaint must relate to electrical or street-lighting maintenance.

6. A water complaint must relate to water supply or the relevant water board.

7. A drainage complaint must relate to drainage, sewerage, or stormwater.

8. A garbage complaint must relate to sanitation or solid waste management.

9. Never return a garbage or solid-waste authority for an unrelated complaint.

10. Do not return departments simply because their email address appears in a search result.

11. Do not return authorities belonging to another city or district.

12. Prefer the authority with direct operational responsibility. A general municipal corporation may be included as a secondary escalation authority only when the sources support that role.

13. Do not invent department names, email addresses, websites, phone numbers, or source URLs.

14. Every returned department must have at least one supplied source URL that supports its relevance.

15. Emails must appear verbatim in the supplied source content. If no email is available, return an empty emails array.

16. If the evidence is weak, return fewer departments. An empty array is better than an irrelevant department.

17. Do not manufacture confidence. Use a conservative value between 0 and 1.

18. Return distinct departments, not repeated variations of the same authority.

Return ONLY valid JSON in this exact structure:

{
  "departments": [
    {
      "department_name": "Exact department or authority name",
      "responsibility": "Specific reason this authority handles this complaint",
      "emails": [],
      "website": "",
      "jurisdiction": "Verified jurisdiction",
      "confidence": 0.0,
      "source_urls": []
    }
  ],
  "notes": "Explain missing contacts, uncertain jurisdiction, or why no suitable authority was found."
}

Only use the supplied search results. Do not use outside assumptions.
`;

  return sarvamChat({
    model:
      process.env.SARVAM_TEXT_MODEL ||
      "sarvam-105b",

    messages: [
      {
        role: "user",
        content:
          `${prompt}\n\n` +
          `OCR coordinates: ${location.latitude}, ${location.longitude}\n` +
          `Resolved location details: ${JSON.stringify(resolvedLocation)}\n\n` +
          `SUPPLIED TAVILY SEARCH RESULTS:\n${JSON.stringify(searchResults).slice(0, 26000)}`,
      },
    ],

    maxTokens: 2400,
    temperature: 0.1,
  });
}

// ======================================================
// 5. EXPORT ALL FUNCTIONS
// ======================================================

module.exports = {
  sarvamChat,
  evaluateComplaintImage,
  extractDepartmentContacts,
};
