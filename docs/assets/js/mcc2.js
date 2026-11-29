/* mcc_desk 웹 v2: 장비 부위 확대, HMI 모드 전환, 화면 탭, 지형 그림. 요소가 있는 페이지에서만 동작 */
(function(){
  "use strict";

  /* 부위 확대 */
  var zoom = document.querySelector('.zoom');
  var dots = document.querySelectorAll('.dot');
  var rows = document.querySelectorAll('.parts button');
  var SCALE = 2.2;
  function pick(i){
    if(!zoom) return;
    var d = dots[i];
    // 고른 점이 가운데 오도록 옮기되, 그림 밖이 보이지 않게 제한한다 (단위 %)
    var clamp = function(v){ return Math.min(0, Math.max(100 - 100 * SCALE, v)); };
    var tx = d ? clamp(50 - d.dataset.x * SCALE) : 0, ty = d ? clamp(50 - d.dataset.y * SCALE) : 0;
    zoom.style.transform = d ? 'translate(' + tx + '%,' + ty + '%) scale(' + SCALE + ')' : '';
    zoom.style.setProperty('--inv', d ? 1 / SCALE : 1);
    [dots, rows].forEach(function(list){
      list.forEach(function(b, n){ b.setAttribute('aria-pressed', String(n === i)); });
    });
  }
  dots.forEach(function(d, i){
    d.style.left = d.dataset.x + '%'; d.style.top = d.dataset.y + '%';
    d.addEventListener('click', function(){ pick(i); });
  });
  rows.forEach(function(r, i){ r.addEventListener('click', function(){ pick(i); }); });
  var reset = document.querySelector('.reset');
  if(reset) reset.addEventListener('click', function(){ pick(-1); });
  pick(-1);

  /* 런타임 HMI: 편집 / 운전 화면 전환 */
  var modes = document.querySelectorAll('[data-mode]');
  modes.forEach(function(b){
    b.addEventListener('click', function(){
      modes.forEach(function(o){ o.setAttribute('aria-pressed', String(o === b)); });
      document.querySelectorAll('[data-screen]').forEach(function(s){ s.hidden = s.dataset.screen !== b.dataset.mode; });
    });
  });

  /* 탭 (좌우 방향키) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function show(t){
    tabs.forEach(function(o){
      var on = o === t;
      o.setAttribute('aria-selected', String(on)); o.tabIndex = on ? 0 : -1;
      document.getElementById(o.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ show(t); });
    t.addEventListener('keydown', function(e){
      var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if(!step) return;
      var next = tabs[(i + step + tabs.length) % tabs.length];
      show(next); next.focus();
    });
  });

  /* 지형: 왼쪽 봉우리 하나에 불이 켜지고(시작), 선으로 이어지며(연대),
     수면 곳곳에 같은 빛이 내려앉고(분산), 노을이 짙어진다. 화면에 들어올 때 한 번만 */
  var cv = document.querySelector('.terrain');
  if(!cv) return;
  var PEAKS = [[0,.10],[.08,.34],[.15,.22],[.27,.70],[.36,.38],[.47,.55],[.55,.24],[.68,.86],[.78,.40],[.87,.58],[.94,.28],[1,.36]];
  var LIT = [1, 3, 5, 7, 9];
  var progress = 0;
  function ridge(u){
    var i = 1; while(i < PEAKS.length - 1 && PEAKS[i][0] < u) i++;
    var a = PEAKS[i - 1], b = PEAKS[i], k = (u - a[0]) / (b[0] - a[0]);
    return a[1] + (b[1] - a[1]) * k + Math.sin(u * 97) * .018 + Math.sin(u * 233) * .010;
  }
  function part(from, to){ return Math.max(0, Math.min(1, (progress - from) / (to - from))); }
  function litAt(i){ return .06 + i * .17; }
  function draw(){
    var w = cv.clientWidth, h = cv.clientHeight, r = window.devicePixelRatio || 1;
    cv.width = w * r; cv.height = h * r;
    var g = cv.getContext('2d'); g.scale(r, r);
    var base = h * .66, amp = h * .62, dusk = .25 + .75 * part(0, 1);
    // 노을빛은 그림 안에서 사라지도록 납작한 타원으로 그린다
    var rad = w * .46, flat = (h - base) / rad;
    g.save(); g.translate(w * .5, base); g.scale(1, flat);
    var sun = g.createRadialGradient(0, 0, 0, 0, 0, rad);
    sun.addColorStop(0, 'rgba(255,174,51,' + .55 * dusk + ')'); sun.addColorStop(1, 'rgba(255,174,51,0)');
    g.fillStyle = sun; g.fillRect(-rad, -rad, rad * 2, rad * 2); g.restore();
    function line(f, color, width){
      g.beginPath();
      for(var x = 0; x <= w; x += 6){ var y = f(x / w); if(x) g.lineTo(x, y); else g.moveTo(x, y); }
      g.strokeStyle = color; g.lineWidth = width; g.stroke();
    }
    for(var n = 1; n <= 14; n++){
      var t = n / 14;
      line(function(u){ return base - ridge(u) * amp * t + Math.sin(u * 40 + n) * 3 * (1 - t); },
        'rgba(120,180,235,' + (.08 + t * t * .6) + ')', n === 14 ? 1.8 : 1);
      line(function(u){ return base + ridge(u) * amp * .46 * t + Math.sin(u * 130 + n * 2) * 2; },
        'rgba(120,180,235,' + (.03 + t * .13) + ')', 1);
    }
    g.strokeStyle = 'rgba(120,180,235,.13)'; g.lineWidth = 1;
    for(var x = 0; x <= w; x += 22){ g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - ridge(x / w) * amp); g.stroke(); }

    var tops = LIT.map(function(k){ var p = PEAKS[k]; return [p[0] * w, base - ridge(p[0]) * amp]; });
    g.strokeStyle = 'rgba(255,174,51,.75)'; g.setLineDash([3, 5]);
    for(var i = 1; i < tops.length; i++){
      var k = part(litAt(i - 1), litAt(i)); if(!k) continue;
      var a = tops[i - 1], b = tops[i];
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); g.stroke();
    }
    g.setLineDash([]);
    tops.forEach(function(p, i){
      var on = part(litAt(i) - .04, litAt(i)); if(!on) return;
      var halo = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 22);
      halo.addColorStop(0, 'rgba(255,174,51,' + .6 * on + ')'); halo.addColorStop(1, 'rgba(255,174,51,0)');
      g.fillStyle = halo; g.fillRect(p[0] - 22, p[1] - 22, 44, 44);
      g.fillStyle = 'rgba(255,192,90,' + on + ')'; g.beginPath(); g.arc(p[0], p[1], 4, 0, 7); g.fill();
      // 수면에 끊겨 비치는 빛
      var water = part(litAt(i), litAt(i) + .28), depth = Math.min(h - base - 8, (base - p[1]) * .55);
      for(var s = 0; s < 11; s++){
        var len = (30 - s * 1.9) * (.7 + .3 * Math.sin(s * 5.1 + i));
        var sx = p[0] + Math.sin(s * 2.3 + i * 1.7) * 7, sy = base + 7 + depth * s / 10;
        g.fillStyle = 'rgba(255,190,90,' + water * (.85 - s * .065) + ')';
        g.fillRect(sx - len / 2, sy, len, 1.6);
      }
    });
    var glow = g.createLinearGradient(0, 0, w, 0);
    glow.addColorStop(0, 'rgba(255,174,51,0)'); glow.addColorStop(.5, 'rgba(255,200,110,' + .95 * dusk + ')'); glow.addColorStop(1, 'rgba(255,174,51,0)');
    g.fillStyle = glow; g.fillRect(0, base - 1, w, 2);
  }
  new ResizeObserver(draw).observe(cv);
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){ progress = 1; return; }
  var seen = new IntersectionObserver(function(list){
    if(!list[0].isIntersecting) return;
    seen.disconnect();
    var start = null;
    requestAnimationFrame(function step(now){
      if(start === null) start = now;
      progress = Math.min(1, (now - start) / 4500);
      draw();
      if(progress < 1) requestAnimationFrame(step);
    });
  }, { threshold: .45 });
  seen.observe(cv);
})();
