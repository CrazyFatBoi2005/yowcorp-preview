// QR-страница Olot Bukhara: живая сцена готовки, вход страницы, угольки, рил по кнопке.
// Сцена — статичный SVG из деталей роликов (video/scripts/olot-site-scene.tsx), двигает её GSAP
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- Открыто ли сейчас (по Алматы). ЗАГЛУШКА: 09–21 — часы точки на Шемякина ----------
  var OPEN = 9, CLOSE = 21;
  try {
    var h = Number(new Intl.DateTimeFormat("ru-RU", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Almaty" }).format(new Date()));
    var st = $("#status");
    var open = h >= OPEN && h < CLOSE;
    st.lastElementChild.textContent = open ? "Открыто до " + CLOSE + ":00" : "Откроемся в 0" + OPEN + ":00";
    if (!open) st.classList.add("is-closed");
  } catch (e) {}

  // ---------- Рил: грузим только по нажатию и в качестве под скорость сети ----------
  var reel = $(".reel");
  var video = $("video", reel);
  var lastFocus = null;
  function reelSrc() {
    var c = navigator.connection || {};
    // Медленная сеть или экономия трафика — 480p; средняя — 720p; иначе 1080p 60 кадров
    var slow = c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "") || (c.downlink && c.downlink < 1.5);
    var mid = c.downlink && c.downlink < 5;
    // Адреса с версией (?v=хеш) лежат в data-атрибутах — их пишет video/scripts/olot-site-version.mjs
    // Если какого-то адреса нет — берём ближайший меньший, чтобы рил открылся в любом случае
    var d = reel.dataset;
    return slow ? d.v480 : mid ? d.v720 || d.v480 : d.v1080 || d.v720 || d.v480;
  }
  function openReel() {
    lastFocus = document.activeElement;
    if (!video.src) {
      $(".reel__frame", reel).style.backgroundImage = "url(" + reel.dataset.poster + ")";
      video.src = reelSrc();
    }
    reel.classList.add("is-open");
    video.play().catch(function () {});
    // Фокус — после того как окно стало видимым, иначе браузер его не примет
    setTimeout(function () { $(".reel__close", reel).focus(); }, 60);
    pauseScene(true);
  }
  function closeReel() {
    reel.classList.remove("is-open");
    video.pause();
    pauseScene(false);
    if (lastFocus) lastFocus.focus();
  }
  video.addEventListener("playing", function () { reel.classList.add("is-playing"); });
  video.addEventListener("waiting", function () { reel.classList.remove("is-playing"); });
  $(".play").addEventListener("click", openReel);
  $(".reel__close", reel).addEventListener("click", closeReel);
  reel.addEventListener("click", function (e) { if (e.target === reel) closeReel(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && reel.classList.contains("is-open")) closeReel(); });

  // ---------- Меню с ценами: лист снизу ----------
  var sheet = $(".sheet");
  var sheetFrom = null;
  function openSheet() {
    sheetFrom = document.activeElement;
    sheet.classList.add("is-open");
    setTimeout(function () { $(".sheet__close", sheet).focus(); }, 60);
  }
  function closeSheet() {
    sheet.classList.remove("is-open");
    if (sheetFrom) sheetFrom.focus();
  }
  $(".menu-btn").addEventListener("click", openSheet);
  $(".sheet__close", sheet).addEventListener("click", closeSheet);
  sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("is-open")) closeSheet(); });

  // ---------- Угольки над аркой ----------
  var cv = $("#embers");
  var ctx = cv.getContext("2d");
  var parts = [], W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), embersOn = !reduce;
  function size() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(p, fresh) {
    p.x = W * (0.22 + Math.random() * 0.56);
    p.y = fresh ? Math.random() * H : H + 4;
    p.r = 0.6 + Math.random() * 1.6;
    p.vy = 0.25 + Math.random() * 0.55;
    p.ph = Math.random() * 6.28;
    p.life = 0.5 + Math.random() * 0.5;
    return p;
  }
  function embers(t) {
    if (!embersOn) return;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y -= p.vy;
      p.x += Math.sin(t / 700 + p.ph) * 0.3;
      if (p.y < -4) spawn(p, false);
      var a = Math.max(0, Math.min(1, (p.y / H) * 1.6)) * p.life;
      ctx.fillStyle = "rgba(255," + (150 + ((p.ph * 20) | 0)) + ",80," + (a * 0.85).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      ctx.fillStyle = "rgba(232,100,44," + (a * 0.18).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(embers);
  }
  size();
  for (var i = 0; i < 26; i++) parts.push(spawn({}, true));
  window.addEventListener("resize", size);

  // ---------- Сцена готовки ----------
  // Печь стоит на x = 1500; самса подпрыгивает до UP; DOOR_OPEN — дверца откинута вниз.
  // Противень: p 0 — в глубине камеры (y −18, масштаб 0.62), 1 — выдвинут (y 72, масштаб 1); как в video/src/olot/oven.tsx
  var TX = 1500, UP = -640, DOOR_OPEN = -0.38;
  var TRAY_IN = { y: -18, s: 0.62 }, TRAY_OUT = { y: 72, s: 1 }, ON_TRAY = { dy: -16, s: 0.42 }, TRAY_INSIDE = 0.35;
  var DOUGH_TOP = "#f6ead3", DOUGH_UNDER = "#e2cba4";
  var scene = $("#scene");
  var cam = { x: 0, y: -10, z: 1.02 };
  var camEl = $("#cam");
  function applyCam() {
    camEl.setAttribute("transform", "scale(" + cam.z.toFixed(4) + ") translate(" + (-cam.x).toFixed(1) + " " + (-cam.y).toFixed(1) + ")");
    // Пар не считаем, пока камера у доски
    scene.classList.toggle("is-board", cam.x < 700);
  }
  applyCam();

  var cooking = null;
  function pauseScene(on) {
    if (!cooking) return;
    if (on) cooking.pause(); else cooking.resume();
  }
  // Вкладка скрыта — ничего не крутим, батарея целее
  document.addEventListener("visibilitychange", function () {
    var hidden = document.hidden;
    embersOn = !hidden && !reduce;
    if (embersOn) requestAnimationFrame(embers);
    if (cooking) hidden ? cooking.pause() : (reel.classList.contains("is-open") || cooking.resume());
  });

  function start() {
    if (!window.gsap) { document.documentElement.classList.remove("js"); return; }
    var g = window.gsap;
    // Страховка в <head> уже показала страницу без анимации — вход не проигрываем, только сцену
    var late = !document.documentElement.classList.contains("js");
    window.olotStarted = true;
    // Слабые телефоны: 40 кадров в секунду глазу почти не отличить, а батарея и процессор свободнее
    if ((navigator.hardwareConcurrency || 8) <= 4) g.ticker.fps(40);
    g.set(".reveal", { visibility: "visible" });
    if (embersOn) requestAnimationFrame(embers);

    var samsa = $("#samsa"), samsaIn = $("#samsaIn"), samsaOut = $("#samsaOut");
    var pieces = $$("#fill > g > g"), zira = $$("#fill > g > ellipse");
    var seams = $$("#raw path[pathLength]");
    var shine = $("#gold rect");
    var burst = $$("#burst .b");

    // Самса: центр в (0,0) мира, крутится и масштабируется вокруг себя
    g.set(samsa, { svgOrigin: "0 0" });
    g.set(burst, { opacity: 0 });
    g.set("#ball, #disc", { svgOrigin: "0 0" });
    g.set("#rpin", { svgOrigin: "0 0" });

    if (reduce) {
      // Без движения: золотая самса над печью
      g.set("#boardLayer", { opacity: 0 });
      g.set(samsa, { opacity: 1, x: TX, y: UP + 120 });
      g.set("#raw", { opacity: 0 }); g.set("#gold", { opacity: 1 });
      cam.x = TX; cam.y = -400; cam.z = 1; applyCam();
      if (!late) intro(g);
      return;
    }

    // ---------- Лепка защипом (та же геометрия, что в video/src/olot/shapes.ts) ----------
    // Круг теста стягивается в трапецию (m 0→1), край заворачивается к центру и закрывает начинку (p 0→1)
    var geo = JSON.parse($("#fold").dataset.geo);
    var TAU = Math.PI * 2;
    function envR(a) {
      var s = 0;
      for (var i = 0; i < geo.sides.length; i++) {
        var c = Math.max(Math.cos(a - geo.sides[i][0]), 0) / geo.sides[i][1];
        s += Math.pow(c, 9);
      }
      return Math.pow(s, -1 / 9);
    }
    function eio(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function outerR(a, m) { return geo.R + (envR(a) * 0.98 - geo.R) * eio(m); }
    function holeR(a, m, p) { return outerR(a, m) * 0.9 * (1 - eio(p)); }
    function ringPts(r, rev) {
      var pts = [];
      for (var i = 0; i < 72; i++) {
        var a = (i / 72) * TAU, rr = r(a);
        pts.push((Math.cos(a) * rr).toFixed(1) + "," + (Math.sin(a) * rr).toFixed(1));
      }
      if (rev) pts.reverse();
      return "M" + pts.join(" L") + " Z";
    }
    function pleatD(i, m, p) {
      var a = (i / geo.pleats) * TAU + 0.31;
      var r0 = holeR(a, m, p) + 8;
      var r1 = outerR(a, m) * (0.9 + (0.58 - 0.9) * eio(p));
      var ac = a + 0.16, rc = (r0 + r1) / 2;
      return "M" + (Math.cos(a) * r0).toFixed(1) + "," + (Math.sin(a) * r0).toFixed(1) +
        " Q" + (Math.cos(ac) * rc).toFixed(1) + "," + (Math.sin(ac) * rc).toFixed(1) +
        " " + (Math.cos(a) * r1).toFixed(1) + "," + (Math.sin(a) * r1).toFixed(1);
    }
    var foldEls = {
      base: $("#base"), band: $("#band"), band2: $("#band2"), shadow: $("#foldShadow"), rim: $("#rim"),
      pleats: $$("#pleats path"),
    };
    var fold = { m: 0, p: 0 };
    function renderFold() {
      var m = fold.m, p = fold.p;
      var outer = ringPts(function (a) { return outerR(a, m); });
      foldEls.base.setAttribute("d", outer);
      var open = p < 0.999;
      var hole = open ? ringPts(function (a) { return holeR(a, m, p); }, true) : "";
      foldEls.band.setAttribute("d", outer + " " + hole);
      foldEls.band2.setAttribute("d", outer + " " + hole);
      // Тень в отверстии и светлый валик по кромке — гаснут, когда край сошёлся
      var edge = open ? Math.min(1, (1 - p) * 6) : 0;
      foldEls.shadow.setAttribute("d", hole || "M0,0");
      foldEls.shadow.setAttribute("opacity", (0.22 * edge).toFixed(3));
      foldEls.rim.setAttribute("d", hole || "M0,0");
      foldEls.rim.setAttribute("opacity", (0.75 * edge).toFixed(3));
      var crease = (0.6 * Math.sin(Math.min(1, p) * Math.PI) + 0.9 * p) * 0.55;
      foldEls.pleats.forEach(function (el, i) {
        el.setAttribute("d", pleatD(i, m, p));
        el.setAttribute("opacity", crease.toFixed(3));
      });
    }
    function shake(at, amp) {
      return g.timeline().to(camEl, {
        duration: 0.5,
        ease: "none",
        onUpdate: function () {
          var k = this.progress();
          var a = amp * Math.exp(-k * 6);
          camEl.setAttribute("transform", "scale(" + cam.z.toFixed(4) + ") translate(" + (-cam.x + Math.sin(k * 60) * a).toFixed(1) + " " + (-cam.y + Math.cos(k * 70) * a).toFixed(1) + ")");
        },
      });
    }
    function sparkBurst(scale) {
      return g.timeline()
        .set(burst, { opacity: 1, x: 0, y: 0 })
        .to(burst, {
          duration: 0.7,
          ease: "power3.out",
          x: function (i, el) { return Math.cos(+el.dataset.a) * (120 + (i % 5) * 40) * scale; },
          y: function (i, el) { return Math.sin(+el.dataset.a) * (120 + (i % 5) * 40) * scale + 40; },
          opacity: 0,
        });
    }

    // Самса внутри печи — за дверцей и в проёме; снаружи — перед дверцей
    function inside() { samsaIn.appendChild(samsa); }
    function outside() { samsaOut.appendChild(samsa); }
    var doorEl = $(".ov-door"), doorOut = $(".ov-door-out"), doorIn = $(".ov-door-in");
    var door = { s: 1 };
    function setDoor(v) {
      door.s = v;
      doorEl.setAttribute("transform", "scale(1 " + (Math.abs(v) < 0.002 ? 0.002 : v).toFixed(3) + ")");
      doorOut.setAttribute("opacity", v < 0 ? 0 : 1);
      doorIn.setAttribute("opacity", v < 0 ? 1 : 0);
      $("#spill").setAttribute("opacity", (0.6 * (1 - v) / (1 - DOOR_OPEN)).toFixed(3));
    }
    // Противень и самса на нём: пока противень в глубине — оба в камере за дверцей
    var trayEl = $("#tray"), trayIn = $("#trayIn"), trayOut = $("#trayOut");
    var tray = { p: 0 }, riding = false;
    function setTray(p) {
      tray.p = p;
      var y = TRAY_IN.y + (TRAY_OUT.y - TRAY_IN.y) * p;
      var k = TRAY_IN.s + (TRAY_OUT.s - TRAY_IN.s) * p;
      trayEl.setAttribute("transform", "translate(" + TX + " " + y.toFixed(1) + ") scale(" + k.toFixed(4) + ")");
      var deep = p < TRAY_INSIDE;
      (deep ? trayIn : trayOut).appendChild(trayEl);
      if (riding) {
        g.set(samsa, { x: TX, y: y + ON_TRAY.dy * k, scale: ON_TRAY.s * k, rotation: 0 });
        deep ? inside() : outside();
      }
    }
    function trayTo(v, at, dur) {
      tl.to(tray, { p: v, duration: dur || 0.4, ease: "power2.inOut", onUpdate: function () { setTray(tray.p); } }, at);
    }
    function ride(on) { return function () { riding = on; if (on) setTray(tray.p); }; }
    // Открывается с лёгким «отскоком» на петле (тяжёлая стальная дверца), закрывается плотно, без отскока
    function doorTo(v, at, dur) {
      var opening = v < 0;
      tl.to(door, {
        s: v,
        duration: dur || (opening ? 0.42 : 0.3),
        ease: opening ? "back.out(1.4)" : "power2.inOut",
        onUpdate: function () { setDoor(door.s); },
      }, at);
    }

    var tl = g.timeline({ repeat: -1, defaults: { ease: "power2.inOut" }, onUpdate: applyCam });
    cooking = tl;

    // 0 — исходное: на доске шар теста, камера у доски
    tl.set(cam, { x: 0, y: -10, z: 1.02 }, 0)
      .set("#boardLayer", { opacity: 1 }, 0)
      .set("#ball", { opacity: 1, scale: 1 }, 0)
      .set("#disc", { opacity: 0, scaleX: 1, scaleY: 1 }, 0)
      .set("#disc .d", { attr: { r: 110 } }, 0)
      .set("#disc .d2", { attr: { r: 99 } }, 0)
      .set("#fill", { opacity: 0 }, 0)
      .set(samsa, { opacity: 0, x: 0, y: 0, scale: 1, rotation: 0 }, 0)
      .set("#raw", { opacity: 1 }, 0)
      .set("#gold", { opacity: 0 }, 0)
      .set("#steam", { opacity: 0 }, 0)
      .set(seams, { attr: { "stroke-dashoffset": 1 } }, 0)
      .add(function () { riding = false; outside(); setDoor(1); setTray(0); }, 0)
      .set(".nb-gold", { opacity: 0 }, 0)
      .set(".ov-timer", { attr: { width: 0 } }, 0)
      .set("#spill, #puff", { opacity: 0 }, 0)
      .set("#rpin", { y: -780, rotation: -5 }, 0)
      .set("#fold, #base", { opacity: 0 }, 0)
      .add(function () { fold.m = 0; fold.p = 0; renderFold(); }, 0);

    // 1. Раскатка: шар приплющивается, скалка проходит дважды, круг растёт
    tl.from("#ball", { scale: 0.7, duration: 0.5, ease: "back.out(2)" }, 0.05)
      .to("#rpin", { y: 330, rotation: 3, duration: 0.7, ease: "sine.inOut" }, 0.35)
      .to("#ball", { scaleX: 1.12, scaleY: 0.9, duration: 0.15 }, 0.42)
      .set("#ball", { opacity: 0 }, 0.57)
      .set("#disc", { opacity: 1 }, 0.57)
      .to("#disc .d", { attr: { r: 225 }, duration: 0.5, ease: "power2.out" }, 0.57)
      .to("#disc .d2", { attr: { r: 203 }, duration: 0.5, ease: "power2.out" }, 0.57)
      .to("#disc", { scaleY: 1.1, scaleX: 0.95, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.57)
      .to("#rpin", { y: -330, rotation: -3, duration: 0.7, ease: "sine.inOut" }, 1.05)
      .to("#disc .d", { attr: { r: 400 }, duration: 0.55, ease: "power2.out" }, 1.15)
      .to("#disc .d2", { attr: { r: 360 }, duration: 0.55, ease: "power2.out" }, 1.15)
      .to("#disc", { scaleY: 1.07, scaleX: 0.96, duration: 0.28, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.15)
      .to("#rpin", { y: -800, rotation: -8, duration: 0.45, ease: "power2.in" }, 1.75)
      .to(cam, { z: 0.9, duration: 1.2 }, 0.6);

    // 2. Начинка: кубики мяса и лук падают с отскоком, сверху — зира
    tl.set("#fill", { opacity: 1 }, 2.0)
      .from(pieces, {
        y: -950,
        x: "+=random(-140,140)",
        rotation: "+=200",
        duration: 0.62,
        ease: "bounce.out",
        stagger: 0.032,
        immediateRender: false,
      }, 2.0)
      .from(zira, { y: "-=260", opacity: 0, duration: 0.4, ease: "bounce.out", stagger: 0.012, immediateRender: false }, 3.15)
      .to(cam, { z: 1.08, y: -20, duration: 1.5 }, 2.0);

    // 3. Лепка защипом: круг стягивается в трапецию, край заворачивается к центру и закрывает начинку.
    // Готовая самса проявляется поверх собранного теста — та же форма и те же складки, без скачка
    tl.set("#disc", { opacity: 0 }, 3.65)
      .set("#fold, #base", { opacity: 1 }, 3.65)
      .to(fold, { m: 1, duration: 1.13, ease: "none", onUpdate: renderFold }, 3.65)
      .to(fold, { p: 1, duration: 1.47, ease: "none", onUpdate: renderFold }, 3.85)
      .to(cam, { z: 1.12, duration: 1.4, ease: "sine.inOut" }, 3.6)
      // Страховка: перед появлением самса точно снаружи печи, дверца закрыта
      .add(function () { outside(); setDoor(1); }, 4.6)
      .set(samsa, { opacity: 0 }, 4.6)
      .to(samsa, { opacity: 1, duration: 0.37, ease: "sine.inOut" }, 5.13)
      .set("#fold, #base, #fill", { opacity: 0 }, 5.55)
      .set(seams, { attr: { "stroke-dashoffset": 0 } }, 5.1);

    // 4. К печи: камера ведёт самсу через весь кадр, мир проносится мимо
    tl.to(samsa, { x: TX, duration: 0.95, ease: "power2.inOut" }, 5.9)
      .to(samsa, { y: -400, duration: 0.47, ease: "power2.out" }, 5.9)
      .to(samsa, { y: -170, duration: 0.48, ease: "power2.in" }, 6.37)
      .to(samsa, { scale: 0.55, rotation: -14, duration: 0.6 }, 5.9)
      .to(samsa, { rotation: 0, duration: 0.35 }, 6.5)
      .to(cam, { x: TX, duration: 0.95 }, 5.9)
      .to(cam, { z: 0.72, duration: 0.47, ease: "power2.out" }, 5.9)
      .to(cam, { z: 1.0, y: -60, duration: 0.5, ease: "power2.inOut" }, 6.37)
      .set("#boardLayer", { opacity: 0 }, 6.9);
    // Дверца откидывается, выезжает противень, самса ложится на него и уезжает внутрь; дверца закрывается
    doorTo(DOOR_OPEN, 6.75);
    trayTo(1, 6.95, 0.35);
    tl.to(samsa, { y: TRAY_OUT.y + ON_TRAY.dy, scale: ON_TRAY.s, duration: 0.22, ease: "power2.in" }, 7.3)
      .add(ride(true), 7.52)
      .add(shake(0, 4), 7.52);
    trayTo(0, 7.6, 0.4);
    doorTo(1, 8.05);
    tl.add(shake(0, 6), 8.35)
      // 5. Печётся при 400°: через стекло видно, как золотится; полоска таймера под табло
      .to(cam, { z: 1.3, y: -40, duration: 1.0, ease: "sine.inOut" }, 8.3)
      .to("#gold, .nb-gold", { opacity: 1, duration: 0.95, ease: "sine.inOut" }, 8.35)
      .to(".ov-timer", { attr: { width: 200 }, duration: 1.05, ease: "none" }, 8.3);
    // Дверца открывается — пар и свет; выезжает противень с золотыми самсами, главная взлетает
    doorTo(DOOR_OPEN, 9.4, 0.28);
    tl.set(".ov-timer", { attr: { width: 0 } }, 9.45)
      .to("#puff", { opacity: 1, duration: 0.25 }, 9.4)
      .to("#puff", { opacity: 0, duration: 0.6 }, 10.3)
      .to(cam, { z: 1.08, y: -20, duration: 0.5, ease: "power2.inOut" }, 9.45);
    trayTo(1, 9.65, 0.4);
    tl.add(ride(false), 10.1)
      .to(samsa, { y: UP, duration: 1.0, ease: "back.out(1.4)" }, 10.12)
      .to(samsa, { scale: 1, duration: 0.85, ease: "elastic.out(1, 0.6)" }, 10.2)
      .add(sparkBurst(1.3), 10.14)
      .add(shake(0, 14), 10.14)
      .to(cam, { y: -420, z: 1.0, duration: 0.9, ease: "power2.out" }, 10.12);
    trayTo(0, 10.7, 0.4);
    doorTo(1, 11.1);
    tl.set("#face", { opacity: 0, scale: 0.7, svgOrigin: "0 -78" }, 0)
      .to("#face", { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, 10.75)
      .to("#face", { opacity: 0, duration: 0.2 }, 12.95)
      .to("#steam", { opacity: 1, duration: 0.8 }, 10.5)
      .fromTo(shine, { attr: { x: -420 } }, { attr: { x: 300 }, duration: 1.0, ease: "power1.inOut", immediateRender: false }, 10.8)
      .to(samsa, { y: UP - 15, rotation: 2, duration: 0.9, yoyo: true, repeat: 1, ease: "sine.inOut" }, 11.1)
      .fromTo(shine, { attr: { x: -420 } }, { attr: { x: 300 }, duration: 1.0, ease: "power1.inOut", immediateRender: false }, 12.0);

    // 6. Самса улетает вверх, камера возвращается к доске — новый шар теста, петля
    tl.to(samsa, { y: -1700, rotation: -6, duration: 0.6, ease: "power3.in" }, 13.0)
      .to("#steam", { opacity: 0, duration: 0.3 }, 13.0)
      .set("#boardLayer", { opacity: 1 }, 13.3)
      .set("#ball", { opacity: 1, scale: 1 }, 13.3)
      .set("#disc", { opacity: 0 }, 13.3)
      .to(cam, { x: 0, y: -10, z: 1.02, duration: 0.85, ease: "power3.inOut" }, 13.3)
      .to({}, { duration: 0.15 }, 14.15);

    // Старт сцены ждёт входа страницы: сначала прорисуется арка
    tl.pause(0);
    g.delayedCall(late ? 0 : 0.7, function () { if (!document.hidden) tl.play(); });
    if (!late) intro(g);
    else g.set(".arch__frame path", { strokeDashoffset: 0 });
  }

  // ---------- Вход страницы: одна постановка ----------
  function intro(g) {
    var tl = g.timeline({ defaults: { ease: "power3.out" } });
    if (reduce) { tl.from(".reveal", { opacity: 0, duration: 0.4, stagger: 0.05 }); return; }
    g.set(".arch__frame path", { strokeDashoffset: 1 });
    tl.to(".frame-outer", { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, 0)
      .to(".frame-inner", { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, 0.12)
      .from(".arch__window", { opacity: 0, scale: 1.06, duration: 0.9, ease: "power2.out", transformOrigin: "50% 100%" }, 0.4)
      .from("#embers", { opacity: 0, duration: 1 }, 0.9)
      // Логотип: не из ничего — с 0.92 и прозрачности, с мягкой посадкой
      .from(".logo img", { scale: 0.92, y: 10, opacity: 0, duration: 0.6, ease: "back.out(1.6)" }, 0.6)
      .from("#status, .menu-btn", { y: 8, opacity: 0, duration: 0.5, stagger: 0.08 }, 0.9)
      .from(".point", { y: 22, opacity: 0, duration: 0.6, stagger: 0.09 }, 0.95)
      .from(".point__num", { scale: 0.4, opacity: 0, duration: 0.55, stagger: 0.09, ease: "back.out(2.2)" }, 1.05)
      .from(".social", { y: 14, opacity: 0, duration: 0.5, stagger: 0.07 }, 1.25)
      .from(".play", { y: 12, opacity: 0, duration: 0.5 }, 1.5)
      .from(".delivery__label, .dlv", { y: 10, opacity: 0, duration: 0.45, stagger: 0.06 }, 1.4);
    // Жар у печи: рамка арки еле заметно дышит
    g.to(".frame-outer", { opacity: 0.75, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.4 });
  }

  if (window.gsap) start();
  else window.addEventListener("load", start);
})();
