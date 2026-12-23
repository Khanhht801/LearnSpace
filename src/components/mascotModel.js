import * as THREE from 'three';
import { silhouetteGeometry } from './mascotSculpt.js';
import { REFERENCE_PARTS, REFERENCE_OCCLUDERS, REFERENCE_OUTLINES, REFERENCE_SIZE, REFERENCE_SCALE, REFERENCE_ORIGIN } from './mascotReference.js';

const geometryCache = new Map();
const partById = new Map(REFERENCE_PARTS.map((part) => [part.id, part]));
const xy = (x, y) => [(x - REFERENCE_ORIGIN[0]) * REFERENCE_SCALE, (REFERENCE_ORIGIN[1] - y) * REFERENCE_SCALE];
const sourceOutlines = REFERENCE_OUTLINES.map((path) => referenceShape(path).getPoints(1));
const attachments = {
  'backpack-pocket': { parents: ['backpack'], offset: 0.025 },
  'backpack-flap': { parents: ['backpack', 'backpack-pocket'], offset: 0.025 },
  bandana: { parents: ['head', 'body'], offset: 0.025 },
  'shoulder-strap': { parents: ['body', 'head', 'waving-wing', 'bandana', 'backpack', 'backpack-pocket'], offset: 0.03 },
  mouth: { parents: ['head'], offset: 0.035 },
  tongue: { parents: ['head'], offset: 0.07 },
  'beak-lower-rim': { parents: ['head'], offset: 0.11 },
  'upper-beak': { parents: ['head'], offset: 0.14 },
  'eye-left': { parents: ['head'], offset: 0.012, thickness: 0.5 },
  'eye-right': { parents: ['head'], offset: 0.012, thickness: 0.5 },
};
for (const side of ['left', 'right']) {
  for (let toe = 1; toe <= 3; toe++) attachments[`toe-${side}-${toe}`] = { parents: [`foot-${side}`], offset: 0.02 };
}
const outlineCache = new Map();

