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

    // Tumpukan bidang tidak terlihat kalau dipandang tepat dari samping (luasnya nol), dan
    // dari dekat 90° tampak seperti duri. Bidang-bidang di bawah ini mengisinya dalam ±12° dari
    // tampak samping; kepekatannya diatur putar() lewat --samping.

    // Akrilik: satu bidang tegak di tengah, setebal D dan setinggi H, berwarna tepi akrilik.
    // Cincin konturnya memudar, karena dari samping pelat tipis memang tampak persegi panjang.
    const samping = (H, D, bawah) => {
      const el = document.createElement("span");
      el.className = "samping";
      el.style.cssText = `width:${D}px;height:${H}px;left:${-D / 2}px;bottom:${bawah}px;transform:rotateY(90deg)`;
      return el;
    };

    // Benda padat (alas bergambar): kotak W×H×D dari dua ujung dan atap, seperti sisi balok,
    // dengan warna polos seperti siluetnya (data-alas-warna). Hanya sisi yang menghadap kamera
    // yang tampil. Kotak ini menutupi tumpukan siluet di dalamnya, jadi tumpukannya tidak perlu
    // dipudarkan, dan alas tetap terlihat walau browser gagal menggambar kotaknya. Kotaknya 1 px
    // lebih besar supaya tepi siluet yang menyentuh bingkai gambar tidak berebut tampil dengannya.
    // Warnanya sengaja polos: gambar siluet yang diperbesar jauh digambar memudar di tepinya.
    const kotakSamping = (warna, W, H, D, bawah) => {
      return [
        ["ujung", D, H, bawah, `rotateY(-90deg) translateZ(${W / 2 + 1}px)`],
        ["ujung", D, H, bawah, `rotateY(90deg) translateZ(${W / 2 + 1}px)`],
        ["atap", W, D, bawah + H / 2 - D / 2, `rotateX(90deg) translateZ(${H / 2 + 1}px)`],
      ].map(([kelas, w, h, b, ubah]) => {
        const el = document.createElement("span");
        el.className = `samping ${kelas}`;
        el.style.cssText = `width:${w}px;height:${h}px;left:${-w / 2}px;bottom:${b}px;transform:${ubah};background:${warna}`;
        return el;
      });
    };

    // Benda padat (alas bergambar): ketebalan dari tumpukan siluet, muka depan memakai gambar asli.
    const tebal = ({ depan, sisi, belakang }, W, H, D, bawah, warna) => {
      const frag = document.createDocumentFragment();
      const n = jumlahLapis(D);
      for (let i = 0; i <= n; i++) {
        const z = -D / 2 + (D * i) / n;
        frag.append(bidang(i === n ? depan : i === 0 ? belakang : sisi, W, H, z, bawah, i === n ? "lapis muka" : "lapis"));
      }
      frag.append(...kotakSamping(warna, W, H, D, bawah));
      return frag;
    };

    // Akrilik bening yang dicetak UV di satu sisi. Tepinya dari tumpukan garis kontur.
    // Di muka depan ada tiga bidang yang nyaris berimpit, dari belakang ke depan:
    // tinta putih (hanya seluas area cetak), kaca tipis seluas bentuk potong, lalu cetakannya.
    // Dari depan cetakan menutupi semuanya; dari belakang tinta putih tampil di depan kaca.
    // Area kontur yang tidak dicetak tetap tembus pandang dari kedua sisi.
    // Tanpa depan (pelat bening polos di plakat berlapis), hanya tepi dan kaca yang digambar.
    const akrilik = ({ depan, sisi, tepi }, W, H, D, bawah) => {
      const frag = document.createDocumentFragment();
      const n = jumlahLapis(D);
      for (let i = 0; i <= n; i++) frag.append(bidang(tepi, W, H, -D / 2 + (D * i) / n, bawah, "lapis tepi"));
      frag.append(samping(H, D, bawah));
      if (depan) frag.append(bidang(depan, W, H, D / 2 - 0.6, bawah, "lapis putih"));
      frag.append(bidang(sisi, W, H, D / 2 - 0.3, bawah, "lapis kaca"));
      if (depan) frag.append(bidang(depan, W, H, D / 2, bawah, "lapis muka cetak"));
      return frag;
    };

    // Warna hex digelapkan sebanyak f (0..1), untuk tepi pelat berwarna.
    const gelapkan = (hex, f) => {
      let h = String(hex || "").trim().replace(/^#/, "");
      if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, "$&$&");
      if (!/^[0-9a-f]{6}$/i.test(h)) return "#4a4a4a";
      const [r, g, b] = [0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - f)));
      return `rgb(${r},${g},${b})`;
    };

    // Pelat pejal di plakat berlapis: akrilik berwarna (bahan "warna") atau cermin emas/perak
    // (bahan "cermin"). Ketebalannya dari tumpukan siluet berwarna; yang di tengah diredupkan
    // supaya tepinya lebih gelap dari mukanya. Muka depannya cetakan kalau ada. Cermin diberi
    // kilap yang menyala saat mukanya menghadap cahaya (--kilap dari putar()). e = celah kecil
    // supaya bidangnya tidak berimpit dengan pelat tetangga.
    const pejal = (l, W, H, D, e) => {
      const frag = document.createDocumentFragment();
      const cermin = l.bahan === "cermin";
      const belakang = -D / 2 + e;
      const depan = D / 2 - e;
      const ujung = l.depan ? depan - 0.3 : depan;
      const n = jumlahLapis(D);
      for (let i = 0; i <= n; i++) {
        const kelas = i === n ? "lapis" : i === 0 ? (cermin ? "lapis punggung-cermin" : "lapis") : "lapis redup";
        frag.append(bidang(l.sisi, W, H, belakang + ((ujung - belakang) * i) / n, 0, kelas));
      }
      if (l.depan) frag.append(bidang(l.depan, W, H, depan, 0, "lapis muka cetak"));
      if (cermin) frag.append(bidang(l.depan || l.sisi, W, H, depan + e / 2, 0, "lapis kilap"));
      const sisi = samping(H, D, 0);
      sisi.style.setProperty("--tepi-lapis", gelapkan(l.warna, cermin ? 0.45 : 0.22));
      frag.append(sisi);
      return frag;
    };

    // Plakat berlapis (sandwich): beberapa pelat ditumpuk rapat dari depan ke belakang, masing-
    // masing dengan bahan, tebal, letak, dan gambarnya sendiri. Tiap pelat dibangun di wadah
    // .pelat yang digeser ke letak dan kedalamannya, jadi akrilik() dan pejal() memakai koordinat
    // pelat itu sendiri. letak dan ukuran (cm) diukur dari kiri-atas bingkai bersama W × H.
    const berlapis = (lapis, k, W, H, bawah) => {
      const frag = document.createDocumentFragment();
      const tebalPx = lapis.map((l) => Math.max(2, (angka(l.tebal)[0] || 0.3) * k));
      let z = tebalPx.reduce((a, b) => a + b, 0) / 2; // muka depan pelat yang sedang dibangun
      lapis.forEach((l, i) => {
        const D = tebalPx[i];
        const [x = 0, y = 0] = angka(l.letak);
        const [lw, lh] = angka(l.ukuran);
        const w = lw > 0 ? lw * k : W;
        const h = lh > 0 ? lh * k : H;
        const pelat = document.createElement("div");
        pelat.className = "pelat";
        pelat.style.cssText = `left:${-W / 2 + x * k + w / 2}px;bottom:${bawah + H - y * k - h}px;transform:translateZ(${z - D / 2}px)`;
        z -= D;
        const e = Math.min(0.25, D * 0.1);
        if ((l.bahan || "bening") === "bening") {
          pelat.append(akrilik({ depan: l.depan, sisi: l.sisi, tepi: l.tepi || l.sisi }, w, h, D - 2 * e, 0));
        } else {
          pelat.append(pejal(l, w, h, D, e));
        }
        frag.append(pelat);
      });
      return frag;
    };

    // Alas berbentuk balok. warna "bening" = balok akrilik bening (alas kristal).
    // Wa = lebar atas: kalau berbeda dari W, balok menjadi trapesium dilihat dari depan (kedua
    // ujungnya miring). Muka depan dan belakang dipotong clip-path, ujungnya bidang miring.
    const balok = (W, H, D, bawah, warna, Wa = W) => {
      const k = document.createElement("div");
      const bening = warna === "bening";
      k.className = bening ? "balok bening" : "balok";
      k.style.cssText = `width:${W}px;height:${H}px;left:${-W / 2}px;bottom:${bawah}px;--warna:${bening ? "transparent" : warna}`;
      const masuk = (W - Wa) / 2; // seberapa jauh tepi atas masuk dari tepi bawah, tiap sisi
      const miring = Math.atan2(masuk, H);
      const panjang = Math.hypot(H, masuk);
      const geser = (W + Wa) / 4; // jarak tengah bidang ujung dari tengah balok
      const lebar = Math.max(W, Wa);
      const sisi = [
        ["muka", lebar, H, `translateZ(${D / 2}px)`],
        ["belakang", lebar, H, `rotateY(180deg) translateZ(${D / 2}px)`],
        ["kiri", D, panjang, `translateX(${-geser}px) rotateZ(${miring}rad) rotateY(-90deg)`],
        ["kanan", D, panjang, `translateX(${geser}px) rotateZ(${-miring}rad) rotateY(90deg)`],
        ["atas", Wa, D, `rotateX(90deg) translateZ(${H / 2}px)`],
        ["bawah", W, D, `rotateX(-90deg) translateZ(${H / 2}px)`],
      ];
      for (const [nama, w, h, ubah] of sisi) {
        const f = document.createElement("span");
        f.className = `sisi ${nama}`;
        f.style.cssText = `width:${w}px;height:${h}px;left:${(W - w) / 2}px;top:${(H - h) / 2}px;transform:${ubah}`;
        if (masuk && (nama === "muka" || nama === "belakang")) {
          const p = (x) => `${((x / lebar) * 100).toFixed(3)}%`;
          f.style.clipPath = `polygon(${p((lebar - Wa) / 2)} 0, ${p((lebar + Wa) / 2)} 0, ${p((lebar + W) / 2)} 100%, ${p((lebar - W) / 2)} 100%)`;
        }
        k.append(f);
      }
      return k;
    };

    const putar = () => {
      model.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      // bidang samping muncul hanya dalam ±12° dari tampak samping
      const miring = Math.abs(Math.sin((ry * Math.PI) / 180));
      model.style.setProperty("--samping", String(Math.max(0, Math.min(1, (miring - 0.978) / 0.02))));
      // kilap pelat cermin: menyala saat mukanya menghadap cahaya di kanan depan (sekitar 18°)
      const hadap = Math.max(0, Math.cos(((ry - 18) * Math.PI) / 180));
      model.style.setProperty("--kilap", (0.6 * hadap ** 14).toFixed(3));
      const derajat = Math.round(((ry % 360) + 540) % 360 - 180);
      panggung.setAttribute("aria-valuenow", String(derajat));
      panggung.setAttribute("aria-valuetext", `${namaPlakat(aktif)}, diputar ${derajat} derajat`);
    };

    const bangun = () => {
      const d = aktif.dataset;
      // plakat berlapis: satu span.plakat-lapis per pelat, dari depan ke belakang
      const lapis = [...aktif.querySelectorAll(":scope > .plakat-lapis")].map((el) => ({ ...el.dataset })).filter((l) => l.sisi);
      const [w, h, t0 = 0.5] = angka(d.ukuran);
      const t = lapis.length ? lapis.reduce((a, l) => a + (angka(l.tebal)[0] || 0.3), 0) : t0;
      // balok alas: "L T D" atau "L T D LEBAR-ATAS" (trapesium)
      const alas = (d.alas ?? "")
        .split(";")
        .map((x) => angka(x))
        .filter((x) => (x.length === 3 || x.length === 4) && x.every(Number.isFinite));
      // kaki plakat yang masuk ke celah alas, dalam cm
      const benam = alas.length ? Math.max(0, Number(d.benam) || 0) : 0;

      const tinggiTotal = h - benam + alas.reduce((a, [, ah]) => a + ah, 0);
      const lebarMaks = Math.max(w, ...alas.map(([aw, , , at = 0]) => Math.max(aw, at)));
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
      // "bening" = balok akrilik bening.
      const warnaAlas = (d.alasWarna || "#1d1c24").split(";").map((x) => x.trim());
      let y = 0;
      alas.forEach(([aw, ah, ad, at], i) => {
        if (d.alasDepan) {
          isi.push(tebal({ depan: d.alasDepan, sisi: d.alasSisi, belakang: d.alasSisi }, aw * k, ah * k, ad * k, y * k, warnaAlas[i] ?? warnaAlas[0]));
        } else {
          isi.push(balok(aw * k, ah * k, ad * k, y * k, warnaAlas[i] ?? warnaAlas[0], at > 0 ? at * k : aw * k));
        }
        y += ah;
      });
      const D = Math.max(4, t * k);
      const bawah = (y - benam) * k;
      if (lapis.length) {
        isi.push(berlapis(lapis, k, w * k, h * k, bawah));
      } else if (d.tepi) {
        isi.push(akrilik({ depan: d.depan, sisi: d.sisi, tepi: d.tepi }, w * k, h * k, D, bawah));
      } else {
        isi.push(tebal({ depan: d.depan, sisi: d.sisi, belakang: d.sisi }, w * k, h * k, D, bawah, "#c9e4df"));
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

  /* ---------- Gerak ---------- */
  // Setiap jenis karya muncul dengan caranya sendiri, dan sebagian gerak menanggapi kursor, ketukan,
  // dan kecepatan gulir. Semuanya dimatikan kalau pengunjung meminta gerak dikurangi.
  const bolehGerak = !kurangiGerak.matches;
  const mouseHalus = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const akar = document.documentElement;
  const batasi = (n, min, maks) => Math.min(maks, Math.max(min, n));

  // Pegas kecil untuk gerak yang memantul lalu tenang (warna headline, gantungan kunci).
  const buatPegas = (kaku, redam, terapkan, batas = Infinity) => {
    let x = 0;
    let v = 0;
    let jalan = false;
    const langkah = () => {
      v = (v - kaku * x) * redam;
      x = batasi(x + v, -batas, batas);
      if (Math.abs(x) < 0.02 && Math.abs(v) < 0.02) {
        x = v = 0;
        jalan = false;
        terapkan(0);
        return;
      }
      terapkan(x);
      requestAnimationFrame(langkah);
    };
    return (dorong) => {
      v += dorong;
      if (!jalan) {
        jalan = true;
        requestAnimationFrame(langkah);
      }
    };
  };

  // Pengamat yang memakai jendela halaman ini sendiri, juga saat situs dibuka di dalam iframe.
  const amati = (panggil, opsi = {}) => {
    try {
      return new IntersectionObserver(panggil, { root: document, ...opsi });
    } catch {
      return new IntersectionObserver(panggil, opsi);
    }
  };

  // Headline: tiap huruf jadi span supaya bisa dirapatkan satu per satu seperti huruf spanduk.
  const judul = document.querySelector(".nama");
  if (judul) {
    judul.setAttribute("aria-label", judul.textContent.trim());
    let i = 0;
    for (const kata of judul.children) {
      kata.setAttribute("aria-hidden", "true");
      kata.innerHTML = [...kata.textContent]
        .map((h) => `<span class="huruf" style="--i:${i++}">${h}</span>`)
        .join("");
    }
    const huruf = [...judul.querySelectorAll(".huruf")];
    const pembuka = judul.closest(".pembuka") ?? judul;

    if (!bolehGerak) {
      judul.classList.add("siap");
    } else {
      huruf[huruf.length - 1].addEventListener("animationend", () => judul.classList.add("siap"), { once: true });

      // Pelat cyan dan magenta meleset mengikuti kecepatan kursor dan gulir, lalu kembali register.
      let rx = 0;
      let ry = 0;
      const pasangMeleset = () => {
        judul.style.setProperty("--rx", rx.toFixed(2));
        judul.style.setProperty("--ry", ry.toFixed(2));
        judul.classList.toggle("meleset", Math.abs(rx) + Math.abs(ry) > 0.05);
      };
      const melesetX = buatPegas(0.09, 0.8, (n) => ((rx = n), pasangMeleset()), 12);
      const melesetY = buatPegas(0.09, 0.8, (n) => ((ry = n), pasangMeleset()), 12);
      let titikAkhir = null;
      pembuka.addEventListener("pointermove", (e) => {
        if (titikAkhir && judul.classList.contains("siap")) {
          melesetX(batasi((titikAkhir[0] - e.clientX) * 0.045, -3, 3));
          melesetY(batasi((titikAkhir[1] - e.clientY) * 0.045, -3, 3));
        }
        titikAkhir = [e.clientX, e.clientY];
      });
      pembuka.addEventListener("pointerleave", () => (titikAkhir = null));
      let gulirAkhir = scrollY;
      window.addEventListener("scroll", () => {
        const d = scrollY - gulirAkhir;
        gulirAkhir = scrollY;
        if (judul.classList.contains("siap") && judul.getBoundingClientRect().bottom > 0) {
          melesetY(batasi(d * 0.03, -3, 3));
        }
      }, { passive: true });

      // Mouse: huruf di dekat kursor menipis, seperti tinta yang terangkat.
      if (mouseHalus) {
        let pusat = [];
        let antreHuruf = false;
        let kursorHuruf = null;
        const ukurHuruf = () => {
          pusat = huruf.map((el) => {
            const r = el.getBoundingClientRect();
            return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY];
          });
        };
        judul.addEventListener("animationend", ukurHuruf);
        const gambarHuruf = () => {
          antreHuruf = false;
          if (!kursorHuruf || !judul.classList.contains("siap")) return;
          if (pusat.length !== huruf.length) ukurHuruf();
          const jangkau = parseFloat(getComputedStyle(judul).fontSize) * 1.1;
          huruf.forEach((el, n) => {
            const d = Math.hypot(pusat[n][0] - kursorHuruf[0], pusat[n][1] - kursorHuruf[1]);
            const f = Math.max(0, 1 - (d / jangkau) ** 2);
            el.style.fontVariationSettings = f
              ? `"wdth" ${(62 + 10 * f).toFixed(1)}, "wght" ${Math.round(800 - 520 * f)}`
              : "";
          });
        };
        pembuka.addEventListener("pointerenter", ukurHuruf);
        pembuka.addEventListener("pointermove", (e) => {
          kursorHuruf = [e.pageX, e.pageY];
          if (!antreHuruf) {
            antreHuruf = true;
            requestAnimationFrame(gambarHuruf);
          }
        });
        pembuka.addEventListener("pointerleave", () => {
          kursorHuruf = null;
          huruf.forEach((el) => (el.style.fontVariationSettings = ""));
        });
        window.addEventListener("resize", ukurHuruf);
      }

      // Klik atau ketuk headline: gelombang tipis-tebal dari kiri ke kanan, pelatnya ikut terguncang.
      judul.addEventListener("click", () => {
        if (!judul.classList.contains("siap")) return;
        judul.classList.remove("gelombang");
        void judul.offsetWidth;
        judul.classList.add("gelombang");
        melesetX(2.5);
        melesetY(-1.5);
      });
      huruf[huruf.length - 1].addEventListener("animationend", (e) => {
        if (e.animationName === "huruf-gelombang") judul.classList.remove("gelombang");
      });
    }
  }

  // Alas potong: garis ukur lebar dan tinggi tiap benda. Tampil saat disorot, atau diketuk di layar sentuh.
  const alas = document.querySelector(".matras");
  if (alas) {
    const cm = (n) => `${String(Math.round(parseFloat(n) * 10) / 10).replace(".", ",")} cm`;
    alas.querySelectorAll(".benda").forEach((b) => {
      const w = b.style.getPropertyValue("--w");
      const h = b.style.getPropertyValue("--h");
      if (!w || !h || !b.querySelector(":scope > .rupa")) return;
      b.insertAdjacentHTML(
        "beforeend",
        `<span class="ukur ukur-l" aria-hidden="true"><i>${cm(w)}</i></span>` +
          `<span class="ukur ukur-t" aria-hidden="true"><i>${cm(h)}</i></span>`
      );
    });
    alas.addEventListener("click", (e) => {
      if (e.pointerType === "mouse") return;
      const rupa = e.target.closest(".benda > .rupa");
      const benda = rupa?.parentElement;
      alas.querySelectorAll(".benda.ukur-on").forEach((b) => b !== benda && b.classList.remove("ukur-on"));
      benda?.classList.toggle("ukur-on");
    });
  }

  if (bolehGerak && "IntersectionObserver" in window) {
    const beri = (pilih, gerak) =>
      document.querySelectorAll(pilih).forEach((el) => {
        if (!el.dataset.gerak) el.dataset.gerak = gerak;
      });
    const urutkan = (anak) => [...anak].forEach((el, n) => el.style.setProperty("--n", n));

    // Gambar: cara munculnya mengikuti bentuk cetakannya.
    const jenisGambar = (fig) => {
      const img = fig.querySelector("img");
      const r = img ? +img.getAttribute("width") / +img.getAttribute("height") || 1.5 : 1.5;
      return r >= 2.2 ? "gulung" : r >= 1.15 ? "geser" : r >= 0.85 ? "tempel" : r >= 0.5 ? "balik" : "tarik";
    };
    document.querySelectorAll(".pasfoto, .tentang-foto").forEach((fig) => {
      fig.dataset.gerak = "tempel";
      fig.classList.add("masuk-gambar");
      fig.style.setProperty("--putar", "-5deg");
    });
    const kelompok = document.querySelectorAll(".proyek-gambar, .proses-logo, .sss-foto, .studi > li");
    kelompok.forEach((k) =>
      k.querySelectorAll(":scope > figure").forEach((fig, n) => {
        fig.dataset.gerak = jenisGambar(fig);
        fig.classList.add("masuk-gambar");
        const arah = n % 2 ? -1 : 1;
        fig.style.setProperty("--arah", arah);
        fig.style.setProperty("--putar", `${arah * (3 + ((n * 5) % 4))}deg`);
      })
    );
    document.querySelectorAll(".plakat-bingkai").forEach((el) => {
      el.dataset.gerak = "naik";
      el.classList.add("masuk-gambar");
    });
    beri(".lembar-logo > figure", "konstruksi");

    // Judul bagian dirol tinta; teksnya dibungkus supaya rolnya mengikuti tiap baris.
    document.querySelectorAll(".judul-bagian").forEach((h) => {
      const isi = document.createElement("span");
      isi.className = "judul-isi";
      isi.append(...h.childNodes);
      h.append(isi);
      h.dataset.gerak = "rol";
    });
    beri(".pengantar-bagian", "fokus");

    // Judul proyek: dipecah per kata supaya kata-katanya naik bergiliran.
    document.querySelectorAll(".proyek-teks h4").forEach((h) => {
      const kata = h.textContent.trim().split(/\s+/);
      h.textContent = "";
      kata.forEach((k, n) => {
        if (n) h.append(" ");
        const s = document.createElement("span");
        s.className = "kata";
        s.style.setProperty("--k", n);
        s.textContent = k;
        h.append(s);
      });
      h.classList.add("kata-pecah");
    });
    document.querySelectorAll(".proyek-teks, .studi .isi, .sss-teks, .kontak-besar").forEach((el) => {
      el.dataset.gerak = "susun";
      urutkan([...el.children].filter((a) => !a.classList.contains("kata-pecah")));
    });
    document.querySelectorAll(".bab-daftar, .plakat-daftar").forEach((el) => {
      el.dataset.gerak = "deret";
      urutkan(el.children);
    });
    beri(".studi .waktu, .tentang-isi > p, .kontak-lain", "naik");

    // Pembatas bab: nomornya diganti kolom angka yang berputar seperti nomorator.
    document.querySelectorAll(".bab-kepala").forEach((kepalaBab) => {
      kepalaBab.dataset.gerak = "bab";
      urutkan([...kepalaBab.children].filter((a) => !a.classList.contains("bab-urut")));
      const nomor = kepalaBab.querySelector(".bab-urut");
      const teks = nomor?.firstChild;
      if (!teks || teks.nodeType !== Node.TEXT_NODE) return;
      const angka = teks.textContent.trim();
      const bacaan = document.createElement("span");
      bacaan.className = "sr-saja";
      bacaan.textContent = angka;
      const putar = document.createElement("span");
      putar.setAttribute("aria-hidden", "true");
      [...angka].forEach((d, j) => {
        const kolom = document.createElement("span");
        kolom.className = "angka";
        const isi = document.createElement("span");
        isi.style.setProperty("--k", 10 + +d);
        isi.style.setProperty("--j", j);
        isi.textContent = Array.from({ length: 11 + +d }, (_, n) => n % 10).join("\n");
        kolom.append(isi);
        putar.append(kolom);
      });
      teks.replaceWith(bacaan, putar);
    });

    const pengamat = amati(
      (entri) => {
        let n = 0;
        for (const e of entri) {
          if (!e.isIntersecting) continue;
          // Yang muncul bersamaan diberi jeda berurutan.
          e.target.style.setProperty("--tunda", `${Math.min(n++, 4) * 80}ms`);
          e.target.classList.add("tampil");
          pengamat.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll("[data-gerak]").forEach((el) => pengamat.observe(el));

    // Alas potong: bidang-bidang didirikan satu per satu saat alas terlihat dan setiap kali acara diganti.
    if (alas) {
      alas.querySelectorAll(".adegan").forEach((adegan) =>
        adegan.querySelectorAll(".benda").forEach((b, k) => b.style.setProperty("--n", k))
      );
      alas.classList.add("siap-naik");
      const naikkan = () => {
        const adegan = alas.querySelector(".adegan:not([hidden])");
        if (!adegan) return;
        alas.querySelectorAll(".adegan.naik").forEach((a) => a.classList.remove("naik"));
        void adegan.offsetWidth;
        adegan.classList.add("naik");
      };
      let alasTerlihat = false;
      amati(([e]) => {
        if (e.isIntersecting && !alasTerlihat) {
          alasTerlihat = true;
          naikkan();
        }
      }, { threshold: 0.25 }).observe(alas);
      new MutationObserver(() => alasTerlihat && naikkan()).observe(alas, {
        subtree: true,
        attributes: true,
        attributeFilter: ["hidden"],
      });
    }

    // Linimasa: baris yang sudah dilewati garis tengah layar diberi garis biru.
    const baris = [...document.querySelectorAll(".linimasa li")];
    if (baris.length) {
      let antreLini = false;
      const perbaruiLini = () => {
        antreLini = false;
        const garis = innerHeight * 0.6;
        baris.forEach((li) => li.classList.toggle("lewat", li.getBoundingClientRect().top < garis));
      };
      window.addEventListener("scroll", () => {
        if (!antreLini) {
          antreLini = true;
          requestAnimationFrame(perbaruiLini);
        }
      }, { passive: true });
      perbaruiLini();
    }

    // Second Shift Studio: logonya digantung seperti gantungan kunci; diayun kursor atau ketukan.
    const logoSss = document.querySelector(".sss-teks .logo-sss");
    if (logoSss) {
      const gantung = document.createElement("span");
      gantung.className = "gantungan";
      logoSss.replaceWith(gantung);
      gantung.append(logoSss);
      const ayun = buatPegas(0.025, 0.985, (a) => gantung.style.setProperty("--ayun", a.toFixed(2)), 28);
      gantung.addEventListener("pointermove", (e) => {
        if (e.pointerType === "mouse") ayun(batasi(e.movementX * 0.04, -1.2, 1.2));
      });
      gantung.addEventListener("click", () => ayun(Math.random() < 0.5 ? -2.4 : 2.4));
      amati(([e], o) => {
        if (!e.isIntersecting) return;
        setTimeout(() => ayun(1.8), 500);
        o.disconnect();
      }, { threshold: 0.9 }).observe(gantung);
    }

    // Pita berjalan: lajunya mengikuti kecepatan gulir, arahnya mengikuti arah gulir, melambat saat disorot.
    const pita = document.querySelector(".pita-jalan");
    if (pita) {
      const isi = pita.querySelector(".pita-isi");
      const grup = isi.firstElementChild;
      for (let n = 0; n < 3; n++) isi.append(grup.cloneNode(true));
      let lebar = grup.offsetWidth;
      const ukurPita = () => (lebar = grup.offsetWidth);
      window.addEventListener("resize", ukurPita);
      document.fonts?.ready.then(ukurPita);
      let x = 0;
      let laju = 0;
      let arah = 1;
      let dorong = 0;
      let lambat = false;
      let terlihat = false;
      let raf = 0;
      const langkah = () => {
        dorong *= 0.92;
        const target = arah * (lambat ? 0.25 : 1) * 0.9 + dorong;
        laju += (target - laju) * 0.08;
        x -= laju;
        if (lebar) x = ((x % lebar) - lebar) % lebar;
        const miring = batasi(-dorong * 1.4, -10, 10);
        isi.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) skewX(${miring.toFixed(2)}deg)`;
        raf = terlihat ? requestAnimationFrame(langkah) : 0;
      };
      let gulirPita = scrollY;
      window.addEventListener("scroll", () => {
        const d = scrollY - gulirPita;
        gulirPita = scrollY;
        if (!terlihat || !d) return;
        arah = Math.sign(d);
        dorong = batasi(dorong + d * 0.12, -24, 24);
      }, { passive: true });
      pita.addEventListener("pointerenter", () => (lambat = true));
      pita.addEventListener("pointerleave", () => (lambat = false));
      amati(([e]) => {
        terlihat = e.isIntersecting;
        if (terlihat && !raf) raf = requestAnimationFrame(langkah);
      }).observe(pita);
    }
  }

  if (bolehGerak && mouseHalus) {
    // Tautan kontak: hurufnya berombak saat disorot.
    document.querySelectorAll(".kontak-besar a").forEach((a) => {
      const teks = a.textContent.trim();
      a.setAttribute("aria-label", teks);
      a.textContent = "";
      let i = 0;
      teks.split(" ").forEach((kata, n) => {
        if (n) a.append(" ");
        const k = document.createElement("span");
        k.className = "kata-k";
        for (const h of kata) {
          const s = document.createElement("span");
          s.className = "huruf-k";
          s.style.setProperty("--i", i++);
          s.textContent = h;
          k.append(s);
        }
        a.append(k);
      });
      a.addEventListener("pointerenter", () => {
        a.classList.remove("ombak");
        void a.offsetWidth;
        a.classList.add("ombak");
      });
    });

    // Tombol dan tautan kontak tertarik sedikit ke arah kursor.
    document.querySelectorAll(".tombol, .kontak-besar a").forEach((el) => {
      el.classList.add("magnet");
      let gx = 0;
      let gy = 0;
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left - gx + r.width / 2)) / r.width;
        const y = (e.clientY - (r.top - gy + r.height / 2)) / r.height;
        gx = x * Math.min(16, r.width * 0.1);
        gy = y * 10;
        el.style.translate = `${gx.toFixed(1)}px ${gy.toFixed(1)}px`;
      });
      el.addEventListener("pointerleave", () => {
        gx = gy = 0;
        el.style.translate = "";
      });
    });

    // Kursor tanda register yang mengikuti mouse dan memberi tahu apa yang bisa dilakukan.
    const kursor = document.createElement("div");
    kursor.className = "kursor";
    kursor.setAttribute("aria-hidden", "true");
    kursor.innerHTML = '<span class="kursor-label"></span>';
    document.body.append(kursor);
    const label = kursor.firstElementChild;
    let tx = 0;
    let ty = 0;
    let kx = 0;
    let ky = 0;
    let adaKursor = false;
    let jalanKursor = false;
    const gerakKursor = () => {
      kx += (tx - kx) * 0.3;
      ky += (ty - ky) * 0.3;
      kursor.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0)`;
      jalanKursor = Math.abs(tx - kx) + Math.abs(ty - ky) > 0.2;
      if (jalanKursor) requestAnimationFrame(gerakKursor);
    };
    const konteks = (t) => {
      if (!t || t.closest("dialog")) return null;
      let el;
      if ((el = t.closest("a.perbesar"))) return ["Lihat", el];
      if ((el = t.closest(".nama.siap"))) return ["Klik", el];
      if ((el = t.closest(".gantungan"))) return ["Ayun", el];
      if ((el = t.closest(".plakat-panggung.aktif-3d"))) return ["Putar", el];
      if ((el = t.closest(".matras")) && el.scrollWidth > el.clientWidth + 4) return ["Seret", el];
      if (t.closest("a, button, [role='tab'], input, label, summary")) return ["", "tautan"];
      return ["", null];
    };
    const perbaruiKursor = (t) => {
      const k = konteks(t);
      kursor.classList.toggle("ada", !!k);
      if (!k) {
        akar.classList.remove("kursor-sembunyi");
        return;
      }
      const [teks, el] = k;
      kursor.classList.toggle("label", !!teks);
      kursor.classList.toggle("tautan", el === "tautan");
      if (teks) {
        label.textContent = teks;
        kursor.dataset.warna = el.closest(".skala, .sss") ? "kuning" : "";
      }
      akar.classList.toggle("kursor-sembunyi", !!teks);
    };

    // Gambar yang bisa diperbesar miring mengikuti kursor, dengan kilap di titik kursor.
    const bisaMiring = "a.perbesar, .pasfoto .potong, .tentang-foto .potong";
    let miring = null;
    let kotak = null;
    const lepasMiring = () => {
      miring?.classList.remove("miring");
      miring = kotak = null;
    };
    const aturMiring = (t, px, py) => {
      const el = t?.closest(bisaMiring) ?? null;
      if (!el) return lepasMiring();
      if (el !== miring) {
        lepasMiring();
        miring = el;
        const r = el.getBoundingClientRect();
        kotak = { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
      }
      const mx = batasi((px - kotak.x) / kotak.w, 0, 1);
      const my = batasi((py - kotak.y) / kotak.h, 0, 1);
      const maks = batasi(2200 / kotak.w, 2.5, 9);
      el.style.setProperty("--miring-x", ((0.5 - my) * 2 * maks).toFixed(2));
      el.style.setProperty("--miring-y", ((mx - 0.5) * 2 * maks).toFixed(2));
      el.style.setProperty("--sorot-x", `${(mx * 100).toFixed(1)}%`);
      el.style.setProperty("--sorot-y", `${(my * 100).toFixed(1)}%`);
      el.classList.add("miring");
    };

    let antreKursor = false;
    let sasaran = null;
    const olah = () => {
      antreKursor = false;
      if (!adaKursor) return;
      perbaruiKursor(sasaran);
      aturMiring(sasaran, tx + scrollX, ty + scrollY);
    };
    const antre = () => {
      if (!antreKursor) {
        antreKursor = true;
        requestAnimationFrame(olah);
      }
    };
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!adaKursor) {
        // Muncul langsung di posisi kursor, tidak terbang dari pojok.
        kx = tx;
        ky = ty;
        adaKursor = true;
      }
      sasaran = e.target;
      if (!jalanKursor) {
        jalanKursor = true;
        requestAnimationFrame(gerakKursor);
      }
      antre();
    }, { passive: true });
    // Saat digulir tanpa menggerakkan mouse, benda di bawah kursor berganti.
    window.addEventListener("scroll", () => {
      if (!adaKursor) return;
      sasaran = document.elementFromPoint(tx, ty);
      antre();
    }, { passive: true });
    const sembunyikan = () => {
      adaKursor = false;
      kursor.classList.remove("ada");
      akar.classList.remove("kursor-sembunyi");
      lepasMiring();
    };
    document.addEventListener("pointerout", (e) => {
      if (!e.relatedTarget && e.pointerType === "mouse") sembunyikan();
    });
    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return sembunyikan();
      kursor.classList.add("tekan");
    });
    document.addEventListener("pointerup", () => kursor.classList.remove("tekan"));
    // Lightbox dibuka atau ditutup: tanyakan lagi apa yang ada di bawah kursor.
    document.addEventListener("click", () => setTimeout(() => {
      if (!adaKursor) return;
      sasaran = document.elementFromPoint(tx, ty);
      antre();
    }, 0));
  }

  // Garis biru tipis di bawah kepala situs menunjukkan seberapa jauh halaman sudah dibaca.
  if (kepalaSitus) {
    let antreGulir = false;
    const perbaruiGulir = () => {
      antreGulir = false;
      const jarak = document.documentElement.scrollHeight - innerHeight;
      kepalaSitus.style.setProperty("--gulir", jarak > 0 ? Math.min(1, scrollY / jarak).toFixed(4) : 0);
    };
    window.addEventListener("scroll", () => {
      if (!antreGulir) {
        antreGulir = true;
        requestAnimationFrame(perbaruiGulir);
      }
    }, { passive: true });
    window.addEventListener("resize", perbaruiGulir);
    perbaruiGulir();
  }
})();
