
const { tavilySearch } = require("./tavilyService");
const { sarvamChat } = require("./sarvamService");

function unique(values) {
  return [...new Set((values || []).filter(Boolean).map(v => String(v).trim()).filter(Boolean))];
}

function normalizeUrl(url) {
  try {
    const parsed = new URL(url);
    return (parsed.hostname.toLowerCase() + parsed.pathname.replace(/\/+$/, "")).replace(/^www\./, "");
  } catch {
    return String(url || "").trim().toLowerCase().replace(/\/+$/, "");
  }
}

function isOfficialGovernmentUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    return host.endsWith(".gov.in") ||
      host.endsWith(".nic.in") ||
      host === "gov.in" ||
      host === "nic.in" ||
      host.endsWith(".bbmp.gov.in") ||
      host === "bbmp.gov.in";
  } catch {
    return false;
  }
}

function extractEmails(text) {
  return unique(
    (String(text || "").match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [])
      .map(email => email.toLowerCase())
  );
}

function classifyIssue(issue) {
  const text = String(issue || "").toLowerCase();

  const definitions = [
    ["lift_escalator", "Lift, elevator and escalator infrastructure",
      ["lift", "elevator", "escalator", "vertical transport"],
      ["lift", "elevator", "escalator", "building maintenance", "electrical", "engineering", "infrastructure", "public works", "municipal", "development authority"]],

    ["streetlights", "Street lighting and electrical infrastructure",
      ["streetlight", "street light", "street lamp", "lighting pole"],
      ["street lighting", "electrical", "electricity", "engineering", "municipal"]],

    ["drainage", "Drainage, sewage and stormwater",
      ["drain", "drainage", "sewage", "sewer", "manhole", "stormwater"],
      ["drainage", "sewerage", "storm water", "engineering", "municipal"]],

    ["water", "Water supply and pipelines",
      ["water supply", "water leakage", "water leak", "pipeline", "no water"],
      ["water supply", "water board", "water works", "pipeline", "engineering"]],

    ["roads", "Roads, potholes and footpaths",
      ["road", "pothole", "footpath", "pavement", "sidewalk"],
      ["road", "public works", "engineering", "infrastructure", "municipal"]],

    ["waste", "Garbage collection and solid waste management",
      ["garbage", "waste", "rubbish", "litter", "dumping", "dustbin"],
      ["solid waste", "waste management", "sanitation", "garbage collection"]],

    ["parks", "Parks, public spaces and trees",
      ["park", "tree", "garden", "playground", "fallen tree"],
      ["horticulture", "parks", "forest", "garden", "municipal"]]
  ];

  const matches = definitions.map(([name, label, terms, hints]) => ({
    name,
    label,
    terms,
    hints,
    score: terms.reduce((n, term) => n + (text.includes(term) ? 1 : 0), 0)
  })).filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return matches[0] || {
    name: "general_civic",
    label: "General civic infrastructure and municipal services",
    terms: [],
    hints: ["municipal", "urban local body", "public works", "engineering", "government"]
  };
}

function getLocationTerms(resolvedLocation) {
  return unique([
    resolvedLocation.locality,
    resolvedLocation.suburb,
    resolvedLocation.neighbourhood,
    resolvedLocation.neighborhood,
    resolvedLocation.ward,
    resolvedLocation.city,
    resolvedLocation.district,
    resolvedLocation.state,
    resolvedLocation.country
  ]);
}

function buildSearchQueries({ issue, category, resolvedLocation, location }) {
  const locality = unique([
    resolvedLocation.locality,
    resolvedLocation.suburb,
    resolvedLocation.neighbourhood,
    resolvedLocation.neighborhood,
    resolvedLocation.ward,
    resolvedLocation.city
  ]).slice(0, 4).join(" ");

  const city = resolvedLocation.city || resolvedLocation.district || "";
  const district = resolvedLocation.district || "";
  const state = resolvedLocation.state || "";

  const coords = location &&
    Number.isFinite(Number(location.latitude)) &&
    Number.isFinite(Number(location.longitude))
      ? Number(location.latitude).toFixed(6) + ", " +
        Number(location.longitude).toFixed(6)
      : "";

  const place = unique([locality || city, district, state, "India"]).join(" ");
  const issueText = String(issue || "").slice(0, 180);

  const queries = [
    `"${place}" official municipal corporation city corporation ward jurisdiction government`,
    `"${locality || city}" "${issueText}" public asset owner maintenance agency government`,
    `"${city}" ${category.label} responsible department official government contact`,
    `"${city}" ${category.label} complaint grievance official email`,
    `"${state}" government ${category.label} department official contact`,
    `"${locality || city}" "${issueText}" municipal engineering department authority`,
    `"${city}" official government grievance portal contact department`
  ];

  if (coords) {
    queries.splice(
      1,
      0,
      `"${coords}" location ward municipal corporation authority`
    );
  }

  if (category.name === "lift_escalator") {
    queries.push(
      `"${locality || city}" skywalk foot over bridge lift owner operator maintenance authority`,
      `"${state}" lift inspectorate electrical inspector government lift safety complaint`
    );
  } else if (category.name === "roads") {
    queries.push(
      `"${locality || city}" road ownership PWD municipal corporation development authority`
    );
  } else if (category.name === "water") {
    queries.push(
      `"${city}" water board official complaint jurisdiction contact`
    );
  } else if (category.name === "drainage") {
    queries.push(
      `"${city}" storm water drainage board municipal engineering official contact`
    );
  } else if (category.name === "streetlights") {
    queries.push(
      `"${city}" street light maintenance electrical department municipal official`
    );
  }

  return unique(queries).slice(0, 9);
}

