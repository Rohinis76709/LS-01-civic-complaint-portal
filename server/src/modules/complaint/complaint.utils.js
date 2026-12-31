const generateComplaintNumber = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(100000 + Math.random() * 900000);
  return `SCG-${year}-${random}`;
};

// Distance between two lat/lng points, in meters (Haversine formula)
const distanceInMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Earth's radius in meters
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const isMissing = (value) => value === undefined || value === null || value === "";

// Reads optional lat/lng input (strings from forms, numbers from JSON).
// Returns {} when neither is given, and null when the pair is invalid:
// only one given, not a number, or outside ±90 / ±180.
const parseCoordinates = (latitude, longitude) => {
  if (isMissing(latitude) && isMissing(longitude)) return {};
  if (isMissing(latitude) || isMissing(longitude)) return null;

  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;

  return { latitude: lat, longitude: lng };
};

module.exports = { generateComplaintNumber, distanceInMeters, parseCoordinates };