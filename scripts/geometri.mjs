// Geometri dasar: kurva halus Catmull-Rom, tungkai berlebar ubah, dan rangkaian busur. Tanpa ketergantungan.
const b2 = (n) => +n.toFixed(2);
const jalur = (p) => 'M' + p.map(([x, y]) => `${b2(x)},${b2(y)}`).join('L');
const kurva = (a, b, c, d, t) => [0, 1].map((i) => ((2 * b[i]) + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3) / 2);

/** Bentuk tertutup yang mulus melewati semua titik. */
export function tertutup(titik, langkah = 12) {
  const n = titik.length, di = (i) => titik[(i + n) % n];
  return jalur(titik.flatMap((_, i) => Array.from({ length: langkah }, (_, s) => kurva(di(i - 1), di(i), di(i + 1), di(i + 2), s / langkah)))) + 'Z';
}

/** Tungkai: garis tengah `titik` dengan lebar `lebar` di tiap titik. Ujung 'round' atau 'flat'. */
export function limb(titik, lebar, awal = 'round', akhir = 'round') {
  const n = titik.length, langkah = 14, di = (i) => titik[Math.max(0, Math.min(n - 1, i))], tengah = [];
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < langkah; s++) { const t = s / langkah; tengah.push([...kurva(di(i - 1), di(i), di(i + 1), di(i + 2), t), (lebar[i] * (1 - t) + lebar[i + 1] * t) / 2]); }
  tengah.push([...titik[n - 1], lebar[n - 1] / 2]);
  const arah = tengah.map((_, i) => { const a = tengah[Math.max(0, i - 1)], b = tengah[Math.min(tengah.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; });
  const sisi = (s) => tengah.map(([x, y, r], i) => [x - s * arah[i][1] * r, y + s * arah[i][0] * r]);
  const tutup = (i, maju) => Array.from({ length: 9 }, (_, j) => { const u = Math.PI * (j + 1) / 10, [x, y, r] = tengah[i], [ax, ay] = arah[i], c = Math.cos(u) * maju, d = Math.sin(u) * maju; return [x + r * (-ay * c + ax * d), y + r * (ax * c + ay * d)]; });
  return jalur([...sisi(1), ...(akhir === 'round' ? tutup(tengah.length - 1, 1) : []), ...sisi(-1).reverse(), ...(awal === 'round' ? tutup(0, -1) : [])]) + 'Z';
}

/** Goresan kuas: gemuk di tengah, runcing di kedua ujung. */
export function runcing(titik, tebal) {
  if (titik.length === 2) titik = [titik[0], [(titik[0][0] + titik[1][0]) / 2, (titik[0][1] + titik[1][1]) / 2], titik[1]];
  return limb(titik, titik.map((_, i) => (i && i < titik.length - 1 ? tebal : .42)));
}

/** Rangkaian busur melewati titik-titik, untuk rambut keriting dan ikal. k = jari-jari dibanding jarak titik. */
export const scallop = (titik, arah = 1, k = .62) => titik.map(([x, y], i) => { if (!i) return `M${b2(x)},${b2(y)}`; const r = b2(Math.hypot(x - titik[i - 1][0], y - titik[i - 1][1]) * k); return `A${r},${r} 0 0 ${arah} ${b2(x)},${b2(y)}`; }).join('');
