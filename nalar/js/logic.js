// Otak soal: semua pembuat dan pemeriksa teka-teki, tanpa DOM, tanpa Three.js.
// lv: 0 = Perintis, 1 = Penjelajah, 2 = Pakar. r: fungsi acak [0,1).

export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function shuffle(r, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const fmt = (n, d = 2) => { const s = (Math.round(n * 10 ** d) / 10 ** d).toString().replace('-', '−').split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); };
export const rp = n => 'Rp' + fmt(Math.round(n), 0);
export const coord = p => `(${fmt(p.x, 1)}, ${fmt(p.y, 1)})`.replace(/(\d),(\d)(?=[^(]*,)/, '$1,$2');
export const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
export const digitSum = n => String(n).split('').reduce((a, c) => a + +c, 0);
export const taxi = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/* ---------- Misi 1: koordinat ---------- */
export function coordMission(lv, r) {
  const ok = p => Math.abs(p.x) <= 4 && Math.abs(p.y) <= 4 && (p.x || p.y);
  for (;;) {
    const p1 = { x: int(r, 1, 3) * (r() < .5 ? -1 : 1), y: int(r, 1, 2) };
    const d = { x: int(r, -4, 4), y: int(r, -4, 4) };
    const p2 = { x: p1.x + d.x, y: p1.y + d.y };
    if (!ok(p1) || !ok(p2) || !d.x || !d.y || taxi(p1, p2) < 3 || taxi(p1, p2) > 6 || !p2.x || !p2.y) continue;
    const arah = (n, a, b) => `${Math.abs(n)} blok ke ${n > 0 ? a : b}`;
    const s1 = { p: p1, text: `Paket 1: antar ke titik ${coord(p1)}.`, hint: [`Angka pertama (x) menunjuk timur-barat. ${p1.x > 0 ? 'Positif berarti ke timur' : 'Negatif berarti ke barat'} dari Titik Nol.`, `Angka kedua (y) = ${p1.y}: ${Math.abs(p1.y)} blok ke utara dari sumbu-x.`, `Pergi ke perpotongan jalan x = ${fmt(p1.x)} dan y = ${fmt(p1.y)}. Perhatikan angka di tepi minimap.`] };
    const s2 = { p: p2, text: `Paket 2: dari ${coord(p1)}, geser ${arah(d.x, 'timur', 'barat')} dan ${arah(d.y, 'utara', 'selatan')}.`, hint: ['Ke timur menambah x, ke barat mengurangi x. Ke utara menambah y, ke selatan mengurangi y.', `x baru = ${fmt(p1.x)} ${d.x < 0 ? '−' : '+'} ${Math.abs(d.x)}, y baru = ${fmt(p1.y)} ${d.y < 0 ? '−' : '+'} ${Math.abs(d.y)}.`, `Tujuannya ${coord(p2)}.`] };
    let s3;
    if (lv === 0) {
      const p3 = { x: -p2.x, y: p2.y };
      if (taxi(p2, p3) < 2) continue;
      s3 = { p: p3, text: `Paket 3: cerminkan ${coord(p2)} terhadap sumbu-y. Jarak ke sumbu tetap, sisinya berganti.`, hint: ['Bayangkan sumbu-y (jalan raya utara-selatan di tengah kota) sebagai cermin.', 'Nilai y tetap, nilai x berganti tanda.', `Tujuannya ${coord(p3)}.`] };
    } else if (lv === 1) {
      const p3 = { x: -p2.x, y: -p2.y };
      if (taxi(p2, p3) < 2 || taxi(p2, p3) > 9) continue;
      s3 = { p: p3, text: `Paket 3: putar titik ${coord(p2)} sejauh 180° mengelilingi Titik Nol.`, hint: ['Memutar 180° memindahkan titik ke sisi yang berseberangan dengan jarak sama dari pusat.', 'Tanda x dan tanda y keduanya berganti.', `Tujuannya ${coord(p3)}.`] };
    } else {
      const p3 = { x: -p2.y, y: p2.x };
      if (taxi(p2, p3) < 2 || !ok(p3)) continue;
      s3 = { p: p3, text: `Paket 3: putar titik ${coord(p2)} sejauh 90° berlawanan arah jarum jam mengelilingi Titik Nol.`, hint: ['Coba dulu dengan titik mudah: (1, 0) diputar 90° berlawanan jarum jam menjadi (0, 1).', 'Aturannya: (x, y) menjadi (−y, x).', `Tujuannya ${coord(p3)}.`] };
    }
    return [s1, s2, s3];
  }
}

/* ---------- Misi 2: gerbang logika ---------- */
export const GATE = { DAN: (a, b) => a && b, ATAU: (a, b) => a || b, XOR: (a, b) => a !== b, TIDAK: a => !a, LURUS: a => a };
// node: {id, in:[ref], opts:[...]}; ref = nama masukan atau id gerbang
export const CIRCUITS = [
  { title: 'Lampu penyeberang', inputs: ['A', 'B'], names: { A: 'tombol ditekan', B: 'mobil sudah berhenti' }, out: 'g1',
    rule: 'Lampu hijau untuk pejalan kaki menyala hanya jika tombol ditekan (A) dan mobil sudah berhenti (B).', target: v => v.A && v.B,
    nodes: [{ id: 'g1', in: ['A', 'B'], opts: ['ATAU', 'DAN', 'XOR'] }],
    hint: ['Baca kata kuncinya: "hanya jika ... dan ...". Berapa syarat yang harus benar bersamaan?', 'Gerbang DAN menyala hanya bila kedua masukan menyala. Gerbang ATAU cukup salah satu.', 'Pasang DAN.'] },
  { title: 'Jalur ambulans', inputs: ['A', 'B', 'C'], names: { A: 'ada ambulans', B: 'giliran hijau', C: 'ada pejalan kaki' }, out: 'g3',
    rule: 'Lampu hijau menyala jika ada ambulans (A), atau jika sudah gilirannya (B) dan tidak ada pejalan kaki (C).', target: v => v.A || (v.B && !v.C),
    nodes: [{ id: 'g1', in: ['C'], opts: ['LURUS', 'TIDAK'] }, { id: 'g2', in: ['B', 'g1'], opts: ['ATAU', 'DAN', 'XOR'] }, { id: 'g3', in: ['A', 'g2'], opts: ['DAN', 'ATAU'] }],
    hint: ['Pecah kalimatnya jadi dua bagian: "ada ambulans" ATAU "(giliran hijau DAN tidak ada pejalan kaki)".', 'Kerjakan dari yang paling dalam. "Tidak ada pejalan kaki" adalah kebalikan C, jadi butuh TIDAK.', 'Dari kiri ke kanan: TIDAK, lalu DAN, lalu ATAU.'] },
  { title: 'Dua arah bergantian', inputs: ['A', 'B'], names: { A: 'arah utara hijau', B: 'arah timur hijau' }, out: 'g4',
    rule: 'Tanda AMAN menyala jika tepat satu arah hijau. Dua-duanya hijau berbahaya, dua-duanya merah bikin macet.', target: v => v.A !== v.B,
    nodes: [{ id: 'g1', in: ['A', 'B'], opts: ['DAN', 'ATAU'] }, { id: 'g2', in: ['A', 'B'], opts: ['ATAU', 'DAN'] }, { id: 'g3', in: ['g2'], opts: ['LURUS', 'TIDAK'] }, { id: 'g4', in: ['g1', 'g3'], opts: ['ATAU', 'DAN'] }],
    hint: ['Tepat satu = "minimal satu" DAN "bukan dua-duanya".', 'Jalur atas mengurus "minimal satu" (ATAU). Jalur bawah mengurus "bukan dua-duanya" (DAN lalu TIDAK).', 'Atas: ATAU. Bawah: DAN lalu TIDAK. Penggabung di kanan: DAN.'] },
];
export function evalCircuit(c, vals, gates) {
  const v = { ...vals };
  for (const n of c.nodes) v[n.id] = !!GATE[gates[n.id]](...n.in.map(k => v[k]));
  return v;
}
export function truthRows(c) {
  const n = c.inputs.length, rows = [];
  for (let i = 0; i < 2 ** n; i++) { const v = {}; c.inputs.forEach((k, j) => { v[k] = !!((i >> (n - 1 - j)) & 1); }); rows.push({ v, want: !!c.target(v) }); }
  return rows;
}
export const circuitOK = (c, gates) => truthRows(c).every(q => evalCircuit(c, q.v, gates)[c.out] === q.want);

/* ---------- Misi 3: rute ---------- */
export function routeMission(lv, r) {
  const n = [3, 4, 5][lv], start = { x: 0, y: 0 };
  for (;;) {
    const pts = [];
    while (pts.length < n) { const p = { x: int(r, -4, 4), y: int(r, -3, 3) }; if ((p.x || p.y) && pts.every(q => taxi(p, q) >= 2) && taxi(p, start) >= 2) pts.push(p); }
    const all = permutations(n).map(o => ({ o, len: routeLen(start, pts, o) })).sort((a, b) => a.len - b.len);
    const best = all[0].len, next = all.find(a => a.len > best)?.len ?? best;
    if (best > [12, 15, 18][lv] || all[all.length - 1].len < best + 5 || all.filter(a => a.len === best).length > 3) continue;
    // jebakan: rute "selalu ke yang terdekat" tidak boleh selalu benar di jenjang atas
    if (lv > 0 && greedyLen(start, pts) <= best) continue;
    return { start, pts, best, limit: best, next };
  }
}
export function permutations(n) { const out = []; const go = (a, rest) => { if (!rest.length) out.push(a); rest.forEach((x, i) => go([...a, x], rest.filter((_, j) => j !== i))); }; go([], [...Array(n).keys()]); return out; }
export const routeLen = (s, pts, o) => o.reduce(([len, at], i) => [len + taxi(at, pts[i]), pts[i]], [0, s])[0];
export function greedyLen(s, pts) { let at = s, left = pts.slice(), len = 0; while (left.length) { left.sort((a, b) => taxi(at, a) - taxi(at, b)); len += taxi(at, left[0]); at = left.shift(); } return len; }

/* ---------- Misi 4: robot ---------- */
// Peta: '.' lantai, '#' tembok, 'o' peti, 'S' mulai, 'T' tujuan. dir: 0 utara, 1 timur, 2 selatan, 3 barat
export const ROBOT = [
  { title: 'Urutan perintah', map: ['.....', '.S.o.', '....#', '...T.', '.....'], dir: 1, max: 9, blocks: ['maju', 'kiri', 'kanan', 'ambil'],
    goal: 'Ambil peti, lalu berhenti di petak hijau.', best: [{ op: 'maju' }, { op: 'maju' }, { op: 'ambil' }, { op: 'kanan' }, { op: 'maju' }, { op: 'maju' }],
    hint: ['Jadilah robotnya. Hitung petak dari robot ke peti, lalu dari peti ke petak hijau.', 'Robot menghadap timur. Sesudah mengambil peti, ia harus berbelok sekali.', 'Maju, maju, ambil, belok kanan, maju, maju.'] },
  { title: 'Perulangan', map: ['.......', '.......', 'Sooooo.', '.......', '.......'], dir: 1, max: 4, blocks: ['maju', 'kiri', 'kanan', 'ambil', 'ulang'],
    goal: 'Ambil 5 peti dengan paling banyak 4 blok perintah.', best: [{ op: 'ulang', n: 5, body: [{ op: 'maju' }, { op: 'ambil' }] }],
    hint: ['Ada bagian yang terjadi berulang-ulang. Apa yang robot lakukan untuk satu peti?', 'Untuk satu peti: maju lalu ambil. Berapa kali itu diulang?', 'Pakai ULANG 5 kali, isinya: maju, ambil.'] },
  { title: 'Perulangan dan belokan', map: ['.......', '.o...o.', '.......', '.......', '.......', '.S...o.', '.......'], dir: 1, max: 6, blocks: ['maju', 'kiri', 'kanan', 'ambil', 'ulang'],
    goal: 'Tiga peti ada di sudut persegi. Ambil semuanya dengan paling banyak 6 blok.', best: [{ op: 'ulang', n: 3, body: [{ op: 'ulang', n: 4, body: [{ op: 'maju' }] }, { op: 'ambil' }, { op: 'kiri' }] }],
    hint: ['Cari pola: tiap sisi persegi dikerjakan dengan cara yang sama.', 'Satu sisi = maju 4 petak, ambil, belok kiri. Bagian "maju 4" juga sebuah perulangan.', 'ULANG 3 kali berisi: ULANG 4 (maju), ambil, belok kiri.'] },
];
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const countBlocks = p => p.reduce((s, b) => s + 1 + (b.body ? countBlocks(b.body) : 0), 0);
export function runRobot(level, prog, limit = 400) {
  const g = level.map.map(s => s.split('')); let x = 0, y = 0, need = 0, target = null;
  g.forEach((row, j) => row.forEach((c, i) => { if (c === 'S') { x = i; y = j; } if (c === 'o') need++; if (c === 'T') target = [i, j]; }));
  let d = level.dir, got = 0, err = null; const log = [];
  const at = (i, j) => g[j]?.[i];
  const exec = (list, path) => { for (let k = 0; k < list.length; k++) { const b = list[k], id = [...path, k];
    if (err || log.length >= limit) return;
    if (b.op === 'ulang') { for (let i = 0; i < b.n && !err; i++) exec(b.body, id); continue; }
    if (b.op === 'maju') { const nx = x + DIRS[d][0], ny = y + DIRS[d][1], c = at(nx, ny); if (c === undefined || c === '#') { err = c === '#' ? 'Robot menabrak tembok.' : 'Robot keluar dari area kerja.'; log.push({ op: 'tabrak', x, y, d, id }); return; } x = nx; y = ny; }
    if (b.op === 'kiri') d = (d + 3) % 4;
    if (b.op === 'kanan') d = (d + 1) % 4;
    if (b.op === 'ambil') { if (at(x, y) === 'o') { g[y][x] = '.'; got++; } else { err = 'Robot mencoba mengambil, tapi tidak ada peti di petak itu.'; log.push({ op: 'kosong', x, y, d, id }); return; } }
    log.push({ op: b.op, x, y, d, id });
  } };
  exec(prog, []);
  if (!err && got < need) err = `Baru ${got} dari ${need} peti yang terambil.`;
  if (!err && target && (x !== target[0] || y !== target[1])) err = 'Peti sudah diambil, tapi robot belum berhenti di petak hijau.';
  const used = countBlocks(prog);
  if (!err && used > level.max) err = `Berhasil, tapi memakai ${used} blok. Batasnya ${level.max}. Cari bagian yang berulang.`;
  return { ok: !err, err, log, got, need, used };
}

/* ---------- Misi 5: plat ---------- */
export const COLORS = { merah: 0xd8342b, biru: 0x2466c9, kuning: 0xf4b71e, putih: 0xf2f2ee, hijau: 0x2c9a5b };
export function plateMission(lv, r) {
  const names = Object.keys(COLORS), N = 7;
  for (;;) {
    const cars = []; const seen = new Set();
    while (cars.length < N) { const n = lv === 0 ? int(r, 12, 99) : int(r, 102, 989); if (seen.has(n)) continue; seen.add(n); cars.push({ n, color: names[cars.length % 5] }); }
    const cs = shuffle(r, cars), t = pick(r, cs), pool = [];
    const add = (text, f, why) => { if (f(t)) pool.push({ text, f, why }); };
    names.forEach(c => add(`Mobilnya bukan ${c}.`, q => q.color !== c, q => `mobil ini ${q.color}`));
    add('Nomornya genap.', q => q.n % 2 === 0, q => `${q.n} ganjil`); add('Nomornya ganjil.', q => q.n % 2 === 1, q => `${q.n} genap`);
    for (const k of [3, 4, 5, 6, 9]) add(`Nomornya habis dibagi ${k}.`, q => q.n % k === 0, q => `${q.n} : ${k} bersisa ${q.n % k}`);
    add(`Jumlah angka-angkanya ${digitSum(t.n)}.`, q => digitSum(q.n) === digitSum(t.n), q => `jumlah angka ${q.n} adalah ${digitSum(q.n)}`);
    if (lv === 0) add('Nomornya bilangan prima.', q => isPrime(q.n), q => `${q.n} bukan bilangan prima`);
    if (lv > 0) { const m = Math.round(t.n / 100) * 100 - 100; if (m > 0) add(`Nomornya lebih dari ${m}.`, q => q.n > m, q => `${q.n} tidak lebih dari ${m}`); }
    if (lv === 2) add(`Jika nomornya dibagi 7, sisanya ${t.n % 7}.`, q => q.n % 7 === t.n % 7, q => `${q.n} : 7 bersisa ${q.n % 7}`);
    const clues = []; let left = cs.slice();
    for (const c of shuffle(r, pool)) { const nx = left.filter(c.f); if (nx.length < left.length && (nx.length > 1 || clues.length >= 2)) { clues.push(c); left = nx; } if (left.length === 1) break; }
    if (left.length !== 1 || clues.length < 3 || clues.length > 4) continue;
    if (!clues.some(c => /dibagi|prima|Jumlah/.test(c.text))) continue;
    // setiap petunjuk harus perlu
    if (clues.some((_, i) => cs.filter(q => clues.every((c, j) => j === i || c.f(q))).length === 1)) continue;
    return { cars: cs, target: cs.indexOf(t), clues };
  }
}

/* ---------- Misi 6: bayangan ---------- */
export function shadowMission(lv) {
  // tongkat 2 m, bayangan tongkat s, bayangan menara L; tinggi H = 2 * L / s
  return [{ stick: 2, s: 1, H: 24, base: 0 }, { stick: 2, s: 2.5, H: 24, base: 0 }, { stick: 2, s: 2.5, H: 24, base: 3 }].map(o => ({ ...o, L: o.H * o.s / o.stick }))[lv];
}

/* ---------- Misi 7: listrik ---------- */
export function powerMission(lv, r) {
  const mk = (sp, sc, wp, wc, a, b, res) => { const base = sp * a + wp * b; return { sp, sc, wp, wc, a, b, res, load: base / (1 + res / 100), need: base, budget: sc * a + wc * b }; };
  const uniq = q => { const s = []; for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12; b++) if (q.sp * a + q.wp * b === q.need && q.sc * a + q.wc * b === q.budget) s.push([a, b]); return s.length === 1; };
  const gen = (reserve) => { for (;;) { const sp = int(r, 2, 4), wp = int(r, 5, 8), sc = int(r, 1, 3), wc = int(r, 4, 7); const a = int(r, 2, 4 + lv * 2), b = int(r, 1, 3 + lv); const q = mk(sp, sc, wp, wc, a, b, reserve); if (sp * wc !== wp * sc && uniq(q) && Number.isInteger(q.load)) return q; } };
  return [{ ...gen(0), name: 'Distrik Kampus' }, { ...gen(0), name: 'Pusat Kota' }, { ...gen(lv === 0 ? 0 : lv === 1 ? 20 : 25), name: 'Dermaga dan Pantai' }];
}

