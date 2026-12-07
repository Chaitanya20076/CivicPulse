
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
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");

  const categoryName = category?.label || "General civic infrastructure";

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
    model: process.env.SARVAM_TEXT_MODEL || "sarvam-105b",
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
