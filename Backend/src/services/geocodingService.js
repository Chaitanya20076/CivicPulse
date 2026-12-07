const axios = require("axios");

const NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";

/**
 * Resolve OCR coordinates to a real administrative location before searching
 * for the responsible authority. Nominatim uses OpenStreetMap data.
 * The public Nominatim service is rate-limited; for production/high volume,
 * use a commercial geocoder or a self-hosted instance.
 */
async function reverseGeocodeCoordinates({ latitude, longitude }) {
  const lat = Number(latitude);
  const lon = Number(longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new Error("Cannot reverse-geocode invalid coordinates.");
  }

  const userAgent = process.env.GEOCODER_USER_AGENT || "CivicPulse/1.0 (civic issue reporting application)";
  const response = await axios.get(NOMINATIM_REVERSE_URL, {
    params: {
      format: "jsonv2",
      lat,
      lon,
      addressdetails: 1,
      zoom: 10,
      "accept-language": "en",
    },
    headers: {
      "User-Agent": userAgent,
      "Accept": "application/json",
    },
    timeout: 20000,
  });

  const data = response.data || {};
  const address = data.address || {};
  const city = address.city || address.town || address.municipality || address.village || address.county || "";
  const district = address.state_district || address.county || "";
  const state = address.state || "";
  const country = address.country || "";
  const countryCode = String(address.country_code || "").toLowerCase();

  if (!data.display_name || !country) {
    throw new Error("Reverse geocoding did not return a usable address for these coordinates.");
  }

  // CivicPulse's current authority discovery is scoped to India. Do not let
  // an unrelated country or an unresolved place reach the department search.
  if (countryCode !== "in") {
    throw new Error(`The complaint coordinates resolved outside India (${country || "unknown country"}).`);
  }

  if (!city && !district) {
    throw new Error("Reverse geocoding could not identify a city or district for these coordinates.");
  }

  return {
    latitude: lat,
    longitude: lon,
    displayName: data.display_name,
    locality: address.suburb || address.neighbourhood || address.village || address.town || "",
    city,
    district,
    state,
    country,
    countryCode,
    osmType: data.osm_type || "",
    osmId: data.osm_id || null,
    resolvedAt: new Date().toISOString(),
    provider: "OpenStreetMap Nominatim",
  };
}

module.exports = { reverseGeocodeCoordinates };
