/* hero-kinetic — скролл-сцена: строки заголовка разъезжаются, фото-карточка раскрывается во весь экран. Своё. */
(function () {
  var roots = document.querySelectorAll('.w-hero-kinetic');
  if (!roots.length || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    roots.forEach(function (root) {
      var stage = root.querySelector('.w-hero-kinetic-stage');
      var media = root.querySelector('.w-hero-kinetic-media');
      var lines = root.querySelectorAll('.w-hero-kinetic-line');
      if (!stage || !media || !lines.length) return;
      var img = media.querySelector('img');
      var shade = media.querySelector('.w-hero-kinetic-shade');
      var ink = getComputedStyle(root).getPropertyValue('--w-hero-kinetic-ink').trim() || '#fff';
      var texts = root.querySelectorAll('.w-hero-kinetic-title, .w-hero-kinetic-foot, .w-hero-kinetic-eyebrow');
      var clip = getComputedStyle(media).clipPath; // напр. "inset(20% 33% round 14px)"
      var full = clip.replace(/-?[\d.]+/g, '0');

      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root, start: 'top top', end: '+=120%', scrub: 1, pin: stage }
      });
      lines.forEach(function (line, i) {
        tl.to(line, { xPercent: i % 2 ? 22 : -22, yPercent: i % 2 ? 30 : -30 }, 0);
      });
      // затемнение — через opacity слоя, а не filter: плавнее на слабых ноутбуках
      tl.fromTo(media, { clipPath: clip }, { clipPath: full, ease: 'power2.inOut' }, 0)
        .fromTo(img, { scale: 1.3 }, { scale: 1 }, 0)
        .to(texts, { color: ink, duration: 0.25 }, 0.4);
      if (shade) tl.fromTo(shade, { opacity: 0 }, { opacity: 0.5 }, 0);
    });
  });
})();
