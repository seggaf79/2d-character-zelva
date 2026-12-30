---
name: 2d-character-zelva
description: Draws original 2D characters in the "komik tinta" (ink comic) style as SVG and transparent PNG - wobbly dark ink lines, short brush ticks, one hard left shadow, warm rim light, big expressive heads, half-body or full-body (standing, walking, running, jumping, sitting), holding a prop or gesturing, with the head alone or the whole body facing front, three-quarter (45 degrees) or side profile. Built from JSON (face, hair, clothes, prop) with 13 matching expressions (happy, furious, sad, shocked and more), trousers/skirts/sarongs and footwear, walk and run cycles, talking and blinking MP4 clips lip-synced to a voice recording, profile photos, a cat, and painted backgrounds. Use when someone wants characters, avatars, NPC portraits, a cast sheet, expression sprites or a scene for a game, story, app or comic in this style, or says "gambar tokoh", "full body", "wajah samping", "wajah serong", "profil", "karakter 2D", "gaya zelva", "gaya komik tinta", "sprite ekspresi", "foto profil tokoh", "tokoh bicara".
---

# 2d-character-zelva

Tokoh setengah badan atau badan penuh bergaya komik tinta, dirakit dari data JSON. Semuanya SVG yang dihitung kode: tidak memakai AI gambar, tidak perlu internet, dan hasilnya selalu sama untuk data yang sama.

Butuh Node 18 ke atas (22 untuk video). PNG butuh Chrome, Edge, atau Chromium yang sudah terpasang.

## Cara kerja

1. **Catat tokohnya.** Untuk tiap orang tentukan umur, pekerjaan, sifat, dan satu barang yang menceritakan dia. Barang lebih banyak bercerita daripada baju.
2. **Tulis `tokoh.json`.** Contoh lengkap ada di `contoh/tokoh.json`. Daftar kunci ada di `referensi/data.md`, dan gambar setiap pilihan di `referensi/pilihan.jpg`.
3. **Gambar lembar periksa.** Jalankan dari folder skill ini, atau pakai jalur lengkap skripnya:
   ```bash
   node scripts/gambar.mjs tokoh.json hasil --lembar --png
   ```
4. **Lihat `hasil/lembar.png`** dan periksa menurut daftar di bawah. Perbaiki data, lalu ulangi.
5. **Buat hasil akhir**, misalnya semua ekspresi (13) beserta foto profil:
   ```bash
   node scripts/gambar.mjs tokoh.json hasil --eks semua --foto --png
   ```

Pilihan lain: `--tokoh a,b`, `--eks senang,kesal`, `--latar kantor`, `--lebar 1440`. `--pilihan` mencetak semua nilai yang sah. Salah ketik di JSON ditolak dengan pesan yang menyebut pilihan yang benar.

Berkas hasilnya `{id}-{ekspresi}.svg` (kanvas 720x520, atau 720x940 untuk badan penuh) dan `{id}-{ekspresi}-foto.svg` (persegi, garis lebih tebal supaya terbaca di 40 px).

## Ekspresi

`netral` `senang` `tertawa` `malu` `licik` `kesal` `marah` `cemas` `kaget` `sedih` `menangis` `mengantuk` `bingung`. Berlaku untuk semua arah wajah dan untuk kucing.

- **Pilih seperlunya.** Untuk dialog biasa cukup `netral,senang,kesal,sedih,kaget`; `--eks semua` membuat 13 gambar per tokoh.
- **Bertingkat:** `senang` lalu `tertawa`, `kesal` lalu `marah`, `cemas` lalu `kaget`, `sedih` lalu `menangis`. Simpan yang kuat untuk puncak cerita.
- `marah` `cemas` `kaget` `mengantuk` `bingung` memakai tanda komik di samping kepala, dan tanda itu keluar dari kotak muka.

## Video: tokoh bicara

