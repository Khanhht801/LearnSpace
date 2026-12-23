import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Raycaster, Vector3 } from 'three';
import { createMascotModel, disposeMascot } from './mascotModel.js';
import { REFERENCE_PARTS, REFERENCE_OCCLUDERS, REFERENCE_ORIGIN, REFERENCE_SCALE, REFERENCE_SIZE } from './mascotReference.js';

const sourcePoint = (x, y, z = 8) => new Vector3((x - REFERENCE_ORIGIN[0]) * REFERENCE_SCALE, (REFERENCE_ORIGIN[1] - y) * REFERENCE_SCALE, z);

test('reference parts remain closed volumes, including both wings and the crown', () => {
  const model = createMascotModel();
  try {
    for (const part of REFERENCE_PARTS) {
      const { geometry } = model.root.getObjectByName(part.id);
      geometry.computeBoundingBox();
      assert.ok(geometry.boundingBox.max.z - geometry.boundingBox.min.z > 0.005, `${part.id} must have thickness`);
      const edges = new Map();
      for (let index = 0; index < geometry.index.count; index += 3) {
        const face = [0, 1, 2].map((offset) => geometry.index.getX(index + offset));
        for (let side = 0; side < 3; side++) {
          const a = face[side];
          const b = face[(side + 1) % 3];
          const edge = a < b ? `${a}:${b}` : `${b}:${a}`;
          edges.set(edge, (edges.get(edge) || 0) + 1);
        }
      }
      assert.ok([...edges.values()].every((count) => count === 2), `${part.id} has an open edge`);
      assert.ok([...geometry.attributes.position.array].every(Number.isFinite));
    }
  } finally { disposeMascot(model.root); }
});

test('portrait UVs preserve source coordinates through every rig pivot', () => {
  const model = createMascotModel();
  try {
    model.root.updateMatrixWorld(true);
    for (const part of REFERENCE_PARTS) {
      const mesh = model.root.getObjectByName(part.id);
      const uv = mesh.geometry.attributes.portraitUv;
      const position = mesh.geometry.attributes.position;
      for (let index = 0; index < position.count; index += 73) {
        const world = mesh.localToWorld(new Vector3().fromBufferAttribute(position, index));
        const expected = sourcePoint(uv.getX(index) * REFERENCE_SIZE, (1 - uv.getY(index)) * REFERENCE_SIZE);
        assert.ok(Math.abs(world.x - expected.x) < 1e-5 && Math.abs(world.y - expected.y) < 1e-5, `${part.id} does not align with its original image pixels`);
      }
    }
    for (const ids of Object.values(REFERENCE_OCCLUDERS)) {
      for (const id of ids) assert.ok(model.root.getObjectByName(id), `Missing occluder: ${id}`);
    }
  } finally { disposeMascot(model.root); }
});

test('head and torso stay solid through a complete turn at upper and lower views', () => {
  const model = createMascotModel();
  const ray = new Raycaster();
  try {
    for (const pitch of [-42, 0, 34]) for (let yaw = 0; yaw < 360; yaw += 15) {
      model.root.rotation.set(-pitch * Math.PI / 180, yaw * Math.PI / 180, 0);
      model.root.position.set(0, 2.1, 0).add(new Vector3(0, -2.1, 0).applyEuler(model.root.rotation));
      model.root.updateMatrixWorld(true);
      for (const id of ['head', 'body']) {
        const mesh = model.root.getObjectByName(id);
        const center = new Box3().setFromObject(mesh).getCenter(new Vector3());
        ray.set(center.add(new Vector3(0, 0, 8)), new Vector3(0, 0, -1));
        assert.ok(ray.intersectObject(mesh).length > 0, `${id} disappears at yaw ${yaw}, pitch ${pitch}`);
      }
    }
  } finally { disposeMascot(model.root); }
});

test('eyes keep the reference lower arch and follow the head rig', () => {
  const model = createMascotModel();
  const ray = new Raycaster();
  try {
    model.root.updateMatrixWorld(true);
    for (const [id, x, y, edgeX, edgeY] of [['eye-left', 530, 490, 465, 480], ['eye-right', 823, 462, 776, 453]]) {
      const mesh = model.root.getObjectByName(id);
      ray.set(sourcePoint(x, y), new Vector3(0, 0, -1));
      assert.equal(ray.intersectObject(mesh).length, 0);
      ray.ray.origin.copy(sourcePoint(edgeX, edgeY));
      assert.ok(ray.intersectObject(mesh).length > 0);
    }
    assert.equal(model.eyes.length, 2);
    assert.ok(model.eyes.every((eye) => eye.parent === model.head));
  } finally { disposeMascot(model.root); }
});

