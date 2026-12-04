/* magnetic-cursor — по мотивам codrops/MagneticButtons, MIT License, Copyright (c) 2009 - 2020 Codrops (https://tympanus.net/codrops)
   Магнитные [data-w-magnetic] + курсор-кольцо .w-magnetic-cursor. Только мышь, не тач; выключено при reduced-motion.
   Один rAF-цикл, который засыпает, когда всё успокоилось. */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var lerp = function (a, b, n) { return a + (b - a) * n; };
  var HOVER = 'a, button, [role="button"], label, [data-w-magnetic], [data-w-cursor]';

  function boot() {
    var magnets = [].slice.call(document.querySelectorAll('[data-w-magnetic]')).map(function (el) {
      return { el: el, inner: el.querySelector('.w-magnetic-cursor-inner'), x: 0, y: 0 };
    });
    var cursor = document.querySelector('.w-magnetic-cursor');
    if (!magnets.length && !cursor) return;

    var mx = -100, my = -100, cx = -100, cy = -100, raf = 0, seen = false, dot, ring, text;
    if (cursor) {
      cursor.innerHTML = '<span class="w-magnetic-cursor-ring"><span class="w-magnetic-cursor-text"></span></span><span class="w-magnetic-cursor-dot"></span>';
      ring = cursor.firstChild; dot = cursor.lastChild; text = ring.firstChild;
      cursor.classList.add('is-hidden');
      document.documentElement.classList.add('w-magnetic-cursor-on');
    }

    function frame() {
      var busy = false;
      if (cursor) {
        cx = lerp(cx, mx, .2); cy = lerp(cy, my, .2);
        if (Math.abs(mx - cx) + Math.abs(my - cy) > .2) busy = true; else { cx = mx; cy = my; }
        ring.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
        dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      }
      // сначала читаем все размеры, потом пишем transform — без лишних перерасчётов
      var rects = magnets.map(function (m) { return m.el.getBoundingClientRect(); });
      magnets.forEach(function (m, i) {
        var r = rects[i];
        var ox = r.left + r.width / 2 - m.x, oy = r.top + r.height / 2 - m.y; // центр без нашего сдвига
        var dx = mx - ox, dy = my - oy;
        var near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * .75;
        var tx = near ? dx * .3 : 0, ty = near ? dy * .3 : 0;
        m.x = lerp(m.x, tx, .15); m.y = lerp(m.y, ty, .15);
        if (Math.abs(tx - m.x) + Math.abs(ty - m.y) > .05) busy = true; else { m.x = tx; m.y = ty; }
        m.el.style.transform = m.x || m.y ? 'translate3d(' + m.x + 'px,' + m.y + 'px,0)' : '';
        if (m.inner) m.inner.style.transform = m.x || m.y ? 'translate3d(' + -m.x * .4 + 'px,' + -m.y * .4 + 'px,0)' : '';
        m.el.classList.toggle('is-magnet', near);
      });
      raf = busy ? requestAnimationFrame(frame) : 0;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }

    window.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (cursor && !seen) { seen = true; cx = mx; cy = my; cursor.classList.remove('is-hidden'); }
      kick();
    }, { passive: true });
    window.addEventListener('scroll', kick, { passive: true });

    if (!cursor) return;
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest ? e.target.closest(HOVER) : null;
      var label = t && t.getAttribute('data-w-cursor');
      var field = e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]');
      cursor.classList.toggle('is-hover', !!t && !label);
      cursor.classList.toggle('has-text', !!label);
      cursor.classList.toggle('is-hidden', !!field);
      if (label) text.textContent = label;
    });
    document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) cursor.classList.add('is-hidden'); });
    document.addEventListener('mousedown', function () { cursor.classList.add('is-down'); });
    document.addEventListener('mouseup', function () { cursor.classList.remove('is-down'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
