// Perakit tokoh gaya komik tinta: kepala, mata, rambut, baju, tangan, dan barang dipilih lewat data.
import * as TT from './tinta.mjs';
import { scallop, ratakan, didalam } from './geometri.mjs';
import { campur, gelapkan, terangkan, motif } from './kain.mjs';
import { bawah, tanganLepas, lengkapi, ALAS, BAWAHAN, SIKAP, ujungBaju, pangkuan } from './bawah.mjs';
import { badanSerong, badanSamping, lenganSamping } from './badanarah.mjs';
import { titikTangan } from './gerak.mjs';
import { kepalaArah, belakangArah, ARAH } from './arah.mjs';
export { campur };
const { T, ra, hal, limb, garis, gores, benda, defs, jari, adegan } = TT;
const C = 361, KHA = '#c79a4e';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const sim = (n, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? i / (n - 1) : 0)).join('');
const tik = (cx, cy, r, c, w = 1.6) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" stroke="${T}" stroke-width="${w}"/>`;

/** Bentuk muka: [y, setengah lebar]. */
export const MUKA = {
  lonjong: [[104, 0], [112, 40], [148, 62], [196, 63], [238, 50], [272, 26], [286, 0]],
  bulat: [[102, 0], [110, 44], [148, 69], [200, 76], [244, 65], [276, 38], [290, 0]],
  kotak: [[98, 0], [106, 46], [148, 67], [200, 69], [246, 64], [280, 42], [291, 0]],
  gemuk: [[102, 0], [110, 44], [146, 67], [196, 78], [242, 86], [280, 60], [298, 0]],
  tirus: [[96, 0], [106, 38], [146, 58], [200, 56], [248, 43], [284, 24], [300, 0]],
  panjang: [[88, 0], [97, 42], [142, 64], [198, 66], [246, 58], [284, 38], [298, 0]],
  hati: [[102, 0], [110, 46], [146, 68], [194, 66], [236, 46], [272, 20], [288, 0]],
  anak: [[116, 0], [124, 44], [158, 67], [206, 72], [246, 60], [272, 34], [283, 0]],
};
const garisMuka = (b) => { const p = MUKA[b]; return hal([...p.map(([y, w]) => [C + w, y]), ...p.slice(1, -1).reverse().map(([y, w]) => [C - w, y])]); };
export const lebarDi = (b, y) => { const p = MUKA[b]; for (let i = 1; i < p.length; i++) if (y <= p[i][0]) { const [a, c] = [p[i - 1], p[i]], u = (y - a[0]) / (c[0] - a[0]); return a[1] + (c[1] - a[1]) * u; } return 0; };

/** Pipi, kerutan, dan bintik di dalam muka tampak depan. */
export function isiMuka(o) {
  const { muka: b, kulit, umur = 0 } = o, w = lebarDi(b, 224), tua = umur > 1, L = (y) => C - lebarDi(b, y), R = (y) => C + lebarDi(b, y);
  const isi = `<ellipse cx="${C - w * .66}" cy="226" rx="20" ry="13" fill="#e8553f" opacity=".${tua ? 5 : 42}"/><ellipse cx="${C + w * .66}" cy="226" rx="19" ry="13" fill="#e8553f" opacity=".${tua ? 5 : 42}"/>`
    + (umur > 0 ? gores([[330, 134], [361, 129], [392, 134]], 1.6) + gores([[338, 236], [327, 247], [325, 261]], 1.9) + gores([[384, 236], [395, 247], [397, 261]], 1.9) : '')
    + (tua ? gores([[326, 146], [345, 141], [361, 145], [378, 141], [397, 146]], 1.9) + gores([[340, 121], [361, 117], [384, 121]], 1.6) + gores([[L(250) + 9, 238], [L(250) + 8, 254], [L(262) + 14, 268]], 1.8) + gores([[R(250) - 9, 238], [R(250) - 8, 254], [R(262) - 14, 268]], 1.8) : '')
    + (o.freckle ? garis('M318,220l2,1M326,225l2,1M334,220l2,1M386,220l2,1M394,225l2,1M402,220l2,1', 2.4, gelapkan(kulit, .35)) : '')
    + (o.tunas ? garis(sim(70, () => { const y = ra(244, 290), x = C + ra(-1, 1) * lebarDi(b, y); return `M${x.toFixed(1)},${y.toFixed(1)}l${ra(-1, 1).toFixed(1)},2.4`; }), 1.2) : '')
    + (o.gelapRahang ? `<path d="M280,236Q361,262 442,236V310H280Z" fill="#46506a" opacity=".3"/>` : '');
  return isi + TT.rona([[C - w * .66, 226], [C + w * .66, 226]]);
}
function kepala(o) {
  const { muka: b, kulit, umur = 0 } = o, tua = umur > 1, L = (y) => C - lebarDi(b, y), isi = isiMuka(o);
  return benda(garisMuka(b), kulit, { w: 2.4, rim: 5.5, tik: tua ? 46 : umur ? 16 : 0, kotak: [300, 240, 424, 292], sudut: 80, pj: 4.5, gelap: '#4a1830',
    bayang: `M260,70H${L(120) + 26}C${L(170) + 8},140 ${L(200) + 14},210 ${L(240) + 14},244C${L(262) + 22},272 346,284 366,300H260Z`, isi });
}
export const telinga = (o, s) => { const w = lebarDi(o.muka, 190), k = o.telinga ?? 1, x = (n) => C + s * (w - 6 + n * k), y = (n) => 188 + n * k, K = TT.EKS === 'marah' ? campur(o.kulit, '#d5301c', .3) : o.kulit;
  return benda(hal([[0, -20], [16, -32], [29, -22], [30, 4], [18, 28], [4, 32], [-2, 16]].map(([a, c]) => [x(a), y(c)])), s > 0 ? K : gelapkan(K, .12), { w: 2, rim: s > 0 ? 4 : 0 }) + gores([[x(8), y(-16)], [x(21), y(-17)], [x(20), y(2)], [x(9), y(14)]], 1.9); };

