// Gerakan tangan untuk video: tiap sikap ditulis sebagai siku, pergelangan, arah jari, dan bentuk tangan, lalu dicampur lewat sudut bahu dan siku.
// Jarak mendatar dihitung dari tengah badan ke luar; bahu ada di [133, 368].
const BAHU = [133, 368], TURUN = [[157, 446], [152, 534], [0, 1], 'rileks'];
/** dua = kedua tangan. pegang = hanya untuk tokoh yang memegang barang (pose angkat): [siku, pergelangan, derajat miring barang]. ayun = lambaian, dalam derajat. */
const SIKAP_TANGAN = {
  sapa: { tangan: [[196, 408], [208, 318], [.12, -1], 'buka'], ayun: 17 },
  jelas: { tangan: [[170, 442], [230, 386], [.78, -.62], 'buka'] },
  tunjuk: { tangan: [[196, 412], [200, 322], [0, -1], 'tunjuk'] },
  jempol: { tangan: [[176, 444], [160, 372], [-1, -.12], 'jempol'] },
  dada: { tangan: [[178, 440], [102, 408], [-1, -.22], 'rileks'] },
  pikir: { tangan: [[140, 446], [62, 356], [-.5, -.86], 'kepal'] },
  bahu: { tangan: [[176, 436], [244, 402], [.96, -.28], 'buka'], dua: true },
  wajah: { tangan: [[166, 432], [104, 322], [-.3, -.95], 'buka'], dua: true },
  tolak: { tangan: [[168, 442], [182, 356], [.06, -1], 'buka'], dua: true },
  sorak: { tangan: [[206, 336], [214, 240], [.18, -1], 'buka'], dua: true },
  pinggang: { tangan: [[212, 440], [142, 506], [-1, .45], 'rileks'], dua: true },
  sodor: { pegang: [[196, 436], [240, 366], 8] },
  minum: { pegang: [[158, 448], [74, 352], -24] },
};
export const GERAKAN = ['diam', ...Object.keys(SIKAP_TANGAN)];
const PEGANG = [[179, 462], [189, 398], 0], sudut = ([x, y]) => Math.atan2(x, y), selisih = (a, b) => [a[0] - b[0], a[1] - b[1]];
const putar = (x) => Math.atan2(Math.sin(x), Math.cos(x));
const ukur = ([e, p, arah, jenis]) => { const a = selisih(e, BAHU), b = selisih(p, e); return { a: sudut(a), la: Math.hypot(...a), b: sudut(b), lb: Math.hypot(...b), c: Array.isArray(arah) ? putar(sudut(arah) - sudut(b)) : arah * Math.PI / 180, jenis }; };   // c: arah jari terhadap lengan bawah, atau derajat barang

