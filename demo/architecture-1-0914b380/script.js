// Вкладки услуг: без JS все группы видны подряд
document.querySelectorAll("[data-tabs]").forEach((root) => {
  const tabs = [...root.querySelectorAll(".tab")];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });
  root.classList.add("tabs-ready");
  select(tabs[0]);
});

// Шапка прозрачная поверх фото первого экрана
const header = document.querySelector(".site-header");
const hero = document.querySelector(".hero");
const syncHeader = () => header.classList.toggle("at-top", scrollY < hero.offsetHeight - header.offsetHeight);
syncHeader();
addEventListener("scroll", syncHeader, { passive: true });

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && window.gsap && window.ScrollTrigger;

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  const hasSplit = !!window.SplitText;
  if (hasSplit) gsap.registerPlugin(SplitText);
  const mobile = matchMedia("(max-width: 600px)").matches;

  if (window.Lenis && !mobile) {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const target = document.querySelector(a.getAttribute("href"));
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: 0 }); }
      })
    );
  }

  // Загрузка: фото медленно оседает, строки заголовка из-под маски, затем текст
  gsap.timeline({ defaults: { ease: "power4.out", duration: 1.2 } })
    .from(".hero-media img", { scale: 1.12, duration: 2.4, ease: "power2.out" })
    .from(".hero-title .word", { yPercent: 110, stagger: 0.12 }, 0.25)
    .from(".hero-lead, .hero-actions > *, .hero-hours", { y: 18, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.75)
    .from(".site-header", { autoAlpha: 0, duration: 0.8 }, 0.4);

  // Лёгкий параллакс фото первого экрана
  if (!mobile) {
    gsap.to(".hero-media img", {
      yPercent: 8, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
  }

  // Тонкие линии прорисовываются слева направо
  gsap.utils.toArray(".rule").forEach((el) =>
    gsap.from(el, { scaleX: 0, duration: 1.4, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 90%" } })
  );

  // Заголовки секций — по строкам, маска снизу вверх
  const heads = gsap.utils.toArray(".h2, .h-split");
  if (hasSplit) {
    heads.forEach((el) => {
      SplitText.create(el, {
        type: "lines", mask: "lines", autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, {
          yPercent: 105, duration: 1.1, ease: "power4.out", stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 88%" },
        }),
      });
    });
  } else {
    heads.forEach((el) => gsap.from(el, { y: 24, autoAlpha: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
  }

  // Фото: мягкое раскрытие и параллакс
  gsap.utils.toArray(".reveal-img").forEach((el) => {
    const img = el.querySelector("img");
    gsap.fromTo(el, { clipPath: "inset(12% 8% 12% 8%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power3.inOut",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
    if (!mobile) {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    }
  });

  // Текст — fade с небольшим подъёмом
  ScrollTrigger.batch(".fade", {
    start: "top 90%",
    onEnter: (items) => gsap.fromTo(items, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 1, ease: "power3.out" }),
  });

  // Цифры прайса проступают по очереди
  ScrollTrigger.create({
    trigger: ".prices", start: "top 85%", once: true,
    onEnter: () => gsap.fromTo(".prices li", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.15, duration: 1, ease: "power2.out" }),
  });

  // Строки услуг и шагов
  ScrollTrigger.batch(".svc li, .steps li", {
    start: "top 92%",
    onEnter: (items) => gsap.from(items, { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: "power3.out" }),
  });
}
