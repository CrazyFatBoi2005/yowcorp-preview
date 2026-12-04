/* photo-toss — own code */
(function () {
  var roots = document.querySelectorAll('.w-photo-toss');
  if (!roots.length || !window.gsap) return;
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (window.Draggable) gsap.registerPlugin(Draggable);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // [x %, y %, rotation]: % of the free space (table minus card), so a card never leaves the table
  var WIDE = [[4, 8, -8], [38, 0, 4], [74, 10, -4], [22, 92, 6], [56, 100, -6], [96, 84, 8], [0, 60, 3], [66, 45, -2]];
  var NARROW = [[0, 0, -6], [100, 9, 5], [4, 44, 4], [96, 56, -5], [2, 90, -3], [100, 100, 6], [50, 25, 2], [50, 70, -2]];

  roots.forEach(function (root) {
    var table = root.querySelector('.w-photo-toss-table');
    var cards = gsap.utils.toArray(root.querySelectorAll('.w-photo-toss-card'));
    if (!table || !cards.length) return;
    var spots = innerWidth < 768 ? NARROW : WIDE;
    var z = cards.length;
    root.classList.add('w-photo-toss--live');

    var slot = cards.map(function (_, i) { return i; });
    function spot(c, i) {
      var s = spots[i % spots.length], k = 1 - Math.floor(i / spots.length) * 0.12;
      return {
        left: s[0] / 100 * k * (table.clientWidth - c.offsetWidth),
        top: s[1] / 100 * k * (table.clientHeight - c.offsetHeight),
        rotation: s[2]
      };
    }
    function place() { cards.forEach(function (c, i) { var s = spot(c, slot[i]); gsap.set(c, { left: s.left, top: s.top }); }); }
    cards.forEach(function (c, i) { gsap.set(c, spot(c, i)); c.style.zIndex = i + 1; });
    window.addEventListener('resize', place);

    function lift(c) { c.style.zIndex = ++z; }
    cards.forEach(function (c) {
      c.addEventListener('pointerdown', function () { lift(c); });
    });

    if (!reduce && window.ScrollTrigger) {
      gsap.from(cards, {
        y: function () { return innerHeight * 0.9; },
        x: function (i) { return (i % 2 ? 1 : -1) * innerWidth * 0.25; },
        rotation: function (i) { return spots[i % spots.length][2] + (i % 2 ? 50 : -50); },
        scale: 1.15,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: table, start: 'top 75%', once: true }
      });
    }

    if (fine && window.Draggable) {
      root.classList.add('w-photo-toss--drag');
      Draggable.create(cards, {
        bounds: table,
        zIndexBoost: false,
        onPress: function () { lift(this.target); },
        onDragStart: function () { gsap.to(this.target, { scale: 1.05, duration: 0.2 }); },
        onRelease: function () { gsap.to(this.target, { scale: 1, duration: 0.3 }); }
      });
    }

    var btn = root.querySelector('.w-photo-toss-shuffle');
    if (btn) btn.addEventListener('click', function () {
      slot = gsap.utils.shuffle(slot);
      cards.forEach(function (c, i) {
        var s = spot(c, slot[i]);
        s.x = 0; s.y = 0;
        s.rotation += gsap.utils.random(-6, 6);
        s.duration = reduce ? 0 : 0.9;
        s.ease = 'power3.inOut';
        s.delay = reduce ? 0 : i * 0.04;
        gsap.to(c, s);
        c.style.zIndex = ++z;
      });
    });
  });
})();
