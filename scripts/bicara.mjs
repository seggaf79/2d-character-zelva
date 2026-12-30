#!/usr/bin/env node
// Tokoh yang berkedip, bernapas, dan bicara mengikuti rekaman suara, langsung menjadi video.
// Butuh Node 22 ke atas, ffmpeg, dan Chrome/Edge/Chromium. Tanpa paket npm, tanpa AI, tanpa internet.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
import { atur, adegan, aturTinggi, POLA_EKSPRESI } from './tinta.mjs'; import { tokoh, periksa, PILIHAN } from './rakit.mjs'; import { kucing } from './kucing.mjs'; import { latar, LATAR } from './latar.mjs'; import { GERAKAN, tolakGerak, sikapTangan, campurTangan, titikTangan, gerakOtomatis } from './gerak.mjs'; import { cariPeramban } from './peramban.mjs';

const EKS = Object.keys(POLA_EKSPRESI), RASIO = { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080] };
const BANTUAN = `Pakai: node bicara.mjs tokoh.json hasil.mp4 --suara rekaman.mp3 [pilihan]
  --suara berkas   rekaman suara (mp3, wav, m4a); lama video mengikuti suaranya
  --lama detik     lama video, untuk tokoh diam tanpa suara
  --tokoh id       tokoh yang bicara (bawaan: yang pertama)
  --eks daftar     satu ekspresi, atau urutan menurut detik: 0:senang,2.4:kaget,5:netral
  --gerak daftar   gerakan tangan menurut detik: 0.2:sapa,2:jelas,4:diam   atau: otomatis
                   ${GERAKAN.join('|')}
  --latar nama     ${Object.keys(LATAR).join('|')}
  --rasio r        ${Object.keys(RASIO).join('|')} (bawaan 16:9)
  --penuh          badan penuh
  --arah, --arah-badan, --hadap    seperti gambar.mjs
  --besar n        ukuran tokoh, 0.5 sampai 2 (bawaan 1)
  --fps n          12 sampai 60 (bawaan 24)
  --bingkai t,t    simpan PNG pada detik itu saja, untuk diperiksa, tanpa membuat video
Tanpa --latar: hasil.mov menjadi video tembus pandang (ProRes 4444), hasil.mp4 berlatar biru muda.`;
const gagal = (p) => { console.error(p); process.exit(1); };
const arg = process.argv.slice(2), b = {}, letak = [], TANPA = ['penuh'], KENAL = ['suara', 'lama', 'tokoh', 'eks', 'gerak', 'latar', 'rasio', 'penuh', 'arah', 'arah-badan', 'hadap', 'besar', 'fps', 'bingkai'];
for (let i = 0; i < arg.length; i++) { if (!arg[i].startsWith('--')) { letak.push(arg[i]); continue; } const k = arg[i].slice(2); if (!KENAL.includes(k)) gagal(`Pilihan --${k} tidak dikenal.\n\n${BANTUAN}`); b[k] = TANPA.includes(k) ? true : arg[++i] ?? gagal(`--${k} butuh nilai`); }
if (letak.length !== 2) gagal(BANTUAN);
if (typeof WebSocket === 'undefined') gagal('bicara.mjs butuh Node 22 ke atas.');
const [berkas, hasil] = letak.map((p) => path.resolve(p)), jenis = path.extname(hasil).toLowerCase(), tembus = jenis === '.mov' && !b.latar;
if (!['.mp4', '.mov'].includes(jenis)) gagal('Berkas hasil harus .mp4 atau .mov');
const data = JSON.parse(fs.readFileSync(berkas, 'utf8').replace(/^\uFEFF/, '')), id = b.tokoh ?? Object.keys(data)[0], fps = +(b.fps ?? 24), besar = +(b.besar ?? 1);
if (!data[id]) gagal(`Tokoh "${id}" tidak ada di ${path.basename(berkas)}`);
if (!(fps >= 12 && fps <= 60)) gagal('--fps harus 12 sampai 60'); if (!(besar >= .5 && besar <= 2)) gagal('--besar harus 0.5 sampai 2');
if (!RASIO[b.rasio ?? '16:9']) gagal(`Rasio "${b.rasio}" tidak dikenal. Pilihan: ${Object.keys(RASIO).join(', ')}`);
if (b.latar && !LATAR[b.latar]) gagal(`Latar "${b.latar}" tidak dikenal. Pilihan: ${Object.keys(LATAR).join(', ')}`);
const [W, H] = RASIO[b.rasio ?? '16:9'], o = { ...data[id] };
if (!o.kucing) { if (b.penuh) o.tubuh = 'penuh'; for (const [f, k] of [['arah', 'arah'], ['arah-badan', 'arahBadan'], ['hadap', 'hadap']]) if (b[f]) { if (!PILIHAN[k].includes(b[f])) gagal(`--${f} "${b[f]}" tidak dikenal. Pilihan: ${PILIHAN[k].join(', ')}`); o[k] = b[f]; } const s = periksa(o); if (s.length) gagal(s.join('\n')); }
const urut = (b.eks ?? 'netral').split(',').map((s) => { const [t, e] = s.includes(':') ? s.split(':') : [0, s]; if (!EKS.includes(e)) gagal(`Ekspresi "${e}" tidak dikenal. Pilihan: ${EKS.join(', ')}`); if (!(+t >= 0)) gagal(`Waktu "${t}" di --eks harus angka detik`); return [+t, e]; }).sort((p, q) => p[0] - q[0]);

