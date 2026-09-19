/**
 * Small geometry helpers for animating a marker along a route polyline.
 *
 * All of this exists so the rider marker follows the road: a GPS fix arrives
 * every few seconds, and interpolating straight between two fixes sends the
 * marker through buildings and across corners. Instead we snap each fix onto
 * the route line and walk the marker through the intermediate vertices, which
 * is what gives the movement its curves.
 */

const EARTH_RADIUS_M = 6371000;

const toRadians = value => (value * Math.PI) / 180;
const toDegrees = value => (value * 180) / Math.PI;

/** Great-circle distance in metres. */
export const distanceBetween = (a, b) => {
  if (!a || !b) {
    return Infinity;
  }

  const dLat = toRadians(b.latitude - a.latitude);
  const dLng = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
};

/**
 * Compass bearing from `a` to `b`, in degrees (0 = north).
 * Used to rotate the marker so it faces the way it's travelling.
 */
export const bearingBetween = (a, b) => {
  if (!a || !b) {
    return 0;
  }

  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);
  const dLng = toRadians(b.longitude - a.longitude);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
};

/**
 * Shortest rotation from one bearing to another, in the range (-180, 180].
 * Without this, turning from 350 deg to 10 deg spins the marker 340 deg the
 * wrong way round.
 */
export const shortestRotation = (from, to) => {
  const delta = ((to - from + 540) % 360) - 180;
  return from + delta;
};

/**
 * Index of the route vertex closest to `point`.
 *
 * Search starts at `fromIndex` so the marker can't snap backwards onto an
 * earlier part of a route that loops back on itself, and is bounded by
 * `windowSize` vertices to keep this cheap on long routes.
 */
export const nearestIndexOnRoute = (
  route,
  point,
  fromIndex = 0,
  windowSize = 400,
) => {
  if (!route?.length || !point) {
    return {index: fromIndex, distance: Infinity};
  }

  const start = Math.max(0, Math.min(fromIndex, route.length - 1));
  const end = Math.min(route.length, start + windowSize);

  let bestIndex = start;
  let bestDistance = Infinity;

  for (let index = start; index < end; index += 1) {
    const candidate = distanceBetween(route[index], point);
    if (candidate < bestDistance) {
      bestDistance = candidate;
      bestIndex = index;
    }
  }

  return {index: bestIndex, distance: bestDistance};
};

/**
 * Splits a leg of the route into per-segment durations proportional to each
 * segment's length, so the marker moves at a steady speed instead of spending
 * the same time on a 3m corner as on a 200m straight.
 */
export const segmentDurations = (points, totalDuration) => {
  if (points.length < 2) {
    return [];
  }

  const lengths = [];
  let total = 0;

  for (let index = 1; index < points.length; index += 1) {
    const length = distanceBetween(points[index - 1], points[index]);
    const safeLength = Number.isFinite(length) ? length : 0;
    lengths.push(safeLength);
    total += safeLength;
  }

  if (total <= 0) {
    // Degenerate leg (duplicate points): share the time out evenly.
    return lengths.map(() => totalDuration / lengths.length);
  }

  return lengths.map(length =>
    Math.max(16, (length / total) * totalDuration),
  );
};
