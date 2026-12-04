(function () {
  var P = window.PRODUCTS || [];
  var byId = {};
  P.forEach(function (p) { byId[p.id] = p; });
  var WA = '77717627771';
  var KEY = 'musicavenue-cart';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var money = function (n) { return n.toLocaleString('ru-RU').replace(/ | /g, ' ') + ' ₸'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SLUG = { 'Гитары': 'guitars', 'Ударные': 'drums', 'Звук и усиление': 'sound', 'Клавишные': 'keys', 'Духовые': 'keys' };

  function media(p) {
    if (p.image) return '<img src="' + p.image + '" alt="' + esc(p.name) + '" loading="lazy">';
    return '<span class="ph ph--' + (SLUG[p.category] || 'keys') + '"><b>' + esc(p.brand) + '</b><i>' + esc(p.sub) + '</i></span>';
  }
  function priceHtml(p) {
    if (p.price == null) return '<b>Цена по запросу</b>';
    return '<b' + (p.old ? ' class="sale"' : '') + '>' + money(p.price) + '</b>' + (p.old ? ' <s>' + money(p.old) + '</s>' : '');
  }

  /* ---------- Каталог ---------- */
  var grid = $('#catGrid'), state = { cat: '', brand: '', q: '', sort: '', limit: 0 };
  var cats = [], brands = [];
  P.forEach(function (p) {
    if (cats.indexOf(p.category) < 0) cats.push(p.category);
    if (brands.indexOf(p.brand) < 0) brands.push(p.brand);
  });
  brands.sort();
  function baseLimit() { return innerWidth < 820 ? 4 : 12; }

  function chips(el, list, key, all) {
    el.innerHTML = ['<button class="chip" type="button" data-v="" aria-pressed="true">' + all + '</button>']
      .concat(list.map(function (v) { return '<button class="chip" type="button" data-v="' + esc(v) + '" aria-pressed="false">' + esc(v) + '</button>'; })).join('');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state[key] = b.getAttribute('data-v');
      el.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      state.limit = baseLimit(); render();
    });
  }

  function card(p) {
    return '<li class="pcard">' + (p.old ? '<span class="pcard__sale">Скидка</span>' : '') +
      '<button class="pcard__img' + (p.image ? '' : ' pcard__img--ph') + '" type="button" data-open="' + p.id + '" aria-label="Подробнее: ' + esc(p.name) + '">' + media(p) + '</button>' +
      '<p class="pcard__brand">' + esc(p.brand) + '</p>' +
      '<h3 class="pcard__name">' + esc(p.name) + '</h3>' +
      '<p class="pcard__price">' + priceHtml(p) + '</p>' +
      (p.note ? '<p class="pcard__note">' + esc(p.note) + '</p>' : '') +
      '<button class="pcard__add" type="button" data-add="' + p.id + '">В корзину</button></li>';
  }

  function render() {
    var q = state.q.trim().toLowerCase();
    var list = P.filter(function (p) {
      return (!state.cat || p.category === state.cat) && (!state.brand || p.brand === state.brand) &&
        (!q || (p.name + ' ' + p.brand + ' ' + p.sub).toLowerCase().indexOf(q) > -1);
    });
    if (state.sort) list = list.slice().sort(function (a, b) { return state.sort === 'asc' ? a.price - b.price : b.price - a.price; });
    grid.innerHTML = list.slice(0, state.limit).map(card).join('');
    $('#catEmpty').hidden = list.length > 0;
    $('#catMore').hidden = list.length <= state.limit;
    $('#catMore').textContent = 'Показать ещё ' + Math.max(0, list.length - state.limit);
  }

  if (grid) {
    chips($('#catChips'), cats, 'cat', 'Всё');
    chips($('#brandChips'), brands, 'brand', 'Все бренды');
    state.limit = baseLimit();
    render();
    $('#catSearch').addEventListener('input', function (e) { state.q = e.target.value; state.limit = baseLimit(); render(); });
    $('#catSort').addEventListener('change', function (e) { state.sort = e.target.value; render(); });
    $('#catMore').addEventListener('click', function () { state.limit += baseLimit(); render(); });
    var top = $('#topSearch');
    top.addEventListener('input', function () { $('#catSearch').value = top.value; state.q = top.value; state.limit = baseLimit(); render(); });
    top.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#catalog').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } });
    $('.top__find').addEventListener('click', function () { setTimeout(function () { $('#catSearch').focus({ preventScroll: true }); }, 500); });
  }

  /* ---------- Корзина ---------- */
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  Object.keys(cart).forEach(function (id) { if (!byId[id]) delete cart[id]; });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }

  function add(id, n) {
    cart[id] = (cart[id] || 0) + (n || 1);
    save(); drawCart();
    var c = $('#cartCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  }
  function drawCart() {
    var ids = Object.keys(cart), count = 0, sum = 0, noPrice = false;
    $('#cartList').innerHTML = ids.map(function (id) {
      var p = byId[id], n = cart[id]; count += n;
      if (p.price != null) sum += p.price * n; else noPrice = true;
      return '<li><div class="cart__thumb">' + media(p) + '</div><div>' +
        '<p class="cart__name">' + esc(p.name) + '</p>' +
        '<div class="cart__row"><div class="qty qty--s"><button type="button" data-dec="' + id + '" aria-label="Меньше">−</button><output>' + n + '</output><button type="button" data-inc="' + id + '" aria-label="Больше">+</button></div>' +
        '<span class="cart__price">' + (p.price != null ? money(p.price * n) : 'по запросу') + '</span></div>' +
        '<button class="cart__del" type="button" data-del="' + id + '">Убрать</button></div></li>';
    }).join('');
    $('#cartCount').textContent = count;
    $('#cartSum').textContent = money(sum) + (noPrice ? ' +' : '');
    $('#cartEmpty').hidden = ids.length > 0;
    $('#order').hidden = ids.length === 0;
    document.querySelectorAll('[data-add]').forEach(function (b) {
      var on = !!cart[b.getAttribute('data-add')];
      b.classList.toggle('done', on);
      b.textContent = on ? 'В корзине ✓' : 'В корзину';
    });
  }

  var cartEl = $('#cart'), lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    cartEl.classList.add('open'); cartEl.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    if (window.__lenis) window.__lenis.stop();
    setTimeout(function () { $('.cart__head .x').focus(); }, 50);
  }
  function closeCart() {
    cartEl.classList.remove('open'); cartEl.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (window.__lenis) window.__lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $('#cartOpen').addEventListener('click', openCart);
  cartEl.addEventListener('click', function (e) {
    var t = e.target.closest('[data-cart-close],[data-inc],[data-dec],[data-del]'); if (!t) return;
    if (t.hasAttribute('data-cart-close')) return closeCart();
    var id = t.getAttribute('data-inc') || t.getAttribute('data-dec') || t.getAttribute('data-del');
    if (t.hasAttribute('data-inc')) cart[id]++;
    else if (t.hasAttribute('data-dec')) { if (--cart[id] < 1) delete cart[id]; }
    else delete cart[id];
    save(); drawCart();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cartEl.classList.contains('open')) closeCart(); });

  $('#order').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, name = f.name.value.trim(), phone = f.phone.value.trim();
    var err = $('#orderErr');
    if (!name || phone.replace(/\D/g, '').length < 10) { err.hidden = false; (name ? f.phone : f.name).focus(); return; }
    err.hidden = true;
    var lines = ['Здравствуйте! Хочу заказать в Music Avenue:', ''], sum = 0;
    Object.keys(cart).forEach(function (id, i) {
      var p = byId[id], n = cart[id];
      if (p.price != null) sum += p.price * n;
      lines.push((i + 1) + '. ' + p.name + ' × ' + n + ' — ' + (p.price != null ? money(p.price * n) : 'цена по запросу'));
    });
    lines.push('', 'Итого: ' + money(sum), 'Получение: ' + f.way.value);
    if (f.addr.value.trim()) lines.push('Адрес / комментарий: ' + f.addr.value.trim());
    lines.push('Имя: ' + name, 'Телефон: ' + phone, '', 'Подскажите, пожалуйста, есть ли всё в наличии?');
    window.portfolioDemoNotice();
  });

  /* ---------- Карточка товара ---------- */
  var modal = $('#pmodal'), cur = null, qty = 1;
  function openModal(id) {
    var p = byId[id]; if (!p || !modal.showModal) return;
    cur = p; qty = 1;
    $('#pmImg').innerHTML = media(p);
    $('#pmBrand').textContent = p.brand;
    $('#pmName').textContent = p.name;
    $('#pmSub').textContent = p.sub;
    $('#pmDesc').textContent = (p.desc ? p.desc + ' ' : '') + (p.note ? p.note + '. ' : '') + 'Наличие и цвет уточним в WhatsApp или по телефону.';
    $('#pmPrice').innerHTML = priceHtml(p);
    $('#pmQty').textContent = qty;
    var src = $('#pmSrc');
    src.href = p.source;
    src.textContent = p.source.indexOf('instagram') > -1 ? 'Пост в Instagram о товаре' : 'Страница товара на musicavenue.kz';
    modal.showModal();
  }
  $('#pmMinus').addEventListener('click', function () { qty = Math.max(1, qty - 1); $('#pmQty').textContent = qty; });
  $('#pmPlus').addEventListener('click', function () { qty++; $('#pmQty').textContent = qty; });
  $('#pmAdd').addEventListener('click', function () { add(cur.id, qty); modal.close(); openCart(); });
  modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-close]')) modal.close(); });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]');
    if (a) { add(a.getAttribute('data-add')); return; }
    var o = e.target.closest('[data-open]');
    if (o) openModal(o.getAttribute('data-open'));
  });

  drawCart();

  /* ---------- Движение ---------- */
  if (reduce || !window.gsap) return;
  document.documentElement.classList.add('js');
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    var lenis = new Lenis({ duration: 1.1 });
    window.__lenis = lenis;
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (l) {
      l.addEventListener('click', function (e) {
        var id = l.getAttribute('href'); if (id.length < 2) return;
        var t = document.querySelector(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -70 });
      });
    });
  }

  // Загрузка: рамка → строки заголовка → лид и кнопки → хиты витрины по одному
  var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.fromTo('.hero__frame', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1 })
    .fromTo('.hero__photo-in img', { scale: 1.12 }, { scale: 1, duration: 1.6 }, 0)
    .fromTo('.hero__title .line', { opacity: 0, yPercent: 60 }, { opacity: 1, yPercent: 0, duration: 1, stagger: .1 }, .2)
    .fromTo(['.hero__lead', '.hero__cta'], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .9, stagger: .1 }, .55)
    .fromTo('.show .pcard', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, stagger: .07 }, .7);

  if (!window.ScrollTrigger) return;
  // parallax-layers: фото едут медленнее страницы, таблички — чуть быстрее
  document.querySelectorAll('[data-speed]').forEach(function (el) {
    var s = parseFloat(el.getAttribute('data-speed'));
    gsap.fromTo(el, { yPercent: -(1 - s) * 40 }, {
      yPercent: (1 - s) * 40, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
  document.querySelectorAll('.chapter .plate').forEach(function (el) {
    gsap.fromTo(el, { y: 30, rotate: -5 }, {
      y: -10, rotate: -2, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: true }
    });
  });
})();