// ---------- suara menjadi bentuk mulut
const SR = 16000, LANGKAH = 1 / 12;
/** Tiap 1/12 detik: null (diam) atau bentuk mulut. Keras-pelan menentukan bukaan; imbangan nada rendah dan tinggi menentukan bulat atau lebar. */
function bacaMulut(pcm) {
  const n = Math.ceil(pcm.length / (SR * LANGKAH)), N = 1024, pita = (x, f0, f1) => { let s = 0, k = 0; for (let f = f0; f <= f1; f += 62.5) { const w = 2 * Math.PI * f / SR; let a = 0, c = 0; const q = 2 * Math.cos(w); for (const v of x) { const t = v + q * a - c; c = a; a = t; } s += a * a + c * c - q * a * c; k++; } return s / k + 1e-9; };
  const ukur = Array.from({ length: n }, (_, i) => { const m = Math.round((i + .5) * LANGKAH * SR), a = m - N / 2, x = Array.from({ length: N }, (_, j) => (pcm[a + j] ?? 0) / 32768 * (.5 - .5 * Math.cos(2 * Math.PI * j / N))), r = Math.sqrt(x.reduce((s, v) => s + v * v, 0) / N); return { r, terang: Math.log(pita(x, 1800, 2900) / pita(x, 600, 1300)), buka: Math.log(pita(x, 600, 1000) / pita(x, 220, 450)) }; });
  const susun = (k, d) => [...d].map((u) => u[k]).sort((p, q) => p - q), di = (v, p) => v[Math.min(v.length - 1, Math.floor(v.length * p))] ?? 0, puncak = di(susun('r', ukur), .95) || 1, bunyi = ukur.filter((u) => u.r > puncak * .16), te = susun('terang', bunyi), bu = susun('buka', bunyi);
  const m = ukur.map(({ r, terang, buka }) => { const k = r / puncak; if (k < .05) return null; if (k < .16) return 'tutup'; if (terang > di(te, .68)) return k > .4 ? 'E' : 'kecil'; if (buka > di(bu, .5)) return k > .3 ? 'A' : 'kecil'; return terang < di(te, .4) ? (k > .5 ? 'O' : 'U') : k > .45 ? 'E' : 'kecil'; });
  // jeda pendek di tengah kalimat: mulut menutup, belum kembali ke wajah diam
  for (let i = 0; i < n; i++) if (!m[i]) { let j = i; while (j < n && !m[j]) j++; if (j - i <= 3 && i && j < n) m.fill('tutup', i, j); i = j; }
  // bentuk yang tertahan lebih dari dua langkah diselingi bukaan kecil di titik paling pelan
  for (let i = 0; i < n;) { let j = i; while (j < n && m[j] === m[i]) j++; if (['A', 'E', 'O'].includes(m[i])) for (let k = i + 2; k < j; k += 3) { const q = k + 1 < j && ukur[k + 1].r < ukur[k].r ? k + 1 : k; m[q] = m[i] === 'A' ? 'E' : m[i] === 'O' ? 'U' : 'kecil'; } i = j; }
  return { mulut: m, keras: ukur.map((u) => Math.min(1, u.r / puncak)) };
}
let pcm = new Int16Array(0), ujung = 0;
if (b.suara) { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.resolve(b.suara), '-ac', '1', '-ar', `${SR}`, '-f', 's16le', '-'], { maxBuffer: 1 << 30 }); if (r.error) gagal('ffmpeg tidak ditemukan.'); if (r.status) gagal(`Suara tidak terbaca: ${r.stderr}`); pcm = new Int16Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + (r.stdout.length & ~1))); ujung = pcm.length / SR; }
const lama = +(b.lama ?? ujung); if (!(lama > 0)) gagal('Beri --suara atau --lama.');
const { mulut, keras } = bacaMulut(pcm), JML = Math.round(lama * fps);

