#!/usr/bin/env node
// Menggambar tokoh dari berkas JSON. Jalankan tanpa argumen untuk melihat bantuan.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFile } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { atur, POLA_EKSPRESI } from './tinta.mjs'; import { tokoh, periksa, PILIHAN, BARANG_POSE } from './rakit.mjs'; import { kucing } from './kucing.mjs'; import { latar, LATAR } from './latar.mjs';

const EKS = Object.keys(POLA_EKSPRESI);
const BANTUAN = `Pakai: node gambar.mjs tokoh.json folder [pilihan]
  --tokoh a,b     hanya tokoh ini (bawaan: semua)
  --eks a,b       ${EKS.join('|')}|semua (bawaan: netral)
  --latar nama    ${Object.keys(LATAR).join('|')} (bawaan: tembus pandang)
  --foto          juga buat foto profil persegi, garisnya lebih tebal
  --png           juga simpan PNG (butuh Chrome, Edge, atau Chromium)
  --lebar n       lebar PNG adegan, 480 sampai 2880 (bawaan 1080); foto selalu 512
  --lembar        satu lembar periksa berisi semua gambar: lembar.html, dan lembar.png bila --png
  --pilihan       tampilkan semua nilai yang bisa dipakai di JSON
Isi JSON: { "id": { ...data tokoh }, "si-oren": { "kucing": 1 } }`;
const arg = process.argv.slice(2), bendera = {}, letak = [];
for (let i = 0; i < arg.length; i++) if (!arg[i].startsWith('--')) letak.push(arg[i]); else { const k = arg[i].slice(2); if (!['tokoh', 'eks', 'latar', 'lebar', 'foto', 'png', 'lembar', 'pilihan'].includes(k)) gagal(`Pilihan --${k} tidak dikenal.\n\n${BANTUAN}`); bendera[k] = ['tokoh', 'eks', 'latar', 'lebar'].includes(k) ? arg[++i] ?? gagal(`--${k} butuh nilai`) : true; }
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
const salah = ids.flatMap((id) => { const o = data[id]; if (!/^[\w-]+$/.test(id)) return [`${id}: nama hanya boleh huruf, angka, - dan _`]; if (!o) return [`${id}: tidak ada di ${path.basename(berkas)}`]; if (o.kucing) return [1, 2, 3].includes(o.kucing) ? [] : [`${id}: kucing harus 1, 2, atau 3`]; return periksa(o).map((s) => `${id}: ${s}`); });
if (salah.length) gagal(salah.join('\n'));

fs.mkdirSync(folder, { recursive: true });
/** Benih dari id: goresan tiap tokoh berbeda, tetapi sama di semua ekspresinya. */
const benih = (id) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) + 1;
const buat = (id, e, kecil) => { atur({ eks: e, kecil, benih: benih(id) }); const lapisan = bendera.latar && !kecil ? { latar: latar(bendera.latar) } : {}; return data[id].kucing ? kucing(data[id].kucing, lapisan) : tokoh(data[id], lapisan); };
const jadi = [];
for (const id of ids) for (const e of eks) for (const kecil of bendera.foto ? [false, true] : [false]) {
  const n = `${id}-${e}${kecil ? '-foto' : ''}`; fs.writeFileSync(path.join(folder, `${n}.svg`), buat(id, e, kecil)); jadi.push([n, ...(kecil ? [512, 512] : [lebar, Math.round(lebar * 13 / 18)])]);
}
if (bendera.lembar) {
  const adegan = jadi.filter(([n]) => !n.endsWith('-foto')), kolom = eks.length > 1 ? eks.length : Math.min(adegan.length > 24 ? 10 : 6, adegan.length);
  fs.writeFileSync(path.join(folder, 'lembar.html'), `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#a9cbd6;font:14px sans-serif;width:${kolom * 320}px}figure{float:left;margin:0;width:320px;height:251px;text-align:center}img{display:block;width:320px;height:231px}</style>${adegan.map(([n]) => `<figure><img src="${n}.svg"><figcaption>${n}</figcaption></figure>`).join('')}`);
  if (bendera.png) jadi.push(['lembar', kolom * 320, Math.ceil(adegan.length / kolom) * 251, true]);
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
