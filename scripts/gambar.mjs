#!/usr/bin/env node
// Menggambar tokoh dari berkas JSON. Jalankan tanpa argumen untuk melihat bantuan.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFile } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { atur, POLA_EKSPRESI } from './tinta.mjs'; import { tokoh, periksa, PILIHAN, BARANG_POSE } from './rakit.mjs'; import { kucing } from './kucing.mjs'; import { latar, LATAR } from './latar.mjs';

const EKS = Object.keys(POLA_EKSPRESI);
const BANTUAN = `Pakai: node gambar.mjs tokoh.json folder [pilihan]
  --tokoh a,b     hanya tokoh ini (bawaan: semua)
  --eks a,b       ${EKS.join('|')}|semua (bawaan: netral)
  --penuh         gambar badan penuh, dari kepala sampai alas kaki (sama dengan "tubuh": "penuh")
  --kaki nama     sikap kaki badan penuh: ${PILIHAN.kaki.join('|')}
  --langkah n     siklus jalan (atau lari) n bingkai, 4 sampai 24, dari badan penuh
  --arah nama     arah wajah: ${PILIHAN.arah.join('|')}
  --arah-badan nama   seluruh tokoh ikut menoleh: ${PILIHAN.arahBadan.join('|')}
  --hadap nama    kanan|kiri, untuk yang serong dan samping
  --latar nama    ${Object.keys(LATAR).join('|')} (bawaan: tembus pandang)
  --foto          juga buat foto profil persegi, garisnya lebih tebal
  --png           juga simpan PNG (butuh Chrome, Edge, atau Chromium)
  --lebar n       lebar PNG adegan, 480 sampai 2880 (bawaan 1080); foto selalu 512
  --lembar        satu lembar periksa berisi semua gambar: lembar.html, dan lembar.png bila --png
  --pilihan       tampilkan semua nilai yang bisa dipakai di JSON
Isi JSON: { "id": { ...data tokoh }, "si-oren": { "kucing": 1 } }`;
const arg = process.argv.slice(2), bendera = {}, letak = [];
for (let i = 0; i < arg.length; i++) if (!arg[i].startsWith('--')) letak.push(arg[i]); else { const k = arg[i].slice(2); if (!['tokoh', 'eks', 'latar', 'lebar', 'arah', 'arah-badan', 'hadap', 'penuh', 'kaki', 'langkah', 'foto', 'png', 'lembar', 'pilihan'].includes(k)) gagal(`Pilihan --${k} tidak dikenal.\n\n${BANTUAN}`); bendera[k] = ['tokoh', 'eks', 'latar', 'lebar', 'arah', 'arah-badan', 'hadap', 'kaki', 'langkah'].includes(k) ? arg[++i] ?? gagal(`--${k} butuh nilai`) : true; }
function gagal(p) { console.error(p); process.exit(1); }
if (bendera.pilihan) { for (const [k, v] of Object.entries(PILIHAN)) console.log(`${k}: ${v.join(' ')}`); for (const [k, v] of Object.entries(BARANG_POSE)) console.log(`barang (pose ${k}): ${v.join(' ')}`); process.exit(); }
if (letak.length !== 2) gagal(BANTUAN);

const [berkas, folder] = letak.map((p) => path.resolve(p));
const data = JSON.parse(fs.readFileSync(berkas, 'utf8').replace(/^\uFEFF/, ''));
const ids = bendera.tokoh ? bendera.tokoh.split(',') : Object.keys(data), eks = bendera.eks === 'semua' ? EKS : (bendera.eks ?? 'netral').split(',');
const lebar = +(bendera.lebar ?? 1080);
if (!(lebar >= 480 && lebar <= 2880)) gagal('--lebar harus 480 sampai 2880');
for (const e of eks) if (!EKS.includes(e)) gagal(`Ekspresi "${e}" tidak dikenal. Pilihan: ${EKS.join(', ')}`);
if (bendera.latar && !LATAR[bendera.latar]) gagal(`Latar "${bendera.latar}" tidak dikenal. Pilihan: ${Object.keys(LATAR).join(', ')}`);
const langkah = bendera.langkah ? +bendera.langkah : 0;
if (bendera.langkah && !(Number.isInteger(langkah) && langkah >= 4 && langkah <= 24)) gagal('--langkah harus 4 sampai 24');
if (bendera.kaki && !PILIHAN.kaki.includes(bendera.kaki)) gagal(`Kaki "${bendera.kaki}" tidak dikenal. Pilihan: ${PILIHAN.kaki.join(', ')}`);
if (langkah && bendera.kaki && !['jalan', 'lari'].includes(bendera.kaki)) gagal('--langkah hanya untuk --kaki jalan atau lari');
for (const [b, k] of [['arah', 'arah'], ['arah-badan', 'arahBadan'], ['hadap', 'hadap']]) if (bendera[b]) {
  if (!PILIHAN[k].includes(bendera[b])) gagal(`--${b} "${bendera[b]}" tidak dikenal. Pilihan: ${PILIHAN[k].join(', ')}`);
  for (const id of ids) if (data[id] && !data[id].kucing) { data[id] = { ...data[id], [k]: bendera[b] }; if (k !== 'hadap' && ![data[id].arah, data[id].arahBadan].some((a) => a && a !== 'depan')) delete data[id].hadap; }
}
if (bendera.penuh || bendera.kaki || langkah) for (const id of ids) if (data[id] && !data[id].kucing) {
  const o = data[id] = { ...data[id], tubuh: 'penuh' };
  if (langkah && !['jalan', 'lari'].includes(o.kaki)) o.kaki = 'jalan'; if (bendera.kaki) o.kaki = bendera.kaki;
}
const salah = ids.flatMap((id) => { const o = data[id]; if (!/^[\w-]+$/.test(id)) return [`${id}: nama hanya boleh huruf, angka, - dan _`]; if (!o) return [`${id}: tidak ada di ${path.basename(berkas)}`]; if (o.kucing) return [1, 2, 3].includes(o.kucing) ? [] : [`${id}: kucing harus 1, 2, atau 3`]; return periksa(o).map((s) => `${id}: ${s}`); });
if (salah.length) gagal(salah.join('\n'));

