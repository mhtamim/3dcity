// Titik masuk: simpanan, layar judul, dan mulai bermain.
import { $, el } from './hud.js';
import { Game, LOOKS } from './game.js';
import { Missions } from './missions.js';
import { initInput, inp } from './input.js';
import { initAudio, audio, setVol, sfx } from './audio.js';
import { phone, bigmap, face, LV } from './ui.js';
const KEY = 'kota-nalar-1', blank = () => ({ name: '', look: 0, lv: 0, money: 25000, xp: { mat: 0, log: 0, alg: 0, sci: 0, ps: 0 }, skill: Object.fromEntries(['mat', 'log', 'alg', 'sci', 'ps'].map(k => [k, { n: 0, ok: 0 }])), done: {}, notes: [], chips: [], upg: { F: 0, grip: 0, top: 0 }, own: ['kancil'], car: 'kancil', carC: 0xffc21a, hour: null, stat: { siaga: 0, lolos: 0, merah: 0, nyaris: 0, tabrak: 0, lompat: 0, balap: 0, time: 0 }, tip: {}, set: { st: 0, vol: .8, mus: .6 }, played: false });
const mix = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') mix(a[k], b[k]); else if (b[k] !== undefined) a[k] = b[k]; return a; };
// Saat halaman diperbarui di claude.ai, penampil memberi kembali keadaan terakhir lewat claude.hot
const H = window.claude?.hot, hot = await new Promise(r => { if (!H) return r({}); setTimeout(() => r(H.data ?? {}), 2500); try { H.ready ? H.ready(d => r(d ?? {})) : r(H.data ?? {}); } catch { r({}); } });
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, store = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* mode privat: kemajuan hanya selama sesi */ } };
const save = mix(blank(), hot.save || read() || {});
Object.assign(audio, { station: save.set.st ?? 0, vol: save.set.vol ?? .8, mus: save.set.mus ?? .6 });
const G = window.game = new Game(save, store), bar = $('#load b'), txt = $('#load span');
G.reset = () => { try { localStorage.removeItem(KEY); } catch { /* abaikan */ } G.store = () => {}; G.started = false; for (const k in save) delete save[k]; Object.assign(save, blank()); location.reload(); };
const paint = () => new Promise(r => setTimeout(r, 30));
async function boot() {
  try { await document.fonts?.load?.('20px Bungee'); await document.fonts?.load?.('600 20px "Barlow Condensed"'); } catch { /* huruf cadangan */ }
  await G.load(async (f, t) => { bar.style.width = f * 100 + '%'; txt.textContent = t; await paint(); });
  const M = G.M = new Missions(G); G.openMap = () => bigmap(G); G.openPhone = () => phone(G, M); initInput($('#gl'), () => !!G.ui || !G.started); $('#bMap').onclick = () => G.openMap(); $('#bPhone').onclick = () => G.openPhone(); $('#bCar').onclick = () => { if (!G.ui) G.callCar(); };
  requestAnimationFrame(t => G.loop(t)); setInterval(() => { if (G.started && !document.hidden) { save.stat.time += 5; G.dirty = 1; } }, 5000);
  const av = el('div'), lv = el('div'); const dA = () => av.replaceChildren(...LOOKS.map((l, i) => { const c = el('canvas', { width: 160, height: 160 }); face(c, l); return el('button', { type: 'button', class: save.look === i ? 'on' : '', 'aria-label': `Penampilan ${i + 1}`, 'aria-pressed': String(save.look === i), onclick: () => { save.look = i; dA(); } }, c); })), dL = () => lv.replaceChildren(...LV.map(([t, d], i) => el('button', { type: 'button', class: save.lv === i ? 'on' : '', 'aria-pressed': String(save.lv === i), onclick: () => { save.lv = i; dL(); } }, t, el('small', {}, d)))); dA(); dL(); $('#av').append(av); $('#lv').append(lv); $('#nm').value = save.name; $('#load').hidden = true; $('#opts').hidden = false;
  const go = first => { initAudio(); setVol(); sfx('win'); save.name = $('#nm').value.trim().slice(0, 16); save.played = true; G.dirty = 1; G.fade(() => { $('#title').hidden = true; $('#hud').hidden = false; G.camOver = null; G.cam.yaw = G.P.yaw; G.started = true; if (save.done.m8) G.fixBridge(); G.resize(); M.refresh(); if (!save.done.m1) setTimeout(() => M.start(M.main[0]), 900); }); };
  if (save.played) { const b = $('#go2'); b.hidden = false; b.onclick = () => go(false); $('#go').textContent = 'Mulai dari awal'; }
  let sure = false; $('#start').onsubmit = e => { e.preventDefault(); if (save.played && Object.keys(save.done).length && !sure) { sure = true; $('#go').textContent = 'Tekan lagi, kemajuan akan dihapus'; return; } if (save.played) { const keep = { look: save.look, lv: save.lv, set: save.set, name: $('#nm').value }; for (const k in save) delete save[k]; Object.assign(save, blank(), keep); G.chips.forEach(c => { c.got = false; }); G.world.broken = true; } go(true); };
  if (hot.playing) go(false); window.ready = true;
}
try { H?.snapshot?.(() => ({ save, playing: G.started })); } catch { /* abaikan */ }
const fail = e => { console.error(e); $('#load').hidden = false; $('#opts').hidden = true; txt.textContent = /webgl/i.test(String(e?.message)) ? 'Peramban ini belum mendukung WebGL. Coba Chrome, Edge, atau Firefox terbaru, dan aktifkan akselerasi grafis.' : 'Kota gagal dimuat. Muat ulang halaman ini untuk mencoba lagi.'; };
boot().catch(fail);
