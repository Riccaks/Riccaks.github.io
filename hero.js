// Scroll-driven intro: Alter-Ego rolls in and pushes the title off screen.
(function () {
  var track = document.querySelector('.hero');
  if (!track || document.documentElement.getAttribute('data-intro') === 'off') return;
  var stage = track.querySelector('.hero-stage');
  var title = track.querySelector('.hero-title');
  var robot = track.querySelector('.hero-robot');
  var hint = track.querySelector('.hero-hint');
  var body = robot.querySelector('#ae-body');
  var wheel = robot.querySelector('#ae-wheel');
  var uppers = robot.querySelectorAll('.arm-upper');
  var fores = robot.querySelectorAll('.arm-fore');
  var tip = robot.querySelector('.hand-tip');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) track.classList.add('hero-static');

  // Split every line of the title into letters, keeping words unbreakable.
  var letters = [];
  title.querySelectorAll('.hero-line').forEach(function (line) {
    var words = line.textContent.trim().split(/\s+/);
    line.textContent = '';
    var count = words.join('').length, k = 0;
    words.forEach(function (w, wi) {
      var ws = document.createElement('span');
      ws.className = 'hero-word';
      for (var i = 0; i < w.length; i++, k++) {
        var s = document.createElement('span');
        s.className = 'hero-letter';
        s.textContent = w[i];
        ws.appendChild(s);
        letters.push({ el: s, u: count > 1 ? k / (count - 1) : 1,
                       r: Math.sin(k * 12.9898 + line.className.length) * 1.0,
                       y: Math.cos(k * 78.233) });
      }
      line.appendChild(ws);
      if (wi < words.length - 1) line.appendChild(document.createTextNode(' '));
    });
  });

  var VB_H = 520, SHOULDER_Y = 190, WHEEL_BOTTOM = 512, WHEEL_R = 62;
  var L = {}, push = 0;

  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function smooth(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function layout() {
    var vw = stage.clientWidth, vh = stage.clientHeight;
    var floorY = vh * 0.88;
    var textCY = title.offsetTop + title.offsetHeight / 2;
    var s = (floorY - textCY) / (WHEEL_BOTTOM - SHOULDER_Y);
    s = Math.max(vh * 0.3 / VB_H, Math.min(vh * 0.8 / VB_H, s));
    s = Math.min(s, vw * 0.5 / 300);
    var top = textCY - SHOULDER_Y * s;
    floorY = top + WHEEL_BOTTOM * s;
    robot.style.width = (300 * s) + 'px';
    robot.style.height = (VB_H * s) + 'px';
    robot.style.top = top + 'px';
    stage.style.setProperty('--floor', floorY + 'px');
    var textRight = title.offsetLeft;
    title.querySelectorAll('.hero-word').forEach(function (w) {
      textRight = Math.max(textRight, title.offsetLeft + w.offsetLeft + w.offsetWidth);
    });
    L = { vw: vw, s: s, textRight: textRight,
          startX: vw + 5,
          endX: -300 * s - 30 };
  }

  function progress() {
    if (reduce) return 0;
    var r = track.getBoundingClientRect();
    var span = track.offsetHeight - window.innerHeight;
    return span > 0 ? clamp(-r.top / span) : 0;
  }

  function render() {
    var p = progress();
    var x = lerp(L.startX, L.endX, clamp(p / 0.95));
    var arms = smooth((p - 0.01) / 0.14);
    var a = lerp(8, 90, arms), b = lerp(55, 4, arms);
    var lean = -3 * arms - 7 * smooth(push / 120);
    var wheelDeg = (x - L.startX) / (WHEEL_R * L.s) * 180 / Math.PI;

    robot.style.transform = 'translateX(' + x + 'px)';
    body.setAttribute('transform', 'rotate(' + lean + ' 170 450)');
    wheel.setAttribute('transform', 'rotate(' + wheelDeg + ' 170 450)');
    uppers.forEach(function (g) { g.setAttribute('transform', 'translate(175 190) rotate(' + a + ')'); });
    fores.forEach(function (g) { g.setAttribute('transform', 'translate(0 80) rotate(' + b + ')'); });

    var handX = tip.getBoundingClientRect().left - stage.getBoundingClientRect().left;
    push = Math.max(0, L.textRight + 2 - handX);
    var wob = Math.min(1, push / 250);
    title.style.transform = 'translateX(' + (-push) + 'px) rotate(' + (-2 * Math.min(1, push / 500)) + 'deg)';
    letters.forEach(function (l) {
      l.el.style.transform = wob ? 'translateY(' + (l.y * wob * 7 * l.u) + 'px) rotate(' + (l.r * wob * (3 + 10 * l.u)) + 'deg)' : '';
    });
    if (hint) hint.style.opacity = String(1 - clamp(p * 10));
  }

  var queued = false;
  function frame() { queued = false; render(); }
  function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', function () { layout(); request(); });
  function start() { layout(); render(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
  start();
})();
