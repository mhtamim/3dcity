// Tata kota: bidang Kartesius. 1 satuan = 1 blok = 64 m. x ke timur, y ke utara (dunia: z = -y).
export const S = 64, N = 4;
export const hw = c => (c === 0 ? 10 : 6.5);          // setengah lebar jalan
export const WALK = 3.4, CURB = 0.15;
export const W = p => ({ x: p.x * S, z: -p.y * S });   // koordinat kota -> dunia
export const C = (x, z) => ({ x: x / S, y: -z / S });  // dunia -> koordinat kota
export const EDGE = { w: -288, n: -288, e: 272, s: 272 };
export const BRIDGE = { x0: 272, up: 318, gap0: 346, gap1: 386, down: 432, x1: 476, y: 6, hw: 6 };
export const ISLE = { x: 530, z: 0, r: 62 };
export const signalled = (i, j) => Math.abs(i) <= 2 && Math.abs(j) <= 2 && (i || j);
export const block = (i, j) => {
  const x0 = i * S + hw(i), x1 = (i + 1) * S - hw(i + 1), z0 = -(j + 1) * S + hw(j + 1), z1 = -j * S - hw(j);
  return { i, j, x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 };
};
export const district = (x, z) => x > 290 ? (x > 470 ? 'Pulau Nalar' : 'Jembatan Timur') : z > 262 ? (x < 0 ? 'Laut Dermaga' : 'Pantai Parabola')
  : Math.abs(x) < 26 && Math.abs(z) < 26 ? 'Titik Nol' : x >= 0 ? (z <= 0 ? 'Pusat Kota' : 'Pantai') : (z <= 0 ? 'Kampus' : 'Dermaga');
export const quadrant = (x, z) => x > 0 ? (z < 0 ? 'I' : 'IV') : (z < 0 ? 'II' : 'III');
// Isi tiap blok istimewa; sisanya mengikuti distrik.
export const SPECIAL = {
  '0,-1': 'hq', '1,0': 'police', '-1,-2': 'garage', '1,-2': 'market', '2,-4': 'wheel', '-3,2': 'clock', '-4,3': 'solar',
  '-3,-4': 'robot', '-1,0': 'plaza', '2,2': 'park', '-3,0': 'field', '-2,2': 'school', '0,1': 'control', '0,-3': 'cook', '3,-2': 'park',
  '-2,-4': 'ferry', '-4,-3': 'tanks', '-1,3': 'park',
};
// Titik penting (dunia). Dipakai misi, peta, dan penanda.
export const P = {
  hq: { x: 22, z: 15 }, control: { x: 32, z: -72 }, police: { x: 100, z: -15 }, garage: { x: -32, z: 76 }, market: { x: 96, z: 76 },
  robot: { x: -160, z: 204 }, clock: { x: -160, z: -140 }, solar: { x: -224, z: -204 }, cook: { x: 32, z: 167 }, ferry: { x: -96, z: 250 },
  race: { x: 140, z: -192 }, taxi: { x: 128, z: -52 }, jump: { x: 262, z: 15 }, isle: { x: 505, z: 0 }, wheel: { x: 160, z: 204 },
};