test('the forehead has a smooth curved profile without a central ridge', () => {
  const model = createMascotModel();
  const ray = new Raycaster();
  try {
    model.root.updateMatrixWorld(true);
    const head = model.root.getObjectByName('head');
    let previous;
    const heights = [];
    for (let x = 480; x <= 800; x += 10) {
      ray.set(sourcePoint(x, 360), new Vector3(0, 0, -1));
      const hit = ray.intersectObject(head)[0];
      assert.ok(hit);
      if (previous) assert.ok(previous.normal.dot(hit.normal) > 0.98, `Forehead normal jumps at source x=${x}`);
      previous = hit;
      heights.push(hit.point.z);
    }
    assert.ok(Math.max(...heights) - Math.min(...heights) > 0.15, 'Forehead must be rounded, not a flat picture support');
  } finally { disposeMascot(model.root); }
});

test('eyes, brows and cheeks sit on the same continuous head surface', () => {
  const model = createMascotModel();
  const ray = new Raycaster();
  try {
    model.root.updateMatrixWorld(true);
    const head = model.root.getObjectByName('head');
    for (const id of ['eye-left', 'eye-right', 'brow-left', 'brow-right', 'cheek-left', 'cheek-right']) {
      const mesh = model.root.getObjectByName(id);
      const positions = mesh.geometry.attributes.position;
      const front = mesh.geometry.attributes.portraitFront;
      for (let index = 0; index < positions.count; index += 31) {
        if (front.getX(index) < 0.99) continue;
        const point = mesh.localToWorld(new Vector3().fromBufferAttribute(positions, index));
        ray.set(new Vector3(point.x, point.y, 8), new Vector3(0, 0, -1));
        const hit = ray.intersectObject(head)[0];
        assert.ok(hit, `${id} leaves the head silhouette`);
        assert.ok(point.z - hit.point.z > -0.002 && point.z - hit.point.z < 0.04, `${id} floats away from the head`);
      }
    }
  } finally { disposeMascot(model.root); }
});

test('blinking and gaze never stretch the facial geometry or move the eye attachment', () => {
  const model = createMascotModel();
  const meshes = ['head', 'eye-left', 'eye-right', 'mouth', 'upper-beak'].map((id) => model.root.getObjectByName(id));
  const original = meshes.map((mesh) => mesh.geometry.attributes.position.array.slice());
  try {
    for (const blink of [0, 0.25, 0.75, 1, 0]) {
      model.setExpression({ blink, happy: true, gazeX: 3.2, gazeY: -2.4 });
      meshes.forEach((mesh, index) => assert.deepEqual(mesh.geometry.attributes.position.array, original[index]));
      assert.ok(model.eyes.every((eye) => eye.scale.equals(new Vector3(1, 1, 1))));
      assert.ok(model.pupils.every((pupil) => pupil.position.length() === 0));
    }
  } finally { disposeMascot(model.root); }
});

test('scarf, pocket and toes follow their supporting volume', () => {
  const model = createMascotModel();
  try {
    model.root.updateMatrixWorld(true);
    const body = new Box3().setFromObject(model.root.getObjectByName('body'));
    const scarf = new Box3().setFromObject(model.root.getObjectByName('bandana'));
    assert.ok(scarf.intersectsBox(body), 'Scarf must touch the torso');
    for (const side of ['left', 'right']) {
      const foot = new Box3().setFromObject(model.root.getObjectByName(`foot-${side}`));
      for (let toe = 1; toe <= 3; toe++) {
        assert.ok(foot.intersectsBox(new Box3().setFromObject(model.root.getObjectByName(`toe-${side}-${toe}`))));
      }
    }
  } finally { disposeMascot(model.root); }
});

test('cached CPU geometry is never mutated by rig transforms or a previous opening', () => {
  const first = createMascotModel();
  const original = first.root.getObjectByName('head').geometry.attributes.position.array.slice();
  const second = createMascotModel();
  try {
    assert.notEqual(first.root.getObjectByName('head').geometry, second.root.getObjectByName('head').geometry);
    assert.deepEqual(second.root.getObjectByName('head').geometry.attributes.position.array, original);
    disposeMascot(first.root);
    assert.deepEqual(second.root.getObjectByName('head').geometry.attributes.position.array, original);
  } finally { disposeMascot(second.root); }
});

test('GPU buffers and shared materials are released once per opening', () => {
  const model = createMascotModel();
  const resources = new Set();
  model.root.traverse((part) => {
    if (part.geometry) resources.add(part.geometry);
    if (part.material) resources.add(part.material);
  });
  let count = 0;
  resources.forEach((resource) => resource.addEventListener('dispose', () => { count++; }));
  disposeMascot(model.root);
  assert.equal(count, resources.size);
});
