// Гараж 27 — без GSAP всё работает и видно; движение добавляется, только если GSAP загрузился.
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && window.gsap && window.ScrollTrigger;

/* «вы здесь» в шапке и метки глав */
(() => {
  const num = document.querySelector("[data-here-num]");
  const name = document.querySelector("[data-here-name]");
  const nav = document.querySelector(".dots");
  const dots = nav.querySelectorAll("[data-dot]");
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const s = e.target;
    num.textContent = s.dataset.num;
    name.textContent = s.dataset.name;
    dots.forEach((d) => d.classList.toggle("is-active", d.dataset.dot === s.id));
    nav.classList.toggle("is-off", s.id === "start"); // в первом экране метки не нужны и легли бы на ленту фото
  }), { rootMargin: "-45% 0px -54% 0px" });
  document.querySelectorAll(".chapter").forEach((s) => io.observe(s));
})();

/* отзывы по одному: назад / вперёд, точки, свайп */
(() => {
  const box = document.querySelector("[data-carousel]");
  if (!box) return;
  const items = [...box.children];
  const ui = box.nextElementSibling;
  const dotsBox = ui.querySelector("[data-dots]");
  let i = 0;
  items.forEach((_, k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Отзыв ${k + 1} из ${items.length}`);
    b.addEventListener("click", () => show(k, true));
    dotsBox.append(b);
  });
  function show(k, animate) {
    i = (k + items.length) % items.length;
    items.forEach((it, n) => it.classList.toggle("is-active", n === i));
    [...dotsBox.children].forEach((d, n) => d.setAttribute("aria-current", String(n === i)));
    if (animate && motion) gsap.from(items[i], { x: 32, autoAlpha: 0, duration: 0.5, ease: "power3.out" });
  }
  ui.querySelector("[data-prev]").addEventListener("click", () => show(i - 1, true));
  ui.querySelector("[data-next]").addEventListener("click", () => show(i + 1, true));
  let x0 = null;
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1), true);
    x0 = null;
  });
  box.classList.add("is-carousel");
  box.setAttribute("aria-live", "polite");
  ui.hidden = false;
  show(0, false);
})();

/* прайс: отмеченные позиции → «итого по прайсу» (только цены из прайса) */
(() => {
  const calc = document.querySelector("[data-calc]");
  const total = document.querySelector("[data-total]");
  if (!calc || !total) return;
  const out = total.querySelector("[data-sum]");
  const update = () => {
    const sum = [...calc.querySelectorAll("input:checked")].reduce((a, c) => a + Number(c.dataset.price), 0);
    out.textContent = `${sum.toLocaleString("ru-RU")} ₸`;
  };
  calc.addEventListener("change", update);
  calc.classList.add("is-live");
  total.hidden = false;
  update();
})();

/* движение */
if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  intro();
  reveals();
  parallax();
}

// загрузка: шапка, название из-под маски, текст, лента въезжает справа по сетке
function intro() {
  gsap.timeline({ defaults: { ease: "power4.out", duration: 0.9 } })
    .from(".site-header", { yPercent: -100, autoAlpha: 0, duration: 0.6 })
    .from(".hero-title .word", { yPercent: 110, stagger: 0.08 }, "<0.1")
    .from([".hero-lead", ".hero-meta"], { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.6 }, "-=0.55")
    // clearProps: иначе инлайновый transform перебьёт CSS-наведение у кнопок и плашек
    .from(".hero-actions > *", { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.6, clearProps: "transform" }, "<0.1")
    .from(".strip > *", { x: 80, autoAlpha: 0, stagger: 0.07, duration: 0.8, ease: "power3.out", clearProps: "transform" }, "-=0.6");
}

function reveals() {
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }),
  });
}

// parallax-layers: фото в ленте героя и слои манифеста идут с разной скоростью
function parallax() {
  gsap.utils.toArray("[data-speed]").forEach((el) => {
    const s = Number(el.dataset.speed);
    gsap.fromTo(el, { yPercent: 15 * s }, {
      yPercent: -15 * s, ease: "none",
      scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}