`scripts/bicara.mjs` membuat MP4 dari satu tokoh dan satu rekaman suara. Tokoh berkedip, bernapas, mengangguk mengikuti suara, garis tintanya bergetar halus, dan mulutnya bergerak. Butuh ffmpeg dan Node 22.

```bash
node scripts/bicara.mjs tokoh.json hasil.mp4 --tokoh barista --suara rekaman.mp3 --latar rumah --eks 0:senang,4.3:kaget,5:sedih
node scripts/bicara.mjs tokoh.json hasil.mp4 --suara rekaman.mp3 --rasio 9:16 --bingkai 1,4.5   # periksa dua bingkai dulu
node scripts/bicara.mjs tokoh.json hasil.mov --suara rekaman.mp3     # tanpa latar: tembus pandang, untuk ditumpuk di editor
```

- **Waktu ekspresi** diambil dari jeda suara: `ffmpeg -i rekaman.mp3 -af silencedetect=-35dB:d=0.2 -f null -`. Ganti ekspresi sedikit sebelum kalimatnya mulai. Pergantian selalu ditutupi kedipan.
- **Gerakan tangan:** `--gerak otomatis` memilih sikap tiap potongan kalimat menurut ekspresinya dan mencetak daftarnya, siap disalin dan diubah. Atau tulis sendiri: `--gerak 0.1:sapa,1.3:diam,4.35:wajah,8.55:sodor`.
  - Satu tangan: `sapa` `jelas` `tunjuk` `jempol` `dada` `pikir` (tambah `-kiri` untuk tangan kiri gambar). Dua tangan: `bahu` `wajah` `tolak` `sorak` `pinggang`. Turun: `diam`. Khusus tokoh yang memegang barang: `sodor` `minum`; gerakan lainnya memakai tangan yang bebas.
  - Mulai gerakan 0,1 sampai 0,2 detik sebelum katanya. Beri jarak sekitar 0,6 detik antargerakan, dan selingi `diam` supaya tidak ramai.
  - Tidak bisa untuk kucing, `arahBadan` samping, pose `peluk` dan `genggam`, atau tokoh dengan `perut`. Ganti posenya ke `turun` di salinan JSON.
  - Di bingkai tegak, gerakan lebar (`bahu`, `jelas`, `sodor`) membuat tokoh dikecilkan supaya tangannya muat.
  - Render lebih lama: klip 10 detik sekitar satu setengah menit.
- **Mulut mengikuti bunyi, bukan teks:** keras-pelan menentukan bukaan, nada menentukan bulat atau lebar. Suara harus bersih; musik dan bunyi latar ikut menggerakkan mulut, jadi campurkan sesudahnya.
- **Tokoh diam** yang hanya berkedip dan bernapas: `--lama 5` tanpa `--suara`. Satu klip berisi satu tokoh; untuk percakapan, buat klip tiap tokoh lalu sambung.
- **Kumis tebal** menutupi sebagian besar gerak mulut; pilih tokoh lain untuk yang banyak bicara.
- Skill ini tidak membuat suara. Minta rekaman pengguna, atau tanyakan dulu sebelum mengirim naskahnya ke layanan suara.

## Badan penuh

Bawaannya setengah badan. Untuk kepala sampai alas kaki, tulis `"tubuh": "penuh"` di data tokoh, atau pakai bendera supaya data lama langsung jadi badan penuh:

```bash
node scripts/gambar.mjs tokoh.json hasil --penuh --lembar --png          # semua tokoh berdiri
node scripts/gambar.mjs tokoh.json hasil --kaki duduk --png              # ganti sikap kaki semua tokoh
node scripts/gambar.mjs tokoh.json hasil --tokoh kurir --langkah 12 --png # siklus jalan 12 bingkai
```

