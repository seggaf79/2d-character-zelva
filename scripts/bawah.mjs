// Badan bawah untuk "tubuh": "penuh": bawahan, kaki, alas kaki, dan telapak tangan lepas.
// Lantai ada di y=900. Tokoh dewasa yang berdiri memakai koordinat yang sama dengan setengah badan.
import { T, hal, limb, garis, gores, benda, jari } from './tinta.mjs';
import { campur, gelapkan, motif } from './kain.mjs';
const C = 361, LANTAI = 900, LEBAR = { kurus: .9, sedang: 1, gemuk: 1.13, anak: .78 };
export const BAWAHAN = ['celana', 'pendek', 'rok', 'rokPendek', 'sarung', 'jarik', 'terusan'];
export const ALAS = ['sepatu', 'pantofel', 'boot', 'selop', 'sandal', 'nyeker'];
export const SIKAP = ['berdiri', 'santai', 'jalan', 'lari', 'lompat', 'duduk'];

/** Isi bagian yang tidak ditulis di data supaya badan penuh selalu lengkap dan serasi. */
export function lengkapi(o) {
  const j = o.baju.jenis, anak = o.badan === 'anak', p = o.g === 'P';
  const jenis = o.bawahan?.jenis ?? (j === 'daster' ? 'terusan' : j === 'kebaya' ? 'jarik' : anak ? 'pendek' : p && o.kain ? 'rok' : 'celana');
  const bawaan = { terusan: o.baju.warna, jarik: '#8a5434', sarung: '#3f6f5a', rok: '#4a4668', rokPendek: '#4a4668', pendek: '#8a6a44', celana: { dinas: '#5f5136', putih: '#2b3c66', jas: o.baju.warna, jaket: '#3a3f58' }[j] ?? '#3f4a6b' }[jenis];
  const hias = { jarik: { motif: 'batik', warnaMotif: '#e8b45a' }, sarung: { motif: 'kotak', warnaMotif: '#f3e6c8' } }[jenis];
  const kaki = o.kaki ?? 'berdiri', gerak = ['jalan', 'lari'].includes(kaki);
  return { ...o, penuh: true, kaki, fase: o.fase ?? (gerak ? .02 : 0), pose: o.pose ?? (gerak ? 'ayun' : kaki === 'lompat' ? 'sorak' : 'turun'), tinggi: o.tinggi ?? (anak ? .82 : 1),
    alas: o.alas ?? (j === 'jas' || j === 'dinas' ? 'pantofel' : ['kebaya', 'daster'].includes(j) ? 'selop' : ['sarung', 'jarik'].includes(jenis) ? 'sandal' : 'sepatu'),
    bawahan: { warna: bawaan, ...(o.bawahan?.warna && !o.bawahan.motif ? {} : hias), ...o.bawahan, jenis }, goyang: gerak ? 14 * Math.sin((o.fase ?? .02) * 2 * Math.PI) : 0 };
}
/** Badannya menoleh, bukan hanya kepalanya. */
export const miring = (o) => o.arahBadan === 'serong' || o.arahBadan === 'samping';
const pendekan = (o) => (o.badan === 'anak' ? 34 : 0);
/** y ujung bawah baju. */
export const ujungBaju = (o) => (!o.penuh ? 545 : o.bawahan.jenis === 'terusan' && !(o.kaki === 'duduk' && miring(o)) ? (o.kaki === 'duduk' ? 764 : 808) - pendekan(o) * 2 : (o.kaki === 'duduk' ? 556 : 578) - pendekan(o));

