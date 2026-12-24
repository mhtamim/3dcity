// Semua tekstur digambar di kanvas.
import * as THREE from '../vendor/three.js';
import { rng, int, fmt } from './logic.js';
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let aniso = 4; export const setAniso = n => { aniso = n; };
export function tex(c, { srgb = true, repeat = true } = {}) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; return t; }
const noise = (g, w, h, n, a, r, cols = ['#000', '#fff']) => { for (let i = 0; i < n; i++) { g.globalAlpha = r() * a; g.fillStyle = cols[i % cols.length]; const s = 1 + r() * 2.5; g.fillRect(r() * w, r() * h, s, s); } g.globalAlpha = 1; };

export function facade(style) {
  const K = 1024, q = 128, a = canvas(K, K), e = canvas(K, K), m = canvas(K, K), A = a.getContext('2d'), E = e.getContext('2d'), M = m.getContext('2d'), r = rng(style.length * 977 + style.charCodeAt(0));
  A.fillStyle = '#fff'; A.fillRect(0, 0, K, K); E.fillStyle = '#000'; E.fillRect(0, 0, K, K); M.fillStyle = 'rgb(0,225,0)'; M.fillRect(0, 0, K, K);
  noise(A, K, K, 3000, .05, r);
  const warm = ['#ffd38a', '#ffe2ae', '#ffc46b', '#fff0cf', '#bfe3ff'];
  const win = (x, y, w, h, lit, c1 = '#38506a', c2 = '#1c2b3d') => {
    const g = A.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); A.fillStyle = g; A.fillRect(x, y, w, h);
    M.fillStyle = 'rgb(0,40,70)'; M.fillRect(x, y, w, h);
    if (r() < lit) { E.globalAlpha = .45 + r() * .55; E.fillStyle = warm[int(r, 0, 4)]; E.fillRect(x, y, w, h); E.globalAlpha = .4; E.fillStyle = '#000'; if (r() < .5) E.fillRect(x, y, w, h * (.2 + r() * .4)); E.globalAlpha = 1; }
  };
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * q, y = j * q;
    if (style === 'glass') { const v = .75 + r() * .3; win(x + 3, y + 3, q - 6, q - 26, .42, `rgb(${120 * v},${178 * v},${200 * v})`, `rgb(${58 * v},${104 * v},${134 * v})`); A.fillStyle = 'rgba(255,255,255,.22)'; A.fillRect(x + 3, y + 3, q - 6, 5); A.fillStyle = '#9fb2ba'; A.fillRect(x, y + q - 22, q, 22); A.fillStyle = 'rgba(0,0,0,.25)'; A.fillRect(x + q / 2 - 1, y + 3, 2, q - 26); }
    if (style === 'office') { win(x + 14, y + 26, q - 28, 70, .4); A.fillStyle = 'rgba(0,0,0,.16)'; A.fillRect(x, y + q - 6, q, 6); A.fillStyle = 'rgba(0,0,0,.28)'; A.fillRect(x + 10, y + 96, q - 20, 6); A.fillStyle = 'rgba(255,255,255,.35)'; A.fillRect(x + 14, y + 26, q - 28, 3); A.fillStyle = '#e8ecee'; A.fillRect(x + q / 2 - 2, y + 26, 4, 70); }
    if (style === 'ruko') { A.fillStyle = 'rgba(0,0,0,.1)'; A.fillRect(x, y + q - 10, q, 10); win(x + 20, y + 26, 36, 66, .5, '#3c5a62', '#22363c'); win(x + 72, y + 26, 36, 66, .5, '#3c5a62', '#22363c'); A.fillStyle = 'rgba(255,255,255,.75)'; for (const k of [20, 72]) { A.fillRect(x + k - 4, y + 22, 44, 4); A.fillRect(x + k - 4, y + 92, 44, 5); A.fillRect(x + k + 17, y + 26, 2, 66); } A.fillStyle = 'rgba(0,0,0,.32)'; for (let k = 0; k < 14; k++) A.fillRect(x + 6 + k * 9, y + 100, 2, 16); A.fillRect(x + 4, y + 99, q - 8, 3); }
    if (style === 'house') { if ((i + j) % 2) { win(x + 34, y + 34, 60, 52, .55, '#46616b', '#263a42'); A.fillStyle = '#fff'; A.fillRect(x + 30, y + 30, 68, 4); A.fillRect(x + 30, y + 86, 68, 5); A.fillRect(x + 62, y + 34, 4, 52); } else { A.fillStyle = '#6d4630'; A.fillRect(x + 40, y + 34, 46, 94); A.fillStyle = 'rgba(255,255,255,.12)'; A.fillRect(x + 46, y + 42, 34, 34); A.fillRect(x + 46, y + 82, 34, 38); } }
    if (style === 'shed') { for (let k = 0; k < 16; k++) { A.fillStyle = k % 2 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.1)'; A.fillRect(x + k * 8, y, 4, q); } if (j % 4 === 1) win(x + 12, y + 30, q - 24, 34, .35, '#59727a', '#33474e'); A.fillStyle = 'rgba(90,50,20,.12)'; if (r() < .3) A.fillRect(x + r() * 90, y, 10 + r() * 20, q); }
  }
  return { map: tex(a), emissiveMap: tex(e), roughnessMap: tex(m, { srgb: false }) };
}
export function road(kind) {
  const w = 256, h = 512, c = canvas(w, h), g = c.getContext('2d'), r = rng(kind.length * 31); g.fillStyle = '#5a5964'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, .13, r, ['#1d1c24', '#a7a5ad']);
  g.globalAlpha = .1; g.fillStyle = '#17161c'; for (const x of [.17, .33, .67, .83]) g.fillRect(w * x - 9, 0, 18, h); g.globalAlpha = 1;
  g.fillStyle = '#eceadf'; const px = m => m / (kind === 'major' ? 20 : 13) * w;
  if (kind === 'minor') { for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 3, y + 24, 6, 76); g.fillRect(px(.45), 0, 4, h); g.fillRect(w - px(.45) - 4, 0, 4, h); }
  if (kind === 'major') { for (const x of [px(5.6), w - px(5.6)]) for (let y = 0; y < h; y += 128) g.fillRect(x - 2, y + 24, 4, 76); g.fillRect(px(.5), 0, 3, h); g.fillRect(w - px(.5) - 3, 0, 3, h); g.fillStyle = '#f0b429'; g.fillRect(w / 2 - px(1.75), 0, 4, h); g.fillRect(w / 2 + px(1.75) - 4, 0, 4, h); }
  return tex(c);
}
export function asphalt() { const c = canvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#5a5964'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 3000, .13, rng(5), ['#1d1c24', '#a7a5ad']); return tex(c); }
export function zebra() { const c = canvas(256, 64), g = c.getContext('2d'); g.fillStyle = '#f1efe6'; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 6, 0, 20, 64); noise(g, 256, 64, 500, .3, rng(8), ['#5a5964']); return tex(c); }
export function paving() { const c = canvas(256, 256), g = c.getContext('2d'), r = rng(11); g.fillStyle = '#c9c3b8'; g.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${r() < .5 ? '90,70,60' : '255,255,255'},${r() * .12})`; g.fillRect(i * 32, j * 32, 31, 31); } g.strokeStyle = 'rgba(70,60,60,.28)'; g.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); } return tex(c); }
export function grass() { const c = canvas(256, 256), g = c.getContext('2d'), r = rng(21); g.fillStyle = '#f0f3e8'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 6000, .3, r, ['#5d7a3a', '#fffbd0', '#34502b']); return tex(c); }
export function tiles() { const c = canvas(128, 128), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${.05 + ((i * 7 + j * 5) % 5) * .03})`; g.fillRect(i * 16, j * 16, 15, 14); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(i * 16, j * 16 + 13, 16, 3); } return tex(c); }

