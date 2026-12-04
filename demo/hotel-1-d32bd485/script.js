// Шапка становится плотной после первого экрана (работает и без GSAP)
(function () {
  var header = document.querySelector(".site-header");
  var hero = document.querySelector(".hero");
  function onScroll() {
    header.classList.toggle("is-solid", window.scrollY > hero.offsetHeight - 80);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger || !window.SplitText) return;

  gsap.registerPlugin(ScrollTrigger, SplitText);
  document.documentElement.classList.add("js");
  var mobile = window.matchMedia("(max-width: 900px)").matches;

  if (window.Lenis && !mobile) {
    var lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  document.fonts.ready.then(function () {
    // Заголовки — по строкам, маска снизу вверх
    gsap.utils.toArray("[data-lines]").forEach(function (el) {
      var split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
      gsap.set(el, { visibility: "visible" });
      var inHero = el.closest(".hero");
      gsap.from(split.lines, {
        yPercent: 110, duration: inHero ? 1.6 : 1.2, ease: "expo.out", stagger: 0.12,
        delay: inHero ? 0.3 : 0,
        scrollTrigger: inHero ? null : { trigger: el, start: "top 88%", once: true }
      });
    });

    // Первый экран: подзаголовок и кнопка
    gsap.to(".hero [data-fade]", { opacity: 1, y: 0, duration: 1.2, ease: "power2.out", stagger: 0.15, delay: 0.9, startAt: { y: 16 } });

    // Остальной текст — мягкое появление
    gsap.utils.toArray("main > section:not(.hero) [data-fade]").forEach(function (el) {
      gsap.fromTo(el, { opacity: 0, y: 20 }, {
        opacity: 1, y: 0, duration: 1, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true }
      });
    });

    // Тонкие линии прорисовываются слева направо
    gsap.utils.toArray(".rule").forEach(function (el) {
      gsap.to(el, { scaleX: 1, duration: 1.4, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 95%", once: true } });
    });

    // Фото номеров: раскрытие clip-path + лёгкий параллакс
    gsap.utils.toArray("[data-reveal]").forEach(function (box) {
      gsap.to(box, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: box, start: "top 85%", once: true } });
      if (!mobile) {
        gsap.fromTo(box.querySelector("img"), { yPercent: -7 }, {
          yPercent: 0, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true }
        });
      }
    });

    // Горы: медленный параллакс
    gsap.fromTo(".band img", { yPercent: mobile ? -4 : -8 }, {
      yPercent: mobile ? 4 : 8, ease: "none",
      scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true }
    });
    if (!mobile) {
      gsap.to(".hero-content", { yPercent: -12, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    }

    ScrollTrigger.refresh();
  });

  // Очень медленное приближение фото первого экрана
  gsap.fromTo(".hero-media", { scale: 1 }, { scale: 1.06, duration: 14, ease: "sine.out" });
})();
