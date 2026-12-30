// Kepala yang menoleh: "serong" (sekitar 45 derajat) dan "samping" (profil). Digambar menghadap kanan;
// "hadap": "kiri" mencerminkan kepalanya saja, dengan arah cahaya tetap.
import * as TT from './tinta.mjs';
import { campur, gelapkan, terangkan, motif } from './kain.mjs';
import { MUKA, lebarDi, isiMuka, telinga, mata, alis, HIDUNG, mulut, KUMIS, JENGGOT, DEPAN, BELAKANG, TOPI, LENSA, hijab, helaiKumis, warnaHelai, sisir } from './rakit.mjs';
const { T, ra, hal, garis, gores, benda, defs } = TT, C = 361;
export const ARAH = ['depan', 'serong', 'samping'];
const tik = (cx, cy, r, c, w = 1.6) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" stroke="${T}" stroke-width="${w}"/>`;
const sim = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1))).join('');
/** Pindahkan gambar dari x0 ke x1 sambil memampatkan lebarnya kx kali; dy = geser tegak. */
const taruh = (s, x0, x1, kx = 1, dy = 0) => `<g transform="translate(${(x1 - kx * x0).toFixed(2)} ${dy}) scale(${kx} 1)">${s}</g>`;
const kiri = (o) => o.hadap === 'kiri';
const cermin = (o, f) => { if (!kiri(o)) return f(); const [w, a] = o.cahaya ?? ['#ffd98a', 1]; TT.cahaya(w, -a); const s = f(); TT.cahaya(w, a); return `<g transform="translate(${2 * C} 0) scale(-1 1)">${s}</g>`; };
/** Bayangan keras selalu di kiri gambar, juga sesudah kepala dicerminkan. */
const bayang = (o, x, y0 = 40, y1 = 420, lengkung = 14) => (kiri(o) ? `M560,${y0}H${x}C${x - lengkung},${y0 + (y1 - y0) * .4} ${x - lengkung},${y0 + (y1 - y0) * .7} ${x + 10},${y1}H560Z` : `M180,${y0}H${x}C${x - lengkung},${y0 + (y1 - y0) * .4} ${x - lengkung},${y0 + (y1 - y0) * .7} ${x + 10},${y1}H180Z`);

// ---------- rambut
/** Titik rambut depan: indeks 0 cambang kiri, lalu tepi luar, cambang kanan, lalu garis rambut kembali ke kiri. */
function petaRambut(o, samping) {
  const k = lebarDi(o.muka, 150) / 62, naik = MUKA[o.muka][0][0] - 104, turun = (y) => y + naik * Math.max(0, Math.min(1, (232 - y) / 130));
  return ([a, b], i, semua) => {
    let x = C + (a - C) * k, y = turun(b);
    const R = semua ? semua.reduce((m, q, n) => (q[0] > C + 40 && q[1] > (m < 0 ? -1 : semua[m][1]) ? n : m), -1) : -1, luar = i == null || !semua || i < R, u = (x - C) / 80;
    // dahi = tinggi garis rambut tepat di tengah dahi
    const dahi = semua ? semua.slice(R + 1).reduce((m, q) => (Math.abs(q[0] - C) < Math.abs(m[0] - C) ? q : m), [999, 120])[1] : 120;
    const poni = o.depan.startsWith('poni') ? 152 : 128;
    if (samping) {
      if (semua && i === 0) return [316, 238];
      if (semua && i === R) return poni > 140 ? [421, turun(poni)] : [412, turun(Math.min(poni, dahi + 8))];
      if (luar) { x = 352 + (x - C) * (x < C ? 1.02 : .84); return x > 398 && y > turun(106) ? [poni > 140 ? 422 : 415, turun(106 + (y - 106) * (poni > 140 ? .4 : .12))] : [Math.min(x, 415), y]; }
      return a > C ? (poni > 140 ? [a > 400 ? 410 : 400, Math.min(y, turun(154))] : [a > 400 ? 407 : 400, turun(Math.min(poni, dahi + (a > 400 ? 7 : 4)))]) : [414 - (C - a) * .98, b > 150 ? y + 22 : y];
    }
    if (semua && i === 0) return [306, Math.max(226, b)];
    if (semua && i === R) return [C + lebarDi(o.muka, 160) * .9 + 7, Math.min(turun(b), poni > 140 ? 158 : 146)];
    if (luar) return [Math.min(x + 10 * (1 - u * u) - 1, y > 110 ? C + lebarDi(o.muka, 150) * .9 + 15 : 999), y];
    return [Math.min(x + 22 * (1 - u * u) + (a < 330 ? 14 : 0), C + lebarDi(o.muka, 150) * .9 + 2), a < 312 && b > 140 ? y + 14 : y];
  };
}
/** Tengkuk: menutup sudut atas leher tampak depan yang tersingkap saat rahang bergeser. */
const tengkuk = (o) => { const c = campur(o.kulit, '#3a1024', .42); return `<path d="M304,212C312,236 322,246 326,268H398V212Z" fill="${c}"/>` + garis('M304,212C312,236 322,246 326,268', 2); };
const NUTUP = ['samping', 'poniP'];                       // rambut depan yang menutupi telinga
const botak = (o, sp) => { const p = sp ? [[322, 128], [336, 150], [350, 156], [348, 176], [330, 200], [328, 236], [306, 232], [286, 202], [280, 164], [292, 134]] : [[306, 128], [318, 146], [326, 160], [318, 190], [312, 226], [298, 218], [288, 184], [288, 150], [294, 132]];
  return benda(hal(p), o.rambut, { w: 1.9, rim: 0, isi: garis(sim(22, () => `M${ra(284, 344).toFixed(1)},${ra(134, 222).toFixed(1)}l-3,8`), 1.2, warnaHelai(o.rambut)) }) + `<path d="M${sp ? 372 : 384},${MUKA[o.muka][0][0] + 9}q24,6 32,26" stroke="#ffe6bd" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/>`; };
