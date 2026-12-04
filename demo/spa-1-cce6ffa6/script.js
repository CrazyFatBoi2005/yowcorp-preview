const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = matchMedia("(max-width: 720px)").matches;
// Прячем элементы для анимации, только если GSAP точно есть. Иначе сайт остаётся как в HTML
const motion = !reduce && window.gsap && window.ScrollTrigger;

steamPause();

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !mobile) {
    const lenis = new Lenis({ lerp: 0.08 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  intro();
  headings();
  lists();
  photos();
  reveals();
  story();
}

// Пар не крутится, когда первый экран ушёл из вида
function steamPause() {
  const steam = document.querySelector(".steam");
  if (!steam || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([e]) => steam.classList.toggle("is-paused", !e.isIntersecting)).observe(steam);
}

// Загрузка: фото медленно проявляется из полумрака, название поднимается из-под маски
function intro() {
  gsap.timeline({ defaults: { ease: "power3.out", duration: 1.2 } })
    .from(".hero-img", { scale: 1.12, duration: 2.4, ease: "power2.out" })
    .from(".hero-media", { autoAlpha: 0, duration: 1.4 }, 0)
    .from(".site-header", { yPercent: -100, duration: 0.8 }, 0.3)
    .from(".hero-title .ln > span", { yPercent: 110, duration: 1.4, ease: "power4.out" }, 0.5)
    .from(".hero-tagline", { y: 20, autoAlpha: 0 }, 1.0)
    .from(".hero-actions > *", { y: 20, autoAlpha: 0, stagger: 0.1 }, 1.15);

  if (!mobile) {
    gsap.to(".hero-img", {
      yPercent: 8, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
  }
}

// Заголовки по строкам: маска снизу вверх
function headings() {
  gsap.utils.toArray("[data-lines]").forEach((h) => {
    gsap.from(h.querySelectorAll(".ln > span"), {
      yPercent: 110, duration: 1.2, stagger: 0.12, ease: "power4.out",
      scrollTrigger: { trigger: h, start: "top 85%", once: true },
    });
  });
  gsap.utils.toArray(".label").forEach((l) => {
    gsap.from(l, { autoAlpha: 0, x: -12, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: l, start: "top 88%", once: true } });
  });
}

// Строки списков проступают по очереди, линии прорисовываются слева направо
function lists() {
  gsap.utils.toArray(".ruled").forEach((list) => {
    const rows = gsap.utils.toArray(list.children);
    gsap.set(rows, { autoAlpha: 0, y: mobile ? 10 : 18 });
    ScrollTrigger.create({
      trigger: list, start: "top 82%", once: true,
      onEnter: () => {
        rows.forEach((r, i) => setTimeout(() => r.classList.add("is-in"), i * 110));
        gsap.to(rows, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.11, ease: "power3.out" });
      },
    });
  });
}

// Фото раскрываются через clip-path, внутри — лёгкий параллакс
function photos() {
  gsap.utils.toArray(".reveal-img").forEach((fig) => {
    const img = fig.querySelector("img");
    gsap.fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power3.inOut",
      scrollTrigger: { trigger: fig, start: "top 85%", once: true },
    });
    gsap.from(img, { scale: 1.15, duration: 1.8, ease: "power2.out", scrollTrigger: { trigger: fig, start: "top 85%", once: true } });
    if (!mobile) {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: "none",
        scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true },
      });
    }
  });
}

function reveals() {
  gsap.set("[data-reveal]", { y: 24 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 1, ease: "power3.out" }),
  });
}

// pinned-story: отзывы сменяют друг друга, пока секция закреплена (только компьютер)
function story() {
  gsap.matchMedia().add("(min-width: 900px)", () => {
    const steps = gsap.utils.toArray(".story-step");
    gsap.timeline({
      scrollTrigger: { trigger: ".story", start: "top top", end: `+=${steps.length * 80}%`, scrub: 0.8, pin: true },
    })
      .from(steps.slice(1), { yPercent: 30, autoAlpha: 0, stagger: 1, duration: 1 })
      .to(steps.slice(0, -1), { autoAlpha: 0, stagger: 1, duration: 0.6 }, 0.1);
  });
}
