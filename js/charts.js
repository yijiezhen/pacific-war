// 数字页：把 js/data/stats.js 里的 ST 画成 SVG 图表（柱状、折线、横向柱状），带悬停提示和表格视图。
(function(){
  var EN = typeof LANG !== 'undefined' && LANG === 'en', L = EN ? 1 : 0, done = false;
  function t(p){ return p[L]; }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function fmt(v, c){ return (c.dec ? v.toFixed(c.dec) : String(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function nice(max){ var p = Math.pow(10, Math.floor(Math.log10(max)) - 1), steps = [1, 2, 2.5, 5]; for (var e = 0; e < 4; e++) for (var i = 0; i < steps.length; i++){ var st = steps[i] * p * Math.pow(10, e), top = Math.ceil(max / st - 1e-9) * st; if (top / st <= 6) return {top: top, step: st}; } return {top: max, step: max}; }
  function ticks(max){ var n = nice(max), a = []; for (var v = 0; v <= n.top + 1e-9; v += n.step) a.push(+v.toFixed(6)); return {top: n.top, a: a}; }
  function short(v, c){ if (c.dec) return v.toFixed(c.dec).replace(/\.0$/, ''); if (v >= 1000) return (EN ? (v / 1000) + 'k' : (v >= 10000 ? (v / 10000) + '万' : v.toLocaleString('en'))); return String(v); }
  function topBar(x, y, w, h){ var r = Math.min(4, w / 2, h); if (h <= 0) return ''; return 'M' + x + ' ' + (y + h) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h) + 'Z'; }
  function endBar(x, y, w, h){ var r = Math.min(4, h / 2, w); if (w <= 0) return ''; return 'M' + x + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h - r) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - r) + ' ' + (y + h) + 'H' + x + 'Z'; }
  function f1(n){ return +n.toFixed(1); }

  function legend(c){ return c.s.length < 2 ? '' : '<div class="stleg">' + c.s.map(function(s){ return '<span><i class="st-' + s.k + '"></i>' + esc(t(s.n)) + '</span>'; }).join('') + '</div>'; }
  function table(c){
    return '<details class="sttab"><summary>' + (EN ? 'Show as a table' : '看表格') + '</summary><table><thead><tr><th></th>' + c.s.map(function(s){ return '<th>' + esc(t(s.n)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      c.x.map(function(x, i){ return '<tr><th>' + esc(t(x)) + '</th>' + c.s.map(function(s){ return '<td>' + fmt(s.v[i], c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table><p class="stunit">' + (EN ? 'Unit: ' : '单位：') + esc(t(c.u)) + '</p></details>';
  }
  function tipHtml(c, i){ return '<b>' + esc(t(c.x[i])) + '</b>' + c.s.map(function(s){ return '<span><i class="st-' + s.k + '"></i>' + esc(t(s.n)) + ' ' + fmt(s.v[i], c) + ' ' + esc(t(c.u)) + '</span>'; }).join(''); }

  // 竖向柱状 / 折线
  function vchart(c){
    var W = 640, H = 280, ml = 46, mr = c.f === 'line' && c.s.length > 1 ? 104 : 18, mt = 14, mb = 30, pw = W - ml - mr, ph = H - mt - mb, n = c.x.length;
    var max = 0; c.s.forEach(function(s){ s.v.forEach(function(v){ if (v > max) max = v; }); });
    var tk = ticks(max), Y = function(v){ return mt + ph - v / tk.top * ph; }, band = pw / n, X = function(i){ return ml + band * (i + 0.5); };
    var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t(c.t)) + '">';
    tk.a.forEach(function(v){ o += '<line class="st-grid" x1="' + ml + '" x2="' + (W - mr) + '" y1="' + f1(Y(v)) + '" y2="' + f1(Y(v)) + '"/><text class="st-ax" x="' + (ml - 8) + '" y="' + f1(Y(v) + 4) + '" text-anchor="end">' + short(v, c) + '</text>'; });
    c.x.forEach(function(x, i){ o += '<text class="st-ax" x="' + f1(X(i)) + '" y="' + (H - 9) + '" text-anchor="middle">' + esc(t(x)) + '</text>'; });
    if (c.f === 'bar'){
      var k = c.s.length, bw = Math.min(30, (band * 0.62 - 2 * (k - 1)) / k), gw = bw * k + 2 * (k - 1);
      c.s.forEach(function(s, j){ s.v.forEach(function(v, i){ var x = X(i) - gw / 2 + j * (bw + 2); o += '<path class="st-' + s.k + ' st-bar" d="' + topBar(f1(x), f1(Y(v)), f1(bw), f1(Y(0) - Y(v))) + '"/>'; }); });
    } else {
      c.s.forEach(function(s){ o += '<path class="st-line st-' + s.k + '" d="' + s.v.map(function(v, i){ return (i ? 'L' : 'M') + f1(X(i)) + ' ' + f1(Y(v)); }).join('') + '"/>';
        if (c.s.length > 1){ var lv = s.v[n - 1]; o += '<text class="st-lab" x="' + f1(X(n - 1) + 10) + '" y="' + f1(Y(lv) + 4) + '">' + esc(t(s.n)) + '</text>'; } });
      // 单一序列：标出头尾两个数，其余交给悬停提示
      if (c.s.length === 1){ var s0 = c.s[0]; [0, n - 1].forEach(function(i){ o += '<text class="st-lab" x="' + f1(X(i)) + '" y="' + f1(Y(s0.v[i]) - 10) + '" text-anchor="middle">' + fmt(s0.v[i], c) + '</text>'; }); }
      o += '<line class="st-cross" x1="0" x2="0" y1="' + mt + '" y2="' + (mt + ph) + '" style="display:none"/>';
      c.s.forEach(function(s){ o += '<circle class="st-dot st-' + s.k + '" r="4.5" style="display:none"/>'; });
    }
    o += '<line class="st-base" x1="' + ml + '" x2="' + (W - mr) + '" y1="' + f1(Y(0)) + '" y2="' + f1(Y(0)) + '"/>';
    c.x.forEach(function(x, i){ o += '<rect class="st-hit" data-i="' + i + '" x="' + f1(ml + band * i) + '" y="' + mt + '" width="' + f1(band) + '" height="' + ph + '"/>'; });
    return {svg: o + '</svg>', X: X, Y: Y};
  }
  // 横向柱状（每行一场战役）
  function hchart(c){
    var W = 640, ml = 92, mr = 18, mt = 8, row = 30, k = c.s.length, bh = 9, n = c.x.length, H = mt + row * n + 26, pw = W - ml - mr;
    var max = 0; c.s.forEach(function(s){ s.v.forEach(function(v){ if (v > max) max = v; }); });
    var tk = ticks(max), X = function(v){ return ml + v / tk.top * pw; };
    var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t(c.t)) + '">';
    tk.a.forEach(function(v){ o += '<line class="st-grid" x1="' + f1(X(v)) + '" x2="' + f1(X(v)) + '" y1="' + mt + '" y2="' + (mt + row * n) + '"/><text class="st-ax" x="' + f1(X(v)) + '" y="' + (H - 8) + '" text-anchor="middle">' + short(v, c) + '</text>'; });
    c.x.forEach(function(x, i){
      var y0 = mt + row * i + (row - (bh * k + 2 * (k - 1))) / 2;
      o += '<text class="st-ax st-cat" x="' + (ml - 10) + '" y="' + f1(mt + row * i + row / 2 + 4) + '" text-anchor="end">' + esc(t(x)) + '</text>';
      c.s.forEach(function(s, j){ o += '<path class="st-' + s.k + ' st-bar" d="' + endBar(ml, f1(y0 + j * (bh + 2)), f1(X(s.v[i]) - ml), bh) + '"/>'; });
    });
    o += '<line class="st-base" x1="' + ml + '" x2="' + ml + '" y1="' + mt + '" y2="' + (mt + row * n) + '"/>';
    c.x.forEach(function(x, i){ o += '<rect class="st-hit' + (c.e ? ' st-go' : '') + '" data-i="' + i + '" x="0" y="' + (mt + row * i) + '" width="' + W + '" height="' + row + '"/>'; });
    return {svg: o + '</svg>'};
  }

  function wire(box, c, g){
    var svg = box.querySelector('svg'), tip = box.querySelector('.sttip'), cross = svg.querySelector('.st-cross'), dots = svg.querySelectorAll('.st-dot');
    function show(i, ev){
      tip.innerHTML = tipHtml(c, i); tip.style.display = 'block';
      var r = box.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, tw = tip.offsetWidth;
      tip.style.left = Math.max(4, Math.min(r.width - tw - 4, x + 14)) + 'px'; tip.style.top = Math.max(4, y - tip.offsetHeight - 10) + 'px';
      if (cross){ var xx = g.X(i); cross.setAttribute('x1', xx); cross.setAttribute('x2', xx); cross.style.display = '';
        c.s.forEach(function(s, j){ dots[j].setAttribute('cx', xx); dots[j].setAttribute('cy', g.Y(s.v[i])); dots[j].style.display = ''; }); }
      svg.querySelectorAll('.st-hit').forEach(function(h){ h.classList.toggle('on', +h.dataset.i === i); });
    }
    function hide(){ tip.style.display = 'none'; if (cross){ cross.style.display = 'none'; dots.forEach(function(d){ d.style.display = 'none'; }); } svg.querySelectorAll('.st-hit.on').forEach(function(h){ h.classList.remove('on'); }); }
    svg.querySelectorAll('.st-hit').forEach(function(h){
      h.addEventListener('pointermove', function(ev){ show(+h.dataset.i, ev); });
      h.addEventListener('pointerdown', function(ev){ show(+h.dataset.i, ev); });
      if (c.e) h.addEventListener('click', function(){ if (typeof go === 'function') go('e', c.e[+h.dataset.i]); });
    });
    svg.addEventListener('pointerleave', hide);
  }

  window.renderStats = function(){
    if (done) return; done = true;
    var v = document.getElementById('v-stats'); if (!v || typeof ST === 'undefined') return;
    v.innerHTML = '<p class="stintro">' + (EN ? 'A few of the war’s numbers at a glance. Figures are rounded from standard histories and postwar surveys; definitions differ, and where sources disagree the note under each chart says so.' : '用几张图看战争中的几组数字。数字取自通行战史和战后统计，取整；各书统计口径不同，说法不一的地方都在图下说明。') + '</p>' +
      ST.map(function(c){ return '<figure class="stcard" id="st-' + c.id + '"><figcaption><h3>' + esc(t(c.t)) + '</h3><span class="stunit">' + esc(t(c.u)) + '</span></figcaption>' + legend(c) + '<div class="stchart"></div><p class="stnote">' + esc(t(c.d)) + '</p>' + table(c) + '</figure>'; }).join('');
    ST.forEach(function(c){
      var box = v.querySelector('#st-' + c.id + ' .stchart'), g = c.f === 'hbar' ? hchart(c) : vchart(c);
      box.innerHTML = g.svg + '<div class="sttip" role="status"></div>';
      wire(box, c, g);
    });
  };
})();