/** Rambut belakang: ekor, konde, dan kepang pindah ke sisi belakang kepala. */
export const belakangArah = (o) => cermin(o, () => (o.belakang ?? []).map((n) => {
  const sp = o.arah === 'samping', r = o.rambut, m = (l, d = 0) => hal(l.map(([x, y]) => [2 * C - x - d, y]));
  if (n === 'konde') return benda(m([[414, 108], [456, 104], [480, 134], [478, 172], [452, 194], [416, 186]], sp ? 8 : 0), r, { w: 2.4, rim: 0, isi: garis('M290,128Q260,116 252,144Q252,172 278,172Q290,160 276,148', 1.6, warnaHelai(r)) });
  if (n === 'kuncir') return benda(m([[410, 92], [452, 84], [486, 116], [500, 180], [494, 244], [470, 284], [462, 230], [454, 176], [424, 140]], sp ? 8 : 0), r, { w: 2.4, rim: 0, isi: garis(sim(7, (u) => `M${298 - 16 * u},${104 - 12 * u}Q${266 - 30 * u},130 ${254 - 24 * u},${268 - 48 * u}`), 1.3, warnaHelai(r)) }) + benda(m([[418, 92], [436, 92], [440, 118], [422, 122]], sp ? 8 : 0), o.ikat ?? '#d4493f', { w: 1.8, rim: 0 });
  if (n === 'kepang') { const satu = (x) => [0, 1, 2, 3].map((i) => benda(hal([[x - 12 + i, 232 + i * 30], [x + 12 - i, 230 + i * 30], [x + 10 - i, 266 + i * 30], [x - 10 + i, 266 + i * 30]]), r, { w: 1.9, rim: 2 })).join('') + tik(x, 356, 7, o.ikat ?? '#d4493f'); return sp ? satu(304) : satu(288) + satu(434); }
  if (n === 'sanggul') return taruh(BELAKANG.sanggul(o), C, sp ? 318 : 346, 1, sp ? 12 : 2);
  return sp ? taruh(BELAKANG[n](o), 240, 244, .62) : taruh(BELAKANG[n](o), C, 353, .95);
}).join(''));

