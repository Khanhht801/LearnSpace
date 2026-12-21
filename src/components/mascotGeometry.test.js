import assert from 'node:assert/strict';
import test from 'node:test';
import { projectedFootWidth, profileBlend } from './mascotGeometry.js';

test('foot projection keeps front and side dimensions at every turn', () => {
  assert.equal(projectedFootWidth(23, 42, 0), 23);
  assert.equal(projectedFootWidth(23, 42, 90), 42);
  assert.equal(projectedFootWidth(23, 42, 270), 42);
  for (let yaw = 0; yaw <= 360; yaw += 5) {
    const width = projectedFootWidth(23, 42, yaw);
    assert.ok(width >= 23 - 1e-8 && width <= 42 + 1e-8);
  }
});

test('edge-on surfaces vanish across both side-view intervals', () => {
  for (const yaw of [76, 83, 90, 97, 104, 256, 263, 270, 277, 284]) {
    assert.deepEqual(profileBlend(yaw), { flat: 0, side: 1 });
  }
  for (const yaw of [0, 12, 180, 195, 360]) {
    assert.deepEqual(profileBlend(yaw), { flat: 1, side: 0 });
  }
  for (let yaw = -360; yaw <= 720; yaw += 1) {
    const { flat, side } = profileBlend(yaw);
    assert.ok(flat >= 0 && flat <= 1 && side >= 0 && side <= 1);
    assert.equal(flat + side, 1);
    assert.ok(Math.abs(flat - profileBlend(yaw + 360).flat) < 1e-12);
  }
});
