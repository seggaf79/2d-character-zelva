# 2d-character-zelva

Skill Claude Code untuk menggambar tokoh 2D bergaya **komik tinta**: garis tinta bergoyang, goresan kuas, satu bayangan keras, cahaya tepi hangat, dan wajah yang ekspresif.

![Dua belas tokoh contoh](contoh/tokoh.png)

Tokohnya dirakit dari data JSON menjadi SVG dan PNG tembus pandang. Gambarnya dihitung kode, jadi tidak memakai AI gambar, tidak perlu internet, dan data yang sama selalu memberi hasil yang sama.

*A Claude Code skill that draws original 2D characters in an ink comic style. Characters are assembled from JSON into SVG and transparent PNG, with five matching expressions, profile photos, and painted backgrounds. Docs are in Indonesian.*

## Hasil

**Lima ekspresi** (senang, netral, kesal, cemas, licik) dengan badan yang sama persis:

![Lima ekspresi untuk empat tokoh](contoh/ekspresi.png)

**Delapan latar bercat**:

![Delapan tokoh di delapan latar](contoh/adegan.jpg)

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
- Chrome, Edge, atau Chromium, hanya untuk membuat PNG. Kalau tidak ditemukan otomatis, isi `BROWSER_PATH`.

## Memakai lewat Claude

Minta saja dengan kata biasa, misalnya:

> Buatkan lima tokoh untuk game warung kopi: pemilik, barista, dua pelanggan tetap, dan tukang parkir. Pakai gaya zelva, dengan semua ekspresi.

Atau panggil langsung dengan `/2d-character-zelva`.

## Memakai tanpa Claude

```bash
node scripts/gambar.mjs contoh/tokoh.json hasil --lembar --png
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

| Pilihan | Guna |
|---|---|
| `--tokoh a,b` | hanya tokoh tertentu |
| `--eks semua` | semua ekspresi, atau sebutkan: `senang,kesal` |
| `--latar kantor` | tambahkan latar |
| `--foto` | juga buat foto profil persegi |
| `--png` | simpan PNG selain SVG |
| `--lebar 1440` | lebar PNG adegan, bawaan 1080 |
| `--lembar` | satu lembar berisi semua gambar untuk diperiksa |
| `--pilihan` | cetak semua nilai yang bisa dipakai |

Semua kunci JSON dijelaskan di [referensi/data.md](referensi/data.md).

## Semua pilihan

Bentuk muka, rambut, topi, jilbab, baju, motif, dan barang yang tersedia:

![Lembar semua pilihan](referensi/pilihan.jpg)

## Isi repo

```
SKILL.md              petunjuk untuk Claude: cara kerja, ciri gaya, cara menambah bagian
referensi/            daftar data tokoh dan gambar semua pilihan
contoh/               tokoh.json dan hasil gambarnya
scripts/gambar.mjs    perintah utama
scripts/rakit.mjs     perakit tokoh: muka, rambut, baju, tangan, barang
scripts/kucing.mjs    kucing dalam tiga warna
scripts/latar.mjs     latar bercat
scripts/tinta.mjs     dasar gaya: garis, goresan, bayangan, cahaya tepi
scripts/geometri.mjs  kurva dan bentuk dasar
```

## Batasan

- Tokoh hanya setengah badan dan menghadap depan. Belum ada seluruh badan, tampak samping, atau animasi.
- Jangan menempel banyak SVG langsung dalam satu halaman HTML, karena id di dalamnya bertabrakan. Pakai `<img>` atau PNG.
- Baju, penutup kepala, dan barangnya bernuansa Indonesia. Bagian lain bisa ditambahkan di `scripts/rakit.mjs`.

## Lisensi

[MIT](LICENSE) © 2026 Seggaf. Bebas dipakai, diubah, dan dijual, asal pemberitahuan hak cipta dan lisensinya ikut disertakan dalam salinan skill ini.
