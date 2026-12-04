const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Прячем элементы для анимации, только если GSAP точно есть. Иначе сайт остаётся как в HTML
const motion = !reduce && window.gsap && window.ScrollTrigger;
const mobile = matchMedia("(max-width: 720px)").matches;

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !mobile) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  intro();
  // строки считаем после загрузки шрифтов, чтобы переносы совпали с финальными
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { splitLines(); reveals(); });
}

// Заголовки h2 режем на строки: каждое слово в span, группируем по offsetTop, строку оборачиваем в маску
function splitLines() {
  document.querySelectorAll("[data-lines]").forEach((h) => {
    const words = h.textContent.trim().split(/ +/);
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
    const lines = [];
    let top = null;
    h.querySelectorAll(".w").forEach((w) => {
      if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    h.innerHTML = lines.map((l) => `<span class="ln" aria-hidden="true"><span>${l.join(" ")}</span></span>`).join(" ");
  });
}

// Загрузка: фото проявляется, рамка прорисовывается, строки заголовка поднимаются из маски
function intro() {
  const tl = gsap.timeline({ defaults: { ease: "power4.out", duration: 1.2 } });
  tl.from(".hero-media", { autoAlpha: 0, scale: 1.06, duration: 1.8, ease: "power2.out" })
    .from(".site-header", { yPercent: -100, duration: 0.7 }, 0.1)
    .from(".pf-t, .pf-b", { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, 0.2)
    .from(".pf-l, .pf-r", { scaleY: 0, duration: 1.4, ease: "power3.inOut" }, 0.2)
    .from(".hero-title .ln > span", { yPercent: 110, stagger: 0.14 }, 0.45)
    .from(".corner", { autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.8)
    .from(".hero-lead, .hero-actions > *, .hero-note", { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: "power3.out" }, 0.9);
}

function reveals() {
  const d = mobile ? 0.7 : 1;

  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    once: true,
    onEnter: (items) => gsap.fromTo(items, { y: mobile ? 20 : 36, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: d, ease: "power3.out", stagger: 0.1 }),
  });

  // заголовки — по строкам, маска снизу вверх
  gsap.utils.toArray("[data-lines]").forEach((h) => {
    gsap.from(h.querySelectorAll(".ln > span"), {
      yPercent: 110, duration: d * 1.1, ease: "power4.out", stagger: 0.1,
      scrollTrigger: { trigger: h, start: "top 88%", once: true },
    });
  });

  // тонкие линии прорисовываются слева направо
  gsap.utils.toArray(".framed").forEach((s) => {
    gsap.fromTo(s, { "--draw": 0 }, {
      "--draw": 1, duration: 1.4, ease: "power3.inOut",
      scrollTrigger: { trigger: s, start: "top 90%", once: true },
    });
  });
  gsap.from(".points .rule", {
    scaleX: 0, duration: 1.1, ease: "power3.inOut", stagger: 0.15,
    scrollTrigger: { trigger: ".points", start: "top 85%", once: true },
  });

  // строки услуг проступают по очереди
  ScrollTrigger.batch(".svc", {
    start: "top 90%",
    once: true,
    onEnter: (items) => gsap.fromTo(items, { y: 24, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: d * 0.9, ease: "power3.out", stagger: 0.09 }),
  });

  // отзывы приходят по одному, как сообщения
  gsap.utils.toArray("[data-chat]").forEach((msg) => {
    gsap.fromTo(msg, { y: 24, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: d * 0.8, ease: "power3.out",
      scrollTrigger: { trigger: msg, start: "top 88%", once: true },
    });
  });

  // фото раскрываются через clip-path, внутри — лёгкий параллакс
  gsap.utils.toArray("[data-clip]").forEach((f, i) => {
    gsap.fromTo(f, { clipPath: "inset(100% 0% 0% 0%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut", delay: (i % 3) * 0.08,
      scrollTrigger: { trigger: ".filmstrip", start: "top 85%", once: true },
    });
    if (!mobile) {
      gsap.fromTo(f.querySelector("img"), { yPercent: -5, scale: 1.12 }, {
        yPercent: 5, scale: 1.12, ease: "none",
        scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true },
      });
    }
  });
  gsap.from(".frame-word", {
    autoAlpha: 0, y: 30, duration: d, ease: "power3.out", stagger: 0.1,
    scrollTrigger: { trigger: ".filmstrip", start: "top 85%", once: true },
  });
}