- **Pilih setengah atau penuh menurut kebutuhan.** Setengah badan untuk dialog, wajah, dan barang; badan penuh untuk tokoh yang berjalan, berdiri di suatu tempat, atau tampil bersama. Di video tegak, badan penuh membuat wajah kecil, jadi selingi keduanya.
- **Yang tidak ditulis diisi otomatis** menurut baju: jas mendapat celana sewarna dan pantofel, kebaya mendapat jarik dan selop, daster menjadi terusan, tokoh berjilbab mendapat rok, anak mendapat celana pendek. Tulis `bawahan` dan `alas` kalau ingin lain; bawaannya sepatu merah untuk banyak baju, jadi bedakan `warnaAlas` antartokoh.
- **`kaki`** mengatur sikap (`berdiri` `santai` `jalan` `lari` `lompat` `duduk`), **`pose`** tetap mengatur tangan. Keduanya bebas dipadukan, misalnya `jalan` sambil `peluk` tas. Contoh: `contoh/sebadan.json` dan `contoh/sebadan.png`.
- **Lantai di y=900**, sama untuk semua tokoh, jadi tokoh yang digambar terpisah bisa dijajarkan tanpa diatur ulang. Bayangan lantai muncul kalau memakai `--latar`; tanpa latar, nyalakan dengan `"bayangan": 1`.
- **Untuk `jalan` dan `lari` pakai `"arahBadan": "samping"`** (atau `serong`), supaya badan, wajah, dan ayunan tangannya searah langkah. Tambahkan `"hadap": "kiri"` untuk berjalan ke kiri. Tampak belakang belum ada.
- Foto profil (`--foto`) selalu sama dengan versi setengah badan.

## Arah wajah dan badan

`"arah"` memutar kepala saja, `"arahBadan"` memutar seluruh tokoh: kepala, badan, lengan, barang, kaki, rok, dan bangku. Bawaannya `depan`. Rambut, topi, jilbab, kacamata, kumis, dan ekspresi ikut menyesuaikan.

```bash
node scripts/gambar.mjs tokoh.json hasil --arah serong --lembar --png    # semua tokoh, sekitar 45 derajat
node scripts/gambar.mjs tokoh.json hasil --arah samping --hadap kiri --png
node scripts/gambar.mjs tokoh.json hasil --arah-badan samping --lembar --png  # seluruh badan ikut menoleh
```

- **`serong`** paling luwes: kedua mata terlihat, ekspresi tetap jelas. Pakai untuk percakapan dan tokoh yang menoleh ke barang atau data. **`samping`** untuk berjalan, berhadapan, dan melihat jauh.
- **Hadapnya ke kanan.** `"hadap": "kiri"` membalik apa yang menoleh: hanya kepala bila yang dipakai `arah`, seluruh tokoh bila `arahBadan`. Cahaya tetap datang dari kanan.
- **Dua tokoh berbicara:** yang kiri `arahBadan` serong, yang kanan sama dengan `hadap` kiri.
- **Keduanya bisa dipadukan:** `"arahBadan": "samping", "arah": "serong"` untuk tokoh menyamping yang melirik penonton. Kalau `arah` tidak ditulis, wajah ikut badan.
- **Badan `samping` mengubah pose:** `tunjuk` menunjuk ke depan, `peluk` membawa barang di depan perut, `sapa` memakai tangan jauh. Lencana, saku, dan sebagian isi kartu nama tidak terlihat. Kucing tidak punya arah.
- Untuk animasi menoleh dengan `arah`, buat tiga gambar `depan`, `serong`, `samping` dari data yang sama lalu ganti cepat; badannya sama persis.

## Ciri gaya

Pegang ini juga saat menggambar bagian baru dengan tangan.