function surfaceAt(id, x, y) {
  const part = partById.get(id);
  if (!outlineCache.has(id)) outlineCache.set(id, referenceShape(part.path).getPoints(20));
  const outline = outlineCache.get(id);
  let distance = Infinity;
  let inside = false;
  for (let index = 0; index < outline.length; index++) {
    const a = outline[index];
    const b = outline[(index + 1) % outline.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = THREE.MathUtils.clamp(((x - a.x) * dx + (y - a.y) * dy) / Math.max(dx * dx + dy * dy, 1e-12), 0, 1);
    distance = Math.min(distance, Math.hypot(x - a.x - dx * t, y - a.y - dy * t));
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  let base = part.z;
  const attachment = attachments[id];
  if (attachment) base = attachmentBase(attachment, x, y);
  const height = inside ? part.depth * Math.sqrt(1 - Math.exp(-distance / (part.roundness || 0.12))) : 0;
  return { inside, distance, z: base + height * (attachment?.thickness || 1) };
}

function attachmentBase(attachment, x, y) {
  const parents = attachment.parents.map((id) => surfaceAt(id, x, y));
  const visible = parents.filter((parent) => parent.inside);
  const surface = visible.length ? Math.max(...visible.map((parent) => parent.z)) : parents.reduce((nearest, parent) => parent.distance < nearest.distance ? parent : nearest).z;
  return surface + attachment.offset;
}

function referenceShape(path) {
  const tokens = path.match(/[MLCQZ]|-?\d+(?:\.\d+)?/g);
  const shape = new THREE.Shape();
  let index = 0;
  const point = () => xy(Number(tokens[index++]), Number(tokens[index++]));
  while (index < tokens.length) {
    const command = tokens[index++];
    if (command === 'M') shape.moveTo(...point());
    else if (command === 'L') shape.lineTo(...point());
    else if (command === 'C') shape.bezierCurveTo(...point(), ...point(), ...point());
    else if (command === 'Q') shape.quadraticCurveTo(...point(), ...point());
    else if (command === 'Z') shape.closePath();
    else throw new Error(`Unsupported reference path command: ${command}`);
  }
  return shape;
}

function geometryFor(part) {
  if (!geometryCache.has(part.id)) {
    const resolution = part.depth < 0.1 ? 40 : 48;
    const geometry = silhouetteGeometry(referenceShape(part.path), part.depth, undefined, resolution, part.roundness || 0.12, sourceOutlines);
    const positions = geometry.attributes.position;
    const uv = [];
    const front = [];
    for (let index = 0; index < positions.count; index++) {
      const x = positions.getX(index) / REFERENCE_SCALE + REFERENCE_ORIGIN[0];
      const y = REFERENCE_ORIGIN[1] - positions.getY(index) / REFERENCE_SCALE;
      uv.push(x / REFERENCE_SIZE, 1 - y / REFERENCE_SIZE);
      front.push(THREE.MathUtils.smoothstep(geometry.attributes.normal.getZ(index), -0.06, 0.1));
    }
    geometry.setAttribute('portraitUv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setAttribute('portraitFront', new THREE.Float32BufferAttribute(front, 1));
    const attachment = attachments[part.id];
    if (attachment) {
      const heights = new Map();
      for (let index = 0; index < positions.count; index++) {
        const x = positions.getX(index);
        const y = positions.getY(index);
        const key = `${x.toFixed(6)},${y.toFixed(6)}`;
        if (!heights.has(key)) heights.set(key, attachmentBase(attachment, x, y));
        positions.setZ(index, heights.get(key) + positions.getZ(index) * (attachment.thickness || 1));
      }
      geometry.computeVertexNormals();
    }
    // Only CPU geometry lives in this cache. Each mounted scene gets its own
    // clone, so closing the modal can release every uploaded GPU buffer.
    geometryCache.set(part.id, geometry);
  }
  return geometryCache.get(part.id).clone();
}

function occlusionMask(part) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.scale(512 / REFERENCE_SIZE, 512 / REFERENCE_SIZE);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, REFERENCE_SIZE, REFERENCE_SIZE);
  ctx.fillStyle = '#fff';
  ctx.fill(new Path2D(part.path));
  ctx.fillStyle = '#000';
  for (const id of REFERENCE_OCCLUDERS[part.id] || []) ctx.fill(new Path2D(partById.get(id).path));
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

function portraitMaterial(part, portrait) {
  const mask = portrait ? occlusionMask(part) : null;
  const material = new THREE.MeshStandardMaterial({ color: part.color, roughness: 0.4, metalness: 0 });
  const uniforms = {
    portrait: { value: portrait },
    portraitMask: { value: mask },
    portraitReady: { value: 0 },
  };
  material.userData.portraitUniforms = uniforms;
  material.userData.sourceMask = mask;
  material.customProgramCacheKey = () => 'learnspace-reference-paint-v1';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `attribute vec2 portraitUv; attribute float portraitFront;
      varying vec2 vPortraitUv; varying float vPortraitFront;\n${shader.vertexShader}`;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vPortraitUv = portraitUv; vPortraitFront = portraitFront;`);
    shader.fragmentShader = `uniform sampler2D portrait; uniform sampler2D portraitMask; uniform float portraitReady;
      varying vec2 vPortraitUv; varying float vPortraitFront;\n${shader.fragmentShader}`;
    shader.fragmentShader = shader.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
      vec4 artwork = texture2D(portrait, vPortraitUv);
      float visiblePaint = texture2D(portraitMask, vPortraitUv).r;
      float paint = vPortraitFront * visiblePaint * smoothstep(0.05, 0.8, artwork.a) * portraitReady;
      gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(artwork.rgb, 1.0)).rgb, paint);`);
  };
  return material;
}

