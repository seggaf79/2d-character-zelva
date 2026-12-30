// Badan yang menoleh ke kanan: "arahBadan": "serong" (sekitar 45 derajat) atau "samping" (profil).
// Serong memakai rincian baju tampak depan yang digeser ke sisi jauh; samping digambar tersendiri.
import * as TT from './tinta.mjs';
import { campur, gelapkan, motif } from './kain.mjs';
import { LEBAR, BARANG, PERUT, PELUK, alatLengan } from './rakit.mjs';
import { tanganLepas } from './bawah.mjs';
const { T, hal, garis, gores, benda, defs, jari } = TT, C = 361;
const geser = (s, dx, dy = 0) => `<g transform="translate(${dx} ${dy})">${s}</g>`;
/** Lanjutan jalur yang mulus melewati titik-titik (tanpa M). */
const mulus = (p) => p.slice(1).map((b, i) => { const a = p[i], z = p[i - 1] ?? a, n = p[i + 2] ?? b, f = (v) => v.toFixed(1); return `C${f(a[0] + (b[0] - z[0]) / 6)},${f(a[1] + (b[1] - z[1]) / 6)} ${f(b[0] - (n[0] - a[0]) / 6)},${f(b[1] - (n[1] - a[1]) / 6)} ${f(b[0])},${f(b[1])}`; }).join('');
const terusan = (o) => o.penuh && o.bawahan.jenis === 'terusan' && o.kaki !== 'duduk';

/** Garis badan serong, dan cara menyusun rincian bajunya. */
export function badanSerong(o, dy, Y) {
  const k = LEBAR[o.badan ?? 'sedang'], x = (n) => (C + (n - C) * k).toFixed(1), g = o.goyang ?? 0, y = (n) => n + dy;
  const bw = terusan(o) ? `C${x(262)},580 ${x(238)},${Y - 90} ${+x(228) + g},${Y}Q368,${Y + 16} ${+x(506) + g},${Y}C${x(492)},${Y - 90} ${x(468)},580 ${x(468)},520` : `L${x(256)},${Y}Q368,${Y + 9} ${x(472)},${Y}L${x(468)},520`, bg = o.gaun ? mulus([[+x(260), 520], ...[...o.gaun.titik].reverse(), [+x(468), 520]]) : bw;
  const d = `M${x(312)},${y(294)}C${x(276)},${y(303)} ${x(248)},${y(320)} ${x(238)},${y(366)}C${x(236)},412 ${x(258)},452 ${x(260)},520${bg}C${x(474)},452 ${x(494)},412 ${x(488)},${y(366)}C${x(476)},${y(326)} ${x(452)},${y(306)} ${x(420)},${y(294)}Z`;
  const susun = (dasar, rincian) => { const id = `bs${defs.length}`; defs.push(`<clipPath id="${id}"><path d="${d}"/><rect x="296" y="200" width="138" height="${166 + dy}"/>${o.baju.celemek ? `<rect x="292" y="${Y - 4}" width="164" height="400"/>` : ''}</clipPath>`);
    return `${dasar}<g clip-path="url(#${id})"><g transform="matrix(.84 0 .1 1 ${(369 - .84 * C - 30).toFixed(2)} 0)">${rincian}</g></g>` + (o.gaun?.lipat ?? '') + `<svg x="0" y="${372 + dy}" width="720" height="1000" viewBox="0 ${372 + dy} 720 1000">${garis(d, 2.4)}</svg>`; };
  return { d, susun };
}

