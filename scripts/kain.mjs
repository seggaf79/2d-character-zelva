// Warna dan motif kain, dipakai baju, jilbab, dan bawahan.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Campur dua warna; p = bagian warna kedua. */
export const campur = (a, b, p) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * p).toString(16).padStart(2, '0')).join(''); };
export const gelapkan = (c, p = .18) => campur(c, '#3a1428', p), terangkan = (c, p = .2) => campur(c, '#ffe6b0', p);
/** Motif berulang di dalam kotak [x0, y0, x1, y1]; n = kira-kira jumlah hiasan. */
export function motif(j, c, [x0, y0, x1, y1], n) {
  let t = ''; const kol = Math.max(2, Math.round(Math.sqrt(n * (x1 - x0) / (y1 - y0)))), bar = Math.ceil(n / kol);
  for (let i = 0; i < kol * bar; i++) {
    const x = x0 + (i % kol + (Math.floor(i / kol) % 2 ? .75 : .25)) * (x1 - x0) / kol, y = y0 + (Math.floor(i / kol) + .5) * (y1 - y0) / bar;
    if (j === 'bunga') t += [0, 1, 2, 3, 4].map((k) => `<circle cx="${(x + 5.4 * Math.cos(k * 1.257)).toFixed(1)}" cy="${(y + 5.4 * Math.sin(k * 1.257)).toFixed(1)}" r="3.7" fill="${c}"/>`).join('') + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#d4493f"/>`;
    else if (j === 'titik') t += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${c}"/>`;
    else if (j === 'batik') t += `<path d="M${x},${y - 12}q12,12 0,24q-12,-12 0,-24Z" fill="none" stroke="${c}" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/><path d="M${x + 14},${y - 5}q7,5 0,10M${x - 14},${y - 5}q-7,5 0,10" fill="none" stroke="${c}" stroke-width="2.2"/>`;
  }
  if (j === 'kotak') { for (let x = x0; x < x1; x += 26) t += `<path d="M${x},${y0}V${y1}" stroke="${c}" stroke-width="5" opacity=".6"/>`; for (let y = y0; y < y1; y += 26) t += `<path d="M${x0},${y}H${x1}" stroke="${c}" stroke-width="5" opacity=".6"/>`; }
  if (j === 'garis') for (let x = x0; x < x1; x += 20) t += `<path d="M${x},${y0}V${y1}" stroke="${c}" stroke-width="4" opacity=".75"/>`;
  if (j === 'lurik') for (let y = y0; y < y1; y += 30) t += `<path d="M${x0},${y}H${x1}V${y + 13}H${x0}Z" fill="${c}"/>`;
  return t;
}
