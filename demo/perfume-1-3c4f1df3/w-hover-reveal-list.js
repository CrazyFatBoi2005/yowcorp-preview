/* hover-reveal-list — based on "Rapid Image Hover Menu" by Codrops, MIT, (c) 2009-2020 Codrops */
(function () {
  var roots = document.querySelectorAll('.w-hover-reveal');
  if (!roots.length || !window.gsap) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var lerp = function (a, b, n) { return (1 - n) * a + n * b; };
  var clamp = gsap.utils.clamp;

  roots.forEach(function (root) {
    root.classList.add('w-hover-reveal--float');
    var mouse = { x: 0, y: 0 }, prevX = 0;
    var cur = { x: 0, y: 0, r: 0 };
    var active = null, raf = 0, first = true;

    root.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });

    function render() {
      raf = 0;
      if (!active) return;
      var box = root.getBoundingClientRect();
      var w = active.offsetWidth, h = active.offsetHeight;
      var tx = mouse.x - box.left - w / 2;
      var ty = mouse.y - box.top - h / 2;
      var dx = mouse.x - prevX;
      var dist = clamp(0, 100, Math.abs(dx));
      prevX = mouse.x;
      var tr = first ? 0 : gsap.utils.mapRange(0, 100, 0, dx < 0 ? 30 : -30, dist);
      var k = first ? 1 : 0.08;
      cur.x = lerp(cur.x, tx, k);
      cur.y = lerp(cur.y, ty, k);
      cur.r = lerp(cur.r, tr, k);
      gsap.set(active, { x: cur.x, y: cur.y, rotation: cur.r });
      first = false;
      raf = requestAnimationFrame(render);
    }

    root.querySelectorAll('.w-hover-reveal-item').forEach(function (item) {
      var media = item.querySelector('.w-hover-reveal-media');
      var img = item.querySelector('.w-hover-reveal-img');
      if (!media || !img) return;

      item.addEventListener('pointerenter', function (e) {
        var fromLeft = e.clientX - prevX >= 0;
        mouse.x = e.clientX; mouse.y = e.clientY;
        if (!active) { first = true; prevX = e.clientX; }
        active = media;
        gsap.killTweensOf([media, img]);
        gsap.set(media, { visibility: 'visible', zIndex: -1 });
        gsap.fromTo(media, { clipPath: fromLeft ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' },
          { clipPath: 'inset(0 0% 0 0%)', duration: 0.35, ease: 'power2.out' });
        gsap.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 0.6, ease: 'power3.out' });
        if (raf) cancelAnimationFrame(raf);
        render();
      });

      item.addEventListener('pointerleave', function () {
        gsap.killTweensOf([media, img]);
        gsap.set(media, { zIndex: -2 });
        gsap.to(media, {
          clipPath: 'inset(0 0 100% 0)', duration: 0.3, ease: 'power2.in',
          onComplete: function () { gsap.set(media, { visibility: 'hidden' }); }
        });
        if (active === media) active = null;
      });
    });
  });
})();