/** Tepi depan dan punggung badan samping, dari leher ke ujung baju. */
function tepi(o, Y) {
  const k = LEBAR[o.badan ?? 'sedang'], dy = o.badan === 'anak' ? 16 : 0, p = o.badan === 'gemuk' ? 34 : o.badan === 'kurus' ? -6 : 0, d = o.g === 'P' && o.badan !== 'anak' ? 7 : 0, g = o.goyang ?? 0, x = (n) => C + (n - C) * k, l = terusan(o);
  const depan = [[x(400), 298 + dy], [x(424), 320 + dy], [x(438) + d, 358 + dy], [x(443) + d + p * .4, 398], [x(438) + p, 446], [x(434) + p, 500], ...(l ? [[x(446) + p * .8, 620], [x(468) + p * .6 + g, Y]] : [[x(434) + p * .8, Y]])];
  const punggung = [[x(320), 292 + dy], [x(292), 316 + dy], [x(276), 360 + dy], [x(276), 420], [x(286), 480], ...(l ? [[x(280), 580], [x(252) + g, Y]] : [[x(284), Y]])];
  return { depan, punggung, k, dy, x };
}
const diTepi = (p, y) => { for (let i = 1; i < p.length; i++) if (y <= p[i][1]) { const [a, b] = [p[i - 1], p[i]], u = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * u; } return p.at(-1)[0]; };

