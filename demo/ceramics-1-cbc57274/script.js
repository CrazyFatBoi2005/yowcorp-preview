(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // сегодня: подсказка под часами
  var d = new Date().getDay();
  var today = document.querySelector('[data-today]');
  if (today) {
    today.hidden = false;
    today.textContent = d === 1
      ? 'Сегодня выходной — позвоните, запишем на вторник.'
      : 'Сегодня открыто: ' + (d === 0 || d === 6 ? '11:00–19:00' : '12:00–21:00') + '.';
  }

  // стопка отзывов
  var stack = document.querySelector('[data-stack]');
  var next = document.querySelector('[data-next]');
  if (stack && next) {
    var cards = Array.prototype.slice.call(stack.children);
    var order = cards.map(function (_, i) { return i; });
    var paint = function () { order.forEach(function (c, pos) { cards[c].setAttribute('data-pos', pos); }); };
    paint();
    next.hidden = false;
    next.addEventListener('click', function () { order.push(order.shift()); paint(); });
  }

  // шапка прозрачная над первым экраном
  var top = document.querySelector('.top');
  var hero = document.querySelector('.hero');
  if (top && hero) {
    var onScroll = function () { top.classList.toggle('on-hero', window.scrollY < hero.offsetHeight - top.offsetHeight); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // split-scroll: фото слева меняется под блок; пункт меню «вы здесь»
  var imgs = document.querySelectorAll('.split-media img');
  var links = document.querySelectorAll('[data-nav]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var p = e.target.getAttribute('data-photo');
        if (p) imgs.forEach(function (im) { im.classList.toggle('is-on', im.getAttribute('data-photo') === p); });
        links.forEach(function (a) { a.classList.toggle('here', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.panel, .gallery, .contacts').forEach(function (s) { io.observe(s); });
  }

  if (!window.gsap || !window.ScrollTrigger || reduce) return;
  document.documentElement.classList.add('js');
  gsap.registerPlugin(ScrollTrigger);
  var desktop = matchMedia('(min-width: 901px)').matches;

  if (window.Lenis && desktop) {
    var lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = document.querySelector(a.getAttribute('href'));
        if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -64 }); }
      });
    });
  }

  // загрузка: фото медленно проявляется, «Обжиг» поднимается из маски, затем строка и кнопка
  var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero-media img', { opacity: 0, scale: 1.08, duration: 2, ease: 'power2.out' }, 0)
    .from('.hero-title .mask > span', { yPercent: 105, duration: 1.3, ease: 'expo.out' }, .35)
    .from('.hero-lead, .hero-actions > *', { y: 18, opacity: 0, duration: .9, stagger: .12 }, .9)
    .from('.top', { opacity: 0, duration: .8 }, .6);

  // лёгкий параллакс фото первого экрана
  if (desktop) {
    gsap.to('.hero-media img', {
      yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  }

  // заголовки: построчно, маска снизу вверх
  var heads = gsap.utils.toArray('.reveal-h');
  var splitHeads = function () {
    heads.forEach(function (h) {
      var lines = [h];
      if (window.SplitText) {
        gsap.registerPlugin(SplitText);
        lines = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'h-line' }).lines;
      }
      gsap.from(lines, {
        yPercent: 105, opacity: window.SplitText ? 1 : 0, duration: 1.1, ease: 'expo.out', stagger: .1,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true }
      });
    });
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(splitHeads);

  // тонкие линии прорисовываются слева направо
  var lineEls = gsap.utils.toArray('.ln, #prices .w-hover-reveal-item');
  ScrollTrigger.batch(lineEls, {
    start: 'top 92%', once: true,
    onEnter: function (b) { b.forEach(function (el, i) { setTimeout(function () { el.classList.add('is-in'); }, i * 90); }); }
  });

  // строки прайса, шаги, отзывы и контакты — мягкий каскад
  var groups = [
    '.hours > div', '.lines li', '#prices .w-hover-reveal-item', '.step-list li',
    '.included', '#prices .btn-main', '.rating-note', '.stack', '.tiles .tile', '.contacts-info p'
  ];
  groups.forEach(function (sel) {
    var els = gsap.utils.toArray(sel);
    if (!els.length) return;
    els.forEach(function (el) { el.classList.add('rv'); });
    ScrollTrigger.batch(els, {
      start: 'top 90%', once: true,
      onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: desktop ? .9 : .6, ease: 'power3.out', stagger: .1 }); }
    });
  });

  // контур пиалы рисуется прокруткой
  gsap.utils.toArray('.draw path').forEach(function (path) {
    var len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: path.closest('svg'), start: 'top 85%', end: 'bottom 45%', scrub: true }
    });
  });

  // фото галереи раскрываются через clip-path, внутри — лёгкий параллакс
  gsap.utils.toArray('.g-img').forEach(function (box) {
    gsap.fromTo(box, { clipPath: 'inset(18% 0% 0% 0%)', opacity: 0 }, {
      clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: box, start: 'top 88%', once: true }
    });
    if (desktop) {
      gsap.fromTo(box.querySelector('img'), { yPercent: -6 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
  });
})();
