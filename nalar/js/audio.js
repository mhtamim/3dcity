// Semua suara dibuat langsung: mesin, efek, sirene, dan radio generatif.
import { rng, int, pick } from './logic.js';
let A = null, out, music, sfxG, noiseB; const N = {};
export const STATIONS = ['Senja FM', 'Pantura FM', 'Fokus FM', 'Radio mati'];
export const audio = { on: false, station: 0, vol: .8, mus: .6, inCar: false };
export function initAudio() {
  if (A) { A.resume?.(); return; } try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const comp = A.createDynamicsCompressor(); comp.connect(A.destination); out = A.createGain(); out.connect(comp); music = A.createGain(); sfxG = A.createGain(); const mf = N.mf = A.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 9000; music.connect(mf); mf.connect(out); sfxG.connect(out);
  noiseB = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const G = (v = 0, to = sfxG) => { const g = A.createGain(); g.gain.value = v; g.connect(to); return g; }, osc = (type, f, to) => { const o = A.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o; }, nz = (type, f, q, to) => { const s = A.createBufferSource(); s.buffer = noiseB; s.loop = true; const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(to); s.start(); return b; };
  N.eng = G(); N.lp = A.createBiquadFilter(); N.lp.type = 'lowpass'; N.lp.frequency.value = 500; N.lp.connect(N.eng); N.o1 = osc('sawtooth', 50, N.lp); const h = A.createGain(); h.gain.value = .5; h.connect(N.lp); N.o2 = osc('square', 25, h); N.skid = G(); nz('bandpass', 1500, 2.5, N.skid); N.wind = G(); N.wf = nz('lowpass', 500, .5, N.wind); N.sea = G(); nz('lowpass', 420, .4, N.sea); N.sir = G(); N.so = osc('triangle', 700, N.sir);
  audio.on = true; setVol(); seq();
}
export function setVol() { if (!A) return; out.gain.value = audio.vol; music.gain.value = audio.mus * .5; }
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function tone(f, t, d, v = .2, type = 'sine', to = sfxG, a = .006, f2) { const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, a, d, v); o.connect(g); g.connect(to); o.start(t); o.stop(t + a + d + .05); }
function hiss(t, d, v, type = 'highpass', f = 5000, to = sfxG, f2) { const s = A.createBufferSource(); s.buffer = noiseB; const b = A.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); const g = A.createGain(); env(g, t, .003, d, v); s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random()); s.stop(t + d + .1); }
export function sfx(n, p = 1) {
  if (!A) return; const t = A.currentTime; ({
    blip: () => tone(660, t, .07, .12, 'triangle'), tap: () => tone(420, t, .05, .1, 'square'), ok: () => [523, 659, 784].forEach((f, i) => tone(f, t + i * .08, .22, .2, 'triangle')), bad: () => { tone(220, t, .18, .2, 'triangle', sfxG, .005, 160); tone(165, t + .13, .25, .2, 'triangle', sfxG, .005, 120); },
    win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, t + i * .11, .35, .2, 'triangle'); tone(f / 2, t + i * .11, .3, .1, 'square'); }), coin: () => { tone(988, t, .08, .16, 'square'); tone(1319, t + .07, .25, .16, 'square'); }, chip: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * .05, .25, .15)),
    gate: () => { tone(300, t, .35, .25, 'sawtooth', sfxG, .01, 1200); hiss(t, .3, .1); }, crash: () => { hiss(t, .32 * p, .5 * p, 'lowpass', 1800, sfxG, 200); tone(90, t, .2, .5 * p, 'sine', sfxG, .003, 40); if (p > .5) hiss(t + .05, .4, .12, 'highpass', 3500); }, splash: () => hiss(t, 1.1, .6, 'lowpass', 2600, sfxG, 260), horn: () => { tone(392, t, .32, .16, 'square'); tone(494, t, .32, .13, 'square'); },
    step: () => hiss(t, .05, .07 * p, 'lowpass', 900), door: () => { hiss(t, .07, .35, 'lowpass', 700); tone(110, t, .08, .3); }, star: () => { tone(880, t, .12, .15, 'sawtooth', sfxG, .01, 660); tone(660, t + .12, .2, .15, 'sawtooth', sfxG, .01, 880); }, boom: () => { hiss(t, .9, .5, 'lowpass', 900, sfxG, 90); tone(70, t, .7, .6, 'sine', sfxG, .01, 30); }, zap: () => tone(1400, t, .3, .2, 'sawtooth', sfxG, .005, 120), robot: () => tone(180 + Math.random() * 60, t, .09, .12, 'square'), fw: () => { tone(500, t, .5, .08, 'sine', sfxG, .01, 1500); hiss(t + .5, .8, .3, 'lowpass', 4000, sfxG, 200); } })[n]?.();
}
export function engine(o) { // {car, speed, gas, top, slip, siren, sea, hush}
  if (!A) return; const t = A.currentTime, S = (p, v, k = .07) => p.setTargetAtTime(v, t, k); if (o.car && !o.hush) { const g = Math.min(4, Math.floor(o.speed / o.top * 5)), r = (o.speed / o.top * 5 - g), rpm = .24 + r * .62 + (o.gas > 0 ? .08 : 0); S(N.o1.frequency, 42 + rpm * 96 + g * 9); S(N.o2.frequency, 21 + rpm * 48 + g * 4.5); S(N.lp.frequency, 260 + rpm * 900 + (o.gas > 0 ? 500 : 0)); S(N.eng.gain, .055 + (o.gas > 0 ? .05 : 0)); } else S(N.eng.gain, 0, .15);
  S(N.skid.gain, o.hush ? 0 : Math.min(.22, Math.max(0, o.slip - 2.4) * .045)); S(N.wind.gain, o.hush ? 0 : Math.min(.16, o.speed * .0035)); S(N.wf.frequency, 300 + o.speed * 26); S(N.sea.gain, o.sea * .12, .5); S(N.sir.gain, o.hush ? 0 : o.siren * .07); S(N.so.frequency, 720 + Math.sin(t * 5.2) * 260, .03); S(N.mf.frequency, o.car ? 9000 : 1100, .2);
  audio.duck = o.car ? 1 : .45;
}
// ---- Radio: sekuenser 16 langkah, akor dan melodi diacak berpola ----
const mt = m => 440 * 2 ** ((m - 69) / 12);
const ST = [
  { bpm: 92, root: 45, ch: [[0, 7, 12, 15, 19], [-4, 3, 8, 12, 15], [-7, 0, 5, 8, 12], [-2, 5, 10, 14, 17]], sc: [0, 3, 5, 7, 10, 12, 15], k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', b: 'x.xx.xx.x.xx.xx.', pad: 'sawtooth', lead: 'square', arp: 1 },
  { bpm: 112, root: 50, ch: [[0, 4, 7, 12], [5, 9, 12, 17], [7, 11, 14, 19], [0, 4, 7, 12]], sc: [0, 2, 4, 7, 9, 12, 14, 16], k: 'x...x...x...x...', s: '....x..x....x.x.', h: '..x...x...x...x.', b: 'x..xx..xx..xx.x.', pad: 'triangle', lead: 'triangle', tak: '...x..x....x..xx' },
  { bpm: 76, root: 48, ch: [[0, 4, 7, 11, 14], [-3, 0, 4, 7, 11], [2, 5, 9, 12, 16], [-5, -1, 2, 5, 9]], sc: [0, 2, 4, 7, 9, 12, 14], k: 'x.....x...x.....', s: '....x.......x..x', h: 'x.xxx.x.x.xxx.x.', b: 'x.....x...x.....', pad: 'triangle', lead: 'sine' }];
let step = 0, next = 0, mel = [], r = rng(7);
function seq() { setInterval(() => { if (!A || A.state !== 'running') return; const q = ST[audio.station]; if (!q || audio.quiet) { next = A.currentTime + .1; return; } if (next < A.currentTime) next = A.currentTime + .08; const L = 60 / q.bpm / 4; while (next < A.currentTime + .28) { play(q, step, next + (step % 2 ? L * (audio.station === 2 ? .22 : .06) : 0), L); step = (step + 1) % 256; next += L; } }, 90); }
function play(q, s, t, L) {
  const v = (audio.duck ?? .5), k = s % 16, bar = (s >> 4) % 4, c = q.ch[bar], R = q.root, sec = (s >> 6) % 4; if (s % 64 === 0) { mel = []; for (let i = 0; i < 32; i++) mel.push(r() < .42 ? null : pick(r, q.sc)); }
  if (q.k[k] === 'x') tone(125, t, .16, .55 * v, 'sine', music, .003, 42); if (q.s[k] === 'x' && sec) { hiss(t, .13, .2 * v, 'bandpass', 1900, music); tone(190, t, .07, .15 * v, 'triangle', music); } if (q.h[k] === 'x') hiss(t, k % 4 === 2 ? .07 : .03, .07 * v, 'highpass', 8000, music); if (q.tak?.[k] === 'x') tone(k % 3 ? 330 : 240, t, .09, .22 * v, 'sine', music, .002, 170);
  if (q.b[k] === 'x') tone(mt(R - 12 + c[0] + (k === 14 ? 7 : 0)), t, L * 1.5, .3 * v, 'triangle', music, .008); if (k === 0) c.slice(1).forEach(n => { tone(mt(R + 12 + n), t, L * 15, .032 * v, q.pad, music, .25); }); if (q.arp && sec > 1 && k % 2 === 0) tone(mt(R + 24 + c[(k / 2) % c.length]), t, .16, .035 * v, 'square', music);
  if (sec !== 1 && k % 2 === 0) { const m = mel[(bar % 2) * 8 + (k >> 1) + (sec === 3 ? 16 : 0)]; if (m !== null && m !== undefined) tone(mt(R + 24 + m), t, L * 2.6, .075 * v, q.lead, music, .012); }
}
