const axios = require("axios");

const SARVAM_URL = "https://api.sarvam.ai/v2/chat/completions";

function extractJson(content) {
  if (typeof content !== "string") throw new Error("Sarvam returned an empty response.");
  const cleaned = content.trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Sarvam response did not contain valid JSON.");
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function sarvamChat({ messages, model, maxTokens = 1400, temperature = 0.1 }) {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) throw new Error("SARVAM_API_KEY is missing from backend .env.");

  const response = await axios.post(
    SARVAM_URL,
    {
      model: model || process.env.SARVAM_VISION_MODEL || "glm5.3-flash",
      messages,
      temperature,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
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

  const content = response.data?.choices?.[0]?.message?.content;
  if (Array.isArray(content)) {
    return extractJson(content.map((part) => part.text || "").join("\n"));
  }
  return extractJson(content);
}

async function evaluateComplaintImage({ imageDataUri, issue, ocrLocation }) {
  const prompt = `You are an evidence-screening assistant for a civic issue reporting platform in India.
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

Rules:
1. geotag_visible is true only if the photo itself visibly shows both latitude and longitude text/coordinates. Do not infer GPS from the scene.
2. Read the visible coordinates if possible. Use decimal degrees. If unreadable, use null.
3. context_matches is true only if the visible scene reasonably depicts the issue described. If unclear or unrelated, false.
4. ai_generated is true only when there are noticeable visual signs that the image is AI-generated. Do not call ordinary image compression, blur, or a normal camera photo AI-generated.
5. This is a visual screening estimate, not forensic proof. If uncertain, explain uncertainty and use conservative values.
6. confidence must be a number from 0 to 1.

Citizen's issue description:
${issue}

Coordinates extracted earlier by OCR from the uploaded photo:
latitude=${ocrLocation.latitude}
longitude=${ocrLocation.longitude}

Check whether the coordinates you can read in the image are consistent with the OCR coordinates.`;

  const result = await sarvamChat({
    messages: [{
      role: "user",
      content: [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: imageDataUri } },
      ],
    }],
    maxTokens: 1200,
  });

  return result;
}

async function extractDepartmentContacts({ issue, location, resolvedLocation, searchResults }) {
  const place = [resolvedLocation.city, resolvedLocation.district, resolvedLocation.state, resolvedLocation.country]
    .filter(Boolean).filter((value, index, array) => array.indexOf(value) === index).join(", ");

  const prompt = `You are extracting government department contact candidates for a civic complaint in India.
Use ONLY the supplied Tavily search results. Do not invent departments, email addresses, phone numbers, or URLs.
The administrative location has already been reverse-geocoded from the complaint coordinates. Treat this as authoritative context and DO NOT infer a different city from the coordinates.
Resolved place: ${place}
Prefer the municipal corporation/local body responsible for this exact resolved place. Do not return authorities from other Indian cities.
Prefer official government sources (.gov.in, .nic.in, or clearly official government domains).
Return JSON:
{
  "departments": [
    {
      "department_name": "string",
      "responsibility": "why this department appears relevant",
      "emails": ["publicly listed email addresses found verbatim in sources"],
      "website": "official website URL or empty string",
      "jurisdiction": "jurisdiction indicated by sources",
      "confidence": 0.0,
      "source_urls": ["URLs from supplied results"]
    }
  ],
  "notes": "limitations or ambiguity"
}
Only include email addresses that appear verbatim in the supplied source content. If none are found, return an empty emails array. If the supplied sources do not establish a responsible authority for ${place}, return an empty departments array and explain why.`;

  return sarvamChat({
    model: process.env.SARVAM_TEXT_MODEL || "sarvam-105b",
    messages: [{
      role: "user",
      content: `${prompt}\n\nIssue: ${issue}\nOCR coordinates: ${location.latitude}, ${location.longitude}\nResolved location details: ${JSON.stringify(resolvedLocation)}\n\nTavily results:\n${JSON.stringify(searchResults).slice(0, 26000)}`,
    }],
    maxTokens: 1800,
  });
}

module.exports = { sarvamChat, evaluateComplaintImage, extractDepartmentContacts };
