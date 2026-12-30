# Data tokoh

Semua kunci boleh dikosongkan. Warna ditulis `#rrggbb`. Kunci bertanda (1) diisi `1` untuk menyalakan. Rupa tiap pilihan ada di [pilihan.jpg](pilihan.jpg).

## Kepala
| Kunci | Isi |
|---|---|
| `nama` | teks alternatif gambar |
| `g` | `L` atau `P`; hanya mengatur bulu lengan |
| `arah` | `depan` (bawaan) `serong` (sekitar 45 derajat) `samping` (profil) |
| `arahBadan` | `depan` (bawaan) `serong` `samping`; seluruh tokoh menoleh, wajahnya ikut kecuali `arah` ditulis |
| `hadap` | `kanan` (bawaan) `kiri`, untuk `serong` dan `samping`; seluruh tokoh bila memakai `arahBadan`, selain itu kepalanya saja |
| `muka` | `lonjong` `bulat` `kotak` `gemuk` `tirus` `panjang` `hati` `anak` |
| `kulit` | warna |
| `umur` | `0` muda, `1` paruh baya, `2` tua |
| `mata` | `besar` `lentik` `biasa` `sayu` `sipit` `sipitL` (sipit lentik) `bulat` `lelah` |
| `iris`, `lirik` | warna iris; arah lirikan dalam piksel, bawaan 5 (minus = kiri); tidak berlaku pada `samping` |
| `alis`, `alisLurus` (1), `warnaAlis` | `tipis` `sedang` `tebal` `lebat` |
| `hidung` | `besar` `pesek` `mancung` `kecil` `bulat` |
| `bibir`, `mulutKecil` (1) | warna lipstik; mulut kecil untuk anak |
| `telinga` | pengali ukuran, bawaan 1 |
| `kumis`, `warnaKumis` | `tebal` `sikat` `tipis` `lele` |
| `jenggot`, `warnaJenggot` | `kambing` `lebat` |
| `tunas` (1), `gelapRahang` (1), `freckle` (1), `tahiLalat` (1) | janggut baru tumbuh, rahang gelap, bintik, tahi lalat |

## Rambut dan penutup kepala
| Kunci | Isi |
|---|---|
| `rambut` | warna |
| `depan` | `pendek` `gelombang` `cepak` `klimis` `belah` `jabrik` `keriting` `poni` `botak` `tarik` `samping` `poniP` |
| `belakang` | daftar: `panjang` `bob` `ikal` `gondrong` `sanggul` `konde` `kuncir` `kepang` |
| `ikat`, `tusuk`, `jepit` | warna ikat rambut, tusuk sanggul, jepit |
| `topi`, `warnaTopi`, `logoTopi` | `peci` `haji` `topi` `caping` `helm` `kerpus` `koki` |
| `kain`, `model`, `ciput`, `bros` | warna jilbab; `segi` `silang` `polos`; warna ciput; warna bros |
| `motif`, `warnaMotif` | motif jilbab: `bunga` `titik` `batik` |
| `kacamata`, `warnaKaca` | `kotak` `bulat` `kucing` `turun` `hitam` |
| `anting`, `pensilTelinga` (1) | warna anting; pensil di telinga |

## Badan
| Kunci | Isi |
|---|---|
| `badan` | `kurus` `sedang` `gemuk` `anak` |
| `baju.jenis` | `dinas` `putih` `kemeja` `batik` `koko` `kaos` `polo` `jaket` `jas` `kebaya` `daster` |
| `baju.warna`, `baju.motif`, `baju.warnaMotif` | motif: `bunga` `titik` `batik` `garis` `kotak` `lurik` |
| `baju.lengan`, `baju.pendek` (1) | warna lengan bila berbeda; lengan pendek |
| `baju.saku` (1), `baju.pulpen` (1) | untuk `kemeja` dan `batik` |
| `baju.tulisan`, `baju.warnaTulisan` | teks di dada, untuk `kaos` dan `polo` |
| `baju.dasi`, `baju.dalam`, `baju.pin` (1) | untuk `jas` |
| `baju.pita` / `baju.bordir` / `baju.pinggir` | garis dada `jaket` / bordir `koko` / kerah `daster` |
| `baju.celemek`, `baju.rompi` | warna, bisa di atas baju apa pun |
| `kalung`, `idcard`, `selempang`, `sarung`, `syal` | warna; `sarung` disampirkan di bahu |

