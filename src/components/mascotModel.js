import * as THREE from 'three';

// Coordinates are in model space: +Y is up, +Z is the face. Every visible
// character part has thickness and participates in the same depth buffer.
export function createMascotModel() {
  const root = new THREE.Group();
  const character = new THREE.Group();
  root.add(character);
  const materials = {};
  const colors = { yellow: '#fdca2e', head: '#fce785', cream: '#fae2c6', red: '#f51d18', scarf: '#ec0f16', orange: '#fdba07', pink: '#fd998c', dark: '#301006', mouth: '#700c07', tongue: '#ff6e73', white: '#fffaf3', bag: '#e62012' };
  for (const [key, color] of Object.entries(colors)) {
    materials[key] = new THREE.MeshStandardMaterial({ color, roughness: key === 'dark' ? 0.22 : 0.42, metalness: 0 });
  }
  const sphere = new THREE.SphereGeometry(1, 40, 28);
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

  ellipsoid(character, 'body', 'yellow', [0, 1.18, 0], [0.96, 0.95, 0.73]);
  ellipsoid(character, 'belly', 'cream', [0, 1.02, 0.57], [0.69, 0.57, 0.2]);
  // A small, three-feather tail makes the rear silhouette read as a chick.
  for (let index = -1; index <= 1; index++) {
    ellipsoid(character, `tail-${index}`, 'yellow', [index * 0.16, 1.05, -0.72], [0.18, 0.32, 0.35], -index * 0.25);
  }

  const head = new THREE.Group();
  head.name = 'head-rig';
  head.position.y = 2.37;
  character.add(head);
  ellipsoid(head, 'head', 'head', [0, 0, 0], [1.12, 1, 0.85]);

  // Asymmetric swept crown: broad left lobe, tall central teardrop and a
  // smaller rear lobe. Full ellipsoids keep the side profile soft and closed.
  const comb = new THREE.Group();
  comb.name = 'comb';
  comb.position.set(-0.08, 0.8, 0.03);
  head.add(comb);
  ellipsoid(comb, 'comb-small-lobe', 'red', [0.29, 0.33, -0.08], [0.17, 0.4, 0.19], -0.15);
  ellipsoid(comb, 'comb-swept-lobe', 'red', [-0.55, 0.22, 0], [0.52, 0.29, 0.25], 0.33);
  ellipsoid(comb, 'comb-crown-lobe', 'red', [-0.2, 0.54, 0.08], [0.35, 0.65, 0.27], 0.57);

  const eyes = [];
  const pupils = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 0.44, 0.19, 0.73);
    eye.rotation.y = side * 0.28;
    head.add(eye);
    ellipsoid(eye, `eye-rim-${side}`, 'dark', [0, 0, 0], [0.255, 0.325, 0.1]);
    ellipsoid(eye, `eye-white-${side}`, 'white', [0, -0.015, 0.045], [0.224, 0.282, 0.085]);
    const pupil = new THREE.Group();
    eye.add(pupil);
    ellipsoid(pupil, `eye-pupil-${side}`, 'dark', [0.04, -0.006, 0.106], [0.18, 0.26, 0.064]);
    ellipsoid(pupil, `eye-highlight-${side}`, 'white', [-0.015, 0.12, 0.16], [0.058, 0.063, 0.019]);
    ellipsoid(pupil, `eye-highlight-small-${side}`, 'white', [0.105, 0.025, 0.166], [0.023, 0.025, 0.012]);
    eyes.push(eye);
    pupils.push(pupil);
    ellipsoid(head, `cheek-${side}`, 'pink', [side * 0.77, -0.17, 0.64], [0.19, 0.15, 0.045]);
    tube(head, `brow-${side}`, 'dark', [[side * 0.27, 0.63, 0.63], [side * 0.44, 0.68, 0.64], [side * 0.62, 0.6, 0.59]], 0.022);
  }
  ellipsoid(head, 'beak-lower-rim', 'orange', [0, -0.22, 0.85], [0.285, 0.31, 0.2]);
  ellipsoid(head, 'mouth', 'mouth', [0, -0.19, 1.005], [0.236, 0.25, 0.075]);
  ellipsoid(head, 'tongue', 'tongue', [0, -0.31, 1.07], [0.153, 0.12, 0.028], 0.16);
  ellipsoid(head, 'upper-beak', 'orange', [0, 0.045, 0.99], [0.33, 0.155, 0.28]);
  for (const side of [-1, 1]) {
    ellipsoid(head, `nostril-${side}`, 'dark', [side * 0.075, 0.14, 1.18], [0.017, 0.012, 0.008]);
  }

  // Short, outward shanks enter the body; three individually rounded toes
  // overlap the palm and project forward, rather than facing the camera.
  for (const side of [-1, 1]) {
    const foot = new THREE.Group();
    foot.name = `foot-${side}`;
    foot.position.set(side * 0.59, 0, 0.06);
    foot.rotation.y = side * 0.14;
    character.add(foot);
    ellipsoid(foot, 'shank', 'orange', [-side * 0.08, 0.36, -0.035], [0.18, 0.31, 0.18], side * 0.36);
    ellipsoid(foot, 'palm', 'orange', [0, 0.15, 0.11], [0.3, 0.15, 0.29]);
    for (let toe = -1; toe <= 1; toe++) {
      const mesh = ellipsoid(foot, `toe-${toe}`, 'orange', [toe * 0.19, 0.115, 0.31 - Math.abs(toe) * 0.055], [0.125, 0.115, toe === 0 ? 0.3 : 0.25]);
      mesh.rotation.y = toe * 0.18;
    }
  }

  const leftWing = new THREE.Group();
  leftWing.position.set(-0.78, 1.71, 0.04);
  character.add(leftWing);
  ellipsoid(leftWing, 'waving-wing', 'head', [-0.25, 0.28, 0], [0.29, 0.56, 0.21], 0.57);
  ellipsoid(leftWing, 'waving-feather-1', 'head', [-0.53, 0.84, 0.01], [0.17, 0.48, 0.18], 0.62);
  ellipsoid(leftWing, 'waving-feather-2', 'head', [-0.68, 0.61, 0], [0.17, 0.42, 0.18], 0.85);
  ellipsoid(leftWing, 'waving-feather-3', 'head', [-0.67, 0.35, -0.01], [0.16, 0.34, 0.17], 1.08);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.78, 1.38, 0.02);
  character.add(rightWing);
  ellipsoid(rightWing, 'extended-wing', 'yellow', [0.34, 0.18, 0], [0.49, 0.26, 0.21], 0.35);
  ellipsoid(rightWing, 'extended-feather-1', 'yellow', [0.67, 0.49, 0.01], [0.35, 0.16, 0.18], 0.5);
  ellipsoid(rightWing, 'extended-feather-2', 'yellow', [0.82, 0.28, 0], [0.35, 0.16, 0.18], 0.17);
  ellipsoid(rightWing, 'extended-feather-3', 'yellow', [0.73, 0.07, -0.01], [0.34, 0.15, 0.17], 0.05);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.095, 12, 64), materials.scarf);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.83;
  collar.scale.set(1.12, 0.88, 1);
  character.add(collar);
  let shape = new THREE.Shape();
  shape.moveTo(-0.78, 0.12);
  shape.quadraticCurveTo(0, -0.04, 0.78, 0.12);
  shape.quadraticCurveTo(0.65, -0.19, 0.08, -0.65);
  shape.quadraticCurveTo(0, -0.72, -0.08, -0.65);
  shape.quadraticCurveTo(-0.65, -0.19, -0.78, 0.12);
  const bib = sculpt(character, 'bandana', 'scarf', shape, 0.07, 0.055, [0, 1.77, 0.74]);
  bib.rotation.x = -0.12;
  shape = new THREE.Shape();
  shape.moveTo(-0.1, 0.08);
  shape.lineTo(-0.01, 0.08);
  shape.lineTo(-0.01, -0.16);
  shape.lineTo(0.14, -0.16);
  shape.lineTo(0.14, -0.25);
  shape.lineTo(-0.1, -0.25);
  shape.closePath();
  sculpt(bib, 'letter-L', 'white', shape, 0.015, 0.015, [0, -0.13, 0.105]);
  ellipsoid(character, 'scarf-knot', 'scarf', [0, 1.8, -0.69], [0.16, 0.13, 0.13]);
  for (const side of [-1, 1]) {
    ellipsoid(character, `scarf-tail-${side}`, 'scarf', [side * 0.13, 1.6, -0.72], [0.09, 0.24, 0.055], -side * 0.5);
  }

  const bag = new THREE.Group();
  bag.name = 'backpack';
  bag.position.set(-0.94, 1.02, -0.38);
  bag.rotation.y = -0.65;
  bag.rotation.z = -0.08;
  character.add(bag);
  ellipsoid(bag, 'backpack-body', 'bag', [0, 0, 0], [0.4, 0.53, 0.28]);
  ellipsoid(bag, 'backpack-pocket', 'red', [0, -0.13, 0.23], [0.32, 0.29, 0.13]);
  ellipsoid(bag, 'backpack-flap', 'bag', [0, 0.13, 0.27], [0.34, 0.2, 0.13]);
  shape = new THREE.Shape();
  shape.moveTo(-0.065, -0.08);
  shape.lineTo(0.065, -0.08);
  shape.lineTo(0.065, 0.08);
  shape.lineTo(-0.065, 0.08);
  shape.closePath();
  sculpt(bag, 'backpack-buckle', 'white', shape, 0.04, 0.025, [0, 0.02, 0.405]);
  tube(bag, 'backpack-handle', 'bag', [[-0.18, 0.4, 0], [-0.16, 0.62, 0], [0.16, 0.62, 0], [0.18, 0.4, 0]], 0.045);
  tube(character, 'shoulder-strap', 'bag', [[-0.99, 0.66, 0.1], [-0.67, 0.95, 0.63], [-0.61, 1.65, 0.66], [-0.73, 1.97, 0.16], [-0.84, 1.55, -0.51]], 0.09);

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
