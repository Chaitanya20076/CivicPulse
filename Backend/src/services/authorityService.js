
const { tavilySearch } = require("./tavilyService");
const { extractDepartmentContacts } = require("./sarvamService");

function unique(values) {
  return [...new Set(
    values
      .filter(Boolean)
      .map((value) => String(value).trim())
      .filter(Boolean)
  )];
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

/*
 * Identify the complaint category using the citizen's actual issue.
 * This is used to construct searches and reject unrelated departments.
 */
function classifyIssue(issue) {
  const text = String(issue || "").toLowerCase();

  const categories = [
    {
      name: "lift_escalator",
      label: "Lift, elevator and escalator infrastructure",
      terms: [
        "lift", "elevator", "escalator", "elevators",
        "lift not working", "disabled access", "vertical transport",
      ],
      departmentHints: [
        "public works", "engineering", "municipal engineering",
        "building", "infrastructure", "urban development",
        "maintenance", "facility",
      ],
      exclude: [
        "solid waste", "garbage", "waste management",
        "sewage", "water supply",
      ],
    },
    {
      name: "roads",
      label: "Roads, potholes and footpaths",
      terms: [
        "road", "pothole", "footpath", "pavement",
        "sidewalk", "street damage", "road damage",
      ],
      departmentHints: [
        "road", "public works", "engineering",
        "infrastructure", "municipal corporation",
      ],
      exclude: ["solid waste", "garbage", "waste management"],
    },
    {
      name: "streetlights",
      label: "Street lighting and electrical infrastructure",
      terms: [
        "streetlight", "street light", "street lamp",
        "dark street", "lighting", "lamp not working",
      ],
      departmentHints: [
        "electrical", "street lighting", "electricity",
        "engineering", "municipal corporation",
      ],
      exclude: ["solid waste", "garbage", "waste management"],
    },
    {
      name: "water",
      label: "Water supply and pipelines",
      terms: [
        "water supply", "water leakage", "water leak",
        "pipeline", "no water", "drinking water",
        "contaminated water", "water connection",
      ],
      departmentHints: [
        "water supply", "water board", "water works",
        "pipeline", "engineering",
      ],
      exclude: ["solid waste", "garbage", "waste management"],
    },
    {
      name: "drainage",
      label: "Drainage, sewage and stormwater",
      terms: [
        "drain", "drainage", "sewage", "sewer",
        "manhole", "stormwater", "flooding",
        "blocked drain", "overflow",
      ],
      departmentHints: [
        "drainage", "sewerage", "storm water",
        "engineering", "municipal corporation",
      ],
      exclude: ["solid waste", "garbage", "waste management"],
    },
    {
      name: "waste",
      label: "Garbage collection and solid waste management",
      terms: [
        "garbage", "waste", "rubbish", "litter",
        "dumping", "waste collection", "dustbin",
        "solid waste", "sanitation",
      ],
      departmentHints: [
        "solid waste", "waste management",
        "sanitation", "garbage collection",
      ],
      exclude: [],
    },
    {
      name: "parks",
      label: "Parks, public spaces and trees",
      terms: [
        "park", "tree", "garden", "public space",
        "playground", "fallen tree", "tree trimming",
      ],
      departmentHints: [
        "horticulture", "parks", "forest",
        "garden", "municipal corporation",
      ],
      exclude: ["solid waste", "garbage", "waste management"],
    },
  ];

  const matched = categories
    .map((category) => ({
      ...category,
      score: category.terms.reduce(
        (total, term) => total + (text.includes(term) ? 1 : 0),
        0
      ),
    }))
    .filter((category) => category.score > 0)
    .sort((a, b) => b.score - a.score);

  if (matched.length) return matched[0];

  return {
    name: "general_civic",
    label: "General civic infrastructure and municipal services",
    terms: [],
    departmentHints: [
      "municipal corporation",
      "municipal administration",
      "public works",
      "urban development",
    ],
    exclude: [],
  };
}

function getLocationTerms(resolvedLocation) {
  return unique([
    resolvedLocation.city,
    resolvedLocation.district,
    resolvedLocation.state,
    resolvedLocation.country,
  ]).map((term) => term.toLowerCase());
}

function buildSearchQueries({ issue, category, resolvedLocation }) {
  const city = resolvedLocation.city || "";
  const district = resolvedLocation.district || "";
  const state = resolvedLocation.state || "";
  const country = resolvedLocation.country || "India";

  const place = unique([city, district, state, country]).join(", ");

  const locationName = city || district;

  const base = [
    `"${locationName}" "${state}" official government ${category.label} department contact`,
    `"${locationName}" municipal corporation ${category.label} responsible authority official`,
    `"${locationName}" ${category.label} complaint grievance department official email`,
  ];

  if (category.name === "lift_escalator") {
    base.push(
      `"${locationName}" public infrastructure lift elevator escalator maintenance government department`,
      `"${locationName}" municipal engineering department public building maintenance official`,
      `"${locationName}" official government accessibility infrastructure lift maintenance contact`
    );
  }

  if (category.name === "roads") {
    base.push(
      `"${locationName}" official roads and infrastructure engineering department complaint`,
      `"${locationName}" public works department road maintenance official contact`
    );
  }

  if (category.name === "streetlights") {
    base.push(
      `"${locationName}" municipal electrical street lighting department official contact`
    );
  }

  if (category.name === "water") {
    base.push(
      `"${locationName}" official water board water supply complaint department contact`
    );
  }

  if (category.name === "drainage") {
    base.push(
      `"${locationName}" official storm water drainage sewerage department contact`
    );
  }

  if (category.name === "waste") {
    base.push(
      `"${locationName}" official solid waste management garbage collection department contact`
    );
  }

  if (category.name === "parks") {
    base.push(
      `"${locationName}" municipal parks horticulture department official contact`
    );
  }

  return unique(base).slice(0, 6);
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

  // Do not accept results that clearly refer to another Indian city.
  const otherCityIndicators = [
    "chennai", "hyderabad", "mumbai", "pune",
    "delhi", "kolkata", "kochi", "mysuru",
    "mysore", "mangaluru", "mangalore",
  ];

  const expected = locationTerms.filter(Boolean);

  const mentionsExpectedLocation = expected.some((term) =>
    text.includes(term)
  );

  const mentionsOtherCity = otherCityIndicators.some(
    (city) =>
      text.includes(city) &&
      !expected.includes(city)
  );

  if (mentionsOtherCity && !mentionsExpectedLocation) {
    return false;
  }

  // A source without location text may still be a statewide official source.
  return (
    mentionsExpectedLocation ||
    isOfficialGovernmentUrl(source.url)
  );
}

function isIssueRelevant(text, category) {
  const normalized = String(text || "").toLowerCase();

  if (
    category.exclude.some((term) => normalized.includes(term))
  ) {
    return false;
  }

  if (category.name === "general_civic") {
    return (
      /municipal|civic|urban development|public works|government/.test(
        normalized
      )
    );
  }

  return (
    category.terms.some((term) => normalized.includes(term)) ||
    category.departmentHints.some((term) =>
      normalized.includes(term)
    )
  );
}

function normalizeDepartmentResults(
  payload,
  searches,
  resolvedLocation,
  category
) {
  const departments = Array.isArray(payload?.departments)
    ? payload.departments
    : [];

  const allSources = searches.flatMap(
    (search) => search.results || []
  );

  const sourceMap = new Map(
    allSources.map((source) => [source.url, source])
  );

  const locationTerms = getLocationTerms(resolvedLocation);

  const normalized = departments.map((department) => {
    const sourceUrls = unique(
      (Array.isArray(department.source_urls)
        ? department.source_urls
        : []
      ).filter((url) => sourceMap.has(url))
    );

    const validSources = sourceUrls
      .map((url) => sourceMap.get(url))
      .filter((source) =>
        isLocationRelevant(source, locationTerms)
      )
      .filter((source) =>
        isIssueRelevant(sourceText(source), category)
      );

    const validUrls = unique(validSources.map((source) => source.url));

    const sourceContent = validSources
      .map((source) => [
        source.title,
        source.content,
        source.raw_content,
      ].join(" "))
      .join(" ");

    const departmentName = String(
      department.department_name || ""
    ).trim();

    const responsibility = String(
      department.responsibility || ""
    ).trim();

    const combinedText = `${departmentName} ${responsibility} ${sourceContent}`;

    if (!departmentName || !isIssueRelevant(combinedText, category)) {
      return null;
    }

    if (!validUrls.length) {
      return null;
    }

    const emails = unique([
      ...(Array.isArray(department.emails) ? department.emails : []),
      ...extractEmails(sourceContent),
    ])
      .map((email) => email.toLowerCase())
      .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));

    const officialSourceUrls = validUrls.filter(isOfficialGovernmentUrl);

    const confidence = Math.max(
      0,
      Math.min(1, Number(department.confidence) || 0)
    );

    return {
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
      confidence,
      sourceUrls: validUrls,
      officialSourceUrls,
      contactVerification: officialSourceUrls.length
        ? "official-source-found"
        : "unverified-source",
      issueCategory: category.name,
    };
  }).filter(Boolean);

  // Merge duplicate departments while retaining all verified sources/emails.
  const merged = new Map();

  for (const department of normalized) {
    const key = department.departmentName.toLowerCase();

    if (!merged.has(key)) {
      merged.set(key, department);
      continue;
    }

    const existing = merged.get(key);

    existing.emails = unique([...existing.emails, ...department.emails]);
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

    if (
      existing.contactVerification !== "official-source-found" &&
      department.contactVerification === "official-source-found"
    ) {
      existing.contactVerification = "official-source-found";
    }
  }

  return [...merged.values()]
    .sort((a, b) => {
      const officialDifference =
        Number(b.officialSourceUrls.length > 0) -
        Number(a.officialSourceUrls.length > 0);

      if (officialDifference) return officialDifference;

      return b.confidence - a.confidence;
    })
    .slice(0, 5);
}