/* ---------- Misi 8: lompat ---------- */
export const G = 10;
export const range = (v, deg) => v * v * Math.sin(2 * deg * Math.PI / 180) / G;
export function jumpMission(lv) {
  const deg = 45, gap = 40, max = 54; // mendarat aman antara gap+4 dan max
  return { deg, gap, min: 44, max, table: [[5, 2.5], [10, 10], [15, 22.5]].slice(0, lv === 2 ? 2 : 3) };
}
export const jumpOK = (j, v) => { const R = range(v, j.deg); return R >= j.min && R <= j.max; };

/* ---------- Misi 9 ---------- */
export const guessSetup = lv => [{ max: 50, tries: 6 }, { max: 100, tries: 7 }, { max: 1000, tries: 10 }][lv];
export const WORDS = ['LOGIKA', 'BINTANG', 'ROKET', 'JEMBATAN', 'NELAYAN', 'GERHANA', 'SAMUDRA', 'KOMPAS', 'PELANGI', 'CAHAYA', 'ROBOTIKA', 'GARUDA'];
export const caesar = (s, k) => s.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 260) % 26 + 65));
export function cipherMission(lv, r) { const word = pick(r, WORDS), k = int(r, 3, [6, 9, 22][lv]); return { word, k, text: caesar(word, k), clue: lv === 0 ? `Setiap huruf digeser ${k} langkah ke depan.` : `Semua huruf digeser sama jauh. Di kota ini, kata yang sah selalu bermakna.` }; }
export function doorMission(lv, r) {
  const N = 3, names = ['Merah', 'Biru', 'Kuning'];
  const mk = i => { const j = int(r, 0, N - 1), neg = r() < .5; const other = pick(r, [0, 1, 2].filter(k => k !== i));
    const kind = lv === 0 ? 0 : int(r, 0, 1);
    if (kind === 0) return { text: `Kunci ${neg ? 'tidak ada' : 'ada'} di pintu ${names[j]}.`, f: s => (s === j) !== neg };
    return { text: neg ? `Kunci ada di pintu ini atau di pintu ${names[other]}.` : `Kunci tidak ada di pintu ini dan tidak ada di pintu ${names[other]}.`, f: s => neg ? (s === i || s === other) : (s !== i && s !== other) }; };
  for (;;) {
    const st = [mk(0), mk(1), mk(2)], t = lv === 0 ? 1 : int(r, 1, 2);
    if (new Set(st.map(s => s.text)).size < 3) continue;
    const sol = [0, 1, 2].filter(s => st.filter(q => q.f(s)).length === t);
    if (sol.length === 1) return { names, st, trueCount: t, answer: sol[0], table: [0, 1, 2].map(s => st.map(q => q.f(s))) };
  }
}

