/* =========================================================
   إلى سارة... — حكاية لسه جوايا
   جافاسكربت خفيف بدون أي مكتبات خارجية
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var content = (window.SITE_CONTENT && typeof window.SITE_CONTENT === "object") ? window.SITE_CONTENT : {};
  var settings = content.settings || {};

  /* ---------------------------------------------------------
     1) النجوم
     --------------------------------------------------------- */
  function initStars() {
    var canvas = document.getElementById("stars");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var stars = [];
    var w = 0, h = 0, dpr = 1, raf = null, visible = true;

    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.round(Math.min(230, Math.max(90, (w * h) / 7600)));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.3 + 0.3,
          base: Math.random() * 0.48 + 0.3,
          amp: Math.random() * 0.34 + 0.1,
          speed: Math.random() * 0.0009 + 0.00025,
          phase: Math.random() * Math.PI * 2,
          drift: (Math.random() - 0.5) * 0.014,
          warm: Math.random() > 0.82
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var a = s.base + Math.sin(t * s.speed + s.phase) * s.amp;
        if (a < 0.04) a = 0.04;
        if (!reduceMotion) {
          s.x += s.drift;
          s.y += s.drift * 0.35;
          if (s.x < -2) s.x = w + 2;
          if (s.x > w + 2) s.x = -2;
          if (s.y < -2) s.y = h + 2;
          if (s.y > h + 2) s.y = -2;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warm
          ? "rgba(217,189,134," + a.toFixed(3) + ")"
          : "rgba(236,242,255," + a.toFixed(3) + ")";
        ctx.fill();
      }
      if (visible && !reduceMotion) {
        raf = window.requestAnimationFrame(draw);
      }
    }

    build();
    draw(0);

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        build();
        if (reduceMotion) draw(0);
      }, 180);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        visible = false;
        if (raf) { window.cancelAnimationFrame(raf); raf = null; }
      } else if (!reduceMotion) {
        visible = true;
        if (!raf) raf = window.requestAnimationFrame(draw);
      }
    });
  }

  /* ---------------------------------------------------------
     2) شريط التقدم + زر الرجوع
     --------------------------------------------------------- */
  function initProgress() {
    var bar = document.getElementById("progressBar");
    var backBtn = document.getElementById("backBtn");
    var intro = document.getElementById("intro");

    function update() {
      var doc = document.documentElement;
      var max = (doc.scrollHeight - window.innerHeight);
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      if (bar) bar.style.width = Math.max(0, Math.min(100, pct)) + "%";

      if (backBtn && intro) {
        var stageEl = intro.querySelector(".intro__stage");
        var introBottom = intro.offsetTop + (stageEl ? stageEl.offsetHeight * 0.55 : intro.offsetHeight * 0.4);
        if (window.scrollY > introBottom) backBtn.classList.add("is-shown");
        else backBtn.classList.remove("is-shown");
      }
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }


  /* ---------------------------------------------------------
     2.b) مؤشر الفصل الحالي
     --------------------------------------------------------- */
  function initChapter() {
    var pill = document.getElementById("chapter");
    var nameEl = document.getElementById("chapterName");
    var intro = document.getElementById("intro");
    if (!pill || !nameEl) return;

    var list = Array.prototype.slice.call(document.querySelectorAll("main .section[data-chapter]"));

    function update() {
      if (intro) {
        var stage = intro.querySelector(".intro__stage");
        var introBottom = intro.offsetTop + (stage ? stage.offsetHeight * 0.65 : intro.offsetHeight * 0.4);
        if (window.scrollY > introBottom) pill.classList.add("is-shown");
        else pill.classList.remove("is-shown");
      }
      var probe = window.scrollY + window.innerHeight * 0.32;
      var current = null;
      for (var i = 0; i < list.length; i++) {
        if (list[i].offsetTop <= probe) current = list[i];
      }
      if (current) {
        var name = current.getAttribute("data-chapter") || "";
        if (nameEl.textContent !== name) nameEl.textContent = name;
      }
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function sections() {
    return Array.prototype.slice.call(document.querySelectorAll("main .section"));
  }

  function goToPrevSection() {
    var list = sections();
    if (!list.length) return;
    var probe = window.scrollY + window.innerHeight * 0.35;
    var current = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].offsetTop <= probe) current = i;
    }
    var target = list[Math.max(0, current - 1)];
    if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }


  /* ---------------------------------------------------------
     3.b) بناء الرسائل من assets/data/messages.js
     --------------------------------------------------------- */
  function renderMessages() {
    var data = (window.SITE_MESSAGES && typeof window.SITE_MESSAGES === "object") ? window.SITE_MESSAGES : {};
    var hosts = document.querySelectorAll("[data-message]");

    Array.prototype.forEach.call(hosts, function (host) {
      var key = host.getAttribute("data-message");
      var m = data[key];
      if (!m) return;
      var variant = host.getAttribute("data-variant") || "";
      host.textContent = "";

      if (m.eyebrow) {
        var eb = document.createElement("p");
        eb.className = "eyebrow";
        eb.textContent = m.eyebrow;
        host.appendChild(eb);
      }

      if (m.title) {
        var h = document.createElement("h2");
        h.className = "title" + (variant === "letter" ? " title--letter" : (variant === "ending" ? " title--ending" : ""));
        h.textContent = m.title;
        host.appendChild(h);
      }

      if (variant !== "ending") {
        var hl = document.createElement("span");
        hl.className = "hairline";
        hl.setAttribute("aria-hidden", "true");
        host.appendChild(hl);
      }

      var body = document.createElement("div");
      body.className = "msg";
      (m.paragraphs || []).forEach(function (text) {
        var p = document.createElement("p");
        p.className = "msg__p reveal";
        p.textContent = text;
        body.appendChild(p);
      });
      host.appendChild(body);
    });

    if (data.ending) {
      var wishEl = document.querySelector("[data-msg-wish]");
      var signEl = document.querySelector("[data-msg-sign]");
      if (wishEl && data.ending.wish) {
        wishEl.textContent = data.ending.wish;
        wishEl.setAttribute("data-typewriter", "");
      }
      if (signEl && data.ending.signature) {
        signEl.textContent = data.ending.signature;
      }
    }
  }

  /* ---------------------------------------------------------
     3) الظهور التدريجي
     --------------------------------------------------------- */
  var revealObserver = null;

  function observeReveal() {
    var items = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("is-visible"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    Array.prototype.forEach.call(items, function (el) { revealObserver.observe(el); });
    sweepReveals();
  }

  /* شبكة أمان: أي عنصر بقى داخل الشاشة يظهر فورًا */
  function sweepReveals() {
    if (reduceMotion) return;
    var nodes = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!nodes.length) return;
    var limit = window.innerHeight * 0.96;
    Array.prototype.forEach.call(nodes, function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < limit) el.classList.add("is-visible");
    });
  }

  /* ---------------------------------------------------------
     4) بناء الخط الزمني وبطاقات الذكريات
     --------------------------------------------------------- */
  function mediaSlot(src, alt, extraClass) {
    var wrap = document.createElement("div");
    wrap.className = "slot__wrap " + (extraClass || "");

    if (src) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot slot--image " + (extraClass || "");
      btn.setAttribute("aria-label", "افتح الصورة بالحجم الكامل");
      var img = document.createElement("img");
      img.src = src;
      img.alt = alt || "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", function () {
        btn.parentNode.replaceChild(placeholderSlot(extraClass), btn);
      });
      btn.appendChild(img);
      btn.addEventListener("click", function () {
        openLightbox(src, alt || "");
      });
      wrap.appendChild(btn);
      return wrap;
    }

    wrap.appendChild(placeholderSlot(extraClass));
    return wrap;
  }

  function placeholderSlot(extraClass) {
    var ph = document.createElement("div");
    ph.className = "slot slot--placeholder " + (extraClass || "");
    ph.setAttribute("aria-hidden", "true");
    ph.innerHTML =
      '<span class="slot__icon" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<rect x="3" y="4.5" width="18" height="15" rx="2"></rect>' +
          '<circle cx="8.5" cy="10" r="1.6"></circle>' +
          '<path d="M21 16l-5.2-4.6L5 19.5"></path>' +
        '</svg>' +
      '</span>' +
      '<span class="slot__label">مكان صورة</span>';
    return ph;
  }


  /* ---------------------------------------------------------
     4.b) ظهور متتابع للعناصر داخل كل مجموعة
     --------------------------------------------------------- */
  function staggerReveals() {
    var groups = [
      { sel: "#timeline", step: 110 },
      { sel: "#memoryGrid", step: 90 },
      { sel: ".msg", step: 120 }
    ];
    groups.forEach(function (g) {
      var hosts = document.querySelectorAll(g.sel);
      Array.prototype.forEach.call(hosts, function (host) {
        Array.prototype.forEach.call(host.children, function (child, i) {
          if (!child.classList.contains("reveal")) child.classList.add("reveal");
          child.style.setProperty("--d", (i * g.step) + "ms");
        });
      });
    });
  }

  function buildTimeline() {
    var host = document.getElementById("timeline");
    if (!host) return;
    var items = Array.isArray(content.timeline) ? content.timeline : [];
    host.innerHTML = "";

    items.forEach(function (item) {
      if (!item) return;
      var wrap = document.createElement("article");
      wrap.className = "t-item reveal";

      var card = document.createElement("div");
      card.className = "t-card";

      var media = document.createElement("div");
      media.className = "t-card__media";
      media.appendChild(mediaSlot(item.image, item.title, "slot--4x3"));
      card.appendChild(media);

      if (item.date) {
        var date = document.createElement("span");
        date.className = "t-card__date";
        date.textContent = item.date;
        card.appendChild(date);
      }

      if (item.title) {
        var title = document.createElement("h3");
        title.className = "t-card__title";
        title.textContent = item.title;
        card.appendChild(title);
      }

      if (item.text) {
        var text = document.createElement("p");
        text.className = "t-card__text";
        text.textContent = item.text;
        card.appendChild(text);
      }

      wrap.appendChild(card);
      host.appendChild(wrap);
    });
  }

  function buildCards() {
    var host = document.getElementById("memoryGrid");
    if (!host) return;
    var items = Array.isArray(content.memories) ? content.memories : [];
    host.innerHTML = "";

    items.forEach(function (item) {
      if (!item) return;
      var card = document.createElement("article");
      card.className = "m-card reveal";

      var media = document.createElement("div");
      media.className = "m-card__media";
      media.appendChild(mediaSlot(item.image, item.title, "slot--4x5"));
      card.appendChild(media);

      if (item.title) {
        var title = document.createElement("h3");
        title.className = "m-card__title";
        title.textContent = item.title;
        card.appendChild(title);
      }
      if (item.text) {
        var text = document.createElement("p");
        text.className = "m-card__text";
        text.textContent = item.text;
        card.appendChild(text);
      }

      host.appendChild(card);
    });
  }

  /* ---------------------------------------------------------
     5) عارض الصور
     --------------------------------------------------------- */
  var lightbox = null, lightboxImg = null, lastFocus = null;

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lastFocus = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    var close = document.getElementById("lightboxClose");
    if (close) close.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function initLightbox() {
    lightbox = document.getElementById("lightbox");
    lightboxImg = document.getElementById("lightboxImg");
    if (!lightbox || !lightboxImg) return;

    var closeBtn = document.getElementById("lightboxClose");
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  }

  /* ---------------------------------------------------------
     6) الموسيقى (بدون تشغيل تلقائي)
     --------------------------------------------------------- */
  function initMusic() {
    var btn = document.getElementById("musicToggle");
    var hint = document.getElementById("musicHint");
    if (!btn) return;

    var label = btn.querySelector(".music-btn__label");
    var state = document.getElementById("musicState");
    var audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.src = settings.musicFile || "assets/music/theme.mp3";
    var broken = false;

    function showHint() {
      if (hint) hint.hidden = false;
    }

    function setState(text) {
      if (state) state.textContent = text;
    }

    audio.addEventListener("error", function () {
      broken = true;
      showHint();
      setState("الموسيقى مش متاحة لحد ما يتم إضافة ملف theme.mp3");
    });

    btn.addEventListener("click", function () {
      if (!audio.paused) {
        audio.pause();
        btn.setAttribute("aria-pressed", "false");
        btn.setAttribute("aria-label", "تشغيل الموسيقى");
        if (label) label.textContent = "موسيقى";
        setState("الموسيقى متوقفة");
        return;
      }
      var promise = audio.play();
      if (promise && typeof promise.then === "function") {
        promise.then(function () {
          btn.setAttribute("aria-pressed", "true");
          btn.setAttribute("aria-label", "إيقاف الموسيقى");
          if (label) label.textContent = "إيقاف";
          if (hint) hint.hidden = true;
          setState("الموسيقى شغالة");
        }).catch(function () {
          broken = true;
          showHint();
        });
      }
    });

    audio.addEventListener("pause", function () {
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", "تشغيل الموسيقى");
      if (label) label.textContent = "موسيقى";
      if (!broken) setState("الموسيقى متوقفة");
    });
  }

  /* ---------------------------------------------------------
     7) الانتقال السينمائي عند فتح الرسالة
     --------------------------------------------------------- */
  function initOpenLetter() {
    var btn = document.getElementById("openLetter");
    var curtain = document.getElementById("curtain");
    var story = document.querySelector(".intro__message") || document.getElementById("story");
    if (!btn || !story) return;

    btn.addEventListener("click", function () {
      if (!curtain || reduceMotion) {
        story.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        return;
      }
      btn.disabled = true;
      curtain.classList.add("curtain--on");
      window.setTimeout(function () {
        story.scrollIntoView({ behavior: "auto", block: "start" });
        window.setTimeout(function () {
          curtain.classList.remove("curtain--on");
          btn.disabled = false;
        }, 260);
      }, 720);
    });
  }

  /* ---------------------------------------------------------
     8) تأثير الكتابة التدريجي
     --------------------------------------------------------- */
  function initTypewriter() {
    var nodes = document.querySelectorAll("[data-typewriter]");
    if (!nodes.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    var texts = [];
    Array.prototype.forEach.call(nodes, function (node) {
      texts.push(node.textContent || "");
      node.textContent = "";
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        type(entry.target, entry.target.getAttribute("data-tw-text") || "");
      });
    }, { threshold: 0.4 });

    Array.prototype.forEach.call(nodes, function (node, i) {
      node.setAttribute("data-tw-text", texts[i]);
      observer.observe(node);
    });

    function type(node, full) {
      var chars = Array.from(full);
      var cursor = document.createElement("span");
      cursor.className = "tw-cursor";
      cursor.textContent = "\u258D";
      node.appendChild(cursor);
      var i = 0;
      var timer = window.setInterval(function () {
        if (i >= chars.length) {
          window.clearInterval(timer);
          cursor.remove();
          return;
        }
        node.insertBefore(document.createTextNode(chars[i]), cursor);
        i++;
      }, 48);
    }
  }

  /* ---------------------------------------------------------
     التشغيل
     --------------------------------------------------------- */
  function boot() {
    renderMessages();
    buildTimeline();
    buildCards();
    staggerReveals();
    initLightbox();
    initStars();
    initProgress();
    initChapter();
    initMusic();
    initOpenLetter();
    initTypewriter();
    observeReveal();

    var backBtn = document.getElementById("backBtn");
    if (backBtn) backBtn.addEventListener("click", goToPrevSection);

    var sweepTick = false;
    window.addEventListener("scroll", function () {
      if (sweepTick) return;
      sweepTick = true;
      window.requestAnimationFrame(function () {
        sweepTick = false;
        sweepReveals();
      });
    }, { passive: true });

    window.addEventListener("load", observeReveal);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
