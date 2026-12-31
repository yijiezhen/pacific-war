// 舰船页上方的沉船地图：js/data/wrecks.js 的 WRK，一艘一个图钉。
// 底图借用 js/timemap.js 定义的 #tmLand（陆地轮廓），投影同 app.js 的 MP（东经 70°、北纬 58° 为原点，每度 6.4）。
(function(){
  if (typeof WRK === 'undefined') return;
  var host = document.getElementById('wreck'); if (!host) return;
  var EN = typeof LANG !== 'undefined' && LANG === 'en';
  var K = 6.4, X0 = 70, Y1 = 58, ASP = 1.6;
  function px(lon, lat){ if (lon < 0) lon += 360; return [(lon - X0) * K, (Y1 - lat) * K]; }
  var NATC = {j: 'jn', u: 'us', b: 'al', c: 'cn'}, NAT = {};
  S.forEach(function(r){ NAT[r[0]] = r[2]; });
  var REG = [
    ['all', '全图', 'All', [95, -18, 205, 45]],
    ['mid', '中途岛与夏威夷', 'Midway and Hawaii', [168, 17, 205, 36]],
    ['sol', '所罗门与新几内亚', 'Solomons and New Guinea', [140, -17, 168, 0]],
    ['phi', '菲律宾', 'Philippines', [115, 4, 132, 23]],
    ['jpn', '日本与东海', 'Japan and East China Sea', [118, 24, 146, 40]],
    ['sea', '南海与东南亚', 'South China Sea and Indies', [96, -9, 124, 20]],
    ['chn', '黄海与渤海', 'Yellow Sea', [115, 30, 129, 42]]
  ];
  var W = WRK.map(function(r, i){ var p = px(r[5], r[4]); return {i: i, id: r[0], n: EN ? r[2] : r[1], d: r[3], x: p[0], y: p[1], found: r[6], lost: EN ? r[8] : r[7], how: EN ? r[10] : r[9], post: r[11], c: NATC[NAT[r[0]]] || 'jn', y0: +r[3].slice(0, 4)}; });
  var reg = 'all', vb = null, selI = -1, svg, ov, info;
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function fmtDate(d){ var p = d.split('.'); if (!EN) return p[0] + ' 年' + (p[1] ? ' ' + p[1] + ' 月' : '') + (p[2] ? ' ' + p[2] + ' 日' : ''); return (p[2] ? p[2] + ' ' : '') + (p[1] ? MON_EN[+p[1] - 1] + ' ' : '') + p[0]; }
  function boxVb(b){ var p0 = px(b[0], b[3]), p1 = px(b[2], b[1]), v = {x: p0[0], y: p0[1], w: p1[0] - p0[0], h: p1[1] - p0[1]};
    if (v.w / v.h > ASP){ var h = v.w / ASP; v.y -= (h - v.h) / 2; v.h = h; } else { var w = v.h * ASP; v.x -= (w - v.w) / 2; v.w = w; } return v; }
  function setVb(v){ vb = v; svg.setAttribute('viewBox', [v.x, v.y, v.w, v.h].map(function(n){ return n.toFixed(1); }).join(' ')); draw(); }
  function draw(){
    var r = vb.w * 0.007, sw = vb.w * 0.0018, o = '';
    var order = W.slice().sort(function(a, b){ return (a.i === selI) - (b.i === selI); });
    order.forEach(function(w){
      var on = w.i === selI, rr = on ? r * 1.6 : r;
      o += '<circle class="wpin' + (w.post ? ' post' : '') + (on ? ' on' : '') + '" data-w="' + w.i + '" cx="' + w.x.toFixed(1) + '" cy="' + w.y.toFixed(1) + '" r="' + rr.toFixed(2) + '" style="' + (w.post ? 'stroke:var(--' + w.c + ')' : 'fill:var(--' + w.c + ')') + ';stroke-width:' + (on ? sw * 1.6 : sw).toFixed(2) + '" tabindex="0" role="button" aria-label="' + esc(w.n + ' ' + fmtDate(w.d)) + '"/>';
    });
    if (selI >= 0){ var s = W[selI], fs = vb.w * 0.022;
      o += '<text class="wlab" x="' + (s.x + r * 2.4).toFixed(1) + '" y="' + (s.y + fs * 0.35).toFixed(1) + '" font-size="' + fs.toFixed(1) + '" style="stroke-width:' + (fs * 0.25).toFixed(1) + 'px">' + esc(s.n) + '</text>'; }
    ov.innerHTML = o;
    svg.querySelector('.tm-coast').setAttribute('stroke-width', (vb.w * 0.0012).toFixed(2));
  }
  function row(w){
    return '<div class="wrow"><div class="wtop"><button type="button" class="wname" data-t="s" data-id="' + w.id + '"><span class="dot ' + w.c + '"></span>' + esc(w.n) + '</button><time>' + fmtDate(w.d) + '</time>' + (w.found ? '<span class="wfound">' + (EN ? 'wreck found' : '残骸已找到') + '</span>' : '') + '</div><p>' + esc(w.how) + '</p>' + (w.lost ? '<p class="wlost">' + (EN ? 'Lost: ' : '死亡：') + esc(w.lost) + '</p>' : '') + '</div>';
  }
  function select(i, zoom){
    selI = i; var s = W[i];
    // 同一处（图钉半径两倍以内）的沉船一起列出，比如吴港、比基尼
    var near = W.filter(function(w){ return Math.hypot(w.x - s.x, w.y - s.y) < Math.max(vb.w * 0.016, 1.2); });
    near.sort(function(a, b){ return (b.i === i) - (a.i === i) || a.d.localeCompare(b.d); });
    info.innerHTML = near.map(row).join('');
    if (zoom && vb.w > 200){ var w = 160, h = w / ASP; setVb({x: s.x - w / 2, y: s.y - h / 2, w: w, h: h}); } else draw();
    document.querySelectorAll('#wlist [data-w]').forEach(function(b){ b.setAttribute('aria-pressed', +b.dataset.w === i); });
  }
  function listHtml(){
    var by = {}; W.forEach(function(w){ (by[w.y0] = by[w.y0] || []).push(w); });
    return Object.keys(by).sort().map(function(y){ var a = by[y].slice().sort(function(p, q){ return p.d.localeCompare(q.d, 'en', {numeric: true}); });
      return '<div class="wyr"><h4>' + y + '</h4><div class="wbtns">' + a.map(function(w){ return '<button type="button" data-w="' + w.i + '" aria-pressed="false"><span class="dot ' + w.c + '"></span>' + esc(w.n) + '</button>'; }).join('') + '</div></div>'; }).join('');
  }
  var found = W.filter(function(w){ return w.found; }).length;
  host.innerHTML = '<div class="whead"><h2>' + (EN ? 'Where the ships went down' : '沉船地图') + '</h2><p>' +
    (EN ? W.length + ' ships in the atlas that sank, ' + found + ' of them with their wrecks found. Positions are approximate, to about 0.1°; where no wreck has been found they are only a rough location. Tap a pin or a name.'
        : '本站收录的舰船里沉没的 ' + W.length + ' 艘，其中 ' + found + ' 艘已找到残骸。位置是大致位置，只到约 0.1°，残骸没有找到的只是估计。点图钉或下面的舰名看详情。') + '</p></div>' +
    '<div class="chips" id="wreg">' + REG.map(function(g){ return '<button type="button" data-reg="' + g[0] + '" aria-pressed="' + (g[0] === reg) + '">' + (EN ? g[2] : g[1]) + '</button>'; }).join('') + '</div>' +
    '<div class="wmap"><svg id="wsvg" role="group" aria-label="' + (EN ? 'Map of sunken ships' : '沉船地图') + '"><rect class="tm-sea" x="-400" y="-400" width="1800" height="1400"/><use href="#tmLand" class="tm-land"/><use href="#tmLand" class="tm-coast"/><g id="wov"></g></svg></div>' +
    '<div class="wlegend"><span><span class="dot jn"></span>' + (EN ? 'Japan' : '日本') + '</span><span><span class="dot us"></span>' + (EN ? 'US' : '美国') + '</span><span><span class="dot al"></span>' + (EN ? 'Britain' : '英国') + '</span><span><span class="dot cn"></span>' + (EN ? 'China' : '中国') + '</span><span><span class="dot hollow"></span>' + (EN ? 'Sunk after the war (targets, scuttled)' : '战后沉没（靶舰、凿沉）') + '</span></div>' +
    '<div id="winfo" aria-live="polite"><p class="wtip">' + (EN ? 'Tap a pin to see the ship, the date and how many were lost.' : '点图钉看舰名、日期和死亡人数。') + '</p></div>' +
    '<details class="wall"><summary>' + (EN ? 'All sinkings by year' : '按年份列出全部沉船') + '</summary><div id="wlist">' + listHtml() + '</div></details>';
  svg = document.getElementById('wsvg'); ov = document.getElementById('wov'); info = document.getElementById('winfo');
  setVb(boxVb(REG[0][3]));
  host.addEventListener('click', function(ev){
    var g = ev.target.closest('[data-reg]');
    if (g){ reg = g.dataset.reg; host.querySelectorAll('[data-reg]').forEach(function(b){ b.setAttribute('aria-pressed', b === g); });
      setVb(boxVb(REG.filter(function(r){ return r[0] === reg; })[0][3])); return; }
    var p = ev.target.closest('[data-w]'); if (p){ select(+p.dataset.w, p.tagName === 'BUTTON'); return; }
  });
  host.addEventListener('keydown', function(ev){ if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('circle[data-w]')){ ev.preventDefault(); select(+ev.target.dataset.w, false); } });
})();
