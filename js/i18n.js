// 语言切换：中文为默认，/en 开头的地址、?lang=en 或页头的 EN 按钮切换到英文（选择记在 localStorage 的 sitelang）。
// 英文版的数据译文在 js/data/en/tr.js（TR_EN：{数据路径: 译文}；实际载入的是拆分后的 tr_core.js / tr_rest.js），只在英文模式下加载，载入后由 applyEN() 覆盖到各数据变量上；
// 没有译文的条目仍显示中文。界面文字用 tr('中文') 取英文，对照表在下面的 UI_EN。
// 语言：路径以 /en 开头（如 /en/p/nimitz）时是英文；否则看 ?lang=en|zh，再看 localStorage 里记下的选择（点页头按钮时记下，同一浏览器下次打开不带前缀的地址也按它显示），默认中文。
// 每个页面的地址见 js/app.js 的路由（/p/id、/e/id、/s/id、/u/id、/w/id、/map、/about 等），英文版在前面加 /en。
// 曾经用过的 /zh/… 地址由 vercel.json 转到不带前缀的地址。
var LANG = (function(){
  var enPath = /^\/en(\/|$)/.test(location.pathname);
  try {
    // 打开 /en 链接显示英文；只有还没选过语言时才记下，免得一个英文链接改掉访客自己选的中文
    if (enPath){ if (!localStorage.getItem('sitelang')) localStorage.setItem('sitelang', 'en'); return 'en'; }
    var q = location.search.match(/[?&]lang=(en|zh)\b/);
    if (q){ localStorage.setItem('sitelang', q[1]); return q[1]; }
    return localStorage.getItem('sitelang') === 'en' ? 'en' : 'zh';
  } catch (e) { return enPath || /[?&]lang=en\b/.test(location.search) ? 'en' : 'zh'; }
})();
function tr(s){ return LANG === 'en' && Object.prototype.hasOwnProperty.call(UI_EN, s) ? UI_EN[s] : s; }
// 把当前地址换成另一种语言的地址：/p/x ⇄ /en/p/x，/ ⇄ /en
function langPath(l, path){ path = (path || location.pathname).replace(/^\/(en|zh)(?=\/|$)/, '') || '/'; return l === 'en' ? (path === '/' ? '/en' : '/en' + path) : path; }
function setLang(l){ try { localStorage.setItem('sitelang', l); } catch (e) {} location.replace(location.protocol === 'file:' ? location.pathname + '?lang=' + l : langPath(l) + location.hash); }
// 页头、页脚里“关于”的链接按当前语言指向 /about 或 /en/about
function fixLangLinks(){ if (location.protocol === 'file:') return; ['aboutbtn', 'flink'].forEach(function(id){ var e = document.getElementById(id); if (e) e.href = langPath(LANG, '/about'); }); }

