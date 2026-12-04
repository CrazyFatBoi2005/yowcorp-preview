/* flip-gallery — Flip idea from "Grid Layout Animation" by Codrops, MIT, (c) 2009-2021 Codrops */
(function () {
  var roots = document.querySelectorAll('.w-flip-gallery');
  if (!roots.length || !window.gsap || !window.Flip) return;
  gsap.registerPlugin(Flip);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = reduce ? 0 : 0.9;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  roots.forEach(function (root) {
    var items = [].slice.call(root.querySelectorAll('.w-flip-gallery-item')).filter(function (it) {
      return it.querySelector('.w-flip-gallery-link') && it.querySelector('.w-flip-gallery-img');
    });
    if (!items.length) return;

    var view = document.createElement('div');
    view.className = 'w-flip-gallery-view';
    view.hidden = true;
    view.setAttribute('role', 'dialog');
    view.setAttribute('aria-modal', 'true');
    view.setAttribute('aria-label', 'Просмотр фото');
    view.innerHTML =
      '<div class="w-flip-gallery-veil"></div>' +
      '<div class="w-flip-gallery-frame"></div>' +
      '<button type="button" class="w-flip-gallery-btn w-flip-gallery-close" aria-label="Закрыть">✕</button>' +
      '<div class="w-flip-gallery-bar"><span class="w-flip-gallery-count"></span>' +
      '<span class="w-flip-gallery-text"></span>' +
      '<button type="button" class="w-flip-gallery-btn" data-dir="-1" aria-label="Предыдущее фото">←</button>' +
      '<button type="button" class="w-flip-gallery-btn" data-dir="1" aria-label="Следующее фото">→</button></div>';
    document.body.appendChild(view);
    var $ = function (s) { return view.querySelector(s); };
    var veil = $('.w-flip-gallery-veil'), frame = $('.w-flip-gallery-frame'), closeBtn = $('.w-flip-gallery-close');
    var ui = [closeBtn, $('.w-flip-gallery-bar')];
    var idx = -1, busy = false, lastFocus = null;

    function parts(i) {
      var it = items[i], cap = it.querySelector('.w-flip-gallery-caption');
      var img = it.querySelector('.w-flip-gallery-img') || frame.querySelector('[data-w-flip-i="' + i + '"]');
      return { link: it.querySelector('.w-flip-gallery-link'), img: img, text: cap ? cap.textContent : img.alt };
    }
    function show(i, p) {
      var ar = p.img.naturalWidth ? p.img.naturalWidth / p.img.naturalHeight : 1.5;
      frame.style.setProperty('--w-flip-gallery-ar', ar.toFixed(3));
      $('.w-flip-gallery-count').textContent = pad(i + 1) + ' / ' + pad(items.length);
      $('.w-flip-gallery-text').textContent = p.text;
      p.img.setAttribute('data-w-flip-i', i);
      p.img.classList.add('w-flip-gallery-img--flip');
    }
    function home(p) {
      p.link.insertBefore(p.img, p.link.firstChild);
      p.img.removeAttribute('data-w-flip-i');
      gsap.set(p.img, { clearProps: 'all' });
      requestAnimationFrame(function () { p.img.classList.remove('w-flip-gallery-img--flip'); });
    }

    function open(i) {
      if (busy || idx > -1) return;
      busy = true; idx = i; lastFocus = document.activeElement;
      var p = parts(i);
      p.img.classList.add('w-flip-gallery-img--flip');
      var state = Flip.getState(p.img);
      show(i, p);
      view.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      frame.appendChild(p.img);
      gsap.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: D * 0.6, ease: 'power2.out' });
      gsap.fromTo(ui, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: D * 0.6, delay: D * 0.5, ease: 'power3.out' });
      Flip.from(state, {
        duration: D, ease: 'expo.inOut', scale: false,
        onComplete: function () { busy = false; closeBtn.focus({ preventScroll: true }); }
      });
    }

    function close() {
      if (busy || idx < 0) return;
      busy = true;
      var p = parts(idx);
      gsap.to(ui, { opacity: 0, duration: D * 0.25 });
      gsap.to(veil, { opacity: 0, duration: D * 0.6, delay: D * 0.35 });
      // Fly back inside the overlay (stays above the page), then drop into the grid cell.
      Flip.fit(p.img, p.link, {
        duration: D * 0.9, ease: 'expo.inOut', scale: false,
        onComplete: function () {
          home(p);
          view.hidden = true;
          document.documentElement.style.overflow = '';
          busy = false; idx = -1;
          if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        }
      });
    }

    function go(dir) {
      if (busy || idx < 0) return;
      busy = true;
      var prev = parts(idx);
      idx = (idx + dir + items.length) % items.length;
      var p = parts(idx);
      show(idx, p);
      frame.appendChild(p.img);
      gsap.fromTo(p.img, { clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, {
        clipPath: 'inset(0 0% 0 0%)', duration: D * 0.8, ease: 'expo.inOut',
        onComplete: function () { home(prev); gsap.set(p.img, { clearProps: 'clipPath' }); busy = false; }
      });
      gsap.fromTo(prev.img, { x: 0 }, { x: dir * -60, duration: D * 0.8, ease: 'expo.inOut' });
    }

    items.forEach(function (it, i) {
      it.querySelector('.w-flip-gallery-link').addEventListener('click', function (e) { e.preventDefault(); open(i); });
    });
    closeBtn.addEventListener('click', close);
    var swiped = false;
    frame.addEventListener('click', function () { if (!swiped) close(); swiped = false; });
    view.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () { go(+b.getAttribute('data-dir')); });
    });
    document.addEventListener('keydown', function (e) {
      if (idx < 0) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    });
    document.addEventListener('focusin', function (e) {
      if (idx > -1 && !view.contains(e.target)) closeBtn.focus({ preventScroll: true });
    });
    var sx = null;
    view.addEventListener('pointerdown', function (e) { sx = e.clientX; swiped = false; });
    view.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) { swiped = true; go(dx < 0 ? 1 : -1); }
    });
  });
})();
