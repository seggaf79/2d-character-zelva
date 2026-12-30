// Dasar gaya komik tinta: bentuk bertinta, garis, goresan kuas, cahaya tepi, dan filter garis goyang.
// atur({ kecil: true }) membuat versi foto profil: tanpa goresan halus, garis lebih tebal.
import { limb, runcing, tertutup } from './geometri.mjs';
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
export function benda(d, warna, { w = 2, tik = 0, kotak = [0, 0, 720, 520], sudut = 60, pj = 7, bayang = '', rim = 4.5, gelap = '#2a1838', isi = '', tikW = 1.1 } = {}) {
  if (KECIL) tik = 0;
  const id = `c${nid++}`; defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  if (rim) defs.push(`<mask id="m${id}"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${-rim * ARAH} ${rim * .55})"/></mask>`);
  let t = ''; for (let i = 0; i < tik; i++) { const x = ra(kotak[0], kotak[2]), y = ra(kotak[1], kotak[3]), a = (sudut + ra(-22, 22)) * Math.PI / 180, l = ra(.5, 1) * pj; t += `M${x.toFixed(1)},${y.toFixed(1)}q${(Math.cos(a) * l * .5 + ra(-1, 1)).toFixed(1)},${(Math.sin(a) * l * .5).toFixed(1)} ${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l).toFixed(1)}`; }
  return `<path d="${d}" fill="${warna}"/><g clip-path="url(#${id})">${bayang ? `<path d="${bayang}"${CERMIN ? ` transform="translate(${(2 * tengahJalur(d)).toFixed(1)} 0) scale(-1 1)"` : ''} fill="${gelap}" opacity=".42"/>` : ''}${isi}${t ? garis(t, tikW, T) : ''}</g>${rim ? `<rect width="720" height="${TINGGI}" fill="${RIM}" mask="url(#m${id})"/>` : ''}${garis(d, w)}`;
}
export const jari = (pts, ws, w, rim = 2.2) => benda(limb(pts, ws, 'round', 'round'), w, { w: 1.9, rim, tik: 0 });
export let EKS = 'netral', MUKA_SAJA = false;
/** Alis: [luar, tengah, dalam] sumbu x. naik, dalam, luar = geseran y (minus berarti naik). */
export const POLA_EKSPRESI = { senang: [-5, 0, 0, 0], netral: [0, 0, 0, 0], kesal: [3, 9, -5, 0], cemas: [-3, -9, 6, 0], licik: [3, 4, 0, -13] };
const DAFTAR_SIPIT = { senang: 0, netral: 0, kesal: 3, cemas: -5, licik: 5 };
export let POLA = POLA_EKSPRESI[EKS], sipit = DAFTAR_SIPIT[EKS];
/** Mulai gambar baru di proses yang sama. Benih yang sama membuat goresan badan sama di semua ekspresi. */
export function atur({ eks = 'netral', kecil = false, muka = false, benih = 7 }) {
  EKS = eks; KECIL = kecil; MUKA_SAJA = muka; POLA = POLA_EKSPRESI[eks]; sipit = DAFTAR_SIPIT[eks];
  bibit = benih; nid = 0; defs.length = 0; TINGGI = 520; CERMIN = false; cahaya('#ffd98a', 1);
}
export const keringat = (x, y) => EKS === 'cemas' ? `<path d="M${x},${y}q13,20 0,27q-13,-7 0,-27Z" fill="#8fd6ee" stroke="${T}" stroke-width="2"/><path d="M${x - 3},${y + 15}q0,5 3,7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` : '';
/** Mata tertutup karena tersenyum. */
export const mataSenyum = (cx, y, l) => gores([[cx - l, y + 6], [cx, y - 7], [cx + l, y + 6]], 5.4) + gores([[cx - l * .7, y + 15], [cx, y + 19], [cx + l * .7, y + 15]], 1.4);
export const aman = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Pembungkus SVG. `latar` di belakang tokoh, `depan` di depannya. potret = [x, y, sisi] potongan untuk foto profil. */
export function adegan({ nama = '', latar = '', tokoh, depan = '', potret = [231, 46, 260] }) {
  const [x, y, n] = potret, kotak = KECIL ? `${x} ${y} ${n} ${n}` : MUKA_SAJA ? '232 56 256 248' : `0 0 720 ${TINGGI}`;
  // Goyang: garis bergetar seperti tangan. Butir: bintik halus seperti kertas, hanya di atas gambar.
  const goyang = `<filter id="goyang" filterUnits="userSpaceOnUse" x="-30" y="-30" width="780" height="${TINGGI + 80}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G" result="g"/>${KECIL ? '' : '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .12  .34 0 0 0 -.12"/><feComposite in2="g" operator="in" result="b"/><feMerge><feMergeNode in="g"/><feMergeNode in="b"/></feMerge>'}</filter>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kotak}" role="img" aria-label="${aman(nama)}"><defs>${goyang}${defs.join('')}</defs>${latar}<g filter="url(#goyang)">${tokoh}${depan}</g></svg>`;
}