- **Garis tinta** `#1b1420`, bukan hitam murni. Bentuk besar 2,2-2,5; bagian kecil 1,6-2. Seluruh gambar digoyang filter `goyang` supaya terasa buatan tangan.
- **Garis dalam runcing di kedua ujung** (`gores`): alis, lipatan, kerutan, kelopak. Jangan memakai garis sama tebal untuk itu.
- **Goresan pendek** (`tik`) tersebar di kain, kulit tua, dan bulu. Hilang di foto profil.
- **Satu bayangan keras** di sisi kiri, warna ungu tua 42%, dan **satu cahaya tepi** kuning hangat di sisi kanan. Tidak ada gradasi di tokoh.
- **Kepala besar**, kira-kira setengah tinggi gambar setengah badan, dan sepertiga tinggi tokoh badan penuh. Mata melirik ke samping, pipi merah, hidung khas. Mata, alis, dan mulut yang membawa ekspresi; badan diam.
- **Warna baju jenuh tapi kusam**, satu warna utama per orang. Kulit cokelat hangat: `#e8ae7c` `#dd9d66` `#d08c54` `#c07642` `#a96338` `#94542f`.
- **Latar tanpa garis tepi**, dipulas seperti cat dan sedikit kabur, supaya tokohnya menonjol.
- **Tekstur kertas** halus di atas tokoh.

## Membuat sekelompok tokoh

- Bedakan **siluet** dulu: rambut atau penutup kepala, lebar badan, bentuk muka, lalu barang. Dua tokoh yang bersebelahan jangan sama di lebih dari satu hal itu.
- Ganti-ganti `muka`, `hidung`, dan `mata`. Itu yang membuat orang tidak tampak bersaudara. Keluarga justru boleh berbagi `hidung` dan `kulit`.
- Usia: `umur` 1 memberi kerutan ringan, 2 memberi kerutan penuh. Rambut uban `#9296ac`.
- Jangan meniru orang sungguhan atau tokoh milik orang lain. Skill ini untuk tokoh asli.

## Menambah bagian baru

Semua bentuk ada di `scripts/rakit.mjs`, dikelompokkan dalam `DEPAN`, `BELAKANG`, `TOPI`, `BARANG` (dipegang tinggi), `PELUK` (dua tangan), dan `PERUT` (tangan bawah). Tambahkan satu fungsi yang mengembalikan string SVG; pilihannya langsung dikenali pemeriksa data.

- Ekspresi baru: isi alis di `POLA_EKSPRESI`, kelopak di `DAFTAR_SIPIT`, dan bola mata di `DAFTAR_MATA` (`scripts/tinta.mjs`), lalu mulutnya di `mulut()` (depan dan serong), `mulutSamping()` di `arah.mjs`, dan `kucing.mjs`. Tanda di samping kepala ada di `tanda()`. Jangan memanggil `ra()` atau `acak()` menurut ekspresi, supaya goresan badan tetap sama.
- Bentuk mulut bicara ada di `mulutBicara()` (`rakit.mjs`), `mulutSamping()` (`arah.mjs`), dan `kucing.mjs`; dipilih lewat `atur({ bicara, kedip, getar })`.
- Gerakan tangan ada di `scripts/gerak.mjs`: tambah satu baris di `SIKAP_TANGAN` (siku, pergelangan, arah jari, bentuk tangan), lalu daftarkan di `COCOK` bila boleh dipilih otomatis.
- Lengan digambar `lenganMenyatu()`: garisnya hilang di dalam bahu dan menipis di ketiak. Pakai `lengan()` dari `alatLengan(o)` untuk pose baru; jangan menempel `limb` bergaris penuh di atas badan, hasilnya seperti sendi boneka.
- Koordinat penting: tengah badan x=361, mata x=331 dan 391 di y=192, mulut y=255, dagu y sekitar 286-300, bahu y sekitar 300-366. Barang yang diangkat berada di sekitar x=545, y=310; barang yang dipeluk di x 276-446, mulai y=404.
- `benda(d, warna, opsi)` membuat bentuk lengkap dengan bayangan, cahaya tepi, dan garis. `hal(titik)` membuat bentuk mulus, `limb(titik, lebar)` tungkai, `gores(titik, tebal)` goresan kuas, `garis(d, tebal)` garis biasa.
- Badan bawah ada di `scripts/bawah.mjs`: `bawah()` untuk bawahan dan sikap kaki, `kakiAlas()` untuk alas kaki, `tanganLepas()` untuk telapak tanpa barang. Pose tangan bebas ditambahkan di `GERAK` dalam `rakit.mjs`: siku, pergelangan, arah jari, bentuk tangan. Ujung baju y=578, pinggul 586, lantai 900. Warna dan motif kain ada di `scripts/kain.mjs`.
- Badan menoleh ada di `scripts/badanarah.mjs`. Serong memakai rincian baju tampak depan yang digeser, jadi baju baru otomatis ikut. Samping digambar tersendiri: tambahkan rincian baju baru di `badanSamping()` dan pose tangan baru di `lenganSamping()`.
- Kepala menoleh ada di `scripts/arah.mjs`. Rambut depan baru otomatis ikut lewat `petaRambut()` asal titiknya berurutan: cambang kiri, tepi luar searah jarum jam, cambang kanan, lalu garis rambut kembali ke kiri. Rambut belakang, topi, kumis, dan hidung baru perlu diperiksa di ketiga arah.
- Sesudah mengubah kode, bandingkan SVG setengah badan sebelum dan sesudah; harus sama persis kalau yang diubah hanya badan penuh.
- Urutan gambar menentukan tumpukan: yang di belakang ditulis lebih dulu.
- Latar baru: tulis bentuk datar dalam satuan 360x260, lalu `pulas(isi, tinggiLantai, luarRuang)` dari `scripts/latar.mjs`. Sisakan bagian tengah kosong untuk tokoh.