/** Telapak tangan lepas. p = pergelangan, d = arah jari (satuan), s = sisi badan. Jempol selalu di sisi dalam badan. */
export function tanganLepas(p, d, s, jenis, kulit, kuku) {
  let t = [-d[1], d[0]]; if (t[0] * s > 0 || (Math.abs(t[0]) < .3 && t[1] > 0)) t = [-t[0], -t[1]];   // t menunjuk ke jempol
  if (jenis === 'jempol' && t[1] > 0) t = [-t[0], -t[1]];
  const m = ([a, b]) => [p[0] + t[0] * a + d[0] * b, p[1] + t[1] * a + d[1] * b], rim = s > 0 ? 2.2 : 0, J = (q, w) => jari(q.map(m), w, kulit, rim);
  const telapak = benda(hal([[14, -4], [20, 12], [19, 32], [8, 40], [-10, 39], [-20, 30], [-19, 10], [-14, -4]].map(m)), kulit, { w: 2, rim });
  const ujung = (q) => (kuku ? q.map((n) => { const [x, y] = m(n); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${kuku}"/>`; }).join('') : '');
  if (jenis === 'buka') return J([[-14, 30], [-21, 46], [-27, 60]], [12, 11, 8.6]) + J([[-5, 34], [-8, 54], [-10, 72]], [13, 12, 9.4]) + J([[5, 34], [6, 56], [7, 75]], [13, 12, 9.4]) + J([[14, 32], [19, 50], [23, 67]], [13, 12, 9.4]) + J([[12, 10], [28, 20], [38, 36]], [16, 14, 10]) + telapak + gores([[-10, 20], [2, 15], [14, 22]].map(m), 1.7) + gores([[15, 8], [6, 16], [4, 28]].map(m), 1.6) + ujung([[-26, 58], [-10, 69], [7, 72], [22, 64]]);
  if (jenis === 'tunjuk') return J([[11, 32], [13, 54], [14, 76]], [14, 13, 10]) + telapak + [[-15, 30], [-6, 34], [3, 35]].map(([a, b]) => J([[a, b + 7], [a, b - 4], [a + 1, b - 12]], [12.6, 12, 11])).join('') + J([[17, 8], [17, 21], [2, 27]], [15, 13.6, 11]) + ujung([[14, 73]]);
  if (jenis === 'jempol') return J([[14, 12], [30, 16], [50, 14]], [17, 16, 12]) + telapak + [[-14, 32], [-5, 36], [4, 36], [13, 33]].map(([a, b]) => J([[a, b + 6], [a, b - 5], [a, b - 14]], [12.4, 12, 11])).join('') + ujung([[47, 14]]);
  if (jenis === 'kepal') return telapak + [[-14, 32], [-5, 36], [4, 36], [13, 33]].map(([a, b]) => J([[a, b + 6], [a, b - 5], [a, b - 14]], [12.4, 12, 11])).join('') + J([[18, 8], [16, 20], [0, 25]], [15, 13.4, 11]);
  return J([[-13, 28], [-15, 42], [-12, 54]], [12, 11.4, 9]) + J([[-5, 32], [-6, 49], [-3, 63]], [13, 12.2, 9.6]) + J([[4, 32], [4, 50], [6, 64]], [13, 12.2, 9.6]) + J([[13, 30], [14, 46], [14, 59]], [13, 12.2, 9.6]) + telapak + J([[14, 8], [25, 22], [24, 38]], [15, 13.4, 10]) + gores([[-8, 30], [-7, 36], [-7, 41]].map(m), 1.6) + gores([[3, 32], [3, 38], [3, 43]].map(m), 1.6) + ujung([[-12, 52], [-3, 60], [6, 61], [14, 56]]);
}

/** Alas kaki dari samping. a = mata kaki, s = arah ujung (1 kanan, -1 kiri), r = derajat miring, z = pendekkan untuk kaki serong. Telapak 45 di bawah a. */
function kakiAlas(o, a, s, r = 0, z = 1) {
  const c = o.warnaAlas ?? { sepatu: '#c9473a', pantofel: '#3a2a2a', boot: '#5a4632', selop: '#b8893a', sandal: '#7a4a30', nyeker: o.kulit }[o.alas], K = o.kulit, R = r * Math.PI / 180, cs = Math.cos(R), sn = Math.sin(R), rim = 3.4;
  const m = ([x, y]) => { const X = x * z, q = [X * cs - y * sn, X * sn + y * cs]; return [a[0] + s * q[0], a[1] + q[1]]; };
  const P = (l) => hal(l.map(m)), L = (l, w, k) => gores(l.map(m), w, k), jalur = (l) => 'M' + l.map((q) => m(q).map((n) => n.toFixed(1)).join(',')).join('L');
  const sol = (w = '#f3e6c8', y0 = 33) => benda(P([[-32, y0 - 2], [-10, y0], [30, y0], [64, y0 - 1], [74, y0 + 4], [70, 44], [30, 45], [-28, 45], [-36, 40]]), w, { w: 2.1, rim: 0 });
  const kulitKaki = () => benda(P([[-24, -26], [-27, 4], [-31, 26], [-24, 37], [20, 38], [56, 38], [68, 32], [62, 21], [40, 13], [24, 0], [23, -26]]), K, { w: 2.1, rim });
  const jariKaki = () => [[63, 27, 8], [55, 23, 6.6], [47, 19.6, 6]].map(([x, y, w]) => L([[x - w, y + 9], [x - w + 1, y + 2], [x - w * .3, y - 3]], 1.7)).join('');
  if (o.alas === 'nyeker') return kulitKaki() + jariKaki() + L([[-22, 22], [-16, 27], [-8, 26]], 1.6);
  if (o.alas === 'sandal') return sol(gelapkan(c, .25), 34) + kulitKaki() + jariKaki() + garis(jalur([[50, 20], [28, 14], [8, 36]]), 9) + garis(jalur([[50, 20], [28, 14], [8, 36]]), 5.6, c) + garis(jalur([[50, 20], [40, 37]]), 8) + garis(jalur([[50, 20], [40, 37]]), 4.8, c);
  if (o.alas === 'selop') return sol(gelapkan(c, .4), 35) + kulitKaki() + benda(P([[16, 38], [18, 14], [32, 6], [56, 15], [71, 28], [68, 38]]), c, { w: 2.2, rim, isi: '' }) + L([[26, 14], [32, 24], [30, 34]], 1.7);
  if (o.alas === 'boot') return sol('#2b2430') + benda(P([[-28, -52], [-28, -10], [-34, 22], [-30, 36], [20, 37], [62, 37], [72, 28], [64, 14], [40, 8], [27, -8], [28, -52]]), c, { w: 2.4, rim: 4, tik: 6, kotak: [a[0] - 20, a[1] - 40, a[0] + 20, a[1] + 26], pj: 6 }) + L([[-27, -38], [0, -34], [27, -38]], 2.2) + L([[24, 2], [14, 8], [2, 6]], 2) + L([[30, 12], [22, 19], [10, 18]], 1.8);
  if (o.alas === 'pantofel') return sol('#2b2430', 35) + benda(P([[-25, -4], [-33, 20], [-30, 37], [20, 38], [62, 38], [73, 31], [64, 20], [38, 14], [24, 0]]), c, { w: 2.4, rim }) + L([[24, 2], [30, 16], [26, 36]], 1.9, campur(c, '#ffe6b0', .35)) + L([[50, 21], [60, 23], [66, 28]], 2.4, campur(c, '#ffffff', .5));
  return sol() + benda(P([[-26, -12], [-34, 14], [-31, 35], [20, 37], [60, 37], [71, 30], [62, 15], [38, 7], [25, -12]]), c, { w: 2.4, rim, tik: 5, kotak: [a[0] - 26, a[1], a[0] + 30, a[1] + 26], pj: 5 }) + benda(P([[52, 37], [50, 22], [58, 15], [67, 21], [73, 32], [66, 37]]), '#f3e6c8', { w: 1.9, rim: 0 }) + [[24, -2], [32, 5], [40, 10]].map(([x, y]) => garis(jalur([[x, y], [x - 11, y + 9]]), 5) + garis(jalur([[x, y], [x - 11, y + 9]]), 2.8, '#f3e6c8')).join('') + L([[-22, 0], [-26, 14], [-22, 28]], 1.9);
}
/** Seberapa jauh ujung atau tumit turun saat telapak miring r derajat. */
const turunMiring = (r) => { const R = Math.abs(r) * Math.PI / 180; return Math.max(0, (r > 0 ? 72 : 34) * Math.sin(R) - 45 * (1 - Math.cos(R))); };
/** Lutut di antara pinggul dan mata kaki; b = arah tekuk (1 ke kanan). */
function lutut(p, a, l1, l2, b) { const dx = a[0] - p[0], dy = a[1] - p[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .5), u = [dx / Math.hypot(dx, dy), dy / Math.hypot(dx, dy)], x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return [p[0] + u[0] * x + b * u[1] * h, p[1] + u[1] * x - b * u[0] * h]; }

/** Lengkung lutut di balik kain orang yang duduk. */
export const pangkuan = (k, y) => [-1, 1].map((s) => gores([[C + s * 112 * k, y - 26], [C + s * 78 * k, y - 2], [C + s * 36 * k, y - 14]], 3) + gores([[C + s * 104 * k, y + 22], [C + s * 98 * k, y + 60], [C + s * 102 * k, y + 96]], 2.2)).join('') + gores([[C, y - 40], [C + 4, y + 20], [C - 2, y + 84]], 3);

/** Kaki, bawahan, dan alas. Hasil: belakang (bangku), kaki (di bawah baju), tempatkan(isi) menaruh tokoh di lantai. */
export function bawah(o) {
  const k = LEBAR[o.badan ?? 'sedang'], pd = pendekan(o), Y = 578 - pd, f = o.fase, { jenis, warna: c, motif: mo, warnaMotif: wm = '#fff1cf' } = o.bawahan, K = o.kulit, q = o.kaki, L1 = 132 - pd, L2 = 140 - pd, pin = Y + 8, tb = .94 + .06 * k;
  const berkain = ['rok', 'rokPendek', 'sarung', 'jarik', 'terusan'].includes(jenis), sempit = jenis === 'jarik' || jenis === 'sarung', tumit = pin + L1 + L2 - 3;
  // tiap kaki: [pinggul, lutut, mata kaki, arah ujung, miring, pendek ujung], urut dari yang paling belakang
  let kk, lantai = tumit + 45, naik = 0; const mr = miring(o), sp = o.arahBadan === 'samping', hp = sp ? 9 : mr ? 24 : 34;
  if (q === 'jalan' || q === 'lari') {
    const A = (q === 'lari' ? 92 : 64) * (sempit ? .6 : 1) * (pd ? .75 : 1), H = q === 'lari' ? 74 : 34, langkah = (u, h) => { u = ((u % 1) + 1) % 1; const maju = u < .5, v = maju ? u * 2 : u * 2 - 1, x = maju ? A * (1 - 2 * v) : -A * Math.cos(v * Math.PI), y = maju ? 0 : -H * Math.sin(v * Math.PI), r = maju ? (v < .16 ? -16 * (1 - v / .16) : v > .7 ? 26 * (v - .7) / .3 : 0) : 26 * (1 - v) * (q === 'lari' ? 2 : 1) - 16 * v; const p = [C + h * k, pin], a = [C + h * .5 + x + (q === 'lari' ? -8 : 0), tumit + y - turunMiring(r)]; return [p, lutut(p, a, L1, L2, 1), a, 1, r, 1]; };
    kk = [langkah(f + .5, hp), langkah(f, -hp)]; naik = (q === 'lari' ? 16 : 7) * Math.abs(Math.sin(f * 2 * Math.PI)) - (q === 'lari' ? 12 : 7); }
  else if (mr && q === 'lompat') { kk = [[1, 96, 150, 14], [-1, -64, 172, 38]].map(([s, dx, dy, r]) => { const p = [C + s * hp * k, pin], a = [C + dx * (sempit ? .4 : pd ? .75 : 1), pin + dy - pd]; return [p, sempit ? [(p[0] + a[0]) / 2, (p[1] + a[1]) / 2] : lutut(p, a, L1, L2, 1), a, 1, r, 1]; }); naik = 58; }
  else if (mr && q === 'duduk') { const maju = (sp ? 126 : 92) - pd * .8; kk = [1, -1].map((s) => { const p = [C - 14 + s * hp * k * .8, pin], l = [p[0] + maju + (s > 0 ? 8 : 0), pin + (sp ? 8 : 20)]; return [p, l, [l[0] + (s > 0 ? 6 : -4), pin + 14 + L2], 1, 0, sp ? 1 : .9]; }); lantai = pin + 14 + L2 + 45; }
  else if (mr) { const sm = q === 'santai' && !sempit ? 1 : 0; kk = [[[C + hp * k, pin], 1], [[C - hp * k, pin], 0]].map(([p, jauh]) => { const a = [p[0] + (jauh ? (sp ? 10 : 4) + sm * 44 : 0), tumit]; return [p, sm && jauh ? lutut(p, a, L1 + 6, L2 + 6, 1) : [(p[0] + a[0]) / 2 + 3, pin + L1], a, 1, 0, sp ? 1 : .9]; }); }
  else if (q === 'lompat') { kk = [[-1, 0], [1, 26]].map(([s, dy]) => { const p = [C + s * 50 * k, pin], a = [C + s * (s > 0 ? 100 : 84) * k, pin + 176 - pd + dy]; return [p, lutut(p, a, L1, L2, s), a, s, s > 0 ? 24 : 34, .95]; }); naik = 58; lantai = tumit + 45; }
  else if (q === 'duduk') { kk = [-1, 1].map((s) => { const l = [C + s * 80 * k, pin + 58]; return [[C + s * 54 * k, pin - 2], l, [C + s * 74 * k, l[1] + L2], s, 0, .72]; }); lantai = pin + 58 + L2 + 45; }
  else if (q === 'santai') { const p = [C + 50 * k, pin], a = [C + 92 * k, tumit]; kk = [[[C - 48 * k, pin], [C - 50 * k, pin + L1], [C - 46 * k, tumit], -1, 0, .78], [p, lutut(p, a, L1 + 5, L2 + 5, 1), a, 1, 0, .95]]; }
  else kk = [-1, 1].map((s) => [[C + s * 50 * k, pin], [C + s * (sempit ? 46 : 54) * k, pin + L1], [C + s * (sempit ? 42 : 52) * k, tumit], s, 0, .8]);

  const kotak = (l, w) => { const xs = l.map((n) => n[0]), ys = l.map((n) => n[1]); return [Math.min(...xs) - w, Math.min(...ys), Math.max(...xs) + w, Math.max(...ys)]; };
  const tungkai = (l, w, warna, belakang, tikan = 14, u = 'flat') => { const kt = kotak(l, w[0] * .5); return benda(limb(l, w, 'round', u), belakang ? gelapkan(warna, .16) : warna, { w: 2.4, rim: belakang ? 0 : 5, tik: tikan, kotak: kt, sudut: 82, pj: 8, bayang: limb(l.map(([x, y], i) => [x - w[i] * .62, y]), w.map((n) => n * .8), 'flat', 'flat'), isi: mo && !berkain && warna === c ? motif(mo, wm, kt, 12) : '' }); };
  const di = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  // paha orang duduk: gumpalan lebar yang menutup lutut
  const paha = (l, s, warna, w) => benda(hal([[C + s * 6, Y - 30], [C + s * 70 * k, Y - 34], [l[0] + s * w, l[1] - 52], [l[0] + s * (w + 3), l[1] - 8], [l[0] + s * (w - 12), l[1] + 26], [l[0] - s * 4, l[1] + 33], [l[0] - s * (w - 6), l[1] + 22], [l[0] - s * (w + 4), l[1] - 12]]), warna, { w: 2.4, rim: 5, tik: 7, kotak: [l[0] - 34, l[1] - 50, l[0] + 34, l[1] + 10], sudut: 84, isi: mo ? motif(mo, wm, [l[0] - 70, Y - 40, l[0] + 70, l[1] + 40], 7) : '' }) + gores([[l[0] - 24, l[1] + 8], [l[0], l[1] + 17], [l[0] + 24, l[1] + 7]], 2.6);
  const satu = ([p, l, a, s, r, z], i) => {
    const bl = i === 0 && (mr || q === 'jalan' || q === 'lari'), boot = o.alas === 'boot', kulit = tungkai([di(p, l, .5), l, a], [62 * tb, 50 * tb, 38], K, bl, o.g === 'L' && !pd ? 10 : 0), sp = kakiAlas(o, a, s, r, z);
    const kaus = o.alas === 'sepatu' && (berkain || jenis === 'pendek' || o.kaus) ? benda(limb([di(l, a, .74), a], [43, 42], 'flat', 'flat'), o.kaus ?? '#f6efdf', { w: 2, rim: 0 }) : '';
    if (berkain) return kulit + kaus + sp;
    if (q === 'duduk' && !mr) return (jenis === 'pendek' ? kulit + kaus + sp : boot ? tungkai([l, di(l, a, .7)], [74 * tb, 62 * tb], c) + sp : sp + tungkai([l, di(l, a, .97)], [74 * tb, 60 * tb], c)) + paha(l, s, c, 50 * tb * (.9 + .1 * k));
    if (jenis === 'pendek') return kulit + kaus + sp + tungkai([p, di(p, l, .55), di(p, l, .93)], [104 * k, 92 * tb, 88 * tb], c, bl, 8);
    const ujung = di(l, a, boot ? .68 : .97), cl = tungkai([p, l, ujung], [104 * k, 76 * tb, (boot ? 60 : 58) * tb], c, bl), v = [a[0] - l[0], a[1] - l[1]], n = Math.hypot(...v), t = [-v[1] / n, v[0] / n], w = 29 * tb;
    const lipat = gores([[l[0] - 26, l[1] - 5], [l[0] - 6, l[1] + 3], [l[0] + 14, l[1] - 2]], 2.4) + gores([[l[0] - 20, l[1] + 13], [l[0] - 2, l[1] + 17], [l[0] + 10, l[1] + 12]], 1.9), kelim = boot ? '' : gores([[ujung[0] - t[0] * w - v[0] / n * 11, ujung[1] - t[1] * w - v[1] / n * 11], [ujung[0] - v[0] / n * 8, ujung[1] - v[1] / n * 8], [ujung[0] + t[0] * w - v[0] / n * 11, ujung[1] + t[1] * w - v[1] / n * 11]], 1.8);
    return boot ? cl + lipat + sp : sp + cl + lipat + kelim;
  };
  let isi = kk.map(satu).join('');
  if (!berkain && !mr && !['jalan', 'lari'].includes(q)) isi += gores([[C, Y - 6], [C + 2, Y + 24], [C - 1, Y + 50]], 2.6);
  if (berkain && mr && q === 'duduk') {
    // kain mengikuti paha yang mendatar lalu jatuh dari lutut
    const te = jenis === 'terusan', hx = C - 14, [kx, ky] = kk[1][1], jx = kk[0][1][0], ay = kk[1][2][1], pdk = jenis === 'rokPendek';
    const bw = pdk ? [[kx - 34, ky + 46], [kx + 20, ky + 46]] : [[kx - 48, ky + 52], [kx - 50, ay - 44], [kx - 4, ay - 34], [jx + 34, ay - 42]];
    // gamis: satu bentuk dengan badannya, digambar oleh badanarah.mjs
    if (te) o.gaun = { titik: [sp ? [hx + 74 * k, Y - 22] : [C + 100 * k, Y - 34], [jx + 28, ky - 34], [jx + 42, ky + 14], ...[...bw].reverse(), [hx - 48 * k, pin + 50], [hx - 66 * k, Y + 22]], bawah: ay, lipat: gores([[hx + 10, Y + 10], [kx - 30, ky - 10], [kx + 24, ky + 6]], 2.6) + gores([[kx + 20, ky + 16], [kx + 12, ky + 60], [kx + 18, ay - 50]], 2.4) };
    else isi += benda(hal([[hx - 58 * k, Y - 26], [hx - 66 * k, Y + 22], [hx - 48 * k, pin + 50], ...bw, [jx + 42, ky + 14], [jx + 28, ky - 34], [hx + 74 * k, Y - 22]]), c, { w: 2.4, rim: 6, tik: 26, kotak: [hx - 50, Y, jx + 30, pdk ? ky + 40 : ay - 44], sudut: 80, pj: 9, bayang: `M100,${Y - 40}H${hx - 34}C${hx - 40},${Y + 40} ${kx - 60},${ky + 30} ${kx - 14},${ky + 70}V${ay}H100Z`, isi: mo ? motif(mo, wm, [hx - 80, Y - 30, jx + 60, ay], 30) : '' })
      + gores([[hx + 10, Y + 16], [kx - 30, ky - 8], [kx + 24, ky + 6]], 2.6) + (pdk ? '' : gores([[kx + 20, ky + 16], [kx + 12, ky + 60], [kx + 18, ay - 50]], 2.4));
  } else if (berkain && jenis !== 'terusan') {
    const pg = sp ? .8 : 1, g = o.goyang, W = (n) => n * k * (sp ? .72 : mr ? .88 : 1), bawahY = jenis === 'rokPendek' ? Y + 116 - pd : Y + 232 - pd * 2, [wa, wb] = { rok: [116, 152], rokPendek: [116, 146], sarung: [118, 120], jarik: [116, 98] }[jenis];
    const lebar = Math.max(W(wb), q === 'jalan' || q === 'lari' ? (sempit ? 100 : 120) * (sp ? .9 : 1) : 0), x0 = C - lebar + g, x1 = C + lebar + g, warna = c;
    const d = q === 'duduk' ? hal([[C - W(116), Y - 24], [C - W(128), Y + 20], [C - W(130), Y + 70], [C - W(122), Y + 150 - pd], [C - W(118), bawahY - 50], [C, bawahY - 40], [C + W(118), bawahY - 50], [C + W(122), Y + 150 - pd], [C + W(130), Y + 70], [C + W(128), Y + 20], [C + W(116), Y - 24]])
      : `M${C - W(wa) * pg},${Y - 26}C${C - W(wa + 10)},${Y + 50} ${x0 + 4 - g * .4},${bawahY - 80} ${x0},${bawahY}Q${C + g},${bawahY + 15} ${x1},${bawahY}C${x1 - 4 - g * .4},${bawahY - 80} ${C + W(wa + 10)},${Y + 50} ${C + W(wa) * pg},${Y - 26}Z`;
    const yb = q === 'duduk' ? bawahY - 46 : bawahY, isiKain = (mo ? motif(mo, wm, [C - 170, Y - 20, C + 170, bawahY + 16], mo === 'batik' ? 40 : 44) : '');
    isi += benda(d, warna, { w: 2.4, rim: 6, tik: 34, kotak: [C - W(wb), Y, C + W(wb), yb], sudut: 84, pj: 10, bayang: `M100,${Y - 40}H${C - W(78)}C${C - W(92)},${Y + 60} ${x0 + 44},${yb - 60} ${x0 + 40},${yb + 30}H100Z`, isi: isiKain });
    if (jenis === 'jarik') isi += (mr ? `<g transform="translate(${sp ? 40 : 24} 0)">` : '') + benda(`M${C + W(6)},${Y - 10}L${C + W(44)},${Y - 10}C${C + W(40)},${Y + 80} ${C + W(34) + g},${yb - 70} ${C + W(30) + g},${yb + 8}L${C - W(6) + g},${yb + 10}C${C - W(2) + g},${yb - 70} ${C + W(8)},${Y + 80} ${C + W(6)},${Y - 10}Z`, gelapkan(warna, .22), { w: 2, rim: 0, isi: garis(`M${C + W(20)},${Y}L${C + W(8) + g},${yb}M${C + W(32)},${Y}L${C + W(20) + g},${yb}`, 1.6) }) + (mr ? '</g>' : '');
    else if (jenis === 'sarung') isi += gores([[C + W(28), Y], [C + W(14), Y + 90], [C + W(20) + g, yb - 4]], 3.4) + gores([[C + W(28), Y + 6], [C + W(48), Y + 50], [C + W(44), Y + 110]], 2.2);
    else isi += [-62, -14, 40, 84].map((n, i) => gores([[C + W(n * .8), Y + 14 + i % 2 * 16], [C + W(n * .95) + g * .5, (Y + yb) / 2], [C + W(n * 1.08) + g, yb - 6 - i % 2 * 24]], 2.3)).join('');
  }
  if (berkain && !mr && jenis !== 'terusan' && q === 'duduk') isi += pangkuan(k, Y + 74);
  const bangku = mr && q === 'duduk' ? benda(`M${C - 96},${pin + 44}H${C + 52}V${pin + 66}H${C - 96}Z`, '#c9935a', { w: 2.4, rim: 4, tik: 6, kotak: [C - 90, pin + 48, C + 46, pin + 62], sudut: 4 }) : q === 'duduk' ? benda(`M${C - 128},${pin + 26}H${C + 128}V${pin + 52}H${C - 128}Z`, '#c9935a', { w: 2.4, rim: 4, tik: 8, kotak: [C - 120, pin + 30, C + 120, pin + 46], sudut: 4 }) : '', kakiBangku = mr && q === 'duduk' ? [[-86, -92], [42, 48]].map(([a, b]) => benda(`M${C + a - 9},${pin + 62}H${C + a + 9}L${C + b + 8},${lantai}H${C + b - 9}Z`, '#a87342', { w: 2.3, rim: 2 })).join('') : q === 'duduk' ? [-1, 1].map((s) => benda(`M${C + s * 118},${pin + 48}L${C + s * 98},${pin + 48}L${C + s * 104},${lantai}H${C + s * 126}Z`, '#a87342', { w: 2.3, rim: s > 0 ? 3 : 0 })).join('') : '';
  const z = o.tinggi, tempatkan = (s, adaLatar) => {
    const w = q === 'duduk' ? 150 : ['jalan', 'lari'].includes(q) ? 140 : 128, by = (o.bayangan ?? (adaLatar ? 1 : 0)) ? `<ellipse cx="${C}" cy="${LANTAI - 2}" rx="${(w * z * (q === 'lompat' ? .75 : 1)).toFixed(0)}" ry="${(17 * z).toFixed(0)}" fill="#2a1838" opacity=".42"/>` : '';
    const dy = LANTAI - z * lantai - z * naik; return by + (Math.abs(dy) < .01 && z === 1 ? s : `<g transform="translate(${(C * (1 - z)).toFixed(2)} ${dy.toFixed(2)}) scale(${z})">${s}</g>`); };
  return { belakang: kakiBangku + bangku, kaki: isi, tempatkan };
}
