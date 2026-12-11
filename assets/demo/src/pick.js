import { BufferAttribute, BufferGeometry, Mesh, Triangle, Vector3 } from './vendor/three.module.js';

import { floor } from './settings.js';

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createPickMesh(body, uniforms) {
  const source = body.geometry;
  const rest = source.getAttribute('position');
  const positions = new BufferAttribute(new Float32Array(rest.array), 3);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', positions);
  geometry.setIndex(source.index);
  const mesh = new Mesh(geometry, body.material);
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), weights = new Vector3();
  const na = new Vector3(), nb = new Vector3(), nc = new Vector3();
  const normals = source.getAttribute('normal');
  const restScale = new Vector3(1, 1, 1);
  let state;

  function refresh(useRest) {
    const { x, y, z } = useRest ? restScale : uniforms.bodyScale.value;
    const key = y;
    if (key === state) return;
    state = key;
    for (let i = 0; i < rest.count; i++) {
      const height = rest.getY(i);
      const spread = smooth(floor, .56, height);
      positions.setXYZ(i, rest.getX(i) * (1 + (x - 1) * spread),
        floor + (height - floor) * y, rest.getZ(i) * (1 + (z - 1) * spread));
    }
    geometry.computeBoundingSphere();
  }

  return function pick(ray, useRest = false) {
    refresh(useRest);
    const hit = ray.intersectObject(mesh, false)[0];
    if (!hit) return undefined;
    const face = hit.face;
    a.fromBufferAttribute(positions, face.a);
    b.fromBufferAttribute(positions, face.b);
    c.fromBufferAttribute(positions, face.c);
    Triangle.getBarycoord(hit.point, a, b, c, weights);
    a.fromBufferAttribute(rest, face.a);
    b.fromBufferAttribute(rest, face.b);
    c.fromBufferAttribute(rest, face.c);
    hit.point.copy(a).multiplyScalar(weights.x).addScaledVector(b, weights.y).addScaledVector(c, weights.z);
    na.fromBufferAttribute(normals, face.a);
    nb.fromBufferAttribute(normals, face.b);
    nc.fromBufferAttribute(normals, face.c);
    hit.normal = na.multiplyScalar(weights.x).addScaledVector(nb, weights.y).addScaledVector(nc, weights.z).normalize();
    return hit;
  };
}
