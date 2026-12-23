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

test('head and torso retain solid profiles for a complete turn', () => {
  const model = createMascotModel();
  const ray = new Raycaster();
  try {
    for (let yaw = 0; yaw <= 360; yaw += 15) {
      model.root.rotation.y = yaw * Math.PI / 180;
      model.root.updateMatrixWorld(true);
      for (const [id, y] of [['head', 2.7], ['body', 1.25]]) {
        ray.set(new Vector3(0, y, 8), new Vector3(0, 0, -1));
        assert.ok(ray.intersectObject(model.root.getObjectByName(id)).length > 0, `${id} disappears at ${yaw} degrees`);
      }
    }
  } finally { disposeMascot(model.root); }
});

test('eyes keep the reference lower arch and have independent blink hinges', () => {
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

test('the source alpha contour trims excess torso geometry while retaining its volume', () => {
  const model = createMascotModel();
  const ray = new Raycaster();
  try {
    model.root.updateMatrixWorld(true);
    const torso = model.root.getObjectByName('body');
    ray.set(sourcePoint(908, 855), new Vector3(0, 0, -1));
    assert.equal(ray.intersectObject(torso).length, 0, 'Do not extend the torso past the original outer edge');
    ray.ray.origin.copy(sourcePoint(866, 855));
    assert.ok(ray.intersectObject(torso).length > 0, 'The trimmed torso must remain solid');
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