export function badanSamping(o, Y) {
  const { depan, punggung, k, dy, x } = tepi(o, Y), b = o.baju, c = b.warna, j = b.jenis, hj = !!o.kain, tr = campur(c, '#ffe6b0', .16), F = (y) => diTepi(depan, y), B = (y) => diTepi(punggung, y), y = (n) => n + dy, akhir = depan.at(-1), awal = punggung.at(-1);
  const d = o.gaun ? `M${depan[0]}${mulus([...depan.slice(0, -1), ...o.gaun.titik, ...punggung.slice(0, -1).reverse()])}Z` : `M${depan[0]}${mulus(depan)}Q${(akhir[0] + awal[0]) / 2},${Y + 9} ${awal}${mulus([...punggung].reverse())}Z`, YM = o.gaun?.bawah ?? Y;
  // garis di dekat tepi depan: kancing, ritsleting, bukaan jas
  const muka = (n, a, z = Y, w = 2, warna) => gores([.0, .33, .66, 1].map((u) => { const q = a + (z - a) * u; return [F(q) - n, q]; }), w, warna), kancing = (n = 5) => muka(16, y(344)) + [0, 1, 2, 3, 4].map((i) => { const q = 384 + i * 36; return q < Y - 12 ? `<ellipse cx="${(F(q) - n - 3).toFixed(1)}" cy="${q}" rx="2" ry="3" fill="${gelapkan(c, .4)}" stroke="${T}" stroke-width="1.2"/>` : ''; }).join('');
  const panel = (kiri, a, z, warna, opsi = {}) => { const n = 7, r = Array.from({ length: n }, (_, i) => a + (z - a) * i / (n - 1)); return benda(`M${kiri(a)},${a}L${r.map((q) => `${(F(q) + 1.5).toFixed(1)},${q.toFixed(1)}`).join('L')}L${kiri(z)},${z}Z`, warna, { w: 2.1, rim: 3, ...opsi }); };
  let t = benda(d, c, { w: 2.4, tik: Math.round(34 * (Y - 320) / 220), kotak: [x(290), 326, x(430), Y], sudut: 80, pj: 10, rim: 6.5, bayang: `M120,250H${x(312)}C${x(300)},360 ${x(312)},440 ${x(314)},${Y + 20}H120Z`, isi: (b.motif ? motif(b.motif, b.warnaMotif ?? '#fff1cf', [x(262), 310, o.gaun ? 560 : x(480), YM], (b.motif === 'batik' ? 18 : 24) * (YM - 310) / 220 * (o.gaun ? 1.4 : 1)) : '') + gores([[x(300), 470], [x(326), 482], [x(356), 478]], 2.2) + (o.gaun?.lipat ?? '') });
  if (b.pita) t += `<path d="M${B(430).toFixed(1)},430H${F(430).toFixed(1)}L${F(446).toFixed(1)},446H${B(446).toFixed(1)}Z" fill="${b.pita}" opacity=".95"/>`;
  if (['kemeja', 'batik', 'dinas', 'putih'].includes(j)) t += kancing();
  else if (j === 'jaket') t += muka(6, y(330), Y, 3.4) + muka(6, y(330), Y, 1.6, '#e9dcc0');
  else if (j === 'jas') t += panel((q) => F(q) - (q < 420 ? 12 : 2), y(330), 430, b.dalam ?? '#f6efdf', { w: 1.6, rim: 0 }) + (b.dasi ? panel((q) => F(q) - 6, y(336), 424, b.dasi, { w: 1.6, rim: 0 }) : '') + benda(hal([[x(396), y(312)], [F(350) - 8, y(340)], [F(410) - 10, 400], [F(436) - 4, 434], [x(404), 392], [x(384), y(346)]]), tr, { w: 2, rim: 0 }) + muka(5, 436);
  else if (j === 'koko') t += panel((q) => F(q) - 11, y(330), 424, b.bordir ?? tr, { w: 1.6, rim: 0 });
  else if (j === 'kebaya') t += panel((q) => F(q) - 14 * (1 - (q - y(322)) / (440 - y(322))), y(322), 440, b.warnaMotif ?? '#fff1cf', { w: 1.8, rim: 0 }) + muka(4, 440);
  else if (j === 'polo') t += panel((q) => F(q) - 9, y(326), 384, tr, { w: 1.6, rim: 0 });
  if (j === 'dinas' || j === 'putih') t += benda(hal([[x(330), y(312)], [x(372), y(312)], [x(376), y(324)], [x(328), y(325)]]), j === 'dinas' ? '#8a5f2c' : '#2b3c66', { w: 1.8, rim: 0 });
  if (o.selempang) t += benda(`M${x(330)},${y(300)}L${x(366)},${y(300)}L${F(520) - 2},520L${F(560)},${Math.min(Y, 566)}L${F(500) - 24},510Z`, o.selempang, { w: 2, rim: 0 });
  if (b.rompi) t += panel((q) => B(q) - 1, y(338), Y, b.rompi, { w: 2.2, rim: 4, isi: garis(`M${x(392)},446h34v38h-34Z`, 1.6) });
  if (b.celemek) { const z = o.penuh ? Math.min(Y + 62, 640) : 545; t += garis(`M${x(392)},388L${x(376)},${y(306)}M${x(384)},452L${B(456)},458`, 7) + garis(`M${x(392)},388L${x(376)},${y(306)}M${x(384)},452L${B(456)},458`, 4, b.celemek) + panel((q) => x(388) - (q - 386) * .05, 386, z, b.celemek, { w: 2.2, isi: garis(`M${x(404)},446H${x(470)}M${x(404)},446V494H${x(470)}`, 1.6) }); }
  if (!hj) {
    const v = ['jas', 'kebaya'].includes(j) ? 22 : 0;
    t += benda(`M${x(326)},252C${x(326)},280 ${x(322)},292 ${x(318)},${y(300)}Q${x(360)},${y(322)} ${F(y(318 + v)) - 3},${y(318 + v)}C${x(400)},${y(306)} ${x(394)},290 ${x(394)},252Z`, o.kulit, { w: 2, rim: 3, gelap: '#3a1024', bayang: `M300,246H410V276C380,300 350,306 300,300Z`, isi: o.umur > 1 ? gores([[x(352), 292], [x(372), 304], [x(392), 304]], 1.9) : '' });
    const flap = (w) => benda(hal([[x(316), y(288)], [x(350), y(300)], [x(396), y(306)], [F(y(330)) + 1, y(326)], [F(y(350)) - 12, y(352)], [x(382), y(330)], [x(340), y(326)], [x(310), y(312)]]), w, { w: 2, rim: 2.4 }), pita = (w) => benda(hal([[x(316), y(290)], [x(352), y(306)], [x(396), y(306)], [F(y(326)) + 1, y(322)], [x(398), y(328)], [x(350), y(322)], [x(310), y(306)]]), w, { w: 2, rim: 2 });
    t += { kemeja: () => flap(tr), batik: () => flap(tr), dinas: () => flap(tr), putih: () => flap(tr), polo: () => flap(tr), jas: () => flap('#f6efdf'), jaket: () => pita(gelapkan(c, .2)), koko: () => pita(tr), kaos: () => pita(gelapkan(c, .2)), daster: () => pita(b.pinggir ?? '#fff1cf'), kebaya: () => pita(b.warnaMotif ?? '#fff1cf') }[j]();
    if (o.kalung) t += gores([[x(330), y(300)], [x(376), y(320)], [F(y(338)) - 6, y(338)]], 4, o.kalung) + `<circle cx="${F(y(342)) - 6}" cy="${y(342)}" r="5" fill="${o.kalung}" stroke="${T}" stroke-width="1.6"/>`;
  }
  if (o.idcard) t += garis(`M${x(384)},${y(316)}L${F(420) - 8},424`, 5) + garis(`M${x(384)},${y(316)}L${F(420) - 8},424`, 3, o.idcard) + benda(`M${F(430) - 20},424L${F(430) + 2},424L${F(480) + 2},484L${F(480) - 20},484Z`, '#f6efdf', { w: 2, rim: 0, isi: `<path d="M${F(430) - 24},424H${F(430) + 6}V440H${F(430) - 24}Z" fill="${o.idcard}"/>` });
  if (o.syal) t += benda(hal([[x(314), y(286)], [x(356), y(302)], [x(400), y(302)], [F(y(330)) + 6, y(324)], [x(404), y(338)], [x(350), y(334)], [x(306), y(314)]]), o.syal, { w: 2.2, rim: 3 }) + benda(`M${x(396)},${y(326)}L${x(424)},${y(322)}L${x(432)},414L${x(402)},418Z`, o.syal, { w: 2.2, rim: 3, isi: garis(`M${x(408)},394v22M${x(418)},392v22`, 1.4) });
  return t;
}
/** Kain yang disampirkan di bahu, menutupi pangkal lengan. */
const sampiran = (o, x, y) => (o.sarung ? benda(hal([[x(326), y(300)], [x(372), y(304)], [x(388), y(340)], [x(386), 440], [x(336), 444], [x(326), 370]]), o.sarung, { w: 2, rim: 4, isi: motif('kotak', '#fff1cf', [310, 290, 400, 450], 9) }) : '');