// 数据路径与 tools 里的提取脚本一致：顶层是“以 id 开头的行”组成的数组时按 id 取，其余按下标或键名；人物关系 R 用 “a|b”。
// 为了让手机上首屏快，数据分两批载入（见 index.html）：先载入图谱和列表要用的，页面出来后再载入详情、地图等其余部分。
// 译文也分两个文件：js/data/en/tr_core.js 与 tr_rest.js（由 tools/split_tr.js 从 tr.js 拆出）。applyEN(列表) 只处理列出的、还没处理过的变量。
var EN_CORE = ['G','P','R','E','S','U','W','O'];
var EN_REST = ['M','EV','Q','BKX','PD','C','ED','BA','SD','UD','WD','X','REF','FB','FP','ISL','BM'];
var EN_DONE = {};
var EN_APPLIED = false;
function applyEN(list){
  if (LANG !== 'en' || typeof TR_EN === 'undefined') return;
  list = list || EN_CORE.concat(EN_REST);
  EN_APPLIED = true;
  // keep the Chinese career lines: app.js sorts and de-duplicates them by their Chinese dates
  var Z = window.ZH_EXP || (window.ZH_EXP = { bkx: {}, px: {} });
  if (list.indexOf('BKX') >= 0 && !EN_DONE.BKX && typeof BKX !== 'undefined') Z.bkx = JSON.parse(JSON.stringify(BKX));
  if (list.indexOf('P') >= 0 && !EN_DONE.P && typeof P !== 'undefined') P.forEach(function(r){ Z.px[r[0]] = (r[7] || []).slice(); });
  var CJK = /[\u3400-\u9fff\u3000-\u303f\uff00-\uffef]/;
  function isRowArr(a){ if (!Array.isArray(a) || !a.length) return false; var seen = {};
    for (var i = 0; i < a.length; i++){ var r = a[i]; if (!Array.isArray(r) || typeof r[0] !== 'string' || !/^[a-z0-9_]+$/.test(r[0]) || seen[r[0]]) return false; seen[r[0]] = 1; } return true; }
  function rec(x, p, set){
    if (typeof x === 'string'){ if (CJK.test(x)){ var t = TR_EN[p]; if (t !== undefined) set(t); } return; }
    if (Array.isArray(x)){
      x.forEach(function(y, i){ rec(y, p + '.' + i, function(t){ x[i] = t; }); });
      return;
    }
    if (x && typeof x === 'object') for (var k in x) (function(k){ rec(x[k], p + '.' + k, function(t){ x[k] = t; }); })(k);
  }
  list.forEach(function(g){
    var v = window[g]; if (!v || EN_DONE[g]) return;
    EN_DONE[g] = 1;
    if (g === 'R'){ v.forEach(function(r){ var t = TR_EN['R.' + r[0] + '|' + r[1] + '.2']; if (t !== undefined) r[2] = t; }); return; }
    if (isRowArr(v)){
      v.forEach(function(r){ r.zh = r.slice(); r.forEach(function(y, i){ if (i > 0) rec(y, g + '.' + r[0] + '.' + i, function(t){ r[i] = t; }); }); });
      return;
    }
    rec(v, g, function(){});
  });
  document.documentElement.lang = 'en';
  applyMoreEN();
}
// js/data/en/people_more.js 的译文（TR_EN_MORE，键如 HC.yamamoto、QX.truman.0.0）；那个文件载入时也会自己调用一次，先后都不怕
function applyMoreEN(){
  if (LANG !== 'en' || typeof TR_EN_MORE === 'undefined') return;
  for (var k in TR_EN_MORE){ var a = k.split('.'), o = window[a[0]];
    for (var i = 1; o && i < a.length - 1; i++) o = o[a[i]];
    if (o && typeof o[a[a.length - 1]] === 'string') o[a[a.length - 1]] = TR_EN_MORE[k]; }
}

// 静态页面文字（index.html 里带 data-i18n 的元素）
function applyStaticEN(){
  if (LANG !== 'en') return;
  document.title = 'Pacific War Atlas';
  var q = function(s){ return document.querySelector(s); };
  var h = q('h1'); if (h) h.innerHTML = 'Pacific War Atlas<small>1931–1945, from Mukden to the Missouri, with background back to the Meiji era. A companion index for reading about the war: tap a person, event, ship, weapon or unit to see the people and events linked to it.</small>';
  var s = q('#q'); if (s){ s.placeholder = 'Search people, events, ships, weapons, units'; s.setAttribute('aria-label', 'Search'); }
  var names = {graph: 'Graph', people: 'People', events: 'Events', map: 'Map', ships: 'Ships', weapons: 'Weapons', units: 'Units', offices: 'Posts', stats: 'Numbers'};
  document.querySelectorAll('.tabs button').forEach(function(b){ if (names[b.dataset.tab]) b.textContent = names[b.dataset.tab]; });
  var b = q('#back'); if (b) b.textContent = '← Back';
  var hi = q('#hint'); if (hi) hi.textContent = 'Tap any shape around the centre to make it the centre';
  var g = q('#g'); if (g) g.setAttribute('aria-label', 'Relationship graph');
  var ab = q('#aboutbtn'); if (ab){ ab.textContent = 'About';  }
  var fl = q('#flink'); if (fl){ fl.textContent = 'About this site';  }
  var gh = q('#ghlink'); if (gh) gh.textContent = 'Want to help? Corrections and additions welcome on GitHub';
  var f = q('#ftxt'); if (f) f.textContent = 'Summaries compiled from standard histories for reference while reading. Quotations give the sense in translation, not verbatim. Where historians disagree on details, consult the specialist literature.';
}

