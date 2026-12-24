// Warga dan pemain: tubuh bersendi, digambar berinstans.
import * as THREE from '../vendor/three.js';
import { paint, merge, at } from './geo.js';
import { S, N, block, hw, CURB } from './layout.js';
import { int, pick } from './logic.js';
const M = THREE.Matrix4, cap = (r, l, c) => paint(new THREE.CapsuleGeometry(r, l, 3, 8), c), rb = (w, h, d, r, c) => paint(new THREE.RoundedBoxGeometry(w, h, d, 2, r), c), sp = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => paint(new THREE.SphereGeometry(r, 12, 9).scale(sx, sy, sz).translate(x, y, z), c);
export const SKIN = [0xc98d62, 0xb87a50, 0xd9a279, 0x9c6540, 0xe2b48c], SHIRT = [0xe5383b, 0x19b5c9, 0xffc21a, 0x2c9a6b, 0xf37b2d, 0xf4f4ef, 0x2f5fb8, 0x8a4fb0, 0xe88fa8, 0x5a6470], PANTS = [0x2d3a55, 0x3f4048, 0x7a6248, 0x26414a, 0x5b3a4a];
export const HAIR = ['pendek', 'kuncir', 'hijab', 'ikal', 'topi'];
export class Folk {
  constructor(scene, n = 60) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), W = 0xffffff, mk = (g, k = n) => { const i = new THREE.InstancedMesh(g, mat, k); i.castShadow = true; i.receiveShadow = true; i.frustumCulled = false; i.count = 0; i.setColorAt(0, new THREE.Color()); scene.add(i); return i; };
    const eye = s => [sp(.034, 0xffffff, s * .062, .02, .158, 1, 1.25, .5), sp(.019, 0x1a1412, s * .062, .02, .174, 1, 1.3, .5)];
    this.p = {
      torso: mk(merge([rb(.42, .5, .25, .1, W).translate(0, .26, 0), rb(.36, .2, .23, .08, W).translate(0, .06, 0)])), hip: mk(rb(.35, .22, .24, .08, W)),
      head: mk(merge([sp(.175, W, 0, 0, 0, .94, 1.08, 1), paint(new THREE.CylinderGeometry(.06, .07, .14, 8).translate(0, -.2, -.01), W), sp(.026, 0xe8e0d8, 0, -.03, .175), ...eye(1), ...eye(-1), sp(.035, W, .168, -.01, 0), sp(.035, W, -.168, -.01, 0), paint(new THREE.BoxGeometry(.075, .012, .01).translate(0, -.085, .163), 0x6b2b25)])),
      armU: mk(cap(.068, .19, W).translate(0, -.13, 0), n * 2), armL: mk(merge([cap(.05, .18, W).translate(0, -.12, 0), sp(.062, W, 0, -.28, .01)]), n * 2), legU: mk(cap(.088, .3, W).translate(0, -.2, 0), n * 2), legL: mk(merge([cap(.07, .28, W).translate(0, -.17, 0), rb(.13, .11, .27, .045, 0x2a2a30).translate(0, -.375, .045)]), n * 2),
      bag: mk(merge([rb(.36, .4, .2, .06, W), rb(.26, .16, .06, .02, 0xf6f2e6).translate(0, -.04, -.11), rb(.05, .5, .3, .02, 0x333333).translate(.14, .06, .14), rb(.05, .5, .3, .02, 0x333333).translate(-.14, .06, .14)]), 8),
      h0: mk(merge([sp(.188, W, 0, .045, -.02, .98, .95, 1), rb(.3, .06, .1, .03, W).translate(0, .13, .12)])), h1: mk(merge([sp(.19, W, 0, .045, -.022, 1, .98, 1), sp(.075, W, 0, .06, -.23), cap(.055, .22, W).rotateX(.35).translate(0, -.09, -.26)])),
      h2: mk(merge([paint(new THREE.SphereGeometry(.205, 14, 11, 0, 7, 0, 1.75).rotateX(-.62).translate(0, .015, -.012), W), sp(.2, W, 0, -.03, -.045, .95, 1, .9), paint(new THREE.CylinderGeometry(.13, .25, .24, 12).scale(1, 1, .75).translate(0, -.24, 0), W)])), h3: mk(merge([0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => sp(.085, W, Math.cos(k * .7) * .13 * (k < 8 ? 1 : 0), .12 + (k === 8 ? .09 : 0), Math.sin(k * .7) * .13 - .02)).concat(sp(.17, W, 0, .06, -.035)))), h4: mk(merge([paint(new THREE.SphereGeometry(.195, 12, 8, 0, 7, 0, 1.5).translate(0, .035, 0), W), rb(.24, .025, .17, .01, W).translate(0, .06, .23)])),
    };
    this.R = new M(); this.A = new M(); this.B = new M(); this.T = new M(); this.c = new THREE.Color();
  }
  begin() { for (const k in this.p) this.p[k].count = 0; }
  put(k, m, col) { const q = this.p[k]; if (q.count >= q.instanceMatrix.count) return; q.setMatrixAt(q.count, m); q.setColorAt(q.count++, this.c.set(col)); }
  draw(o) {
    const g = o.gait || 0, ph = o.phase || 0, s = Math.sin(ph), c = Math.cos(ph), run = Math.max(0, g - 1), amp = Math.min(1, g) * .52 + run * .42; let bob = Math.abs(c) * .035 * Math.min(1, g) + run * .05 * Math.abs(c), lean = g > 1 ? .08 + run * .14 : .02 * g, y = o.pos.y, hip = .86;
    let hL = s * amp, hR = -s * amp, kL = Math.max(0, -c) * amp * 1.5 + run * .3, kR = Math.max(0, c) * amp * 1.5 + run * .3, aL = -s * amp * .9, aR = s * amp * .9, eL = -.18 - run * 1.25, eR = eL, sz = .07, tw = s * .07 * Math.min(1, g), hy = 0, hx = 0;
    const t = o.t || 0; if (!g && !o.pose) { bob = Math.sin(t * 1.8 + ph) * .006; aL = aR = Math.sin(t * 1.5 + ph) * .03; }
    if (o.pose === 'sit') { hL = hR = -1.45; kL = kR = 1.35; aL = aR = -1; eL = eR = -.5; bob = 0; lean = -.08; }
    if (o.pose === 'air') { hL = -.75; hR = .2; kL = 1.1; kR = .7; aL = -2.3; aR = -2; eL = eR = -.5; sz = .5; }
    if (o.pose === 'wave') { aR = -2.75 + Math.sin(t * 7) * .12; eR = -.35 + Math.sin(t * 7) * .35; sz = .16; }
    if (o.pose === 'talk') { aR = -.55 + Math.sin(t * 3.1) * .22; eR = -1.15 + Math.sin(t * 4.3) * .3; aL = -.12; hx = Math.sin(t * 2.7) * .06; hy = Math.sin(t * 1.3) * .1; }
    if (o.pose === 'measure') { aL = aR = -1.35; eL = eR = -.2; }
    if (o.pose === 'cheer') { aL = -2.8 + Math.sin(t * 9) * .2; aR = -2.8 - Math.sin(t * 9) * .2; eL = eR = -.25; bob = Math.abs(Math.sin(t * 6)) * .22; }
    const k = o.scale || 1, R = this.R.makeRotationY(o.yaw).scale({ x: k, y: k, z: k }); R.setPosition(o.pos.x, y + (hip + bob) * k + (o.pose === 'sit' ? -.42 : 0), o.pos.z); const Q = this.A, T = this.T;
    this.put('hip', Q.multiplyMatrices(R, T.makeTranslation(0, 0, 0)), o.pants);
    for (const [sd, h, kn] of [[1, hL, kL], [-1, hR, kR]]) { Q.multiplyMatrices(R, T.makeRotationX(h).setPosition(sd * .095, -.02, 0)); this.put('legU', Q, o.pants); Q.multiply(T.makeRotationX(kn).setPosition(0, -.42, 0)); this.put('legL', Q, o.pants); }
    const U = this.B.multiplyMatrices(R, T.makeRotationX(lean)).multiply(T.makeRotationY(tw)); this.put('torso', Q.multiplyMatrices(U, T.makeTranslation(0, .06, 0)), o.shirt);
    for (const [sd, a, e] of [[1, aL, eL], [-1, aR, eR]]) { Q.multiplyMatrices(U, T.makeRotationZ(sd * sz).setPosition(sd * .25, .52, 0)).multiply(T.makeRotationX(a)); this.put('armU', Q, o.shirt); Q.multiply(T.makeRotationX(e).setPosition(0, -.27, 0)); this.put('armL', Q, o.long ? o.shirt : o.skin); }
    Q.multiplyMatrices(U, T.makeRotationY(hy - tw).setPosition(0, .8, .015)).multiply(T.makeRotationX(hx - lean * .8)); this.put('head', Q, o.skin); this.put('h' + (o.hair ?? 0), Q, o.hairC ?? 0x241a16); if (o.bag) { Q.multiplyMatrices(U, T.makeTranslation(0, .34, -.23)); this.put('bag', Q, o.bag); }
  }
  end() { for (const k in this.p) { const q = this.p[k]; q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true; } }
}
export function look(r) { const h = int(r, 0, 4); return { skin: pick(r, SKIN), shirt: pick(r, SHIRT), pants: pick(r, PANTS), hair: h, hairC: h === 2 ? pick(r, [0xf4f0e6, 0xd88fa0, 0x3f7f86, 0x6a4a7a, 0x2d3a55]) : h === 4 ? pick(r, SHIRT) : pick(r, [0x241a16, 0x1a1512, 0x3a2820]), long: h === 2 || r() < .25, scale: .92 + r() * .14 }; }

