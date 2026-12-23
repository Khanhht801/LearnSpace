import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Raycaster, Vector3 } from 'three';
import { createMascotModel, disposeMascot } from './mascotModel.js';

test('comb and wings have closed, curved volumes instead of flat caps', () => {
  const model = createMascotModel();
  try {
    for (const name of ['comb-small-lobe', 'comb-swept-lobe', 'comb-crown-lobe', 'waving-wing', 'extended-wing']) {
      const mesh = model.root.getObjectByName(name);
      const { geometry } = mesh;
      geometry.computeBoundingBox();
      assert.ok(geometry.boundingBox.max.z - geometry.boundingBox.min.z > 0.2, `${name} needs thickness`);
      const edges = new Map();
      const position = geometry.attributes.position;
      const vertexKey = (index) => [position.getX(index), position.getY(index), position.getZ(index)].map((value) => Math.round(value * 1e5)).join(',');
      for (let index = 0; index < geometry.index.count; index += 3) {
        const face = [0, 1, 2].map((offset) => vertexKey(geometry.index.getX(index + offset)));
        // Sphere UV seams duplicate vertices; pole triangles can have zero area.
        if (new Set(face).size < 3) continue;
        for (let edge = 0; edge < 3; edge++) {
          const a = face[edge];
          const b = face[(edge + 1) % 3];
          const key = a < b ? `${a}:${b}` : `${b}:${a}`;
          edges.set(key, (edges.get(key) || 0) + 1);
        }
      }
      assert.ok([...edges.values()].every((count) => count === 2), `${name} has an open or non-manifold edge`);
      assert.ok([...geometry.attributes.position.array].every(Number.isFinite));
    }
  } finally { disposeMascot(model.root); }
});

test('head and body remain solid from both side views and a full turn', () => {
  const model = createMascotModel();
  const ray = new Raycaster();
  try {
    for (let yaw = 0; yaw <= 360; yaw += 15) {
      model.root.rotation.y = yaw * Math.PI / 180;
      model.root.updateMatrixWorld(true);
      for (const [name, y] of [['head', 2.66], ['body', 1.26]]) {
        ray.set(new Vector3(0, y, 8), new Vector3(0, 0, -1));
        assert.ok(ray.intersectObject(model.root.getObjectByName(name)).length > 0, `${name} disappears at ${yaw}°`);
      }
    }
  } finally { disposeMascot(model.root); }
});

test('reference proportions retain a broad head and a compact torso', () => {
  const model = createMascotModel();
  try {
    model.root.updateMatrixWorld(true);
    const head = new Box3().setFromObject(model.root.getObjectByName('head')).getSize(new Vector3());
    const body = new Box3().setFromObject(model.root.getObjectByName('body')).getSize(new Vector3());
    assert.ok(head.x / head.y > 1.3 && head.x / head.y < 1.45, 'Head must keep the broad reference silhouette');
    assert.ok(head.x / body.x > 1.2 && head.x / body.x < 1.3, 'Head must be wider than torso');
  } finally { disposeMascot(model.root); }
});

test('eyes keep their raised lower arch instead of becoming oval buttons', () => {
  const model = createMascotModel();
  const ray = new Raycaster();
  try {
    model.root.updateMatrixWorld(true);
    for (const side of [-1, 1]) {
      const eye = model.root.getObjectByName(`eye-rim-${side}`);
      ray.set(new Vector3(side * 0.51, 2.66 + 0.03 - 0.11, 5), new Vector3(0, 0, -1));
      assert.equal(ray.intersectObject(eye).length, 0, 'Centre of lower eye contour must curve up');
      ray.ray.origin.x -= 0.225 * (side > 0 ? 0.85 : 1);
      assert.ok(ray.intersectObject(eye).length > 0, 'Lower outside corner must remain visible');
    }
  } finally { disposeMascot(model.root); }
});

test('each three-feather wing has one connected skin', () => {
  const model = createMascotModel();
  try {
    for (const wing of [model.leftWing, model.rightWing]) {
      assert.equal(wing.children.length, 1);
      const geometry = wing.children[0].geometry;
      const parents = Int32Array.from({ length: geometry.attributes.position.count }, (_, index) => index);
      const root = (vertex) => {
        while (parents[vertex] !== vertex) {
          parents[vertex] = parents[parents[vertex]];
          vertex = parents[vertex];
        }
        return vertex;
      };
      for (let index = 0; index < geometry.index.count; index += 3) {
        const a = root(geometry.index.getX(index));
        parents[root(geometry.index.getX(index + 1))] = a;
        parents[root(geometry.index.getX(index + 2))] = a;
      }
      assert.equal(new Set([...parents].map((_, index) => root(index))).size, 1);
    }
  } finally { disposeMascot(model.root); }
});

test('feet have three forward toes, broad palms and shanks tucked into the body', () => {
  const model = createMascotModel();
  try {
    model.root.updateMatrixWorld(true);
    for (const side of [-1, 1]) {
      const foot = model.root.getObjectByName(`foot-${side}`);
      const toes = foot.children.filter((part) => part.name.startsWith('toe-'));
      assert.equal(toes.length, 3);
      assert.ok(toes.every((toe) => toe.position.z > foot.getObjectByName('shank').position.z));
      assert.ok(toes[1].scale.z > toes[0].scale.z && toes[1].scale.z > toes[2].scale.z);
      const shank = new Box3().setFromObject(foot.getObjectByName('shank'));
      const body = new Box3().setFromObject(model.root.getObjectByName('body'));
      assert.ok(shank.intersectsBox(body));
    }
  } finally { disposeMascot(model.root); }
});

test('GPU resources shared by parts are disposed once', () => {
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