var UI_EN = {
  // 阵营、国别
  '日本': 'Japan', '美国': 'US', '英国': 'Britain', '中国': 'China',
  // 栏目标题
  '简介': 'Summary', '评价': 'Assessment', '最艰难的抉择': 'The hardest choice', '战争之外': 'Outside the war', '师友与对手': 'Friends and rivals', '1945 年以后': 'After 1945', '性格': 'Character', '结局': 'Fate', '概要': 'Summary', '结果': 'Result', '影响': 'Consequences',
  '相关人物': 'Related people', '相关事件': 'Related events', '相关舰船': 'Related ships', '相关部队': 'Related units', '相关装备': 'Related weapons',
  '参加的战斗': 'Battles', '用在哪些战斗': 'Used in', '所属部队': 'Units', '所属舰只': 'Ships', '参战舰船': 'Ships involved', '参战部队': 'Units involved',
  '全部展开': 'Expand all', '全部收起': 'Collapse all',
  // 要览字段
  '地点': 'Place', '参与': 'Participants', '指挥': 'Commanders', '兵力': 'Strength', '损失': 'Losses',
  '出生': 'Born', '学历': 'Education', '军衔与要职': 'Ranks and posts',
  '编成': 'Formation', '驻地': 'Base', '历任主官': 'Commanders', '编制': 'Organisation',
  '建造': 'Built', '性能': 'Specifications', '舰长': 'Captains', '残骸与纪念': 'Wreck and memorials',
  '研制与服役': 'Development and service', '产量': 'Numbers built', '使用者': 'Used by', '主要战绩': 'Notable service', '结局与影响': 'Fate and legacy',
  '<section><h3>部队要览</h3>': '<section><h3>Unit overview</h3>',
  '<section><h3>轶事</h3><ul class="anec">': '<section><h3>Anecdotes</h3><ul class="anec">',
  '<section><h3>言论</h3><div class="qs">': '<section><h3>In their words</h3><div class="qs">',
  '<section><h3>要览</h3>': '<section><h3>Overview</h3>',
  '<section><h3>装备要览</h3>': '<section><h3>Weapon overview</h3>',
  '<section><h3>舰船要览</h3>': '<section><h3>Ship overview</h3>',
  '<section><h3>经过</h3><ol class="steps">': '<section><h3>Course of events</h3><ol class="steps">',
  '<section><h3>经历</h3><ol class="exp">': '<section><h3>Career</h3><ol class="exp">',
  '<section><h3>履历要览</h3>': '<section><h3>Career overview</h3>',
  '<section class="ba"><div class="bahead"><h3>经过</h3><button type="button" class="baall">全部展开</button></div>': '<section class="ba"><div class="bahead"><h3>Course of the battle</h3><button type="button" class="baall">Expand all</button></div>',
  // 列表
  '航空母舰': 'Aircraft carriers', '战列舰、铁甲舰': 'Battleships and ironclads', '重巡洋舰': 'Heavy cruisers', '轻巡洋舰及早期巡洋舰': 'Light and early cruisers',
  '驱逐舰': 'Destroyers', '驱逐舰各舰级': 'Destroyer classes', '潜艇': 'Submarines',
  '舰种示意图，不是该舰的照片': 'Drawing of the ship type, not a photo of this ship', '类别示意图，不是实物照片': 'Drawing of the type, not a photo', '图：': 'Photo: ',
  '<span><span class="dot jn"></span>人物（按阵营着色）</span><span><span class="dia"></span>事件</span><span><span class="shp jn"></span>舰船</span><span><span class="sq ja"></span>部队</span><span><span class="tri us"></span>装备</span>':
    '<span><span class="dot jn"></span>People (coloured by side)</span><span><span class="dia"></span>Events</span><span><span class="shp jn"></span>Ships</span><span><span class="sq ja"></span>Units</span><span><span class="tri us"></span>Weapons</span>',
  '<h2 class="oh">美国</h2>': '<h2 class="oh">United States</h2>', '<h2 class="oh">日本</h2>': '<h2 class="oh">Japan</h2>',
  '<button disabled>没有找到，换个名字试试</button>': '<button disabled>Nothing found; try another name</button>',
  '</h2><div class="meta"><span class="pill evp">事件</span><span>': '</h2><div class="meta"><span class="pill evp">Event</span><span>',
  '1931–1945 历任': 'Holders, 1931–1945',
  ')"/></svg><figcaption>位置示意</figcaption></figure>': ')"/></svg><figcaption>Location</figcaption></figure>',
  '">全部 ': '">All ', ' 年起</span></div></div>': ' onward</span></div></div>', ' 年服役</span></div></div>': ' commissioned</span></div></div>',
  ' · 详细战斗经过': ' · full battle account', ' · 有详细经过': ' · detailed account',
  // 时间轴地图
  '暂停': 'Pause', '播放': 'Play', '<section><h3>这个月 ': '<section><h3>This month ',
  '<p class="mnote">这个月没有收录的事件。</p>': '<p class="mnote">No events recorded for this month.</p>',
  '<div class="tmzoom"><button type="button" data-z="in" aria-label="放大">+</button><button type="button" data-z="out" aria-label="缩小">−</button><button type="button" data-z="fit" aria-label="复位">⟲</button></div></div>':
    '<div class="tmzoom"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="fit" aria-label="Reset">⟲</button></div></div>',
  '<div class="tmtrack"><div class="tmticks" id="tmticks"></div><input type="range" id="tmr" min="0" max="1" step="1" aria-label="拖动选择年月"></div>':
    '<div class="tmtrack"><div class="tmticks" id="tmticks"></div><input type="range" id="tmr" min="0" max="1" step="1" aria-label="Drag to choose a month"></div>',
  '<div class="tmstage"><svg id="map" role="group" aria-label="时间轴地图：日本控制区与战事"></svg>': '<div class="tmstage"><svg id="map" role="group" aria-label="Time map: Japanese-held areas and battles"></svg>',
  '<div class="tmlegend"><span><i class="sw tm-j"></i>日本本土、殖民地与托管地</span><span><i class="sw tm-o"></i>日军占领区与傀儡政权</span><span><i class="sw tm-a"></i>盟国、保护国或日军进驻</span><span><i class="sw tm-r"></i>日军已撤出或被夺回</span><span><i class="sw tm-new"></i>本阶段新占</span><span><i class="tmdia on"></i>这个月的战事</span><span><i class="tmdia"></i>此前的战事</span></div>':
    '<div class="tmlegend"><span><i class="sw tm-j"></i>Japan, colonies and mandates</span><span><i class="sw tm-o"></i>Occupied areas and puppet states</span><span><i class="sw tm-a"></i>Allies, protectorates or Japanese garrisons</span><span><i class="sw tm-r"></i>Abandoned by Japan or retaken</span><span><i class="sw tm-new"></i>Newly taken this phase</span><span><i class="tmdia on"></i>This month’s battles</span><span><i class="tmdia"></i>Earlier battles</span></div>',
  '<div class="tmbar"><button type="button" class="tmplay" aria-label="播放">▶</button><div class="tmdate"><b id="tmmon"></b><span id="tmph"></span></div></div>':
    '<div class="tmbar"><button type="button" class="tmplay" aria-label="Play">▶</button><div class="tmdate"><b id="tmmon"></b><span id="tmph"></span></div></div>',
  ' 起</time><h3>': ' on</time><h3>', ' · 不在图上': ' · not on the map',
  // 战斗示意图
  '显示地图': 'Show map', '收起地图': 'Hide map', 'px" role="img" aria-label="战斗示意图">': 'px" role="img" aria-label="Battle map">',
  '<i>（图示为此前阶段）</i>': '<i>(map shows an earlier phase)</i>',
  '<div class="bmmap"></div><div class="bmbar"><button type="button" class="bmprev" aria-label="上一阶段">◀</button><div class="bmcap"></div><button type="button" class="bmnext" aria-label="下一阶段">▶</button></div><button type="button" class="bmhide">收起地图</button>':
    '<div class="bmmap"></div><div class="bmbar"><button type="button" class="bmprev" aria-label="Previous phase">◀</button><div class="bmcap"></div><button type="button" class="bmnext" aria-label="Next phase">▶</button></div><button type="button" class="bmhide">Hide map</button>',
  '<b>按 ▶ 或展开下面的阶段，看兵力怎样移动</b>': '<b>Press ▶ or open a phase below to see the forces move</b>'
};
var MON_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