/** Lengan badan samping. jauh digambar di balik badan, dekat di depannya; awal = lengan dekat digambar sebelum kepala. */
export function lenganSamping(o) {
  const gb = (w) => (w ? gelapkan(w, .2) : w), oj = { ...o, kulit: gelapkan(o.kulit, .12), baju: { ...o.baju, warna: gb(o.baju.warna), lengan: gb(o.baju.lengan) } }, A = alatLengan(o), J = alatLengan(oj), k = A.k, dy = o.badan === 'anak' ? 14 : 0, x = (n) => C + (n - C) * k, y = (n) => n + dy, pose = o.pose ?? 'turun';
  const satu = (L, bahu, e, p, arah, jenis, kulit) => { const m = Math.hypot(...arah), u = arah.map((n) => n / m), l = Math.hypot(p[0] - e[0], p[1] - e[1]), v = [(p[0] - e[0]) / l, (p[1] - e[1]) / l];
    return L.lengan(bahu, e, p, [54, 53, 40], 1) + L.manset([[p[0] - v[0] * 12, p[1] - v[1] * 12], [p[0] + v[0] * 3, p[1] + v[1] * 3]], [44, 43]) + (jenis ? tanganLepas(p, u, -1, jenis, kulit, o.kuku) : ''); };
  const S = [x(350), y(370)], SJ = [x(372), y(368)], P = ([a, b]) => [x(a), b];
  const dekat = (e, p, arah, jenis) => satu(A, S, P(e), P(p), arah, jenis, o.kulit), jauh = (e, p, arah, jenis) => satu(J, SJ, P(e), P(p), arah, jenis, oj.kulit), turun = () => dekat([342, 450], [356, 530], [.12, 1], 'rileks');
  const jadi = (d, j = '', awal = false) => ({ jauh: j, dekat: d + sampiran(o, x, y), awal });
  if (pose === 'ayun') { const f = (o.fase ?? 0) * 2 * Math.PI, lari = o.kaki === 'lari', l = 82, ayun = (s) => { const a = s * Math.cos(f) * (lari ? .95 : .5) - (lari ? .1 : 0), t = a + (lari ? 1.45 : .28 + Math.max(0, a) * .5), e = [350 + (s > 0 ? 22 : 0) + l * Math.sin(a), 370 + l * Math.cos(a)], d = [Math.sin(t), Math.cos(t)]; return [e, [e[0] + 84 * d[0], e[1] + 84 * d[1]], d, lari ? 'kepal' : 'rileks']; }; return jadi(dekat(...ayun(-1)), jauh(...ayun(1)), true); }
  if (pose === 'sapa') return jadi(turun(), jauh([452, 424], [506, 340], [.2, -1], 'buka'));
  if (pose === 'tunjuk') return jadi(dekat([436, 410], [526, 374], [1, -.28], 'tunjuk'));
  if (pose === 'sorak') return jadi(dekat([434, 372], [500, 292], [.45, -1], 'buka'), jauh([462, 352], [534, 270], [.45, -1], 'buka'));
  if (pose === 'pinggang') return jadi(dekat([282, 446], [350, 506], [1, .35], 'rileks'), '', true);
  if (pose === 'genggam') return jadi(dekat([352, 456], [430, 470], [1, -.1], 'kepal'), jauh([392, 452], [446, 462], [1, -.05], 'kepal'));
  if (pose === 'peluk') {
    const kiri = 446 + (o.badan === 'gemuk' ? 34 : 0) - (o.badan === 'anak' ? 14 : 0), u = .62, barang = `<g transform="translate(${(kiri - 270 * u).toFixed(1)} 0) scale(${u} 1)">${PELUK[o.barang](o)}</g>`;
    return jadi(barang + A.lengan(S, [x(356), 458], [kiri - 16, 478], [54, 56, 42], 1) + A.manset([[kiri - 28, 475], [kiri - 13, 479]], [46, 45]) + benda(hal([[kiri - 14, 458], [kiri + 4, 452], [kiri + 16, 460], [kiri + 18, 484], [kiri + 8, 500], [kiri - 14, 500]]), o.kulit, { w: 2, rim: 3 }) + [462, 473, 484, 494].map((q, i) => jari([[kiri + 6, q], [kiri + 24, q - 1], [kiri + [44, 49, 47, 40][i], q + 1.4]], [12, 11.4, 9.4], o.kulit)).join(''));
  }
  if (pose === 'angkat') {
    const dx = -22, ny = 26, K = o.kulit, kuku = o.kuku ? [[528, 302], [524, 315.6], [525, 329], [532, 342]].map(([a, q]) => `<ellipse cx="${a}" cy="${q}" rx="3.6" ry="2.8" fill="${o.kuku}"/>`).join('') : '';
    const genggam = benda(hal([[534, 394], [528, 362], [534, 330], [556, 322], [572, 336], [572, 368], [562, 394]]), K, { w: 2, rim: 3 }) + BARANG[o.barang](o) + [[560, 300, 526], [563, 313.6, 522], [565, 327, 523], [565, 340, 530]].map(([a, q, b]) => jari([[a, q + 6], [a - 16, q + 1], [b, q + 2]], [12, 11, 8.8], K)).join('') + kuku;
    const d = A.lengan(S, [x(424), 470], [528, 424], [54, 56, 38], 1) + A.manset([[526, 434], [526, 420]], [42, 41]) + geser(genggam, dx, ny);
    if (!o.perut) return jadi(d);
    const kj = oj.kulit, m = 92 + (o.badan === 'gemuk' ? 34 : 0), perut = benda(hal([[302, 448], [322, 442], [342, 446], [350, 462], [340, 482], [318, 486], [302, 482]]), kj, { w: 2, rim: 0 }) + PERUT[o.perut](o) + [[453, 356], [463, 360], [473, 354]].map(([q, e]) => jari([[334, q + 1], [348, q - 1], [e + 8, q - 4]], [11.4, 11, 9], kj, 0)).join('') + jari([[326, 448], [346, 436], [368, 434]], [13, 11.6, 9.4], kj, 0);
    return jadi(d, J.lengan(SJ, [x(366), 462], [300 + m, 480], [50, 52, 40], 1) + geser(perut, m, 16));
  }
  return jadi(turun(), '', true);
}