export function mata(o, cx, s) {
  const j = o.mata ?? 'biasa', { sipit, MATA: E } = TT, q = (n) => cx + s * n;
  const [w, h, iris, kel, bulu, kantong] = { besar: [19, 14, 10, 0, 0, 0], lentik: [19, 13.5, 10, 0, 1, 0], biasa: [18, 11.5, 8.6, 3, 0, 0], sayu: [19, 11, 8, 6.5, 0, 1], sipit: [16, 7, 6, 1.5, 0, 0], sipitL: [17, 8.4, 7, 1.5, 1, 0], bulat: [19, 17, 11.5, 0, 0, 0], lelah: [18, 11, 8, 5, 0, 1] }[j];
  if (TT.matanyaTutup(j)) return TT.mataTutup(cx, 191, w, s) + (bulu ? garis(`M${q(w)},196l${s * 7},-1M${q(w - 2)},193l${s * 6},-5`, 1.8) : '');
  const lb = E.lebar, mi = E.miring, L = kel + sipit * (h / 13) + (TT.KEDIP ? h * .75 : 0), id = `m${s > 0 ? 'k' : 'n'}`, y = 192, dx = (o.lirik ?? 5) + E.dx, py = y + E.dy;
  const d = `M${q(-w)},${y + 3}C${q(-w * .55)},${y - h - lb} ${q(w * .4)},${y - h - 3 - lb} ${q(w + 1)},${y - 3}C${q(w * .7)},${y + h * .9 + lb} ${q(-w * .3)},${y + h + 1.5 + lb} ${q(-w)},${y + 3}Z`;
  if (TT.KEDIP === 1) return `<path d="${d}" fill="${gelapkan(TT.EKS === 'marah' ? campur(o.kulit, '#d5301c', .3) : o.kulit, .1)}"/>` + gores([[q(-w - 2), y + 3], [q(-1), y + h * .8 + 1], [q(w + (bulu ? 5 : 3)), y]], bulu ? 5 : 4.2) + (bulu ? garis(`M${q(w)},${y + 3}l${s * 8},3M${q(w - 6)},${y + h * .5}l${s * 6},6`, 1.8) : '') + gores([[q(-12), y - h - 3], [q(2), y - h - 6], [q(16), y - h - 3]], 1.4);
  defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  const at = y - h * .74, ir = E.kecil < 1 ? iris * E.kecil : iris - lb * .8;
  return `<path d="${d}" fill="#fff6e8"/><g clip-path="url(#${id})"><circle cx="${cx + dx}" cy="${py}" r="${ir}" fill="${o.iris ?? '#5a3220'}"/><circle cx="${cx + dx}" cy="${py}" r="${(ir * .52).toFixed(1)}" fill="${T}"/><circle cx="${cx + dx + ir * .36}" cy="${py - ir * .4}" r="${(ir * .28).toFixed(1)}" fill="#fff"/><path d="M${cx - 26},${y - 30}H${cx + 26}V${at + L - s * mi}Q${cx},${at + L - 5 + Math.abs(mi) * .6} ${cx - 26},${at + L + 2 + s * mi}Z" fill="${gelapkan(TT.EKS === 'marah' ? campur(o.kulit, '#d5301c', .3) : o.kulit, .16)}"/></g>`
    + garis(d, 1.2) + gores(mi > 0 ? [[q(-w - 2), y + 3], [q(-w * .55), at + L + mi * .55 - lb], [q(w * .45), at + L - mi * .5 - lb], [q(w + (bulu ? 5 : 3)), y - 7]] : [[q(-w - 2), y + 5], [q(-3), at + Math.max(0, L) * .8 - 1 - lb], [q(w + (bulu ? 5 : 3)), y - 5 - mi]], (bulu ? 5 : 3.8) + (mi > 0 ? .8 : 0)) + (bulu ? garis(`M${q(w + 1)},${y - 4}q${s * 6},-1 ${s * 9},-7M${q(w - 3)},${y - 8}q${s * 4},-2 ${s * 7},-8`, 1.8) : '')
    + gores([[q(-12), y - h - 5], [q(2), y - h - 9], [q(16), y - h - 5]], 1.5) + (kantong || o.umur > 1 ? gores([[q(-14), y + 14], [q(1), y + 20], [q(15), y + 13]], 1.9) + gores([[q(-9), y + 21], [q(2), y + 25], [q(12), y + 20]], 1.4) : gores([[q(-8), y + h + 5], [q(3), y + h + 7], [q(11), y + h + 3]], 1.1))
    + (o.umur > 0 ? garis(`M${q(w + 5)},${y + 1}l${s * 7},3M${q(w + 5)},${y - 5}l${s * 8},-2`, 1.2) : '');
}
export function alis(o, cx, s) {
  const [nk, da, lu, ka] = TT.POLA, w = { tipis: 3.6, sedang: 5.2, tebal: 8, lebat: 9.5 }[o.alis ?? 'sedang'] * (TT.EKS === 'marah' ? 1.25 : 1), ad = s > 0 ? ka : 0, y = 164 - (o.mata === 'bulat' ? 5 : 0), lk = o.alisLurus ? 3 : 9, c = o.warnaAlis ?? campur(o.rambut ?? '#2b1c1c', '#1b1420', .4);
  return gores([[cx + s * 22, y + 2 + nk + lu + ad], [cx + s * 3, y - lk + 2 + nk + (da + lu) / 2 + ad], [cx - s * 18, y + 1 + nk + da + ad]], w, c) + (w > 7 ? garis(sim(10, (u) => `M${(cx + s * (-17 + 37 * u)).toFixed(1)},${(y + 4 + nk + da * (1 - u) + lu * u + ad - 8 * Math.sin(u * 3)).toFixed(1)}l${s * 5},-7`), 1.5) : '');
}
export const HIDUNG = {
  besar: (k) => `<path d="M357,198C350,206 344,211 336,220C326,232 334,246 348,246C356,252 368,252 376,246C391,246 397,232 387,220C379,211 373,206 365,198Z" fill="${campur(k, '#e2553a', .4)}"/><path d="M355,201C349,208 344,213 337,221C328,234 336,247 349,246C352,236 350,226 354,214Z" fill="#7a2f2c" opacity=".4"/><ellipse cx="371" cy="222" rx="6" ry="4.4" fill="#ffe0b0" opacity=".8"/>` + garis('M348,199C346,208 343,213 336,221C327,233 335,247 349,245.4C356,252 368,252 375,245.4C389,247 396,233 387,221C383,216 380,212 378,206', 2.3) + gores([[343, 238], [349, 234], [354, 240]], 2.6) + gores([[370, 240], [375, 234], [381, 238]], 2.6),
  pesek: (k) => `<path d="M352,214Q340,224 341,234Q350,242 361,240Q374,242 382,233Q381,223 371,214Z" fill="${campur(k, '#d9553a', .28)}"/><ellipse cx="365" cy="224" rx="5" ry="3.6" fill="#ffe0b0" opacity=".75"/>` + garis('M346,220C338,228 340,238 350,237C356,242 367,242 373,237C383,238 385,228 377,220', 2.1) + gores([[349, 234], [354, 231], [358, 235]], 2.2) + gores([[365, 235], [369, 231], [374, 234]], 2.2),
  mancung: (k) => garis('M369,192C372,208 380,220 378,229C374,237 362,236 356,230', 2.1) + gores([[357, 230], [363, 227], [367, 232]], 2.1) + `<path d="M367,196C369,210 374,218 372,226Q366,222 364,210Z" fill="#ffe0b0" opacity=".45"/>`,
  kecil: (k) => garis('M352,226Q351,233 358,233Q363,237 368,232Q375,232 373,225', 1.9) + `<ellipse cx="364" cy="224" rx="3.6" ry="2.8" fill="#ffe2ba" opacity=".85"/>`,
  bulat: (k) => `<ellipse cx="362" cy="226" rx="16" ry="13" fill="${campur(k, '#e2553a', .32)}"/><ellipse cx="367" cy="221" rx="4.6" ry="3.4" fill="#ffe2ba" opacity=".85"/>` + garis('M348,219C343,230 350,240 361,239.4C373,240 381,231 376,219', 2.1) + gores([[353, 234], [357, 231], [361, 234]], 1.9) + gores([[365, 234], [369, 231], [373, 234]], 1.9),
};
/** Mulut terbuka. b = warna bibir bila ada. */
const MULUT_BUKA = {
  tertawa: (b, dl, st, gigi) => `<path d="M324,241Q362,252 400,240Q398,280 362,281Q328,280 324,241Z" fill="${b ?? dl}" ${st}/>` + (b ? `<path d="M330,246Q362,255 394,245Q391,275 362,276Q334,275 330,246Z" fill="${dl}"/>` : '') + gigi('M330,244Q362,254 394,243L390,254Q362,264 334,255Z') + '<path d="M343,273q19,-13 38,0q-17,10 -38,0Z" fill="#ec7d78"/>',
  marah: (b, dl, st, gigi) => `<path d="M340,247Q362,240 384,247Q392,258 394,273Q362,267 330,273Q332,258 340,247Z" fill="${b ?? dl}" ${st}/>` + (b ? `<path d="M343,250Q362,244 381,250Q387,259 389,269Q362,264 335,269Q337,259 343,250Z" fill="${dl}"/>` : '') + gigi('M342,250Q362,244 382,250L385,257Q362,251 339,257Z') + gigi('M337,264Q362,259 387,264L388,269Q362,264 336,269Z') + garis('M352,248v6M362,247v6M372,248v6M350,263v4M362,261v4M374,263v4', 1.4),
  menangis: (b, dl, st, gigi) => `<path d="M335,273C334,254 346,245 362,245C378,245 390,254 389,273Q376,267 362,267Q348,267 335,273Z" fill="${b ?? dl}" ${st}/>` + (b ? `<path d="M340,267C341,255 350,249 362,249C374,249 383,255 384,267Q374,263 362,263Q350,263 340,267Z" fill="${dl}"/>` : '') + gigi('M348,250Q362,244 376,250L374,254Q362,250 350,254Z') + '<path d="M348,265q14,-9 28,0q-14,-3 -28,0Z" fill="#ec7d78"/>',
  kaget: (b, dl, st) => (b ? `<ellipse cx="362" cy="261" rx="16" ry="18" fill="${b}"/>` : '') + `<ellipse cx="362" cy="261" rx="12" ry="14.5" fill="${dl}" ${st}/><path d="M353,269q9,-7 18,0q-9,8 -18,0Z" fill="#ec7d78"/>`,
  mengantuk: (b, dl, st) => (b ? `<ellipse cx="362" cy="258" rx="15" ry="10.5" fill="${b}"/>` : '') + `<path d="M351,257Q362,249 373,257Q371,266 362,266Q353,266 351,257Z" fill="${dl}" ${st}/>`,
};
/** Mulut saat bicara: bentuknya menurut bunyi, sudutnya menurut perasaan. b = warna bibir bila ada. */
function mulutBicara(b) {
  const [W, H] = { tutup: [21, 0], kecil: [16, 8], A: [23, 25], E: [27, 13], O: [13, 21], U: [9, 12] }[TT.BICARA], c0 = TT.LENGKUNG[TT.EKS] ?? 1, c = c0 < 0 ? c0 * .55 : c0, cx = 362, dl = '#7a2030';
  if (!H) return (b ? `<path d="M${cx - W},${256 - c}C${cx - 10},${248 + c * .4} ${cx + 10},${248 + c * .4} ${cx + W},${255 - c}C${cx + 11},${266 + c * .4} ${cx - 11},${266 + c * .4} ${cx - W},${256 - c}Z" fill="${b}"/>` : '') + gores([[cx - W - 2, 257 - c], [cx, 257 + c * .3], [cx + W + 2, 256 - c]], 3);
  const bulat = W < 15, bentuk = (t) => { const w = W + t, h = H + t * 1.5, y = 255 - (bulat ? 0 : c), ya = bulat ? 254 - h * .42 : 249 + c * .75 - t; return `M${cx - w},${y}C${cx - w * .75},${ya} ${cx + w * .75},${ya} ${cx + w},${y}C${cx + w * .82},${y + h * 1.25} ${cx - w * .82},${y + h * 1.25} ${cx - w},${y}Z`; };
  const id = `mb${defs.length}`, d = bentuk(0); defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  return (b ? `<path d="${bentuk(5)}" fill="${b}" stroke="${T}" stroke-width="2.2"/>` : '') + `<path d="${d}" fill="${dl}"/><g clip-path="url(#${id})">` + (H > 11 && !bulat ? `<path d="M${cx - 30},236H${cx + 30}V${253 - c * .3 + H * .16}Q${cx},${255 + c * .6 + H * .16} ${cx - 30},${253 - c * .3 + H * .16}Z" fill="#fff6e4"/>` : '') + (H > 15 ? `<ellipse cx="${cx}" cy="${257 + H}" rx="${W * .62}" ry="8" fill="#ec7d78"/>` : '') + '</g>' + (b ? '' : garis(d, 2.3));
}
export function mulut(o) {
  const e = TT.EKS, b = o.bibir, y = o.kumis === 'tebal' ? 19 : o.kumis ? 5 : 0, bk = TT.BICARA, paruh = bk ? { tutup: 25, kecil: 18, A: 27, E: 31 }[bk] ?? 0 : { licik: 47, tertawa: 40, senang: 33 }[e] ?? 0;
  // Di muka yang runcing mulut lebar dirapatkan supaya sudutnya tidak keluar dari pipi.
  const muat = paruh && !o.mulutKecil ? Math.min(1, (lebarDi(o.muka, (e === 'licik' && !bk ? 238 : 250) + Math.min(y, 5)) - 5) / paruh) : 1, g = `<g transform="translate(${muat < 1 ? (361 * (1 - muat)).toFixed(1) : 0} ${y})${muat < 1 ? ` scale(${muat.toFixed(3)} 1)` : ''}">`;
  const gigi = (d) => `<path d="${d}" fill="#fff6e4"/>`, dl = '#7a2030', st = `stroke="${T}" stroke-width="2.3"`;
  let m;
  if (TT.BICARA) { m = mulutBicara(b); if (o.mulutKecil) m = `<g transform="translate(97.7 61.2) scale(.73 .76)">${m}</g>`; if (o.kumis === 'tebal') m = `<g transform="translate(0 72) scale(1 .72)">${m}</g>`; return g + m + '</g>'; }
  if (e === 'senang') m = o.mulutKecil ? `<path d="M344,248Q362,254 380,248Q376,267 362,267Q348,267 344,248Z" fill="${dl}" ${st}/>` + gigi('M348,250.4Q362,255 376,250.4L375,255Q362,259 349,255Z') : `<path d="M333,246Q362,255 391,245Q385,272 362,273Q339,272 333,246Z" fill="${b ? b : dl}" ${st}/>` + (b ? `<path d="M338,249Q362,257 386,248Q380,267 362,268Q344,267 338,249Z" fill="${dl}"/>` : '') + gigi('M338,248.6Q362,257 386,247.6L383,255Q362,263 341,256Z') + `<path d="M349,267q13,-6 26,0q-13,7 -26,0Z" fill="#ec7d78"/>`;
  else if (e === 'kesal') m = (b ? `<path d="M343,262C350,252 357,251 362,253C368,250 376,252 383,261C376,265 350,266 343,262Z" fill="${b}"/>` : '') + gores([[334, 270], [346, 257], [362, 253], [378, 257], [391, 270]], 4) + (o.umur > 0 ? gores([[352, 274], [361, 271], [371, 274]], 1.6) : '');
  else if (e === 'cemas') m = b ? `<path d="M346,253Q362,245 379,253Q382,266 362,266Q343,266 346,253Z" fill="${dl}" ${st}/>` + gigi('M349,253Q362,248 376,253L375,257Q362,254 350,257Z') : `<path d="M338,254Q362,246 388,254Q386,266 362,264Q340,266 338,254Z" fill="#fff6e4" ${st}/>` + garis('M340,259Q362,255 386,259M350,251v14M362,249v15M374,251v14', 1.5);
  else if (e === 'licik') m = (b ? `<path d="M341,254C350,250 357,249 362,251C371,248 380,246 393,241C387,259 374,267 361,266C350,265 345,260 341,254Z" fill="${b}"/>` : '') + gores([[336, 256], [364, 261], [403, 235]], 4) + gores([[399, 229], [407, 233], [406, 242]], 2.4) + gores([[352, 270], [364, 271], [377, 265]], 1.6);
  else if (MULUT_BUKA[e]) m = MULUT_BUKA[e](b, dl, st, gigi);
  else if (e === 'sedih') m = (b ? `<path d="M345,264C350,254 357,252 362,254C368,252 375,254 380,264C374,267 351,267 345,264Z" fill="${b}"/>` : '') + gores([[339, 270], [348, 259], [362, 255], [376, 259], [385, 270]], 3.6);
  else if (e === 'malu') m = (b ? `<path d="M343,254C350,251 357,250 362,253C368,250 375,251 381,253C377,262 370,264 361,264C352,264 347,261 343,254Z" fill="${b}"/>` : '') + gores([[340, 252], [347, 259], [355, 257], [362, 254], [369, 258], [377, 259], [384, 251]], 3);
  else if (e === 'bingung') m = (b ? `<path d="M344,260C350,253 357,252 362,254C368,251 376,250 383,252C379,262 371,265 361,265C352,266 347,264 344,260Z" fill="${b}"/>` : '') + gores([[340, 264], [349, 256], [359, 260], [370, 256], [388, 249]], 3.3);
  else m = b ? `<path d="M341,252C350,248 356,247 362,250C368,247 376,248 385,251C379,260 371,264 361,264C351,264 346,259 341,252Z" fill="${b}"/>` + gores([[337, 251], [362, 256], [389, 250]], 2.6) : gores([[339, 255], [361, 258.6], [385, 254]], 2.8);
  if (o.mulutKecil && ['tertawa', 'marah', 'menangis', 'kaget'].includes(e)) m = `<g transform="translate(97.7 61.2) scale(.73 .76)">${m}</g>`;
  if (o.kumis === 'tebal' && ['tertawa', 'marah', 'menangis', 'kaget'].includes(e)) m = `<g transform="translate(0 72) scale(1 .72)">${m}</g>`;
  return g + m + (['senang', 'licik'].includes(e) || MULUT_BUKA[e] ? '' : gores([[352, 272], [361, 274.4], [370, 272]], 1.3)) + '</g>';
}
export const helaiKumis = (n, x0, x1, y0, y1, c) => garis(sim(n, (u) => { const x = x0 + (x1 - x0) * u, s = u < .5 ? -1 : 1; return `M${x.toFixed(1)},${(y0 + ra(-1, 2)).toFixed(1)}q${s * 2},4 ${s * ra(2, 5)},${ra(y1 - 3, y1)}`; }), 1.2, c);
export const KUMIS = {
  tebal: (c) => benda('M361,244C346,238 322,242 306,259C300,267 294,269 288,267C296,281 318,283 334,277C346,277 354,273 361,267C368,273 376,277 388,277C404,283 426,281 434,267C428,269 422,267 416,259C400,242 376,238 361,244Z', c, { w: 2.1, rim: 3, isi: helaiKumis(40, 304, 418, 250, 14) }),
  sikat: (c) => benda('M329,257Q333,241 361,243Q389,241 394,256Q392,263 361,260Q331,264 329,257Z', c, { w: 2, rim: 2.4, isi: helaiKumis(30, 332, 392, 246, 11) }),
  tipis: (c) => gores([[327, 255], [345, 245], [360, 248]], 4.4, c) + gores([[363, 248], [378, 245], [396, 254]], 4.4, c),
  lele: (c) => benda('M361,244C346,239 326,246 320,262C318,276 318,286 313,294C326,290 332,272 338,262C346,258 356,256 361,252C366,256 376,258 384,262C390,272 396,290 409,294C404,286 404,276 402,262C396,246 376,239 361,244Z', c, { w: 2, rim: 2.4, isi: helaiKumis(26, 322, 400, 250, 10) }),
};
export const JENGGOT = {
  kambing: (c) => benda('M344,277Q361,271 379,277Q380,296 362,314Q344,298 344,277Z', c, { w: 2, rim: 3, isi: helaiKumis(14, 347, 376, 280, 20) }),
  lebat: (c, o) => { const b = o.muka, L = (y, p) => C - lebarDi(b, y) + p, R = (y, p) => C + lebarDi(b, y) - p; return benda(hal([[L(208, -1), 206], [L(232, 12), 234], [334, 250], [361, 244], [390, 250], [R(232, 12), 234], [R(208, -1), 206], [R(246, -5), 252], [406, 296], [361, 318], [316, 296], [L(246, -5), 252]]), c, { w: 2.2, rim: 4, isi: helaiKumis(46, 300, 424, 254, 44) }); },
};
const PIPIR = (c, rim = 6, isi = '') => ({ w: 2.4, rim, isi });
export const warnaHelai = (c) => (hex(c).reduce((a, b) => a + b) > 330 ? T : campur(c, '#d98a50', .45));
/** Sesuaikan titik rambut dengan bentuk kepala. */
const pas = (o) => { const k = lebarDi(o.muka, 150) / 62, d = MUKA[o.muka][0][0] - 104; return ([a, b]) => [C + (a - C) * k, b + d * Math.max(0, Math.min(1, (232 - b) / 130))]; };
const kilap = (o, d = 'M314,112C328,94 348,86 370,85') => `<path d="${d}" fill="none" stroke="${campur(o.rambut, '#ffd9a0', .4)}" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;
export const sisir = (o, n, a, b, c) => garis(sim(n, (u) => { const m = (p, q) => (p + (q - p) * u).toFixed(1); return `M${m(a[0], a[2])},${m(a[1], a[3])}Q${m(b[0], b[2])},${m(b[1], b[3])} ${m(c[0], c[2])},${m(c[1], c[3])}`; }), 1.3, warnaHelai(o.rambut));
const bulatan = (pts, k = .6) => scallop([...pts, pts[0]], 1, k) + 'Z';
export const DEPAN = {
  pendek: (o, p) => benda(hal([[299, 184], [290, 142], [298, 104], [326, 78], [368, 68], [412, 76], [436, 106], [437, 148], [425, 184], [418, 152], [408, 128], [376, 132], [338, 116], [318, 136], [306, 158]].map(p)), o.rambut, PIPIR('', 5, sisir(o, 14, [336, 114, 420, 128], [340, 96, 420, 100], [300, 110, 434, 120]) + kilap(o))),
  gelombang: (o, p) => benda(hal([[299, 186], [288, 146], [284, 112], [304, 96], [306, 74], [336, 76], [352, 54], [382, 66], [408, 60], [420, 82], [442, 98], [438, 140], [425, 186], [419, 154], [404, 130], [382, 140], [356, 122], [334, 138], [316, 138], [306, 160]].map(p)), o.rambut, PIPIR('', 5, sisir(o, 14, [320, 134, 414, 134], [322, 100, 414, 104], [312, 90, 426, 92]) + kilap(o, 'M320,104C332,88 352,80 374,82'))),
  cepak: (o, p) => benda(hal([[299, 178], [294, 134], [308, 102], [340, 86], [382, 86], [414, 102], [428, 134], [423, 178], [416, 142], [398, 124], [361, 119], [324, 124], [306, 142]].map(p)), o.rambut, PIPIR('', 4, garis(sim(60, () => { const [x, y] = p([ra(300, 422), ra(88, 132)]); return `M${x.toFixed(1)},${y.toFixed(1)}l${ra(-2, 2).toFixed(1)},-5`; }), 1.3, warnaHelai(o.rambut)))),
  klimis: (o, p) => benda(hal([[299, 182], [289, 138], [302, 94], [342, 70], [390, 72], [426, 98], [435, 138], [424, 182], [417, 142], [400, 114], [361, 105], [322, 114], [305, 142]].map(p)), o.rambut, PIPIR('', 5, sisir(o, 16, [310, 134, 414, 134], [322, 84, 404, 84], [340, 66, 386, 66]) + kilap(o, 'M322,96C336,84 356,79 376,80'))),
  belah: (o, p) => benda(hal([[297, 200], [286, 150], [298, 102], [332, 76], [366, 80], [402, 72], [434, 104], [438, 150], [427, 200], [424, 166], [404, 138], [374, 104], [352, 134], [318, 158], [302, 172]].map(p)), o.rambut, PIPIR('', 5, sisir(o, 9, [370, 102, 366, 82], [334, 128, 318, 88], [300, 176, 290, 130]) + sisir(o, 8, [374, 102, 376, 82], [402, 122, 416, 92], [424, 174, 436, 132]) + kilap(o))),
  jabrik: (o, p) => { const k = [[299, 180], [288, 144], [280, 112], [300, 112], [298, 78], [324, 92], [332, 58], [352, 82], [370, 50], [384, 80], [410, 62], [410, 92], [438, 88], [428, 116], [442, 138], [424, 180], [416, 144], [396, 126], [380, 136], [362, 120], [346, 138], [326, 124], [306, 146]].map(p); return benda('M' + k.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L') + 'Z', o.rambut, PIPIR('', 5, sisir(o, 9, [314, 126, 410, 126], [320, 104, 402, 104], [318, 92, 404, 84]))); },
  keriting: (o, p) => benda(bulatan([[300, 172], [288, 146], [288, 118], [300, 92], [324, 74], [352, 64], [382, 66], [410, 78], [430, 100], [437, 128], [434, 154], [424, 174], [416, 150], [402, 132], [378, 126], [350, 126], [324, 134], [308, 150]].map(p), .62), o.rambut, PIPIR('', 5, garis(sim(26, () => { const [x, y] = p([ra(300, 424), ra(80, 124)]); return `M${x.toFixed(1)},${y.toFixed(1)}q4,-7 8,0q-2,6 -6,3`; }), 1.4, warnaHelai(o.rambut)))),
  poni: (o, p) => benda(hal([[293, 208], [284, 160], [292, 112], [326, 82], [366, 74], [410, 84], [436, 114], [440, 162], [431, 208], [424, 168], [418, 150], [388, 156], [361, 150], [334, 156], [306, 150], [300, 168]].map(p)), o.rambut, PIPIR('', 5, sisir(o, 16, [306, 152, 418, 152], [316, 104, 412, 104], [352, 82, 374, 82]) + kilap(o, 'M312,118C328,100 350,94 372,93'))),
  botak: (o, p) => [-1, 1].map((s) => benda(hal([[424, 128], [438, 130], [449, 148], [447, 172], [434, 188], [426, 168]].map(p).map(([a, b]) => [C + s * (a - C), b])), o.rambut, { w: 1.9, rim: s > 0 ? 3.4 : 0, isi: garis(sim(16, () => { const [a, b] = p([ra(424, 446), ra(130, 180)]); return `M${(C + s * (a - C)).toFixed(1)},${b.toFixed(1)}l${s * 3},8`; }), 1.2) })).join('') + `<path d="M372,${MUKA[o.muka][0][0] + 9}q24,6 34,26" stroke="#ffe6bd" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/>`,
  tarik: (o, p) => benda(hal([[300, 196], [289, 146], [304, 100], [361, 80], [418, 100], [434, 146], [423, 196], [415, 150], [390, 126], [361, 113], [332, 126], [307, 150]].map(p)), o.rambut, PIPIR('', 5, sisir(o, 8, [361, 112, 308, 156], [340, 106, 296, 136], [348, 82, 304, 104]) + sisir(o, 8, [361, 112, 414, 156], [382, 106, 426, 136], [374, 82, 418, 104]) + kilap(o, 'M318,112C330,98 346,92 360,90'))),
  samping: (o, p) => benda(hal([[300, 232], [284, 190], [286, 124], [322, 90], [370, 78], [414, 88], [436, 118], [442, 160], [438, 200], [428, 236], [428, 196], [420, 160], [398, 128], [386, 108], [370, 138], [338, 152], [318, 160], [306, 184]].map(p)), o.rambut, { w: 2.4, rim: 0, isi: sisir(o, 11, [386, 106, 384, 84], [362, 134, 340, 90], [310, 168, 290, 200]) + sisir(o, 7, [390, 104, 394, 86], [406, 120, 420, 110], [428, 200, 436, 210]) + kilap(o, 'M310,126C322,104 346,92 366,90') }),
  poniP: (o, p) => benda(hal([[300, 236], [284, 190], [286, 122], [322, 88], [366, 78], [412, 88], [438, 122], [440, 190], [426, 236], [424, 170], [416, 152], [388, 158], [361, 152], [334, 158], [308, 152], [302, 170]].map(p)), o.rambut, { w: 2.4, rim: 0, isi: sisir(o, 18, [306, 154, 418, 154], [314, 108, 412, 108], [350, 84, 376, 84]) + kilap(o, 'M312,118C328,100 350,94 372,93') }),
};
const juntai = (o, d) => benda(d, gelapkan(o.rambut, .2), PIPIR('', 6.5, sisir(o, 9, [280, 180, 300, 200], [256, 260, 300, 260], [250, 404, 308, 404]) + sisir(o, 9, [444, 180, 424, 200], [466, 260, 424, 260], [470, 404, 414, 404])));
export const BELAKANG = {
  panjang: (o) => juntai(o, hal([[361, 72], [424, 84], [456, 134], [462, 200], [470, 270], [484, 336], [470, 400], [430, 418], [361, 410], [292, 418], [250, 400], [238, 336], [252, 270], [260, 200], [266, 134], [298, 84]])),
  bob: (o) => juntai(o, hal([[361, 72], [424, 84], [456, 134], [464, 200], [470, 252], [462, 296], [430, 306], [361, 300], [292, 306], [260, 296], [252, 252], [258, 200], [266, 134], [298, 84]])),
  ikal: (o) => juntai(o, bulatan([[361, 68], [398, 72], [430, 90], [452, 120], [462, 154], [474, 190], [482, 230], [492, 272], [492, 316], [478, 356], [446, 378], [404, 380], [361, 376], [318, 380], [276, 378], [244, 356], [230, 316], [230, 272], [240, 230], [248, 190], [260, 154], [270, 120], [292, 90], [324, 72]], .58)),
  gondrong: (o) => juntai(o, hal([[361, 74], [420, 88], [448, 140], [454, 210], [462, 280], [452, 336], [414, 340], [361, 330], [308, 340], [270, 336], [260, 280], [268, 210], [274, 140], [302, 88]])),
  sanggul: (o) => benda(hal([[361, 28], [394, 36], [408, 62], [398, 90], [361, 100], [324, 90], [314, 62], [328, 36]]), o.rambut, PIPIR('', 4, garis('M328,74Q340,42 372,42Q398,48 392,72Q380,88 356,80Q344,68 360,60Q372,58 374,66', 1.6, warnaHelai(o.rambut)))) + (o.tusuk ? garis('M306,40L420,86', 6) + garis('M306,40L420,86', 3, o.tusuk) + tik(304, 39, 6, o.tusuk) : ''),
  konde: (o) => benda(hal([[424, 104], [462, 104], [484, 134], [482, 172], [456, 194], [424, 186]]), o.rambut, PIPIR('', 5, garis('M432,128Q462,116 470,144Q470,172 444,172Q432,160 446,148', 1.6, warnaHelai(o.rambut)))),
  kuncir: (o) => benda(hal([[414, 92], [452, 84], [486, 116], [500, 180], [494, 244], [470, 284], [462, 230], [454, 176], [430, 140]]), o.rambut, PIPIR('', 5, sisir(o, 7, [424, 104, 440, 92], [456, 130, 486, 130], [468, 268, 492, 220]))) + benda(hal([[420, 92], [436, 92], [440, 118], [424, 122]]), o.ikat ?? '#d4493f', { w: 1.8, rim: 0 }),
  kepang: (o) => [-1, 1].map((s) => [0, 1, 2, 3].map((i) => benda(hal([[C + s * (72 + i * 2), 236 + i * 30], [C + s * (96 - i), 240 + i * 30], [C + s * (92 - i), 270 + i * 30], [C + s * (74 + i), 272 + i * 30]]), o.rambut, { w: 1.9, rim: s > 0 ? 3 : 0 })).join('') + tik(C + s * 84, 362, 7, o.ikat ?? '#d4493f')).join(''),
};
export const TOPI = {
  peci: (o) => benda('M294,138L303,68Q361,48 419,68L429,138Q361,112 294,138Z', o.warnaTopi ?? '#241f2c', { w: 2.4, rim: 5, tik: 24, kotak: [300, 66, 424, 128], sudut: 88, pj: 9, tikW: 1, bayang: 'M280,40H330Q318,90 322,140H280Z', isi: garis('M303,74Q361,54 419,74', 1.4, '#6a6278') }),
  haji: (o) => benda('M296,136Q296,72 361,66Q428,72 427,136Q361,112 296,136Z', '#f6efdf', { w: 2.4, rim: 4, bayang: 'M280,50H326Q312,96 316,140H280Z', gelap: '#6a5a90', isi: garis('M300,122Q361,98 424,122M306,104Q361,82 416,104', 1.6, '#b9a88a') + garis(sim(9, (u) => `M${312 + 98 * u},${(114 - 18 * Math.sin(u * 3.14)).toFixed(1)}l5,-7l5,7`), 1.4, '#b9a88a') }),
  topi: (o) => benda('M293,140Q290,72 361,66Q432,72 430,140Q361,118 293,140Z', o.warnaTopi, { w: 2.4, rim: 5, bayang: 'M280,50H326Q312,100 316,146H280Z', isi: garis('M361,66V122M324,76Q314,100 318,128M398,76Q410,100 406,128', 1.4) + (o.logoTopi ? `<circle cx="372" cy="100" r="13" fill="${o.logoTopi}"/>` : '') }) + benda('M330,136Q376,112 440,128Q470,138 482,152Q430,146 398,150Q356,150 330,136Z', gelapkan(o.warnaTopi, .2), { w: 2.2, rim: 3 }),
  caping: () => benda('M206,152Q290,108 361,34Q432,108 516,152Q440,140 361,138Q282,140 206,152Z', '#e0b866', { w: 2.4, rim: 6, bayang: 'M200,20H330Q290,110 300,160H200Z', isi: garis(sim(15, (u) => `M361,36L${(212 + 298 * u).toFixed(0)},152`), 1.1, '#8a5f2c') + garis('M316,84Q361,96 406,84M274,118Q361,126 448,118M340,58Q361,64 382,58', 1.6, '#8a5f2c') }) + garis('M300,142Q290,240 340,288M422,142Q432,240 382,288', 2, '#8a5f2c'),
  helm: (o) => benda('M284,206Q272,56 361,54Q450,56 438,206L424,204Q428,142 408,132Q361,118 314,132Q296,142 298,204Z', o.warnaTopi, { w: 2.6, rim: 6, bayang: 'M270,40H330Q304,90 300,210H270Z', isi: `<path d="M340,56h14v66h-14ZM368,56h14v66h-14Z" fill="#fff4d8"/>` }) + benda('M300,128Q361,104 422,128L426,146Q361,124 296,146Z', '#2b2836', { w: 2, rim: 2 }) + garis('M296,206Q304,268 340,290M426,206Q418,268 384,290', 3.4),
  kerpus: (o) => benda('M290,150Q286,62 361,60Q438,62 434,150Q361,128 290,150Z', o.warnaTopi, { w: 2.4, rim: 5, isi: garis(sim(9, (u) => `M${304 + 114 * u},64V146`), 1.2) }),
  koki: () => benda(bulatan([[300, 104], [290, 70], [312, 42], [348, 34], [384, 34], [416, 46], [432, 74], [422, 106]], .6), '#fbf4e4', { w: 2.4, rim: 4, isi: garis('M322,96Q318,74 326,60M361,96V56M400,96Q404,74 396,60', 1.6) }) + benda('M296,136L300,98Q361,82 422,98L427,136Q361,114 296,136Z', '#fbf4e4', { w: 2.2, rim: 3 }),
};
export function hijab(o) {
  const h = o.kain, g = gelapkan(h, .38), jahit = o.motif ? motif(o.motif, o.warnaMotif ?? '#fff1cf', [250, 80, 480, 400], 34) : '';
  const luar = benda(hal([[361, 66], [410, 76], [446, 112], [458, 168], [458, 228], [470, 282], [488, 326], [470, 362], [420, 388], [364, 408], [306, 390], [252, 364], [234, 328], [252, 282], [264, 228], [264, 168], [276, 112], [312, 76]]), h, { w: 2.6, rim: 7, tik: 30, kotak: [250, 80, 480, 400], sudut: 80, pj: 9, gelap: '#0c1026', bayang: 'M200,60H300C272,120 284,220 270,290C262,330 276,380 300,420H200Z',
    isi: jahit + gores([[290, 118], [276, 170], [282, 226]], 2.8) + gores([[436, 122], [446, 176], [440, 236]], 2.8) + gores([[322, 88], [360, 78], [398, 90]], 2.2) + `<path d="M380,76q36,8 48,36" fill="none" stroke="${terangkan(h, .45)}" stroke-width="7" stroke-linecap="round" opacity=".7"/>` });
  const dalam = benda(hal([[361, 98], [406, 108], [432, 150], [433, 206], [418, 258], [388, 292], [361, 300], [334, 292], [304, 258], [289, 206], [290, 150], [316, 108]]), o.ciput ?? g, { w: 1.8, rim: 0 });
  const isi = (o.motif ? motif(o.motif, o.warnaMotif ?? '#fff1cf', [270, 300, 450, 380], 10) : ''), l = campur(h, '#ffffff', .1);
  const bawah = {
    segi: () => benda('M292,244C298,286 330,304 361,304C392,304 424,286 430,244C446,270 458,300 454,326C420,344 392,352 361,378C330,352 300,342 268,326C266,298 276,268 292,244Z', l, { w: 2, rim: 0, bayang: 'M250,240H306C292,280 306,330 344,372H250Z', gelap: '#0c1026', isi: isi + gores([[288, 272], [318, 306], [358, 314]], 2.4) + gores([[434, 272], [404, 308], [366, 316]], 2.4) + gores([[280, 302], [314, 330], [352, 338]], 2) + gores([[442, 302], [410, 330], [374, 342]], 2) }) + (o.bros ? benda(hal([[361, 312], [370, 321], [361, 330], [352, 321]]), o.bros, { w: 1.8, rim: 0 }) : ''),
    silang: () => benda('M290,240C300,290 340,304 372,306C408,300 426,276 432,240C452,280 462,312 456,338C420,330 380,344 330,398C304,394 278,384 256,368C262,318 274,276 290,240Z', l, { w: 2, rim: 0, bayang: 'M240,240H304C296,290 300,340 320,400H240Z', gelap: '#0c1026', isi: isi + gores([[296, 268], [336, 304], [392, 308]], 2.6) + gores([[290, 300], [330, 326], [400, 322]], 2.4) + gores([[282, 334], [322, 348], [384, 336]], 2.2) + gores([[276, 362], [306, 372], [344, 364]], 1.8) }),
    polos: () => gores([[296, 262], [326, 304], [361, 312]], 2.6) + gores([[426, 262], [396, 304], [362, 312]], 2.6) + gores([[280, 304], [310, 340], [350, 356]], 2.4) + gores([[442, 304], [412, 340], [372, 356]], 2.4) + isi,
  }[o.model ?? 'segi']();
  return [luar + dalam, bawah];
}
export const LEBAR = { kurus: .9, sedang: 1, gemuk: 1.13, anak: .78 };
/** Badan utuh: meramping di pinggang. Baju terusan melebar sampai betis. */
const badanPenuh = (o, x, dy, Y) => { const g = o.goyang ?? 0, bw = o.bawahan.jenis === 'terusan' && o.kaki === 'duduk' ? `C${x(232)},550 ${x(222)},580 ${x(222)},620C${x(222)},660 ${x(236)},700 ${x(236)},${Y}Q361,${Y + 14} ${x(486)},${Y}C${x(486)},700 ${x(500)},660 ${x(500)},620C${x(500)},580 ${x(490)},550 ${x(476)},520` : o.bawahan.jenis === 'terusan' ? `C${x(248)},580 ${x(218) + g * .5},${Y - 90} ${x(204) + g},${Y}Q361,${Y + 16} ${x(518) + g},${Y}C${x(504) + g * .5},${Y - 90} ${x(474)},580 ${x(476)},520` : `L${x(240)},${Y}Q361,${Y + 9} ${x(482)},${Y}L${x(476)},520`;
  return `M${x(302)},${294 + dy}C${x(264)},${304 + dy} ${x(230)},${322 + dy} ${x(212)},${366 + dy}C${x(212)},412 ${x(242)},452 ${x(246)},520${bw}C${x(480)},452 ${x(510)},412 ${x(510)},${366 + dy}C${x(492)},${322 + dy} ${x(458)},${304 + dy} ${x(420)},${294 + dy}Z`; };
/** Garis luar badan depan atau serong. */
function garisBadan(o) {
  const Y = ujungBaju(o), k = LEBAR[o.badan ?? 'sedang'], x = (n) => C + (n - C) * k, dy = o.badan === 'anak' ? 16 : 0;
  return o.arahBadan === 'serong' ? badanSerong(o, dy, Y).d : o.penuh ? badanPenuh(o, x, dy, Y) : `M${x(302)},${294 + dy}C${x(264)},${304 + dy} ${x(230)},${322 + dy} ${x(212)},${366 + dy}C${x(200)},410 ${x(194)},460 ${x(192)},545H${x(530)}C${x(528)},460 ${x(522)},410 ${x(510)},${366 + dy}C${x(492)},${322 + dy} ${x(458)},${304 + dy} ${x(420)},${294 + dy}Z`;
}
function badan(o) {
  const Y = ujungBaju(o), penuh = !!o.penuh, b = o.baju, k = LEBAR[o.badan ?? 'sedang'], x = (n) => C + (n - C) * k, c = b.warna, dy = o.badan === 'anak' ? 16 : 0, SB = penuh ? 280 : 268, YC = penuh ? Math.min(Y + 62, 640) : 545;
  const isiMotif = b.motif ? motif(b.motif, b.warnaMotif ?? '#fff1cf', [x(190), 310, o.gaun ? 560 : x(532), o.gaun ? o.gaun.bawah : penuh ? Y : 530], (b.motif === 'batik' ? 34 : 44) * (penuh ? ((o.gaun?.bawah ?? Y) - 310) / 220 : 1)) : '';
  const sr = o.arahBadan === 'serong' ? badanSerong(o, dy, Y) : null, d = garisBadan(o);
  let t = benda(d, c, { w: 2.4, tik: penuh ? Math.round(60 * (Y - 320) / 200) : 60, kotak: [x(200), 320, x(520), penuh ? Y : 520], sudut: 80, pj: 10, rim: 6.5, bayang: `M150,338H${x(206)}C${x(238)},352 ${x(SB - 10)},396 ${x(SB)},${Y}H150ZM296,292H426C428,324 400,348 361,348C322,348 294,324 296,292Z`,
    isi: isiMotif + gores([[x(246), 384], [x(262), 404], [x(262), 432]], 2.6) + gores([[x(474), 378], [x(460), 400], [x(464), 430]], 2.6) });
  const dasar = t; if (sr) t = '';
  const j = b.jenis, hj = !!o.kain, gl = gelapkan(c, .2), tr = campur(c, '#ffe6b0', .16);
  const kancing = (y0 = 372) => garis(`M361,352C363,390 363,440 362,${Y}`, 2) + [y0, y0 + 34, y0 + 68, y0 + 102].map((y) => tik(366, y, 3, gelapkan(c, .4), 1.2)).join('');
  const kerah = (w) => benda('M314,298L361,352L336,380L290,322Q300,306 314,298Z', w, { w: 2, rim: 0 }) + benda('M408,298L361,352L386,380L432,322Q422,306 408,298Z', w, { w: 2, rim: 3 });
  const leher = hj ? '' : benda(`M326,${256}C326,290 320,306 310,314L361,356L412,314C402,306 396,290 396,256Z`, o.kulit, { w: 2, rim: 3, bayang: 'M318,250H404V294C390,314 332,314 318,294Z', gelap: '#3a1024', isi: o.umur > 1 ? gores([[330, 300], [361, 312], [392, 300]], 1.9) : '' }) + (o.umur > 1 ? '' : garis('M346,320q8,7 15,9M376,320q-8,7 -15,9', 1.2));
  if (j === 'dinas' || j === 'putih') {
    t += leher + (hj ? '' : kerah(tr)) + kancing(384) + [-1, 1].map((s) => benda(hal([[C + s * 78 * k, 314 + dy], [C + s * 118 * k, 332 + dy], [C + s * 108 * k, 346 + dy], [C + s * 68 * k, 327 + dy]]), j === 'dinas' ? '#8a5f2c' : '#2b3c66', { w: 1.8, rim: 0 })).join('')
      + (hj ? '' : garis('M306,398h40v30q-20,10 -40,0ZM398,398h42v30q-21,10 -42,0Z', 1.5) + tik(306, 384, 6.6, '#f0b93a')) + benda('M400,374l42,-2l1,14l-42,2Z', '#1d1a22', { w: 1.6, rim: 0 }) + garis('M407,381.6l28,-1.4', 2.2, '#efe2c0');
  } else if (j === 'kemeja' || j === 'batik') t += leher + (hj ? '' : kerah(tr)) + kancing(384) + (b.saku ? garis('M398,396h42v32q-21,10 -42,0Z', 1.6) + (b.pulpen ? garis('M412,386v24', 5) + garis('M412,386v24', 2.6, '#3f73c4') : '') : '');
  else if (j === 'koko') t += leher + (hj ? '' : benda('M310,300Q330,330 361,342Q392,330 412,300L418,314Q398,346 361,358Q324,346 304,314Z', tr, { w: 2, rim: 2 })) + garis('M352,356V452H370V356', 1.7) + [374, 400, 426].map((y) => tik(361, y, 3, '#f0b93a', 1.2)).join('') + garis('M344,372v66M378,372v66', 2.4, b.bordir ?? '#d99a3c');
  else if (j === 'kaos' || j === 'polo') t += leher + (hj ? '' : j === 'polo' ? kerah(gl) + garis('M352,360V404H370V358', 1.6) + tik(361, 378, 2.6, '#fff') : benda('M306,300Q326,340 361,346Q396,340 416,300L426,308Q404,356 361,360Q318,356 296,308Z', gl, { w: 2, rim: 2 })) + (b.tulisan ? `<text x="361" y="424" text-anchor="middle" font-family="Fredoka,'Segoe UI',sans-serif" font-weight="700" font-size="28" fill="${b.warnaTulisan ?? '#fff1cf'}">${TT.aman(TT.KECIL ? '' : b.tulisan)}</text>` : '');
  else if (j === 'jaket') t += leher + (hj ? '' : benda('M298,300Q312,330 361,352L356,378Q306,360 282,318Z', gl, { w: 2, rim: 0 }) + benda('M424,300Q410,330 361,352L366,378Q416,360 440,318Z', gl, { w: 2, rim: 3 })) + garis(`M361,366V${Y}`, 5) + garis(`M361,366V${Y}`, 2, '#e9dcc0') + (b.pita ? `<path d="${penuh ? `M${x(234)},430H${x(488)}L${x(486)},446H${x(236)}Z` : `M${x(204)},430H${x(520)}V446H${x(198)}Z`}" fill="${b.pita}" opacity=".95"/>` : '');
  else if (j === 'jas') t += leher + benda('M322,304L361,350L400,304L420,330L378,430H344L302,330Z', b.dalam ?? '#f6efdf', { w: 1.8, rim: 0, gelap: '#4a4a80', bayang: 'M296,290H340L352,440H330Z' }) + (hj ? '' : kerah('#f6efdf')) + (b.dasi ? benda('M352,352h18l5,14l-6,8l12,70l-20,20l-20,-20l12,-70l-6,-8Z', b.dasi, { w: 1.9, rim: 2.4 }) : '') + benda(`M300,302L344,436L336,${Y}H250L276,386L250,372L284,316Z`, tr, { w: 2, rim: 0, bayang: `M240,290H296L300,${Y}H240Z` }) + benda(`M422,302L380,436L388,${Y}H474L448,386L474,372L438,316Z`, tr, { w: 2, rim: 3 }) + (b.pin ? tik(424, 372, 6, '#f0b93a') : '');
  else if (j === 'kebaya') t += leher + (hj ? '' : benda('M304,300Q316,360 361,412Q406,360 418,300L432,312Q420,376 361,440Q302,376 290,312Z', b.warnaMotif ?? '#fff1cf', { w: 2, rim: 2 })) + garis(`M361,430V${Y}`, 1.8) + tik(361, 440, 5, '#f0b93a');
  else if (j === 'daster') t += leher + (hj ? '' : benda('M300,300Q322,350 361,354Q400,350 422,300L434,310Q410,372 361,374Q312,372 288,310Z', b.pinggir ?? '#fff1cf', { w: 2, rim: 2 }));
  if (penuh && o.bawahan.jenis === 'terusan' && o.kaki === 'duduk') t += pangkuan(k, 652 - dy * 2);
  if (penuh && o.bawahan.jenis === 'terusan' && o.kaki !== 'duduk') t += [-70, -20, 36, 82].map((n, i) => gores([[x(C + n * .7), 560 + i % 2 * 24], [x(C + n * 1.05) + o.goyang * .5, 690], [x(C + n * 1.35) + o.goyang, Y - 8 - i % 2 * 26]], 2.4)).join('');
  if (b.celemek) t += benda(`M308,386H414L424,${YC}H298Z`, b.celemek, { w: 2.2, rim: 3, isi: garis('M322,440h78v54h-78Z', 1.6) }) + garis(`M312,388L${x(268)},312M410,388L${x(454)},312`, 7) + garis(`M312,388L${x(268)},312M410,388L${x(454)},312`, 4, b.celemek);
  if (b.rompi) t += [-1, 1].map((s) => benda(`M${C + s * 46},308L${C + s * 104 * k},322L${C + s * 116 * k},${Y}H${C + s * 30}V420Z`, b.rompi, { w: 2.2, rim: s > 0 ? 4 : 0, isi: garis(`M${C + s * 52},440h${s * 44}v40h${-s * 44}Z`, 1.6) })).join('');
  if (o.kalung) t += hj ? '' : `<path d="M330,312Q361,354 392,312" fill="none" stroke="${T}" stroke-width="5"/><path d="M330,312Q361,354 392,312" fill="none" stroke="${o.kalung}" stroke-width="3"/>` + tik(361, 336, 5, o.kalung);
  if (o.idcard) t += garis('M310,316L356,424M412,316L366,424', 5) + garis('M310,316L356,424M412,316L366,424', 3, o.idcard) + benda('M338,424H384V486H338Z', '#f6efdf', { w: 2, rim: 0, isi: `<path d="M338,424H384V440H338Z" fill="${o.idcard}"/><circle cx="361" cy="456" r="8" fill="${o.kulit}"/><path d="M347,480q14,-20 28,0Z" fill="${c}"/>` });
  if (o.selempang) t += benda(`M${x(252)},322L${x(292)},304L${x(penuh ? 478 : 500)},${Y}H${x(penuh ? 418 : 440)}Z`, o.selempang, { w: 2, rim: 3 });
  if (o.sarung) t += benda(hal([[x(420), 298], [x(470), 312], [x(484), 380], [x(478), 470], [x(436), 474], [x(430), 380], [x(400), 320]]), o.sarung, { w: 2, rim: 4, isi: motif('kotak', '#fff1cf', [390, 290, 500, 480], 9) });
  if (o.syal) t += benda('M296,296Q361,344 426,296L440,322Q361,376 282,322Z', o.syal, { w: 2.2, rim: 3 }) + benda('M390,336L424,326L436,420L404,426Z', o.syal, { w: 2.2, rim: 3, isi: garis('M408,400v24M418,398v24M428,396v24', 1.4) });
  return sr ? sr.susun(dasar, t) : t;
}

// ---------- barang
const krp = 'M417,438L413,451L403,461L390,467L376,466L364,459L356,447L355,434L361,421L372,413L386,409L400,413L411,422Z';
export const BARANG = {
  hp: (o) => benda('M500,262q-7,1 -6,8l11,84q1,7 8,6l38,-6q7,-1 6,-8l-11,-84q-1,-7 -8,-6Z', o.warnaBarang ?? '#3a4a78', { w: 2.4, rim: 4, isi: `<path d="M502,270l18,-3l3,22l-18,3Z" fill="#1d1a2c"/><circle cx="510" cy="275" r="3.4" fill="#8a96b8"/><circle cx="512.6" cy="285" r="3.4" fill="#8a96b8"/>` }),
  kunci: () => benda('M518,372L512,276Q492,268 492,246Q494,230 508,224L510,246L526,248L532,226Q546,236 544,254Q542,270 530,276L538,370Q528,382 518,372Z', '#aeb9c8', { w: 2.4, rim: 4, isi: garis('M522,290l5,70', 1.6) }),
  obeng: () => benda('M522,224h8l2,70h-10Z', '#c3ccd8', { w: 2, rim: 2 }) + benda('M514,292Q528,284 540,292L542,366Q528,378 514,366Z', '#d99a3c', { w: 2.2, rim: 4, isi: garis('M522,298v62M532,298v62', 1.5) }),
  sutil: () => benda('M524,268L536,370H526L514,270Z', '#8a5a34', { w: 2, rim: 2 }) + benda('M492,196L540,190L542,262Q518,280 500,266Z', '#c3ccd8', { w: 2.3, rim: 4, isi: garis('M506,206l3,46M518,204l3,48M530,203l2,46', 2) }),
  sendok: () => benda('M522,262L534,370H524L512,264Z', '#a87342', { w: 2, rim: 2 }) + benda(hal([[498, 200], [526, 192], [544, 212], [540, 248], [518, 268], [498, 246]]), '#b9814a', { w: 2.3, rim: 4, isi: garis('M510,208Q500,232 514,252', 2) }),
  gunting: () => benda('M520,290L506,206Q516,204 522,216L532,288ZM524,290L544,208Q536,204 530,216L518,288Z', '#c3ccd8', { w: 2, rim: 2 }) + garis('M512,300q-16,8 -12,28q14,14 24,-2q2,-16 -8,-28M532,300q18,4 18,24q-10,18 -24,4q-6,-16 2,-28', 7) + garis('M512,300q-16,8 -12,28q14,14 24,-2q2,-16 -8,-28M532,300q18,4 18,24q-10,18 -24,4q-6,-16 2,-28', 3.6, '#d4493f'),
  peluit: () => garis('M520,330Q470,380 420,330', 3, '#d4493f') + benda('M486,286H540V302Q546,326 522,330Q500,330 500,306L486,304Z', '#f0b93a', { w: 2.2, rim: 3, isi: `<circle cx="522" cy="310" r="7" fill="${T}"/>` }),
  buku: (o) => benda('M488,250L550,240L562,352L500,362Z', o.warnaBarang ?? '#b4473f', { w: 2.3, rim: 4, isi: `<path d="M500,268L540,262L542,284L503,290Z" fill="#f3e6c8"/>` + garis('M496,250L508,360', 1.8) }),
  amplop: () => benda('M476,262L560,250L572,320L488,332Z', '#e9c98e', { w: 2.3, rim: 4, isi: garis('M476,262L528,300L560,250', 1.9) + `<circle cx="526" cy="296" r="8" fill="#b4473f"/>` }),
  uang: () => [[-16, -10], [0, 0], [16, 12]].map(([r, dx]) => `<g transform="rotate(${r} 530 360) translate(${dx} 0)">${benda('M508,254H548V346H508Z', '#e0706a', { w: 2, rim: 0, isi: `<circle cx="528" cy="298" r="13" fill="#f6b8a8"/>` + garis('M514,262h28M514,338h28', 1.6) })}</g>`).join(''),
  kopi: () => benda('M494,268H556L548,352H502Z', '#f3e6c8', { w: 2.3, rim: 4, isi: `<path d="M490,290H560V326H490Z" fill="#8a5434"/>` }) + benda('M488,254H562V270H488Z', '#5a3426', { w: 2.1, rim: 2 }) + garis('M512,246q-8,-12 0,-22M534,246q-8,-12 0,-22', 3.4, '#fff1d8'),
  kamera: () => benda('M462,272H486L494,258H528L536,272H562V336H462Z', '#3a3646', { w: 2.4, rim: 4 }) + tik(510, 304, 24, '#6a6880', 2.2) + tik(510, 304, 15, '#2a3a5a', 2) + `<circle cx="505" cy="298" r="4.6" fill="#cfe4f4"/>`,
  mik: () => benda('M516,300L538,298L542,372Q530,380 522,372Z', '#3a3646', { w: 2.2, rim: 3 }) + benda(hal([[504, 250], [526, 238], [548, 250], [550, 280], [528, 302], [506, 284]]), '#aeb9c8', { w: 2.3, rim: 4, isi: garis('M506,258l42,30M504,272l32,24M520,242l30,24M546,254l-40,28M550,272l-30,24M534,242l-30,24', 1.2) }),
  bunga: () => garis('M526,372L512,290M526,372L528,280M526,372L544,292', 5) + garis('M526,372L512,290M526,372L528,280M526,372L544,292', 2.8, '#4f8f5c') + [[506, 268, '#e88fa4'], [530, 246, '#f0b93a'], [550, 274, '#e0605a'], [528, 282, '#fbf0dc']].map(([a, b, c]) => benda(bulatan([0, 1, 2, 3, 4, 5].map((i) => [a + 13 * Math.cos(i * 1.047), b + 13 * Math.sin(i * 1.047)]), .62), c, { w: 1.9, rim: 0 }) + tik(a, b, 4.6, '#d9813a', 1.2)).join(''),
  palu: () => benda('M520,270L536,268L544,374H528Z', '#a87342', { w: 2.2, rim: 3 }) + benda('M488,232L556,226Q566,240 558,262L490,268Z', '#8a94a6', { w: 2.4, rim: 4 }),
  kipas: (o) => benda('M524,372L464,268Q520,206 582,262Z', o.warnaBarang ?? '#d9813a', { w: 2.3, rim: 4, isi: garis(sim(7, (u) => `M524,372L${466 + 114 * u},${(264 - 34 * Math.sin(u * 3.14)).toFixed(0)}`), 1.5) + garis('M480,292Q522,250 568,288', 3, '#fff1cf') }),
  suntik: () => garis('M526,214v26', 3) + benda('M514,240H540V336H514Z', '#dff0f0', { w: 2.2, rim: 3, isi: `<path d="M514,280H540V336H514Z" fill="#8fc7d8"/>` + garis('M530,250h10M530,264h10M530,278h10M530,292h10', 1.5) }) + garis('M527,336v26M514,364h26', 5),
  termos: () => benda('M500,272H554V366Q527,378 500,366Z', '#4f8f7c', { w: 2.4, rim: 4, isi: garis('M500,300H554M500,340H554', 3, '#f3e6c8') }) + benda('M508,244H546V272H508Z', '#c3ccd8', { w: 2.2, rim: 3 }),
  madu: () => benda('M498,280Q498,270 508,270H546Q556,270 556,280V352Q556,362 546,362H508Q498,362 498,352Z', '#e8a02c', { w: 2.4, rim: 4, isi: `<path d="M504,302H550V336H504Z" fill="#fff1cf"/><path d="M518,319q9,-10 18,0q-9,10 -18,0Z" fill="${T}"/>` }) + benda('M502,254H552V272H502Z', '#fff1cf', { w: 2.2, rim: 2 }),
  stabilo: () => benda('M514,270H542V368H514Z', '#e4e04a', { w: 2.2, rim: 3 }) + benda('M518,240L536,234L540,270H516Z', '#f7f3a0', { w: 2, rim: 2 }),
  pensil: () => benda('M516,250L528,222L540,250V372H516Z', '#f0b93a', { w: 2.2, rim: 3, isi: `<path d="M514,250L528,220L542,250Z" fill="#f3dcb8"/><path d="M523,232L528,220L533,232Z" fill="${T}"/>` + garis('M524,252v116M533,252v116', 1.3) }),
  stempel: () => benda('M508,262q0,-24 20,-24t20,24q0,14 -9,26l3,56h-28l3,-56q-9,-12 -9,-26Z', '#a8602f', { w: 2.3, rim: 4 }) + benda('M494,356H562V382H494Z', '#7a4226', { w: 2.3, rim: 3 }) + benda('M498,382H558V391H498Z', '#b4473f', { w: 1.8, rim: 0 }),
  kapur: () => benda('M518,264H536V356H518Z', '#fbf4e4', { w: 2.1, rim: 0 }),
  kunciRumah: () => garis('M526,330V282', 7) + garis('M526,330V282', 4, '#f0b93a') + tik(526, 268, 17, '#f0b93a', 2.4) + tik(526, 268, 7, '#5a3426', 1.6) + garis('M528,318h12M528,306h9', 6) + garis('M528,318h12M528,306h9', 3, '#f0b93a'),
  sisir: () => benda('M500,226H526V372H512V240H500Z', '#d4538a', { w: 2.2, rim: 0, isi: '' }) + garis(sim(13, (u) => `M500,${(232 + 92 * u).toFixed(0)}h14`), 3),
};
export const PERUT = {
  kerupuk: () => benda(krp, '#f8e6b8', { w: 2, rim: 0, isi: garis('M366,438q2,-18 20,-18t19,17q-1,14 -17,15t-14,-12q2,-8 11,-8t8,8', 2, '#d99a4c') }),
  teh: () => benda('M358,404H416L408,470H366Z', '#a8432a', { w: 2, rim: 4, isi: `<path d="M352,398H420V416H352Z" fill="#e6c9a8"/>` }) + garis('M374,392q-8,-12 0,-22M396,392q-8,-12 0,-22', 3.4, '#fff1d8'),
  mangga: () => benda(hal([[362, 424], [386, 408], [414, 418], [420, 446], [402, 468], [374, 464], [358, 446]]), '#e8b03a', { w: 2.2, rim: 4, isi: `<path d="M352,400H384Q372,436 380,476H352Z" fill="#7aa04a" opacity=".8"/>` }) + garis('M388,410q2,-10 10,-12', 3) + benda('M396,400q18,-12 30,2q-16,10 -30,-2Z', '#4f8f5c', { w: 1.8, rim: 0 }),
  sayur: () => benda(bulatan([[352, 400], [366, 376], [390, 368], [414, 378], [424, 402]], .7), '#5a9a52', { w: 2.2, rim: 4, isi: garis('M372,396q4,-16 10,-20M392,396q0,-16 4,-22M408,398q2,-10 6,-14', 1.5) }) + benda('M366,398H412L402,474H378Z', '#dff0c4', { w: 2, rim: 3, isi: garis('M380,402v66M390,402v68M400,402v64', 1.4) }),
  kalkulator: () => benda('M352,392H420V478H352Z', '#4a4660', { w: 2.3, rim: 4, isi: `<path d="M359,400H413V418H359Z" fill="#bfe0b8"/>` + [0, 1, 2].map((r) => [0, 1, 2].map((k) => `<rect x="${360 + k * 19}" y="${426 + r * 16}" width="14" height="11" rx="2" fill="${k === 2 ? '#d9813a' : '#e9dcc0'}"/>`).join('')).join('') }),
  uangKecil: () => benda('M352,416L420,404L428,450L360,462Z', '#e0706a', { w: 2, rim: 2, isi: `<circle cx="390" cy="433" r="12" fill="#f6b8a8"/>` }),
  bola: () => tik(388, 438, 32, '#f6efdf', 2.3) + garis('M360,424Q388,434 418,426M388,406Q378,440 392,470M362,452Q390,444 414,458', 2),
  boneka: () => tik(372, 404, 9, '#a87342', 2) + tik(404, 404, 9, '#a87342', 2) + tik(388, 420, 21, '#b9814a', 2.2) + benda(hal([[388, 440], [410, 452], [408, 478], [368, 478], [366, 452]]), '#b9814a', { w: 2.2, rim: 3 }) + `<circle cx="381" cy="417" r="2.6" fill="${T}"/><circle cx="395" cy="417" r="2.6" fill="${T}"/><ellipse cx="388" cy="426" rx="6" ry="4.4" fill="#f3dcb8"/>`,
};
const wadah = (w, d = 'M276,424H446V545H276Z') => benda(d, w, { w: 2.4, rim: 5, bayang: 'M260,400H312V545H260Z', tik: 14, kotak: [290, 430, 440, 510], sudut: 88, pj: 9 });
const lb = (s, w = '#a93523', b = '#f6ecd4') => benda('M316,436H406V470H316Z', b, { w: 1.8, rim: 0 }) + (TT.KECIL ? '' : `<text x="361" y="${460}" text-anchor="middle" font-family="Fredoka,'Segoe UI',sans-serif" font-weight="700" font-size="${s.length > 6 ? 15 : 20}" letter-spacing="1" fill="${w}">${TT.aman(s)}</text>`);
export const PELUK = {
  map: (o) => benda('M288,398L434,390L436,412H292Z', '#f8f0dc', { w: 1.5, rim: 0 }) + wadah(o.warnaBarang ?? '#3f73c4', 'M276,404L300,403L306,394H344L350,402L446,400V545H276Z') + (o.label ? lb(o.label) : ''),
  clip: (o) => wadah('#a8703f', 'M280,392H442V545H280Z') + benda('M292,408H430V545H292Z', '#f8f0dc', { w: 1.8, rim: 0, isi: garis('M306,432h100M306,448h112M306,464h84M306,480h104', 2, '#8b7a86') + garis('M400,424l6,7l12,-15', 3.4, '#4f8f5c') }) + benda('M338,384H384L390,406H332Z', '#aeb9c8', { w: 2.1, rim: 2 }),
  kardus: () => wadah('#c9935a', 'M268,404H454V545H268Z') + garis('M268,424H454M361,404V545', 2) + `<path d="M349,404H373V452H349Z" fill="#e9cf9a" stroke="${T}" stroke-width="1.6"/>`,
  laptop: () => wadah('#aeb9c8', 'M272,396Q272,388 280,388H442Q450,388 450,396V545H272Z') + benda(hal([[361, 430], [374, 444], [361, 458], [348, 444]]), '#f0b93a', { w: 1.6, rim: 0 }),
  gorengan: () => [[296, 402], [328, 392], [362, 398], [394, 390], [426, 402], [312, 416], [346, 414], [380, 414], [412, 416]].map(([a, b], i) => benda(hal([[a - 18, b], [a - 6, b - 14], [a + 14, b - 11], [a + 19, b + 4], [a + 4, b + 13], [a - 13, b + 11]]), i % 2 ? '#d9892f' : '#c4742a', { w: 1.9, rim: 2, tik: 4, kotak: [a - 14, b - 8, a + 14, b + 8] })).join('') + wadah('#d8b070', 'M262,414Q361,440 460,414L444,476Q361,500 278,476Z') + garis('M274,436Q361,462 448,436M280,456Q361,480 442,456', 1.6),
  keranjang: () => benda(bulatan([[290, 408], [296, 382], [318, 368], [340, 376], [350, 400]], .7), '#5a9a52', { w: 2.2, rim: 0 }) + tik(372, 396, 17, '#d4493f', 2.1) + tik(402, 392, 16, '#d4493f', 2.1) + benda('M414,416L436,362Q448,356 446,372L436,418Z', '#e8842c', { w: 2.1, rim: 2 }) + wadah('#c9935a', 'M266,412H456L440,545H282Z') + garis('M270,436H452M274,460H448M278,484H444', 2) + garis(sim(8, (u) => `M${284 + 154 * u},412V545`), 1.4),
  nasi: () => [0, 1, 2].map((i) => wadah(i === 1 ? '#fbf4e4' : '#f3e6c8', `M274,${484 - i * 38}H448V${524 - i * 38}H274Z`) + `<path d="M276,${498 - i * 38}H446V${508 - i * 38}H276Z" fill="#4f8f7c"/>`).join('') + tik(361, 428, 11, '#d99a3c'),
  buku: (o) => [['#4f8f7c', 0], ['#d99a3c', 6], ['#b4473f', -4]].map(([c, d], i) => wadah(c, `M${276 + d},${472 - i * 34}H${446 + d}V${508 - i * 34}H${276 + d}Z`) + `<path d="M${284 + d},${480 - i * 34}H${444 + d}V${499 - i * 34}H${284 + d}Z" fill="#f3e6c8"/>`).join(''),
  kain: () => wadah('#d9698a', 'M272,410Q361,392 450,410L446,452H276Z') + wadah('#4f8f9c', 'M270,446H452V486H270Z') + wadah('#e8b03a', 'M274,480H448V545H274Z') + garis('M300,404q30,30 -6,70q30,10 24,50', 7) + garis('M300,404q30,30 -6,70q30,10 24,50', 4.4, '#f7f3a0'),
  kue: () => benda('M286,398Q361,380 436,398V438H286Z', '#e88fa4', { w: 2.3, rim: 4, isi: garis('M286,410q12,16 24,0t24,0t24,0t24,0t24,0t24,0', 5, '#fff6e4') }) + tik(361, 382, 9, '#d4493f') + wadah('#fbf4e4', 'M270,432H452V545H270Z') + garis('M270,456H452', 2) + benda('M340,452H382V545H340Z', '#d9698a', { w: 1.6, rim: 0 }),
  orgen: () => wadah('#3a3646', 'M248,420H474V545H248Z') + `<path d="M260,440H462V500H260Z" fill="#fbf4e4" stroke="${T}" stroke-width="2"/>` + garis(sim(12, (u) => `M${270 + 182 * u},440V500`), 1.5) + sim(9, (u) => `<rect x="${274 + 164 * u}" y="440" width="10" height="34" fill="${T}"/>`),
  pasir: () => wadah('#d4493f', 'M284,400H438L426,545H296Z') + benda('M288,404Q361,366 434,404Z', '#e0b866', { w: 2, rim: 2, tik: 12, kotak: [310, 388, 412, 400] }),
  tas: (o) => garis('M318,416Q320,372 361,372Q402,372 404,416', 9) + garis('M318,416Q320,372 361,372Q402,372 404,416', 5.4, gelapkan(o.warnaBarang ?? '#8a5434')) + wadah(o.warnaBarang ?? '#8a5434', 'M272,412H450L458,545H264Z') + benda('M344,412H378V444L361,456L344,444Z', gelapkan(o.warnaBarang ?? '#8a5434'), { w: 1.9, rim: 0 }) + tik(361, 440, 4.6, '#f0b93a', 1.3),
};
// ---------- tangan
/** Pose tangan lepas: [sisi, siku, pergelangan, arah jari, bentuk tangan]. x dihitung dari tengah badan ke luar. */
const TURUN = (s) => [s, [159, 446], [153, 528], [0, 1], 'rileks'];
const GERAK = {
  sapa: () => [TURUN(-1), [1, [196, 408], [206, 316], [.12, -1], 'buka']],
  tunjuk: () => [TURUN(-1), [1, [196, 412], [198, 320], [0, -1], 'tunjuk']],
  sorak: () => [-1, 1].map((s) => [s, [206, 336], [214, 240], [.18, -1], 'buka']),
  pinggang: () => [-1, 1].map((s) => [s, [212, 440], [142, 506], [-1, .45], 'rileks']),
  ayun: (o) => { const f = (o.fase ?? 0) * 2 * Math.PI; return [-1, 1].map((s) => { const a = -s * Math.cos(f) * .42 * (o.kaki === 'lari' ? 1.7 : 1), tekuk = (o.kaki === 'lari' ? 1.35 : .3) + Math.max(0, a) * .5, ex = 134 + s * 82 * Math.sin(a) + 16, ey = 368 + 82 * Math.cos(a), b = a + tekuk, d = [s * Math.sin(b), Math.cos(b)]; return [s, [ex, ey], [ex + 84 * d[0], ey + 84 * d[1]], d, o.kaki === 'lari' ? 'kepal' : 'rileks']; }); },
};
/** Lengan dan manset dengan baju tokoh ini. */
export function alatLengan(o) {
  const c = o.baju.lengan ?? o.baju.warna, pendek = o.baju.pendek, K = o.kulit, k = LEBAR[o.badan ?? 'sedang'], X = (n) => C + (n - C) * k, tr = campur(c, '#ffe6b0', .16);
  const mt = (kotak) => (o.baju.motif && !o.baju.lengan ? motif(o.baju.motif, o.baju.warnaMotif ?? '#fff1cf', kotak, 9) : '');
  // Saat lengan digerakkan, motif menempel pada ruas lengannya supaya ikut berputar.
  const mr = (...ruas) => (o.baju.motif && !o.baju.lengan ? ruas.map(([p, q]) => `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(-Math.atan2(q[0] - p[0], q[1] - p[1]) * 180 / Math.PI).toFixed(1)})">${motif(o.baju.motif, o.baju.warnaMotif ?? '#fff1cf', [-45, -22, 45, 90], 4)}</g>`).join('') : '');
  const x = (s, n) => C + s * (X(n) - C);
  const manset = (p, w) => benda(limb(p, w, 'flat', 'flat'), pendek ? K : tr, { w: pendek ? 0 : 2, rim: 0 });
  // bahu ke siku, lalu siku ke pergelangan. Lengan pendek: kain hanya sampai siku.
  const jahitan = (s) => (o.baju.lengan || o.baju.rompi || (o.sarung && s > 0 && o.arahBadan !== 'samping') ? 1.6 : 0), panjang = ['garis', 'kotak', 'lurik'].includes(o.baju.motif) ? 30 : 17;
  // Pangkal lengan diturunkan sampai puncaknya rata dengan garis pundak.
  const rata = (a, w, s) => { let y = a[1]; if (o.tepiBadan) for (let i = 0; i < 24 && !didalam([a[0] + s * w * .26, y - w * .43 + 1], o.tepiBadan); i++) y++; return [a[0], y]; };
  // Kulit lengan: siku yang menekuk tajam digambar dari dua ruas dengan satu garis luar.
  const kulitLengan = (a, b, d, w, ujung, opsi) => { const u = [w[0] * .8, w[1] * .8, w[2] * .92];
    if ((b[0] - a[0]) * (d[0] - b[0]) + (b[1] - a[1]) * (d[1] - b[1]) > 0) return benda(limb([a, b, d], u, 'round', ujung), K, { w: 2.2, ...opsi });
    const p = [limb([a, b], u.slice(0, 2)), limb([b, d], u.slice(1), 'round', ujung)]; return garis(p.join(''), 4.4) + benda(p[0], K, { w: 0, rim: 0 }) + benda(p[1], K, { w: 0, ...opsi }); };
  const lengan = (a, b, d, w, s = 1, ujung = 'flat') => `<!--l-->${ruas(rata(a, w[0], s), b, d, w, s, ujung)}<!--/l-->`;   // tanda untuk jilbab: lihat tokoh()
  const lipat = (a, b, d) => { const p = [b[0] - a[0], b[1] - a[1]], q = [d[0] - b[0], d[1] - b[1]]; return (p[0] * q[0] + p[1] * q[1]) / Math.hypot(...p) / Math.hypot(...q); };
  // Lengan baju yang menekuk tajam saat bergerak: lengan atas, lalu lengan bawah di atasnya.
  const duaRuas = (a, b, d, w, s, ujung) => TT.lenganMenyatu([a, b], w.slice(0, 2), 'round', c, { badan: o.tepiBadan, jahit: jahitan(s), panjang, rim: s > 0 ? 5.5 : 0, isi: mr([a, b]) })
    + benda(limb([b, d], [w[1] * .98, w[2]], 'round', ujung), c, { w: 2.3, rim: s > 0 ? 4 : 0, isi: mr([b, d]) });
  const ruas = (a, b, d, w, s, ujung) => (o.gerak && !pendek && lipat(a, b, d) < -.45 ? duaRuas(a, b, d, w, s, ujung) : pendek
    ? kulitLengan(a, b, d, w, ujung, { rim: s > 0 ? 4 : 0, tik: o.g === 'L' ? 12 : 0, kotak: [Math.min(b[0], d[0]) - 8, Math.min(b[1], d[1]), Math.max(b[0], d[0]) + 8, Math.max(b[1], d[1])], pj: 5 })
      + TT.lenganMenyatu([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]], [w[0], w[1] * 1.12], 'flat', c, { badan: o.tepiBadan, jahit: jahitan(s), panjang, rim: s > 0 ? 5 : 0, isi: o.gerak ? mr([a, b]) : mt([Math.min(a[0], b[0]) - 30, a[1] - 20, Math.max(a[0], b[0]) + 30, b[1] + 20]) })
    : TT.lenganMenyatu([a, b, d], w, ujung, c, { badan: o.tepiBadan, jahit: jahitan(s), panjang, rim: s > 0 ? 5.5 : 0, tik: 16, kotak: [Math.min(a[0], b[0], d[0]) - 16, a[1], Math.max(a[0], b[0], d[0]) + 16, Math.max(b[1], d[1])], sudut: 60, pj: 9, isi: (o.gerak ? mr([a, b], [b, d]) : mt([Math.min(a[0], b[0], d[0]) - 30, a[1] - 20, Math.max(a[0], b[0], d[0]) + 30, Math.max(b[1], d[1]) + 26])) + gores([[b[0] + s * 8, b[1] - 16], [b[0] - s * 10, b[1] - 14], [b[0] - s * 18, b[1]]], 2.5) + gores([[b[0] + s * 4, b[1] + 12], [b[0] - s * 14, b[1] + 6], [b[0] - s * 26, b[1] + 10]], 2.2) }));
  return { K, k, X, x, lengan, manset };
}
/** sisi: 1 atau -1 menggambar satu lengan saja, untuk pose yang lengannya terpisah. */
function tangan(o, sisi) {
  const { K, k, X, x, lengan, manset } = alatLengan(o), pose = o.pose ?? 'turun', barang = (PERUT[o.perut] ?? (() => ''))(o);
  const turun = (s) => o.penuh ? bebas(s, [x(s, 520), 446], [x(s, 514), 528], [0, 1], 'rileks') : lengan([x(s, 494), 366], [x(s, 516), 446], [x(s, 512), 540], [52, 54, 48], s);
  // lengan lepas dengan telapak: e = siku, p = pergelangan, arah = arah jari
  const bebas = (s, e, p, arah, jenis) => { const m = Math.hypot(...arah), u = arah.map((n) => n / m), l = Math.hypot(p[0] - e[0], p[1] - e[1]), v = [(p[0] - e[0]) / l, (p[1] - e[1]) / l];
    return lengan([x(s, 494), 368], e, p, [52, 53, 40], s) + manset([[p[0] - v[0] * 12, p[1] - v[1] * 12], [p[0] + v[0] * 3, p[1] + v[1] * 3]], [44, 43]) + tanganLepas(p, u, s, jenis, s > 0 ? K : gelapkan(K, .1), o.kuku); };
  // tangan kanan gambar memegang barang; e = siku, p = pergelangan, miring = derajat barang
  const angkat = (e = [X(540), 462], p = [550, 398], miring = 0) => { const kuku = o.kuku ? [[528, 302], [524, 315.6], [525, 329], [532, 342]].map(([a, y]) => `<ellipse cx="${a}" cy="${y}" rx="3.6" ry="2.8" fill="${o.kuku}"/>`).join('') : '';
    const ruas = lengan([X(488), 362], e, p, [52, 56, 38]), isi = manset([[551, 406], [547, 392]], [42, 41]) + benda(hal([[534, 394], [528, 362], [534, 330], [556, 322], [572, 336], [572, 368], [562, 394]]), K, { w: 2, rim: 3 })
    + BARANG[o.barang](o) + [[560, 300, 526], [563, 313.6, 522], [565, 327, 523], [565, 340, 530]].map(([a, y, b]) => jari([[a, y + 6], [a - 16, y + 1], [b, y + 2]], [12, 11, 8.8], K)).join('') + kuku, diam = p[0] === 550 && p[1] === 398 && !miring;
    return ruas + (diam ? isi : `<g transform="translate(${(p[0] - 550).toFixed(2)} ${(p[1] - 398).toFixed(2)}) rotate(${miring.toFixed(2)} 550 398)">${isi}</g>`); };
  // gerakan untuk video: sikap tiap lengan sudah dihitung di gerak.mjs
  if (o.gerak) return [-1, 1].map((s) => { const g = s < 0 ? o.gerak.kiri : o.gerak.kanan, { e, p, arah } = titikTangan(g); return g.barang ? angkat([C + e[0] * k, e[1]], [C + p[0], p[1]], g.c * 180 / Math.PI) : bebas(s, [C + s * e[0] * k, e[1]], [C + s * p[0] * k, p[1]], [s * arah[0], arah[1]], g.jenis); }).join('');
  if (GERAK[pose]) return GERAK[pose](o).filter(([s]) => !sisi || s === sisi).map(([s, e, p, arah, jenis]) => bebas(s, [C + s * (e[0] * k), e[1]], [C + s * (p[0] * k), p[1]], [s * arah[0], arah[1]], jenis)).join('');
  if (pose === 'turun') return sisi ? turun(sisi) : turun(-1) + turun(1);
  if (pose === 'genggam') {
    const G = gelapkan(K, .12);
    return [-1, 1].map((s) => lengan([x(s, 498), 372], [x(s, 510), 440], [s < 0 ? 294 : 430, 463], [54, 56, 44], s) + manset([[s < 0 ? 286 : 438, 461], [s < 0 ? 300 : 424, 463]], [48, 47])).join('')
      + benda(hal([[422, 442], [396, 436], [372, 440], [360, 456], [368, 480], [396, 486], [422, 484]]), G, { rim: 3 }) + benda(hal([[300, 442], [326, 432], [352, 434], [372, 446], [374, 470], [352, 486], [322, 487], [300, 484]]), K, { rim: 0, bayang: 'M296,468H380V496H296Z' })
      + [[446, 398], [457.5, 403], [469, 401], [479.6, 394]].map(([y, e]) => jari([[352, y], [376, y - 1.5], [e, y + 2]], [13, 13, 11], K)).join('') + jari([[336, 441], [356, 431], [378, 432]], [15, 13, 11], K) + (o.cincin ? benda('M380,440h9v12h-9Z', '#f0b93a', { w: 1.5, rim: 0 }) : '');
  }
  if (pose === 'peluk') {
    return [-1, 1].map((s) => lengan([x(s, 494), 366], [x(s, 512), 432], [s < 0 ? 252 : 470, 474], [54, 56, 44], s) + manset([[s < 0 ? 240 : 482, 463], [s < 0 ? 252 : 470, 474]], [48, 46]) + benda(hal([[482, 446], [466, 438], [448, 440], [442, 470], [450, 494], [472, 494]].map(([a, b]) => [C + s * (a - C), b])), s > 0 ? K : gelapkan(K, .12), { w: 2, rim: s > 0 ? 3 : 0 })).join('')
      + PELUK[o.barang](o) + [-1, 1].map((s) => [446, 457, 468, 478.6].map((y, i) => jari([[C + s * 95, y], [C + s * 77, y - 1], [C + s * ([57, 52, 54, 61][i]), y + 1.4]], [12, 11.4, 9.4], s > 0 ? K : gelapkan(K, .08), s > 0 ? 2 : 0)).join('')).join('');
  }
  // angkat: tangan kanan gambar memegang barang; tangan kiri di perut atau turun.
  const t = angkat();   // digambar lebih dulu supaya urutan acaknya tetap
  if (!o.perut) return turun(-1) + t;
  return t + lengan([X(232), 368], [X(212), 440], [296, 466], [52, 56, 40], -1) + manset([[286, 467], [300, 465]], [44, 43]) + benda(hal([[302, 448], [322, 442], [342, 446], [350, 462], [340, 482], [318, 486], [302, 482]]), K, { w: 2, rim: 0 }) + barang
    + [[453, 356], [463, 360], [473, 354]].map(([y, e]) => jari([[334, y + 1], [348, y - 1], [e + 8, y - 4]], [11.4, 11, 9], K, 0)).join('') + jari([[326, 448], [346, 436], [368, 434]], [13, 11.6, 9.4], K, 0);
}
export const LENSA = { kotak: (cx) => `M${cx - 23},180Q${cx},176 ${cx + 23},180L${cx + 20},207Q${cx},214 ${cx - 20},207Z`, bulat: (cx) => `M${cx - 24},192a24,24 0 1 0 48,0a24,24 0 1 0 -48,0Z`, kucing: (cx) => { const s = cx < C ? -1 : 1, q = (n) => cx + s * n; return `M${q(-22)},182Q${q(4)},176 ${q(30)},172Q${q(26)},208 ${q(2)},209Q${q(-20)},208 ${q(-22)},182Z`; }, turun: (cx) => `M${cx - 21},206H${cx + 21}Q${cx + 20},226 ${cx},226Q${cx - 20},226 ${cx - 21},206Z`, hitam: (cx) => `M${cx - 26},178H${cx + 26}Q${cx + 24},210 ${cx},211Q${cx - 24},210 ${cx - 26},178Z` };
/** Lengan badan serong: lengan jauh di balik badan bila posenya memungkinkan. */
function lenganSerong(o) {
  const pose = o.pose ?? 'turun', pisah = !o.gerak && (pose === 'turun' || !!GERAK[pose]), g = (s) => `<g transform="translate(${(368 - .84 * C).toFixed(2)} 0) scale(.84 1)">${s}</g>`;
  o = { ...o, tepiBadan: o.tepiBadan.map(([x, y]) => [(x - 368 + .84 * C) / .84, y]) };
  return { jauh: pisah ? g(tangan(o, 1)) : '', dekat: g(tangan(o, pisah ? -1 : 0)), awal: !o.gerak && ['turun', 'ayun', 'pinggang'].includes(pose) };
}
function kacamata(o) {
  const j = o.kacamata; if (!j) return '';
  const w = o.warnaKaca ?? T, b = LENSA[j];
  const y = j === 'turun' ? 209 : 187, isi = j === 'hitam' ? 'fill="#241f33"' : 'fill="#e6f4f2" opacity=".2"', l = lebarDi(o.muka, 190), t = (s) => `M${C + s * (j === 'turun' ? 51 : j === 'bulat' ? 55 : 54)},${y}L${C + s * (l - 2)},${y - 6}`;
  return [331, 391].map((cx) => `<path d="${b(cx)}" ${isi}/>` + (j === 'hitam' ? `<path d="M${cx - 16},184l14,0l-10,20Z" fill="#fff" opacity=".35"/>` : `<path d="M${cx - 13},${y + 14}L${cx - 4},${y - 4}h6L${cx - 7},${y + 17}Z" fill="#fff" opacity=".5"/>`) + garis(b(cx), 4) + (w === T ? '' : garis(b(cx), 2.2, w))).join('') + garis(`M${j === 'turun' ? 352 : 354},${y}Q361,${y - 5} ${j === 'turun' ? 370 : 368},${y}`, 3) + garis(t(-1) + t(1), 2.4);
}

