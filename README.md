# 2d-character-zelva

Skill Claude Code untuk menggambar tokoh 2D bergaya **komik tinta**: garis tinta bergoyang, goresan kuas, satu bayangan keras, cahaya tepi hangat, dan wajah yang ekspresif. Bisa **setengah badan** atau **badan penuh**, menghadap **depan, serong, atau samping**, wajahnya saja atau seluruh badannya.

![Dua belas tokoh contoh](contoh/tokoh.png)

Tokohnya dirakit dari data JSON menjadi SVG dan PNG tembus pandang. Gambarnya dihitung kode, jadi tidak memakai AI gambar, tidak perlu internet, dan data yang sama selalu memberi hasil yang sama.

*A Claude Code skill that draws original 2D characters in an ink comic style. Characters are assembled from JSON into SVG and transparent PNG, half-body or full-body, facing front, three-quarter or in profile, with thirteen matching expressions, walk and run cycles, profile photos, and painted backgrounds. Docs are in Indonesian.*

## Hasil

**Tiga arah wajah:** depan, serong 45 derajat, dan samping.

![Enam tokoh dari tiga arah](contoh/arah.png)

**Seluruh badan ikut menoleh,** termasuk lengan, barang, kaki, dan rok.

![Enam tokoh badan penuh dari tiga arah](contoh/arah-badan.png)

**Badan penuh** dengan bawahan, alas kaki, dan enam sikap kaki: berdiri, santai, jalan, lari, lompat, duduk.

![Dua belas tokoh badan penuh](contoh/sebadan.png)

**Siklus jalan dan lari** yang berulang, untuk animasi atau sprite game:

![Delapan bingkai siklus jalan](contoh/langkah.png)

**Tokoh bicara** menjadi video: berkedip, bernapas, mulutnya mengikuti rekaman suara, dan tangannya bergerak.

```bash
node scripts/bicara.mjs contoh/tokoh.json hasil.mp4 --tokoh barista --suara rekaman.mp3 --latar rumah --eks 0:senang,4.3:kaget --gerak otomatis
```

**Tiga belas ekspresi** (netral, senang, tertawa, malu, licik, kesal, marah, cemas, kaget, sedih, menangis, mengantuk, bingung) dengan badan yang sama persis:

![Tiga belas ekspresi untuk lima tokoh](contoh/ekspresi.png)

**Delapan latar bercat**:

![Delapan tokoh di delapan latar](contoh/adegan.jpg)

Latar yang sama juga ada dalam ukuran tinggi untuk badan penuh:

![Enam tokoh badan penuh di enam latar](contoh/adegan-penuh.jpg)

**Foto profil** dengan garis lebih tebal, tetap terbaca di ukuran kecil:

![Dua belas foto profil](contoh/foto.png)

## Memasang

Untuk semua proyek:

```bash
git clone https://github.com/seggaf79/2d-character-zelva.git ~/.claude/skills/2d-character-zelva
```

Untuk satu proyek saja, ganti tujuannya menjadi `.claude/skills/2d-character-zelva` di folder proyek itu. Mulai sesi Claude Code baru supaya skill-nya terbaca.

Yang dibutuhkan:
- Node.js 18 atau lebih baru. Tidak ada paket npm yang perlu dipasang.
- Node.js 22 dan ffmpeg, hanya untuk membuat video tokoh bicara.
- Chrome, Edge, atau Chromium, untuk membuat PNG dan video. Kalau tidak ditemukan otomatis, isi `BROWSER_PATH`.

## Memakai lewat Claude

Minta saja dengan kata biasa, misalnya:

> Buatkan lima tokoh untuk game warung kopi: pemilik, barista, dua pelanggan tetap, dan tukang parkir. Pakai gaya zelva, dengan semua ekspresi.

> Buat ibu berjilbab satu badan, sedang berjalan sambil membawa tas, lengkap dengan bingkai animasinya.

Atau panggil langsung dengan `/2d-character-zelva`.

## Memakai tanpa Claude

```bash
# setengah badan
node scripts/gambar.mjs contoh/tokoh.json hasil --lembar --png

# tokoh yang sama, badan penuh
node scripts/gambar.mjs contoh/tokoh.json hasil-penuh --penuh --lembar --png

# wajah serong
node scripts/gambar.mjs contoh/tokoh.json hasil-serong --arah serong --lembar --png

# seluruh badan menghadap samping
node scripts/gambar.mjs contoh/sebadan.json hasil-samping --arah-badan samping --lembar --png

# siklus jalan 12 bingkai
node scripts/gambar.mjs contoh/sebadan.json hasil-jalan --tokoh pegawai --langkah 12 --png
```

