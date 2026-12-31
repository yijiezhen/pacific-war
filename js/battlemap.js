// 战斗示意图：在事件页“经过”上方画一张小地图，随展开的阶段显示兵力位置和行动路线。
// 数据在 js/data/battle_maps.js（BM），底图复用 js/data/basemap.js 的陆地轮廓（时间轴地图在页面上定义的 #tmLand），
// 小范围的视野改用 js/data/basemap_hi.js 里的精细海岸线。
var BMAP = (function(){
  var X0 = 70, Y1 = 58, K = 6.4;
  function P(lon, lat){ if (lon < 0) lon += 360; return [(lon - X0) * K, (Y1 - lat) * K]; }
  function f(n){ return +n.toFixed(2); }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // 阶段编号：BM[id].s 的键是 BA[id] 里阶段的序号（从 0 起）
  function keys(m){ return Object.keys(m.s).map(Number).sort(function(a, b){ return a - b; }); }
  function stepFor(m, k){ var ks = keys(m), r = -1; ks.forEach(function(x){ if (x <= k) r = x; }); return r; }

  // 视野：某一步里写 ["b", 西经, 南纬, 东经, 北纬] 可以换视野，此后各步沿用
  function boxAt(m, st){ var r = -1; keys(m).forEach(function(x){ if (x <= st) m.s[x].forEach(function(e){ if (e[0] === 'b') r = x; }); }); return r; }
  function boxFor(m, st){ var i = boxAt(m, st), b = m.b; if (i >= 0) m.s[i].forEach(function(e){ if (e[0] === 'b' && e.length > 1) b = e.slice(1); }); return b; }
  // 平滑曲线（Catmull-Rom 转三次贝塞尔）
  function curve(pts){
    if (pts.length < 3) return 'M' + pts.map(function(p){ return f(p[0]) + ' ' + f(p[1]); }).join('L');
    var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++){
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d;
  }
  // 标签：文字前加 < 放左边，^ 放上面，_ 放下面，默认放右边；超出图框时自动换到另一边
  var VB = [0, 0, 0, 0];
  function tw(t, u){ var n = 0; for (var i = 0; i < t.length; i++) n += t.charCodeAt(i) > 255 ? 1 : 0.58; return n * u * 0.95; }
  function label(x, y, t, u, cls){
    if (!t) return '';
    var c = t.charAt(0), dx = u * 0.9, dy = u * 0.35, an = 'start';
    if (c === '<'){ t = t.slice(1); dx = -u * 0.9; an = 'end'; }
    else if (c === '^'){ t = t.slice(1); dx = 0; dy = -u * 0.75; an = 'middle'; }
    else if (c === '_'){ t = t.slice(1); dx = 0; dy = u * 1.35; an = 'middle'; }
    var w = tw(t, u * (cls === 'bm-pt' ? 0.8 : 1)), m = u * 0.3;
    if (an === 'start' && x + dx + w > VB[2] - m){ if (x - u * 0.9 - w >= VB[0] + m){ dx = -u * 0.9; an = 'end'; } else { dx = 0; an = 'end'; x = VB[2] - m; } }
    else if (an === 'end' && x + dx - w < VB[0] + m){ if (x + u * 0.9 + w <= VB[2] - m){ dx = u * 0.9; an = 'start'; } else { dx = 0; an = 'start'; x = VB[0] + m; } }
    else if (an === 'middle'){ if (x - w / 2 < VB[0] + m) x = VB[0] + m + w / 2; if (x + w / 2 > VB[2] - m) x = VB[2] - m - w / 2; }
    var yy = Math.min(Math.max(y + dy, VB[1] + u * 1.1), VB[3] - u * 0.4);
    return '<text class="' + cls + '" x="' + f(x + dx) + '" y="' + f(yy) + '" text-anchor="' + an + '">' + esc(t) + '</text>';
  }
  function el(e, u, cur){
    var o = '', c = 'bm-' + e[1] + (cur ? '' : ' bm-old'), lw = f(u * 0.16), da = ' stroke-dasharray="' + f(u * 0.55) + ' ' + f(u * 0.4) + '"';
    var lab = cur ? label : function(){ return ''; };   // 此前阶段的图元只画形状，不写字
    if (e[0] === 'b') return '';
    if (e[0] === 'l' || e[0] === 'a'){
      var pts = e[2].map(function(q){ return P(q[0], q[1]); }), n = pts.length;
      o += '<g class="' + c + '"><path class="bm-ln" stroke-width="' + (e[0] === 'l' ? f(u * 0.09) : lw) + '"' + (e[4] === '-' ? da : '') + ' d="' + curve(pts) + '"/>';
      if (e[0] === 'a'){
        var a = pts[n - 2], b = pts[n - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = u * 0.95;
        o += '<path class="bm-hd" d="M' + f(b[0] + Math.cos(ang) * h * 0.35) + ' ' + f(b[1] + Math.sin(ang) * h * 0.35) +
          'L' + f(b[0] - Math.cos(ang - 0.45) * h) + ' ' + f(b[1] - Math.sin(ang - 0.45) * h) +
          'L' + f(b[0] - Math.cos(ang + 0.45) * h) + ' ' + f(b[1] - Math.sin(ang + 0.45) * h) + 'Z"/>';
      }
      if (e[3]){ var m = pts[Math.floor((n - 1) / 2)], m2 = pts[Math.ceil((n - 1) / 2)]; o += lab((m[0] + m2[0]) / 2, (m[1] + m2[1]) / 2, e[3], u, 'bm-t'); }
      return o + '</g>';
    }
    if (e[0] === 'u' || e[0] === 'x'){
      var p = P(e[2], e[3]);
      o += '<g class="' + c + '">';
      if (e[0] === 'u') o += '<circle class="bm-u" stroke-width="' + f(u * 0.08) + '" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(u * 0.42) + '"/>';
      else { var r = u * 0.45; o += '<path class="bm-x" stroke-width="' + f(u * 0.2) + '" d="M' + f(p[0] - r) + ' ' + f(p[1] - r) + 'L' + f(p[0] + r) + ' ' + f(p[1] + r) + 'M' + f(p[0] - r) + ' ' + f(p[1] + r) + 'L' + f(p[0] + r) + ' ' + f(p[1] - r) + '"/>'; }
      return o + lab(p[0], p[1], e[4], u, 'bm-t') + '</g>';
    }
    if (e[0] === 'z'){
      var zs = e[2].map(function(q){ return P(q[0], q[1]); });
      o += '<g class="' + c + '"><polygon class="bm-z" stroke-width="' + f(u * 0.07) + '"' + da + ' points="' + zs.map(function(p){ return f(p[0]) + ',' + f(p[1]); }).join(' ') + '"/>';
      if (e[3]){ var cx = 0, cy = 0; zs.forEach(function(p){ cx += p[0]; cy += p[1]; }); cx /= zs.length; cy /= zs.length; o += cur ? '<text class="bm-t" x="' + f(cx) + '" y="' + f(cy + u * 0.35) + '" text-anchor="middle">' + esc(e[3]) + '</text>' : ''; }
      return o + '</g>';
    }
    return '';
  }
  // 精细海岸线：视野与 LANDHI 里某一块完全相同时用它（见 js/data/basemap_hi.js）
  function hiLand(b){
    if (typeof LANDHI === 'undefined') return null;
    for (var i = 0; i < LANDHI.length; i++){ var h = LANDHI[i]; if (h[0] === b[0] && h[1] === b[1] && h[2] === b[2] && h[3] === b[3]) return h[4]; }
    return null;
  }
  // 返回整张图的 SVG 字符串；k 是阶段序号
  function svg(id, k){
    var m = BM[id], st = stepFor(m, k), b = boxFor(m, st), p0 = P(b[0], b[3]), p1 = P(b[2], b[1]);
    var w = p1[0] - p0[0], h = p1[1] - p0[1], u = w / 26;
    VB = [p0[0], p0[1], p1[0], p1[1]];
    var o = '<svg class="bmsvg" viewBox="' + f(p0[0]) + ' ' + f(p0[1]) + ' ' + f(w) + ' ' + f(h) + '" style="font-size:' + f(u * 0.95) + tr('px" role="img" aria-label="战斗示意图">');
    o += '<rect class="bm-sea" x="' + f(p0[0]) + '" y="' + f(p0[1]) + '" width="' + f(w) + '" height="' + f(h) + '"/>';
    var hi = hiLand(b), ls = ' stroke-width="' + f(u * 0.06) + '"';
    o += hi === null ? '<use href="#tmLand" class="bm-land"' + ls + '/>' : (hi ? '<path class="bm-land"' + ls + ' d="' + hi + '"/>' : '');
    var seen = [];
    (m.p || []).forEach(function(q){
      var p = P(q[1], q[2]);
      // 不在视野里或离已画的地名太近就不画，免得挤成一团
      if (p[0] < VB[0] || p[0] > VB[2] || p[1] < VB[1] || p[1] > VB[3]) return;
      if (seen.some(function(z){ return Math.abs(z[0] - p[0]) < u * 3 && Math.abs(z[1] - p[1]) < u * 1.1; })) return;
      seen.push(p);
      if (q[3] === '.') o += '<circle class="bm-isl" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(u * 0.3) + '" stroke-width="' + f(u * 0.08) + '"/>';
      else if (q[3] !== '-') o += '<circle class="bm-pl" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(u * 0.14) + '"/>';
      o += label(p[0], p[1], q[0], u * (q[3] === '.' ? 1 : 0.7), 'bm-pt');
    });
    keys(m).forEach(function(x){ if (x < st && boxAt(m, x) === boxAt(m, st)) m.s[x].forEach(function(e){ o += el(e, u, false); }); });
    if (st >= 0) m.s[st].forEach(function(e){ o += el(e, u, true); });
    return o + '</svg>';
  }

  // ── 页面接入 ──
  var cur = {};
  function draw(box){
    var id = box.dataset.bm, k = +box.dataset.k, m = BM[id], ph = BA[id], ks = keys(m), st = stepFor(m, k), i = ks.indexOf(st);
    box.querySelector('.bmmap').innerHTML = svg(id, k);
    var t = st >= 0 ? ph[st] : null;
    box.querySelector('.bmcap').innerHTML = t ? (t[0] ? '<time>' + t[0] + '</time>' : '') + '<b>' + t[1] + '</b>' + (st !== k ? tr('<i>（图示为此前阶段）</i>') : '') : tr('<b>按 ▶ 或展开下面的阶段，看兵力怎样移动</b>');
    box.querySelector('.bmprev').disabled = i <= 0;
    box.querySelector('.bmnext').disabled = i >= ks.length - 1;
  }
  function mount(root){
    var box = root.querySelector('.bm[data-bm]');
    if (!box) return;
    box.innerHTML = tr('<div class="bmmap"></div><div class="bmbar"><button type="button" class="bmprev" aria-label="上一阶段">◀</button><div class="bmcap"></div><button type="button" class="bmnext" aria-label="下一阶段">▶</button></div><button type="button" class="bmhide">收起地图</button>');
    box.dataset.k = keys(BM[box.dataset.bm])[0] === 0 ? 0 : -1;
    var open = box.parentNode.querySelector('details.ph[open]');
    if (open){ var all = [].slice.call(box.parentNode.querySelectorAll('details.ph')); var oi = all.indexOf(open); if (oi >= 0) box.dataset.k = oi; }
    draw(box);
  }
  function go(box, dir){
    var m = BM[box.dataset.bm], ks = keys(m), st = stepFor(m, +box.dataset.k), i = ks.indexOf(st) + dir;
    if (i < 0 || i >= ks.length) return;
    var k = ks[i], ds = box.parentNode.querySelectorAll('details.ph');
    box.dataset.k = k; box.dataset.lock = '1';
    if (ds[k]){ ds[k].open = true; }
    box.dataset.lock = '';
    draw(box);
    if (ds[k] && ds[k].scrollIntoView){ try { ds[k].scrollIntoView({block: 'start', behavior: 'smooth'}); } catch (e) { ds[k].scrollIntoView(); } }
  }
  if (typeof document !== 'undefined'){
    document.addEventListener('toggle', function(ev){
      var d = ev.target; if (!d.matches || !d.matches('details.ph') || !d.open) return;
      var sec = d.closest('.ba'), box = sec && sec.querySelector('.bm[data-bm]'); if (!box || box.dataset.lock) return;
      var all = [].slice.call(sec.querySelectorAll('details.ph')); box.dataset.k = all.indexOf(d); draw(box);
    }, true);
    document.addEventListener('click', function(ev){
      var b = ev.target.closest && ev.target.closest('.bmprev,.bmnext,.bmhide'); if (!b) return;
      var box = b.closest('.bm');
      if (b.classList.contains('bmhide')){ var hid = box.classList.toggle('bmoff'); b.textContent = hid ? tr('显示地图') : tr('收起地图'); return; }
      go(box, b.classList.contains('bmnext') ? 1 : -1);
    });
  }
  return {svg: svg, mount: mount, keys: keys};
})();
if (typeof module !== 'undefined') module.exports = BMAP;
