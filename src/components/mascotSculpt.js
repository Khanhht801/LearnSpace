import { BufferGeometry, Float32BufferAttribute } from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export function subdivideSurface(geometry) {
  const dense = new TessellateModifier(0.09, 6).modify(geometry);
  dense.deleteAttribute('normal');
  dense.deleteAttribute('uv');
  const welded = mergeVertices(dense, 1e-5);
  dense.dispose();
  return welded;
}

// Keep the traced reference outline while giving both sides a rounded skin.
// Sampling a solid field also closes the edge at every viewing angle.
export function silhouetteGeometry(shape, depth, material, resolution = 64) {
  const outline = shape.getPoints(20);
  const xs = outline.map((point) => point.x);
  const ys = outline.map((point) => point.y);
  const min = [Math.min(...xs) - 0.12, Math.min(...ys) - 0.12, -depth - 0.12];
  const max = [Math.max(...xs) + 0.12, Math.max(...ys) + 0.12, depth + 0.12];
  const span = min.map((value, axis) => max[axis] - value);
  const distance = new Float32Array(resolution * resolution);
  for (let y = 0; y < resolution; y++) {
    const py = min[1] + y / resolution * span[1];
    for (let x = 0; x < resolution; x++) {
      const px = min[0] + x / resolution * span[0];
      let inside = false;
      let nearest = Infinity;
      for (let index = 0; index < outline.length; index++) {
        const a = outline[index];
        const b = outline[(index + 1) % outline.length];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / Math.max(dx * dx + dy * dy, 1e-12)));
        nearest = Math.min(nearest, Math.hypot(px - a.x - dx * t, py - a.y - dy * t));
        if ((a.y > py) !== (b.y > py) && px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) inside = !inside;
      }
      distance[y * resolution + x] = nearest * (inside ? 1 : -1);
    }
  }
  const surface = new MarchingCubes(resolution, material, false, false, 32000);
  surface.isolation = 0;
  for (let z = 0; z < resolution; z++) {
    const pz = min[2] + z / resolution * span[2];
    for (let index = 0; index < distance.length; index++) {
      surface.field[z * distance.length + index] = depth * depth * (1 - Math.exp(-distance[index] / 0.12)) - pz * pz;
    }
  }
  surface.update();
  return extractSurface(surface, [min, max]);
}

// Blend the palm and feathers into a single skin, preserving the three tips.
// The field is sampled once when the model opens, never during animation.
export function featherGeometry(parts, material, bounds, resolution = 48) {
  const surface = new MarchingCubes(resolution, material, false, false, 24000);
  surface.isolation = 0;
  const [min, max] = bounds;
  const span = min.map((value, axis) => max[axis] - value);
  const prepared = parts.map(({ centre, radii, angle = 0 }) => ({ centre, radii, cos: Math.cos(angle), sin: Math.sin(angle), radius: Math.min(...radii) }));
  let index = 0;
  for (let z = 0; z < resolution; z++) {
    const pz = min[2] + z / resolution * span[2];
    for (let y = 0; y < resolution; y++) {
      const py = min[1] + y / resolution * span[1];
      for (let x = 0; x < resolution; x++) {
        const px = min[0] + x / resolution * span[0];
        let distance = 100;
        for (const part of prepared) {
          const dx = px - part.centre[0];
          const dy = py - part.centre[1];
          const rx = (dx * part.cos + dy * part.sin) / part.radii[0];
          const ry = (-dx * part.sin + dy * part.cos) / part.radii[1];
          const rz = (pz - part.centre[2]) / part.radii[2];
          const next = (Math.hypot(rx, ry, rz) - 1) * part.radius;
          const blend = Math.max(0, 0.085 - Math.abs(distance - next)) / 0.085;
          distance = Math.min(distance, next) - blend * blend * 0.085 * 0.25;
        }
        surface.field[index++] = -distance;
      }
    }
  }
  surface.update();
  return extractSurface(surface, bounds);
}

function extractSurface(surface, [min, max]) {
  const span = min.map((value, axis) => max[axis] - value);
  const source = surface.geometry;
  const indices = source.index.array.slice(0, source.drawRange.count);
  let vertices = 0;
  for (const vertex of indices) vertices = Math.max(vertices, vertex + 1);
  const geometry = new BufferGeometry();
  geometry.setIndex([...indices]);
  geometry.setAttribute('position', new Float32BufferAttribute(source.attributes.position.array.slice(0, vertices * 3), 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(source.attributes.normal.array.slice(0, vertices * 3), 3));
  geometry.scale(span[0] / 2, span[1] / 2, span[2] / 2);
  geometry.translate((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
  source.dispose();
  return geometry;
}