/** Semua pilihan yang dikenal, untuk memeriksa data dan dokumentasi. */
export const PILIHAN = { muka: Object.keys(MUKA), hidung: Object.keys(HIDUNG), kumis: Object.keys(KUMIS), jenggot: Object.keys(JENGGOT), depan: Object.keys(DEPAN), belakang: Object.keys(BELAKANG), topi: Object.keys(TOPI),
  mata: ['besar', 'lentik', 'biasa', 'sayu', 'sipit', 'sipitL', 'bulat', 'lelah'], alis: ['tipis', 'sedang', 'tebal', 'lebat'], kacamata: ['kotak', 'bulat', 'kucing', 'turun', 'hitam'], badan: Object.keys(LEBAR), model: ['segi', 'silang', 'polos'], motif: ['bunga', 'titik', 'batik'],
  pose: ['turun', 'genggam', 'peluk', 'angkat', ...Object.keys(GERAK)], tubuh: ['setengah', 'penuh'], kaki: SIKAP, alas: ALAS, 'bawahan.jenis': BAWAHAN, 'bawahan.motif': ['bunga', 'titik', 'batik', 'garis', 'kotak', 'lurik'], perut: Object.keys(PERUT), umur: [0, 1, 2], arah: ARAH, hadap: ['kanan', 'kiri'], arahBadan: ARAH, g: ['L', 'P'],
  'baju.jenis': ['dinas', 'putih', 'kemeja', 'batik', 'koko', 'kaos', 'polo', 'jaket', 'jas', 'kebaya', 'daster'], 'baju.motif': ['bunga', 'titik', 'batik', 'garis', 'kotak', 'lurik'] };