export function createMascotModel({ portrait = null } = {}) {
  const root = new THREE.Group();
  const character = new THREE.Group();
  root.add(character);
  const head = new THREE.Group();
  const leftWing = new THREE.Group();
  const rightWing = new THREE.Group();
  const leftFoot = new THREE.Group();
  const rightFoot = new THREE.Group();
  const leftEye = new THREE.Group();
  const rightEye = new THREE.Group();
  const leftPupil = new THREE.Group();
  const rightPupil = new THREE.Group();
  const pivots = {
    body: [0, 0], head: xy(650, 490), 'left-wing': xy(413, 730), 'right-wing': xy(895, 760),
    'foot-left': xy(385, 1110), 'foot-right': xy(845, 1110), 'eye-left': xy(529, 437), 'eye-right': xy(823, 411),
  };
  const rigs = { body: character, head, 'left-wing': leftWing, 'right-wing': rightWing, 'foot-left': leftFoot, 'foot-right': rightFoot };
  for (const [id, rig] of Object.entries(rigs)) {
    if (rig === character) continue;
    rig.name = `${id}-rig`;
    rig.position.set(...pivots[id], 0);
    character.add(rig);
  }
  for (const [id, eye, pupil] of [['eye-left', leftEye, leftPupil], ['eye-right', rightEye, rightPupil]]) {
    eye.position.set(pivots[id][0] - pivots.head[0], pivots[id][1] - pivots.head[1], 0);
    eye.name = `${id}-rig`;
    head.add(eye);
    eye.add(pupil);
    rigs[id] = pupil;
  }
  const materials = [];
  for (const part of REFERENCE_PARTS) {
    const geometry = geometryFor(part);
    const pivot = pivots[part.rig];
    geometry.translate(-pivot[0], -pivot[1], 0);
    const material = portraitMaterial(part, portrait);
    materials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = part.id;
    mesh.position.z = attachments[part.id] ? 0 : part.z;
    mesh.castShadow = ['head', 'body', 'backpack'].includes(part.id);
    mesh.receiveShadow = true;
    mesh.userData.referencePart = part.id;
    rigs[part.rig].add(mesh);
  }
  // Inferred rear details use ordinary lit materials. No source artwork is
  // copied onto the back, and no image plane or billboard is used.
  const tailMaterial = new THREE.MeshStandardMaterial({ color: '#fdca2e', roughness: 0.42 });
  const scarfMaterial = new THREE.MeshStandardMaterial({ color: '#ec0f16', roughness: 0.42 });
  const sphere = new THREE.SphereGeometry(1, 32, 24);
  for (let index = -1; index <= 1; index++) {
    const tail = new THREE.Mesh(sphere, tailMaterial);
    tail.position.set(index * 0.13, 1.05, -0.66);
    tail.scale.set(0.16, 0.25, 0.26);
    tail.rotation.z = index * -0.25;
    tail.castShadow = true;
    character.add(tail);
  }
  const knot = new THREE.Mesh(sphere, scarfMaterial);
  knot.name = 'scarf-knot';
  knot.position.set(0, 1.93, -0.61);
  knot.scale.set(0.16, 0.12, 0.12);
  character.add(knot);
  for (const side of [-1, 1]) {
    const end = new THREE.Mesh(sphere, scarfMaterial);
    end.position.set(side * 0.12, 1.73, -0.64);
    end.scale.set(0.08, 0.24, 0.05);
    end.rotation.z = side * -0.45;
    character.add(end);
  }
  return {
    root, character, head, leftWing, rightWing, leftFoot, rightFoot,
    eyes: [leftEye, rightEye], pupils: [leftPupil, rightPupil],
    enablePortrait() { materials.forEach((material) => { material.userData.portraitUniforms.portraitReady.value = 1; }); },
  };
}

export function disposeMascot(object) {
  const geometries = new Set();
  const materials = new Set();
  const masks = new Set();
  object.traverse((part) => {
    if (part.geometry) geometries.add(part.geometry);
    if (part.material) {
      for (const material of Array.isArray(part.material) ? part.material : [part.material]) {
        materials.add(material);
        if (material.userData.sourceMask) masks.add(material.userData.sourceMask);
      }
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  masks.forEach((texture) => texture.dispose());
}
