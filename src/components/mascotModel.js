import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { featherGeometry, silhouetteGeometry, subdivideSurface } from './mascotSculpt.js';

// Coordinates are in model space: +Y is up, +Z is the face. Every visible
// character part has thickness and participates in the same depth buffer.
export function createMascotModel() {
  const root = new THREE.Group();
  const character = new THREE.Group();
  root.add(character);
  const materials = {};
  const colors = { yellow: '#ffcf27', head: '#ffe66e', cream: '#fae2c6', red: '#f51d18', scarf: '#ec0f16', orange: '#ffae05', pink: '#fd998c', dark: '#240900', mouth: '#700c07', tongue: '#ff6e73', white: '#fffaf3', bag: '#e62012' };
  for (const [key, color] of Object.entries(colors)) {
    materials[key] = key === 'dark'
      ? new THREE.MeshBasicMaterial({ color, toneMapped: false })
      : new THREE.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0, envMapIntensity: 0.65 });
  }
  // The reference uses deliberately placed eye catchlights; broad studio
  // reflections would obscure its dark iris and white crescent.
  materials.gold = new THREE.MeshStandardMaterial({ color: '#ffc400', roughness: 0.32 });
  const sphere = new THREE.SphereGeometry(1, 64, 40);
  function ellipsoid(parent, name, material, position, scale, rotation = 0) {
    const mesh = new THREE.Mesh(sphere, materials[material]);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.rotation.z = rotation;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function sculpt(parent, name, material, shape, depth, bevel, position) {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelSegments: 6, steps: 1,
      bevelSize: bevel, bevelThickness: bevel, curveSegments: 24,
    });
    geometry.translate(0, 0, -depth / 2);
    const mesh = new THREE.Mesh(geometry, materials[material]);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function tube(parent, name, material, points, radius) {
    const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, radius, 10, false), materials[material]);
    mesh.name = name;
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function skinPatch(parent, name, material, shape, centre, radii, offset = 0.012, width = 1) {
    const mesh = sculpt(parent, name, material, shape, 0.006, 0.004, [0, 0, 0]);
    const source = mesh.geometry;
    mesh.geometry = subdivideSurface(source);
    source.dispose();
    const position = mesh.geometry.attributes.position;
    for (let index = 0; index < position.count; index++) {
      const x = position.getX(index) * width + centre[0];
      const y = position.getY(index) + centre[1];
      const z = radii[2] * Math.sqrt(Math.max(0.015, 1 - (x / radii[0]) ** 2 - (y / radii[1]) ** 2));
      position.setXYZ(index, x, y, z + position.getZ(index) + offset);
    }
    mesh.geometry.computeVertexNormals();
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    return mesh;
  }

  function referenceComb(name, start, curves, depth, z) {
    const shape = new THREE.Shape();
    const x = (value) => (value - 101) * 0.016;
    const y = (value) => (82 - value) * 0.0145;
    shape.moveTo(x(start[0]), y(start[1]));
    for (const c of curves) shape.bezierCurveTo(x(c[0]), y(c[1]), x(c[2]), y(c[3]), x(c[4]), y(c[5]));
    shape.closePath();
    const mesh = new THREE.Mesh(silhouetteGeometry(shape, depth, materials.red), materials.red);
    mesh.name = name;
    mesh.position.z = z;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    comb.add(mesh);
    return mesh;
  }

  function roundedBox(parent, name, material, position, size, radius) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 5, radius), materials[material]);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  const body = ellipsoid(character, 'body', 'yellow', [0, 1.26, 0], [1.02, 0.8, 0.73]);
  body.geometry = new THREE.SphereGeometry(1, 128, 96);
  const bodyColors = [];
  const gold = new THREE.Color(colors.yellow);
  const cream = new THREE.Color(colors.cream);
  const color = new THREE.Color();
  const bodyVertices = body.geometry.attributes.position;
  for (let index = 0; index < bodyVertices.count; index++) {
    const x = bodyVertices.getX(index) * 1.02;
    const y = bodyVertices.getY(index) * 0.8;
    const ellipse = (x / 0.74) ** 2 + ((y + 0.09) / 0.52) ** 2;
    const blend = bodyVertices.getZ(index) > 0 ? 1 - THREE.MathUtils.smoothstep(ellipse, 0.97, 1.03) : 0;
    color.copy(gold).lerp(cream, blend);
    bodyColors.push(color.r, color.g, color.b);
  }
  body.geometry.setAttribute('color', new THREE.Float32BufferAttribute(bodyColors, 3));
  body.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 });
  // A small, three-feather tail makes the rear silhouette read as a chick.
  for (let index = -1; index <= 1; index++) {
    ellipsoid(character, `tail-${index}`, 'yellow', [index * 0.16, 1.05, -0.72], [0.18, 0.32, 0.35], -index * 0.25);
  }

  const head = new THREE.Group();
  head.name = 'head-rig';
  head.position.y = 2.66;
  character.add(head);
  const headRadii = [1.32, 0.95, 0.86];
  const headMesh = ellipsoid(head, 'head', 'head', [0, 0, 0], headRadii);
  headMesh.geometry = sphere.clone();
  const headColors = [];
  const headGold = new THREE.Color('#ffd039');
  const headLight = new THREE.Color('#ffe991');
  const headVertices = headMesh.geometry.attributes.position;
  for (let index = 0; index < headVertices.count; index++) {
    const t = THREE.MathUtils.smoothstep(headVertices.getY(index), -0.75, 0.9);
    color.copy(headGold).lerp(headLight, t);
    headColors.push(color.r, color.g, color.b);
  }
  headMesh.geometry.setAttribute('color', new THREE.Float32BufferAttribute(headColors, 3));
  headMesh.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, envMapIntensity: 0.5 });

  // Asymmetric swept crown: broad left lobe, tall central teardrop and a
  // smaller rear lobe. Each outline follows the swept lobes in mascot.png.
  const comb = new THREE.Group();
  comb.name = 'comb';
  comb.position.set(0.13, 0.68, 0.48);
  comb.scale.x = 0.87;
  head.add(comb);
  referenceComb('comb-small-lobe', [96, 76], [[102, 52, 102, 22, 114, 18], [127, 14, 136, 32, 127, 54], [121, 68, 109, 77, 101, 81]], 0.2, -0.09);
  referenceComb('comb-swept-lobe', [97, 78], [[68, 82, 18, 82, 10, 60], [3, 41, 26, 27, 56, 35], [76, 40, 90, 58, 100, 79]], 0.27, 0);
  referenceComb('comb-crown-lobe', [101, 82], [[84, 65, 38, 42, 42, 18], [46, -3, 86, -2, 106, 28], [116, 44, 113, 67, 101, 82]], 0.29, 0.13);

  for (const [index, x, y, angle, length] of [[0, 1.0, 3.91, -0.4, 0.36], [1, 1.28, 3.63, -0.78, 0.35], [2, 1.38, 3.33, -1.13, 0.33]]) {
    const ray = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, length, 6, 12), materials.gold);
    ray.name = `greeting-ray-${index}`;
    ray.position.set(x, y, -0.04);
    ray.rotation.z = angle;
    character.add(ray);
  }
  tube(character, 'wave-arc-outer', 'gold', [[-2.05, 3.01, 0], [-1.99, 3.22, 0], [-1.79, 3.34, 0]], 0.032);
  tube(character, 'wave-arc-inner', 'gold', [[-1.94, 2.98, 0], [-1.89, 3.13, 0], [-1.72, 3.23, 0]], 0.028);

  const eyes = [];
  const pupils = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    head.add(eye);
    const eyeX = side * 0.51;
    const eyeY = 0.03;
    const eyeWidth = side > 0 ? 0.85 : 1;
    const outline = new THREE.Shape();
    outline.moveTo(-0.25, -0.13);
    outline.bezierCurveTo(-0.32, 0.08, -0.22, 0.37, 0, 0.38);
    outline.bezierCurveTo(0.23, 0.39, 0.3, 0.08, 0.24, -0.13);
    outline.quadraticCurveTo(0, -0.025, -0.25, -0.13);
    skinPatch(eye, `eye-rim-${side}`, 'dark', outline, [eyeX, eyeY], headRadii, 0.012, eyeWidth);
    const crescent = new THREE.Shape();
    crescent.moveTo(-0.215, -0.105);
    crescent.bezierCurveTo(-0.27, 0.14, -0.13, 0.355, 0.08, 0.33);
    crescent.bezierCurveTo(-0.1, 0.27, -0.15, 0.05, -0.11, -0.07);
    crescent.quadraticCurveTo(-0.17, -0.08, -0.215, -0.105);
    skinPatch(eye, `eye-white-${side}`, 'white', crescent, [eyeX, eyeY], headRadii, 0.024, eyeWidth);
    const pupil = new THREE.Group();
    eye.add(pupil);
    for (const [index, x, y, radius] of [[0, 0.07, 0.24, 0.061], [1, -0.055, 0.27, 0.028], [2, 0.145, 0.145, 0.022]]) {
      const px = eyeX + x * eyeWidth;
      const py = eyeY + y;
      const pz = headRadii[2] * Math.sqrt(1 - (px / headRadii[0]) ** 2 - (py / headRadii[1]) ** 2);
      ellipsoid(pupil, `eye-highlight-${side}-${index}`, 'white', [px, py, pz + 0.035], [radius, radius, 0.016]);
    }
    // Blink around each eye's centre, without moving its painted placement.
    eye.position.set(eyeX, eyeY, 0);
    for (const child of [...eye.children.filter((child) => child !== pupil), ...pupil.children]) {
      child.position.x -= eyeX;
      child.position.y -= eyeY;
    }
    eyes.push(eye);
    pupils.push(pupil);
    ellipsoid(head, `cheek-${side}`, 'pink', [side * 0.88, -0.18, 0.59], [side > 0 ? 0.165 : 0.205, 0.145, 0.025]);
    const browPoints = [[side * 0.3, 0.57], [side * 0.49, 0.62], [side * 0.68, 0.55]].map(([x, y]) => [x, y, headRadii[2] * Math.sqrt(1 - (x / headRadii[0]) ** 2 - (y / headRadii[1]) ** 2) + 0.018]);
    tube(head, `brow-${side}`, 'dark', browPoints, 0.018);
  }
  const mouthShape = new THREE.Shape();
  mouthShape.moveTo(-0.28, 0.03);
  mouthShape.quadraticCurveTo(0, 0.13, 0.28, 0.03);
  mouthShape.bezierCurveTo(0.27, -0.23, 0.2, -0.51, 0, -0.52);
  mouthShape.bezierCurveTo(-0.2, -0.51, -0.27, -0.23, -0.28, 0.03);
  sculpt(head, 'beak-lower-rim', 'orange', mouthShape, 0.15, 0.05, [0, -0.04, 0.9]);
  const mouth = sculpt(head, 'mouth', 'mouth', mouthShape, 0.025, 0.025, [0, -0.055, 1.025]);
  mouth.scale.set(0.84, 0.85, 1);
  ellipsoid(head, 'tongue', 'tongue', [-0.035, -0.34, 1.065], [0.155, 0.17, 0.045], 0.35);
  const upperBeak = ellipsoid(head, 'upper-beak', 'orange', [0, -0.04, 1], [0.335, 0.16, 0.265]);
  upperBeak.geometry = sphere.clone();
  const beakVertices = upperBeak.geometry.attributes.position;
  for (let index = 0; index < beakVertices.count; index++) {
    const x = beakVertices.getX(index);
    beakVertices.setY(index, beakVertices.getY(index) + 0.95 * (1 - x * x));
  }
  upperBeak.geometry.computeVertexNormals();
  for (const side of [-1, 1]) {
    ellipsoid(head, `nostril-${side}`, 'dark', [side * 0.075, 0.22, 1.12], [0.017, 0.012, 0.008]);
  }

  // Short, outward shanks enter the body; three individually rounded toes
  // overlap the palm and project forward, rather than facing the camera.
  for (const side of [-1, 1]) {
    const foot = new THREE.Group();
    foot.name = `foot-${side}`;
    foot.position.set(side * 0.77, 0, 0.06);
    foot.scale.x = 1.08;
    foot.rotation.y = side * 0.14;
    character.add(foot);
    ellipsoid(foot, 'shank', 'orange', [-side * 0.16, 0.49, -0.035], [0.25, 0.38, 0.22], side * 0.49);
    ellipsoid(foot, 'palm', 'orange', [0, 0.15, 0.11], [0.32, 0.15, 0.29]);
    for (let toe = -1; toe <= 1; toe++) {
      const mesh = ellipsoid(foot, `toe-${toe}`, 'orange', [toe * 0.205, 0.12, 0.31 - Math.abs(toe) * 0.055], [0.135, 0.12, toe === 0 ? 0.3 : 0.25]);
      mesh.rotation.y = toe * 0.18;
    }
  }

  const leftWing = new THREE.Group();
  leftWing.position.set(-0.85, 1.92, 0.25);
  leftWing.scale.set(0.94, 1.1, 1);
  character.add(leftWing);
  const waving = new THREE.Mesh(featherGeometry([
    { centre: [-0.2, 0.23, 0], radii: [0.31, 0.57, 0.22], angle: 0.6 },
    { centre: [-0.48, 0.74, 0], radii: [0.185, 0.5, 0.195], angle: 0.57 },
    { centre: [-0.63, 0.51, 0], radii: [0.18, 0.45, 0.19], angle: 0.8 },
    { centre: [-0.61, 0.27, 0], radii: [0.18, 0.37, 0.18], angle: 1 },
  ], materials.head, [[-1.2, -0.55, -0.55], [0.5, 1.5, 0.55]]), materials.head);
  waving.name = 'waving-wing';
  waving.castShadow = true;
  waving.receiveShadow = true;
  leftWing.add(waving);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.86, 1.55, 0.14);
  character.add(rightWing);
  const extended = new THREE.Mesh(featherGeometry([
    { centre: [0.33, 0.14, 0], radii: [0.53, 0.27, 0.22], angle: 0.38 },
    { centre: [0.68, 0.42, 0], radii: [0.39, 0.17, 0.185], angle: 0.42 },
    { centre: [0.81, 0.22, 0], radii: [0.39, 0.17, 0.185], angle: 0.12 },
    { centre: [0.7, 0.02, 0], radii: [0.37, 0.16, 0.18], angle: 0.04 },
  ], materials.head, [[-0.4, -0.55, -0.55], [1.5, 0.95, 0.55]]), materials.head);
  extended.name = 'extended-wing';
  extended.castShadow = true;
  extended.receiveShadow = true;
  rightWing.add(extended);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.095, 12, 64), materials.scarf);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.99;
  collar.scale.set(1.35, 0.97, 1);
  character.add(collar);
  let shape = new THREE.Shape();
  shape.moveTo(-0.94, 0.12);
  shape.quadraticCurveTo(0, -0.08, 0.94, 0.12);
  shape.quadraticCurveTo(0.77, -0.21, 0.09, -0.7);
  shape.quadraticCurveTo(0, -0.78, -0.09, -0.7);
  shape.quadraticCurveTo(-0.77, -0.21, -0.94, 0.12);
  const bib = sculpt(character, 'bandana', 'scarf', shape, 0.075, 0.06, [0, 1.96, 0.76]);
  const bibSource = bib.geometry;
  bib.geometry = subdivideSurface(bibSource);
  bibSource.dispose();
  const clothVertices = bib.geometry.attributes.position;
  for (let index = 0; index < clothVertices.count; index++) {
    const x = clothVertices.getX(index);
    const y = clothVertices.getY(index);
    const curve = -0.43 * (x / 0.94) ** 2 + 0.025 * Math.cos(x * 5) * Math.sin((y + 0.8) * 4);
    clothVertices.setZ(index, clothVertices.getZ(index) + curve);
  }
  bib.geometry.computeVertexNormals();
  bib.rotation.x = -0.06;
  shape = new THREE.Shape();
  shape.moveTo(-0.1, 0.08);
  shape.lineTo(-0.01, 0.08);
  shape.lineTo(-0.01, -0.16);
  shape.lineTo(0.14, -0.16);
  shape.lineTo(0.14, -0.25);
  shape.lineTo(-0.1, -0.25);
  shape.closePath();
  const badge = sculpt(bib, 'letter-L', 'white', shape, 0.015, 0.015, [0, -0.16, 0.145]);
  badge.scale.setScalar(1.3);
  ellipsoid(character, 'scarf-knot', 'scarf', [0, 1.8, -0.69], [0.16, 0.13, 0.13]);
  for (const side of [-1, 1]) {
    ellipsoid(character, `scarf-tail-${side}`, 'scarf', [side * 0.13, 1.6, -0.72], [0.09, 0.24, 0.055], -side * 0.5);
  }

  const bag = new THREE.Group();
  bag.name = 'backpack';
  bag.position.set(-1.12, 1.2, -0.27);
  bag.scale.set(1.12, 1.08, 1.12);
  bag.rotation.y = -0.5;
  bag.rotation.z = -0.08;
  character.add(bag);
  roundedBox(bag, 'backpack-body', 'bag', [0, 0, 0], [0.79, 1.06, 0.54], 0.16);
  roundedBox(bag, 'backpack-pocket', 'red', [0, -0.13, 0.27], [0.66, 0.64, 0.15], 0.11);
  roundedBox(bag, 'backpack-flap', 'bag', [0, 0.2, 0.32], [0.7, 0.38, 0.14], 0.1);
  shape = new THREE.Shape();
  shape.moveTo(-0.065, -0.08);
  shape.lineTo(0.065, -0.08);
  shape.lineTo(0.065, 0.08);
  shape.lineTo(-0.065, 0.08);
  shape.closePath();
  sculpt(bag, 'backpack-buckle', 'white', shape, 0.04, 0.025, [0, 0.08, 0.425]);
  tube(bag, 'backpack-handle', 'bag', [[-0.18, 0.4, 0], [-0.16, 0.62, 0], [0.16, 0.62, 0], [0.18, 0.4, 0]], 0.045);
  shape = new THREE.Shape();
  shape.moveTo(-0.82, 2.18);
  shape.bezierCurveTo(-0.4, 1.94, -0.41, 1.16, -1.06, 0.94);
  shape.quadraticCurveTo(-1.19, 0.86, -1.14, 1.14);
  shape.bezierCurveTo(-0.77, 1.3, -0.64, 1.77, -0.98, 2.08);
  shape.closePath();
  const strap = sculpt(character, 'shoulder-strap', 'bag', shape, 0.065, 0.055, [0, 0, 0.68]);
  strap.geometry.translate(0.85, 0, 0);
  strap.geometry.scale(1.22, 1, 1);
  strap.geometry.translate(-0.85, 0, 0);
  tube(character, 'back-strap', 'bag', [[-0.82, 2.08, 0.66], [-0.88, 2.18, 0], [-0.9, 1.65, -0.53]], 0.07);

  return { root, character, head, eyes, pupils, leftWing, rightWing };
}

export function disposeMascot(object) {
  const geometries = new Set();
  const materials = new Set();
  object.traverse((part) => {
    if (part.geometry) geometries.add(part.geometry);
    if (part.material) {
      for (const material of Array.isArray(part.material) ? part.material : [part.material]) materials.add(material);
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
}
