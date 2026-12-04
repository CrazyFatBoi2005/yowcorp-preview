// Форма — движение. Без GSAP или при reduced-motion сайт остаётся как в HTML.
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && window.gsap && window.ScrollTrigger;

// Счётчик слайдера на телефоне «1 / 3» — работает и без GSAP
document.querySelectorAll("[data-slider]").forEach((s) => {
  const out = s.nextElementSibling, n = s.children.length;
  if (!out || !out.classList.contains("slider-count")) return;
  const show = () => {
    const step = s.children[0].offsetWidth + 14;
    out.textContent = `${Math.min(Math.round(s.scrollLeft / step) + 1, n)} / ${n}`;
  };
  s.addEventListener("scroll", show, { passive: true });
  addEventListener("resize", show);
  show();
});

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  intro();
  reveals();
  story();
}

// Загрузка: полосы плаката «выбиваются» рывками
function intro() {
  const tl = gsap.timeline({ defaults: { ease: "power4.out", duration: 0.8 } });
  tl.from(".site-header", { yPercent: -100, autoAlpha: 0, duration: 0.35, ease: "steps(3)" })
    .from(".hero-title .ch", { yPercent: 110, duration: 0.42, ease: "steps(3)", stagger: 0.07 }, "<0.1")
    .from(".hero-sub", { y: 24, autoAlpha: 0, duration: 0.4, ease: "steps(4)" }, "-=0.15")
    .from(".panel-b img", { yPercent: 100, duration: 0.6, ease: "steps(5)" }, "<")
    .from(".vert-tag", { xPercent: -100, duration: 0.3, ease: "steps(2)" }, "-=0.2")
    .from(".panel-c > *", { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.4, ease: "steps(3)" }, "-=0.3")
    .from(".plate", { scale: 1.6, rotate: -40, autoAlpha: 0, duration: 0.35, ease: "steps(3)" }, "-=0.15");
}

function reveals() {
  gsap.set("[data-reveal]", { y: 40 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.5, ease: "steps(5)" }),
  });
}

// pinned-story: шаги наклеиваются друг на друга, только на компьютере
function story() {
  gsap.matchMedia().add("(min-width: 900px)", () => {
    const steps = gsap.utils.toArray(".story-step");
    gsap.timeline({
      scrollTrigger: { trigger: ".story", start: "top top", end: `+=${steps.length * 80}%`, scrub: 0.6, pin: true },
    }).from(steps.slice(1), { yPercent: 115, autoAlpha: 0, stagger: 1 });
  });
}
