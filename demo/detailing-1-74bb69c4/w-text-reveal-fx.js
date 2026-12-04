/* text-reveal-fx — побуквенные появления заголовков на скролле.
 * Эффекты flip/scatter/stretch/blur/scramble переписаны из codrops/OnScrollTypographyAnimations
 * (MIT, Copyright (c) 2009 - 2022 Codrops, https://tympanus.net/codrops) на GSAP 3.15 + SplitText.
 * Режим stroke — свой. */
(function () {
  var els = document.querySelectorAll('.w-text-reveal-fx');
  if (!els.length) return;
  function show() { els.forEach(function (el) { el.style.visibility = 'visible'; }); }
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) { show(); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);

  var GLYPHS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789#%&*+=<>';
  function st(el, extra) {
    return Object.assign({ trigger: el, start: 'top 92%', end: 'center 45%', scrub: 0.9 }, extra);
  }

  var FX = {
    // 3D-разворот букв из глубины (fx7)
    flip: function (el, s) {
      return gsap.fromTo(s.chars,
        { opacity: 0, rotationY: -90, z: -300, transformOrigin: '100% 50%' },
        { opacity: 1, rotationY: 0, z: 0, ease: 'expo', stagger: { each: 0.06, from: 'end' }, scrollTrigger: st(el) });
    },
    // буквы слетаются из случайных точек (fx5)
    scatter: function (el, s) {
      return gsap.fromTo(s.chars,
        { opacity: 0, xPercent: function () { return gsap.utils.random(-200, 200); }, yPercent: function () { return gsap.utils.random(-150, 150); } },
        { opacity: 1, xPercent: 0, yPercent: 0, ease: 'power1.inOut', stagger: { each: 0.05, from: 'random' }, scrollTrigger: st(el) });
    },
    // вытянутые буквы «падают» на место (fx2)
    stretch: function (el, s) {
      return gsap.fromTo(s.chars,
        { opacity: 0, yPercent: 120, scaleY: 2.3, scaleX: 0.7, transformOrigin: '50% 0%' },
        { opacity: 1, yPercent: 0, scaleY: 1, scaleX: 1, ease: 'back.inOut(2)', stagger: 0.03, scrollTrigger: st(el, { scrub: true }) });
    },
    // мягкое проявление вразброс, один раз (по мотивам fx10). Без filter: blur — он перерисовывает
    // каждую букву каждый кадр, на слабых ноутбуках это рывки
    blur: function (el, s) {
      return gsap.fromTo(s.chars,
        { opacity: 0, yPercent: 30 },
        { opacity: 1, yPercent: 0, duration: 0.3, ease: 'power1.inOut', stagger: { each: 0.04, from: 'random' },
          scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    },
    // «расшифровка» случайными символами, один раз (fx8)
    scramble: function (el, s) {
      var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      s.chars.forEach(function (c, i) {
        var orig = c.textContent, t = i * 0.035;
        var lower = orig !== orig.toUpperCase();
        c.style.width = c.offsetWidth + 'px'; // ширина фиксирована — строка не дрожит
        tl.set(c, { opacity: 1 }, t);
        for (var k = 0; k < 4; k++) {
          tl.call(function () {
            var g = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            c.textContent = lower ? g.toLowerCase() : g;
          }, null, t + k * 0.05);
        }
        tl.call(function () { c.textContent = orig; }, null, t + 0.22);
      });
      gsap.set(s.chars, { opacity: 0 });
      return tl;
    },
    // контур заливается цветом по скроллу (своё)
    stroke: function (el, s) {
      var color = getComputedStyle(el).color;
      el.style.webkitTextStroke = 'max(1px, 0.015em) ' + color;
      return gsap.fromTo(s.chars, { color: 'rgba(0,0,0,0)' },
        { color: color, ease: 'none', stagger: 0.05, scrollTrigger: st(el, { end: 'center 55%', scrub: true }) });
    }
  };

  function init() {
    var mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      els.forEach(function (el) {
        var fx = FX[el.getAttribute('data-fx')] || FX.flip;
        SplitText.create(el, {
          type: 'words,chars',
          wordsClass: 'w-text-reveal-fx-word',
          charsClass: 'w-text-reveal-fx-char',
          onSplit: function (self) { el.style.visibility = 'visible'; return fx(el, self); }
        });
      });
    });
    mm.add('(prefers-reduced-motion: reduce)', show);
  }
  // ждём шрифты: ширина букв (и замок ширины в scramble) зависит от них
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else init();
})();
