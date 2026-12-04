const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Прячем элементы для анимации, только если GSAP точно есть. Иначе сайт остаётся как в HTML
const motion = !reduce && window.gsap && window.ScrollTrigger;

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  intro();
  reveals();
  lineDraw();
}

function prepPath(path) {
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  return len;
}

// Загрузка: ламели фасада прорастают снизу, затем название выходит из-под маски
function intro() {
  const lines = gsap.utils.toArray(".hero-lines path");
  lines.forEach(prepPath);
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  tl.to(lines, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.06 })
    .fromTo(".hero-measure", { autoAlpha: 0, scaleY: 0, transformOrigin: "50% 0%" }, { autoAlpha: 1, scaleY: 1, duration: 1.2 }, 0.2)
    .fromTo(".hero-title .word", { autoAlpha: 1, yPercent: 105 }, { yPercent: 0, duration: 1.4 }, 0.25)
    .fromTo(".hero-tagline", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1.2 }, 0.7)
    .fromTo(".hero-actions > *", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1 }, 0.9);
}

function reveals() {
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 1.2, ease: "power3.out" }),
  });
}

// Главный приём: линии дорисовываются при прокрутке — орбита у программ и маршрут
function lineDraw() {
  gsap.utils.toArray(".main section:not(.hero) .draw path").forEach((path) => {
    prepPath(path);
    gsap.to(path, {
      strokeDashoffset: 0, ease: "none",
      scrollTrigger: { trigger: path.closest("svg"), start: "top 85%", end: "bottom 45%", scrub: true },
    });
  });
}