// ---------- gerakan tangan
const eksDi = (t) => (urut.filter(([w]) => w <= t).at(-1) ?? urut[0])[1];
let gerak = null;
if (b.gerak === 'otomatis') {
  const alasan = tolakGerak(o, 'dada'), kalimat = []; if (alasan) console.log(`Tangan tidak digerakkan: ${alasan}`);
  mulut.forEach((m, i) => { if (!m) return; const a = i * LANGKAH, k = kalimat.at(-1); if (k && a - k[1] < .24) k[1] = a + LANGKAH; else kalimat.push([a, a + LANGKAH]); });
  if (!alasan) { gerak = gerakOtomatis(o, kalimat, eksDi, H > W); console.log(`--gerak ${gerak.map(([t, n]) => `${+t.toFixed(2)}:${n}`).join(',')}`); }
} else if (b.gerak) {
  gerak = b.gerak.split(',').map((s) => { const [t, n] = s.includes(':') ? s.split(':') : [0, s], salah = tolakGerak(o, n); if (salah) gagal(salah); if (!(+t >= 0)) gagal(`Waktu "${t}" di --gerak harus angka detik`); return [+t, n]; }).sort((p, q) => p[0] - q[0]);
  if (gerak[0][0] > 0) gerak.unshift([0, 'diam']);
}
// Pegas: mulai pelan, cepat di tengah, lewat sedikit, lalu diam.
const pegas = (t) => { if (t <= 0) return 0; if (t > .95) return 1; const z = .72, w = 12, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
const langkah = gerak?.map(([t, n]) => ({ t, ke: sikapTangan(o, n) })) ?? [];
langkah.forEach((l, i) => { l.dari = i ? campurTangan(langkah[i - 1].dari, langkah[i - 1].ke, pegas(l.t - langkah[i - 1].t)) : l.ke; });
/** Sikap tangan pada detik t. Lambaian berayun sendiri; sikap lain mengetuk pelan mengikuti keras suara. */
const tanganDi = (t, ketuk) => { const l = langkah.filter((x) => x.t <= t).at(-1), d = t - l.t, u = pegas(d), g = l.ke.ayun ? Math.sin(d * 13) * l.ke.ayun : Math.round(ketuk * 5) * 1.2;
  const r = campurTangan(l.dari, l.ke, u, g * Math.PI / 180), h = (v) => Math.round(v * 200) / 200; for (const s of [r.kiri, r.kanan]) for (const k of ['a', 'b', 'c']) s[k] = h(s[k]); return r; };

// ---------- rencana tiap bingkai
let bibit = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) + 1; const benih = bibit, acak = () => (bibit = bibit * 16807 % 2147483647) / 2147483647;
const kedip = []; for (let t = 1.1 + acak(); t < lama; t += 1.9 + acak() * 2.6) kedip.push(t); for (const [t] of urut.slice(1)) { for (let i = kedip.length; i--;) if (Math.abs(kedip[i] - t) < .5) kedip.splice(i, 1); kedip.push(t - .07); }   // berkedip saat ekspresi berganti, supaya pergantiannya halus
const rencana = Array.from({ length: JML }, (_, i) => {
  const t = i / fps, k = Math.floor((t + .04) / LANGKAH), eks = eksDi(t), ganti = urut.slice(1).filter(([w]) => w <= t).at(-1)?.[0], d = kedip.map((w) => t - w).find((x) => x >= 0 && x < .19);
  const rata = [-3, -2, -1, 0, 1].reduce((s, j) => s + (keras[k + j] ?? 0), 0) / 5, sentak = ganti == null ? 0 : Math.exp(-(t - ganti) * 7) * Math.sin((t - ganti) * 20);
  return { eks, bicara: mulut[k] ?? (b.suara && eks === 'senang' ? 'tutup' : null), kedip: d == null ? 0 : d < .045 || d > .14 ? .5 : 1, getar: Math.floor(t * 8) % 3, napas: Math.sin(t * 2 * Math.PI / 3.4), angguk: rata, miring: Math.sin(t * 1.3) * .6 + Math.sin(t * .71 + 1) * .4, sentak, dekat: t / lama, gerak: gerak && tanganDi(t, rata) };
});
const kunci = (r) => `${r.eks}|${r.bicara ?? ''}|${r.kedip}|${r.getar}|${r.gerak ? JSON.stringify(r.gerak) : ''}`, TK = o.tubuh === 'penuh' ? 940 : 520;
const lukis = (r) => { atur({ eks: r.eks, benih, bicara: r.bicara, kedip: r.kedip, getar: r.getar }); return (o.kucing ? kucing(o.kucing) : tokoh(o, { gerak: r.gerak })).replace('<svg ', `<svg width="${Math.round(720 * SK)}" height="${Math.round(TK * SK)}" `); };
// Tinggi tokoh mengikuti bingkai; di bingkai tegak setengah badan dibatasi lebarnya. Kaki badan penuh berada di atas tepi bawah.
const jangkau = Math.max(215, ...langkah.flatMap(({ ke }) => [ke.kiri, ke.kanan].map((s) => titikTangan(s)).map(({ p, arah }) => (p[0] + 28 + Math.max(0, arah[0]) * 55) * 1.06)));   // setengah lebar yang dibutuhkan tangan
const SK = (TK === 940 ? Math.min(H / 940, W / Math.max(520, jangkau * 2)) : Math.min(H / 520, W / (jangkau * 2))) * besar;
const gbLatar = () => { if (!b.latar) return null; const tinggi = TK === 940 || H > W; atur({ benih }); aturTinggi(tinggi ? 940 : 520); const s = adegan({ latar: latar(b.latar, tinggi), tokoh: '' }), n = Math.max(W / 720, H / (tinggi ? 940 : 520)) * 1.06; return s.replace('<svg ', `<svg width="${Math.round(720 * n)}" height="${Math.round((tinggi ? 940 : 520) * n)}" `); };

