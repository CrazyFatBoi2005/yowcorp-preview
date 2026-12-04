/* Дастархан Сити — движение и мелкие помощники */
(function () {
  // ---------- Калькулятор банкета (работает и без GSAP) ----------
  document.querySelectorAll("[data-calc]").forEach(function (calc) {
    var price = Number(calc.dataset.price);
    var live = calc.querySelector(".calc-live");
    var nOut = calc.querySelector(".calc-n");
    var sumOut = calc.querySelector(".calc-total");
    var n = 20;
    function guests(k) {
      var m10 = k % 10, m100 = k % 100;
      if (m10 === 1 && m100 !== 11) return k + " гость";
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return k + " гостя";
      return k + " гостей";
    }
    function render() {
      nOut.textContent = guests(n);
      sumOut.textContent = (n * price).toLocaleString("ru-RU");
    }
    calc.querySelectorAll("[data-step]").forEach(function (b) {
      b.addEventListener("click", function () {
        var up = Number(b.dataset.step) > 0;
        // до 10 гостей шаг 1, дальше — по 5
        n = up ? n + (n >= 10 ? 5 : 1) : Math.max(1, n - (n > 10 ? 5 : 1));
        render();
      });
    });
    calc.querySelector(".calc-static").hidden = true;
    live.hidden = false;
    render();
  });

  // ---------- Счётчик слайдера на телефоне ----------
  document.querySelectorAll("[data-slider]").forEach(function (s) {
    var out = s.nextElementSibling, n = s.children.length;
    if (!out) return;
    function show() {
      var step = s.children[0].offsetWidth + 12;
      out.textContent = Math.min(Math.round(s.scrollLeft / step) + 1, n) + " / " + n;
    }
    s.addEventListener("scroll", show, { passive: true });
    window.addEventListener("resize", show);
    show();
  });

  // ---------- GSAP: только если загрузился и движение не отключено ----------
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = !reduce && window.gsap && window.ScrollTrigger;
  if (!motion) return;

  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  // Загрузка: колонка → слова заголовка → линия «как дома» → штамп → текст и кнопки
  var tl = gsap.timeline({ defaults: { ease: "power4.out", duration: 0.9 } });
  tl.from(".aside", { autoAlpha: 0, x: -30, duration: 0.6 })
    .from(".hero-title .word", { yPercent: 115, stagger: 0.09 }, "<0.1")
    .fromTo(".hand-line path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, "-=0.45")
    .from(".stamp", { autoAlpha: 0, scale: 0.6, rotate: -60, duration: 1, ease: "back.out(1.6)" }, "<")
    .from(".hero-lede, .tags, .hero-actions", { autoAlpha: 0, y: 20, stagger: 0.08, duration: 0.7 }, "-=0.75");

  // Появление при прокрутке
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: function (items) {
      gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: "power3.out" });
    },
  });

  // Главный приём clip-reveal: фото открываются круглой шторкой из центра — как крышка с казана
  gsap.utils.toArray(".reveal-img").forEach(function (img) {
    gsap.fromTo(img,
      // transition: none — чтобы CSS-переход наведения не тормозил кадры GSAP
      { clipPath: "circle(0% at 50% 55%)", scale: 1.2, transition: "none" },
      {
        clipPath: "circle(100% at 50% 55%)", scale: 1, duration: 1.3, ease: "power4.inOut",
        clearProps: "clipPath,transform,transition",
        scrollTrigger: { trigger: img.parentElement, start: "top 82%" },
      });
  });
})();