/* ---------- Gerbang Fakta (saat dikejar) ---------- */
export function factGate(lv, r) {
  const T = [];
  const wrong = (n, d) => { const k = pick(r, d) * (r() < .5 ? -1 : 1); return n + k > 0 ? n + k : n + Math.abs(k); };
  T.push(() => { const a = int(r, 6, 9 + lv * 4), b = int(r, 4, 9); return [`${a} × ${b} = ${a * b}`, `${a} × ${b} = ${wrong(a * b, [2, a, 4])}`, `${a} × ${b} = ${a * b}`]; });
  T.push(() => { const p = pick(r, [10, 20, 25, 50, 75]), n = int(r, 2, 9) * 40, v = n * p / 100; return [`${p}% dari ${n} = ${v}`, `${p}% dari ${n} = ${wrong(v, [4, 10, 20])}`, `${p}% dari ${n} = ${n} × ${p} : 100 = ${v}`]; });
  T.push(() => { const [a, b, c, d] = pick(r, [[1, 2, 1, 3], [2, 3, 1, 2], [3, 4, 2, 3], [2, 5, 1, 4], [3, 5, 1, 2], [5, 6, 3, 4]]); return [`${a}/${b} > ${c}/${d}`, `${a}/${b} < ${c}/${d}`, `samakan penyebut: ${a * d}/${b * d} dan ${c * b}/${b * d}`]; });
  T.push(() => { const p = pick(r, [23, 29, 31, 37, 41, 43, 47, 53]), c = pick(r, [21, 27, 33, 39, 49, 51, 57, 91]); let f = 3; while (c % f) f++; return [`${p} prima`, `${c} prima`, `${c} = ${f} × ${c / f}, jadi bukan prima`]; });
  if (lv >= 1) {
    T.push(() => { const v = pick(r, [5, 10, 15, 20, 25]); return [`${v} m/s = ${v * 3.6} km/jam`, `${v} m/s = ${v * 6} km/jam`, `kalikan 3,6: ${v} × 3,6 = ${fmt(v * 3.6)}`]; });
    T.push(() => { const n = int(r, 5, 15), b = n.toString(2), w = (n ^ 2).toString(2); return [`${b}₂ = ${n}`, `${w}₂ = ${n}`, `${b} biner bernilai ${n}`]; });
    T.push(() => { const a = int(r, 3, 12), b = -int(r, 3, 12); return [`${a} + (−${-b}) = ${fmt(a + b)}`, `${a} + (−${-b}) = ${fmt(a - b)}`, `menambah bilangan negatif sama dengan mengurangi: ${fmt(a + b)}`]; });
  }
  if (lv >= 2) {
    T.push(() => { const a = int(r, 2, 5), x = int(r, 2, 9), b = int(r, 1, 9); return [`${a}x + ${b} = ${a * x + b} → x = ${x}`, `${a}x + ${b} = ${a * x + b} → x = ${x + pick(r, [1, 2])}`, `x = (${a * x + b} − ${b}) : ${a} = ${x}`]; });
    T.push(() => { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return [`√(${a}²+${b}²) = ${c}`, `√(${a}²+${b}²) = ${a + b}`, `${a * a} + ${b * b} = ${c * c}, akarnya ${c}`]; });
  }
  const [good, bad, why] = pick(r, T)().map(s => s.replace(/(\d)\.(\d)/g, '$1,$2')); const c = r() < .5 ? 0 : 1;
  return { text: c ? [bad, good] : [good, bad], correct: c, why };
}

