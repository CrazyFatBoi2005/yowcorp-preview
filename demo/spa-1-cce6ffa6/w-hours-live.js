/* hours-live — статус «открыто/закрыто сейчас» по часовому поясу (по умолчанию Asia/Almaty). Своё. */
(function () {
  var DAYS = ['', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу', 'в воскресенье'];

  function toMin(s) { var p = String(s || '').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function fmt(m) { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  var NB = ' '; // неразрывный пробел: «через 35 мин», «в 10:00» не рвутся

  // день недели 1..7 (Пн..Вс) и минуты от полуночи в нужном поясе
  function now(tz, override) {
    if (override) {
      var d = new Date(override);
      return { day: d.getDay() || 7, min: d.getHours() * 60 + d.getMinutes() };
    }
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday) || 7;
    return { day: day, min: (+parts.hour % 24) * 60 + (+parts.minute) };
  }

  // sched[1..7] = null (выходной) или {o, c}; c > o, ночная смена — c > 1440
  function status(sched, t) {
    var today = sched[t.day], prev = sched[t.day === 1 ? 7 : t.day - 1];
    if (prev && prev.c > 1440 && t.min < prev.c - 1440) return { open: true, left: prev.c - 1440 - t.min, close: prev.c };
    if (today && t.min >= today.o && t.min < today.c) return { open: true, left: today.c - t.min, close: today.c, all: today.o === 0 && today.c >= 1440 };
    if (today && t.min < today.o) return { open: false, wait: today.o - t.min, at: today.o, inDays: 0 };
    for (var i = 1; i <= 7; i++) {
      var d = (t.day - 1 + i) % 7 + 1;
      if (sched[d]) return { open: false, at: sched[d].o, inDays: i, day: d };
    }
    return null;
  }

  function label(s) {
    if (!s) return 'Временно закрыто';
    if (s.open) {
      if (s.all) return '<b>Открыто</b> · круглосуточно';
      if (s.left <= 60) return '<b>Открыто</b> · закроемся через ' + s.left + NB + 'мин';
      return '<b>Открыто</b> до' + NB + fmt(s.close);
    }
    if (s.inDays === 0) return '<b>Закрыто</b> · откроемся ' + (s.wait <= 60 ? 'через ' + s.wait + NB + 'мин' : 'в' + NB + fmt(s.at));
    return '<b>Закрыто</b> · откроемся ' + (s.inDays === 1 ? 'завтра' : DAYS[s.day]) + ' в' + NB + fmt(s.at);
  }

  function init(root) {
    var text = root.querySelector('.w-hours-live-text');
    var items = [].slice.call(root.querySelectorAll('.w-hours-live-day[data-day]'));
    if (!text || !items.length) return;
    var sched = {};
    items.forEach(function (li) {
      var d = +li.dataset.day;
      if (li.hasAttribute('data-closed') || !li.dataset.open) { sched[d] = null; return; }
      var o = toMin(li.dataset.open), c = toMin(li.dataset.close);
      if (c <= o) c += 1440;
      sched[d] = { o: o, c: c };
    });
    var keys = Object.keys(sched);
    var first = sched[1];
    var uniform = keys.length === 7 && first && keys.every(function (k) { return sched[k] && sched[k].o === first.o && sched[k].c === first.c; });

    var bar = document.createElement('div');
    bar.className = 'w-hours-live-bar';
    bar.setAttribute('aria-hidden', 'true');
    var scale = document.createElement('div');
    scale.className = 'w-hours-live-scale';
    scale.setAttribute('aria-hidden', 'true');
    scale.innerHTML = '<span>0</span><span>6</span><span>12</span><span>18</span><span>24</span>';
    root.querySelector('.w-hours-live-status').after(bar, scale);

    function render() {
      var t = now(root.dataset.tz || 'Asia/Almaty', root.dataset.now);
      var s = status(sched, t);
      var soon = s && (s.open ? s.left <= 60 && !s.all : s.inDays === 0 && s.wait <= 60);
      root.classList.add('is-ready');
      root.classList.toggle('is-open', !!(s && s.open));
      root.classList.toggle('is-closed', !(s && s.open));
      root.classList.toggle('is-soon', !!soon);
      root.classList.toggle('is-uniform', !!uniform);
      text.innerHTML = label(s) + (uniform ? ' <span class="w-hours-live-every">ежедневно ' + (first.o === 0 && first.c >= 1440 ? '24/7' : fmt(first.o) + '–' + fmt(first.c)) + '</span>' : '');
      items.forEach(function (li) { li.classList.toggle('is-today', +li.dataset.day === t.day); });

      // шкала: рабочее время сегодня (+ хвост вчерашней ночной смены) и метка «сейчас»
      var segs = [], today = sched[t.day], prev = sched[t.day === 1 ? 7 : t.day - 1];
      if (prev && prev.c > 1440) segs.push([0, prev.c - 1440]);
      if (today) segs.push([today.o, Math.min(today.c, 1440)]);
      bar.innerHTML = segs.map(function (g) {
        return '<i style="left:' + g[0] / 14.4 + '%;width:' + (g[1] - g[0]) / 14.4 + '%"></i>';
      }).join('') + '<i class="is-now" style="left:' + t.min / 14.4 + '%"></i>';
    }
    render();
    if (!root.dataset.now) setInterval(render, 60000);
  }

  function boot() { document.querySelectorAll('.w-hours-live').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
