(() => {
  /* «Открыто сейчас» по времени Алматы. Без JS остаётся «Каждый день 08:00–20:00» */
  try {
    const parts = new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Asia/Almaty", hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t) => Number(parts.find((p) => p.type === t).value);
    const mins = get("hour") * 60 + get("minute");
    const open = mins >= 8 * 60 && mins < 20 * 60;
    document.querySelectorAll("[data-status]").forEach((el) => {
      el.classList.add(open ? "is-open" : "is-closed");
      el.querySelector("span").textContent = open ? "Открыто до 20:00" : "Закрыто, откроемся в 08:00";
    });
  } catch (e) { /* оставляем часы из HTML */ }

  /* Отзывы по одному. Без JS — все подряд */
  const rv = document.querySelector("[data-reviews]");
  if (rv) {
    const items = [...rv.querySelectorAll(".rv")];
    const nav = rv.querySelector(".rv-nav");
    const dots = rv.querySelector(".rv-dots");
    let cur = 0;
    const go = (k) => {
      cur = (k + items.length) % items.length;
      items.forEach((el, n) => el.classList.toggle("is-active", n === cur));
      btns.forEach((b, n) => b.setAttribute("aria-current", String(n === cur)));
    };
    const btns = items.map((_, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Отзыв ${k + 1} из ${items.length}`);
      b.addEventListener("click", () => go(k));
      dots.append(b);
      return b;
    });
    nav.querySelectorAll("[data-dir]").forEach((b) => b.addEventListener("click", () => go(cur + Number(b.dataset.dir))));
    rv.querySelector(".rv-track").setAttribute("aria-live", "polite");
    rv.classList.add("rv-on");
    nav.hidden = false;
    go(0);
  }

  /* Указатель «вы здесь» в левой колонке */
  const asideNav = document.querySelector(".aside-nav");
  if (asideNav && "IntersectionObserver" in window) {
    const marker = asideNav.querySelector(".here");
    const links = new Map([...asideNav.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const a = links.get(e.target.id);
        links.forEach((l) => l.removeAttribute("aria-current"));
        a.setAttribute("aria-current", "true");
        marker.style.height = a.offsetHeight + "px";
        marker.style.transform = `translateY(${a.offsetTop}px)`;
        marker.style.opacity = "1";
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    links.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* Движение — только если GSAP загрузился и анимации не выключены */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motion = !reduce && window.gsap && window.ScrollTrigger;
  if (!motion) return;
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  // загрузка: колонка, слова заголовка, фото, кнопки (~1.5 с)
  // clearProps: иначе инлайновый transform перебивает CSS-наведение у кнопок
  gsap.timeline({ defaults: { ease: "power4.out", duration: 1, clearProps: "transform" } })
    .from(".site-aside > *", { y: -16, autoAlpha: 0, stagger: 0.05, duration: 0.6 })
    .from(".hero-title .word", { yPercent: 110, stagger: 0.06 }, "<0.1")
    .from(".hero-media", { autoAlpha: 0, duration: 0.8 }, "<0.15")
    .from(".hero-media img", { scale: 1.12, duration: 1.4 }, "<")
    .from(".price-tag", { yPercent: 100, autoAlpha: 0, duration: 0.6 }, "-=0.9")
    .from(".lead, .hero-actions > *", { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.7 }, "-=1");

  // появление блоков: построчно, коротко, без пружин
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: "power3.out", clearProps: "transform" }),
  });

  // главный приём scrub-scale: фото гостиной растёт от карточки до всей колонки
  const mm = gsap.matchMedia();
  mm.add("(min-width: 721px)", () => {
    gsap.timeline({
      scrollTrigger: { trigger: ".grow", start: "top top", end: "+=100%", scrub: true, pin: true },
    })
      .fromTo(".grow-media", { scale: 0.62 }, { scale: 1, ease: "none" })
      .from(".grow-cap", { autoAlpha: 0, y: 20, duration: 0.25 }, ">-0.2");
  });
  mm.add("(max-width: 720px)", () => {
    gsap.fromTo(".grow-media", { scale: 0.82 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: ".grow", start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
