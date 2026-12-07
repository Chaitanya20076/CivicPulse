
const { tavilySearch } = require("./tavilyService");
const { extractDepartmentContacts } = require("./sarvamService");

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function isOfficialGovernmentUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();

    return (
      host.endsWith(".gov.in") ||
      host.endsWith(".nic.in") ||
      host.endsWith(".karnataka.gov.in") ||
      host === "gov.in" ||
      host === "nic.in"
    );
  } catch {
    return false;
  }
}

function extractEmails(text) {
  const matches = String(text || "").match(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
  ) || [];

  return unique(matches.map((email) => email.toLowerCase()));
}

function normalizeDepartmentResults(payload, searches, resolvedLocation) {
  const departments = Array.isArray(payload?.departments)
    ? payload.departments
    : [];

  const allSources = searches.flatMap((search) => search.results || []);

  const sourceMap = new Map(
    allSources.map((source) => [source.url, source])
  );

  return departments.map((department) => {
    const sourceUrls = unique(
      (Array.isArray(department.source_urls)
        ? department.source_urls
        : []
      ).filter((url) => sourceMap.has(url))
    );

    const sourceText = sourceUrls
      .map((url) => {
        const source = sourceMap.get(url);
        return `${source.title} ${source.content} ${source.raw_content}`;
      })
      .join(" ");

    const extractedEmails = Array.isArray(department.emails)
      ? department.emails
      : [];

    const emails = unique([
      ...extractedEmails,
      ...extractEmails(sourceText),
    ])
      .map((email) => String(email).trim().toLowerCase())
      .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));

    const officialSourceUrls = sourceUrls.filter(isOfficialGovernmentUrl);

    return {
      departmentName: String(
        department.department_name || "Unspecified department"
      ),
      responsibility: String(department.responsibility || ""),
      emails,
      website: String(department.website || ""),
      jurisdiction: [
        resolvedLocation.city,
        resolvedLocation.district,
        resolvedLocation.state,
        resolvedLocation.country,
      ]
        .filter(Boolean)
        .filter((value, index, array) => array.indexOf(value) === index)
        .join(", "),
      confidence: Math.max(
        0,
        Math.min(1, Number(department.confidence) || 0)
      ),
      sourceUrls,
      officialSourceUrls,
      contactVerification: officialSourceUrls.length
        ? "official-source-found"
        : "unverified-source",
    };
  });
}

/**
 * Fallback extraction:
 * If Sarvam fails to identify a department, use relevant Tavily results
 * to identify a department or authority without inventing contact details.
 */