/* ---------- Balap Pola ---------- */
export function pattern(lv, r) {
  const K = [];
  K.push(() => { const a = int(r, 1, 12), d = int(r, 3, 9); return [i => a + d * i, `selalu ditambah ${d}`]; });
  K.push(() => { const d = int(r, 3, 7), a = int(r, 50, 80); return [i => a - d * i, `selalu dikurangi ${d}`]; });
  K.push(() => { const a = int(r, 1, 4), q = int(r, 2, 3); return [i => a * q ** i, `selalu dikali ${q}`]; });
  if (lv >= 1) {
    K.push(() => { const a = int(r, 1, 6); return [i => a + i * (i + 1) / 2, 'penambahnya naik 1 tiap langkah']; });
    K.push(() => { const c = int(r, 0, 5); return [i => (i + 1) ** 2 + c, c ? `bilangan kuadrat ditambah ${c}` : 'bilangan kuadrat']; });
    K.push(() => { const a = int(r, 1, 4), b = int(r, 2, 6); const f = [a, b]; for (let i = 2; i < 8; i++) f.push(f[i - 1] + f[i - 2]); return [i => f[i], 'tiap suku = jumlah dua suku sebelumnya']; });
  }
  if (lv >= 2) {
    K.push(() => { const a = int(r, 1, 3); const f = [a]; for (let i = 1; i < 8; i++) f.push(f[i - 1] * 2 + 1); return [i => f[i], 'dikali 2 lalu ditambah 1']; });
    K.push(() => { const a = int(r, 2, 6), b = int(r, 20, 30), d = int(r, 2, 4); return [i => i % 2 ? b - d * (i >> 1) : a + d * (i >> 1), 'dua pola berselang-seling']; });
  }
  const [f, rule] = pick(r, K)(), n = rule.startsWith('dua') ? 5 : 4, seq = [...Array(n).keys()].map(f), ans = f(n);
  const opts = new Set([ans]); const step = Math.abs(ans - seq[n - 1]) || 2;
  const cand = shuffle(r, [ans + 1, ans - 1, ans + 2, ans + step, seq[n - 1] + Math.max(1, Math.round(step / 2)), ans - 2, ans + 10]);
  for (const c of cand) { if (opts.size < 3 && c > 0 && !seq.includes(c)) opts.add(c); }
  let k = 3; while (opts.size < 3) opts.add(ans + k++);
  return { seq, ans, opts: shuffle(r, [...opts]), rule };
}

