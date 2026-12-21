// Tangent patches form a closed sphere; the parent scales it into an ellipsoid.
// Unlike camera-facing discs, these surfaces can occlude other parts in 3D.
export function spherePatches(columns = 32, rows = 20) {
  const stepX = Math.PI * 2 / columns;
  const stepY = Math.PI / rows;
  return Array.from({ length: columns * rows }, (_, index) => {
    const yaw = (index % columns) * stepX;
    const pitch = -Math.PI / 2 + (Math.floor(index / columns) + 0.5) * stepY;
    const light = -0.36 * Math.sin(yaw) * Math.cos(pitch)
      + 0.62 * Math.sin(pitch) + 0.7 * Math.cos(yaw) * Math.cos(pitch);
    const dx = (-0.36 * Math.cos(yaw) - 0.7 * Math.sin(yaw)) * Math.cos(pitch) * stepX;
    const dy = (0.36 * Math.sin(yaw) * Math.sin(pitch) + 0.62 * Math.cos(pitch)
      - 0.7 * Math.cos(yaw) * Math.sin(pitch)) * stepY;
    const range = (Math.abs(dx) + Math.abs(dy)) / 2;
    const shade = (value) => Math.max(0, Math.min(0.38, (1 - value) * 0.22));
    return {
      width: `${Math.cos(pitch) * Math.tan(stepX / 2) * 100 + 0.8}%`,
      height: `${Math.tan(stepY / 2) * 100 + 0.8}%`,
      transform: `rotateY(${yaw}rad) rotateX(${pitch}rad) translateZ(var(--radius))`,
      backgroundImage: `linear-gradient(${Math.atan2(dx, dy)}rad, rgb(150 72 0 / ${shade(light - range)}), rgb(150 72 0 / ${shade(light + range)}))`,
    };
  });
}

// Sample cubic contours, then connect both SVG caps with perpendicular walls.
// In particular, the walls remain visible when the caps are edge-on at 90°.
export function contourWalls(start, curves, depth) {
  let previous = start;
  const points = [start];
  for (const [a, b, end] of curves) {
    for (let sample = 1; sample <= 8; sample += 1) {
      const t = sample / 8;
      const u = 1 - t;
      points.push([0, 1].map((axis) => u ** 3 * previous[axis]
        + 3 * u ** 2 * t * a[axis] + 3 * u * t ** 2 * b[axis] + t ** 3 * end[axis]));
    }
    previous = end;
  }
  return points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    const dx = next[0] - point[0];
    const dy = next[1] - point[1];
    return {
      left: (point[0] + next[0]) / 2,
      top: (point[1] + next[1]) / 2,
      width: Math.hypot(dx, dy) + 0.5,
      height: depth,
      transform: `translate(-50%, -50%) rotateZ(${Math.atan2(dy, dx)}rad) rotateX(90deg)`,
    };
  });
}

export const LEFT_WING_WALLS = contourWalls([88, 68], [
  [[78, 46], [58, 18], [38, 7]],
  [[25, 0], [17, 10], [26, 23]],
  [[12, 15], [2, 25], [13, 40]],
  [[2, 38], [-2, 50], [12, 61]],
  [[28, 74], [54, 90], [82, 95]],
  [[92, 96], [94, 82], [88, 68]],
], 20);

export const RIGHT_WING_WALLS = contourWalls([6, 24], [
  [[24, 14], [52, 6], [70, 8]],
  [[81, 9], [82, 20], [70, 24]],
  [[85, 23], [89, 36], [73, 40]],
  [[84, 43], [82, 55], [67, 56]],
  [[46, 58], [22, 58], [6, 50]],
  [[-1, 46], [-1, 30], [6, 24]],
], 20);