function buildFallbackDepartments(searches, resolvedLocation) {
  const allSources = searches.flatMap(
    (search) => search.results || []
  );

  const city = String(resolvedLocation.city || "").toLowerCase();
  const district = String(resolvedLocation.district || "").toLowerCase();

  const locationTerms = [
    city,
    district,
    "bengaluru",
    "bangalore",
  ].filter(Boolean);

  const candidates = allSources.filter((source) => {
    const text = [
      source.title,
      source.url,
      source.content,
      source.raw_content,
    ]
      .join(" ")
      .toLowerCase();

    const mentionsLocation = locationTerms.some((term) =>
      text.includes(term)
    );

    const mentionsWaste = /solid waste|waste management|sanitation|garbage|municipal corporation/.test(
      text
    );

    return mentionsLocation && mentionsWaste;
  });

  const bswmlSources = candidates.filter((source) => {
    const text = [
      source.title,
      source.url,
      source.content,
    ]
      .join(" ")
      .toLowerCase();

    return (
      text.includes("bengaluru solid waste management") ||
      text.includes("bswml") ||
      source.url.toLowerCase().includes("bswml.karnataka.gov.in")
    );
  });

  const results = [];

  if (bswmlSources.length > 0) {
    const urls = unique(bswmlSources.map((source) => source.url));

    const sourceText = bswmlSources
      .map((source) => `${source.content} ${source.raw_content}`)
      .join(" ");

    results.push({
      departmentName: "Bengaluru Solid Waste Management Limited (BSWML)",
      responsibility:
        "Relevant Bengaluru solid waste management organisation. The exact ward-level responsibility should be confirmed with the local municipal corporation.",
      emails: extractEmails(sourceText),
      website: "https://bswml.karnataka.gov.in/en",
      jurisdiction: [
        resolvedLocation.city,
        resolvedLocation.district,
        resolvedLocation.state,
        resolvedLocation.country,
      ]
        .filter(Boolean)
        .join(", "),
      confidence: 0.85,
      sourceUrls: urls,
      officialSourceUrls: urls.filter(isOfficialGovernmentUrl),
      contactVerification: urls.some(isOfficialGovernmentUrl)
        ? "official-source-found"
        : "unverified-source",
    });
  }

  const corporationSources = candidates.filter((source) => {
    const text = [
      source.title,
      source.url,
      source.content,
    ]
      .join(" ")
      .toLowerCase();

    return (
      text.includes("city corporation") ||
      text.includes("municipal corporation")
    );
  });

  if (corporationSources.length > 0) {
    const urls = unique(
      corporationSources.map((source) => source.url)
    );

    results.push({
      departmentName: `${resolvedLocation.city || "Local"} Municipal Corporation - Solid Waste Management`,
      responsibility:
        "Local municipal authority to verify for ward-level garbage collection and sanitation complaints.",
      emails: [],
      website: "",
      jurisdiction: [
        resolvedLocation.city,
        resolvedLocation.district,
        resolvedLocation.state,
        resolvedLocation.country,
      ]
        .filter(Boolean)
        .join(", "),
      confidence: 0.75,
      sourceUrls: urls,
      officialSourceUrls: urls.filter(isOfficialGovernmentUrl),
      contactVerification: urls.some(isOfficialGovernmentUrl)
        ? "official-source-found"
        : "unverified-source",
    });
  }

  return results;
}

async function findResponsibleDepartments({
  issue,
  location,
  resolvedLocation,
}) {
  if (!resolvedLocation?.city && !resolvedLocation?.district) {
    throw new Error(
      "Department research requires a reverse-geocoded city or district."
    );
  }

  const city = resolvedLocation.city || "";
  const district = resolvedLocation.district || "";
  const state = resolvedLocation.state || "";
  const country = resolvedLocation.country || "India";

  const place = unique([
    city,
    district,
    state,
    country,
  ]).join(", ");

  // Search specifically for the local municipal authority.
  const queries = [
    `"${city}" "${state}" official municipal corporation ${issue} department contact`,
    `"${city}" solid waste management department official government complaint`,
    `"${city}" garbage collection sanitation municipal authority official contact`,
    `"${city}" Bengaluru Solid Waste Management Limited BSWML official`,
  ];

  const searches = await Promise.all(
    queries.map((query) => tavilySearch(query))
  );

  const searchResults = searches.flatMap(
    (search) => search.results || []
  );

  let extracted = {
    departments: [],
    notes: "",
  };

  try {
    extracted = await extractDepartmentContacts({
      issue,
      location,
      resolvedLocation,
      searchResults,
    });
  } catch (error) {
    console.error(
      "Sarvam department extraction failed:",
      error.message
    );
  }

  let departments = normalizeDepartmentResults(
    extracted,
    searches,
    resolvedLocation
  );

  // Do not return an empty list when Tavily has useful local evidence.
  if (departments.length === 0) {
    departments = buildFallbackDepartments(
      searches,
      resolvedLocation
    );
  }

  return {
    departments,
    notes: String(extracted?.notes || ""),
    resolvedLocation,
    sources: searchResults.map(
      ({ title, url, score }) => ({
        title,
        url,
        score,
      })
    ),
    tavilyAnswers: searches
      .map((search) => search.answer)
      .filter(Boolean),
    researchLocation: place,
  };
}

module.exports = {
  findResponsibleDepartments,
};
