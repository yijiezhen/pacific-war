// 时间轴地图：拖动时间条，看日本控制区和各场战事随月份变化。
// 数据在 js/data/front.js（控制区）、js/data/basemap.js（陆地轮廓）、js/data/map.js（事件坐标 LL、参考地名 REF）。
if (typeof MP === 'undefined') var MP = {x0: 70, x1: 210, y0: -21, y1: 58, k: 6.4};
var TM = (function(){
  var proj = function(lon, lat){ return [+((lon - MP.x0) * MP.k).toFixed(1), +((MP.y1 - lat) * MP.k).toFixed(1)]; };

  // ── 区块轮廓 ──
  function ringOf(spec){
    if (spec.length === 4 && typeof spec[0] === 'number') return [[spec[0],spec[1]],[spec[2],spec[1]],[spec[2],spec[3]],[spec[0],spec[3]]];
    var out = [];
    spec.forEach(function(it){
      if (typeof it === 'string'){ var rev = it.charAt(0) === '-', l = FL[rev ? it.slice(1) : it].slice(); if (rev) l.reverse(); out = out.concat(l); }
      else out.push(it);
    });
    return out;
  }
  var RING = {}, PTS = {};
  Object.keys(FB).forEach(function(id){ RING[id] = ringOf(FB[id][1]); PTS[id] = RING[id].map(function(c){ return proj(c[0], c[1]).join(','); }).join(' '); });
  function pip(r, x, y){ var c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++){ var a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function inBlock(id, x, y){ return pip(RING[id], x, y) && (!FB[id][2] || inBlock(FB[id][2], x, y)); }

  // ── 时间：月份编号 = 年 × 12 + (月 − 1) ──
  function mk(s){ var m = String(s).split('.'); return (+m[0]) * 12 + ((+m[1] || 1) - 1); }
  function mlabel(k){ return typeof LANG !== 'undefined' && LANG === 'en' ? MON_EN[k % 12] + ' ' + Math.floor(k / 12) : Math.floor(k / 12) + ' 年 ' + (k % 12 + 1) + ' 月'; }
  var PH = FP.map(function(p){ return {k: mk(p[0]), t: p[1], d: p[2], c: p[3]}; });
  (function(){ var st = {}; PH.forEach(function(p){
    p.c.split(/\s+/).forEach(function(tok){ if (!tok) return; if (tok.charAt(0) === '-') delete st[tok.slice(1)]; else { var a = tok.split(':'); st[a[0]] = a[1]; } });
    p.s = {}; for (var id in st) p.s[id] = st[id];
  }); })();
  function phaseAt(k){ var i = -1; for (var j = 0; j < PH.length; j++){ if (PH[j].k <= k) i = j; else break; } return i; }
  var HELD = {j: 1, o: 1, a: 1};

  // 事件的起止月份（由“时间”一栏推出）
  function evSpan(e){
    var parts = e[3].split('–'), a = parts[0].split('.').map(Number), y = a[0], m0 = a[1] || 0, s = y * 12 + (m0 ? m0 - 1 : 0), en;
    if (!parts[1]) en = m0 ? s : y * 12 + 11;
    else {
      var b = parts[1].split('.').map(Number);
      if (b[0] > 1800) en = b[0] * 12 + (b[1] ? b[1] - 1 : 11);
      else if (b.length === 2) en = y * 12 + b[0] - 1;
      else en = (a.length === 3) ? s : (m0 ? y * 12 + b[0] - 1 : s);
    }
    return [s, Math.max(s, en)];
  }
  var EVS = E.filter(function(e){ return LL[e[0]]; }).map(function(e){ var sp = evSpan(e); return {e: e, s: sp[0], en: sp[1]}; });
  var ALL = E.map(function(e){ var sp = evSpan(e); return {e: e, s: sp[0], en: sp[1]}; });

  var RANGES = [
    {id: 'early', n: '1894–1931', a: mk('1894.1'), b: mk('1931.8'), box: [104, 19, 160, 56]},
    {id: 'war', n: '1931–1945', a: mk('1931.9'), b: mk('1945.10'), box: [97, -14, 207, 54]}
  ];

  // 某月的控制区状态
  function stateAt(k, range){
    var i = phaseAt(k), cur = i >= 0 ? PH[i].s : {}, prev = i > 0 ? PH[i - 1].s : {}, i0 = phaseAt(range.a), rec = {}, nw = {}, lost = {};
    for (var j = Math.max(i0, 0); j < i; j++){ var s = PH[j].s; for (var id in s) if (HELD[s[id]] && !HELD[cur[id]]) rec[id] = 1; }
    var fresh = i >= 0 && PH[i].k > range.a;
    if (fresh){ for (var id2 in cur) if ((HELD[cur[id2]] && !HELD[prev[id2]]) || (cur[id2] === 'r' && prev[id2] !== 'r')) nw[id2] = 1;
      for (var id3 in prev) if (HELD[prev[id3]] && !HELD[cur[id3]]) lost[id3] = 1; }
    return {i: i, cur: cur, rec: rec, nw: nw, lost: lost};
  }

  function blockSvg(id, cls){
    var p = '<polygon class="' + cls + '" points="' + PTS[id] + '"/>', w = FB[id][2];
    while (w){ p = '<g clip-path="url(#tmc-' + w + ')">' + p + '</g>'; w = FB[w][2]; }
    return p;
  }
  // 控制区图层（放在陆地裁剪组里）
  function ctlSvg(st){
    var o = '', cur = st.cur, ids = Object.keys(FB);
    ids.forEach(function(id){ if (st.rec[id] && !st.lost[id]) o += blockSvg(id, 'tm-r'); });
    ids.forEach(function(id){ if (st.lost[id]) o += blockSvg(id, 'tm-l'); });
    ['a', 'o', 'j', 'r', 'n'].forEach(function(c){ ids.forEach(function(id){ if (cur[id] === c) o += blockSvg(id, c === 'n' ? 'tm-n' : c === 'r' ? (st.nw[id] ? 'tm-l' : 'tm-r') : 'tm-' + c); }); });
    ids.forEach(function(id){ if (st.nw[id] && HELD[cur[id]]) o += blockSvg(id, 'tm-new'); });
    return o;
  }
  function islState(st, x, y){
    var best = '', bid = '', order = {r: 5, n: 4, j: 3, o: 2, a: 1};
    for (var id in st.cur){ var c = st.cur[id]; if (inBlock(id, x, y) && (!best || order[c] > order[best])){ best = c; bid = id; } }
    if (best === 'r') return st.nw[bid] ? 'l' : 'r';
    if (best && best !== 'n') return best;
    for (var id2 in st.lost) if (inBlock(id2, x, y)) return 'l';
    for (var id3 in st.rec) if (inBlock(id3, x, y)) return 'r';
    return '';
  }
  function defsSvg(){
    var used = {}, o = '';
    Object.keys(FB).forEach(function(id){ var w = FB[id][2]; while (w){ used[w] = 1; w = FB[w][2]; } });
    o += '<path id="tmLand" d="' + LANDPATH + '"/><clipPath id="tmcLand"><use href="#tmLand"/></clipPath>';
    Object.keys(used).forEach(function(id){ o += '<clipPath id="tmc-' + id + '"><polygon points="' + PTS[id] + '"/></clipPath>'; });
    o += '<pattern id="tmHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="5" class="tm-hatch"/></pattern>';
    return o;
  }

  return {proj: proj, PH: PH, EVS: EVS, ALL: ALL, RANGES: RANGES, mk: mk, mlabel: mlabel, evSpan: evSpan, phaseAt: phaseAt, stateAt: stateAt, ctlSvg: ctlSvg, islState: islState, defsSvg: defsSvg, inBlock: inBlock};
})();

if (typeof document !== 'undefined') (function(){
  var $ = function(s){ return document.querySelector(s); };
  // 共用的定义（陆地轮廓、裁剪路径、斜线纹），档案卡里的位置小图也引用这里
  var holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  holder.setAttribute('aria-hidden', 'true'); holder.setAttribute('width', '0'); holder.setAttribute('height', '0');
  holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  holder.innerHTML = '<defs>' + TM.defsSvg() + '</defs>';
  document.body.appendChild(holder);

  var range = TM.RANGES[1], month = TM.mk('1941.12'), vb = null, timer = null, svg = null, built = false;
  var FULL = {x: -64, y: -40, w: 1010, h: 640};

  function boxVb(b){ var p0 = TM.proj(b[0], b[3]), p1 = TM.proj(b[2], b[1]); return {x: p0[0], y: p0[1], w: p1[0] - p0[0], h: p1[1] - p0[1]}; }
  function aspect(){ var r = svg.getBoundingClientRect(); return r.width && r.height ? r.width / r.height : 1.6; }
  function fit(b){ var v = boxVb(b), a = aspect(); if (v.w / v.h > a){ var h = v.w / a; v.y -= (h - v.h) / 2; v.h = h; } else { var w = v.h * a; v.x -= (w - v.w) / 2; v.w = w; } return v; }
  function clampVb(){ var a = aspect(); vb.w = Math.max(70, Math.min(FULL.w, vb.w)); vb.h = vb.w / a;
    vb.x = Math.max(FULL.x - vb.w * 0.3, Math.min(FULL.x + FULL.w - vb.w * 0.7, vb.x)); vb.y = Math.max(FULL.y - vb.h * 0.3, Math.min(FULL.y + FULL.h - vb.h * 0.7, vb.y)); }
  function applyVb(){ clampVb(); svg.setAttribute('viewBox', [vb.x, vb.y, vb.w, vb.h].map(function(v){ return v.toFixed(1); }).join(' ')); var u = unit(); $('#tmcoast').setAttribute('stroke-width', (0.7 * u).toFixed(2)); $('#tmctl').setAttribute('stroke-width', (0.8 * u).toFixed(2)); drawOverlay(); }
  function unit(){ var r = svg.getBoundingClientRect(); return r.width ? vb.w / r.width : 1; }

  function build(){
    built = true;
    var v = $('#v-map');
    v.innerHTML = '<div class="tm">' +
      tr('<div class="tmstage"><svg id="map" role="group" aria-label="时间轴地图：日本控制区与战事"></svg>') +
      tr('<div class="tmzoom"><button type="button" data-z="in" aria-label="放大">+</button><button type="button" data-z="out" aria-label="缩小">−</button><button type="button" data-z="fit" aria-label="复位">⟲</button></div></div>') +
      tr('<div class="tmbar"><button type="button" class="tmplay" aria-label="播放">▶</button><div class="tmdate"><b id="tmmon"></b><span id="tmph"></span></div></div>') +
      tr('<div class="tmtrack"><div class="tmticks" id="tmticks"></div><input type="range" id="tmr" min="0" max="1" step="1" aria-label="拖动选择年月"></div>') +
      '<div class="chips tmranges" id="tmrng"></div>' +
      tr('<div class="tmlegend"><span><i class="sw tm-j"></i>日本本土、殖民地与托管地</span><span><i class="sw tm-o"></i>日军占领区与傀儡政权</span><span><i class="sw tm-a"></i>盟国、保护国或日军进驻</span><span><i class="sw tm-r"></i>日军已撤出或被夺回</span><span><i class="sw tm-new"></i>本阶段新占</span><span><i class="tmdia on"></i>这个月的战事</span><span><i class="tmdia"></i>此前的战事</span></div>') +
      '<div id="tminfo"></div></div>';
    svg = $('#map');
    svg.innerHTML = '<rect class="tm-sea" x="-200" y="-200" width="1400" height="1000"/><use href="#tmLand" class="tm-land"/><g clip-path="url(#tmcLand)" id="tmctl"></g><use href="#tmLand" class="tm-coast" id="tmcoast"/><g id="tmov"></g>';
    bindPan();
    v.addEventListener('click', function(ev){
      var z = ev.target.closest('[data-z]'); if (z){ zoomBtn(z.dataset.z); return; }
      var rb = ev.target.closest('#tmrng button'); if (rb){ setRange(rb.dataset.r); return; }
      if (ev.target.closest('.tmplay')){ toggle(); return; }
      var jm = ev.target.closest('[data-month]'); if (jm){ stop(); setMonth(+jm.dataset.month); return; }
    });
    $('#tmr').addEventListener('input', function(){ stop(); setMonth(range.a + (+this.value), true); });
    window.addEventListener('resize', function(){ if (vb && svg.getBoundingClientRect().width) applyVb(); });
  }

  function setRange(id, keepMonth){
    range = TM.RANGES.filter(function(r){ return r.id === id; })[0] || TM.RANGES[1];
    if (!keepMonth) month = range.id === 'war' ? TM.mk('1941.12') : TM.mk('1904.9');
    month = Math.max(range.a, Math.min(range.b, month));
    $('#tmrng').innerHTML = TM.RANGES.map(function(r){ return '<button type="button" data-r="' + r.id + '" aria-pressed="' + (r === range) + '">' + r.n + '</button>'; }).join('');
    var inp = $('#tmr'); inp.max = range.b - range.a;
    var span = range.b - range.a;
    $('#tmticks').innerHTML = TM.PH.filter(function(p){ return p.k >= range.a && p.k <= range.b; }).map(function(p){ return '<i style="left:' + ((p.k - range.a) / span * 100).toFixed(2) + '%"></i>'; }).join('') +
      yearTicks(span);
    vb = fit(range.box);
    setMonth(month);
    applyVb();
  }
  function yearTicks(span){
    var o = '', y0 = Math.ceil(range.a / 12), y1 = Math.floor(range.b / 12), step = (y1 - y0) > 20 ? 5 : 2;
    for (var y = y0; y <= y1; y++){ if (y % step) continue; o += '<em style="left:' + ((y * 12 - range.a) / span * 100).toFixed(2) + '%">' + y + '</em>'; }
    return o;
  }

  function setMonth(k, fromInput){
    month = Math.max(range.a, Math.min(range.b, k));
    if (!fromInput) $('#tmr').value = month - range.a;
    var st = TM.stateAt(month, range), ph = TM.PH[st.i];
    $('#tmmon').textContent = TM.mlabel(month);
    $('#tmph').textContent = ph ? ph.t : '';
    $('#tmctl').innerHTML = TM.ctlSvg(st);
    curSt = st; drawOverlay(); info(st);
  }
  var curSt = null;

  function drawOverlay(){
    if (!curSt || !svg) return;
    var u = unit(), o = '', boxes = [], st = curSt;
    var fs = 11 * u, small = 9 * u;
    // 小岛
    ISL.forEach(function(s){ var c = TM.proj(s[1], s[2]), k = TM.islState(st, s[1], s[2]);
      o += '<circle class="tm-isl ' + (k ? 'tm-' + k : '') + '" cx="' + c[0] + '" cy="' + c[1] + '" r="' + (2.6 * u).toFixed(2) + '" stroke-width="' + (0.8 * u).toFixed(2) + '"/>';
      if (vb.w < 380) o += '<text class="tm-il" x="' + (c[0] + 4 * u).toFixed(1) + '" y="' + (c[1] + 3 * u).toFixed(1) + '" font-size="' + small.toFixed(2) + '">' + s[0] + '</text>'; });
    // 事件
    var on = [], past = [];
    TM.EVS.forEach(function(x){ if (x.s > month || x.en < range.a) return; if (x.en >= month) on.push(x); else past.push(x); });
    past.forEach(function(x){ var c = TM.proj(LL[x.e[0]][0], LL[x.e[0]][1]), r = 2.4 * u;
      o += '<g class="tm-ev tm-past" data-t="e" data-id="' + x.e[0] + '" aria-label="' + x.e[2] + '"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (8 * u).toFixed(1) + '" fill="transparent"/><rect class="evr" x="' + (c[0] - r).toFixed(1) + '" y="' + (c[1] - r).toFixed(1) + '" width="' + (2 * r).toFixed(1) + '" height="' + (2 * r).toFixed(1) + '" transform="rotate(45 ' + c[0] + ' ' + c[1] + ')"/></g>'; });
    var pts = on.map(function(x){ return TM.proj(LL[x.e[0]][0], LL[x.e[0]][1]); });
    pts.forEach(function(c){ boxes.push([c[0] - 8 * u, c[1] - 8 * u, c[0] + 8 * u, c[1] + 8 * u]); });
    function hit(b){ for (var i = 0; i < boxes.length; i++){ var q = boxes[i]; if (b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]) return true; } return false; }
    on.forEach(function(x, i){ var c = pts[i], r = 5.5 * u, w = x.e[1].length * fs + 2 * u, lab = '';
      var cand = [[10, 4, 'start'], [-10, 4, 'end'], [0, -11, 'middle'], [0, 19, 'middle'], [10, -9, 'start'], [10, 17, 'start'], [-10, -9, 'end'], [-10, 17, 'end']];
      for (var j = 0; j < cand.length; j++){ var cx = c[0] + cand[j][0] * u, cy = c[1] + cand[j][1] * u, an = cand[j][2], x0 = an === 'start' ? cx : an === 'end' ? cx - w : cx - w / 2, bx = [x0, cy - fs, x0 + w, cy + 2 * u];
        if (!hit(bx)){ boxes.push(bx); lab = '<text class="ml" x="' + cx.toFixed(1) + '" y="' + cy.toFixed(1) + '" text-anchor="' + an + '" font-size="' + fs.toFixed(2) + '" stroke-width="' + (3 * u).toFixed(2) + '">' + x.e[1] + '</text>'; break; } }
      o += '<g class="tm-ev tm-on" data-t="e" data-id="' + x.e[0] + '" tabindex="0" role="button" aria-label="' + x.e[2] + '"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (14 * u).toFixed(1) + '" fill="transparent"/><circle class="tm-pulse" cx="' + c[0] + '" cy="' + c[1] + '" r="' + (11 * u).toFixed(1) + '" stroke-width="' + (2 * u).toFixed(2) + '"/><rect class="evr" x="' + (c[0] - r).toFixed(1) + '" y="' + (c[1] - r).toFixed(1) + '" width="' + (2 * r).toFixed(1) + '" height="' + (2 * r).toFixed(1) + '" stroke-width="' + (1.5 * u).toFixed(2) + '" transform="rotate(45 ' + c[0] + ' ' + c[1] + ')"/>' + lab + '</g>'; });
    // 参考地名
    REF.forEach(function(rf){ var c = TM.proj(rf[1], rf[2]), w = rf[0].length * small, b = [c[0], c[1] - small, c[0] + w + 4 * u, c[1]];
      if (hit(b)) return; boxes.push(b);
      o += '<circle class="rd" cx="' + c[0] + '" cy="' + c[1] + '" r="' + (1.6 * u).toFixed(2) + '"/><text class="gl" x="' + (c[0] + 3.5 * u).toFixed(1) + '" y="' + (c[1] - 2.5 * u).toFixed(1) + '" font-size="' + small.toFixed(2) + '">' + rf[0] + '</text>'; });
    $('#tmov').innerHTML = o;
  }

  function info(st){
    var ph = TM.PH[st.i], h = '';
    if (ph) h += '<div class="tmph"><time>' + TM.mlabel(ph.k) + tr(' 起</time><h3>') + ph.t + '</h3><p>' + ph.d + '</p></div>';
    var now = TM.ALL.filter(function(x){ return x.s <= month && x.en >= month && x.en - x.s < 60; });
    h += tr('<section><h3>这个月 ') + now.length + '</h3>';
    if (now.length) h += '<div class="tl">' + now.map(function(x){ return '<button data-t="e" data-id="' + x.e[0] + '"><time>' + x.e[3] + (LL[x.e[0]] ? '' : tr(' · 不在图上')) + '</time><b>' + x.e[2] + '</b></button>'; }).join('') + '</div>';
    else h += tr('<p class="mnote">这个月没有收录的事件。</p>');
    var nx = TM.ALL.filter(function(x){ return x.s > month && x.s <= range.b; }).sort(function(a, b){ return a.s - b.s; })[0];
    var pv = TM.ALL.filter(function(x){ return x.s < month && x.s >= range.a && x.en < month; }).sort(function(a, b){ return b.s - a.s; })[0];
    h += '<div class="tmnav">' + (pv ? '<button type="button" data-month="' + pv.s + '">← ' + pv.e[1] + '<small>' + TM.mlabel(pv.s) + '</small></button>' : '<span></span>') + (nx ? '<button type="button" data-month="' + nx.s + '">' + nx.e[1] + ' →<small>' + TM.mlabel(nx.s) + '</small></button>' : '') + '</div></section>';
    $('#tminfo').innerHTML = h;
  }

  // ── 播放 ──
  function toggle(){ if (timer) stop(); else play(); }
  function stop(){ if (timer){ clearTimeout(timer); timer = null; } var b = $('.tmplay'); if (b){ b.textContent = '▶'; b.setAttribute('aria-label', tr('播放')); } }
  function play(){
    if (month >= range.b) setMonth(range.a);
    var b = $('.tmplay'); b.textContent = '❚❚'; b.setAttribute('aria-label', tr('暂停'));
    (function step(){
      if (month >= range.b){ stop(); return; }
      setMonth(month + 1);
      var busy = TM.PH.some(function(p){ return p.k === month; }) || TM.EVS.some(function(x){ return x.s === month; });
      timer = setTimeout(step, busy ? 1100 : (range.id === 'early' ? 90 : 260));
    })();
  }

  // ── 平移与缩放 ──
  function zoomAt(f, cx, cy){ var nw = Math.max(70, Math.min(FULL.w, vb.w * f)), k = nw / vb.w; vb.x = cx - (cx - vb.x) * k; vb.y = cy - (cy - vb.y) * k; vb.w = nw; applyVb(); }
  function zoomBtn(z){ if (z === 'fit'){ vb = fit(range.box); applyVb(); return; } zoomAt(z === 'in' ? 0.6 : 1 / 0.6, vb.x + vb.w / 2, vb.y + vb.h / 2); }
  function toSvg(cx, cy){ var r = svg.getBoundingClientRect(); return [vb.x + (cx - r.left) / r.width * vb.w, vb.y + (cy - r.top) / r.height * vb.h]; }
  function bindPan(){
    var ptrs = {}, start = null, moved = false, raf = 0;
    function pts(){ return Object.keys(ptrs).map(function(k){ return ptrs[k]; }); }
    function begin(){ var p = pts(); start = {vb: {x: vb.x, y: vb.y, w: vb.w, h: vb.h}, p: p.map(function(q){ return [q[0], q[1]]; })}; }
    svg.addEventListener('pointerdown', function(ev){ ptrs[ev.pointerId] = [ev.clientX, ev.clientY]; if (pts().length === 1) moved = false; begin(); });
    svg.addEventListener('pointermove', function(ev){
      if (!ptrs[ev.pointerId]) return; ptrs[ev.pointerId] = [ev.clientX, ev.clientY];
      var p = pts(), r = svg.getBoundingClientRect(), s = start.vb.w / r.width;
      if (p.length === 1){ var dx = p[0][0] - start.p[0][0], dy = p[0][1] - start.p[0][1];
        if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        if (!moved){ moved = true; try { svg.setPointerCapture(ev.pointerId); } catch(e){} }
        vb.x = start.vb.x - dx * s; vb.y = start.vb.y - dy * s; }
      else if (p.length >= 2 && start.p.length >= 2){ moved = true;
        var d0 = Math.hypot(start.p[0][0] - start.p[1][0], start.p[0][1] - start.p[1][1]) || 1, d1 = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1;
        var m0 = [(start.p[0][0] + start.p[1][0]) / 2, (start.p[0][1] + start.p[1][1]) / 2], m1 = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
        var nw = Math.max(70, Math.min(FULL.w, start.vb.w * d0 / d1)), ax = start.vb.x + (m0[0] - r.left) * s, ay = start.vb.y + (m0[1] - r.top) * s, s2 = nw / r.width;
        vb.w = nw; vb.x = ax - (m1[0] - r.left) * s2; vb.y = ay - (m1[1] - r.top) * s2; }
      if (!raf) raf = requestAnimationFrame(function(){ raf = 0; applyVb(); });
    });
    function end(ev){ delete ptrs[ev.pointerId]; if (pts().length) begin(); }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    svg.addEventListener('click', function(ev){ if (moved){ ev.stopPropagation(); ev.preventDefault(); moved = false; } }, true);
    svg.addEventListener('wheel', function(ev){ ev.preventDefault(); var c = toSvg(ev.clientX, ev.clientY); zoomAt(ev.deltaY > 0 ? 1.15 : 1 / 1.15, c[0], c[1]); }, {passive: false});
  }

  window.renderMap = function(){
    if (!built){ build(); setRange('war'); }
    else if (vb) applyVb();
  };
})();
