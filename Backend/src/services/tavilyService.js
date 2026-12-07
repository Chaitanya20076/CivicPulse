
const axios = require("axios");

async function tavilySearch(query) {
  const apiKey = process.env.TAVILY_API_KEY;

  if (!apiKey) {
    throw new Error(
      "TAVILY_API_KEY is missing from backend .env."
    );
  }

  try {
    const response = await axios.post(
      "https://api.tavily.com/search",
      {
        query,

        search_depth:
          process.env.TAVILY_SEARCH_DEPTH || "advanced",

        topic: "general",

        max_results: 10,

        include_answer: true,

        include_raw_content: true,

        country: "india",
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },

        timeout: 60000,
      }
    );

    return {
      query,

      answer: response.data?.answer || "",

      results: (response.data?.results || []).map((item) => ({
        title: item.title || "",
        url: item.url || "",
        content: item.content || "",
        raw_content: item.raw_content || "",
        score: item.score ?? null,
      })),
    };
  } catch (error) {
    console.error(
      "Tavily search failed:",
      error.response?.data || error.message
    );

    throw new Error(
      `Tavily search failed: ${
        error.response?.data?.message ||
        error.message
      }`
    );
  }
}

module.exports = {
  tavilySearch,
};