fs.mkdirSync(folder, { recursive: true });
/** Benih dari id: goresan tiap tokoh berbeda, tetapi sama di semua ekspresinya. */
const benih = (id) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) + 1;
const buat = (id, e, kecil, fase) => { atur({ eks: e, kecil, benih: benih(id) }); const lapisan = bendera.latar && !kecil ? { latar: latar(bendera.latar, data[id].tubuh === 'penuh') } : {}; return data[id].kucing ? kucing(data[id].kucing, lapisan) : tokoh(fase == null ? data[id] : { ...data[id], fase }, lapisan); };
const tinggi = (id) => Math.round(lebar * (data[id].tubuh === 'penuh' ? 940 : 520) / 720), bingkai = (id) => (langkah && !data[id].kucing ? Array.from({ length: langkah }, (_, i) => i) : [null]);
const jadi = [];
for (const id of ids) for (const e of eks) {
  for (const i of bingkai(id)) { const n = `${id}-${e}${i == null ? '' : `-langkah${String(i).padStart(2, '0')}`}`; fs.writeFileSync(path.join(folder, `${n}.svg`), buat(id, e, false, i == null ? null : i / langkah)); jadi.push([n, lebar, tinggi(id)]); }
  if (bendera.foto) { const n = `${id}-${e}-foto`; fs.writeFileSync(path.join(folder, `${n}.svg`), buat(id, e, true)); jadi.push([n, 512, 512]); }
}
if (bendera.lembar) {
  const adegan = jadi.filter(([n]) => !n.endsWith('-foto')), kolom = langkah ? Math.min(8, langkah) : eks.length > 1 ? eks.length : Math.min(adegan.length > 24 ? 10 : 6, adegan.length), tg = adegan.some(([, w, h]) => h > w) ? 418 : 231;
  fs.writeFileSync(path.join(folder, 'lembar.html'), `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#a9cbd6;font:14px sans-serif;width:${kolom * 320}px}figure{float:left;margin:0;width:320px;height:${tg + 20}px;text-align:center}img{display:block;width:320px;height:${tg}px;object-fit:contain;object-position:50% 100%}</style>${adegan.map(([n]) => `<figure><img src="${n}.svg"><figcaption>${n}</figcaption></figure>`).join('')}`);
  if (bendera.png) jadi.push(['lembar', kolom * 320, Math.ceil(adegan.length / kolom) * (tg + 20), true]);
}
console.log(`${jadi.length} gambar di ${folder}`);

if (bendera.png) {
  const env = process.env, calon = [env.BROWSER_PATH, ...[env['PROGRAMFILES'], env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((p) => [`${p}/Google/Chrome/Application/chrome.exe`, `${p}/Microsoft/Edge/Application/msedge.exe`]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', ...(env.PATH ?? '').split(path.delimiter).flatMap((p) => ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'].map((n) => path.join(p, n)))];
  const peramban = calon.find((p) => p && fs.existsSync(p)); if (!peramban) gagal('SVG sudah jadi, tetapi Chrome/Edge/Chromium tidak ditemukan. Isi BROWSER_PATH dengan letaknya untuk membuat PNG.');
  const kerja = fs.mkdtempSync(path.join(os.tmpdir(), 'zelva-')), antre = [...jadi]; let rusak = 0;
  const potret = async (no) => { for (let j; (j = antre.shift());) {
    const [n, w, h, lembar] = j, keluar = path.join(folder, `${n}.png`); let hal = path.join(folder, 'lembar.html'); fs.rmSync(keluar, { force: true });
    if (!lembar) { hal = path.join(kerja, `${n}.html`); fs.writeFileSync(hal, `<style>body{margin:0;overflow:hidden}img{display:block;width:${w}px;height:${h}px}</style><img src="${pathToFileURL(path.join(folder, `${n}.svg`))}">`); }
    await new Promise((ok) => execFile(peramban, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--force-device-scale-factor=1', '--default-background-color=00000000', `--user-data-dir=${path.join(kerja, `p${no}`)}`, `--window-size=${w},${h}`, '--virtual-time-budget=8000', `--screenshot=${keluar}`, pathToFileURL(hal).href], { timeout: 90000 }, () => ok()));
    if (!fs.existsSync(keluar)) { rusak++; console.error(`Gagal memotret ${n}`); }
  } };
  await Promise.all([1, 2, 3, 4].map(potret));
  try { fs.rmSync(kerja, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* peramban masih menutup diri */ }
  if (rusak) process.exit(1);
  console.log('PNG selesai');
}
