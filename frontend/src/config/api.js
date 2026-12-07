const PRODUCTION_API_BASE_URL = "https://civicpulse-backend-6lzc.onrender.com";
const DEVELOPMENT_API_BASE_URL = "http://localhost:5000";
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const isLoopbackUrl = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\/?$/i.test(
  configuredApiBaseUrl || ""
);

const apiBaseUrl =
  configuredApiBaseUrl && !(import.meta.env.PROD && isLoopbackUrl)
    ? configuredApiBaseUrl
    : import.meta.env.DEV
      ? DEVELOPMENT_API_BASE_URL
      : PRODUCTION_API_BASE_URL;

export const API_BASE_URL = apiBaseUrl.replace(/\/$/, "");
