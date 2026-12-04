/* reviews-stack — колода отзывов: свайп/drag, кнопки, стрелки клавиатуры. Своё. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(root) {
    var deck = root.querySelector('.w-reviews-stack-deck');
    if (!deck) return;
    var cards = [].slice.call(deck.querySelectorAll('.w-reviews-stack-card'));
    var n = cards.length;
    if (n < 2) return;
    var count = root.querySelector('.w-reviews-stack-count');
    var cur = 0, busy = false;

    root.classList.add('is-ready');
    deck.tabIndex = 0;
    deck.setAttribute('aria-roledescription', 'колода отзывов');

    function layout() {
      cards.forEach(function (c, i) {
        var o = (i - cur + n) % n;
        c.style.setProperty('--o', Math.min(o, 3));
        c.style.zIndex = n - o;
        c.classList.toggle('is-top', o === 0);
        c.toggleAttribute('data-far', o > 3);
        c.setAttribute('aria-hidden', o ? 'true' : 'false');
      });
      if (count) count.textContent = (cur + 1) + ' / ' + n;
    }

    function after(el, fn) {
      if (reduce) return fn();
      var done = false;
      var go = function () { if (!done) { done = true; fn(); } };
      el.addEventListener('transitionend', go, { once: true });
      setTimeout(go, 450);
    }

    // верхняя карточка улетает в сторону sx (+1 вправо, -1 влево) и уходит в конец колоды
    function advance(sx) {
      if (busy) return;
      busy = true;
      var top = cards[cur];
      top.style.transform = 'translate3d(' + sx * 70 + '%, -4%, 0) rotate(' + sx * 12 + 'deg)';
      top.style.opacity = '0';
      after(top, function () {
        cur = (cur + 1) % n;
        top.style.zIndex = 0;
        top.style.transform = '';
        top.style.opacity = '';
        layout();
        busy = false;
      });
    }

    // предыдущая карточка прилетает слева наверх
    function back() {
      if (busy) return;
      cur = (cur - 1 + n) % n;
      var c = cards[cur];
      c.classList.add('is-dragging');
      c.style.transform = 'translate3d(-70%, -4%, 0) rotate(-12deg)';
      c.style.opacity = '0';
      layout();
      c.offsetWidth; // reflow, чтобы переход стартовал с позиции слева
      c.classList.remove('is-dragging');
      c.style.transform = '';
      c.style.opacity = '';
    }

    function step(dir) { if (dir < 0) back(); else advance(1); }

    root.querySelectorAll('.w-reviews-stack-btn').forEach(function (b) {
      b.addEventListener('click', function () { step(+b.dataset.dir); });
    });
    deck.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });

    // drag / swipe верхней карточки
    var start = null;
    deck.addEventListener('pointerdown', function (e) {
      var c = e.target.closest('.w-reviews-stack-card');
      if (busy || !c || !c.classList.contains('is-top') || e.button > 0) return;
      start = { x: e.clientX, y: e.clientY, t: Date.now(), c: c, dx: 0, id: e.pointerId };
    });
    deck.addEventListener('pointermove', function (e) {
      if (!start || e.pointerId !== start.id) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.dragging) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { start = null; return; } // вертикальный скролл — не мешаем
        start.dragging = true;
        start.c.classList.add('is-dragging');
        try { deck.setPointerCapture(e.pointerId); } catch (_) {}
      }
      start.dx = dx;
      start.c.style.transform = 'translate3d(' + dx + 'px,' + dy * .15 + 'px,0) rotate(' + dx * .05 + 'deg)';
    });
    function end() {
      if (!start) return;
      var s = start; start = null;
      if (!s.dragging) return;
      s.c.classList.remove('is-dragging');
      var w = s.c.offsetWidth, v = Math.abs(s.dx) / Math.max(1, Date.now() - s.t);
      if (Math.abs(s.dx) > w * .28 || v > .6) advance(s.dx > 0 ? 1 : -1);
      else s.c.style.transform = '';
    }
    deck.addEventListener('pointerup', end);
    deck.addEventListener('pointercancel', end);

    layout();
  }

  function boot() { document.querySelectorAll('.w-reviews-stack').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
