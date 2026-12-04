/* YESTODAY — каталог, карточка товара, корзина, заказ в Direct */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var P = window.PRODUCTS || [];
  var byId = {};
  P.forEach(function (p) { byId[p.id] = p; });
  var IG = 'yes.todayy';
  var WA = '77014661394';
  var KEY = 'yestoday-cart';
  var PAGE = matchMedia('(max-width: 639px)').matches ? 4 : 8;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function money(n) { return n.toLocaleString('ru-RU').replace(/ | /g, ' ') + ' ₸'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function photo(p, tag) {
    if (p.image) return '<img src="' + p.image + '" alt="' + esc(p.brand + ' ' + p.name) + '" loading="lazy">' + (tag && p.price ? '<span class="tag">' + money(p.price) + '</span>' : '');
    return '<span class="card-mono">' + esc(p.brand) + '<svg aria-hidden="true"><use href="#i-heart"/></svg></span>';
  }

  /* ---------- Каталог ---------- */
  var grid = $('[data-grid]'), chipsBox = $('[data-chips]'), search = $('[data-search]'), sort = $('[data-sort]');
  var more = $('[data-more]'), empty = $('[data-empty]');
  var state = { cat: 'Все', brand: '', q: '', sort: 'new', shown: PAGE };
  var cats = ['Все'];
  P.forEach(function (p) { if (cats.indexOf(p.category) < 0) cats.push(p.category); });

  chipsBox.innerHTML = cats.map(function (c) {
    return '<button type="button" class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (c === 'Все') + '">' + esc(c) + '</button>';
  }).join('');

  function list() {
    var q = state.q.trim().toLowerCase();
    var r = P.filter(function (p) {
      return (state.cat === 'Все' || p.category === state.cat) &&
        (!state.brand || p.brand === state.brand) &&
        (!q || (p.brand + ' ' + p.name + ' ' + p.text).toLowerCase().indexOf(q) > -1);
    });
    if (state.sort !== 'new') {
      r = r.slice().sort(function (a, b) {
        if (a.price == null) return 1;
        if (b.price == null) return -1;
        return state.sort === 'asc' ? a.price - b.price : b.price - a.price;
      });
    }
    return r;
  }

  function render() {
    var r = list();
    grid.innerHTML = r.slice(0, state.shown).map(function (p) {
      return '<li class="card">' +
        '<div class="card-ph" data-product="' + p.id + '">' + photo(p, true) + '</div>' +
        '<p class="card-brand">' + esc(p.brand) + '</p>' +
        '<h3 class="card-name"><button type="button" data-product="' + p.id + '">' + esc(p.name) + '</button></h3>' +
        '<p class="card-price' + (p.price ? '' : ' ask') + '">' + (p.price ? money(p.price) : 'Цена по запросу') + '</p>' +
        '<button type="button" class="btn btn-ink" data-add="' + p.id + '">В корзину</button>' +
        '</li>';
    }).join('');
    empty.hidden = r.length > 0;
    more.hidden = r.length <= state.shown;
  }

  chipsBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = b.dataset.cat; state.brand = ''; state.shown = PAGE;
    $$('.chip', chipsBox).forEach(function (c) { c.setAttribute('aria-pressed', c === b); });
    render();
  });
  search.addEventListener('input', function () { state.q = search.value; state.shown = PAGE; render(); });
  sort.addEventListener('change', function () { state.sort = sort.value; render(); });
  more.addEventListener('click', function () { state.shown += PAGE; render(); });

  // ленты брендов фильтруют каталог
  $$('[data-brand]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.brand = b.dataset.brand; state.cat = 'Все'; state.q = ''; search.value = ''; state.shown = 99;
      $$('.chip', chipsBox).forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.cat === 'Все'); });
      render();
      $('#catalog').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  render();

  /* ---------- Корзина ---------- */
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }
  Object.keys(cart).forEach(function (id) { if (!byId[id]) delete cart[id]; });
  var cartEl = $('[data-cart]'), cartList = $('[data-cart-list]'), lastFocus = null;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function count() { return Object.keys(cart).reduce(function (s, id) { return s + cart[id]; }, 0); }
  function sum() { return Object.keys(cart).reduce(function (s, id) { return s + (byId[id].price || 0) * cart[id]; }, 0); }

  function drawCart() {
    var ids = Object.keys(cart);
    cartList.innerHTML = ids.map(function (id) {
      var p = byId[id];
      return '<li class="ci"><div class="ci-ph">' + (p.image ? '<img src="' + p.image + '" alt="">' : esc(p.brand)) + '</div>' +
        '<div><b>' + esc(p.brand + ' — ' + p.name) + '</b><small>' + (p.price ? money(p.price) : 'Цена по запросу') + '</small><br>' +
        '<span class="qty"><button type="button" data-cq="-1" data-id="' + id + '" aria-label="Меньше">−</button><output>' + cart[id] + '</output><button type="button" data-cq="1" data-id="' + id + '" aria-label="Больше">+</button></span></div></li>';
    }).join('');
    cartEl.classList.toggle('is-empty', !ids.length);
    $('[data-cart-empty]').hidden = !!ids.length;
    $('[data-cart-sum]').textContent = money(sum());
    $$('[data-count]').forEach(function (c) { c.textContent = count(); });
  }

  function add(id, n) {
    cart[id] = (cart[id] || 0) + (n || 1);
    if (cart[id] <= 0) delete cart[id];
    save(); drawCart();
    var b = $('.cart-btn');
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }

  function openCart() {
    lastFocus = document.activeElement;
    cartEl.classList.add('is-open'); cartEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { $('.cart-head .x').focus(); }, 50);
  }
  function closeCart() {
    cartEl.classList.remove('is-open'); cartEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', openCart); });
  $$('[data-close-cart]').forEach(function (b) { b.addEventListener('click', closeCart); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cartEl.classList.contains('is-open')) closeCart(); });
  cartList.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cq]');
    if (b) add(b.dataset.id, +b.dataset.cq);
  });

  /* ---------- Карточка товара ---------- */
  var pd = $('[data-pd]'), pdId = null, pdQty = 1;
  function openPd(id) {
    var p = byId[id]; if (!p || !pd.showModal) return;
    pdId = id; pdQty = 1;
    $('[data-pd-ph]').innerHTML = photo(p, false);
    $('[data-pd-brand]').textContent = p.brand;
    $('[data-pd-name]').textContent = p.name;
    $('[data-pd-price]').textContent = p.price ? money(p.price) : 'Цена по запросу — уточним в Direct';
    $('[data-pd-text]').textContent = p.text + ' Наличие и оттенки уточняйте у нас.';
    $('[data-pd-qty]').textContent = 1;
    $('[data-pd-src]').href = p.source;
    pd.showModal();
  }
  pd.addEventListener('click', function (e) {
    if (e.target === pd || e.target.closest('[data-close]')) pd.close();
    var q = e.target.closest('[data-q]');
    if (q) { pdQty = Math.max(1, pdQty + +q.dataset.q); $('[data-pd-qty]').textContent = pdQty; }
    if (e.target.closest('[data-pd-add]')) { add(pdId, pdQty); pd.close(); openCart(); }
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]');
    if (a) { add(a.dataset.add, 1); a.textContent = 'В корзине ✓'; setTimeout(function () { a.textContent = 'В корзину'; }, 1400); return; }
    var p = e.target.closest('[data-product]');
    if (p && !pd.contains(p)) openPd(p.dataset.product);
  });

  /* ---------- Заказ: текст → WhatsApp (или Direct) ---------- */
  var form = $('[data-order]');
  function orderText() {
    var f = form.elements, ids = Object.keys(cart);
    if (!ids.length) return '';
    var lines = ids.map(function (id) {
      var p = byId[id];
      return '• ' + p.brand + ' ' + p.name + ' × ' + cart[id] + (p.price ? ' — ' + money(p.price * cart[id]) : ' — цена по запросу');
    });
    return 'Здравствуйте! Хочу заказать (сайт YESTODAY):\n' + lines.join('\n') +
      '\nИтого по товарам с ценой: ' + money(sum()) +
      '\nПолучение: ' + f.get.value + '\nИмя: ' + f.name.value + '\nТелефон: ' + f.phone.value +
      '\nПодскажите, пожалуйста, есть ли всё в наличии?';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = orderText();
    if (text) window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  $('[data-order-ig]').addEventListener('click', function () {
    if (!form.reportValidity()) return;
    var text = orderText();
    if (!text) return;
    var hint = $('[data-order-hint]');
    function go() { hint.hidden = false; window.open('https://ig.me/m/' + IG, '_blank', 'noopener'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(go, go);
    else go();
  });

  drawCart();

  /* ---------- Загрузка: сердце рисуется линией ---------- */
  if (!window.gsap || reduce) return;
  document.documentElement.classList.add('js');
  var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.hero-heart .draw', { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' })
    .fromTo('.hero-title', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1 }, 0.25)
    .fromTo(['.hero-lead', '.hero-cta'], { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .9, stagger: .1 }, 0.5)
    .fromTo('.hits .hit', { opacity: 0, y: 60, rotation: function (i) { return i % 2 ? 8 : -8; } },
      { opacity: 1, y: 0, rotation: 0, duration: 1.1, stagger: .09 }, 0.6)
    .from('.hits .tag', { scale: 0, rotation: -90, duration: .7, stagger: .09, ease: 'back.out(2)' }, 1.1);

  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    $$('.ribbons li').forEach(function (li, i) {
      gsap.from(li, { xPercent: i % 2 ? 12 : -12, opacity: 0, duration: .9, ease: 'expo.out',
        scrollTrigger: { trigger: li, start: 'top 92%', once: true } });
    });
  }
})();
