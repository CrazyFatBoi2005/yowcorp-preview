/* Лапа — живой статус, смена фото в split-scroll, анимации GSAP. */

// 1. «Сейчас открыто» по времени Алматы. Каждый день 09:00–21:00 (brief.schedule). Без JS — просто часы.
(function status() {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Almaty", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t) => Number(parts.find((p) => p.type === t).value);
    const min = get("hour") * 60 + get("minute");
    const open = min >= 9 * 60 && min < 21 * 60;
    const text = open ? "Открыто до 21:00" : "Откроемся в 09:00";
    document.querySelectorAll("[data-status]").forEach((el) => {
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      const t = el.querySelector("[data-status-text]");
      if (t) t.textContent = text;
    });
  } catch (_) { /* старый браузер — остаются часы из HTML */ }
})();

// 2. Split-scroll: прилипшее фото слева меняется под текущий блок (только компьютер, без GSAP)
(function splitPhotos() {
  const imgs = document.querySelectorAll(".split-frame img");
  const tag = document.querySelector("[data-split-tag]");
  if (!imgs.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const key = e.target.dataset.key;
      imgs.forEach((img) => img.classList.toggle("is-on", img.dataset.key === key));
      if (tag) tag.textContent = e.target.dataset.tag;
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll(".block[data-key]").forEach((b) => io.observe(b));
})();

// 3. Движение — только если GSAP загрузился и пользователь не просил меньше анимаций
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && window.gsap && window.ScrollTrigger;
if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger, ...(window.SplitText ? [SplitText] : []));
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  intro();
  reveals();
  maskHeadings();
}

// Загрузка: шапка → фото → заголовок из-под маски → подзаголовок и кнопки
function intro() {
  const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1 } });
  tl.from(".site-header", { y: -24, autoAlpha: 0, duration: 0.7 })
    .from(".hero-media img", { scale: 1.12, autoAlpha: 0, duration: 1.4, ease: "power2.out" }, 0)
    .from(".hero-frame", { autoAlpha: 0, duration: 0.8 }, 0.5)
    .from(".hero-lead, .hero-actions > *", { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.8 }, 0.75);

  const title = document.querySelector(".hero-title");
  if (window.SplitText) {
    SplitText.create(title, {
      type: "lines,words", mask: "lines", autoSplit: true,
      onSplit: (self) => gsap.from(self.words, { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.06, delay: 0.25 }),
    });
  } else {
    gsap.from(title, { y: 30, autoAlpha: 0, duration: 1, delay: 0.25 });
  }
}

// Мягкое проявление с лёгким подъёмом
function reveals() {
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.9, ease: "power3.out" }),
  });
}

// Главный приём text-mask-reveal: заголовки секций выезжают построчно из-под маски
function maskHeadings() {
  if (!window.SplitText) return;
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
