/* Digital Survival Kit — chrome bersama + interaksi */
(function () {
  var D = window.DSK;
  if (!D) return;
  var page = document.body.getAttribute("data-page") || "home";

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ---------- Chrome ---------- */
  var headerMount = document.getElementById("siteHeader");
  if (headerMount) {
    var links = D.pages.map(function (p) {
      var cur = p.id === page ? ' aria-current="page"' : "";
      return '<a class="nav-link" href="' + p.href + '"' + cur + ">" + p.label + "</a>";
    }).join("");
    headerMount.innerHTML =
      '<header class="site-header"><div class="wrap">' +
      '<a class="brand" href="index.html" aria-label="Digital Survival Kit — beranda"><img class="brand-logo" src="assets/img/logo.png" alt="Logo DigitalMinds" width="40" height="40">Digital Survival <em>Kit</em></a>' +
      '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="siteNav" aria-label="Buka menu"><span></span><span></span></button>' +
      '<nav class="site-nav" id="siteNav" aria-label="Navigasi utama">' + links +
      '<a class="btn btn--primary btn--sm" href="harga.html">Dapatkan — ' + D.price + "</a></nav>" +
      "</div></header>";

    var toggle = headerMount.querySelector(".nav-toggle");
    var nav = headerMount.querySelector(".site-nav");
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  var footerMount = document.getElementById("siteFooter");
  if (footerMount) {
    footerMount.innerHTML =
      '<footer class="site-footer"><div class="wrap">' +
      '<div class="footer-top">' +
      '<div class="footer-intro"><span class="brand"><img class="brand-logo" src="assets/img/logo.png" alt="Logo DigitalMinds" width="40" height="40">Digital Survival <em>Kit</em></span>' +
      "<p>Panduan edukasi praktis agar mahasiswa mampu beradaptasi, mengambil keputusan, dan menghadapi risiko dalam perkembangan AI dan teknologi digital.</p></div>" +
      '<nav class="footer-nav" aria-label="Navigasi footer">' +
      D.pages.map(function (p) { return '<a href="' + p.href + '">' + p.label + "</a>"; }).join("") +
      '<a href="modul.html">Isi 7 modul</a>' +
      '<a href="index.html#alat">8 alat kerja</a>' +
      '<a href="harga.html#faq">FAQ</a>' +
      "</nav></div>" +
      '<div class="footer-bottom"><span>© 2026 Digital Survival Kit · Produk edukasi digital</span>' +
      "<span>Kontak: halo@digitalsurvivalkit.id</span></div>" +
      "</div></footer>";
  }

  /* ---------- Home ---------- */
  var modList = document.getElementById("modList");
  if (modList) {
    modList.innerHTML = D.modules.map(function (m) {
      return '<article class="mod-card">' +
        '<div class="mod-card-top"><div class="mod-num">' + m.num + "</div>" +
        '<h3 class="mod-title"><a href="modul.html#' + m.slug + '">' + m.title + "</a></h3></div>" +
        '<p class="mod-problem">' + m.short + "</p>" +
        '<div class="mod-solution"><span class="tag">Solusi</span>' + m.solution + "</div>" +
        '<span class="tool-chip">Alat: ' + m.tool + "</span>" +
        '<div class="mod-card-links">' +
        '<a class="mod-link" href="modul.html#' + m.slug + '">Lihat preview</a>' +
        '<a class="mod-link mod-link--buy" href="' + m.lynk + '" target="_blank" rel="noopener noreferrer">Beli Modul ' + m.num + " — " + m.price + "</a>" +
        "</div>" +
        "</article>";
    }).join("");
  }

  var structList = document.getElementById("structList");
  if (structList) {
    structList.innerHTML = D.structure.map(function (s) {
      return "<li><span>" + s[0] + "</span><span>" + s[1] + "</span></li>";
    }).join("");
  }

  var toolsList = document.getElementById("toolsList");
  if (toolsList) {
    toolsList.innerHTML = D.tools.map(function (t, i) {
      var n = String(i + 1).padStart(2, "0");
      return '<li class="tool-item"><b>' + n + "</b><span>" + t + "</span></li>";
    }).join("");
  }

  /* ---------- Readiness check (home) ---------- */
  var checkList = document.getElementById("checkList");
  if (checkList) {
    var KEY = "dsk_readiness_v1";
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { saved = {}; }

    checkList.innerHTML = D.modules.map(function (m) {
      var checked = saved[m.slug] ? " checked" : "";
      return '<label class="check-item"><input type="checkbox" data-slug="' + m.slug + '"' + checked + ">" +
        "<span><em>Modul " + m.num + "</em>" + m.check + "</span></label>";
    }).join("");

    var scoreEl = document.getElementById("checkScore");
    var totalEl = document.getElementById("checkTotal");
    var textEl = document.getElementById("checkText");
    var prioEl = document.getElementById("checkPriorities");
    var resetBtn = document.getElementById("checkReset");

    function renderCheck() {
      var state = {};
      var done = 0;
      checkList.querySelectorAll("input").forEach(function (inp) {
        state[inp.getAttribute("data-slug")] = inp.checked;
        if (inp.checked) done++;
      });
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      scoreEl.textContent = done;
      totalEl.textContent = "/ " + D.modules.length + " modul siap";
      var pending = D.modules.filter(function (m) { return !state[m.slug]; });
      if (done === 0) {
        textEl.textContent = "Centang yang sudah kamu lakukan. Hasilnya menunjukkan modul mana yang paling perlu kamu baca lebih dulu.";
      } else if (pending.length === 0) {
        textEl.textContent = "Kesiapan digitalmu sudah merata di tujuh area. Guidebook tetap berguna sebagai alat kerja dan rencana 30 hari.";
      } else {
        textEl.textContent = "Kesiapan digitalmu belum merata. Mulai dari modul yang belum tercentang, lalu lanjut ke sisanya.";
      }
      prioEl.innerHTML = pending.length
        ? pending.map(function (m) { return "<li><b>" + m.num + "</b> " + m.title + "</li>"; }).join("")
        : "<li><b>✓</b> Semua modul tercentang</li>";
    }
    checkList.addEventListener("change", renderCheck);
    if (resetBtn) resetBtn.addEventListener("click", function () {
      checkList.querySelectorAll("input").forEach(function (i) { i.checked = false; });
      renderCheck();
    });
    renderCheck();
  }

  /* ---------- Modul page ---------- */
  var modDetail = document.getElementById("modDetail");
  if (modDetail) {
    modDetail.innerHTML = D.modules.map(function (m) {
      return '<article class="mod-block" id="' + m.slug + '">' +
        '<div class="mod-num">' + m.num + "</div>" +
        '<a class="mod-preview" href="' + m.lynk + '" target="_blank" rel="noopener noreferrer" aria-label="Preview dan beli Modul ' + m.num + " — " + m.title + ' di Lynk.id">' +
        '<img src="' + m.preview + '" alt="Cover Modul ' + m.num + " — " + m.title + '" width="794" height="1123" loading="lazy">' +
        '<span class="mod-preview-tag">Preview Modul ' + m.num + "</span></a>" +
        '<div class="mod-main"><h2>' + m.title + '</h2><div class="problem"><span class="label">Masalah</span><p>' + m.problem + "</p></div>" +
        '<div class="mod-buy"><span class="mod-price">' + m.price + '</span><span class="mod-price-note">akses di Lynk.id</span>' +
        '<a class="btn btn--primary btn--sm" href="' + m.lynk + '" target="_blank" rel="noopener noreferrer">Beli Modul ' + m.num + ' di Lynk.id</a></div></div>' +
        '<div class="col"><span class="label">Solusi</span><p>' + m.solution + "</p></div>" +
        '<div class="practice"><span class="label">Yang dilatih</span><ul>' +
        m.practices.map(function (p) { return "<li>" + p + "</li>"; }).join("") +
        '</ul><span class="tool-chip">Alat: ' + m.tool + "</span></div>" +
        "</article>";
    }).join("");
  }

  /* ---------- Harga page ---------- */
  var planIncludes = document.getElementById("planIncludes");
  if (planIncludes) {
    planIncludes.innerHTML = D.includes.map(function (i) { return "<li>" + i + "</li>"; }).join("");
  }

  var faqList = document.getElementById("faqList");
  if (faqList) {
    faqList.innerHTML = D.faq.map(function (f) {
      return "<details><summary>" + f[0] + "</summary><p>" + f[1] + "</p></details>";
    }).join("");
  }

  var form = document.getElementById("checkoutForm");
  if (form) {
    var ORDERS = "dsk_orders_v1";
    var success = document.getElementById("orderSuccess");
    var successCode = document.getElementById("orderCode");
    var successDetail = document.getElementById("orderDetail");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      [["coName", function (v) { return v.trim().length >= 2; }],
       ["coEmail", function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }]].forEach(function (pair) {
        var input = document.getElementById(pair[0]);
        var field = input.closest(".field");
        var valid = pair[1](input.value);
        field.classList.toggle("invalid", !valid);
        if (!valid) ok = false;
      });
      if (!ok) return;

      var name = document.getElementById("coName").value.trim();
      var email = document.getElementById("coEmail").value.trim();
      var method = (form.querySelector('input[name="method"]:checked') || {}).value || "QRIS";
      var code = "DSK-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" +
        Math.random().toString(36).slice(2, 6).toUpperCase();
      var order = { code: code, name: name, email: email, method: method, at: new Date().toISOString() };
      try {
        var prev = JSON.parse(localStorage.getItem(ORDERS) || "[]");
        prev.push(order);
        localStorage.setItem(ORDERS, JSON.stringify(prev));
      } catch (e2) {}

      successCode.textContent = code;
      successDetail.textContent = name + " · " + email + " · " + method + " · " + D.price +
        ". Ini simulasi: tidak ada pembayaran atau pengiriman file yang benar-benar diproses.";
      form.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }
})();