function sourceText(source) {
  return [
    source.title,
    source.url,
    source.content,
    source.raw_content
  ].join(" ");
}

function sourceMentionsLocation(source, locationTerms) {
  const text = sourceText(source).toLowerCase();

  return locationTerms.some(term =>
    term && text.includes(String(term).toLowerCase())
  );
}

function categoryRelevant(text, category) {
  const value = String(text || "").toLowerCase();

  return category.hints.some(hint => value.includes(hint)) ||
    /municipal corporation|city corporation|urban local body|development authority|public works department|water board|electricity board/.test(value);
}

function normalizeDepartments(payload, searches, resolvedLocation, category) {
  const allSources = searches.flatMap(search => search.results || []);
  const sourceMap = new Map();

  for (const source of allSources) {
    if (source.url) {
      sourceMap.set(normalizeUrl(source.url), source);
    }
  }

  const locationTerms = getLocationTerms(resolvedLocation);
  const candidates = Array.isArray(payload && payload.departments)
    ? payload.departments
    : [];

  const verified = [];

  for (const item of candidates) {
    const name = String(item.department_name || "").trim();
    const responsibility = String(item.responsibility || "").trim();

    if (!name) continue;

    const urls = unique(item.source_urls || []);

    const sources = urls
      .map(url => sourceMap.get(normalizeUrl(url)))
      .filter(Boolean);

    if (!sources.length) {
      console.log("Rejected authority: no matching Tavily source", name);
      continue;
    }

    const sourceContent = sources.map(sourceText).join(" ");

    const combined = (
      name + " " + responsibility + " " + sourceContent
    ).toLowerCase();

    const localMatch = sourceMentionsLocation(
      { title: name, content: sourceContent },
      locationTerms
    );

    const stateAuthority =
      sources.some(s => isOfficialGovernmentUrl(s.url)) &&
      resolvedLocation.state &&
      sourceContent.toLowerCase().includes(
        String(resolvedLocation.state).toLowerCase()
      );

    if (!localMatch && !stateAuthority) {
      console.log("Rejected authority: location not supported", name);
      continue;
    }

    if (!categoryRelevant(combined, category)) {
      console.log("Rejected authority: category mismatch", name, category.name);
      continue;
    }

    // Manufacturers and vendors are rejected unless evidence connects
    // them to this exact public asset as its maintenance operator.
    const governmentSourceUrls = unique(
      sources
        .filter(s => isOfficialGovernmentUrl(s.url))
        .map(s => s.url)
    );

    const operatorEvidence =
      /operator|maintenance contractor|maintained by|operated by|annual maintenance contract|amc contractor/i.test(sourceContent) &&
      /skywalk|foot over bridge|public building|public asset/i.test(sourceContent);

    if (!governmentSourceUrls.length && !operatorEvidence) {
      console.log(
        "Rejected private company without asset-specific evidence",
        name
      );
      continue;
    }

    const emailsInSources = extractEmails(sourceContent);

    const emails = unique(item.emails || [])
      .map(email => String(email).toLowerCase())
      .filter(email => emailsInSources.includes(email));

    const sourceUrls = unique(sources.map(source => source.url));
    const officialSourceUrls = sourceUrls.filter(isOfficialGovernmentUrl);

    verified.push({
      departmentName: name,
      responsibility,
      emails,
      website: String(item.website || ""),
      jurisdiction: String(
        item.jurisdiction || unique(locationTerms).join(", ")
      ),
      confidence: Math.max(
        0,
        Math.min(1, Number(item.confidence) || 0)
      ),
      sourceUrls,
      officialSourceUrls,
      contactVerification: emails.length
        ? (officialSourceUrls.length
            ? "email-found-on-official-source"
            : "email-found-on-asset-operator-source")
        : "no-verified-email",
      issueCategory: category.name,
      authorityType: String(
        item.authority_type || "operational_department"
      ),
      assetOwner: Boolean(item.asset_owner)
    });
  }

  const merged = new Map();

  for (const item of verified) {
    const key = item.departmentName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();

    if (!merged.has(key)) {
      merged.set(key, item);
      continue;
    }

    const existing = merged.get(key);

    existing.emails = unique([...existing.emails, ...item.emails]);
    existing.sourceUrls = unique([...existing.sourceUrls, ...item.sourceUrls]);
    existing.officialSourceUrls = unique([
      ...existing.officialSourceUrls,
      ...item.officialSourceUrls
    ]);

    existing.confidence = Math.max(
      existing.confidence,
      item.confidence
    );

    existing.assetOwner = existing.assetOwner || item.assetOwner;
  }

  return [...merged.values()]
    .sort((a, b) =>
      Number(b.assetOwner) - Number(a.assetOwner) ||
      Number(b.officialSourceUrls.length > 0) -
        Number(a.officialSourceUrls.length > 0) ||
      Number(b.emails.length > 0) - Number(a.emails.length > 0) ||
      b.confidence - a.confidence
    )
    .slice(0, 6);
}