const IN = 1.9;
export class Crowd { // pejalan kaki di trotoar dan zebra
  constructor(n, r) { this.r = r; this.n = n; this.list = []; for (let k = 0; k < n; k++) this.list.push({ ...look(r), pos: new THREE.Vector3(1e4, 0, 0), phase: r() * 6, v: 1.1 + r() * .7, dead: true, dodge: 0, dv: new THREE.Vector3(), y: 0, vy: 0, shout: 0 }); }
  corner(b, k) { return [[b.x0 + IN, b.z0 + IN], [b.x1 - IN, b.z0 + IN], [b.x1 - IN, b.z1 - IN], [b.x0 + IN, b.z1 - IN]][k]; }
  spawn(o, P, far) { const r = this.r; for (let q = 0; q < 12; q++) { const i = Math.floor(P.x / S) + int(r, -2, 2), j = Math.floor(-P.z / S) + int(r, -2, 2); if (i < -N || i >= N || j < -N || j >= N) continue; const b = block(i, j), k = int(r, 0, 3), d = r() < .5 ? 1 : -1, u = r(), a = this.corner(b, k), c = this.corner(b, (k + d + 4) % 4), x = a[0] + (c[0] - a[0]) * u, z = a[1] + (c[1] - a[1]) * u, D = Math.hypot(x - P.x, z - P.z); if (D < far || D > 125) continue; Object.assign(o, { b, k: (k + d + 4) % 4, d, to: c, cross: false, dead: false, dodge: 0, y: CURB, wait: 0 }); o.pos.set(x, CURB, z); return; } }
  update(dt, t, P, veh, broken, phase) { // veh: {pos, vel, L} kendaraan pemain
    let near = null; for (const o of this.list) {
      const dx = o.pos.x - P.x, dz = o.pos.z - P.z, D = Math.hypot(dx, dz); if (o.dead || D > 140) { this.spawn(o, P, o.dead ? 12 : 70); if (o.dead) continue; }
      if (veh && D < 26) { const sp = Math.hypot(veh.vel.x, veh.vel.z); if (sp > 3 && !o.dodge) { const fx = veh.vel.x / sp, fz = veh.vel.z / sp, f = dx * fx + dz * fz, l = dx * -fz + dz * fx; if (f > -1.5 && f < 1.5 + sp * .62 && Math.abs(l) < 1.75) { const s = l >= 0 ? 1 : -1; o.dodge = .62; o.dv.set(-fz * s, 0, fx * s).multiplyScalar(6.4); o.vy = 3; o.shout = 1.4; if (f < 1.2 + sp * .42 && sp > 7) near = o; } } }
      if (o.dodge > 0) { o.dodge -= dt; o.pos.addScaledVector(o.dv, dt); o.y = Math.max(0, o.y + o.vy * dt); o.vy -= 10 * dt; o.pose = 'air'; o.gait = 0; o.yaw = Math.atan2(o.dv.x, o.dv.z); if (o.dodge <= 0) { o.dodge = 0; o.wait = 1.2; o.pose = null; } o.pos.y = o.y; continue; }
      if (o.shout > 0) o.shout -= dt; if (o.wait > 0) { o.wait -= dt; o.gait = 0; continue; }
      const ex = o.to[0] - o.pos.x, ez = o.to[1] - o.pos.z, L = Math.hypot(ex, ez), v = o.v * (o.cross ? 1.45 : 1); if (L < .4) this.next(o, broken, phase, t); else { o.pos.x += ex / L * v * dt; o.pos.z += ez / L * v * dt; const ty = Math.atan2(ex, ez); let q = ty - o.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); o.yaw = (o.yaw || 0) + q * Math.min(1, dt * 7) || ty; }
      const on = o.cross ? 0 : CURB; o.y += (on - o.y) * Math.min(1, dt * 8); o.pos.y = o.y; o.gait = v * .62; o.phase += dt * v * 4.6; o.t = t;
    } return near;
  }
  next(o, broken, phase, t) { const r = this.r; if (o.cross) { o.cross = false; o.b = o.nb; o.k = o.nk; } else if (r() < .4) { const k = o.k, h = r() < .5, di = h ? (k === 1 || k === 2 ? 1 : -1) : 0, dj = h ? 0 : (k < 2 ? 1 : -1), i = o.b.i + di, j = o.b.j + dj; const ni = o.b.i + (k === 1 || k === 2 ? 1 : 0), nj = o.b.j + (k < 2 ? 1 : 0); if (i >= -N && i < N && j >= -N && j < N) { const p = Math.abs(ni) <= 2 && Math.abs(nj) <= 2 && (ni || nj) && !broken ? phase(ni, nj, h ? 1 : 0, t) : 'merah'; if (p === 'merah') { o.nb = block(i, j); o.nk = h ? [1, 0, 3, 2][k] : [3, 2, 1, 0][k]; o.to = this.corner(o.nb, o.nk); o.cross = true; return; } o.wait = 1; return; } } o.k = (o.k + o.d + 4) % 4; o.to = this.corner(o.b, o.k); }
}
