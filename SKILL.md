---
name: 2d-character-zelva
description: Draws original 2D characters in the "komik tinta" (ink comic) style as SVG and transparent PNG - wobbly dark ink lines, short brush ticks, one hard left shadow, warm rim light, big expressive heads, half-body pose holding a prop. Assembles a character from JSON (face, hair, hijab, hat, glasses, clothes, prop) with 5 matching expressions, profile photos, a cat, and painted backgrounds. Use when someone wants characters, avatars, NPC portraits, a cast sheet, expression sprites or a scene for a game, story, app or comic in this style, or says "gambar tokoh", "karakter 2D", "gaya zelva", "gaya komik tinta", "sprite ekspresi", "foto profil tokoh".
---

# 2d-character-zelva

Tokoh setengah badan bergaya komik tinta, dirakit dari data JSON. Semuanya SVG yang dihitung kode: tidak memakai AI gambar, tidak perlu internet, dan hasilnya selalu sama untuk data yang sama.

Butuh Node 18 ke atas. PNG butuh Chrome, Edge, atau Chromium yang sudah terpasang.

## Cara kerja

1. **Catat tokohnya.** Untuk tiap orang tentukan umur, pekerjaan, sifat, dan satu barang yang menceritakan dia. Barang lebih banyak bercerita daripada baju.
2. **Tulis `tokoh.json`.** Contoh lengkap ada di `contoh/tokoh.json`. Daftar kunci ada di `referensi/data.md`, dan gambar setiap pilihan di `referensi/pilihan.jpg`.
3. **Gambar lembar periksa.** Jalankan dari folder skill ini, atau pakai jalur lengkap skripnya:
   ```bash
   node scripts/gambar.mjs tokoh.json hasil --lembar --png
   ```
4. **Lihat `hasil/lembar.png`** dan periksa menurut daftar di bawah. Perbaiki data, lalu ulangi.
5. **Buat hasil akhir**, misalnya lima ekspresi beserta foto profil:
   ```bash
   node scripts/gambar.mjs tokoh.json hasil --eks semua --foto --png
   ```

Pilihan lain: `--tokoh a,b`, `--eks senang,kesal`, `--latar kantor`, `--lebar 1440`. `--pilihan` mencetak semua nilai yang sah. Salah ketik di JSON ditolak dengan pesan yang menyebut pilihan yang benar.

Berkas hasilnya `{id}-{ekspresi}.svg` (kanvas 720x520) dan `{id}-{ekspresi}-foto.svg` (persegi, garis lebih tebal supaya terbaca di 40 px).

## Ciri gaya

Pegang ini juga saat menggambar bagian baru dengan tangan.

- **Garis tinta** `#1b1420`, bukan hitam murni. Bentuk besar 2,2-2,5; bagian kecil 1,6-2. Seluruh gambar digoyang filter `goyang` supaya terasa buatan tangan.
- **Garis dalam runcing di kedua ujung** (`gores`): alis, lipatan, kerutan, kelopak. Jangan memakai garis sama tebal untuk itu.
- **Goresan pendek** (`tik`) tersebar di kain, kulit tua, dan bulu. Hilang di foto profil.
- **Satu bayangan keras** di sisi kiri, warna ungu tua 42%, dan **satu cahaya tepi** kuning hangat di sisi kanan. Tidak ada gradasi di tokoh.
- **Kepala besar**, kira-kira setengah tinggi gambar. Mata melirik ke samping, pipi merah, hidung khas. Mata, alis, dan mulut yang membawa ekspresi; badan diam.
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

- Koordinat penting: tengah badan x=361, mata x=331 dan 391 di y=192, mulut y=255, dagu y sekitar 286-300, bahu y sekitar 300-366. Barang yang diangkat berada di sekitar x=545, y=310; barang yang dipeluk di x 276-446, mulai y=404.
- `benda(d, warna, opsi)` membuat bentuk lengkap dengan bayangan, cahaya tepi, dan garis. `hal(titik)` membuat bentuk mulus, `limb(titik, lebar)` tungkai, `gores(titik, tebal)` goresan kuas, `garis(d, tebal)` garis biasa.
- Urutan gambar menentukan tumpukan: yang di belakang ditulis lebih dulu.
- Latar baru: tulis bentuk datar dalam satuan 360x260, lalu `pulas(isi, tinggiLantai, luarRuang)` dari `scripts/latar.mjs`. Sisakan bagian tengah kosong untuk tokoh.

Dari kode sendiri:
```js
import { atur } from './scripts/tinta.mjs'; import { tokoh } from './scripts/rakit.mjs'; import { latar } from './scripts/latar.mjs';
atur({ eks: 'senang', benih: 42 });              // selalu panggil sebelum tiap gambar
const svg = tokoh(data, { latar: latar('kantor') });
```

## Untuk game

- Pakai SVG lewat `<img>` atau panggang jadi PNG/WebP. **Jangan menempel banyak SVG langsung di satu halaman HTML**: id filter dan clipPath-nya bertabrakan, dan filternya berat kalau dihitung terus.
- Goresan badan sama di semua ekspresi karena benihnya dari id. Jadi cukup simpan gambar netral utuh, lalu potongan muka untuk ekspresi lain (kotak `232 56 256 248`, lewat `atur({ muka: true })`). Kucing perlu gambar utuh, karena telinganya ikut bergerak.

## Periksa sebelum menyerahkan

- [ ] Tiap tokoh dikenali dari siluet dan barangnya tanpa membaca nama.
- [ ] Rambut, topi, atau jilbab tidak menutup mata; kumis tidak menutup mulut saat `senang`.
- [ ] Jari benar-benar menggenggam barang.
- [ ] Lima ekspresi terbedakan di ukuran 40 px (lihat `-foto`).
- [ ] Topi tinggi tidak terpotong di foto. Kalau terpotong, atur `potret: [x, y, sisi]`.
- [ ] Warna baju tidak menyatu dengan latar.
