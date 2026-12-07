
const { tavilySearch } = require("./tavilyService");
const { extractDepartmentContacts } = require("./sarvamService");

function unique(values) {
  return [...new Set(
    (values || [])
      .filter(Boolean)
      .map((v) => String(v).trim())
      .filter(Boolean)
  )];
}

function normalizeUrl(url) {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname.toLowerCase()}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return String(url || "").trim().toLowerCase();
  }
}

function isOfficialGovernmentUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();

    return (
      host.endsWith(".gov.in") ||
      host.endsWith(".nic.in") ||
      host.endsWith(".karnataka.gov.in") ||
      host === "gov.in" ||
      host === "nic.in" ||
      host.endsWith(".bbmp.gov.in")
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

function classifyIssue(issue) {
  const text = String(issue || "").toLowerCase();

  const categories = [
    {
      name: "lift_escalator",
      label: "Lift, elevator and escalator infrastructure",
      terms: ["lift", "elevator", "escalator", "vertical transport"],
      hints: [
        "lift", "elevator", "escalator", "building maintenance",
        "building engineering", "electrical inspector",
        "public works", "engineering", "infrastructure",
        "municipal", "bbmp", "building authority",
      ],
    },
    {
      name: "roads",
      label: "Roads, potholes and footpaths",
      terms: ["road", "pothole", "footpath", "pavement", "sidewalk"],
      hints: [
        "road", "public works", "engineering",
        "infrastructure", "municipal", "bbmp",
      ],
    },
    {
      name: "streetlights",
      label: "Street lighting and electrical infrastructure",
      terms: ["streetlight", "street light", "street lamp", "lighting"],
      hints: [
        "electrical", "street lighting", "electricity",
        "engineering", "municipal", "bbmp",
      ],
    },
    {
      name: "water",
      label: "Water supply and pipelines",
      terms: ["water supply", "water leakage", "water leak", "pipeline", "no water"],
      hints: [
        "water supply", "water board", "water works",
        "pipeline", "engineering", "municipal",
      ],
    },
    {
      name: "drainage",
      label: "Drainage, sewage and stormwater",
      terms: ["drain", "drainage", "sewage", "sewer", "manhole", "stormwater"],
      hints: [
        "drainage", "sewerage", "storm water",
        "engineering", "municipal", "bbmp",
      ],
    },
    {
      name: "waste",
      label: "Garbage collection and solid waste management",
      terms: ["garbage", "waste", "rubbish", "litter", "dumping", "dustbin"],
      hints: [
        "solid waste", "waste management",
        "sanitation", "garbage collection",
      ],
    },
    {
      name: "parks",
      label: "Parks, public spaces and trees",
      terms: ["park", "tree", "garden", "playground", "fallen tree"],
      hints: [
        "horticulture", "parks", "forest",
        "garden", "municipal", "bbmp",
      ],
    },
  ];

  const matches = categories
    .map((category) => ({
      ...category,
      score: category.terms.filter((term) =>
        text.includes(term)
      ).length,
    }))
    .filter((category) => category.score > 0)
    .sort((a, b) => b.score - a.score);

  return matches[0] || {
    name: "general_civic",
    label: "General civic infrastructure and municipal services",
    terms: [],
    hints: [
      "municipal", "municipal corporation",
      "urban development", "public works",
      "government", "engineering",
    ],
  };
}

function buildSearchQueries({ issue, category, resolvedLocation }) {
  const city = resolvedLocation.city || "";
  const district = resolvedLocation.district || "";
  const state = resolvedLocation.state || "";
  const place = unique([city, district, state, "India"]).join(" ");

  const locationName = city || district || state;

  const queries = [
    `"${locationName}" ${category.label} government department official`,
    `"${locationName}" municipal corporation responsible authority contact`,
    `"${locationName}" ${category.label} complaint department email`,
    `"${locationName}" government engineering department contact`,
    `"${locationName}" official municipal grievance contact`,
    `"${locationName}" "${issue}" responsible authority`,
  ];

  if (category.name === "lift_escalator") {
    queries.push(
      `"${locationName}" lift elevator escalator public building maintenance authority`,
      `"${state}" lift safety inspection electrical inspectorate government`,
      `"${locationName}" municipal building engineering department contact`
    );
  }

  if (category.name === "roads") {
    queries.push(
      `"${locationName}" road maintenance public works department official`
    );
  }

  if (category.name === "streetlights") {
    queries.push(
      `"${locationName}" street lighting electrical maintenance official department`
    );
  }

  if (category.name === "water") {
    queries.push(
      `"${locationName}" water board water supply official complaint contact`
    );
  }

  if (category.name === "drainage") {
    queries.push(
      `"${locationName}" storm water drainage sewerage official department`
    );
  }

  if (category.name === "waste") {
    queries.push(
      `"${locationName}" solid waste management official municipal department`
    );
  }

  if (category.name === "parks") {
    queries.push(
      `"${locationName}" parks horticulture department official contact`
    );
  }

  return unique(queries).slice(0, 7);
}

function sourceText(source) {
  return [
    source.title,
    source.url,
    source.content,
    source.raw_content,
  ].join(" ").toLowerCase();
}

function isLocationRelevant(source, locationTerms) {
  const text = sourceText(source);

  const expected = locationTerms
    .filter(Boolean)
    .map((v) => String(v).toLowerCase());

  const mentionsExpected = expected.some((term) =>
    text.includes(term)
  );

  // Official state or local government pages can be relevant
  // even when the page itself doesn't repeat the city name.
  return mentionsExpected || isOfficialGovernmentUrl(source.url);
}

function isDepartmentRelevant(department, sourceContent, category) {
  const text = [
    department.departmentName,
    department.responsibility,
    sourceContent,
  ].join(" ").toLowerCase();

  // First check the actual complaint category.
  const categoryMatch = category.hints.some((hint) =>
    text.includes(hint)
  );

  if (categoryMatch) return true;

  // A municipal body may be included as an escalation authority
  // if its official source supports its local jurisdiction.
  return (
    /municipal corporation|municipal council|urban local body|city corporation|bbmp|municipal commissioner/.test(text)
  );
}

function normalizeDepartmentResults(
  payload,
  searches,
  resolvedLocation,
  category
) {
  const allSources = searches.flatMap(
    (search) => search.results || []
  );

  const sourceMap = new Map();

  for (const source of allSources) {
    sourceMap.set(normalizeUrl(source.url), source);
  }

  const locationTerms = unique([
    resolvedLocation.city,
    resolvedLocation.district,
    resolvedLocation.state,
    resolvedLocation.country,
  ]);

  const candidates = Array.isArray(payload?.departments)
    ? payload.departments
    : [];

  const normalized = [];

  for (const department of candidates) {
    const departmentName = String(
      department.department_name || ""
    ).trim();

    const responsibility = String(
      department.responsibility || ""
    ).trim();

    if (!departmentName) continue;

    // Resolve model-returned URLs against actual Tavily results.
    const suppliedUrls = Array.isArray(department.source_urls)
      ? department.source_urls
      : [];

    const validSources = unique(suppliedUrls)
      .map((url) => sourceMap.get(normalizeUrl(url)))
      .filter(Boolean)
      .filter((source) =>
        isLocationRelevant(source, locationTerms)
      );

    if (!validSources.length) {
      console.log(
        "Rejected department: no matching verified Tavily source",
        departmentName
      );
      continue;
    }

    const sourceContent = validSources
      .map((source) => [
        source.title,
        source.content,
        source.raw_content,
      ].join(" "))
      .join(" ");

    if (
      !isDepartmentRelevant(
        { departmentName, responsibility },
        sourceContent,
        category
      )
    ) {
      console.log(
        "Rejected department: category mismatch",
        departmentName,
        category.name
      );
      continue;
    }

    const sourceUrls = unique(
      validSources.map((source) => source.url)
    );

    const officialSourceUrls = sourceUrls.filter(
      isOfficialGovernmentUrl
    );

    // Only use emails actually found in supplied source content.
    const sourceEmails = extractEmails(sourceContent);

    const modelEmails = Array.isArray(department.emails)
      ? department.emails
      : [];

    const emails = unique(modelEmails)
      .map((email) => String(email).toLowerCase())
      .filter((email) => sourceEmails.includes(email));

    normalized.push({
      departmentName,
      responsibility,
      emails,
      website: String(department.website || ""),
      jurisdiction: unique([
        resolvedLocation.city,
        resolvedLocation.district,
        resolvedLocation.state,
        resolvedLocation.country,
      ]).join(", "),
      confidence: Math.max(
        0,
        Math.min(1, Number(department.confidence) || 0)
      ),
      sourceUrls,
      officialSourceUrls,
      contactVerification: officialSourceUrls.length
        ? "official-source-found"
        : "unverified-source",
      issueCategory: category.name,
    });
  }

  // Merge duplicate department entries.
  const merged = new Map();

  for (const department of normalized) {
    const key = department.departmentName.toLowerCase();

    if (!merged.has(key)) {
      merged.set(key, department);
      continue;
    }

    const existing = merged.get(key);

    existing.emails = unique([
      ...existing.emails,
      ...department.emails,
    ]);

    existing.sourceUrls = unique([
      ...existing.sourceUrls,
      ...department.sourceUrls,
    ]);

    existing.officialSourceUrls = unique([
      ...existing.officialSourceUrls,
      ...department.officialSourceUrls,
    ]);

    existing.confidence = Math.max(
      existing.confidence,
      department.confidence
    );
  }

  return [...merged.values()]
    .sort((a, b) =>
      b.officialSourceUrls.length - a.officialSourceUrls.length ||
      b.confidence - a.confidence
    )
    .slice(0, 5);
}

async function findResponsibleDepartments({
  issue,
  location,
  resolvedLocation,
}) {
  if (!resolvedLocation?.city && !resolvedLocation?.district) {
    throw new Error(
      "Department research requires a resolved city or district."
    );
  }

  const category = classifyIssue(issue);

  const queries = buildSearchQueries({
    issue,
    category,
    resolvedLocation,
  });

  console.log("====================================");
  console.log("CIVICPULSE DEPARTMENT RESEARCH");
  console.log("Issue:", issue);
  console.log("Category:", category.name);
  console.log("Location:", resolvedLocation);
  console.log("Queries:", queries);
  console.log("====================================");

  const searches = await Promise.all(
    queries.map(async (query) => {
      try {
        return await tavilySearch(query);
      } catch (error) {
        console.error(
          "Tavily individual query failed:",
          query,
          error.message
        );

        return {
          query,
          answer: "",
          results: [],
        };
      }
    })
  );

  const searchResults = searches.flatMap(
    (search) => search.results || []
  );

  console.log(
    "Tavily total results:",
    searchResults.length
  );

  // Log titles and URLs to make debugging easier.
  console.log(
    "Tavily source list:",
    searchResults.map((source) => ({
      title: source.title,
      url: source.url,
      score: source.score,
    }))
  );

  if (!searchResults.length) {
    return {
      departments: [],
      notes: "Tavily returned zero results for all department searches.",
      sources: [],
      tavilyAnswers: [],
    };
  }

  let extracted;

  try {
    extracted = await extractDepartmentContacts({
      issue,
      location,
      resolvedLocation,
      searchResults,
      category,
    });
  } catch (error) {
    console.error(
      "Sarvam department extraction failed:",
      error.message
    );

    return {
      departments: [],
      notes: `Tavily returned ${searchResults.length} sources, but Sarvam extraction failed: ${error.message}`,
      sources: searchResults.map((source) => ({
        title: source.title,
        url: source.url,
        score: source.score,
      })),
      tavilyAnswers: searches
        .map((search) => search.answer)
        .filter(Boolean),
    };
  }

  console.log(
    "Sarvam extracted departments:",
    extracted?.departments?.length || 0
  );

  console.log(
    "Sarvam extraction notes:",
    extracted?.notes || ""
  );

  const departments = normalizeDepartmentResults(
    extracted,
    searches,
    resolvedLocation,
    category
  );

  console.log(
    "Departments after verification:",
    departments.length
  );

  return {
    departments,
    notes: departments.length
      ? extracted?.notes || "Relevant departments identified and source-checked."
      : "Tavily returned sources, but no department passed source and relevance verification. Check the Render logs for the source list and Sarvam extraction.",
    category: {
      name: category.name,
      label: category.label,
    },
    resolvedLocation,
    sources: searchResults.map((source) => ({
      title: source.title,
      url: source.url,
      score: source.score,
    })),
    tavilyAnswers: searches
      .map((search) => search.answer)
      .filter(Boolean),
  };
}

module.exports = {
  findResponsibleDepartments,
};
