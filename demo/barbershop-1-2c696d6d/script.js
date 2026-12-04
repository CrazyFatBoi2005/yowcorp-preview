/* Бритва и Ко — сцена split-scroll, счётчик слайдера, загрузка и stagger-grid */
(function () {
  // Сцена слева меняет фото под текущий блок. Работает и без GSAP
  var shots = document.querySelectorAll(".stage [data-shot]");
  if (shots.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target.dataset.scene;
        shots.forEach(function (s) { s.classList.toggle("is-active", s.dataset.shot === n); });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    document.querySelectorAll("[data-scene]").forEach(function (s) { io.observe(s); });
  }

  // Счётчик «2 / 5» у слайдера поляроидов на телефоне
  document.querySelectorAll("[data-slider]").forEach(function (s) {
    var out = s.nextElementSibling, n = s.children.length;
    if (!out || !out.classList.contains("slider-count")) return;
    var show = function () {
      var step = s.children[0].offsetWidth + 14;
      out.textContent = Math.min(Math.round(s.scrollLeft / step) + 1, n) + " / " + n;
    };
    s.addEventListener("scroll", show, { passive: true });
    show();
  });

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = !reduce && window.gsap && window.ScrollTrigger;
  if (!motion) return;
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  // Загрузка: лучи раскрываются от центра, название выезжает из-под маски, полоса кнопок раскрывается от оси
  var tl = gsap.timeline({ defaults: { ease: "power4.out", duration: 1 } });
  tl.from(".site-header", { yPercent: -100, autoAlpha: 0, duration: 0.6 })
    .from(".rays line", { scale: 0, svgOrigin: "600 600", stagger: { each: 0.025, from: "center" }, duration: 0.9, ease: "power3.out" }, "<")
    .from(".rays path", { scale: 0, svgOrigin: "600 600", autoAlpha: 0, duration: 0.9 }, "<")
    .from(".hero-title .word", { yPercent: 110, stagger: 0.08 }, "<0.15")
    .from(".hero .rule, .hero-tagline", { autoAlpha: 0, y: 16, stagger: 0.1, duration: 0.7 }, "-=0.6")
    .from(".hero-band--actions", { scaleX: 0, transformOrigin: "50% 50%", duration: 0.8, ease: "expo.out" }, "-=0.6")
    .from(".hero-band--actions > *", { autoAlpha: 0, y: 12, stagger: 0.06, duration: 0.5 }, "-=0.4")
    .from(".hero-media", { autoAlpha: 0, scale: 1.12, duration: 1.2 }, "-=0.8");

  // Появление при прокрутке
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: function (items) {
      gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: "power3.out" });
    }
  });

  // Главный приём: stagger-grid — поляроиды и плашки появляются волной
  gsap.set(".grid-item", { autoAlpha: 0, y: 60, rotate: 2 });
  ScrollTrigger.batch(".grid-item", {
    start: "top 90%",
    onEnter: function (items) {
      gsap.to(items, { autoAlpha: 1, y: 0, rotate: 0, stagger: { each: 0.08, from: "start" }, duration: 0.9, ease: "back.out(1.4)" });
    }
  });
})();