// ---------- serong
function garisSerong(b) {
  const p = MUKA[b], a = p[p.length - 1][0], t = (y) => Math.max(0, (y - 190) / (a - 190)), kanan = p.map(([y, w]) => [C + w * (y < 140 ? 1.06 : .9) + 6 + 16 * t(y) + (y > 180 && y < 215 ? -5 : 0), y]), batas = lebarDi(b, 148) + 5, kir = p.slice(1, -1).reverse().map(([y, w]) => [C - Math.min(w, batas) * (y < 180 ? 1.08 : 1) + 24 * t(y), y]);
  kanan.splice(4, 0, [C + lebarDi(b, 222) * .9 + 14, 222]);
  return hal([...kanan, ...kir]);
}
function serong(o, p) {
  const tutup = !!o.kain, K = o.kulit, tua = o.umur > 1, b = o.muka, dk = 344, jh = 396, mu = 381;
  let t = (tutup ? `<path d="${lubangSerong(-1)}" fill="${gelapkan(o.ciput ?? o.kain, .5)}"/>` : tengkuk(o)) + benda(garisSerong(b), K, { w: 2.4, rim: 5.5, tik: tua ? 18 : o.umur ? 10 : 0, kotak: [320, 240, 430, 292], sudut: 80, pj: 4.5, gelap: '#4a1830', bayang: kiri(o) ? 'M480,70H396C408,140 404,200 414,244C414,272 400,290 392,310H480Z' : 'M250,70H318C304,140 304,200 318,240C330,272 350,286 372,302H250Z', isi: taruh(isiMuka(o), C, 377, .92) });
  if (!tutup && o.depan && o.depan !== 'botak') t += DEPAN[o.depan](o, p); else if (!tutup && o.depan) t += botak(o, false);
  if (!tutup && o.topi !== 'helm' && !NUTUP.includes(o.depan)) { const w = lebarDi(b, 190); t += taruh(telinga({ ...o }, -1).replace(gelapkan(K, .12), K), C - w, 313, .86); }
  // hidung condong ke arah tolehan, dengan garis batang di sisi jauh
  t += `<g transform="matrix(.92 0 .3 1 ${(379 - .92 * C - .3 * 196).toFixed(2)} 0)">${HIDUNG[o.hidung ?? 'kecil'](K)}</g>` + (o.hidung === 'mancung' ? '' : gores([[389, 194], [391, 203], [397, 212]], 1.9));
  t += taruh(mata(o, 331, -1), 331, dk, .97) + taruh(mata(o, 391, 1), 391, jh, .78);
  t += taruh(mulut(o), 362, mu, .86);
  if (o.jenggot) { const lebat = o.jenggot === 'lebat'; t += taruh(JENGGOT[o.jenggot](o.warnaJenggot ?? o.rambut, o), 361, lebat ? 370 : 380, lebat ? .96 : .92); if (lebat) t += taruh(`<path d="M330,254Q361,236 394,252Q396,274 362,277Q330,276 330,254Z" fill="${gelapkan(K, .1)}" stroke="${T}" stroke-width="1.4"/>` + mulut(o), 362, mu, .86); }
  if (o.kumis) t += taruh(KUMIS[o.kumis](o.warnaKumis ?? o.rambut), 361, 383, .86);
  t += taruh(alis(o, 331, -1), 331, dk - 1) + taruh(alis(o, 391, 1), 391, jh + 1, .8);
  if (o.kacamata) t += kaca(o, [[dk, .96], [jh + 1, .78]], 322);
  if (o.tahiLalat) t += `<circle cx="404" cy="246" r="3" fill="${T}"/>`;
  if (tutup) return t + hijabSerong(o);
  if (o.topi) t += o.topi === 'helm' ? helm(o, false) : taruh(TOPI[o.topi](o), C, o.topi === 'topi' ? 368 : 363);
  return t + hiasan(o, 308);
}
/** Kacamata untuk kepala menoleh: lensa di titik yang diberikan, tangkai ke telinga x. */
function kaca(o, titik, telingaX) {
  const j = o.kacamata, w = o.warnaKaca ?? T, y = j === 'turun' ? 209 : 187, L = LENSA[j], satu = ([x, k], i) => { const q = i ? 391 : 331; return taruh(`<path d="${L(q)}" ${j === 'hitam' ? 'fill="#241f33"' : 'fill="#e6f4f2" opacity=".2"'}/>` + (j === 'hitam' ? `<path d="M${q - 16},184l14,0l-10,20Z" fill="#fff" opacity=".35"/>` : `<path d="M${q - 13},${y + 14}L${q - 4},${y - 4}h6L${q - 7},${y + 17}Z" fill="#fff" opacity=".5"/>`) + garis(L(q), 4) + (w === T ? '' : garis(L(q), 2.2, w)), q, x, k); };
  const [a, b] = titik, tepi = a[0] - 23 * a[1];
  return titik.map(satu).join('') + (b ? garis(`M${a[0] + 21},${y}Q${(a[0] + b[0]) / 2},${y - 6} ${b[0] - 16},${y}`, 3) : garis(`M${a[0] + 11},${y}L426,${y + 4}`, 3)) + (o.kain ? garis(`M${tepi},${y}L${telingaX},${y - 3}`, 2.4) : garis(`M${tepi},${y}L${telingaX},${y - 5}`, 2.6));
}
const hiasan = (o, x) => (o.anting ? tik(x, 228, 5, o.anting, 1.5) : '') + (o.jepit ? benda(hal([[x + 12, 126], [x + 32, 116], [x + 37, 132], [x + 18, 142]]), o.jepit, { w: 1.8, rim: 0 }) : '') + (o.pensilTelinga ? garis(`M${x - 26},176L${x + 30},154`, 8) + garis(`M${x - 26},176L${x + 30},154`, 5, '#f0b93a') : '');
const helm = (o, sp) => { const c = o.warnaTopi, seri = sp ? 'M300,58h16l-6,60h-16Z M334,52h16l-2,66h-16Z' : 'M352,54h14v70h-14ZM380,55h14v70h-14Z';
  return benda(sp ? 'M278,228Q262,54 352,52Q430,54 432,130L402,136Q374,142 368,176L364,228Z' : 'M286,228Q272,56 361,54Q446,56 438,198L423,198Q428,150 412,136Q376,122 342,140Q328,160 330,228Z', c, { w: 2.6, rim: 6, bayang: bayang(o, kiri(o) ? 404 : 312, 40, 240), isi: `<path d="${seri}" fill="#fff4d8"/>` }) + benda(sp ? 'M370,140Q404,122 442,130L444,146Q404,142 372,156Z' : 'M328,140Q374,110 434,130L437,148Q380,130 330,158Z', '#2b2836', { w: 2, rim: 2 }) + garis(sp ? 'M344,228Q356,276 392,294' : 'M312,228Q330,278 372,294M434,198Q428,262 396,292', 3.4); };

