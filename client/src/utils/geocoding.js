// Address <-> coordinate helpers, backed by OpenStreetMap's Nominatim service.
// Its usage policy forbids search-as-you-type, so only call these on a
// deliberate action (leaving the field, a button press, moving the pin).
const NOMINATIM_URL = "https://nominatim.openstreetmap.org";
const TIMEOUT_MS = 15000;

export const isValidCoords = (latitude, longitude) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  Math.abs(latitude) <= 90 &&
  Math.abs(longitude) <= 180;

const request = async (path, params) => {
  const query = new URLSearchParams({ format: "json", ...params });
  const response = await fetch(`${NOMINATIM_URL}/${path}?${query}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Geocoding failed with status ${response.status}`);
  return response.json();
};

// Coordinates -> readable "area, city, state - pincode", or "" if unknown
export const reverseGeocode = async (latitude, longitude) => {
  const data = await request("reverse", {
    lat: latitude,
    lon: longitude,
    zoom: 18,
    addressdetails: 1,
  });
  const a = data?.address;
  if (!a) return "";

  const areaPart = a.suburb || a.neighbourhood || a.city_district || a.road;
  const cityPart = a.city || a.town || a.village || a.county;
  const readable = [areaPart, cityPart, a.state].filter(Boolean).join(", ");
  if (!readable) return data.display_name || "";
  return a.postcode ? `${readable} - ${a.postcode}` : readable;
};

// Typed address -> { latitude, longitude, approximate }, or null if not found.
// House numbers and landmarks are often unknown to the map, so if the full
// address has no match, retry once without its first part.
export const geocodeAddress = async (address) => {
  const parts = address
    .replace(/\s+-\s+/g, ", ")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const attempts = [parts];
  if (parts.length > 2) attempts.push(parts.slice(1));

  for (const [index, attempt] of attempts.entries()) {
    const [match] = await request("search", { q: attempt.join(", "), countrycodes: "in", limit: 1 });
    if (match) {
      return {
        latitude: parseFloat(match.lat),
        longitude: parseFloat(match.lon),
        approximate: index > 0,
      };
    }
  }
  return null;
};