/*
 * No hardcoded BSWML or garbage fallback.
 * If AI extraction fails, return an empty list and preserve the reason.
 */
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

  const category = classifyIssue(issue);

  const place = unique([
    resolvedLocation.city,
    resolvedLocation.district,
    resolvedLocation.state,
    resolvedLocation.country,
  ]).join(", ");

  const queries = buildSearchQueries({
    issue,
    category,
    resolvedLocation,
  });

  console.log("Department research:", {
    issue,
    category: category.name,
    location: place,
    queries,
  });

  const searches = await Promise.all(
    queries.map(async (query) => {
      try {
        return await tavilySearch(query);
      } catch (error) {
        console.error(
          `Department search failed for "${query}":`,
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

  let extracted = {
    departments: [],
    notes: "",
  };

  let extractionError = null;

  if (searchResults.length) {
    try {
      extracted = await extractDepartmentContacts({
        issue,
        location,
        resolvedLocation,
        searchResults,
        category,
      });
    } catch (error) {
      extractionError = error.message;

      console.error(
        "Sarvam department extraction failed:",
        error.message
      );
    }
  } else {
    extractionError = "Tavily did not return any search results.";
  }

  const departments = normalizeDepartmentResults(
    extracted,
    searches,
    resolvedLocation,
    category
  );

  const notes = extractionError
    ? `Department extraction could not be completed: ${extractionError}. No unverified fallback department was added.`
    : String(extracted?.notes || "");

  return {
    departments,
    notes,
    category: {
      name: category.name,
      label: category.label,
    },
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
