/* ambient-mesh — 4 мягких цветовых пятна медленно плавают в крошечном canvas, CSS растягивает его на весь блок.
   Кадр рисуется один раз и не движется: живой фон на весь экран тормозил прокрутку. Своё. */
(function () {
  var probe = document.createElement('canvas').getContext('2d');

  // любой CSS-цвет -> [r,g,b] через сам canvas
  function rgb(c, fb) {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = fb;
    probe.fillStyle = (c || '').trim() || fb;
    probe.fillRect(0, 0, 1, 1);
    var d = probe.getImageData(0, 0, 1, 1).data;
    return d[0] + ',' + d[1] + ',' + d[2];
  }

  function init(root) {
    var canvas = root.querySelector('.w-ambient-mesh-canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var cs = getComputedStyle(root);
    var bg = rgb(cs.getPropertyValue('--w-bg'), '#f6f1ea');
    var a = rgb(cs.getPropertyValue('--w-ambient-mesh-a'), '#ff7a45');
    var b = rgb(cs.getPropertyValue('--w-ambient-mesh-b'), '#7a5cff');
    var c = rgb(cs.getPropertyValue('--w-ambient-3') || cs.getPropertyValue('--w-fg'), '#222');
    // [цвет, альфа, скорость x, скорость y, фаза, радиус]
    var blobs = [[a, .75, .7, .9, 0, .62], [b, .6, .5, .6, 2.1, .55], [a, .45, .9, .4, 4.2, .45], [c, .18, .3, .7, 1.3, .5]];
    var W = 96, H = 64, t = Math.random() * 100;

    function size() {
      var r = root.getBoundingClientRect();
      H = Math.max(24, Math.round(W * (r.height || 1) / (r.width || 1)));
      H = Math.min(H, 192);
      canvas.width = W; canvas.height = H;
    }

    function draw() {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgb(' + bg + ')';
      ctx.fillRect(0, 0, W, H);
      var m = Math.max(W, H);
      blobs.forEach(function (o) {
        var x = W * (.5 + .38 * Math.sin(t * o[2] + o[4]));
        var y = H * (.5 + .38 * Math.cos(t * o[3] + o[4] * 1.7));
        var r = m * o[5];
        var g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(' + o[0] + ',' + o[1] + ')');
        g.addColorStop(1, 'rgba(' + o[0] + ',0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      });
    }

    size();
    draw();
    root.classList.add('is-ready');
    // Кадр рисуем один раз. Перерисовка каждый кадр (и даже CSS-дрейф холста на весь экран)
    // на слабых ноутбуках давала 45–70 кадров вместо 120
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); draw(); }, 150); });
  }

  function boot() { document.querySelectorAll('.w-ambient-mesh').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