// ---------- samping
const HIDUNG_SAMPING = { mancung: [[435, 207], [450, 222], [442, 231], [427, 234]], besar: [[437, 204], [453, 217], [452, 232], [437, 238], [425, 237]], pesek: [[427, 209], [438, 222], [434, 231], [423, 234]], kecil: [[429, 210], [441, 219], [436, 229], [423, 233]], bulat: [[431, 208], [447, 216], [447, 229], [436, 235], [423, 235]] };
/** Garis profil: dahi, hidung, bibir, dagu, rahang, tengkuk, lalu tengkorak. */
function garisSamping(o) {
  const b = o.muka, p = MUKA[b], a = p[0][0], z = p[p.length - 1][0], maju = { kotak: 4, gemuk: 2, panjang: 2, tirus: 1, hati: -3, anak: -6 }[b] ?? 0, rh = lebarDi(b, 262), dasar = { senang: 4, tertawa: 9, marah: 6, menangis: 6, kaget: 10, mengantuk: 2 }[TT.EKS] ?? 0, bk = TT.BICARA ? { tutup: 0, kecil: 2, A: 8, E: 4, O: 8, U: 3 }[TT.BICARA] : dasar, buka = bk && o.kumis === 'tebal' ? bk + 5 : bk;
  return hal([[352, a - 2], [394, a + 5], [414, a + 20], [422, a + 38], [425, 162], [427, 173], [420, 188], ...HIDUNG_SAMPING[o.hidung ?? 'kecil'], [425, 242], [429, 249], [423, 255 + buka / 2], [427, 262 + buka], [419, 269 + buka], [421 + maju, 279 + buka], [413 + maju, z + buka], [392, z + 3], [366 - (rh - 40) * .3, z - 10], [346 - (rh - 40) * .3, 254], [324, 244], [306, 222], [293, 184], [291, 146], [302, a + 22], [322, a + 5]]);
}
function mataSamping(o) {
  const j = o.mata ?? 'biasa', { sipit, MATA: E } = TT, cx = 401, y = 193, [h, kel, bulu, kantong] = { besar: [13.5, 0, 0, 0], lentik: [13, 0, 1, 0], biasa: [11, 2.5, 0, 0], sayu: [10.5, 5.5, 0, 1], sipit: [7, 1.5, 0, 0], sipitL: [8.4, 1.5, 1, 0], bulat: [16, 0, 0, 0], lelah: [10.5, 4.5, 0, 1] }[j];
  if (TT.matanyaTutup(j)) return TT.mataTutup(cx, 191, 12, -1) + (bulu ? garis('M413,196l7,-1M411,193l6,-5', 1.8) : '');
  const lb = E.lebar * .92, mi = E.miring, py = y + E.dy, dx = Math.min(1.5, Math.max(-5, E.dx * .5)), L = kel + sipit * (h / 13) + (TT.KEDIP ? h * .75 : 0), H = h + lb, d = `M${cx - 14},${y + 2}C${cx - 6},${y - H} ${cx + 4},${y - H - 2} ${cx + 11},${y - H * .72}Q${cx + 15},${y} ${cx + 10},${y + H * .8}C${cx + 2},${y + H} ${cx - 8},${y + H * .7} ${cx - 14},${y + 2}Z`, at = y - H * .8;
  if (TT.KEDIP === 1) return `<path d="${d}" fill="${gelapkan(o.kulit, .1)}"/>` + gores([[cx - 16, y + 1], [cx - 1, y + h * .8], [cx + (bulu ? 16 : 12), y + h * .55]], bulu ? 4.8 : 4) + gores([[cx - 11, y - h - 2], [cx, y - h - 5], [cx + 11, y - h - 3]], 1.4);
  defs.push(`<clipPath id="ms"><path d="${d}"/></clipPath>`);
  return `<path d="${d}" fill="#fff6e8"/><g clip-path="url(#ms)"><ellipse cx="${cx + 8 + dx}" cy="${py}" rx="${(5.4 * E.kecil).toFixed(1)}" ry="${(H * .7 * E.kecil).toFixed(1)}" fill="${o.iris ?? '#5a3220'}"/><ellipse cx="${cx + 9.4 + dx}" cy="${py}" rx="${(3 * E.kecil).toFixed(1)}" ry="${(H * .4 * E.kecil).toFixed(1)}" fill="${T}"/><circle cx="${cx + 9 + dx}" cy="${(py - H * .3 * E.kecil).toFixed(1)}" r="1.9" fill="#fff"/><path d="M${cx - 20},${y - 30}H${cx + 20}V${at + L + mi}Q${cx},${at + L - 3 + Math.abs(mi) * .5} ${cx - 20},${at + L + 4 - mi}Z" fill="${gelapkan(o.kulit, .16)}"/></g>` + garis(d, 1.2)
    + gores([[cx - 17, y + 4], [cx - 3, at + Math.max(0, L) * .8 - lb * .4], [cx + (bulu ? 17 : 14), at + Math.max(0, L) * .8 - (bulu ? 4 : 0) + mi * .8]], bulu ? 4.8 : 3.8) + (bulu ? garis(`M${cx + 11},${at + 1}q6,-1 8,-7`, 1.8) : '') + gores([[cx - 11, y - h - 4], [cx, y - h - 7], [cx + 11, y - h - 5]], 1.4)
    + (kantong || o.umur > 1 ? gores([[cx - 12, y + 13], [cx - 1, y + 19], [cx + 10, y + 15]], 1.9) : '') + (o.umur > 0 ? garis(`M${cx - 20},${y + 2}l-8,3M${cx - 20},${y - 4}l-8,-2`, 1.2) : '');
}
/** Mulut terbuka dari samping. w = warna isi, st = garis tepi, x = geser untuk mulut kecil, gigi = gambar giginya. */
const MULUT_SAMPING = {
  tertawa: (w, st, x, gigi) => `<path d="M${384 + x},241Q408,252 429,249Q424,258 426,271Q414,281 401,274Q389,264 ${384 + x},241Z" fill="${w}" ${st}/>` + (!gigi ? '' : `<path d="M${391 + x},246Q410,254 426,251L423,259Q408,261 ${395 + x},254Z" fill="#fff6e4"/>`),
  marah: (w, st, x, gigi) => `<path d="M${396 + x},271Q${397 + x},253 412,249Q421,247 429,249Q424,257 427,268Q412,264 ${396 + x},271Z" fill="${w}" ${st}/>` + (!gigi ? '' : `<path d="M${403 + x},254Q414,248 426,251L424,257Q412,255 ${401 + x},260Z" fill="#fff6e4"/>` + garis('M410,251v6M418,250v6', 1.3)),
  menangis: (w, st, x, gigi) => `<path d="M${397 + x},272Q${395 + x},252 413,248Q422,247 429,249Q424,257 427,268Q412,265 ${397 + x},272Z" fill="${w}" ${st}/>`,
  kaget: (w, st, x, gigi) => `<path d="M${409 + x / 2},252Q420,246 429,250Q424,259 427,272Q418,277 ${410 + x / 2},272Q405,262 ${409 + x / 2},252Z" fill="${w}" ${st}/>`,
  mengantuk: (w, st, x, gigi) => `<path d="M${408 + x / 2},257Q418,249 429,250Q424,256 426,263Q416,268 ${408 + x / 2},257Z" fill="${w}" ${st}/>`,
};
function mulutSamping(o) {
  const e = TT.BICARA ? { tutup: (TT.LENGKUNG[TT.EKS] ?? 0) < -3 ? 'sedih' : 'netral', kecil: 'mengantuk', A: 'tertawa', E: (TT.LENGKUNG[TT.EKS] ?? 0) < 0 ? 'marah' : 'senang', O: 'kaget', U: 'mengantuk' }[TT.BICARA] : TT.EKS, b = o.bibir, dl = '#7a2030', st = `stroke="${T}" stroke-width="2.2" stroke-linejoin="round"`, buka = MULUT_SAMPING[e], y = o.kumis === 'tebal' ? (e === 'senang' || buka ? 13 : 4) : 0, x = o.mulutKecil ? 8 : 0;
  let m = '';
  if (e === 'senang') m = `<path d="M${394 + x},247Q412,253 428,250Q424,257 425,266Q418,272 408,268Q398,261 ${394 + x},247Z" fill="${b ?? dl}" ${st}/>` + (b ? `<path d="M400,251Q413,255 424,253Q421,259 421,264Q415,267 409,264Q403,259 400,251Z" fill="${dl}"/>` : '') + `<path d="M400,250.6Q414,254.6 425,252L423,258Q412,260 402,256Z" fill="#fff6e4"/>` + gores([[391 + x, 242], [391 + x, 247], [396 + x, 251]], 2);
  else if (buka) m = buka(b ?? dl, st, x, !b) + (b ? taruh(`<g transform="translate(0 ${.22 * 258}) scale(1 .78)">${buka(dl, 'stroke="none"', x, true)}</g>`, 418, 418, .78) : '');
  else { const bibir = b ? `<path d="M${404 + x / 2},255Q414,248 429,248Q431,252 424,255Q431,260 426,264Q414,265 ${404 + x / 2},255Z" fill="${b}"/>` : '';
    m = bibir + (e === 'kesal' ? gores([[396 + x, 269], [404 + x, 258], [414, 254], [426, 255]], 3.8) + (o.umur > 0 ? gores([[406, 271], [412, 268], [419, 270]], 1.5) : '') : e === 'cemas' ? `<path d="M${402 + x},257Q413,249 426,252Q421,256 425,262Q412,266 ${402 + x},257Z" fill="${b ? dl : '#fff6e4'}" ${st}/>` : e === 'licik' ? gores([[390 + x, 239], [402 + x, 254], [425, 256]], 3.8) + gores([[393 + x, 233], [386 + x, 237], [387 + x, 246]], 2.2) : e === 'sedih' ? gores([[401 + x, 268], [409 + x / 2, 258], [425, 255]], 3.2) : e === 'malu' ? gores([[398 + x, 251], [405 + x / 2, 258], [414, 254], [425, 256]], 2.9) : e === 'bingung' ? gores([[397 + x, 263], [406 + x / 2, 255], [415, 259], [426, 254]], 3.1) : gores([[401 + x, 254], [413, 257], [425, 255]], 2.7)); }
  return `<g transform="translate(0 ${y})">${m}</g>`;
}
const kumisSamping = (j, c) => ({ tebal: () => benda('M430,240Q414,237 398,248Q388,259 376,260Q386,274 406,270Q424,266 435,254Q436,245 430,240Z', c, { w: 2.1, rim: 3, isi: helaiKumis(22, 386, 432, 247, 13, T) }), sikat: () => benda('M428,239Q412,238 404,252Q414,257 432,252Q434,244 428,239Z', c, { w: 2, rim: 2, isi: helaiKumis(14, 408, 430, 242, 9, T) }), tipis: () => gores([[402, 254], [414, 245], [430, 245]], 4.4, c), lele: () => benda('M429,240Q412,238 402,254Q398,274 390,292Q406,288 412,268Q422,256 433,253Q434,244 429,240Z', c, { w: 2, rim: 2, isi: helaiKumis(14, 404, 430, 244, 10, T) }) })[j]();
const jenggotSamping = (j, c, z) => (j === 'kambing' ? benda(`M396,${z - 12}Q412,${z - 16} 425,${z - 16}Q432,${z + 8} 420,${z + 26}Q402,${z + 12} 396,${z - 12}Z`, c, { w: 2, rim: 3, isi: helaiKumis(12, 400, 424, z - 10, 20, T) }) : benda(hal([[356, 196], [364, 226], [382, 244], [402, 246], [410, 262], [420, 269], [428, 280], [426, z + 12], [404, z + 26], [372, z + 14], [348, z - 14], [342, 238], [344, 206]]), c, { w: 2.2, rim: 4, isi: helaiKumis(40, 350, 424, 254, 40, T) }));
function samping(o, p) {
  const tutup = !!o.kain, K = o.kulit, tua = o.umur > 1, z = MUKA[o.muka].at(-1)[0];
  const isi = `<ellipse cx="394" cy="228" rx="19" ry="13" fill="#e8553f" opacity=".${tua ? 5 : 42}"/>` + (o.umur > 0 ? gores([[416, 236], [404, 244], [400, 256]], 1.9) + gores([[400, 136], [410, 133], [419, 137]], 1.6) : '') + (tua ? gores([[392, 147], [406, 143], [421, 148]], 1.9) + gores([[380, 240], [376, 256], [382, 270]], 1.8) : '')
    + (o.freckle ? garis('M388,221l2,1M396,226l2,1M404,220l2,1M392,232l2,1', 2.4, gelapkan(K, .35)) : '') + (o.tunas ? garis(sim(54, () => `M${ra(352, 424).toFixed(1)},${ra(246, 292).toFixed(1)}l${ra(-1, 1).toFixed(1)},2.4`), 1.2) : '') + (o.gelapRahang ? `<path d="M340,240Q380,262 432,240V312H330Z" fill="#46506a" opacity=".3"/>` : '') + TT.rona([[394, 228]]);
  let t = (tutup ? '' : tengkuk(o)) + benda(garisSamping(o), K, { w: 2.4, rim: 5.5, tik: tua ? 14 : o.umur ? 8 : 0, kotak: [356, 240, 420, 290], sudut: 80, pj: 4.5, gelap: '#4a1830', bayang: kiri(o) ? `M470,196H420Q408,232 416,300H470Z` : 'M260,70H322C312,150 322,226 356,262Q372,284 400,304H260Z', isi });
  if (!tutup && o.depan && o.depan !== 'botak') t += DEPAN[o.depan](o, p); else if (!tutup && o.depan) t += botak(o, true);
  if (!tutup && o.topi !== 'helm' && !NUTUP.includes(o.depan)) t += taruh(telinga(o, -1).replace(gelapkan(o.kulit, .12), K), C - lebarDi(o.muka, 190), 354, .92);
  t += gores({ besar: [[430, 236], [434, 228], [442, 230]], bulat: [[430, 234], [433, 227], [440, 229]] }[o.hidung] ?? [[427, 232], [430, 226], [436, 228]], 2.2);
  t += mataSamping(o) + mulutSamping(o);
  if (o.jenggot) t += jenggotSamping(o.jenggot, o.warnaJenggot ?? o.rambut, z) + (o.jenggot === 'lebat' ? mulutSamping(o) : '');
  if (o.kumis) t += kumisSamping(o.kumis, o.warnaKumis ?? o.rambut);
  const kn = TT.POLA[3] ? 1 : -1; t += taruh(alis(o, 331, kn), 331, 402, -.8 * kn);   // alis yang terangkat sebelah dipakai di profil
  if (o.kacamata) t += kaca(o, [[404, .5]], o.kain || NUTUP.includes(o.depan) ? 378 : 352);
  if (o.tahiLalat) t += `<circle cx="408" cy="243" r="3" fill="${T}"/>`;
  if (tutup) return t + hijabSamping(o);
  if (o.topi) t += { helm: () => helm(o, true), caping: () => { const c = TOPI.caping(o); return taruh(c.slice(0, c.lastIndexOf('<path')), C, 355) + garis('M368,146Q368,240 398,292', 2, '#8a5f2c'); }, peci: () => benda('M282,146L291,72Q352,56 411,66L425,132Q352,132 282,146Z', o.warnaTopi ?? '#241f2c', { w: 2.4, rim: 5, tik: 24, kotak: [290, 70, 416, 128], sudut: 88, pj: 9, tikW: 1, bayang: bayang(o, kiri(o) ? 396 : 314, 40, 160), isi: garis('M292,79Q352,62 410,73', 1.4, '#6a6278') }), topi: () => benda('M282,148Q276,66 352,62Q426,66 427,136Q354,130 282,148Z', o.warnaTopi, { w: 2.4, rim: 5, bayang: bayang(o, kiri(o) ? 396 : 314, 40, 160), isi: garis('M352,62Q348,96 352,134M316,74Q300,104 304,142M392,74Q404,100 402,132', 1.4) + (o.logoTopi ? `<ellipse cx="410" cy="102" rx="8" ry="13" fill="${o.logoTopi}"/>` : '') }) + benda('M398,130Q452,120 496,146Q450,148 402,147Z', gelapkan(o.warnaTopi, .2), { w: 2.2, rim: 3 }) }[o.topi]?.() ?? taruh(TOPI[o.topi](o), C, 353, 1.03);
  return t + hiasan(o, 350);
}

