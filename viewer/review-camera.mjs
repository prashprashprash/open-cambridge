// Reproducible survey views in Walk's east/north feet and yaw/tilt radians.
// A positive fifth number lifts the eye above street level for oblique views.
export function reviewCamera(loc, modes = []) {
  if (!loc.startsWith("camera=")) return null;
  const fields = loc.slice(7).split(",");
  if (fields.length < 4 || fields.length > 5 || fields.some((v) => !/^-?(?:\d+\.?\d*|\.\d+)$/.test(v)))
    return null;
  const [x, y, yaw, tilt, lift = 0] = fields.map(Number);
  if (
    Math.abs(x) > 30000 ||
    Math.abs(y) > 30000 ||
    Math.abs(yaw) > 2 * Math.PI ||
    Math.abs(tilt) > Math.PI / 2 ||
    lift < 0 ||
    lift > 1500
  )
    return null;
  return { x, y, yaw, tilt, lift, lower: modes.includes("lower"), focus: [x, y] };
}