Satu tokoh ditulis seperti ini:

```json
{
  "barista": {
    "nama": "Barista",
    "muka": "hati", "kulit": "#dd9d66",
    "rambut": "#3a231c", "depan": "gelombang",
    "mata": "besar", "hidung": "mancung", "kumis": "tipis",
    "baju": { "jenis": "kemeja", "warna": "#e6d9b8", "celemek": "#3f5a4a" },
    "pose": "angkat", "barang": "kopi"
  }
}
```

Untuk badan penuh, tambahkan `"tubuh": "penuh"`. Bawahan dan alas kaki yang tidak ditulis dipilihkan menurut bajunya:

```json
{
  "penyambut": {
    "g": "P", "muka": "hati", "kain": "#e0a63c",
    "baju": { "jenis": "kemeja", "warna": "#6e4a92" },
    "tubuh": "penuh", "kaki": "berdiri", "pose": "sapa",
    "bawahan": { "jenis": "rok", "warna": "#4a4668" }, "alas": "sandal"
  }
}
```

| Pilihan | Guna |
|---|---|
| `--tokoh a,b` | hanya tokoh tertentu |
| `--eks semua` | semua ekspresi, atau sebutkan: `senang,kesal` |
| `--arah serong` | arah wajah: `depan`, `serong`, `samping` |
| `--arah-badan samping` | arah seluruh tokoh: `depan`, `serong`, `samping` |
| `--hadap kiri` | yang serong atau samping menghadap kiri |
| `--penuh` | gambar badan penuh, tanpa mengubah data |
| `--kaki duduk` | badan penuh dengan sikap kaki tertentu |
| `--langkah 12` | siklus jalan atau lari, 4 sampai 24 bingkai |
| `--latar kantor` | tambahkan latar |
| `--foto` | juga buat foto profil persegi |
| `--png` | simpan PNG selain SVG |
| `--lebar 1440` | lebar PNG, bawaan 1080 |
| `--lembar` | satu lembar berisi semua gambar untuk diperiksa |
| `--pilihan` | cetak semua nilai yang bisa dipakai |

Kanvasnya 720x520 untuk setengah badan dan 720x940 untuk badan penuh.

Semua kunci JSON dijelaskan di [referensi/data.md](referensi/data.md).

## Semua pilihan

Bentuk muka, rambut, topi, jilbab, baju, motif, dan barang yang tersedia. Bawahan, alas kaki, dan sikap kaki ada di [referensi/data.md](referensi/data.md#badan-penuh).

![Lembar semua pilihan](referensi/pilihan.jpg)

## Isi repo

```
SKILL.md              petunjuk untuk Claude: cara kerja, ciri gaya, cara menambah bagian
referensi/            daftar data tokoh dan gambar semua pilihan
contoh/               tokoh.json (setengah badan), sebadan.json (badan penuh), dan hasil gambarnya
scripts/gambar.mjs    perintah utama
scripts/rakit.mjs     perakit tokoh: muka, rambut, baju, tangan, barang
scripts/bawah.mjs     badan penuh: bawahan, kaki, alas kaki, telapak tangan
scripts/arah.mjs      wajah serong dan samping
scripts/badanarah.mjs badan dan lengan serong dan samping
scripts/kain.mjs      warna dan motif kain
scripts/kucing.mjs    kucing dalam tiga warna
scripts/latar.mjs     latar bercat
scripts/tinta.mjs     dasar gaya: garis, goresan, bayangan, cahaya tepi
scripts/geometri.mjs  kurva dan bentuk dasar
```

## Batasan

- Belum ada tampak belakang.
- Animasinya berupa rangkaian gambar jalan dan lari, bukan video. Kucing belum bisa berjalan.
- Pada latar tinggi, sebagian benda di pinggir terpotong.
- Jangan menempel banyak SVG langsung dalam satu halaman HTML, karena id di dalamnya bertabrakan. Pakai `<img>` atau PNG.
- Baju, penutup kepala, dan barangnya bernuansa Indonesia. Bagian lain bisa ditambahkan di `scripts/rakit.mjs`.

## Lisensi

[MIT](LICENSE) © 2026 Seggaf. Bebas dipakai, diubah, dan dijual, asal pemberitahuan hak cipta dan lisensinya ikut disertakan dalam salinan skill ini.
