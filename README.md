# Portofolio Zikra Afnadi

Situs portofolio pribadi Zikra Afnadi, desainer grafis di Lhokseumawe, Aceh. Isinya karya terpilih: logo, kemasan, menu, spanduk, konten media sosial, dan studi kasus UI/UX.

**Lihat situsnya:** https://zikraafnadi.my.id

## Isi situs

- **Alas potong berskala.** Karya cetak dijajarkan dengan perbandingan ukuran aslinya, dari stiker 3 cm sampai pamflet 4,6 meter, di samping orang setinggi 170 cm. Tampilannya bisa diperbesar sampai ukuran asli.
- **Karya terpilih:** proyek desain cetak dan media sosial. Klik gambar untuk melihatnya lebih besar.
- **Logo** dan **studi kasus UI/UX**.
- **Second Shift Studio:** usaha kecil gantungan kunci akrilik.

## Teknis

Situs statis berisi HTML, CSS, dan JavaScript biasa, tanpa framework. Situsnya di-hosting di Cloudflare Workers sebagai berkas statis.

| File | Isi |
| --- | --- |
| `index.html` | semua konten |
| `assets/css/style.css` | tampilan |
| `assets/js/main.js` | zoom alas potong, geser dengan mouse, dan lightbox gambar |
| `assets/img/` | gambar karya dalam format WebP, ditambah gambar pratinjau tautan (JPG) |
| `favicon.ico`, `assets/ikon/` | ikon situs di tab browser dan layar utama ponsel |
| `bangun.mjs` | menyalin halaman dan aset yang dipakainya ke `dist/` |
| `wrangler.jsonc` | pengaturan Cloudflare: menerbitkan isi `dist/` |

Hurufnya [Archivo](https://fonts.google.com/specimen/Archivo), dimuat dari Google Fonts.

Untuk melihat situs di komputer sendiri, buka `index.html` di browser. Perlu koneksi internet untuk memuat huruf.

## Penggunaan gambar

Gambar karya di repo ini ditampilkan sebagai portofolio. Jangan dipakai ulang tanpa izin.

## Kontak

Lihat bagian Kontak di situs, atau hubungi lewat [LinkedIn](https://www.linkedin.com/in/zikraafnadi/).
