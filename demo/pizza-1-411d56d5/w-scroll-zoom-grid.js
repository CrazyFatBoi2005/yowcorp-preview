/* scroll-zoom-grid — own code */
(function () {
  var roots = document.querySelectorAll('.w-zoom-grid');
  if (!roots.length || !window.gsap || !window.ScrollTrigger) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Телефон: закреплённая секция на 3 экрана прокрутки — слишком долго. Там остаётся обычная сетка
  if (!matchMedia('(min-width: 721px)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  roots.forEach(function (root) {
    var grid = root.querySelector('.w-zoom-grid-grid');
    var cells = gsap.utils.toArray(root.querySelectorAll('.w-zoom-grid-cell'));
    var main = root.querySelector('.w-zoom-grid-cell--main') || cells[Math.floor(cells.length / 2)];
    if (!grid || !main) return;
    root.classList.add('w-zoom-grid--live');
    var label = main.querySelector('.w-zoom-grid-label');
    var others = cells.filter(function (c) { return c !== main; });

    // Scale that makes the main cell cover the whole viewport; origin = main cell centre.
    function cover() {
      var g = grid.getBoundingClientRect(), m = main.getBoundingClientRect(), s = gsap.getProperty(grid, 'scale') || 1;
      gsap.set(grid, { transformOrigin: ((m.left - g.left + m.width / 2) / s) + 'px ' + ((m.top - g.top + m.height / 2) / s) + 'px' });
      return Math.max(innerWidth / (m.width / s), innerHeight / (m.height / s)) * 1.02;
    }

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true }
    });
    tl.fromTo(grid, { scale: cover }, { scale: 1, duration: 1, ease: 'power2.inOut' }, 0)
      .fromTo(others, { yPercent: function (i, c) { return [18, 0, -18][cells.indexOf(c) % 3]; } }, { yPercent: 0, duration: 1 }, 0)
      .fromTo(others.map(function (c) { return c.querySelector('.w-zoom-grid-img'); }), { scale: 1.35 }, { scale: 1, duration: 1 }, 0);
    if (label) tl.to(label, { opacity: 0, y: -20, duration: 0.25 }, 0.05);
    tl.to({}, { duration: 0.25 }); // hold the final grid for a moment before the section leaves
  });
})();
