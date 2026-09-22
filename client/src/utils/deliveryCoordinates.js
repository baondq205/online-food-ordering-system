export function toCoordinate(latitude, longitude) {
  if ([latitude, longitude].some((value) => value == null ||
    !["number", "string"].includes(typeof value) || String(value).trim() === "")) return null;
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
}

export function getRouteEndpoints(restaurant, customer, shipper, status) {
  if (["COMPLETED", "CANCELLED"].includes(status)) return [restaurant, customer];
  if (["PICKED_UP", "DELIVERING"].includes(status)) return [shipper, customer];
  return shipper ? [shipper, restaurant] : [restaurant, customer];
}

export function getRouteCoordinates(geometry) {
  if (geometry?.type !== "LineString" || !Array.isArray(geometry.coordinates)) return [];
  const points = geometry.coordinates.map((point) =>
    Array.isArray(point) ? toCoordinate(point[1], point[0]) : null);
  return points.length >= 2 && points.every(Boolean) ? points : [];
}
