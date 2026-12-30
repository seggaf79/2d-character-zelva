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
export const limb = (...a) => jalur(tepiLimb(...a)) + 'Z';
/** Titik-titik tepi tungkai, berurutan mengelilinginya. */
export function tepiLimb(titik, lebar, awal = 'round', akhir = 'round') {
  const n = titik.length, langkah = 14, di = (i) => titik[Math.max(0, Math.min(n - 1, i))], tengah = [];
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < langkah; s++) { const t = s / langkah; tengah.push([...kurva(di(i - 1), di(i), di(i + 1), di(i + 2), t), (lebar[i] * (1 - t) + lebar[i + 1] * t) / 2]); }
  tengah.push([...titik[n - 1], lebar[n - 1] / 2]);
  const arah = tengah.map((_, i) => { const a = tengah[Math.max(0, i - 1)], b = tengah[Math.min(tengah.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; });
  const sisi = (s) => tengah.map(([x, y, r], i) => [x - s * arah[i][1] * r, y + s * arah[i][0] * r]);
  const tutup = (i, maju) => Array.from({ length: 9 }, (_, j) => { const u = Math.PI * (j + 1) / 10, [x, y, r] = tengah[i], [ax, ay] = arah[i], c = Math.cos(u) * maju, d = Math.sin(u) * maju; return [x + r * (-ay * c + ax * d), y + r * (ax * c + ay * d)]; });
  return Object.assign([...sisi(1), ...(akhir === 'round' ? tutup(tengah.length - 1, 1) : []), ...sisi(-1).reverse(), ...(awal === 'round' ? tutup(0, -1) : [])], { tengah });
}

/** Goresan kuas: gemuk di tengah, runcing di kedua ujung. */
export function runcing(titik, tebal) {
  if (titik.length === 2) titik = [titik[0], [(titik[0][0] + titik[1][0]) / 2, (titik[0][1] + titik[1][1]) / 2], titik[1]];
  return limb(titik, titik.map((_, i) => (i && i < titik.length - 1 ? tebal : .42)));
}

/** Rangkaian busur melewati titik-titik, untuk rambut keriting dan ikal. k = jari-jari dibanding jarak titik. */
export const scallop = (titik, arah = 1, k = .62) => titik.map(([x, y], i) => { if (!i) return `M${b2(x)},${b2(y)}`; const r = b2(Math.hypot(x - titik[i - 1][0], y - titik[i - 1][1]) * k); return `A${r},${r} 0 0 ${arah} ${b2(x)},${b2(y)}`; }).join('');

/** Jalur SVG (M L H V C Q Z, huruf besar) menjadi titik-titik segi banyak. */
export function ratakan(d, n = 10) {
  const r = []; let x = 0, y = 0, m;
  const re = /([MLHVCQZ])([^MLHVCQZ]*)/g;
  while ((m = re.exec(d))) {
    const v = (m[2].match(/-?\d*\.?\d+/g) ?? []).map(Number), k = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4 }[m[1]];
    for (let i = 0; k && i + k <= v.length; i += k) {
      const q = v.slice(i, i + k), a = [x, y];
      if (m[1] === 'C' || m[1] === 'Q') { const [b, c, e] = m[1] === 'C' ? [[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]] : [[a[0] + (q[0] - a[0]) * 2 / 3, a[1] + (q[1] - a[1]) * 2 / 3], [q[2] + (q[0] - q[2]) * 2 / 3, q[3] + (q[1] - q[3]) * 2 / 3], [q[2], q[3]]];
        for (let j = 1; j <= n; j++) { const t = j / n, u = 1 - t; r.push([0, 1].map((z) => u ** 3 * a[z] + 3 * u * u * t * b[z] + 3 * u * t * t * c[z] + t ** 3 * e[z])); } [x, y] = e; continue; }
      if (m[1] === 'H') x = q[0]; else if (m[1] === 'V') y = q[0]; else [x, y] = q;
      r.push([x, y]);
    }
  }
  return r;
}

/** Apakah titik berada di dalam segi banyak. */
export const didalam = ([x, y], p) => p.reduce((k, [a, b], i) => { const [c, d] = p[(i || p.length) - 1]; return (b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a ? !k : k; }, false);
export { jalur };