// ---------- halaman perekam: tokoh dilenturkan lewat WebGL, lalu ditaruh di atas latar
const halaman = `<!doctype html><canvas id="k" width="${W}" height="${H}"></canvas><script>
const W=${W},H=${H},TK=${TK},SK=${SK},PENUH=${TK === 940},WARNA=${JSON.stringify(tembus ? null : '#a9cbd6')};
const k=document.getElementById('k').getContext('2d'),cw=Math.round(720*SK),ch=Math.round(TK*SK),gc=document.createElement('canvas');gc.width=cw;gc.height=ch;
const g=gc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});if(!g)throw new Error('WebGL tidak tersedia');
const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},p=g.createProgram();
g.attachShader(p,sh(g.VERTEX_SHADER,\`attribute vec2 a;varying vec2 v;uniform float napas,angguk,miring,sentak,TK,LEHER;
void main(){v=a;float y=a.y*TK,x=a.x*720.;float atas=smoothstep(TK,LEHER+30.,y),kp=smoothstep(LEHER+25.,LEHER-110.,y);
y-=atas*(napas*1.6+1.6)+kp*(angguk*5.+sentak*7.);x+=atas*miring*1.6+(LEHER-y)*step(y,LEHER+20.)*0.+kp*miring*3.;x+=(x-361.)*atas*(1.-kp)*napas*.004;
gl_Position=vec4(x/360.-1.,1.-2.*y/TK,0.,1.);}\`));
g.attachShader(p,sh(g.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,v);}'));g.linkProgram(p);g.useProgram(p);
const NY=80,q=[];for(let i=0;i<NY;i++){const a=i/NY,b=(i+1)/NY;q.push(0,a,1,a,0,b,1,a,1,b,0,b)}
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(q),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);
g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const u=n=>g.getUniformLocation(p,n);g.uniform1f(u('TK'),TK);g.uniform1f(u('LEHER'),PENUH?${(300 + (o.badan === 'anak' ? 16 : 0))}.:300.);
const muat=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('gambar gagal dimuat'));i.src=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}))});
const T={};let LT=null;
async function latar(s){const i=await muat(s);LT=document.createElement('canvas');LT.width=i.width;LT.height=i.height;LT.getContext('2d').drawImage(i,0,0);return 1}
async function simpan(n,s){const i=await muat(s),t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);T[n]=t;return 1}
function buang(n){g.deleteTexture(T[n]);delete T[n];return 1}
function bingkai(n,r,png){g.viewport(0,0,cw,ch);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.bindTexture(g.TEXTURE_2D,T[n]);for(const c of['napas','angguk','miring','sentak'])g.uniform1f(u(c),r[c]);g.drawArrays(g.TRIANGLES,0,NY*6);
k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,W,H);const e=r.dekat*r.dekat*(3-2*r.dekat);
if(LT){const z=1+e*.02;k.save();k.translate(W/2,H/2);k.scale(z,z);k.drawImage(LT,-LT.width/2,H/2-LT.height+(LT.height-H)*${H > W || TK === 940 ? '.2' : '.35'});k.restore()}else if(WARNA){k.fillStyle=WARNA;k.fillRect(0,0,W,H)}
const z=LT||WARNA?1+e*.05:1;k.save();k.translate(W/2,H);k.scale(z,z);k.drawImage(gc,-cw*361/720,-ch);k.restore();return k.canvas.toDataURL(png?'image/png':'image/jpeg',.96).split(',')[1]}
</script>`;

