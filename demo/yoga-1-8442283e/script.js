/* Прана — сайт дышит медленно. Без JS всё видно и работает. */

// Вкладки цен: без JS видны все группы подряд
document.querySelectorAll("[data-tabs]").forEach((box) => {
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).classList.toggle("is-active", on);
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
  box.classList.add("tabs-on");
});

// Сегодняшний день в таблице часов — по времени Алматы
try {
  const wd = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Almaty" }).format(new Date());
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
  const row = document.querySelector(`.hours tr[data-day="${day}"]`);
  if (row) row.classList.add("is-today");
} catch (e) { /* нет Intl с часовыми поясами — просто таблица */ }

// Счётчик слайдера на телефоне
document.querySelectorAll("[data-slider]").forEach((s) => {
  const out = s.nextElementSibling, n = s.children.length;
  if (!out || !out.classList.contains("slider-count")) return;
  const show = () => {
    const step = s.children[0].offsetWidth + 12;
    out.textContent = `${Math.min(Math.round(s.scrollLeft / step) + 1, n)} / ${n}`;
  };
  s.addEventListener("scroll", show, { passive: true });
  show();
});

// Движение — только если GSAP загрузился и человек не просил меньше анимаций
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = !reduce && window.gsap && window.ScrollTrigger;

if (motion) {
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.08, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  intro();
  reveals();
  horizontal();
}

// Загрузка: как спокойный вдох — всё проявляется медленно и по очереди
function intro() {
  const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1.2 } });
  tl.from(".site-header", { yPercent: -100, autoAlpha: 0, duration: 0.9 })
    .from(".hero-title .w > span", { yPercent: 110, stagger: 0.07, duration: 1.3, ease: "power4.out" }, "<0.15")
    .from(".hero-lead", { y: 16, autoAlpha: 0 }, "-=0.9")
    .from(".hero-media img", { scale: 1.12, autoAlpha: 0, duration: 1.6, ease: "power2.out" }, "<-0.3")
    .from(".breath-ring", { scale: 0.85, autoAlpha: 0 }, "-=1.1")
    .from(".hero-panel--actions > *", { y: 20, autoAlpha: 0, stagger: 0.1, duration: 1 }, "-=1");
}

function reveals() {
  gsap.set("[data-reveal]", { y: 24 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: (items) => gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 1.3, ease: "power2.out" }),
  });
}

// Главный приём: лента фото едет вбок, пока страница идёт вниз (только компьютер)
function horizontal() {
  gsap.matchMedia().add("(min-width: 900px)", () => {
    const section = document.querySelector(".h-section");
    const track = section && section.querySelector(".h-track");
    if (!track) return;
    section.classList.add("h-on");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: section, start: "top top", end: () => `+=${dist()}`,
        scrub: 1, pin: true, invalidateOnRefresh: true,
      },
    });
    ScrollTrigger.refresh();
    return () => section.classList.remove("h-on"); // matchMedia сам откатит анимацию
  });
}
