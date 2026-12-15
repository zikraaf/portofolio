// Menyiapkan folder dist/ yang diterbitkan Cloudflare (lihat wrangler.jsonc).
// Yang disalin hanya index.html dan aset yang benar-benar dirujuk halaman,
// jadi CLAUDE.md, README.md, dan gambar yang tidak dipakai tidak ikut tayang.
// Jalankan: node bangun.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

const KELUAR = "dist";
// Aset di assets/, ditambah favicon.ico di akar situs (browser memintanya di /favicon.ico).
const POLA_ASET = /(?:assets\/[\w\-./]+|favicon)\.(?:webp|png|jpe?g|gif|svg|avif|ico|css|js|woff2?)/g;

const berkas = new Set(["index.html"]);
const periksa = ["index.html"];
// Telusuri index.html, lalu CSS dan JS yang dirujuknya, untuk mencari aset lain.
while (periksa.length) {
  const isi = readFileSync(periksa.pop(), "utf8");
  for (const [jalur] of isi.matchAll(POLA_ASET)) {
    if (berkas.has(jalur)) continue;
    berkas.add(jalur);
    if (/\.(css|js)$/.test(jalur) && existsSync(jalur)) periksa.push(jalur);
  }
}

const hilang = [...berkas].filter((jalur) => !existsSync(jalur));
if (hilang.length) {
  console.error(`Berkas yang dirujuk halaman tidak ditemukan:\n  ${hilang.join("\n  ")}`);
  process.exit(1);
}

rmSync(KELUAR, { recursive: true, force: true });
for (const jalur of berkas) {
  const tujuan = join(KELUAR, jalur);
  mkdirSync(dirname(tujuan), { recursive: true });
  copyFileSync(jalur, tujuan);
}
console.log(`${berkas.size} berkas disalin ke ${KELUAR}/`);