// ---------- jalankan
const peramban = cariPeramban(); if (!peramban) gagal('Chrome/Edge/Chromium tidak ditemukan. Isi BROWSER_PATH dengan letaknya.');
const kerja = fs.mkdtempSync(path.join(os.tmpdir(), 'zelva-')), hal = path.join(kerja, 'h.html'); fs.writeFileSync(hal, halaman);
const pr = spawn(peramban, ['--headless=new', '--no-first-run', '--remote-debugging-port=0', '--enable-unsafe-swiftshader', `--user-data-dir=${path.join(kerja, 'p')}`, pathToFileURL(hal).href], { stdio: ['ignore', 'ignore', 'pipe'] });
const beres = () => { pr.kill(); }; process.on('exit', beres);
const port = await new Promise((ok, no) => { let s = ''; pr.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/[^:]+:(\d+)\//); if (m) ok(m[1]); }); pr.on('exit', () => no(new Error('Peramban berhenti sendiri'))); setTimeout(() => no(new Error('Peramban tidak menjawab')), 30000).unref(); }).catch((e) => gagal(e.message));
let tab; for (let i = 0; i < 50 && !tab; i++) { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page' && t.url.startsWith('file:')); if (!tab) await new Promise((r) => setTimeout(r, 100)); }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
let no = 0; const tunggu = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data), t = tunggu.get(d.id); if (t) { tunggu.delete(d.id); d.error || d.result?.exceptionDetails ? t[1](new Error(d.error?.message ?? d.result.exceptionDetails.exception?.description ?? 'galat halaman')) : t[0](d.result?.result?.value); } };
const js = (expression) => new Promise((ok, tolak) => { tunggu.set(++no, [ok, tolak]); ws.send(JSON.stringify({ id: no, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
for (let i = 0; i < 50 && !(await js('typeof bingkai === "function"')); i++) await new Promise((r) => setTimeout(r, 100));
try {
  const lt = gbLatar(); if (lt) await js(`latar(${JSON.stringify(lt)})`);
  let dibuat = 0; const ada = new Set(), ambil = async (i, png) => { const r = rencana[i], n = kunci(r); if (ada.has(n)) { ada.delete(n); ada.add(n); } else { ada.add(n); dibuat++; if (ada.size > 48) { const tua = ada.values().next().value; ada.delete(tua); await js(`buang(${JSON.stringify(tua)})`); } await js(`simpan(${JSON.stringify(n)},${JSON.stringify(lukis(r))})`); } return Buffer.from(await js(`bingkai(${JSON.stringify(n)},${JSON.stringify(r)},${png})`), 'base64'); };
  fs.mkdirSync(path.dirname(hasil), { recursive: true });
  if (b.bingkai) for (const t of b.bingkai.split(',')) { const f = hasil.replace(/\.\w+$/, `-${t}.png`); fs.writeFileSync(f, await ambil(Math.min(JML - 1, Math.max(0, Math.round(+t * fps))), true)); console.log(f); }
  else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', `${fps}`, '-c:v', tembus ? 'png' : 'mjpeg', '-i', '-', ...(b.suara ? ['-i', path.resolve(b.suara), '-af', 'apad'] : []), '-t', `${JML / fps}`, ...(tembus ? ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le'] : ['-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium']), ...(b.suara ? ['-c:a', tembus ? 'pcm_s16le' : 'aac', '-ar', '48000', '-b:a', '192k'] : []), '-movflags', '+faststart', hasil], { stdio: ['pipe', 'inherit', 'inherit'] });
    const tamat = new Promise((ok) => ff.on('close', ok)); let mati = false, lega = () => {}; ff.on('close', () => { mati = true; lega(); }); ff.stdin.on('drain', () => lega()); ff.on('error', () => gagal('ffmpeg tidak ditemukan.')); ff.stdin.on('error', () => {});
    for (let i = 0; i < JML && !mati; i++) { if (!ff.stdin.write(await ambil(i, tembus)) && !mati) await new Promise((ok) => { lega = ok; }); if (i && i % (fps * 5) === 0) console.log(`${i}/${JML} bingkai`); }
    ff.stdin.end(); if (await tamat) throw new Error('ffmpeg gagal menulis video');
    console.log(`${hasil}\n${JML} bingkai, ${(JML / fps).toFixed(2)} detik, ${W}x${H}, ${dibuat} gambar tokoh`);
  }
  if (process.env.ZELVA_RENCANA) fs.writeFileSync(process.env.ZELVA_RENCANA, JSON.stringify({ mulut, keras, rencana }));
} catch (e) { console.error(e.message); process.exitCode = 1; }
ws.close(); await new Promise((ok) => { pr.once('exit', ok); pr.kill(); setTimeout(ok, 3000); });
try { fs.rmSync(kerja, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* peramban masih menutup diri */ }
process.exit();
