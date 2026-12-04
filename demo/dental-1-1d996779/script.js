(function () {
  var root = document.documentElement;

  // Колода страниц (card-deck): высокая карточка прилипает так, чтобы её низ был виден — top может быть отрицательным.
  var deckMq = matchMedia("(min-width: 900px)");
  function deckTops() {
    var header = parseFloat(getComputedStyle(root).getPropertyValue("--header-h")) || 64;
    document.querySelectorAll(".deck .card").forEach(function (card, i) {
      if (!deckMq.matches) { card.style.top = ""; return; }
      var base = header + 16 + i * 18;
      card.style.top = Math.min(base, innerHeight - card.offsetHeight - 16) + "px";
    });
    root.classList.toggle("deck-on", deckMq.matches);
  }
  deckTops();
  addEventListener("resize", deckTops);
  addEventListener("load", deckTops);

  // Прячем элементы для анимации, только если GSAP точно есть. Иначе сайт остаётся как в HTML
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  root.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.09, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  intro();
  reveals();
  horizontal();

  addEventListener("load", function () { ScrollTrigger.refresh(); });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  // Загрузка: бумажная шторка уходит с фото, слова названия поднимаются из-под маски
  function intro() {
    gsap.timeline({ defaults: { ease: "power4.out", duration: 1.1 } })
      .from(".site-header", { yPercent: -100, autoAlpha: 0, duration: 0.6 })
      .fromTo(".hero-curtain", { scaleY: 1 }, { scaleY: 0, duration: 1.1, ease: "power3.inOut" }, "<")
      .from(".hero-media img", { scale: 1.12, duration: 1.6, ease: "power3.out" }, "<")
      .from(".hero-plate", { y: 40, autoAlpha: 0, duration: 0.9 }, "-=1.1")
      .from(".hero-title .word", { yPercent: 110, stagger: 0.08 }, "-=0.7")
      .from([".hero-tagline", ".hero-meta", ".hero-actions"], { y: 16, autoAlpha: 0, stagger: 0.08, duration: 0.7 }, "-=0.75")
      .from(".hero-toc", { y: 24, autoAlpha: 0, duration: 0.8 }, "-=0.6");
  }

  // Появление при прокрутке; пузыри чата — по одному
  function reveals() {
    gsap.set("[data-reveal]", { y: 30 });
    var show = function (items) {
      gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.18, duration: 0.9, ease: "power3.out", overwrite: true });
    };
    ScrollTrigger.batch("[data-reveal]", { start: "top 88%", onEnter: show, onEnterBack: show, onLeave: show });
  }

  // Главный приём: лента фото едет вбок, пока страница идёт вниз (только компьютер)
  function horizontal() {
    gsap.matchMedia().add("(min-width: 900px)", function () {
      var section = document.querySelector(".h-section");
      var track = section && section.querySelector(".h-track");
      if (!track) return;
      root.classList.add("h-on");
      var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
      gsap.to(track, {
        x: function () { return -dist(); },
        ease: "none",
        scrollTrigger: {
          trigger: section, start: "top top", end: function () { return "+=" + dist(); },
          scrub: 0.8, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
        },
      });
      return function () { root.classList.remove("h-on"); };
    });
  }
})();
