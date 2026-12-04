(function () {
  // Отзывы по одному (без JS — все подряд)
  const stage = document.querySelector("[data-reviews]");
  if (stage) {
    const cards = [...stage.children];
    const ctr = stage.nextElementSibling;
    const dots = ctr.querySelector(".review-dots");
    let i = 0;
    const show = (n) => {
      i = (n + cards.length) % cards.length;
      cards.forEach((c, k) => {
        c.classList.toggle("is-active", k === i);
        c.setAttribute("aria-hidden", String(k !== i));
      });
      [...dots.children].forEach((d, k) => d.setAttribute("aria-selected", String(k === i)));
    };
    cards.forEach((_, n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", `Отзыв ${n + 1} из ${cards.length}`);
      b.addEventListener("click", () => show(n));
      dots.append(b);
    });
    ctr.querySelectorAll("[data-dir]").forEach((b) => b.addEventListener("click", () => show(i + Number(b.dataset.dir))));
    let sx = null;
    stage.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    stage.addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    });
    stage.classList.add("is-one");
    ctr.hidden = false;
    show(0);
  }

  // Движение — только если GSAP загрузился и пользователь не просил меньше анимаций
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  document.documentElement.classList.add("js");
  const split = !!window.SplitText;
  gsap.registerPlugin(ScrollTrigger, ...(split ? [SplitText] : []));

  // Загрузка: колонка, заголовок из-под маски, лепесток-фото, цена, кнопки
  const tl = gsap.timeline({ defaults: { ease: "power4.out", duration: 1 } });
  tl.from(".aside", { autoAlpha: 0, x: -16, duration: 0.7, clearProps: "transform" }, 0);
  if (split) {
    // маска по словам — не зависит от переноса строк до загрузки шрифта
    const s = SplitText.create(".hero-title", { type: "words", mask: "words" });
    tl.from(s.words, { yPercent: 115, stagger: 0.07 }, 0.15);
  }
  tl.from(".hero-media .petal-window", { y: 40, scale: 1.06, autoAlpha: 0, duration: 1.2 }, 0.3)
    .from(".corner", { autoAlpha: 0, stagger: 0.05, duration: 0.8 }, 0.4)
    .from(".hero-lead", { y: 16, autoAlpha: 0, duration: 0.8 }, 0.5)
    .from(".hero-actions > *", { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.8, clearProps: "transform" }, 0.65)
    .from(".sticker-price", { y: 24, rotate: -10, autoAlpha: 0, duration: 0.9, ease: "back.out(1.6)" }, 0.9);

  // Мягкий подъём блоков
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    // clearProps — чтобы после появления снова работали CSS-наклоны и наведения
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.9, ease: "power3.out", clearProps: "transform" }),
  });

  // Главный приём: text-mask-reveal заголовков секций
  if (split) {
    document.querySelectorAll("[data-split]").forEach((el) => {
      SplitText.create(el, {
        type: "lines,words", mask: "lines", autoSplit: true,
        onSplit: (self) => gsap.from(self.words, {
          yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.04,
          scrollTrigger: { trigger: el, start: "top 85%" },
        }),
      });
    });
  }

  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
