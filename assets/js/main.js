/* Portofolio Zikra Afnadi: alas potong berskala, pratinjau gambar, video acara, dan plakat 3D. */
(() => {
  "use strict";

  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)");
  const klikBiasa = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);

  /* ---------- Menu ponsel ---------- */
  const kepala = document.querySelector(".kepala");
  const tombolMenu = kepala && kepala.querySelector(".menu-tombol");

  if (tombolMenu) {
    const terbuka = () => kepala.classList.contains("terbuka");
    const aturMenu = (buka) => {
      kepala.classList.toggle("terbuka", buka);
      document.documentElement.classList.toggle("menu-buka", buka);
      tombolMenu.setAttribute("aria-expanded", String(buka));
    };

    tombolMenu.addEventListener("click", () => aturMenu(!terbuka()));

    // Memilih tautan mana pun di kepala (termasuk nama) menutup menu sebelum halaman bergulir.
    kepala.addEventListener("click", (e) => {
      if (terbuka() && e.target.closest("a")) aturMenu(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && terbuka()) {
        aturMenu(false);
        tombolMenu.focus();
      }
    });

    // Fokus keyboard yang keluar dari kepala berarti menu sudah ditinggalkan.
    kepala.addEventListener("focusout", (e) => {
      if (terbuka() && e.relatedTarget && !kepala.contains(e.relatedTarget)) aturMenu(false);
    });

    window.matchMedia("(max-width: 640px)").addEventListener("change", (e) => {
      if (!e.matches && terbuka()) aturMenu(false);
    });
  }

  /* ---------- Alas potong berskala ---------- */
  const matras = document.querySelector(".matras");
  const slider = document.getElementById("zoom");
  const keluaran = document.getElementById("skala-rasio");

  if (matras && slider && keluaran) {
    const tab = [...document.querySelectorAll('.adegan-pilih [role="tab"]')];
    const tombolMuat = document.querySelector('[data-zoom="muat"]');
    const tombolAsli = document.querySelector('[data-zoom="asli"]');

    const PX_PER_CM = 96 / 2.54; // 1 cm CSS
    const DASAR = 44; // tinggi strip bawah, sama dengan padding-bottom .deret
    const RUANG_LABEL = 84; // ruang untuk keterangan di atas benda tertinggi

    let penggaris;
    let tinggiMaks = 1;
    let sMuat = 1.6;
    let s = sMuat;

    // Setiap acara punya penggarisnya sendiri; skala "muat" mengikuti benda tertinggi di acara itu.
    const pakaiAdegan = (wadah) => {
      penggaris = wadah.querySelector(".penggaris");
      const benda = [...wadah.querySelectorAll(".benda")];
      tinggiMaks = Math.max(
        1,
        ...benda.map((el) => parseFloat(getComputedStyle(el).getPropertyValue("--h")) || 0)
      );
    };

    const hitungMuat = () => {
      const ruang = matras.clientHeight - DASAR - RUANG_LABEL;
      sMuat = Math.max(0.6, ruang / tinggiMaks);
    };

    const nilaiKeSkala = (v) => sMuat * Math.pow(PX_PER_CM / sMuat, v / 1000);

    const pilihLangkah = (minPx, pilihan) =>
      pilihan.find((cm) => cm * s >= minPx) ?? pilihan[pilihan.length - 1];

    const gambarPenggaris = () => {
      if (!penggaris) return;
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
      const lebar = () => Math.max(1, matras.scrollWidth);
      const tengah = (matras.scrollLeft + matras.clientWidth / 2) / lebar();
      slider.value = String(v);
      s = nilaiKeSkala(v);
      terapkan();
      matras.scrollLeft = keAwal ? 0 : tengah * lebar() - matras.clientWidth / 2;
    };

    slider.addEventListener("input", () => ubahSkala(Number(slider.value)));
    tombolMuat?.addEventListener("click", () => ubahSkala(0, { keAwal: true }));
    tombolAsli?.addEventListener("click", () => ubahSkala(1000, { keAwal: true }));

    // Pilihan acara (pola tab).
    const pilihTab = (t, { fokus = false } = {}) => {
      tab.forEach((x) => {
        const aktif = x === t;
        x.setAttribute("aria-selected", String(aktif));
        x.tabIndex = aktif ? 0 : -1;
        const panel = document.getElementById(x.getAttribute("aria-controls"));
        if (panel) panel.hidden = !aktif;
      });
      if (fokus) t.focus();
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) pakaiAdegan(panel);
      hitungMuat();
      ubahSkala(0, { keAwal: true });
    };

    tab.forEach((t, i) => {
      t.addEventListener("click", () => pilihTab(t));
      t.addEventListener("keydown", (e) => {
        const tujuan = {
          ArrowRight: (i + 1) % tab.length,
          ArrowLeft: (i - 1 + tab.length) % tab.length,
          Home: 0,
          End: tab.length - 1,
        }[e.key];
        if (tujuan === undefined) return;
        e.preventDefault();
        pilihTab(tab[tujuan], { fokus: true });
      });
    });

    // Tautan dari proyek ke acara tertentu di alas potong.
    document.addEventListener("click", (e) => {
      const tautan = e.target.closest("a[data-adegan]");
      if (!tautan) return;
      const t = tab.find((x) => x.getAttribute("aria-controls") === `adegan-${tautan.dataset.adegan}`);
      if (t && t.getAttribute("aria-selected") !== "true") pilihTab(t);
    });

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
      seret = { x: e.clientX, kiri: matras.scrollLeft };
      matras.setPointerCapture(e.pointerId);
    });
    matras.addEventListener("pointermove", (e) => {
      if (!seret) return;
      const dx = e.clientX - seret.x;
      if (Math.abs(dx) > 3) matras.classList.add("menyeret");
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

    pakaiAdegan(matras.querySelector(".adegan:not([hidden])") ?? matras);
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
      if (!tautan || !klikBiasa(e)) return;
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

  /* ---------- Video acara (Instagram, dimuat hanya saat dibuka) ---------- */
  const pemutar = document.querySelector(".pemutar");
  if (pemutar && typeof pemutar.showModal === "function") {
    const bingkai = pemutar.querySelector("iframe");
    const buka = pemutar.querySelector(".pemutar-buka");
    const tutup = pemutar.querySelector(".tutup");
    let asal = null;

    document.addEventListener("click", (e) => {
      const tautan = e.target.closest("a.video-tautan[data-ig]");
      if (!tautan || !klikBiasa(e)) return;
      e.preventDefault();
      bingkai.src = `https://www.instagram.com/p/${encodeURIComponent(tautan.dataset.ig)}/embed/`;
      bingkai.title = tautan.textContent.trim();
      buka.href = tautan.href;
      asal = tautan;
      pemutar.showModal();
      tutup.focus();
    });

    tutup.addEventListener("click", () => pemutar.close());
    pemutar.addEventListener("click", (e) => {
      if (e.target === pemutar || e.target.classList.contains("pemutar-isi")) pemutar.close();
    });
    pemutar.addEventListener("close", () => {
      bingkai.src = "about:blank"; // hentikan video
      asal?.focus();
    });
  }

  /* ---------- Plakat 3D ---------- */
  const panggung = document.querySelector(".plakat-panggung");
  const pilihan = [...document.querySelectorAll(".plakat-pilih")];

  if (panggung && pilihan.length) {
    const model = panggung.querySelector(".plakat-model");
    const bisa3D = window.CSS?.supports?.("transform-style", "preserve-3d");
    const angka = (teks = "") => teks.trim().split(/\s+/).map(Number);
    const namaPlakat = (btn) => btn.querySelector("b")?.textContent.trim() ?? "plakat";

    let aktif = pilihan.find((b) => b.getAttribute("aria-pressed") === "true") ?? pilihan[0];
    let ry = -26;
    let rx = -9;

    // Satu bidang gambar pada kedalaman tertentu.
    const bidang = (src, W, H, z, bawah, kelas = "lapis") => {
      const el = document.createElement("img");
      el.src = src;
      el.alt = "";
      el.draggable = false;
      el.decoding = "async";
      el.className = kelas;
      el.style.cssText = `width:${W}px;height:${H}px;left:${-W / 2}px;bottom:${bawah}px;transform:translateZ(${z}px)`;
      return el;
    };

    const jumlahLapis = (D) => Math.max(2, Math.min(64, Math.round(D / 1.4)));

    // Benda padat (alas bergambar): ketebalan dari tumpukan siluet, muka depan memakai gambar asli.
    const tebal = ({ depan, sisi, belakang }, W, H, D, bawah) => {
      const frag = document.createDocumentFragment();
      const n = jumlahLapis(D);
      for (let i = 0; i <= n; i++) {
        const z = -D / 2 + (D * i) / n;
        frag.append(bidang(i === n ? depan : i === 0 ? belakang : sisi, W, H, z, bawah, i === n ? "lapis muka" : "lapis"));
      }
      return frag;
    };

    // Akrilik bening yang dicetak UV di satu sisi. Tepinya dari tumpukan garis kontur.
    // Di muka depan ada tiga bidang yang nyaris berimpit, dari belakang ke depan:
    // tinta putih (hanya seluas area cetak), kaca tipis seluas bentuk potong, lalu cetakannya.
    // Dari depan cetakan menutupi semuanya; dari belakang tinta putih tampil di depan kaca.
    // Area kontur yang tidak dicetak tetap tembus pandang dari kedua sisi.
    const akrilik = ({ depan, sisi, tepi }, W, H, D, bawah) => {
      const frag = document.createDocumentFragment();
      const n = jumlahLapis(D);
      for (let i = 0; i <= n; i++) frag.append(bidang(tepi, W, H, -D / 2 + (D * i) / n, bawah, "lapis tepi"));
      frag.append(bidang(depan, W, H, D / 2 - 0.6, bawah, "lapis putih"));
      frag.append(bidang(sisi, W, H, D / 2 - 0.3, bawah, "lapis kaca"));
      frag.append(bidang(depan, W, H, D / 2, bawah, "lapis muka cetak"));
      return frag;
    };

    // Alas berbentuk balok.
    const balok = (W, H, D, bawah, warna) => {
      const k = document.createElement("div");
      k.className = "balok";
      k.style.cssText = `width:${W}px;height:${H}px;left:${-W / 2}px;bottom:${bawah}px;--warna:${warna}`;
      const sisi = [
        ["muka", W, H, `translateZ(${D / 2}px)`],
        ["belakang", W, H, `rotateY(180deg) translateZ(${D / 2}px)`],
        ["kiri", D, H, `rotateY(-90deg) translateZ(${W / 2}px)`],
        ["kanan", D, H, `rotateY(90deg) translateZ(${W / 2}px)`],
        ["atas", W, D, `rotateX(90deg) translateZ(${H / 2}px)`],
        ["bawah", W, D, `rotateX(-90deg) translateZ(${H / 2}px)`],
      ];
      for (const [nama, w, h, ubah] of sisi) {
        const f = document.createElement("span");
        f.className = `sisi ${nama}`;
        f.style.cssText = `width:${w}px;height:${h}px;left:${(W - w) / 2}px;top:${(H - h) / 2}px;transform:${ubah}`;
        k.append(f);
      }
      return k;
    };

    const putar = () => {
      model.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      const derajat = Math.round(((ry % 360) + 540) % 360 - 180);
      panggung.setAttribute("aria-valuenow", String(derajat));
      panggung.setAttribute("aria-valuetext", `${namaPlakat(aktif)}, diputar ${derajat} derajat`);
    };

    const bangun = () => {
      const d = aktif.dataset;
      const [w, h, t] = angka(d.ukuran);
      const alas = (d.alas ?? "")
        .split(";")
        .map((x) => angka(x))
        .filter((x) => x.length === 3 && x.every(Number.isFinite));

      const tinggiTotal = h + alas.reduce((a, [, ah]) => a + ah, 0);
      const lebarMaks = Math.max(w, ...alas.map(([aw]) => aw));
      const dalamMaks = Math.max(t, ...alas.map(([, , ad]) => ad));
      const k = Math.min(
        (panggung.clientHeight * 0.64) / tinggiTotal,
        (panggung.clientWidth * 0.6) / lebarMaks
      ); // px per cm

      const isi = [];
      const bayang = document.createElement("span");
      const bw = lebarMaks * k * 1.5;
      const bh = Math.max(dalamMaks * k * 2.4, 40);
      bayang.className = "bayang";
      bayang.style.cssText = `width:${bw}px;height:${bh}px;left:${-bw / 2}px;bottom:${-bh / 2}px`;
      isi.push(bayang);

      // Warna alas boleh satu untuk semua balok, atau satu per balok dipisah titik koma.
      const warnaAlas = (d.alasWarna || "#1d1c24").split(";").map((x) => x.trim());
      let y = 0;
      alas.forEach(([aw, ah, ad], i) => {
        if (d.alasDepan) {
          isi.push(tebal({ depan: d.alasDepan, sisi: d.alasSisi, belakang: d.alasSisi }, aw * k, ah * k, ad * k, y * k));
        } else {
          isi.push(balok(aw * k, ah * k, ad * k, y * k, warnaAlas[i] ?? warnaAlas[0]));
        }
        y += ah;
      });
      const D = Math.max(4, t * k);
      if (d.tepi) {
        isi.push(akrilik({ depan: d.depan, sisi: d.sisi, tepi: d.tepi }, w * k, h * k, D, y * k));
      } else {
        isi.push(tebal({ depan: d.depan, sisi: d.sisi, belakang: d.sisi }, w * k, h * k, D, y * k));
      }
      model.replaceChildren(...isi);
      putar();
    };

    const pilih = (btn) => {
      aktif = btn;
      pilihan.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (bisa3D) {
        bangun();
      } else {
        const diam = model.querySelector(".plakat-diam");
        const gambar = btn.querySelector("img");
        if (diam && gambar) {
          diam.src = btn.dataset.depan;
          diam.width = gambar.width;
          diam.height = gambar.height;
          diam.alt = namaPlakat(btn);
        }
      }
    };

    pilihan.forEach((b) => b.addEventListener("click", () => pilih(b)));

    // Tautan dari proyek ("Putar plakatnya dalam 3D").
    document.addEventListener("click", (e) => {
      const tautan = e.target.closest('a[href^="#plakat-"]');
      if (!tautan || !klikBiasa(e)) return;
      const btn = document.getElementById(tautan.getAttribute("href").slice(1));
      if (!btn || !pilihan.includes(btn)) return;
      e.preventDefault();
      pilih(btn);
      document.getElementById("plakat")?.scrollIntoView({ behavior: kurangiGerak.matches ? "auto" : "smooth" });
      history.replaceState(null, "", "#plakat");
    });

    if (bisa3D) {
      panggung.classList.add("aktif-3d");
      panggung.tabIndex = 0;
      panggung.setAttribute("role", "slider");
      panggung.setAttribute("aria-label", "Putar plakat");
      panggung.setAttribute("aria-valuemin", "-180");
      panggung.setAttribute("aria-valuemax", "180");

      // Diputar pelan bolak-balik sampai pengunjung menyentuhnya; berhenti saat tidak terlihat.
      let terlihat = false;
      let sentuhTerakhir = -Infinity;
      let arah = 1;
      let waktuLalu = 0;
      let raf = 0;
      const jeda = () => performance.now() - sentuhTerakhir < 5000;

      const langkah = (now) => {
        raf = 0;
        const dt = Math.min(64, now - (waktuLalu || now));
        waktuLalu = now;
        if (!jeda()) {
          ry = ((ry + 540) % 360) - 180;
          if (ry > 24) arah = -1;
          if (ry < -60) arah = 1;
          ry += arah * dt * 0.012;
          putar();
        }
        jalankan();
      };
      const jalankan = () => {
        if (!raf && terlihat && !kurangiGerak.matches) raf = requestAnimationFrame(langkah);
        if (!terlihat) waktuLalu = 0;
      };

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([e]) => {
          terlihat = e.isIntersecting;
          jalankan();
        }).observe(panggung);
      }

      let seret = null;
      panggung.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        seret = { x: e.clientX, y: e.clientY, ry, rx };
        panggung.setPointerCapture(e.pointerId);
        panggung.classList.add("memutar");
        sentuhTerakhir = performance.now();
      });
      panggung.addEventListener("pointermove", (e) => {
        if (!seret) return;
        ry = seret.ry + (e.clientX - seret.x) * 0.45;
        rx = Math.max(-34, Math.min(8, seret.rx - (e.clientY - seret.y) * 0.25));
        sentuhTerakhir = performance.now();
        putar();
      });
      const lepasPlakat = (e) => {
        if (!seret) return;
        seret = null;
        panggung.classList.remove("memutar");
        if (panggung.hasPointerCapture?.(e.pointerId)) panggung.releasePointerCapture(e.pointerId);
        sentuhTerakhir = performance.now();
      };
      panggung.addEventListener("pointerup", lepasPlakat);
      panggung.addEventListener("pointercancel", lepasPlakat);
      panggung.addEventListener("dragstart", (e) => e.preventDefault());

      panggung.addEventListener("keydown", (e) => {
        const ubah = {
          ArrowLeft: () => (ry -= 15),
          ArrowRight: () => (ry += 15),
          ArrowUp: () => (rx = Math.max(-34, rx - 5)),
          ArrowDown: () => (rx = Math.min(8, rx + 5)),
          Home: () => ((ry = -26), (rx = -9)),
        }[e.key];
        if (!ubah) return;
        e.preventDefault();
        ubah();
        sentuhTerakhir = performance.now();
        putar();
      });

      let tundaPlakat;
      let ukuranLalu = `${panggung.clientWidth}x${panggung.clientHeight}`;
      window.addEventListener("resize", () => {
        clearTimeout(tundaPlakat);
        tundaPlakat = setTimeout(() => {
          const ukuran = `${panggung.clientWidth}x${panggung.clientHeight}`;
          if (ukuran !== ukuranLalu) {
            ukuranLalu = ukuran;
            bangun();
          }
        }, 150);
      });

      kurangiGerak.addEventListener?.("change", jalankan);
      bangun();
    }
  }

  /* ---------- Pita bab ---------- */
  // Nama bab muncul di bawah kepala situs begitu judul babnya sudah lewat ke atas.
  // Pitanya sticky di dalam bab, jadi ia ikut hilang saat bab itu selesai.
  // Dicek tiap scroll (bukan IntersectionObserver) supaya lompatan jauh lewat menu tetap terbaca.
  const kepalaSitus = document.querySelector(".kepala");
  const daftarBab = [...document.querySelectorAll(".bab")]
    .map((b) => [b.querySelector(".bab-kepala"), b.querySelector(".bab-pita")])
    .filter(([kepala, pita]) => kepala && pita);

  if (daftarBab.length) {
    let antre = false;
    const perbaruiPita = () => {
      antre = false;
      const batas = kepalaSitus ? kepalaSitus.getBoundingClientRect().bottom : 0;
      for (const [kepala, pita] of daftarBab) {
        pita.classList.toggle("tampak", kepala.getBoundingClientRect().bottom < batas);
      }
    };
    window.addEventListener("scroll", () => {
      if (!antre) {
        antre = true;
        requestAnimationFrame(perbaruiPita);
      }
    }, { passive: true });
    window.addEventListener("resize", perbaruiPita);
    perbaruiPita();
  }
})();