async function extractAuthoritiesWithSarvam({
  issue,
  location,
  resolvedLocation,
  category,
  searchResults
}) {
  const place = unique(getLocationTerms(resolvedLocation)).join(", ");

  const prompt = `
You are CivicPulse's Indian civic-authority resolver.

Identify the government authority that can operationally resolve this exact civic complaint.

COMPLAINT: ${issue}
CATEGORY: ${category.label}
RESOLVED LOCATION: ${place}
GPS: ${location.latitude}, ${location.longitude}

RESEARCH ORDER:
1. Identify the local jurisdiction or municipal/development authority.
2. Identify who owns or operates the public asset, if applicable.
3. Identify the operational department that can order or perform the repair.
4. Identify a regulator only when relevant.
5. Keep elected representatives and ministers separate as escalation contacts.

STRICT RULES:
- Use only the supplied search results.
- Never invent facts, email addresses, phone numbers or source URLs.
- Prefer official Indian government sources.
- Do not return manufacturers, vendors, product sellers or unrelated contractors.
- A private company may be included only if a source explicitly establishes it as the operator or maintenance contractor for this specific public asset.
- Do not assume every issue belongs to the municipal corporation.
- Roads, water, electricity, drainage, skywalks and public facilities can have different owners.
- Do not infer ward, constituency, MLA, minister or current officeholder without evidence.
- Every department must cite exact URLs from the supplied results.
- Emails must appear verbatim in supplied source content.
- Return fewer results rather than irrelevant results.
- Distinguish direct operational responsibility from escalation.
- A search result title alone is not proof of asset ownership.

Return JSON only:

{
  "asset": {
    "asset_type": "",
    "owner_or_controlling_authority": "",
    "maintenance_operator": "",
    "evidence": "",
    "source_urls": [],
    "confidence": 0.0
  },
  "departments": [
    {
      "department_name": "",
      "responsibility": "",
      "authority_type": "operational_department",
      "asset_owner": false,
      "emails": [],
      "website": "",
      "jurisdiction": "",
      "confidence": 0.0,
      "source_urls": []
    }
  ],
  "escalation_contacts": [
    {
      "name_or_office": "",
      "role": "",
      "emails": [],
      "source_urls": []
    }
  ],
  "notes": ""
}

SUPPLIED TAVILY RESULTS:
${JSON.stringify(searchResults).slice(0, 30000)}
`;

  return sarvamChat({
    model: process.env.SARVAM_TEXT_MODEL || "sarvam-105b",
    messages: [{ role: "user", content: prompt }],
    maxTokens: 3000,
    temperature: 0.1
  });
}