export const BARANG_POSE = { angkat: Object.keys(BARANG), peluk: Object.keys(PELUK) };
const WARNA = ['kulit', 'rambut', 'iris', 'bibir', 'kain', 'ciput', 'bros', 'anting', 'kalung', 'kuku', 'idcard', 'selempang', 'sarung', 'syal', 'ikat', 'tusuk', 'jepit', 'logoTopi', 'warnaAlis', 'warnaBarang', 'warnaJenggot', 'warnaKaca', 'warnaKumis', 'warnaMotif', 'warnaTopi', 'warnaAlas', 'kaus'];
const WARNA_BAJU = ['warna', 'warnaMotif', 'warnaTulisan', 'bordir', 'celemek', 'dalam', 'dasi', 'lengan', 'pinggir', 'pita', 'rompi'];
const KUNCI = new Set([...WARNA, ...Object.keys(PILIHAN).filter((k) => !k.includes('.')), 'nama', 'baju', 'barang', 'label', 'telinga', 'lirik', 'alisLurus', 'mulutKecil', 'tunas', 'gelapRahang', 'freckle', 'tahiLalat', 'pensilTelinga', 'cincin', 'balik', 'cahaya', 'potret', 'bawahan', 'tinggi', 'fase', 'bayangan']);
const KUNCI_BAWAHAN = new Set(['jenis', 'warna', 'motif', 'warnaMotif']);
const KUNCI_BAJU = new Set([...WARNA_BAJU, 'jenis', 'motif', 'pendek', 'saku', 'pulpen', 'tulisan', 'pin']);
/** Periksa data satu tokoh. Hasilnya daftar masalah, kosong bila beres. */
export function periksa(o) {
  const salah = [], cek = (k, v, daftar) => { if (v != null && !daftar.includes(v)) salah.push(`${k}: "${v}" tidak dikenal. Pilihan: ${daftar.join(', ')}`); };
  for (const k in PILIHAN) { const [a, b] = k.split('.'), v = b ? o[a]?.[b] : o[a]; if (Array.isArray(v)) v.forEach((x) => cek(k, x, PILIHAN[k])); else cek(k, v, PILIHAN[k]); }
  if (BARANG_POSE[o.pose]) o.barang ? cek(`barang untuk pose ${o.pose}`, o.barang, BARANG_POSE[o.pose]) : salah.push(`pose ${o.pose} butuh barang`);
  const warna = (k, v) => { if (v != null && !/^#[0-9a-f]{6}$/i.test(v)) salah.push(`${k}: warna "${v}" harus # dan enam angka heks`); };
  WARNA.forEach((k) => warna(k, o[k])); WARNA_BAJU.forEach((k) => warna(`baju.${k}`, o.baju?.[k])); if (o.cahaya) warna('cahaya', o.cahaya[0]);
  ['warna', 'warnaMotif'].forEach((k) => warna(`bawahan.${k}`, o.bawahan?.[k]));
  if (o.tinggi != null && !(o.tinggi >= .4 && o.tinggi <= 1.15)) salah.push('tinggi: harus 0.4 sampai 1.15');
  if (o.fase != null && !(o.fase >= 0 && o.fase <= 1)) salah.push('fase: harus 0 sampai 1');
  if (o.tubuh !== 'penuh') { for (const k of ['kaki', 'alas', 'warnaAlas', 'kaus', 'bawahan', 'tinggi', 'fase', 'bayangan']) if (o[k] != null) salah.push(`${k}: hanya untuk "tubuh": "penuh"`); if (['pinggang', 'ayun'].includes(o.pose)) salah.push(`pose ${o.pose}: hanya untuk "tubuh": "penuh"`); }
  if (o.hadap && ![o.arah, o.arahBadan].some((a) => a === 'serong' || a === 'samping')) salah.push('hadap: hanya untuk "arah" atau "arahBadan" serong atau samping');
  for (const k in o.bawahan ?? {}) if (!KUNCI_BAWAHAN.has(k)) salah.push(`bawahan.${k}: kunci tidak dikenal`);
  for (const k in o) if (!KUNCI.has(k)) salah.push(`${k}: kunci tidak dikenal`);
  for (const k in o.baju ?? {}) if (!KUNCI_BAJU.has(k)) salah.push(`baju.${k}: kunci tidak dikenal`);
  return salah;
}

/** Satu tokoh dari data. lapisan = { latar, depan, gerak }: SVG tambahan, misalnya dari latar.mjs, dan sikap tangan dari gerak.mjs. */
export function tokoh(o, lapisan = {}) {
  const salah = periksa(o); if (salah.length) throw new Error(`Tokoh ${o.nama ?? ''}: ${salah.join('; ')}`);
  o = { muka: 'lonjong', kulit: '#dd9d66', g: 'L', rambut: '#2b1c1c', umur: 0, warnaTopi: { topi: '#3f73c4', helm: '#3f8f5a', kerpus: '#5a6f9c' }[o.topi], ...o, baju: { jenis: 'kaos', warna: '#3f7fa8', ...o.baju } };
  // Foto profil dan potongan muka selalu memakai badan setengah: yang terlihat hanya kepalanya.
  if (o.tubuh === 'penuh' && !TT.KECIL && !TT.MUKA_SAJA) { o = lengkapi(o); TT.aturTinggi(940); }
  // Badan yang menoleh membawa kepalanya. Menghadap kiri berarti seluruh tokoh dicerminkan, dengan arah cahaya tetap.
  const putar = o.arahBadan === 'serong' || o.arahBadan === 'samping', kiri = putar && o.hadap === 'kiri';
  if (putar) o = { ...o, arah: o.arah ?? o.arahBadan, hadap: undefined };
  if (kiri) { const [w, a] = o.cahaya ?? ['#ffd98a', 1]; o.cahaya = [w, -a]; TT.aturCermin(true); }
  if (lapisan.gerak) o = { ...o, gerak: lapisan.gerak };
  if (o.cahaya) TT.cahaya(...o.cahaya);
  const p = pas(o), hj = o.kain && !['serong', 'samping'].includes(o.arah) ? hijab(o) : null, tertutup = !!hj, turun = (o.pose ?? 'turun') === 'turun' && !o.gerak;
  const miring = o.arah === 'serong' || o.arah === 'samping';
  const blk = miring ? belakangArah(o) : (o.belakang ?? []).map((n) => BELAKANG[n](o)).join('');
  const kep = miring ? '' : (tertutup ? '' : telinga(o, -1) + telinga(o, 1)) + kepala(o) + HIDUNG[o.hidung ?? 'kecil'](o.kulit)
    + mata(o, 331, -1) + mata(o, 391, 1) + mulut(o) + (o.jenggot ? JENGGOT[o.jenggot](o.warnaJenggot ?? o.rambut, o) : '') + (o.jenggot === 'lebat' ? `<path d="M330,254Q361,236 394,252Q396,274 362,277Q330,276 330,254Z" fill="${gelapkan(o.kulit, .1)}" stroke="${T}" stroke-width="1.4"/>` + mulut(o) : '') + (o.kumis ? KUMIS[o.kumis](o.warnaKumis ?? o.rambut) : '');
  const atas = miring ? '' : (o.depan ? DEPAN[o.depan](o, p) : '') + alis(o, 331, -1) + alis(o, 391, 1) + kacamata(o) + (o.topi ? TOPI[o.topi](o) : '')
    + (o.anting && !tertutup ? [-1, 1].map((s) => tik(C + s * (lebarDi(o.muka, 220) + 4), 226, 5, o.anting, 1.5)).join('') : '') + (o.jepit ? benda(hal([[412, 112], [430, 104], [434, 122], [416, 128]]), o.jepit, { w: 1.8, rim: 0 }) : '') + (o.pensilTelinga ? garis('M424,168L474,140', 8) + garis('M424,168L474,140', 5, '#f0b93a') : '') + (o.tahiLalat ? `<circle cx="392" cy="246" r="3" fill="${T}"/>` : '');
  const kk = o.penuh ? bawah(o) : null;
  o.tepiBadan = o.arahBadan === 'samping' ? null : ratakan(garisBadan(o));
  const ln = o.arahBadan === 'samping' ? lenganSamping(o) : o.arahBadan === 'serong' ? lenganSerong(o) : { jauh: '', awal: turun }, dekat = () => ln.dekat ?? tangan(o);
  // Jilbab menutupi pangkal lengan, tetapi tangan dan barang tetap di depannya: lengan digambar dulu, lalu tangannya sekali lagi.
  const dp = o.kain && !ln.awal ? dekat() : '';
  let isi = (kk ? kk.belakang : '') + blk + (kk ? kk.kaki : '') + ln.jauh + (o.arahBadan === 'samping' ? badanSamping(o, ujungBaju(o)) : badan(o)) + (ln.awal ? dekat() : dp) + (hj ? hj[0] : '') + (miring ? kepalaArah(o, p) : kep) + atas + (hj ? hj[1] : '');
  if (!ln.awal) isi += o.kain ? dp.replace(/<!--l-->[^]*?<!--\/l-->/g, '') : dekat();
  isi = isi.replace(/<!--\/?l-->/g, '');
  isi += TT.tanda(o.topi === 'caping' ? 452 : 446, 128, kiri !== !!o.balik);
  if (kk) isi = kk.tempatkan(isi, !!lapisan.latar);
  if (kiri !== !!o.balik) isi = `<g transform="translate(${2 * C} 0) scale(-1 1)">${isi}</g>`;
  return adegan({ nama: o.nama ?? '', latar: lapisan.latar, depan: lapisan.depan, tokoh: isi, potret: o.potret ?? (['koki', 'caping'].includes(o.topi) || (!hj && o.belakang?.includes('sanggul')) ? [226, 16, 270] : undefined) });
}