// ---------- jilbab
const AMAN = { gelap: '#0c1026' };
const lubangSerong = (e) => hal([[384, 100 + e], [422 - e, 116 + e * .6], [437 - e, 156], [436 - e, 206], [426 - e, 254], [404, 290], [380, 300], [350, 286], [328 + e, 250], [319 + e, 204], [324 + e, 150], [346 + e, 114 + e]]);
function hijabSerong(o) {
  const h = o.kain, jahit = o.motif ? motif(o.motif, o.warnaMotif ?? '#fff1cf', [250, 80, 480, 400], 34) : '';
  const luar = hal([[366, 66], [414, 76], [446, 110], [456, 168], [455, 228], [468, 282], [486, 326], [470, 362], [420, 388], [364, 408], [306, 390], [252, 364], [234, 328], [250, 282], [260, 228], [258, 168], [270, 112], [310, 76]]);
  return cincin(lubangSerong(-2), lubangSerong(7), o.ciput ?? gelapkan(h, .38)) + berlubang(luar, lubangSerong(0), h, { w: 2.6, rim: 7, tik: 30, kotak: [250, 80, 480, 400], sudut: 80, pj: 9, ...AMAN, bayang: bayang(o, kiri(o) ? 440 : 296, 50, 420),
    isi: jahit + gores([[288, 116], [274, 170], [280, 230]], 2.8) + gores([[310, 124], [298, 180], [306, 244]], 2.4) + gores([[322, 88], [360, 78], [398, 88]], 2.2) + `<path d="M384,76q32,8 44,32" fill="none" stroke="${terangkan(h, .45)}" stroke-width="7" stroke-linecap="round" opacity=".7"/>` }) + taruh(hijab(o)[1], C, 376, .97);
}
/** Bentuk dengan lubang: aturan evenodd dipasang di klip, topeng, dan isi. */
function berlubang(luar, dalam, warna, opsi) {
  const n = defs.length, s = benda(luar + dalam, warna, opsi), rata = (x) => x.replace(/<path d="/g, '<path fill-rule="evenodd" clip-rule="evenodd" d="');
  for (let i = n; i < defs.length; i++) if (/^<(clipPath|mask) id="m?c\d+"/.test(defs[i])) defs[i] = rata(defs[i]);
  return s.replace(/^<path d="/, '<path fill-rule="evenodd" d="');
}
const cincin = (a, b, c) => berlubang(a, b, c, { w: 1.6, rim: 0 });
function hijabSamping(o) {
  const h = o.kain, tepi = (e) => [[408 + e, 300], [386 + e, 284], [372 + e, 250], [368 + e, 204], [376 + e, 156], [396 + e, 122]], jahit = o.motif ? motif(o.motif, o.warnaMotif ?? '#fff1cf', [240, 80, 460, 400], 34) : '', m = o.model ?? 'segi';
  const d = hal([[423, 116], [404, 82], [354, 64], [302, 78], [272, 118], [261, 176], [260, 236], [246, 290], [234, 336], [256, 372], [310, 394], [372, 406], [432, 386], [460, 348], [450, 316], [428, 303], ...tepi(0)]);
  const ciput = benda(hal([[424, 120], [416, 108], [380, 120], [352, 200], [366, 270], [396, 296], ...tepi(9).slice(1)]), o.ciput ?? gelapkan(h, .38), { w: 1.6, rim: 0 });
  const lipat = { segi: () => gores([[384, 292], [350, 330], [300, 352]], 2.6) + gores([[398, 304], [380, 350], [350, 384]], 2.4) + gores([[418, 308], [424, 346], [410, 380]], 2.2), silang: () => gores([[380, 288], [340, 312], [282, 318]], 2.8) + gores([[400, 304], [354, 340], [270, 346]], 2.6) + gores([[430, 308], [392, 356], [310, 380]], 2.4), polos: () => gores([[384, 296], [398, 338], [444, 344]], 2.4) + gores([[372, 290], [380, 356], [430, 372]], 2.4) }[m]();
  return ciput + benda(d, h, { w: 2.6, rim: 7, tik: 30, kotak: [244, 80, 456, 400], sudut: 80, pj: 9, ...AMAN, bayang: bayang(o, kiri(o) ? 410 : 304, 50, 420), isi: jahit + lipat + gores([[300, 104], [276, 160], [280, 232]], 2.8) + gores([[336, 96], [312, 170], [326, 256]], 2.6) + gores([[372, 108], [350, 180], [362, 258]], 2.4) + `<path d="M356,76q34,4 48,28" fill="none" stroke="${terangkan(h, .45)}" stroke-width="7" stroke-linecap="round" opacity=".7"/>` }) + (o.bros ? benda(hal([[412, 312], [421, 321], [412, 330], [403, 321]]), o.bros, { w: 1.8, rim: 0 }) : '');
}

/** Kepala lengkap yang menoleh, dengan rambut depan, topi atau jilbab, dan kacamata. */
export const kepalaArah = (o) => cermin(o, () => { const sp = o.arah === 'samping'; return (sp ? samping : serong)(o, petaRambut(o, sp)); });
