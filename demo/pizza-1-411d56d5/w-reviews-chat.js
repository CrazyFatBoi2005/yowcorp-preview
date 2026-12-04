/* reviews-chat — пузыри появляются по одному при прокрутке, с «печатает…». Своё. */
(function () {
  if (!('IntersectionObserver' in window)) return; // без IO всё просто видно
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function init(root) {
    var msgs = [].slice.call(root.querySelectorAll('.w-reviews-chat-msg'));
    if (!msgs.length) return;
    root.classList.add('is-ready');
    var queue = [], running = false;

    function run() {
      var m = queue.shift();
      if (!m) { running = false; return; }
      running = true;
      m.classList.add('is-typing');
      // чем длиннее текст, тем дольше «печатает», но не скучно
      var t = Math.min(1100, 450 + m.textContent.length * 4);
      setTimeout(function () {
        m.classList.remove('is-typing');
        m.classList.add('is-in');
        setTimeout(run, 180);
      }, t);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        queue.push(e.target);
      });
      // порядок как в разметке, даже если в кадр вошли сразу несколько
      queue.sort(function (a, b) { return msgs.indexOf(a) - msgs.indexOf(b); });
      if (!running) run();
    }, { rootMargin: '0px 0px -12% 0px', threshold: .6 });
    msgs.forEach(function (m) { io.observe(m); });
  }

  function boot() { document.querySelectorAll('.w-reviews-chat').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
