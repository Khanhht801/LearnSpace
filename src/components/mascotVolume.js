import { SphereGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// The same continuous surface drives the solid and every attached face detail.
// No projected alpha contour is allowed to cut through a rounded head or torso.
export function volumeSurface(profile, x, y) {
  const nx = (x - profile.cx) / profile.rx;
  const ny = (y - profile.cy + profile.skew * nx) / profile.ry;
  const radius = Math.pow(Math.abs(nx) ** profile.power + Math.abs(ny) ** profile.power, 1 / profile.power);
  let height = profile.rz * Math.sqrt(Math.max(0, 1 - radius * radius));
  if (profile.dimple) {
    const d = profile.dimple;
    const bowl = Math.max(0, 1 - ((x - d.x) / d.rx) ** 2 - ((y - d.y) / d.ry) ** 2);
    height -= d.depth * bowl * bowl;
  }
  return { inside: radius < 1, distance: Math.abs(1 - radius) * Math.min(profile.rx, profile.ry), height };
}

export function volumeGeometry(profile) {
  const sphere = new SphereGeometry(1, 96, 64);
  const positions = sphere.attributes.position;
  for (let index = 0; index < positions.count; index++) {
    const sx = positions.getX(index);
    const sy = positions.getY(index);
    const sz = positions.getZ(index);
    const radius = Math.hypot(sx, sy);
    const angle = Math.atan2(sy, sx);
    const nx = radius * Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** (2 / profile.power);
    const ny = radius * Math.sign(Math.sin(angle)) * Math.abs(Math.sin(angle)) ** (2 / profile.power);
    const x = profile.cx + profile.rx * nx;
    const y = profile.cy + profile.ry * ny - profile.skew * nx;
    let z = profile.rz * sz;
    if (sz > 0 && profile.dimple) {
      const d = profile.dimple;
      const bowl = Math.max(0, 1 - ((x - d.x) / d.rx) ** 2 - ((y - d.y) / d.ry) ** 2);
      z -= d.depth * bowl * bowl;
    }
    positions.setXYZ(index, x, y, z);
  }
  sphere.deleteAttribute('normal');
  sphere.deleteAttribute('uv');
  const geometry = mergeVertices(sphere, 1e-5);
  sphere.dispose();
  geometry.computeVertexNormals();
  return geometry;
}