async function findResponsibleDepartments({
  issue,
  location,
  resolvedLocation
}) {
  if (
    !resolvedLocation ||
    (!resolvedLocation.city && !resolvedLocation.district)
  ) {
    throw new Error(
      "Department research requires a resolved city or district."
    );
  }

  const category = classifyIssue(issue);

  const queries = buildSearchQueries({
    issue,
    category,
    resolvedLocation,
    location
  });

  console.log("====================================");
  console.log("CIVICPULSE AUTHORITY RESOLUTION");
  console.log("Issue:", issue);
  console.log("Category:", category.name);
  console.log("Location:", resolvedLocation);
  console.log("Coordinates:", location);
  console.log("Queries:", queries);
  console.log("====================================");

  const searches = await Promise.all(
    queries.map(async query => {
      try {
        return await tavilySearch(query);
      } catch (error) {
        console.error(
          "Tavily query failed:",
          query,
          error.message
        );

        return {
          query,
          answer: "",
          results: []
        };
      }
    })
  );

  const searchResults = searches.flatMap(
    search => search.results || []
  );

  const dedupedSources = new Map();

  for (const source of searchResults) {
    if (source.url) {
      dedupedSources.set(normalizeUrl(source.url), source);
    }
  }

  const uniqueSources = [...dedupedSources.values()];

  console.log("Tavily unique sources:", uniqueSources.length);

  console.log(
    "Tavily source list:",
    uniqueSources.map(source => ({
      title: source.title,
      url: source.url,
      score: source.score
    }))
  );

  if (!uniqueSources.length) {
    return {
      departments: [],
      asset: null,
      escalationContacts: [],
      notes: "No web sources were returned. Check TAVILY_API_KEY and the Tavily response.",
      sources: [],
      tavilyAnswers: searches.map(s => s.answer).filter(Boolean)
    };
  }

  let extracted;

  try {
    extracted = await extractAuthoritiesWithSarvam({
      issue,
      location,
      resolvedLocation,
      category,
      searchResults: uniqueSources
    });
  } catch (error) {
    console.error(
      "Sarvam authority extraction failed:",
      error.message
    );

    return {
      departments: [],
      asset: null,
      escalationContacts: [],
      notes:
        "Search returned " + uniqueSources.length +
        " sources, but AI extraction failed: " + error.message,
      sources: uniqueSources.map(({ title, url, score }) => ({
        title,
        url,
        score
      })),
      tavilyAnswers: searches.map(s => s.answer).filter(Boolean)
    };
  }

  console.log(
    "Sarvam extracted departments:",
    extracted.departments?.length || 0
  );

  console.log(
    "Sarvam asset assessment:",
    extracted.asset || null
  );

  console.log(
    "Sarvam extraction notes:",
    extracted.notes || ""
  );

  const departments = normalizeDepartments(
    extracted,
    searches,
    resolvedLocation,
    category
  );

  const sourceByUrl = new Map(
    uniqueSources.map(source => [
      normalizeUrl(source.url),
      source
    ])
  );

  const validSourceList = urls => unique(urls || [])
    .map(url => sourceByUrl.get(normalizeUrl(url)))
    .filter(Boolean)
    .map(source => source.url);

  const assetSources = validSourceList(
    extracted.asset?.source_urls
  );

  const asset = extracted.asset && assetSources.length
    ? {
        assetType: String(extracted.asset.asset_type || ""),
        ownerOrControllingAuthority: String(
          extracted.asset.owner_or_controlling_authority || ""
        ),
        maintenanceOperator: String(
          extracted.asset.maintenance_operator || ""
        ),
        evidence: String(extracted.asset.evidence || ""),
        sourceUrls: assetSources,
        confidence: Math.max(
          0,
          Math.min(1, Number(extracted.asset.confidence) || 0)
        )
      }
    : null;

  const escalationContacts = (
    Array.isArray(extracted.escalation_contacts)
      ? extracted.escalation_contacts
      : []
  ).map(contact => {
    const sources = validSourceList(contact.source_urls);

    if (!sources.length) return null;

    const sourceContent = sources
      .map(url => sourceByUrl.get(normalizeUrl(url)))
      .filter(Boolean)
      .map(sourceText)
      .join(" ");

    const emails = unique(contact.emails || [])
      .map(email => String(email).toLowerCase())
      .filter(email => extractEmails(sourceContent).includes(email));

    return {
      nameOrOffice: String(contact.name_or_office || ""),
      role: String(contact.role || ""),
      emails,
      sourceUrls: sources,
      contactVerification: emails.length
        ? "source-verified"
        : "no-verified-email"
    };
  }).filter(Boolean);

  return {
    departments,
    asset,
    escalationContacts,
    notes: departments.length
      ? String(
          extracted.notes ||
          "Authorities were extracted and checked against the supplied search sources."
        )
      : String(
          extracted.notes ||
          "Search returned sources, but none established a relevant local operational authority with sufficient evidence."
        ),
    category: {
      name: category.name,
      label: category.label
    },
    resolvedLocation,
    sources: uniqueSources.map(({ title, url, score }) => ({
      title,
      url,
      score
    })),
    tavilyAnswers: searches.map(s => s.answer).filter(Boolean)
  };
}

module.exports = {
  findResponsibleDepartments
};
