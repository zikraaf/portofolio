/* Portofolio Zikra Afnadi: alas potong berskala dan pratinjau gambar. */
(() => {
  "use strict";

  /* ---------- Alas potong berskala ---------- */
  const matras = document.querySelector(".matras");
  const slider = document.getElementById("zoom");
  const keluaran = document.getElementById("skala-rasio");

  if (matras && slider && keluaran) {
    const deret = matras.querySelector(".deret");
    const penggaris = matras.querySelector(".penggaris");
    const benda = [...matras.querySelectorAll(".benda")];
    const tombolMuat = document.querySelector('[data-zoom="muat"]');
    const tombolAsli = document.querySelector('[data-zoom="asli"]');

    const PX_PER_CM = 96 / 2.54; // 1 cm CSS
    const DASAR = 44; // tinggi strip bawah, sama dengan padding-bottom .deret
    const RUANG_LABEL = 72; // ruang untuk keterangan di atas benda tertinggi

    const tinggiMaks = Math.max(
      ...benda.map((el) => parseFloat(getComputedStyle(el).getPropertyValue("--h")) || 0)
    );

    let sMuat = 1.6;
    let s = sMuat;

    const hitungMuat = () => {
      const ruang = matras.clientHeight - DASAR - RUANG_LABEL;
      sMuat = Math.max(0.6, ruang / tinggiMaks);
    };

    const nilaiKeSkala = (v) => sMuat * Math.pow(PX_PER_CM / sMuat, v / 1000);

    const pilihLangkah = (minPx, pilihan) =>
      pilihan.find((cm) => cm * s >= minPx) ?? pilihan[pilihan.length - 1];

    const gambarPenggaris = () => {
      const langkah = pilihLangkah(48, [1, 2, 5, 10, 20, 50, 100]);
      const tinggiTersedia = (matras.clientHeight - DASAR - 12) / s;
      const potongan = [];
      for (let cm = 0; cm <= tinggiTersedia; cm += langkah) {
        const teks = cm >= 100 && cm % 100 === 0 ? `${cm / 100} m` : `${cm} cm`;
        potongan.push(`<span style="bottom:${DASAR + cm * s}px">${teks}</span>`);
      }
      penggaris.innerHTML = potongan.join("");
    };

    const terapkan = () => {
      matras.style.setProperty("--s", `${s}px`);
      const kecil = pilihLangkah(8, [1, 10, 100]);
      matras.style.setProperty("--kecil", `${kecil * s}px`);
      matras.style.setProperty("--besar", `${kecil * 10 * s}px`);
      gambarPenggaris();

      const rasio = PX_PER_CM / s;
      const asli = rasio < 1.05;
      keluaran.value = asli ? "Ukuran asli, 1:1" : `Skala 1:${Math.round(rasio)}`;
      slider.setAttribute("aria-valuetext", keluaran.value);
      tombolAsli?.setAttribute("aria-pressed", String(asli));
      tombolMuat?.setAttribute("aria-pressed", String(Number(slider.value) === 0));
    };

    // Saat diperbesar, pertahankan titik tengah tampilan.
    const ubahSkala = (v, { keAwal = false } = {}) => {
      const tengah = (matras.scrollLeft + matras.clientWidth / 2) / Math.max(1, deret.scrollWidth);
      slider.value = String(v);
      s = nilaiKeSkala(v);
      terapkan();
      matras.scrollLeft = keAwal ? 0 : tengah * deret.scrollWidth - matras.clientWidth / 2;
    };

    slider.addEventListener("input", () => ubahSkala(Number(slider.value)));
    tombolMuat?.addEventListener("click", () => ubahSkala(0, { keAwal: true }));
    tombolAsli?.addEventListener("click", () => ubahSkala(1000, { keAwal: true }));

    let tundaUkur;
    const ukurUlang = () => {
      hitungMuat();
      s = nilaiKeSkala(Number(slider.value));
      terapkan();
    };
    window.addEventListener("resize", () => {
      clearTimeout(tundaUkur);
      tundaUkur = setTimeout(ukurUlang, 120);
    });

    // Geser alas dengan menyeret (mouse saja; sentuh memakai gulir bawaan).
    let seret = null;
    matras.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      seret = { x: e.clientX, kiri: matras.scrollLeft, pindah: false };
      matras.setPointerCapture(e.pointerId);
    });
    matras.addEventListener("pointermove", (e) => {
      if (!seret) return;
      const dx = e.clientX - seret.x;
      if (Math.abs(dx) > 3) {
        seret.pindah = true;
        matras.classList.add("menyeret");
      }
      matras.scrollLeft = seret.kiri - dx;
    });
    const lepas = (e) => {
      if (!seret) return;
      matras.classList.remove("menyeret");
      if (matras.hasPointerCapture?.(e.pointerId)) matras.releasePointerCapture(e.pointerId);
      seret = null;
    };
    matras.addEventListener("pointerup", lepas);
    matras.addEventListener("pointercancel", lepas);
    matras.addEventListener("dragstart", (e) => e.preventDefault());

    ukurUlang();
  }

  /* ---------- Pratinjau gambar ---------- */
  const dialog = document.querySelector(".pratinjau");
  if (dialog && typeof dialog.showModal === "function") {
    const img = dialog.querySelector("img");
    const teks = dialog.querySelector("p");
    const tutup = dialog.querySelector(".tutup");
    let asal = null;

    document.addEventListener("click", (e) => {
      const tautan = e.target.closest("a.perbesar");
      if (!tautan || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      const gambar = tautan.querySelector("img");
      const ket = tautan.closest("figure")?.querySelector("figcaption");
      img.src = tautan.href;
      img.alt = gambar?.alt ?? "";
      teks.textContent = ket ? ket.textContent : gambar?.alt ?? "";
      asal = tautan;
      dialog.showModal();
      tutup.focus();
    });

    tutup.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target.classList.contains("pratinjau-isi")) dialog.close();
    });
    dialog.addEventListener("close", () => {
      img.removeAttribute("src");
      asal?.focus();
    });
  }
})();
