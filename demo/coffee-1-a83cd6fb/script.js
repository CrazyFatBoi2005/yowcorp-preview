(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- «Открыто сейчас» по времени Алматы (UTC+5), каждый день 08:00–22:00 ---- */
  const almaty = new Date(Date.now() + 5 * 3600e3); // читаем через getUTC*
  const hour = almaty.getUTCHours() + almaty.getUTCMinutes() / 60;
  const open = hour >= 8 && hour < 22;
  const months = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const day = hour >= 22 ? new Date(almaty.getTime() + 24 * 3600e3) : almaty;
  const date = `${day.getUTCDate()} ${months[day.getUTCMonth()]}`;

  document.querySelectorAll("[data-status]").forEach((el) => {
    el.textContent = open ? "Сейчас открыто" : "Откроемся";
  });
  document.querySelectorAll(".sticker b").forEach((el) => { el.textContent = open ? "до 22:00" : "в 08:00"; });
  document.querySelectorAll("[data-status-line]").forEach((el) => {
    el.textContent = open ? "Сейчас открыто — до 22:00" : "Закрыто, откроемся в 08:00";
    el.classList.toggle("is-closed", !open);
  });
  document.querySelectorAll("[data-stamp]").forEach((el) => {
    el.textContent = open || hour < 8 ? `Действителен сегодня, ${date}` : `Действителен завтра, ${date}`;
  });

  /* ---- меню: фото всплывает рядом с курсором (только мышь) ---- */
  if (matchMedia("(hover: hover) and (min-width: 721px)").matches) {
    document.querySelectorAll(".menu-row").forEach((row) => {
      const img = row.querySelector("img.row-img");
      if (!img) return;
      row.addEventListener("mousemove", (e) => {
        const r = row.getBoundingClientRect();
        const x = Math.min(e.clientX - r.left + 32, r.width - img.offsetWidth);
        row.style.setProperty("--mx", `${x}px`);
        row.style.setProperty("--my", `${e.clientY - r.top}px`);
      }, { passive: true });
    });
  }

  /* ---- GSAP: прячем элементы только если библиотека загрузилась ---- */
  const motion = !reduce && window.gsap && window.ScrollTrigger;
  if (!motion) return;
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  // загрузка: шапка → название → арка с фото → наклейки → кнопки
  gsap.timeline({ defaults: { ease: "power4.out", duration: 1 } })
    .from(".site-header", { yPercent: -100, autoAlpha: 0, duration: 0.6 })
    .from(".hero-title .word", { yPercent: 110, stagger: 0.08 }, "<0.1")
    .from(".hero-arch", { yPercent: 10, autoAlpha: 0, duration: 0.9 }, "<0.15")
    .from(".hero-arch img", { scale: 1.15, duration: 1.4 }, "<")
    .from(".hero-tagline", { scale: 0.6, rotate: -9, autoAlpha: 0, ease: "back.out(2)", duration: 0.7 }, "-=1.1")
    .from(".sticker", { scale: 0, rotate: -120, ease: "back.out(1.8)", duration: 0.8 }, "-=0.8")
    .from(".hero-actions", { y: 20, autoAlpha: 0, clearProps: "transform" }, "-=0.7");

  // scrub-scale: фото растёт от карточки до полного экрана (создаём до reveal — pin сдвигает всё ниже)
  gsap.matchMedia().add({ desk: "(min-width: 721px)", mob: "(max-width: 720px)" }, (ctx) => {
    const { desk } = ctx.conditions;
    gsap.timeline({
      scrollTrigger: desk
        ? { trigger: ".grow-stage", start: "top top", end: "+=100%", scrub: true, pin: true }
        : { trigger: ".grow-stage", start: "top bottom", end: "center center", scrub: true },
    })
      .fromTo(".grow-media", { scale: desk ? 0.58 : 0.82 }, { scale: 1, ease: "none" })
      .fromTo(".grow-caption", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: "none", duration: 0.3 }, "-=0.35");
  });

  // появление при прокрутке — пружинисто, как наклейка
  gsap.set("[data-reveal]", { y: 40 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, {
      autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: "back.out(1.5)", clearProps: "transform",
      onComplete: () => items.forEach((el) => el.classList.add("is-in")),
    }),
  });
})();