## Tangan
| `pose` | `barang` |
|---|---|
| `turun` (bawaan), `genggam`, `sapa`, `tunjuk`, `sorak` | tidak perlu |
| `pinggang`, `ayun` (hanya badan penuh) | tidak perlu |
| `angkat` | `hp` `kunci` `obeng` `sutil` `sendok` `gunting` `peluit` `buku` `amplop` `uang` `kopi` `kamera` `mik` `bunga` `palu` `kipas` `suntik` `termos` `madu` `stabilo` `pensil` `stempel` `kapur` `kunciRumah` `sisir` |
| `peluk` | `map` (isi teks lewat `label`) `clip` `kardus` `laptop` `gorengan` `keranjang` `nasi` `buku` `kain` `kue` `orgen` `pasir` `tas` |

Pada `angkat`, tangan satunya bisa memegang `perut`: `kerupuk` `teh` `mangga` `sayur` `kalkulator` `uangKecil` `bola` `boneka`. `warnaBarang` mengganti warna sebagian barang, `kuku` warna kuku, `cincin` (1) untuk pose `genggam`.

## Badan penuh
Semua kunci di bawah ini hanya berlaku bersama `"tubuh": "penuh"`.

| Kunci | Isi |
|---|---|
| `tubuh` | `setengah` (bawaan) `penuh` |
| `kaki` | `berdiri` (bawaan) `santai` `jalan` `lari` `lompat` `duduk` (dengan bangku) |
| `bawahan.jenis` | `celana` `pendek` `rok` `rokPendek` `sarung` `jarik` `terusan` (gamis atau daster, warna dan motif ikut baju) |
| `bawahan.warna`, `bawahan.motif`, `bawahan.warnaMotif` | motif sama dengan `baju.motif` |
| `alas`, `warnaAlas` | `sepatu` `pantofel` `boot` `selop` `sandal` `nyeker` |
| `kaus` | warna kaus kaki, untuk `sepatu` |
| `tinggi` | pengali tinggi 0.4 sampai 1.15, bawaan 1 (badan `anak` 0.82) |
| `fase` | 0 sampai 1, posisi dalam siklus `jalan` atau `lari` |
| `bayangan` | `1` atau `0`; bawaannya hanya muncul bila ada latar |

Pose tangan bawaan mengikuti kaki: `ayun` untuk `jalan` dan `lari`, `sorak` untuk `lompat`, `turun` untuk lainnya. `sarung` di bagian Badan adalah kain di bahu; sarung yang dipakai ditulis `"bawahan": { "jenis": "sarung" }`.

## Gambar
| Kunci | Isi |
|---|---|
| `balik` (1) | cerminkan tokoh; jangan dipakai bersama tulisan |
| `cahaya` | `["#rrggbb", 1]` warna dan arah cahaya tepi, `-1` dari kiri |
| `potret` | `[x, y, sisi]` potongan foto profil, bawaan `[231, 46, 260]` |

## Kucing
`{ "si-oren": { "kucing": 1 } }`: 1 oranye, 2 abu-abu, 3 hitam putih.

## Ekspresi
`netral` `senang` `tertawa` `malu` `licik` `kesal` `marah` `cemas` `kaget` `sedih` `menangis` `mengantuk` `bingung`.

## Latar
`kantor` `loket` `rumah` `dapur` `sekolah` `pelaminan` `hujan` `taman`.
