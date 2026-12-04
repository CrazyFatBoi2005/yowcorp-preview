const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && window.gsap && window.ScrollTrigger;
const small = matchMedia("(max-width: 640px)").matches;

// Шлейф в первом экране: облака стоят на паузе, когда экран не виден
(function smokePause() {
  const smoke = document.querySelector(".smoke");
  if (!smoke || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([e]) => smoke.classList.toggle("paused", !e.isIntersecting)).observe(smoke);
  document.addEventListener("visibilitychange", () => smoke.classList.toggle("paused", document.hidden));
})();

// Стопка отзывов работает и без GSAP: только классы и transform
(function stack() {
  const root = document.querySelector(".reviews");
  const cards = [...document.querySelectorAll(".review")];
  const controls = document.querySelector(".stack-controls");
  if (!root || cards.length < 2) return;
  root.classList.add("stacked");
  controls.hidden = false;
  let i = 0;
  const count = document.querySelector("[data-count]");
  function render() {
    cards.forEach((c, k) => {
      const pos = (k - i + cards.length) % cards.length;
      c.style.zIndex = cards.length - pos;
      c.style.transform = `translate(${pos * 8}px, ${pos * 8}px)`;
      c.style.opacity = pos > 2 ? 0 : 1 - pos * 0.3;
      c.setAttribute("aria-hidden", pos ? "true" : "false");
    });
    count.textContent = `${i + 1} / ${cards.length}`;
  }
  document.querySelector("[data-next]").onclick = () => { i = (i + 1) % cards.length; render(); };
  document.querySelector("[data-prev]").onclick = () => { i = (i - 1 + cards.length) % cards.length; render(); };
  let x0 = null;
  const st = root.querySelector(".stack");
  st.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  st.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) { i = (i + (dx < 0 ? 1 : -1) + cards.length) % cards.length; render(); }
    x0 = null;
  });
  render();
})();

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger, ...(window.SplitText ? [SplitText] : []));
  if (window.Lenis && !small) {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  intro();
  reveals();
  rows();
  lines();
  photo();
  maskHeadings();
}

function intro() {
  gsap.timeline({ defaults: { ease: "power3.out", duration: 1.1 }, delay: 0.5 })
    .fromTo([".hero-lead", ".hero-actions > *", ".hero-note"], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.12 });
}

function reveals() {
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 1.1, ease: "power3.out" }),
  });
}

// строки прайса и списков проступают по очереди
function rows() {
  document.querySelectorAll("[data-rows]").forEach((list) => {
    gsap.from(list.children, {
      opacity: 0, y: small ? 12 : 24, duration: small ? 0.7 : 1, ease: "power3.out", stagger: small ? 0.08 : 0.12,
      scrollTrigger: { trigger: list, start: "top 85%" },
    });
  });
}

// тонкие линии прорисовываются слева направо
function lines() {
  document.querySelectorAll(".num, .route-facts, .ruled").forEach((el) => el.classList.add("draw"));
  ScrollTrigger.batch(".draw", {
    start: "top 90%",
    onEnter: (items) => items.forEach((el) => el.classList.add("drawn")),
  });
}

// фото раскрывается шторкой и слегка плывёт
function photo() {
  const clip = document.querySelector(".reveal-clip");
  if (!clip) return;
  gsap.fromTo(clip, { clipPath: "inset(100% 0 0 0)" }, {
    clipPath: "inset(0% 0 0 0)", duration: 1.6, ease: "power3.inOut",
    scrollTrigger: { trigger: clip, start: "top 80%" },
  });
  if (!small) {
    gsap.fromTo(clip.querySelector("img"), { yPercent: -6 }, {
      yPercent: 6, ease: "none",
      scrollTrigger: { trigger: clip, start: "top bottom", end: "bottom top", scrub: true },
    });
  }
}

// text-mask-reveal: заголовки выезжают построчно из-под маски
function maskHeadings() {
  const title = document.querySelector(".hero-title");
  if (!window.SplitText) { gsap.set(title, { visibility: "visible" }); return; }
  document.fonts.ready.then(() => {
    gsap.set(title, { visibility: "visible" });
    document.querySelectorAll("[data-split]").forEach((el) => {
      const hero = el.classList.contains("hero-title");
      SplitText.create(el, {
        type: "lines", mask: "lines", autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 105, duration: hero ? 1.4 : 1.1, ease: "power4.out", stagger: 0.12,
          scrollTrigger: hero ? undefined : { trigger: el, start: "top 85%" },
        }),
      });
    });
  });
}
