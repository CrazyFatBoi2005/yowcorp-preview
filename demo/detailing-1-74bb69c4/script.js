(function () {
  // Сегодняшний день на табло (по Алматы)
  try {
    var wd = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Almaty", weekday: "short" }).format(new Date());
    var d = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(wd) + 1;
    var cell = document.querySelector('.board-days li[data-d="' + d + '"]');
    if (cell) cell.classList.add("is-today");
  } catch (e) {}

  // Вкладки прайса
  var tabs = document.querySelector(".tabs");
  if (tabs) {
    var btns = tabs.querySelectorAll("[data-tab]");
    var panels = tabs.querySelectorAll(".tab-panel");
    tabs.classList.add("tabs-on");
    function pick(id) {
      btns.forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === id); });
      panels.forEach(function (p) { p.hidden = p.id !== id; });
      if (window.gsap && !reduce) gsap.from("#" + id + " li", { y: 12, opacity: 0, duration: .6, stagger: .08, ease: "power3.out" });
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.tab); }); });
    panels.forEach(function (p, i) { p.hidden = i !== 0; });
  }

  // Стопка отзывов
  var wrap = document.querySelector(".stack-wrap");
  if (wrap) {
    var cards = [].slice.call(wrap.querySelectorAll(".card"));
    var count = wrap.querySelector(".stack-count");
    var cur = 0;
    wrap.classList.add("stack-on");
    function layout() {
      cards.forEach(function (c, i) {
        var pos = (i - cur + cards.length) % cards.length;
        c.style.zIndex = cards.length - pos;
        c.style.transform = "translate(" + pos * 14 + "px," + pos * 14 + "px) rotate(" + (pos ? pos * 1.5 : 0) + "deg)";
        c.style.opacity = pos > 2 ? 0 : 1 - pos * .25;
        c.setAttribute("aria-hidden", pos ? "true" : "false");
      });
      count.textContent = cur + 1 + " / " + cards.length;
    }
    wrap.querySelectorAll(".stack-btn").forEach(function (b) {
      b.addEventListener("click", function () { cur = (cur + +b.dataset.dir + cards.length) % cards.length; layout(); });
    });
    var sx = null;
    wrap.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    wrap.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { cur = (cur + (dx < 0 ? 1 : -1) + cards.length) % cards.length; layout(); }
      sx = null;
    });
    layout();
  }

  // Точки глав
  var dots = document.querySelectorAll(".chapter-dots a");
  if ("IntersectionObserver" in window && dots.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        dots.forEach(function (a) { a.classList.toggle("is-on", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    dots.forEach(function (a) { var t = document.querySelector(a.getAttribute("href")); if (t) io.observe(t); });
  }

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = !reduce && window.gsap && window.ScrollTrigger;
  if (!motion) return;
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  var mobile = matchMedia("(max-width: 720px)").matches;
  var ease = "power3.out";

  // Заголовки: строки проступают из-под маски снизу вверх (после загрузки шрифтов — без скачков)
  function splitLines(el) {
    if (!window.SplitText) return null;
    var s = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line" });
    if (s.masks) s.masks.forEach(function (m) { m.classList.add("line-mask"); });
    return s.lines;
  }

  function start() {
    // Загрузка
    var heroLines = splitLines(document.querySelector(".hero-title"));
    gsap.set(".hero-content", { opacity: 1 });
    var tl = gsap.timeline({ defaults: { ease: ease, duration: 1.1 } });
    tl.from(".hero-media img", { scale: 1.08, duration: 2.4, ease: "power2.out" })
      .from(".hero-media", { opacity: 0, duration: 1.2, ease: "none" }, 0)
      .from(".site-header", { yPercent: -100, opacity: 0, duration: .8 }, .2);
    if (heroLines) tl.from(heroLines, { yPercent: 105, stagger: .12 }, .35);
    tl.from(".hero-lead, .hero-actions > *", { y: 18, opacity: 0, stagger: .1, duration: .9 }, .75);

    // Параллакс фото первого экрана
    if (!mobile) gsap.to(".hero-media img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

    // Остальные заголовки
    gsap.utils.toArray("[data-lines]").forEach(function (el) {
      if (el.classList.contains("hero-title")) return;
      var lines = splitLines(el);
      if (!lines) return;
      gsap.from(lines, { yPercent: 105, duration: 1.1, stagger: .1, ease: ease, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });

    // Главный приём: тонкие линии прорисовываются слева направо
    gsap.utils.toArray(".rule").forEach(function (el) {
      gsap.from(el, { scaleX: 0, duration: 1.3, ease: "power2.inOut", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    });

    // Строки прайса и «Что внутри» проступают по очереди, линия под ними чертится
    function rows(sel) {
      gsap.utils.toArray(sel).forEach(function (list) {
        var li = list.querySelectorAll("li");
        gsap.from(li, { opacity: 0, y: 14, duration: .8, stagger: .09, ease: ease, scrollTrigger: { trigger: list, start: "top 85%", once: true } });
      });
    }
    rows(".price"); rows(".feat-list");

    // Фото: раскрытие через clip-path + лёгкий параллакс внутри
    gsap.utils.toArray(".work").forEach(function (w, i) {
      var box = w.querySelector(".work-img"), img = w.querySelector("img");
      gsap.fromTo(box, { clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, delay: mobile ? 0 : i * .12, ease: "power3.inOut",
        scrollTrigger: { trigger: w, start: "top 88%", once: true }
      });
      if (!mobile) gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Мягкое появление блоков
    var items = ".board-days li, .tabs, .stack-wrap, .visit > *, .giant, .c-line, .contacts .btn, .gal-head .rail-text";
    gsap.utils.toArray(items).forEach(function (el) { el.setAttribute("data-reveal", ""); });
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 90%",
      once: true,
      onEnter: function (els) {
        gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, ease: ease, stagger: .06, clearProps: "transform" });
      }
    });
  }

  if (document.fonts && document.fonts.ready) {
    var done = false;
    var go = function () { if (!done) { done = true; start(); } };
    document.fonts.ready.then(go);
    setTimeout(go, 1500);
  } else start();
})();