/** Masalah pada sebuah gerakan untuk tokoh ini, atau null. */
export function tolakGerak(o, nama) {
  const [n, sisi] = nama.split('-'), g = SIKAP_TANGAN[n];
  if (!GERAKAN.includes(n) || (sisi && sisi !== 'kiri')) return `Gerakan "${nama}" tidak dikenal. Pilihan: ${GERAKAN.join(', ')} (tambah -kiri untuk tangan kiri gambar)`;
  if (o.kucing) return 'Kucing tidak punya gerakan tangan.';
  if (o.arahBadan === 'samping') return 'Gerakan tangan belum bisa untuk "arahBadan" samping. Pakai depan atau serong.';
  if (['peluk', 'genggam'].includes(o.pose)) return `Kedua tangan tokoh ini sedang dipakai (pose ${o.pose}). Ganti posenya ke "turun" atau "angkat".`;
  if (o.perut) return 'Kedua tangan tokoh ini memegang barang (perut). Hapus "perut" supaya satu tangannya bebas.';
  if (g?.pegang && o.pose !== 'angkat') return `Gerakan "${nama}" hanya untuk tokoh yang memegang barang (pose angkat).`;
  return null;
}
/** Sikap kedua tangan untuk satu nama gerakan. Tokoh yang memegang barang selalu bergerak dengan tangan satunya. */
export function sikapTangan(o, nama) {
  const [n, sisi] = nama.split('-'), g = SIKAP_TANGAN[n === 'diam' ? o.pose : n], punya = o.pose === 'angkat', turun = ukur(TURUN), r = { kiri: turun, kanan: punya ? { ...ukur(PEGANG), barang: true } : turun, ayun: 0 };
  if (!g) return r;
  if (g.pegang) return { ...r, kanan: { ...ukur(g.pegang), barang: true } };
  const t = ukur(g.tangan), dikiri = punya || sisi === 'kiri';
  return { kiri: g.dua || dikiri ? t : r.kiri, kanan: punya ? r.kanan : g.dua || !dikiri ? t : r.kanan, ayun: g.ayun ?? 0 };
}
/** Campuran dua sikap. u boleh sedikit lewat dari 1, supaya tangan melewati titiknya lalu kembali. goyang = tambahan sudut lengan bawah (radian). */
export function campurTangan(A, B, u, goyang = 0) {
  const satu = (p, q) => { let db = q.b - p.b; if (Math.abs(db) > 3.5) db = putar(db);   // lewat jalan terdekat; setengah putaran lewat sisi luar
    const m = (k, v = u) => p[k] + (q[k] - p[k]) * v, jauh = Math.abs(p.a - q.a) + Math.abs(db) > .05;
    // siku memimpin, telapak menyusul: ayunannya jadi lentur
    const g = q.barang || !(q.b < -.6 || q.b > .6) ? 0 : goyang * Math.min(1, Math.max(0, u));
    return { a: m('a') + g * .15, la: m('la'), b: putar(p.b + db * u + g), lb: m('lb') * (jauh && u > 0 && u < 1 ? 1 - .05 * Math.sin(Math.PI * u) : 1), c: m('c', u < 1 ? u * u * (1.6 - .6 * u) : u) + g * .3, jenis: u < .45 ? p.jenis : q.jenis, barang: q.barang }; };
  return { kiri: satu(A.kiri, B.kiri), kanan: satu(A.kanan, B.kanan) };
}
/** Titik siku, pergelangan, dan arah jari dari sebuah sikap. */
export const titikTangan = ({ a, la, b, lb, c }) => { const e = [BAHU[0] + Math.sin(a) * la, BAHU[1] + Math.cos(a) * la]; return { e, p: [e[0] + Math.sin(b) * lb, e[1] + Math.cos(b) * lb], arah: [Math.sin(b + c), Math.cos(b + c)] }; };

const COCOK = { netral: ['jelas', 'dada', 'bahu', 'tunjuk'], senang: ['jelas', 'dada', 'jempol', 'bahu'], tertawa: ['sorak', 'dada'], malu: ['dada', 'pikir'], licik: ['sodor', 'jempol', 'pikir'], kesal: ['pinggang', 'tolak'], marah: ['tunjuk', 'pinggang', 'tolak'], cemas: ['tolak', 'wajah'], kaget: ['wajah', 'tolak'], sedih: ['dada', 'bahu'], menangis: ['wajah', 'dada'], mengantuk: ['diam'], bingung: ['bahu', 'pikir'] };
/** Gerakan otomatis: satu sikap tiap potongan kalimat, dipilih menurut ekspresinya; tangan turun saat jeda panjang.
    kalimat = [[mulai, selesai], ...] dalam detik; eks(t) = ekspresi pada detik t. sempit = bingkai tegak: tanpa gerakan yang melebar. */
export function gerakOtomatis(o, kalimat, eks, sempit) {
  const hasil = [[0, 'diam']], pakai = {}; let lalu = 'diam';
  kalimat.forEach(([a, z], i) => {
    const e = eks(a + .1), boleh = COCOK[e].filter((n) => !tolakGerak(o, n) && !(sempit && ['bahu', 'jelas', 'sodor'].includes(n))), n0 = pakai[e] = (pakai[e] ?? -1) + 1;
    let n = i === 0 && ['senang', 'netral'].includes(e) ? 'sapa' : boleh[n0 % boleh.length] ?? 'diam'; if (n === lalu && boleh.length > 1) n = boleh[++pakai[e] % boleh.length];
    hasil.push([Math.max(.05, a - .16), n]); lalu = n;
    const jeda = (kalimat[i + 1]?.[0] ?? Infinity) - z; if (jeda > .8 && n !== 'diam') { hasil.push([z + .3, 'diam']); lalu = 'diam'; }
  });
  return hasil;
}
