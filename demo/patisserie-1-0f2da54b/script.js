(function () {
  // Статус «открыто сейчас» по времени Алматы (UTC+5)
  const now = new Date(Date.now() + new Date().getTimezoneOffset() * 60000 + 5 * 3600000);
  const h = now.getHours() + now.getMinutes() / 60;
  const st = document.querySelector("[data-status]");
  if (st) st.textContent = h >= 9 && h < 21 ? "Сейчас открыто" : "Откроемся в 09:00";

  // Отзывы по одному
  const sec = document.querySelector(".reviews");
  const revs = [...sec.querySelectorAll(".rev")];
  const ctrl = sec.querySelector(".rev-ctrl");
  const dots = sec.querySelector(".dots");
  let i = 0;
  sec.classList.add("has-slider");
  ctrl.hidden = false;
  revs.forEach((r, n) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Отзыв " + (n + 1));
    b.addEventListener("click", () => show(n));
    dots.appendChild(b);
  });
  function show(n) {
    i = (n + revs.length) % revs.length;
    revs.forEach((r, k) => r.classList.toggle("is-active", k === i));
    [...dots.children].forEach((d, k) => d.setAttribute("aria-current", k === i));
  }
  sec.querySelector("[data-prev]").addEventListener("click", () => show(i - 1));
  sec.querySelector("[data-next]").addEventListener("click", () => show(i + 1));
  show(0);

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  const mobile = matchMedia("(max-width: 860px)").matches;
  const ease = "power3.out";

  if (window.Lenis && !mobile) {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Заголовки по строкам: маска снизу вверх
  const splitLines = (el) => {
    if (window.SplitText) {
      gsap.registerPlugin(SplitText);
      return SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line" }).lines;
    }
    return [el];
  };

  const run = () => {
    // Загрузка
    const heroLines = splitLines(document.querySelector(".hero-title"));
    gsap.timeline({ defaults: { ease, duration: 1.2 } })
      .from(".hero-media img", { scale: 1.12, duration: 2.2, ease: "power2.out" })
      .from(".top", { yPercent: -100, duration: 0.8 }, 0.2)
      .from(heroLines, { yPercent: 110, stagger: 0.1 }, 0.35)
      .from(".hero-lead", { y: 18, autoAlpha: 0, duration: 0.9 }, 0.7)
      .from(".hero-actions > *", { y: 18, autoAlpha: 0, stagger: 0.08, duration: 0.8 }, 0.85);

    document.querySelectorAll("main [data-lines]:not(.hero-title)").forEach((el) => {
      gsap.from(splitLines(el), {
        yPercent: 110, duration: 1.1, ease, stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Тонкие линии слева направо
    gsap.utils.toArray(".rule").forEach((el) => {
      gsap.from(el, { scaleX: 0, duration: 1.4, ease: "power2.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    });

    // Витрина видна сразу: фото только мягко «дышат» масштабом, без сдвига и пустот
    gsap.utils.toArray("[data-reveal-img] img").forEach((img) => {
      gsap.from(img, { scale: 1.12, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: img, start: "top 95%", once: true } });
    });
    // Лёгкий параллакс
    if (!mobile) {
      gsap.utils.toArray("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }

    // Строки меню, цены, списки — по очереди
    const rows = ".acc summary, details[open] .price li, .list li, .ticket > div, .columns p, .rev-stage, .rev-score, .hours-note, .cta-body p, .cta-body .hero-actions";
    gsap.set(rows, { y: 22, autoAlpha: 0 });
    ScrollTrigger.batch(rows, {
      start: "top 92%", once: true,
      onEnter: (items) => gsap.to(items, { y: 0, autoAlpha: 1, stagger: 0.07, duration: 0.9, ease, overwrite: true }),
    });
    ScrollTrigger.refresh();
  };

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(run);
})();
