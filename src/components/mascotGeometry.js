// Project each rounded foot part into the current camera view without adding
// CSS faces. The side profile uses depth, so toes keep their forward length.
export function projectedFootWidth(width, depth, yawDegrees) {
  const yaw = yawDegrees * Math.PI / 180;
  return Math.hypot(width * Math.cos(yaw), depth * Math.sin(yaw));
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
