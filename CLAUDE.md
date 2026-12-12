# Portofolio pribadi Zikra Afnadi

Ini situs portofolio pribadi Zikra Afnadi, desainer grafis di Lhokseumawe, Aceh. Situsnya berbahasa Indonesia.
Ini bukan situs bisnis Afizan Printing. Afizan hanya tempat kerjanya sekarang, dan dari sanalah sebagian besar karyanya berasal.
Sapa Zikra dalam bahasa Indonesia.

> Hapus file ini sebelum repo dijadikan publik. Isinya mencatat klien yang sengaja tidak ditampilkan beserta alasannya.

## Status

- **2026-12-12: konsep disetujui.** Konsepnya adalah alas potong berskala, tanda potong, huruf Archivo, serta warna kertas dan indigo.
- **Konten masih akan diseleksi ulang oleh Zikra.** Ubah konten sesuai daftar yang ia berikan. Jangan ubah konsep atau gaya kecuali ia memintanya.

## Struktur

Situs statis tanpa build. Untuk melihatnya, buka `index.html` langsung di browser. Font dimuat dari Google Fonts, jadi perlu internet.

- `index.html`: semua konten. Urutan bagiannya:
  1. pembuka
  2. `#skala` (alas potong)
  3. `#karya`
  4. `#logo`
  5. `#uiux`
  6. `#sss` (Second Shift Studio)
  7. `#tentang`
  8. `#kontak`
- `assets/css/style.css` dan `assets/js/main.js`. JS-nya mengatur zoom skala, geser dengan mouse, dan lightbox `<dialog>`.
- `assets/img/{skala,karya,logo,uiux,sss,diri}/`: semua gambar dalam format WebP.

## Konsep desain

- **Kosakata percetakan.** Setiap gambar karya diberi tanda potong (kelas `.potong`, dibuat dari gradient CSS). Keterangannya menyebut ukuran cetak.
- **Satu elemen yang berani: alas potong hijau di `#skala`.** Karya dijajarkan dalam ukuran relatif aslinya, dari stiker 3 cm sampai spanduk 4,6 m, di samping siluet manusia 170 cm.
  - Kontrolnya: slider zoom (dari "muat" sampai 1:1, dengan 1 cm = 96/2,54 px), tombol "Muat semua", dan tombol "Ukuran asli".
  - Selain alas potong, semua elemen dibuat tenang.
- **Warna:**
  - kertas `#f5f6f3`
  - tinta indigo `#1a1c48`
  - abu `#5d6077`
  - kobalt `#2b3fe0`
  - hijau alas `#1e5a46`
  - SSS biru `#2a3be6`
  - SSS kuning `#f5d321`
- **Huruf:** Archivo variable (sumbu wdth 62–125, wght 100–900). Nama di pembuka memakai wdth 62, seperti huruf spanduk.

## Cara mengubah konten

**Gambar**
- Simpan sebagai WebP dengan kualitas sekitar 80.
- Sisi terpanjang: 1200–1600 px untuk karya biasa, sampai 2000 px untuk spanduk lebar.
- Tulis `width` dan `height` asli di tag `<img>`, beri `loading="lazy"`, dan tulis `alt` dalam bahasa Indonesia yang menjelaskan isi gambar.

**Karya** (`#karya`)
- Satu proyek = satu `<article class="proyek">`, berisi `.proyek-teks` (h3, paragraf, `dl.data` Di/Waktu/Dikerjakan) dan `.proyek-gambar`.
- `.proyek-gambar` adalah grid 6 kolom, diatur lewat kelas pada `<figure>`:
  - `k2`, `k3`, `k4`: lebar 2, 3, atau 4 kolom. Tanpa kelas, figure memakai 6 kolom penuh.
  - `b2`: tinggi 2 baris.
  - `bawah`: rata bawah.
  - `hp-k3`: di ponsel memakai setengah lebar.
- Setiap gambar dibungkus `<a class="perbesar potong" href="gambar">` supaya bisa dibuka di lightbox. Isi `<figcaption>` (atau `alt` kalau tidak ada figcaption) menjadi keterangan di lightbox.

**Alas potong** (`#skala`)
- Satu benda = `<li class="benda" style="--w:LEBAR;--h:TINGGI">`, dengan ukuran dalam cm.
- Urutkan dari yang terkecil ke yang terbesar.
- Isinya `<p class="ket"><b>Nama</b>ukuran</p>` dan `<img class="rupa">`. Stiker bundar diberi tambahan kelas `bulat`.
- Skala "muat" dihitung otomatis dari benda yang paling tinggi.

## Aturan kurasi

Yang ditampilkan hanya karya terpilih.

**Yang tidak boleh tampil:**
- foto wajah orang pribadi, staf, pejabat, atau pelanggan
- mockup buatan AI yang terlihat seperti produk asli
- gambar referensi atau stok yang bukan karyanya
- dokumen sensitif (MoU, tanda tangan, QRIS, berkas)

**Sengaja tidak ditampilkan per 2026-12-12.** Jangan ditambahkan lagi tanpa bertanya:
- Palestina Bakery: gambar kotak 3D-nya tampak seperti render AI. Bisa masuk lagi kalau Zikra mengekspor die-line dari file .cdr-nya.
- Logo Mutiara Jewelry dan Ela Academy: ada watermark ✦ Gemini.
- Semua yang menampilkan wajah staf atau pejabat: kartu identitas, Anita Skin, spanduk Poltek dan Wali Kota, poster Hari Pendidikan, Sharing Session, dan Kurikulum, avatar tim DD, serta foto dan testimoni pelanggan SSS.
- Unggahan SSS yang memuat foto Jokowi, merek Roblox, atau gambar chibi AI.
- Logo GTE, Arena, Puncak Hils, dan Jabal Nur: belum pasti siapa pembuatnya.
- Backdrop RRI: ada orangnya.

**Yang tetap boleh:** foto makanan dan ilustrasi buatan AI di dalam layout karya Zikra sendiri, karena itu praktik biasa di percetakan.

## Sumber file

Folder sumber ini hanya ada di laptop utama, tidak ikut ke repo:
- `D:\03 - Company Projects`:
  - Afizan Printing: pekerjaan sekarang, sumber karya terbanyak
  - PT Garuda Tri Eka: 2021–2023
  - Generasi Developer: hanya logo
- `D:\02 - Freelance\2025\Developer Dadakan` dan `D:\02 - Freelance\2025\News to Gen Z`
- `D:\00 - Second Shift Studio`: usaha milik Zikra (gantungan kunci akrilik, IG @secondshift.std)
- `porto-old/` (dua PDF portofolio lama) dan `foto-profile/` ada di folder lokal tapi dikecualikan lewat `.gitignore`

## Publikasi

- **GitHub:** repo privat `zikraaf/portofolio`, branch `main`.
- **Artifact claude.ai:** slug `39173158-4140-44c6-9102-c7f4a8efda60` (https://claude.ai/artifact/83tVgPVZPaRWvGP9K1b4VD). Artifact ini tidak ikut berubah saat ada push ke GitHub. Terbitkan ulang lewat `publish_files` dengan slug tersebut, dan jangan sertakan `porto-old/`, `foto-profile/`, atau file ini.
- **Rencana go-live, setelah konten selesai diseleksi:**
  1. Hapus file ini.
  2. Ringkas riwayat commit jadi satu, supaya gambar yang sudah dibuang tidak tersisa di riwayat.
  3. Jadikan repo publik.
  4. Nyalakan GitHub Pages. Situs akan ada di https://zikraaf.github.io/portofolio.
