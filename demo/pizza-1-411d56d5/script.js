(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = !reduce && window.gsap && window.ScrollTrigger;

  /* ---------- сегодня по времени Алматы (UTC+5): подсветка дня и статус ---------- */
  var t = new Date(Date.now() + 5 * 3600e3);
  var day = (t.getUTCDay() + 6) % 7; // 0 = Пн
  var hour = t.getUTCHours() + t.getUTCMinutes() / 60;
  var cell = document.querySelector('.week [data-day="' + day + '"]');
  if (cell) { cell.classList.add("is-today"); cell.setAttribute("aria-current", "date"); }
  var today = document.querySelector("[data-today]");
  if (today) {
    var open = hour >= 11 && hour < 23;
    today.textContent = open ? "Сейчас открыто, работаем до 23:00"
      : hour < 11 ? "Сейчас закрыто, откроемся сегодня в 11:00"
      : "Сейчас закрыто, откроемся завтра в 11:00";
    today.classList.add(open ? "is-open" : "is-closed");
  }

  /* ---------- колода: карточки прилипают стопкой (только компьютер) ----------
     Высокая карточка получает отрицательный top: сначала прокручивается целиком, потом прилипает. */
  var cards = [].slice.call(document.querySelectorAll(".deck .card"));
  var wide = matchMedia("(min-width: 900px)");
  function deck() {
    var on = wide.matches;
    document.documentElement.classList.toggle("deck-live", on);
    cards.forEach(function (c) {
      var i = [].indexOf.call(c.parentElement.children, c); // номер в своей колоде
      c.style.top = on ? Math.min(20 + i * 14, innerHeight - c.offsetHeight - 20) + "px" : "";
    });
  }
  deck();
  addEventListener("resize", deck);

  if (!motion) return;
  document.documentElement.classList.add("js");
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- загрузка: резко, по диагонали ---------- */
  var count = document.querySelector("[data-count]");
  var n = { v: 0 };
  gsap.timeline({ defaults: { ease: "power4.out", duration: 0.9 } })
    .from(".site-header", { yPercent: -100, autoAlpha: 0, duration: 0.5 })
    .from(".hero-title .w > span", { yPercent: 110, skewY: 8, stagger: 0.06 }, "<0.1")
    .from(".hero-sub, .hero-actions > *, .board", { y: 24, autoAlpha: 0, stagger: 0.06, clearProps: "transform" }, "<0.3")
    .to(n, { v: 40, duration: 1.1, onUpdate: function () {
      if (count) count.textContent = String(Math.round(n.v)).padStart(2, "0");
    } }, "<")
    .from(".strip-tile", { x: 140, y: 70, autoAlpha: 0, stagger: 0.08 }, "<0.1");

  /* ---------- появление блоков ---------- */
  gsap.set("[data-reveal]", { y: 30 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    onEnter: function (items) { gsap.to(items, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.7, ease: "power4.out" }); },
  });

  /* ---------- stagger-grid: строки табло, плашки, плитки — волной по диагонали ---------- */
  ScrollTrigger.batch(".grid-item", {
    start: "top 90%",
    onEnter: function (items) {
      gsap.fromTo(items, { x: -40, y: 50, rotate: -3, autoAlpha: 0 },
        { x: 0, y: 0, rotate: 0, autoAlpha: 1, stagger: { each: 0.07, from: "start" }, duration: 0.7, ease: "power4.out",
          clearProps: "transform" });
    },
  });

  addEventListener("load", function () { deck(); ScrollTrigger.refresh(); });
})();
