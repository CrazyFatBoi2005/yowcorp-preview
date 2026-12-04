const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && window.gsap && window.ScrollTrigger;
const isPhone = matchMedia("(max-width: 640px)").matches;

// Sticky photo of split-scroll: switch image to the block in view (works without GSAP too)
(function splitPhotos() {
  const imgs = document.querySelectorAll(".split-frame img");
  const num = document.querySelector(".split-num");
  const name = document.querySelector(".split-name");
  if (!imgs.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const key = e.target.dataset.photo;
      if ([...imgs].some((img) => img.dataset.for === key)) {
        imgs.forEach((img) => img.classList.toggle("is-on", img.dataset.for === key));
      }
      num.textContent = e.target.dataset.num;
      name.textContent = e.target.dataset.name;
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll("[data-photo]").forEach((s) => io.observe(s));
})();

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !isPhone) {
    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  intro();
  lines();
  headings();
  photos();
  cards();
  reveals();
}

function intro() {
  const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.4 } });
  tl.from(".hero-bg img", { scale: 1.12, duration: 2.4, ease: "power2.out" }, 0)
    .from(".hero-bg", { autoAlpha: 0, duration: 1.2, ease: "power1.out" }, 0)
    .from(".site-header", { yPercent: -100, duration: 0.9 }, 0.2)
    .from(".hero-title .in", { yPercent: 110, stagger: 0.12 }, 0.4)
    .from(".hero-lead, .hero-actions > *", { y: 18, autoAlpha: 0, stagger: 0.1, duration: 1.1 }, 0.9);
  if (!isPhone) {
    gsap.to(".hero-bg img", {
      yPercent: 8, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
  }
}

// Тонкие линии прорисовываются слева направо
function lines() {
  document.querySelectorAll(".frame").forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => el.classList.add("is-drawn") });
  });
}

// Заголовки — по строкам, маска снизу вверх
function headings() {
  if (!window.SplitText) return;
  gsap.registerPlugin(SplitText);
  document.fonts.ready.then(() => {
    document.querySelectorAll(".split-lines").forEach((h) => {
      SplitText.create(h, {
        type: "lines", mask: "lines", autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 105, duration: 1.2, ease: "expo.out", stagger: 0.1,
          scrollTrigger: { trigger: h, start: "top 88%", once: true },
        }),
      });
    });
  });
}

// Фото раскрываются снизу вверх (встречный сдвиг маски и картинки) + лёгкий параллакс
function photos() {
  const targets = [".reveal-img", ".w-flip-gallery-link"];
  document.querySelectorAll(targets.join(",")).forEach((wrap) => {
    const img = wrap.querySelector("img");
    gsap.timeline({ scrollTrigger: { trigger: wrap, start: "top 90%", once: true } })
      .from(wrap, { yPercent: 100, duration: 1.4, ease: "expo.out", clearProps: "transform" }, 0)
      .from(img, { yPercent: -100, scale: 1.15, duration: 1.4, ease: "expo.out", clearProps: "transform" }, 0);
  });
  if (isPhone) return;
  gsap.utils.toArray(".reveal-img").forEach((wrap) => {
    gsap.fromTo(wrap.querySelector("img"), { y: -20 }, {
      y: 20, ease: "none",
      scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}

// Карточки цен и шаги — мягкий каскад
function cards() {
  gsap.set(".price-card, .grid-item", { y: isPhone ? 20 : 40 });
  ScrollTrigger.batch(".price-card, .grid-item", {
    start: "top 92%",
    onEnter: (items) => gsap.to(items, {
      y: 0, autoAlpha: 1, stagger: 0.09, duration: 1.1, ease: "power3.out", clearProps: "transform",
    }),
  });
}

function reveals() {
  gsap.set("[data-reveal]", { y: 24 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 1.1, ease: "power3.out" }),
  });
}