/* ---------- Misi sampingan ---------- */
export function rideMission(lv, r, dist) { // dist dalam meter
  const slack = [8, 9.5, 11][lv]; let t = Math.max(12, Math.round(dist / slack)); const v = dist / t;
  const need = Math.ceil(v * 10) / 10, kmh = lv > 0;
  // pilih waktu supaya kecepatan rapi
  for (let k = 0; k < 8; k++) { if (Number.isInteger(dist / (t + k) * 2)) { t += k; break; } }
  const ms = dist / t, ans = kmh ? ms * 3.6 : ms, u = kmh ? 'km/jam' : 'm/s';
  const o = [ans, kmh ? ms : ans * 2, ans * (kmh ? 1.5 : .5), dist / 10 / (kmh ? 1 : 2)].map(q => Math.round(q * 10) / 10);
  const set = [...new Set(o)]; while (set.length < 4) set.push(Math.round((ans + set.length * 3) * 10) / 10);
  return { dist, t, ms, ans: Math.round(ans * 10) / 10, unit: u, opts: shuffle(r, set.slice(0, 4)), need,
    hint: ['Kecepatan rata-rata = jarak dibagi waktu.', `${fmt(dist)} m : ${t} s = ${fmt(ms)} m/s.${kmh ? ' Sekarang ubah ke km/jam.' : ''}`, kmh ? `Kalikan 3,6: ${fmt(ms)} × 3,6 = ${fmt(ans, 1)} km/jam.` : `Jawabannya ${fmt(ans, 1)} m/s.`] };
}
export const RECIPES = [
  { name: 'Es cendol', items: [['tepung beras', 'g', 50], ['santan', 'ml', 100], ['gula merah', 'g', 40]] },
  { name: 'Nasi goreng', items: [['nasi', 'g', 200], ['telur', 'butir', 1], ['kecap', 'ml', 15]] },
  { name: 'Klepon', items: [['tepung ketan', 'g', 60], ['kelapa parut', 'g', 25], ['gula merah', 'g', 20]] },
  { name: 'Teh tarik', items: [['teh', 'ml', 120], ['susu kental', 'ml', 30], ['gula', 'g', 10]] },
];
export function recipeMission(lv, r) {
  const R = pick(r, RECIPES), from = lv === 0 ? 2 : pick(r, [2, 4]), to = lv === 0 ? pick(r, [4, 6, 8]) : lv === 1 ? pick(r, [6, 10, 12]) : pick(r, [7, 9, 11, 15]);
  return { name: R.name, from, to, items: R.items.map(([n, u, q]) => { const ans = q * to; return { n, u, base: q * from, ans, step: q, max: Math.ceil(to * 1.6) * q }; }),
    hint: ['Cari dulu takaran untuk 1 porsi.', `1 porsi = takaran resep dibagi ${from}. Lalu kalikan ${to}.`, `Semua bahan dikalikan ${to}/${from} = ${fmt(to / from)}.`] };
}
// Timbangan: jawaban selalu yang paling merugikan pemain, jadi strategi yang menentukan, bukan hoki.
export const scaleSetup = lv => [{ n: 6, w: 2 }, { n: 9, w: 2 }, { n: 12, w: 3 }][lv];
export function weigh(cands, left, right) { // koin palsu lebih ringan
  const L = cands.filter(c => left.includes(c)), R = cands.filter(c => right.includes(c)), O = cands.filter(c => !left.includes(c) && !right.includes(c));
  const best = [['kiri', L], ['kanan', R], ['imbang', O]].sort((a, b) => b[1].length - a[1].length)[0];
  return { result: best[0], cands: best[1] };
}
export const RIVER = { who: ['musang', 'ayam', 'padi'], bad: [['musang', 'ayam'], ['ayam', 'padi']] };
export const riverDanger = side => RIVER.bad.find(([a, b]) => side.includes(a) && side.includes(b)) || null;
export function riverSolve() { // BFS, dipakai untuk uji dan petunjuk
  const key = s => s.boat + s.left.slice().sort().join(); const q = [{ left: RIVER.who.slice(), boat: 0, path: [] }], seen = new Set([key(q[0])]);
  while (q.length) { const s = q.shift(); if (!s.left.length && s.boat) return s.path; const here = s.boat ? RIVER.who.filter(w => !s.left.includes(w)) : s.left;
    for (const c of [null, ...here]) { const left = c ? (s.boat ? [...s.left, c] : s.left.filter(w => w !== c)) : s.left; const alone = s.boat ? RIVER.who.filter(w => !left.includes(w)) : left; if (riverDanger(alone)) continue; const n = { left, boat: 1 - s.boat, path: [...s.path, c] }; if (!seen.has(key(n))) { seen.add(key(n)); q.push(n); } } }
}
export function gearMission(lv, r) {
  const T = [12, 16, 20, 24, 30, 36, 40, 48, 60];
  for (;;) { const a = pick(r, T), b = pick(r, T), k = b / a; if (a === b) continue; if (lv === 0 ? ![2, 3].includes(k) : lv === 1 ? ![1.5, 2.5, 3, .5].includes(k) : ![1.25, 1.5, .8, 2.5, .75].includes(k)) continue;
    const want = k; const opts = shuffle(r, T.filter(t => t !== b && t !== a)).slice(0, 4).concat(b);
    if (opts.filter(t => t / a === want).length !== 1) continue;
    return { a, b, k: want, opts: opts.sort((x, y) => x - y), text: want > 1 ? `Roda harus berputar 1 kali setiap motor berputar ${fmt(want)} kali, supaya kuat menanjak.` : `Roda harus berputar ${fmt(1 / want)} kali setiap motor berputar 1 kali, supaya kencang.`,
      hint: ['Gigi yang bertemu jumlahnya sama. Roda bergigi lebih banyak berputar lebih lambat.', `Putaran motor : putaran roda = gigi roda : ${a}.`, `Gigi roda = ${a} × ${fmt(want)} = ${b}.`] }; }
}
