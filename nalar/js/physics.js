// Dunia fisika Rapier: kota statis, benda lepas, sinar.
import RAPIER from '../vendor/rapier.js';
import { EDGE, BRIDGE } from './layout.js';
export { RAPIER };
export const STEP = 1 / 60, GRAV = 10;
export const G = { fix: 1, car: 2, npc: 4, prop: 8, man: 16 };
const grp = (a, b) => (a << 16) | b;
export const GR = { fix: grp(1, 0xffff), car: grp(2, 1 | 2 | 4 | 8 | 16), npc: grp(4, 2 | 8 | 16 | 4 | 1), prop: grp(8, 0xffff), man: grp(16, 1 | 2 | 4), ray: grp(0xffff, 1), wheel: grp(0xffff, 1 | 8) };
export async function initPhysics() { await RAPIER.init(); }
export class Phys {
  constructor(solids = [], ramp = null, decks = []) {
    const w = this.w = new RAPIER.World({ x: 0, y: -GRAV, z: 0 }); w.timestep = STEP; this.acc = 0; this.fixedBody = w.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    const E = EDGE; this.box((E.e - 700) / 2 , -1, (E.s - 700) / 2, E.e + 700, 2, E.s + 700); // tanah
    for (const s of solids) this.box(s.x, s.y + s.h / 2, s.z, s.w, s.h, s.d, s.r, s.tag);
    const wall = (x, z, a, d) => this.box(x, 20, z, a, 44, d); wall(E.w - 1, 0, 2, 700); wall(0, E.n - 1, 900, 2); wall(E.e + 1.4, -150, 2, 286); wall(E.e + 1.4, 172, 2, 330); this.box(-140, .45, E.s - .3, 280, .9, .5);
    wall(140, 352, 320, 2);
    if (ramp) this.slab(ramp.x, (ramp.z0 + ramp.z1) / 2, ramp.w, ramp);
    for (const d of decks) this.deck(d);
  }
  box(x, y, z, w, h, d, r = 0, tag) { const c = RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z).setRotation({ x: 0, y: Math.sin(r / 2), z: 0, w: Math.cos(r / 2) }).setFriction(.6).setCollisionGroups(GR.fix); const o = this.w.createCollider(c, this.fixedBody); if (tag) o.tag = tag; return o; }
  slab(x, z, w, r) { const a = Math.atan2(r.y0 - r.y1, r.z1 - r.z0), L = Math.hypot(r.z1 - r.z0, r.y1 - r.y0); this.w.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, .5, L / 2).setTranslation(x, (r.y0 + r.y1) / 2 - .5 / Math.cos(a), z).setRotation({ x: Math.sin(a / 2), y: 0, z: 0, w: Math.cos(a / 2) }).setCollisionGroups(GR.fix), this.fixedBody); }
  deck(d) { const a = Math.atan2(d.y1 - d.y0, d.x1 - d.x0), L = Math.hypot(d.x1 - d.x0, d.y1 - d.y0), q = { x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) }, mx = (d.x0 + d.x1) / 2, my = (d.y0 + d.y1) / 2; const out = []; for (const [oy, z, h, t] of [[-.5, 0, .5, d.w / 2 + .3], [.6, d.w / 2 + .2, .9, .15], [.6, -d.w / 2 - .2, .9, .15]]) out.push(this.w.createCollider(RAPIER.ColliderDesc.cuboid(L / 2 + .2, h, t).setTranslation(mx - Math.sin(a) * oy, my + Math.cos(a) * oy, z).setRotation(q).setCollisionGroups(GR.fix), this.fixedBody)); return out; }
  remove(list) { for (const c of list) this.w.removeCollider(c, true); }
  prop(kind, x, y, z) { const D = { kerucut: [.2, .36, .2, 60], tong: [.32, .5, .32, 90], peti: [.6, .6, .6, 70], bola: [.35, .35, .35, 30] }[kind]; const b = this.w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setLinearDamping(.25).setAngularDamping(.6)); const c = kind === 'bola' ? RAPIER.ColliderDesc.ball(D[0]).setRestitution(.6) : kind === 'tong' ? RAPIER.ColliderDesc.cylinder(D[1], D[0]) : RAPIER.ColliderDesc.cuboid(D[0], D[1], D[2]); this.w.createCollider(c.setDensity(D[3]).setFriction(.6).setCollisionGroups(GR.prop), b); return b; }
  ray(o, d, max, groups = GR.ray) { const h = this.w.castRay(new RAPIER.Ray(o, d), max, true, undefined, groups); return h ? h.timeOfImpact ?? h.toi : null; }
  step(dt, pre) { this.acc = Math.min(this.acc + dt, STEP * 4); let n = 0; while (this.acc >= STEP) { this.acc -= STEP; pre(STEP); this.w.step(); n++; } return n; }
}
