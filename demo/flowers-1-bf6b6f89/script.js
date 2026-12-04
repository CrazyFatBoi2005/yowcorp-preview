/* Флёр — движение: «шлёп» при загрузке, line-draw маркером при прокрутке */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Прячем элементы для анимации, только если GSAP точно есть. Иначе сайт остаётся как в HTML
const motion = !reduce && window.gsap && window.ScrollTrigger;

/* ---------- слайдер галереи на телефоне: счётчик «2 / 5» ---------- */
document.querySelectorAll("[data-slider]").forEach((s) => {
  const out = s.nextElementSibling, n = s.children.length;
  if (!out || !n) return;
  const show = () => {
    const step = s.children[0].offsetWidth + 12;
    out.textContent = `${Math.min(Math.round(s.scrollLeft / step) + 1, n)} / ${n}`;
  };
  s.addEventListener("scroll", show, { passive: true });
  show();
});

/* ---------- услуги: фото всплывает у курсора ---------- */
if (matchMedia("(hover: hover) and (min-width: 721px)").matches) {
  document.querySelectorAll(".svc").forEach((row) => {
    row.addEventListener("mousemove", (e) => {
      const r = row.getBoundingClientRect();
      row.style.setProperty("--x", `${Math.min(e.clientX - r.left + 32, r.width - 230)}px`);
      row.style.setProperty("--y", `${e.clientY - r.top - 140}px`);
    }, { passive: true });
  });
}

/* ---------- отзывы по одному ---------- */
const rev = document.querySelector("[data-reviews]");
if (rev) {
  const cards = [...rev.querySelectorAll(".rev-card")];
  const dots = rev.querySelector(".rev-dots");
  cards.forEach(() => dots.appendChild(document.createElement("i")));
  rev.querySelector(".rev-track").setAttribute("aria-live", "polite");
  let cur = 0;
  const go = (i, dir) => {
    cards[cur].classList.remove("is-active");
    if (motion) gsap.set(cards[cur], { clearProps: "transform,opacity,visibility" });
    cur = (i + cards.length) % cards.length;
    cards[cur].classList.add("is-active");
    [...dots.children].forEach((d, k) => d.classList.toggle("is-on", k === cur));
    if (motion && dir) {
      gsap.fromTo(cards[cur], { y: -50, rotation: dir * 7, autoAlpha: 0 },
        { y: 0, rotation: 0, autoAlpha: 1, duration: 0.6, ease: "back.out(1.7)" });
    }
  };
  rev.classList.add("rev-on");
  go(0);
  rev.querySelectorAll(".rev-btn").forEach((b) => {
    const dir = Number(b.dataset.dir);
    b.addEventListener("click", () => go(cur + dir, dir));
  });
}

/* ---------- GSAP ---------- */
if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  intro();
  reveals();
  lineDraw();
}

// длина линии для «рисования»; у скрытых на телефоне SVG длины может не быть
function prep(path) {
  let len = 0;
  try { len = path.getTotalLength(); } catch (e) { return null; }
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  return path;
}

function intro() {
  const heroPaths = gsap.utils.toArray(".draw-hero path").map(prep).filter(Boolean);
  const tl = gsap.timeline({ defaults: { ease: "back.out(1.6)", duration: 0.7 } });
  tl.from(".poster", { autoAlpha: 0, scale: 0.97, duration: 0.45, ease: "power2.out" })
    .from(".hero-title .ch", { yPercent: -90, rotation: (i) => (i % 2 ? 18 : -18), autoAlpha: 0, stagger: 0.07 }, "-=0.15")
    .from(".hero-photo", { y: -70, rotation: 10, autoAlpha: 0, duration: 0.8 }, "<0.1")
    .from(".hero-photo .tape", { scaleX: 0, duration: 0.35, stagger: 0.08, ease: "power2.out" }, "-=0.35")
    .from(".hero-tag", { rotation: -35, autoAlpha: 0, duration: 1.3, ease: "elastic.out(1, 0.35)" }, "<")
    .from(".corner, .hero-tagline, .hero-sub, .hero-actions > .tilt, .hero-actions > .btn, .hero-stickers .sticker",
      { y: 18, autoAlpha: 0, stagger: 0.05, duration: 0.5, ease: "power3.out" }, "<0.05")
    .to(heroPaths, { strokeDashoffset: 0, duration: 0.6, stagger: 0.15, ease: "power2.inOut" }, "-=0.3");
}

function reveals() {
  gsap.set("[data-reveal]", { y: 34 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    once: true,
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: "back.out(1.4)" }),
  });
}

// главный приём line-draw: подчёркивания, маршрут букета, галочки
function lineDraw() {
  gsap.utils.toArray(".draw path").forEach((path) => {
    if (!prep(path)) return;
    gsap.to(path, {
      strokeDashoffset: 0, ease: "none",
      scrollTrigger: { trigger: path.closest("svg"), start: "top 88%", end: "bottom 50%", scrub: true },
    });
  });
}
