import assert from 'node:assert/strict';
import test from 'node:test';
import { projectedFootWidth, LEFT_WING_WALLS, RIGHT_WING_WALLS } from './mascotGeometry.js';

test('foot projection keeps front and side dimensions at every turn', () => {
  assert.equal(projectedFootWidth(23, 42, 0), 23);
  assert.equal(projectedFootWidth(23, 42, 90), 42);
  assert.equal(projectedFootWidth(23, 42, 270), 42);
  for (let yaw = 0; yaw <= 360; yaw += 5) {
    const width = projectedFootWidth(23, 42, yaw);
    assert.ok(width >= 23 - 1e-8 && width <= 42 + 1e-8);
  }
});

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
