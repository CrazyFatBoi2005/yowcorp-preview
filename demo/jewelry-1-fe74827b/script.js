// Сегодняшний день в часах работы (время Алматы)
(function () {
  try {
    const wd = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Almaty", weekday: "short" }).format(new Date());
    const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const li = document.querySelector(`.week [data-day="${map[wd]}"]`);
    if (li) { li.classList.add("today"); li.setAttribute("aria-current", "date"); }
  } catch (e) {}
})();

// Шапка становится плотной после первого экрана
(function () {
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const set = () => header.classList.toggle("solid", hero.getBoundingClientRect().bottom < 70);
  addEventListener("scroll", set, { passive: true });
  set();
})();

// Счётчик слайдеров на телефоне
document.querySelectorAll("[data-slider]").forEach((s) => {
  const out = s.nextElementSibling;
  if (!out || !out.classList.contains("slider-count")) return;
  const n = s.children.length;
  const show = () => {
    const step = s.children[0].offsetWidth + 16;
    out.textContent = `${Math.min(Math.round(s.scrollLeft / step) + 1, n)} / ${n}`;
  };
  s.addEventListener("scroll", show, { passive: true });
  addEventListener("resize", show);
  show();
});

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && window.gsap && window.ScrollTrigger;

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  const mobile = matchMedia("(max-width: 720px)").matches;
  const ease = "power3.out";

  if (window.Lenis && !mobile) {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Заголовки по строкам: маска снизу вверх
  const splitLines = (el) => {
    if (!window.SplitText) return [el];
    gsap.registerPlugin(SplitText);
    const s = new SplitText(el, { type: "lines", linesClass: "line", mask: "lines" });
    s.masks && s.masks.forEach((m) => m.classList.add("line-mask"));
    return s.lines;
  };

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    // Загрузка первого экрана: положение задано в CSS, двигаем только opacity и transform
    gsap.timeline({ defaults: { ease, duration: 1.2 } })
      .from(".hero-media", { opacity: 0, duration: 1.6, ease: "power2.out" })
      .fromTo(".hero-title", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: "power4.out" }, 0.3)
      .fromTo(".hero-lead", { y: 24, opacity: 0 }, { y: 0, opacity: 1 }, 0.75)
      .fromTo(".hero-actions > *", { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1 }, 0.9)
      .from(".site-header", { opacity: 0, duration: 1 }, 0.6);

    document.querySelectorAll("[data-lines]").forEach((h) => {
      const lines = splitLines(h);
      gsap.from(lines, {
        yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1,
        scrollTrigger: { trigger: h, start: "top 85%", once: true },
      });
    });
    ScrollTrigger.refresh();
  });

  // Остальные элементы проявляются мягко
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%", once: true,
    onEnter: (items) => gsap.fromTo(items, { y: 28, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.09, duration: 1, ease }),
  });

  // Тонкие линии прорисовываются
  gsap.utils.toArray(".rule").forEach((r, i) => {
    gsap.to(r, { scaleX: 1, duration: 1.4, delay: i * 0.12, ease: "power2.inOut", scrollTrigger: { trigger: r, start: "top 90%", once: true } });
  });

  // Строки прайса проступают по очереди
  gsap.fromTo(".price-list li", { y: 18, opacity: 0 }, {
    y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease,
    scrollTrigger: { trigger: ".price-list", start: "top 80%", once: true },
  });

  // Фото проявляются; внутри рамки лёгкий параллакс: scale 1.08 и сдвиг ±3% — снимок всегда закрывает рамку
  gsap.utils.toArray(".tile-frame, .band-frame").forEach((f) => {
    const img = f.querySelector("img");
    gsap.from(f, { opacity: 0, y: 24, duration: 1.1, ease, scrollTrigger: { trigger: f, start: "top 90%", once: true } });
    if (!mobile) {
      gsap.fromTo(img, { yPercent: -3, scale: 1.08 }, {
        yPercent: 3, scale: 1.08, ease: "none",
        scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true },
      });
    }
  });
}
