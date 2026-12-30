// Dasar gaya komik tinta: bentuk bertinta, garis, goresan kuas, cahaya tepi, dan filter garis goyang.
// atur({ kecil: true }) membuat versi foto profil: tanpa goresan halus, garis lebih tebal.
import { limb, tepiLimb, jalur, didalam, runcing, tertutup } from './geometri.mjs';
let bibit = 7; export const acak = () => (bibit = (bibit * 16807) % 2147483647) / 2147483647; export const ra = (a, b) => a + (b - a) * acak();
export const T = '#1b1420'; export let KECIL = false; let RIM = '#ffb45a', ARAH = 1; export const cahaya = (warna, arah) => { RIM = warna; ARAH = arah; };
/** Tinggi kanvas: 520 setengah badan, 940 badan penuh. */
export let TINGGI = 520; export const aturTinggi = (n) => { TINGGI = n; };
export const hal = (p) => tertutup(p, 12); export { limb };
/** Gambar akan dicerminkan seluruhnya: bayangan keras dipindah ke sisi lain supaya sesudah dicermin tetap di kiri. */
let CERMIN = false; export const aturCermin = (v) => { CERMIN = v; };
/** Titik tengah mendatar sebuah jalur, dari titik ujung tiap perintahnya. */
const tengahJalur = (d) => { let x = 0, a = 1e9, b = -1e9, m; const re = /([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi, n = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 };
  while ((m = re.exec(d))) { const U = m[1].toUpperCase(), r = m[1] !== U, v = (m[2].match(/-?\d*\.?\d+/g) ?? []).map(Number), k = n[U]; if (!k || U === 'V') continue; for (let i = 0; i + k <= v.length; i += k) { const q = v[i + (U === 'H' ? 0 : k - 2)]; x = r ? x + q : q; a = Math.min(a, x); b = Math.max(b, x); } } return (a + b) / 2; };
let nid = 0; export const defs = [];
export const garis = (d, w = 1.7, c = T) => KECIL && w < 1.5 ? '' : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${KECIL ? w * 1.5 : w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const gores = (p, w = 1.8, c = T) => { if (KECIL && w < 1.9) return ''; return `<path d="${runcing(p, w * (KECIL ? 1.5 : 1))}" fill="${c}"/>`; };
/** Bentuk bertinta: warna, goresan kecil, bayangan kiri, cahaya tepi kanan, lalu garis. */
export function benda(d, warna, { w = 2, tik = 0, kotak = [0, 0, 720, 520], sudut = 60, pj = 7, bayang = '', rim = 4.5, gelap = '#2a1838', isi = '', tikW = 1.1, tanpaRim = '' } = {}) {
  if (KECIL) tik = 0;
  const id = `c${nid++}`; defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  if (rim) defs.push(`<mask id="m${id}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${-rim * ARAH} ${rim * .55})"/>${tanpaRim}</mask>`);
  let t = ''; for (let i = 0; i < tik; i++) { const x = ra(kotak[0], kotak[2]), y = ra(kotak[1], kotak[3]), a = (sudut + ra(-22, 22)) * Math.PI / 180, l = ra(.5, 1) * pj; t += `M${x.toFixed(1)},${y.toFixed(1)}q${(Math.cos(a) * l * .5 + ra(-1, 1)).toFixed(1)},${(Math.sin(a) * l * .5).toFixed(1)} ${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l).toFixed(1)}`; }
  return `<path d="${d}" fill="${warna}"/><g clip-path="url(#${id})">${bayang ? `<path d="${bayang}"${CERMIN ? ` transform="translate(${(2 * tengahJalur(d)).toFixed(1)} 0) scale(-1 1)"` : ''} fill="${gelap}" opacity=".42"/>` : ''}${isi}${t ? garis(t, tikW, T) : ''}</g>${rim ? `<rect width="720" height="${TINGGI}" fill="${RIM}" mask="url(#m${id})"/>` : ''}${w ? garis(d, w) : ''}`;
}
/** Lengan yang menyatu dengan badan: garis tepinya hilang di dalam bahu dan menipis di ketiak, jadi tidak seperti sendi boneka.
 *  badan = segi banyak garis badan (kosong: bahu seluruhnya di dalam badan). jahit = garis tipis di lubang lengan, untuk kain yang warna atau motifnya putus di situ. */
export function lenganMenyatu(pts, ws, akhir, warna, { badan, jahit = 0, panjang = 17, rim = 0, ...opsi } = {}) {
  const [ax, ay] = pts[0], R = ws[0] * .84, tp = tepiLimb(pts, ws, 'round', akhir), n = tp.length, w = 2.3 * (KECIL ? 1.5 : 1);
  const sembunyi = tp.map((p) => Math.hypot(p[0] - ax, p[1] - ay) < R && (!badan || didalam(p, badan)) || tp.tengah.some(([x, y, r]) => Math.hypot(p[0] - x, p[1] - y) < r - 1.6)), mulai = sembunyi.findIndex((v, i) => v && !sembunyi[(i + 1) % n]);
  const d = limb(pts, ws, 'round', akhir), id = `b${nid}`;
  if (mulai < 0) return benda(d, warna, { w: 2.3, rim, ...opsi });
  if (rim) defs.push(`<clipPath id="${id}"><circle cx="${ax}" cy="${ay}" r="${R.toFixed(1)}"/></clipPath>`);
  let t = benda(d, warna, { ...opsi, rim, w: 0, tanpaRim: rim ? `<path d="${badan ? jalur(badan) + 'Z' : `M${ax - 60},${ay - 60}h120v120h-120Z`}" fill="#000" clip-path="url(#${id})"/>` : '' });
  const urut = Array.from({ length: n }, (_, i) => (mulai + 1 + i) % n); let lari = [], gelap = [];
  const ekor = (i, arah) => { const q = [tp[i]]; for (let j = i, l = 0; l < panjang;) { const k = (j + arah + n) % n; if (!sembunyi[k]) break; l += Math.hypot(tp[k][0] - tp[j][0], tp[k][1] - tp[j][1]); q.push(tp[k]); j = k; } return q.length > 1 ? `<path d="${limb(q, q.map((_, m) => w * (1 - .8 * m / (q.length - 1))))}" fill="${T}"/>` : ''; };
  const tutup = () => { if (lari.length > 1) t += garis(jalur(lari.map((i) => tp[i])), 2.3) + ekor(lari[0], -1) + ekor(lari.at(-1), 1); lari = []; };
  const tutupGelap = () => { if (jahit && gelap.length > 1) t += garis(jalur(gelap.map((i) => tp[i])), jahit); gelap = []; };
  for (const i of urut) if (sembunyi[i]) { tutup(); gelap.push(i); } else { tutupGelap(); lari.push(i); }
  tutup(); tutupGelap();
  return t;
}
export const jari = (pts, ws, w, rim = 2.2) => benda(limb(pts, ws, 'round', 'round'), w, { w: 1.9, rim, tik: 0 });
export let EKS = 'netral', MUKA_SAJA = false;
/** Alis: [naik, dalam, luar, kanan] = geseran y seluruh alis, ujung dalam, ujung luar, dan alis kanan saja (minus berarti naik). */
export const POLA_EKSPRESI = {
  netral: [0, 0, 0, 0], senang: [-5, 0, 0, 0], tertawa: [-9, 3, 2, 0], malu: [-3, -8, 4, 0], licik: [6, 8, -3, -24],
  kesal: [4, 13, -6, 0], marah: [5, 18, -13, 0], cemas: [-3, -9, 6, 0], kaget: [-17, 0, 2, 0],
  sedih: [0, -15, 13, 0], menangis: [2, -13, 11, 0], mengantuk: [-6, 3, 5, 0], bingung: [5, 5, 0, -19],
};
const DAFTAR_SIPIT = { kesal: 4, cemas: -5, licik: 6, marah: 0, kaget: -5, sedih: 3, malu: 3, mengantuk: 11, bingung: 1 };
/** Mata: lebar = kelopak membuka, kecil = pengali bola mata, miring = kelopak turun ke arah hidung, dx dan dy = arah pandang. */
const DAFTAR_MATA = { cemas: { lebar: 2.6 }, kesal: { miring: 4 }, marah: { lebar: 2, kecil: .74, miring: 7 }, licik: { dx: 4 }, kaget: { lebar: 5, kecil: .66 }, sedih: { miring: -6, dy: 5 }, malu: { dx: -11, dy: 4 }, mengantuk: { dy: 3 }, bingung: { dy: -4 } };
export let MATA = { lebar: 0, kecil: 1, miring: 0, dx: 0, dy: 0 };
/** Mata yang tertutup: senyum hanya untuk mata yang tidak besar; tertawa dan menangis untuk semua. */
export const matanyaTutup = (j) => EKS === 'tertawa' || EKS === 'menangis' || (EKS === 'senang' && !['besar', 'lentik', 'bulat'].includes(j));
export let POLA = POLA_EKSPRESI[EKS], sipit = 0;
/** Untuk video. BICARA = bentuk mulut (null: mulut menurut ekspresi), KEDIP = 0 terbuka, .5 setengah, 1 tertutup, GETAR = 0, 1, 2 variasi garis bergetar. */
export const BENTUK_MULUT = ['tutup', 'kecil', 'A', 'E', 'O', 'U'];
export let BICARA = null, KEDIP = 0, GETAR = 0;
/** Lengkung sudut mulut menurut perasaan: plus naik (senyum), minus turun. */
export const LENGKUNG = { senang: 6, tertawa: 7, malu: 4, licik: 4, kesal: -5, marah: -5, cemas: -2, sedih: -6, menangis: -7, bingung: -1 };
/** Mulai gambar baru di proses yang sama. Benih yang sama membuat goresan badan sama di semua ekspresi. */
export function atur({ eks = 'netral', kecil = false, muka = false, benih = 7, bicara = null, kedip = 0, getar = 0 }) {
  BICARA = bicara; KEDIP = kedip; GETAR = getar;
  EKS = eks; KECIL = kecil; MUKA_SAJA = muka; POLA = POLA_EKSPRESI[eks]; sipit = DAFTAR_SIPIT[eks] ?? 0; MATA = { lebar: 0, kecil: 1, miring: 0, dx: 0, dy: 0, ...DAFTAR_MATA[eks] };
  bibit = benih; nid = 0; defs.length = 0; TINGGI = 520; CERMIN = false; cahaya('#ffd98a', 1);
}
/** Tanda komik di samping kepala: keringat, urat marah, garis kaget, huruf Z, tanda tanya. balik = gambar akan dicerminkan. */
export function tanda(x, y, balik = false) {
  const dua = (d, w, c) => garis(d, w + 4.2) + garis(d, w, c);
  const isi = { cemas: () => `<path d="M${x},${y}q13,20 0,27q-13,-7 0,-27Z" fill="#8fd6ee" stroke="${T}" stroke-width="2"/><path d="M${x - 3},${y + 15}q0,5 3,7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
    marah: () => dua([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `M${x + 6 + a * 15},${y - 12 + b * 5}Q${x + 6 + a * 5},${y - 12 + b * 5} ${x + 6 + a * 5},${y - 12 + b * 15}`).join(''), 4.4, '#e0402e'),
    kaget: () => [[-4, -10, 4, -32], [10, -2, 30, -18], [16, 14, 38, 12]].map(([a, b, c, d]) => dua(`M${x + 4 + a},${y - 4 + b}L${x + 4 + c},${y - 4 + d}`, 4, '#fff6e4')).join(''),
    mengantuk: () => dua(`M${x},${y - 16}h16l-16,18h16M${x + 24},${y - 44}h11l-11,13h11`, 3.6, '#fff6e4'),
    bingung: () => dua(`M${x},${y - 30}q2,-14 15,-13q14,2 12,15q-2,9 -12,13l0,8M${x + 15},${y + 6}v.6`, 5, '#f0b93a') }[EKS]?.() ?? '';
  return balik && isi ? `<g transform="translate(${2 * x + 26} 0) scale(-1 1)">${isi}</g>` : isi;
}
const AIR = '#8fd6ee', aliran = (cx, y, l, p) => `<path d="M${cx - l},${y}Q${cx - l - 2},${y + p * .6} ${cx - l + 1},${y + p}Q${cx},${y + p + 9} ${cx + l},${y + p}Q${cx + l + 1},${y + p * .5} ${cx + l - 1},${y}Z" fill="${AIR}" stroke="${T}" stroke-width="1.8"/>` + garis(`M${cx - l * .3},${y + 8}v${p - 14}`, 2.4, '#fff');
/** Mata tertutup: lengkung senyum, jepit tertawa, atau pejam menangis dengan air mata. s = sisi luar mata (1 kanan, -1 kiri). */
export function mataTutup(cx, y, l, s) {
  const q = (n) => cx + s * n;
  if (EKS === 'tertawa') return gores([[q(l), y - 10], [q(-l * .2), y - 3], [q(-l * .85), y + 2]], 4.6) + gores([[q(-l * .85), y + 2], [q(0), y + 5], [q(l * .9), y + 11]], 4.6) + `<path d="M${q(l + 5)},${y - 2}q${s * 11},9 ${s * 3},15q${-s * 10},-3 ${-s * 3},-15Z" fill="${AIR}" stroke="${T}" stroke-width="1.7"/>`;
  if (EKS === 'menangis') return aliran(q(l * .25), y + 5, l * .42, 42) + gores([[q(-l), y - 1], [q(0), y + 8], [q(l), y + 3]], 5.2) + gores([[q(-l * .8), y - 9], [q(0), y - 6], [q(l * .8), y - 6]], 1.6) + garis(`M${q(l - 2)},${y + 4}l${s * 6},4M${q(l * .5)},${y + 7}l${s * 3},6`, 1.8);
  return gores([[cx - l, y + 6], [cx, y - 7], [cx + l, y + 6]], 5.4) + gores([[cx - l * .7, y + 15], [cx, y + 19], [cx + l * .7, y + 15]], 1.4);
}
/** Warna muka menurut perasaan: merah padam saat marah, rona dan arsiran pipi saat malu. pipi = titik tengah tiap pipi. */
export const rona = (pipi) => EKS === 'marah' ? '<rect x="230" y="60" width="270" height="250" fill="#d5301c" opacity=".3"/>' : EKS === 'malu' ? pipi.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="25" ry="15" fill="#e8402f" opacity=".5"/>` + garis(`M${x - 11},${y + 6}l5,-11M${x - 2},${y + 6}l5,-11M${x + 7},${y + 6}l5,-11`, 1.9)).join('') : '';
export const aman = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Pembungkus SVG. `latar` di belakang tokoh, `depan` di depannya. potret = [x, y, sisi] potongan untuk foto profil. */
export function adegan({ nama = '', latar = '', tokoh, depan = '', potret = [231, 46, 260] }) {
  const [x, y, n] = potret, kotak = KECIL ? `${x} ${y} ${n} ${n}` : MUKA_SAJA ? '232 56 256 248' : `0 0 720 ${TINGGI}`;
  // Goyang: garis bergetar seperti tangan. Butir: bintik halus seperti kertas, hanya di atas gambar.
  const goyang = `<filter id="goyang" filterUnits="userSpaceOnUse" x="-30" y="-30" width="780" height="${TINGGI + 80}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${GETAR ? .016 + GETAR * .0004 : '.016'}" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G" result="g"/>${KECIL ? '' : '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .12  .34 0 0 0 -.12"/><feComposite in2="g" operator="in" result="b"/><feMerge><feMergeNode in="g"/><feMergeNode in="b"/></feMerge>'}</filter>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kotak}" role="img" aria-label="${aman(nama)}"><defs>${goyang}${defs.join('')}</defs>${latar}<g filter="url(#goyang)">${tokoh}${depan}</g></svg>`;
}
