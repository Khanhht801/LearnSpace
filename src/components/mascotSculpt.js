import { BufferGeometry, Float32BufferAttribute } from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
// Keep the traced reference outline while giving both sides a rounded skin.
// Sampling a solid field also closes the edge at every viewing angle.
export function silhouetteGeometry(shape, depth, material, resolution = 64, roundness = 0.12, clipOutlines = []) {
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
      let signed = nearest * (inside ? 1 : -1);
      // Intersect the inferred part with the original image's outer contour.
      // This trims excess silhouette as geometry, keeping a closed side wall.
      if (signed > -0.12 && clipOutlines.length) {
        let clipInside = false;
        let clipNearest = Infinity;
        for (const clip of clipOutlines) {
          let inContour = false;
          for (let index = 0; index < clip.length; index++) {
            const a = clip[index];
            const b = clip[(index + 1) % clip.length];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / Math.max(dx * dx + dy * dy, 1e-12)));
            clipNearest = Math.min(clipNearest, Math.hypot(px - a.x - dx * t, py - a.y - dy * t));
            if ((a.y > py) !== (b.y > py) && px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) inContour = !inContour;
          }
          clipInside ||= inContour;
        }
        signed = Math.min(signed, clipNearest * (clipInside ? 1 : -1));
      }
      distance[y * resolution + x] = signed;
    }
  }
  const surface = new MarchingCubes(resolution, material, false, false, 32000);
  surface.isolation = 0;
  for (let z = 0; z < resolution; z++) {
    const pz = min[2] + z / resolution * span[2];
    for (let index = 0; index < distance.length; index++) {
      surface.field[z * distance.length + index] = depth * depth * (1 - Math.exp(-distance[index] / roundness)) - pz * pz;
    }
  }
  surface.update();
  return extractSurface(surface, [min, max]);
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
