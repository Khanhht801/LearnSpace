import assert from 'node:assert/strict';
import test from 'node:test';
import { spherePatches, footSurfacePatches, LEFT_WING_WALLS, RIGHT_WING_WALLS } from './mascotGeometry.js';

const dot = (a, b) => a.reduce((sum, value, axis) => sum + value * b[axis], 0);
const surfaces = spherePatches().map((patch) => {
  const angles = patch.transform.match(/rotateY\((.*?)rad\) rotateX\((.*?)rad\)/);
  const yaw = Number(angles[1]);
  const pitch = Number(angles[2]);
  return {
    normal: [Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)],
    right: [Math.cos(yaw), 0, -Math.sin(yaw)],
    down: [Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch)],
    halfWidth: parseFloat(patch.width) / 100,
    halfHeight: parseFloat(patch.height) / 100,
  };
});

test('rounded feet remain closed at front, side and rear views', () => {
  const feet = footSurfacePatches().map((patch) => {
    const yaw = Number(patch.transform.match(/rotateY\((.*?)rad\)/)[1]);
    const pitch = Number(patch.transform.match(/rotateX\((.*?)rad\)/)[1]);
    const offsets = [...patch.transform.matchAll(/var\(--radius\) \* (.*?)\)/g)].map((match) => Number(match[1]));
    const insets = [...patch.clipPath.matchAll(/([\d.e+-]+)%/g)].map((match) => Number(match[1]));
    return {
      center: [Math.sin(yaw) * offsets[1], offsets[0], Math.cos(yaw) * offsets[1]],
      normal: [Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)],
      right: [Math.cos(yaw), 0, -Math.sin(yaw)],
      down: [Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch)],
      halfWidth: Number(patch.width.match(/calc\((.*?)%/)[1]) / 100,
      halfHeight: Number(patch.height.match(/calc\((.*?)%/)[1]) / 100,
      topInset: insets[0] / 100,
      bottomInset: insets[4] / 100,
    };
  });
  for (const degrees of [0, 45, 90, 180, 270]) {
    const yaw = degrees * Math.PI / 180;
    const camera = [Math.sin(yaw), 0, Math.cos(yaw)];
    const right = [Math.cos(yaw), 0, -Math.sin(yaw)];
    for (let x = -0.8; x <= 0.8; x += 0.1) {
      for (let y = -0.8; y <= 0.8; y += 0.1) {
        if (x * x + y * y > 0.8) continue;
        const origin = right.map((value, axis) => value * x + (axis === 1 ? y : 0));
        const visible = feet.some((face) => {
          const facing = dot(camera, face.normal);
          if (facing <= 0.001) return false;
          const distance = dot(face.center.map((value, axis) => value - origin[axis]), face.normal) / facing;
          const local = origin.map((value, axis) => value + distance * camera[axis] - face.center[axis]);
          const vertical = dot(local, face.down);
          const t = (vertical / face.halfHeight + 1) / 2;
          const width = face.halfWidth * (1 - 2 * ((1 - t) * face.topInset + t * face.bottomInset));
          return Math.abs(vertical) <= face.halfHeight + 1e-8
            && Math.abs(dot(local, face.right)) <= width + 1e-8;
        });
        assert.ok(visible, `hole in foot at yaw ${degrees}, (${x.toFixed(1)}, ${y.toFixed(1)})`);
      }
    }
  }
});

// Ray-cast the actual CSS rectangles, including backface culling. A camera-facing
// disc fails this check at 90°/270°; gaps between mesh patches also fail it.
for (const degrees of [0, 45, 90, 135, 180, 225, 270, 315]) {
  test(`solid silhouette has no interior holes at yaw ${degrees}°`, () => {
    const yaw = degrees * Math.PI / 180;
    const camera = [Math.sin(yaw), 0, Math.cos(yaw)];
    const right = [Math.cos(yaw), 0, -Math.sin(yaw)];
    for (let x = -0.8; x <= 0.8; x += 0.1) {
      for (let y = -0.8; y <= 0.8; y += 0.1) {
        if (x * x + y * y > 0.8) continue;
        const origin = right.map((value, axis) => value * x + (axis === 1 ? y : 0));
        const visible = surfaces.some((surface) => {
          const facing = dot(camera, surface.normal);
          if (facing <= 0.001) return false;
          const distance = (1 - dot(origin, surface.normal)) / facing;
          const local = origin.map((value, axis) => value + distance * camera[axis] - surface.normal[axis]);
          return Math.abs(dot(local, surface.right)) <= surface.halfWidth
            && Math.abs(dot(local, surface.down)) <= surface.halfHeight;
        });
        assert.ok(visible, `missing surface at (${x.toFixed(1)}, ${y.toFixed(1)})`);
      }
    }
  });
}

for (const [name, walls, heights] of [
  ['raised wing', LEFT_WING_WALLS, [15, 45, 75]],
  ['extended wing', RIGHT_WING_WALLS, [20, 35, 50]],
]) {
  test(`${name} has two closed side intersections across its thickness`, () => {
    for (const y of heights) {
      for (const z of [-9, 0, 9]) {
        const intersections = walls.filter((wall) => {
          const angle = Number(wall.transform.match(/rotateZ\((.*?)rad\)/)[1]);
          const dy = Math.sin(angle);
          if (Math.abs(dy) < 0.001 || Math.abs(z) > wall.height / 2) return false;
          return Math.abs((y - wall.top) / dy) <= wall.width / 2;
        });
        assert.ok(intersections.length >= 2, `open side at y=${y}, z=${z}`);
      }
    }
  });
}