Dari kode sendiri:
```js
import { atur } from './scripts/tinta.mjs'; import { tokoh } from './scripts/rakit.mjs'; import { latar } from './scripts/latar.mjs';
atur({ eks: 'senang', benih: 42 });              // selalu panggil sebelum tiap gambar
const svg = tokoh(data, { latar: latar('kantor') });        // badan penuh: latar('kantor', true)
```

## Untuk game

- Pakai SVG lewat `<img>` atau panggang jadi PNG/WebP. **Jangan menempel banyak SVG langsung di satu halaman HTML**: id filter dan clipPath-nya bertabrakan, dan filternya berat kalau dihitung terus.
- Goresan badan sama di semua ekspresi karena benihnya dari id. Jadi cukup simpan gambar netral utuh, lalu potongan muka untuk ekspresi lain (kotak `232 56 256 248`, lewat `atur({ muka: true })`). Tanda komik `marah`, `cemas`, `kaget`, `mengantuk`, dan `bingung` bisa terpotong kotak itu; untuk kelimanya pakai gambar utuh. Kucing perlu gambar utuh, karena telinganya ikut bergerak.

- Animasi jalan: `--langkah 8` sampai `12` menghasilkan `{id}-{ekspresi}-langkah00` dan seterusnya, berulang mulus, langkah 00 kaki terentang. Untuk jalan di video, 12 bingkai diputar 12 sampai 15 per detik, lalu tokohnya digeser: satu siklus menempuh kira-kira 256 satuan kanvas (lari 368). Panggang ke PNG dulu, jangan pakai SVG-nya langsung.

## Periksa sebelum menyerahkan

- [ ] Tiap tokoh dikenali dari siluet dan barangnya tanpa membaca nama.
- [ ] Rambut, topi, atau jilbab tidak menutup mata; kumis tidak menutup mulut saat `senang`.
- [ ] Jari benar-benar menggenggam barang.
- [ ] Semua ekspresi terbedakan di ukuran 40 px (lihat `-foto`).
- [ ] Topi tinggi tidak terpotong di foto. Kalau terpotong, atur `potret: [x, y, sisi]`.
- [ ] Warna baju tidak menyatu dengan latar.
- [ ] Badan penuh: warna bawahan berbeda dari baju dan latar, alas kaki cocok dengan pekerjaannya, dan kaki menapak di lantai latar.
- [ ] Wajah dan badan menoleh ke arah lawan bicara, barang, atau arah jalannya, bukan ke luar gambar.
