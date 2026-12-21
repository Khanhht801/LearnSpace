// Project each rounded foot part into the current camera view without adding
// CSS faces. The side profile uses depth, so toes keep their forward length.
export function projectedFootWidth(width, depth, yawDegrees) {
  const yaw = yawDegrees * Math.PI / 180;
  return Math.hypot(width * Math.cos(yaw), depth * Math.sin(yaw));
}

// Hide flat artwork before it becomes a thin, intersecting blade. Round side
// profiles take over in this interval, including when rotating through 270°.
export function profileBlend(yawDegrees) {
  const front = Math.abs(Math.cos(yawDegrees * Math.PI / 180));
  const t = Math.max(0, Math.min(1, (front - 0.25) / 0.3));
  const flat = t * t * (3 - 2 * t);
  return { flat, side: 1 - flat };
}
