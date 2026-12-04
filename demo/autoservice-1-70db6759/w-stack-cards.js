/* stack-cards — по мотивам codrops/StickySections, MIT License, Copyright (c) 2009 - 2022 Codrops (https://tympanus.net/codrops)
   Прилипание — чистый CSS. Здесь только отдаление + затемнение карточки, когда на неё наезжает следующая. */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  function init(root) {
    var cards = [].slice.call(root.querySelectorAll('.w-stack-cards-card'));
    cards.forEach(function (card, i) {
      var next = cards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: .9,
        '--dim': .45,
        ease: 'none',
        scrollTrigger: {
          trigger: next,
          start: 'top bottom',
          // конец — когда следующая карточка доехала до своего sticky-top
          end: function () { return 'top ' + (parseFloat(getComputedStyle(next).top) || 0) + 'px'; },
          scrub: true,
          invalidateOnRefresh: true
        }
      });
    });
  }

  // На телефоне карточки — слайдер (см. widget.css), отдаление не нужно
  function boot() {
    gsap.matchMedia().add('(min-width: 721px)', function () {
      document.querySelectorAll('.w-stack-cards').forEach(init);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