export const SHOPS = ['Bakso Fibonacci', 'Kopi Al-Khwarizmi', 'Warung Phi 3,14', 'Toko Buku Euclid', 'Soto Pythagoras', 'Martabak Pecahan', 'Apotek Avogadro', 'Optik Newton', 'Bengkel Archimedes', 'Salon Simetri', 'Cukur Sudut Lancip', 'Roti Keliling', 'Es Teh Celsius', 'Cuci Siklus', 'Jahit Tangen', 'Elektronik Volta', 'Nasi Persen', 'Gado-gado Variabel', 'Fotokopi Eksponen', 'Mainan Boole', 'Lapis Integral', 'Sate Koordinat', 'Buah Peluang', 'Jam Modulo', 'Kue Kubus', 'Pempek Prima', 'Sepatu Skala', 'Batik Fraktal', 'Pecel Rasio', 'Foto Matriks', 'Kelontong Himpunan', 'Bubur Algoritma'];
export function signs() {
  const c = canvas(1024, 1024), g = c.getContext('2d'), P = [['#0b7a55', '#fff'], ['#c8282d', '#fff6d8'], ['#ffc928', '#2b1a10'], ['#164a9c', '#fff'], ['#f4f1e8', '#b3202a'], ['#e8622a', '#fff'], ['#0d8f9c', '#fff'], ['#5b2a72', '#ffe9a6']];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  SHOPS.forEach((s, k) => { const x = (k % 2) * 512, y = (k >> 1) * 64, [b, f] = P[(k * 5 + (k >> 3)) % 8]; g.fillStyle = b; g.fillRect(x, y, 512, 64); g.strokeStyle = f; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, 500, 52); g.fillStyle = f; g.font = '34px Bungee, Impact, sans-serif'; g.fillText(s, x + 256, y + 35, 470); });
  return tex(c, { repeat: false });
}
export const signUV = k => { const x = (k % 2) / 2, y = 1 - ((k >> 1) + 1) / 16; return [[x, y], [x + .5, y], [x + .5, y + 1 / 16], [x, y + 1 / 16]]; };
export function coordSigns() {
  const c = canvas(1152, 1152), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = (i + 4) * 128, y = (4 - j) * 128; g.fillStyle = '#0a6b4b'; g.fillRect(x, y, 128, 64); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(x + 5, y + 5, 118, 54); g.fillStyle = '#fff'; g.font = '600 40px "Barlow Condensed", Arial Narrow, sans-serif'; g.fillText(`(${fmt(i)}, ${fmt(j)})`, x + 64, y + 35); }
  return tex(c, { repeat: false });
}
export const coordUV = (i, j) => { const x = (i + 4) / 9, y = 1 - (4 - j) / 9; return [[x, y - 1 / 18], [x + 1 / 9, y - 1 / 18], [x + 1 / 9, y], [x, y]]; };
export function boards() { // papan reklame 2 x 4
  const c = canvas(1024, 1024), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  const B = [['#ffc928', '#1b2b22', ['Jaga jarak aman:', 'hitung 3 detik'], 'dari mobil di depanmu'], ['#0d8f9c', '#fff', ['45 dari 180', 'berapa persen?'], 'Cari papan jawabannya!'], ['#c8282d', '#fff', ['Jawabannya', '25%'], '45 : 180 = 1/4'], ['#164a9c', '#fff', ['Jumlah sudut', 'segitiga: 180°'], 'di bidang datar, selalu'],
    ['#0b7a55', '#fff', ['Kurir Nalar', 'antar pakai akal'], 'Kantor di dekat Titik Nol'], ['#5b2a72', '#ffe9a6', ['1 + 2 + ... + 100', '= 5.050'], 'pasangkan ujung ke ujung'], ['#e8622a', '#fff', ['Bianglala 360°', 'tiap putaran'], 'Pantai Parabola'], ['#f4f1e8', '#164a9c', ['2 × 2 × 2 × 2 × 2', '= 32'], 'lipat kertas 5 kali']];
  B.forEach(([b, f, t, s], k) => { const x = (k % 2) * 512, y = (k >> 1) * 256; g.fillStyle = b; g.fillRect(x, y, 512, 256); g.fillStyle = f; g.globalAlpha = .12; g.beginPath(); g.arc(x + 440, y + 220, 150, 0, 7); g.fill(); g.beginPath(); g.arc(x + 40, y + 10, 90, 0, 7); g.fill(); g.globalAlpha = 1; g.font = '46px Bungee, Impact, sans-serif'; g.fillText(t[0], x + 256, y + 80, 470); g.fillText(t[1], x + 256, y + 138, 470); g.font = '600 32px "Barlow Condensed", Arial Narrow, sans-serif'; g.fillText(s, x + 256, y + 204, 460); });
  return tex(c, { repeat: false });
}
export const boardUV = k => { const x = (k % 2) / 2, y = 1 - ((k >> 1) + 1) / 4; return [[x, y], [x + .5, y], [x + .5, y + .25], [x, y + .25]]; };
export function glowDot() { const c = canvas(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.4, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return tex(c, { repeat: false }); }
// Label teks melayang (gerbang, penanda)
export function label(text, { bg = '#0a6b4b', fg = '#fff', w = 512, h = 160, size = 76, border = true, font = '"Barlow Condensed", Arial Narrow, sans-serif' } = {}) {
  const c = canvas(w, h), g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 22); g.fill(); if (border) { g.strokeStyle = fg; g.lineWidth = 6; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 14); g.stroke(); } }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${size}px ${font}`; g.fillText(text, w / 2, h / 2 + size * .05, w - 60); return tex(c, { repeat: false });
}
