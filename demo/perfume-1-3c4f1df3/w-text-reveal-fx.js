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
    // мягкое проявление вразброс, один раз (по мотивам fx10)
    blur: function (el, s) {
      return gsap.fromTo(s.chars,
        { opacity: 0, yPercent: 30 },
        { opacity: 1, yPercent: 0, duration: 0.3, ease: 'power1.inOut', stagger: { each: 0.04, from: 'random' },
          scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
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
  // ждём шрифты: ширина букв зависит от них
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else init();
})();
