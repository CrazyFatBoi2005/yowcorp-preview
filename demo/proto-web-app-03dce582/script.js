// Класс js: прячем блоки для появления только когда скрипт точно работает
document.documentElement.classList.add('js');

(function () {
  var top = document.querySelector('.top');
  var cta = document.querySelector('.sticky-cta');
  var book = document.getElementById('book');
  var burger = document.querySelector('.burger');

  function onScroll() {
    var y = window.scrollY;
    top.classList.toggle('scrolled', y > 40);
    // Плавающая кнопка на телефоне: после первого экрана и пока не видно блока записи
    var b = book.getBoundingClientRect();
    cta.classList.toggle('show', y > window.innerHeight * 0.8 && b.top > window.innerHeight);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Меню на телефоне закрываем после выбора пункта
  burger.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { burger.open = false; });
  });

  // Появление блоков; соседям — небольшая задержка лесенкой
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  items.forEach(function (el) {
    var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--d', Math.min(sib, 5) * 0.08 + 's');
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
