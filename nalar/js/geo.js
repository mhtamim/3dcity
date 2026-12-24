// Perakit geometri: banyak bentuk kecil digabung per bahan supaya sekali gambar.
import * as THREE from '../vendor/three.js';
const col = new THREE.Color();
export class Geo {
  constructor() { this.m = new Map(); }
  buf(key, x, z) {
    const chunk = Math.abs(x) > 300 || Math.abs(z) > 300 ? 4 : (x < 0 ? 0 : 1) + (z < 0 ? 0 : 2), k = key + '|' + chunk;
    let b = this.m.get(k); if (!b) this.m.set(k, b = { key, p: [], n: [], u: [], c: [], i: [] }); return b;
  }
  quad(b, v, n, uv, c) { const o = b.p.length / 3; for (let k = 0; k < 4; k++) { b.p.push(v[k][0], v[k][1], v[k][2]); b.n.push(n[0], n[1], n[2]); b.u.push(uv[k][0], uv[k][1]); b.c.push(c.r, c.g, c.b); } b.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  // Kotak dengan alas di y. face: bahan sisi; top: bahan atas. uv: [u,v] per meter, atau {bays,floors,ou,ov}
  box(key, o) {
    const { x, y = 0, z, w, h, d, r = 0, c = 0xffffff, topKey = 'plain', topC = c, sides = true, top = true, bottom = false, uv = 0.25 } = o;
    const cs = Math.cos(r), sn = Math.sin(r), T = (a, b2, e) => [x + a * cs + e * sn, y + b2, z - a * sn + e * cs], nT = (a, e) => [a * cs + e * sn, 0, -a * sn + e * cs];
    const X = w / 2, Z = d / 2, b = this.buf(key, x, z); col.set(c);
    if (sides) for (const [p, q, nn, len] of [[[-X, Z], [X, Z], [0, 1], w], [[X, Z], [X, -Z], [1, 0], d], [[X, -Z], [-X, -Z], [0, -1], w], [[-X, -Z], [-X, Z], [-1, 0], d]]) {
      let u0 = 0, v0 = 0, u1, v1;
      if (uv.floors) { const bays = Math.max(1, Math.round(len / uv.bay)); u0 = uv.ou / 8; v0 = uv.ov / 8; u1 = u0 + bays / 8; v1 = v0 + uv.floors / 8; } else { u1 = len * uv; v1 = h * uv; }
      this.quad(b, [T(p[0], 0, p[1]), T(q[0], 0, q[1]), T(q[0], h, q[1]), T(p[0], h, p[1])], nT(nn[0], nn[1]), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col);
    }
    if (top) { col.set(topC); const k = topKey === 'plain' ? .25 : .2; this.quad(this.buf(topKey, x, z), [T(-X, h, Z), T(X, h, Z), T(X, h, -Z), T(-X, h, -Z)], [0, 1, 0], [[x * k, z * k], [(x + w) * k, z * k], [(x + w) * k, (z + d) * k], [x * k, (z + d) * k]], col); }
    if (bottom) this.quad(this.buf('plain', x, z), [T(-X, 0, -Z), T(X, 0, -Z), T(X, 0, Z), T(-X, 0, Z)], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], col.set(c));
  }
  flat(key, x0, z0, x1, z1, y, uv, c = 0xffffff) { col.set(c); this.quad(this.buf(key, (x0 + x1) / 2, (z0 + z1) / 2), [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], [0, 1, 0], uv, col); }
  // Atap limas / pelana
  roof(key, o) {
    const { x, y, z, w, d, h, r = 0, c, over = .5, ridge = null } = o; const X = w / 2 + over, Z = d / 2 + over, cs = Math.cos(r), sn = Math.sin(r); const long = w >= d, rl = ridge ?? Math.max(0, (long ? X - Z : Z - X));
    const T = (a, b2, e) => [x + a * cs + e * sn, y + b2, z - a * sn + e * cs]; const A = T(long ? -rl : 0, h, long ? 0 : -rl), B = T(long ? rl : 0, h, long ? 0 : rl);
    const p = [T(-X, 0, Z), T(X, 0, Z), T(X, 0, -Z), T(-X, 0, -Z)], b = this.buf(key, x, z); col.set(c);
    const tri = vs => { const v = vs.map(q => new THREE.Vector3(...q)), n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); const s = b.p.length / 3; const len = v[0].distanceTo(v[1]); vs.forEach((q, k) => { b.p.push(...q); b.n.push(n.x, n.y, n.z); b.u.push(k === 0 ? 0 : k === 1 ? len * .5 : k === 2 && vs.length === 4 ? len * .75 : len * .25, k < 2 ? 0 : h * .6); b.c.push(col.r, col.g, col.b); }); b.i.push(s, s + 1, s + 2); if (vs.length === 4) b.i.push(s, s + 2, s + 3); };
    if (long) { tri([p[0], p[1], B, A]); tri([p[1], p[2], B]); tri([p[2], p[3], A, B]); tri([p[3], p[0], A]); }
    else { tri([p[0], p[1], B]); tri([p[1], p[2], A, B]); tri([p[2], p[3], A]); tri([p[3], p[0], B, A]); }
    this.box('plain', { x, y: y - .12, z, w: X * 2, h: .14, d: Z * 2, r, c: 0x6b4a3a, top: false, bottom: true });
  }
  // Bentuk three.js apa saja
  add(key, g, m, c) {
    g = g.index ? g : g; const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; const v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m); const e = m.elements, b = this.buf(key, e[12], e[14]), o = b.p.length / 3; col.set(c);
    for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(m); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, k).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(u ? u.getX(k) : 0, u ? u.getY(k) : 0); b.c.push(col.r, col.g, col.b); }
    if (g.index) for (let k = 0; k < g.index.count; k++) b.i.push(o + g.index.getX(k)); else for (let k = 0; k < p.count; k++) b.i.push(o + k);
  }
  cyl(key, x, y, z, r0, r1, h, c, seg = 10, ry = 0) { this.add(key, new THREE.CylinderGeometry(r1, r0, h, seg), new THREE.Matrix4().makeRotationY(ry).setPosition(x, y + h / 2, z), c); }
  ball(key, x, y, z, r, c, sy = 1, seg = 10) { this.add(key, new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7)), new THREE.Matrix4().makeScale(1, sy, 1).setPosition(x, y, z), c); }
  // Balok miring dari titik a ke b (tiang, rangka)
  beam(key, a, b, t, c) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); this.add(key, new THREE.BoxGeometry(t, L, t), new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1)), c); }
  build(mats, parent, shadow = () => [true, true]) {
    for (const b of this.m.values()) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i);
      const m = new THREE.Mesh(g, mats[b.key]); [m.castShadow, m.receiveShadow] = shadow(b.key); m.matrixAutoUpdate = false; m.name = b.key; parent.add(m);
    }
    this.m.clear();
  }
}
// Gabungan geometri berwarna untuk instans (mobil, pohon, tiang)
export function paint(g, c) { const n = g.attributes.position.count, a = new Float32Array(n * 3); col.set(c); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return g.index ? g.toNonIndexed() : g; }
export const merge = list => { const g = THREE.mergeGeometries(list.map(q => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) q.deleteAttribute(k); return q; })); g.computeBoundingSphere(); return g; };
export const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); return g.translate(x, y, z); };
