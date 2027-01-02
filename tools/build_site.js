// 部署用的构建脚本（Vercel 的 buildCommand，见 vercel.json）：把网站复制到 dist/，并且
//   1. 为每个页面生成一个 HTML 文件，带各自的标题、简介和预览图（Open Graph / Twitter 卡片），
//      这样把 /p/nimitz、/e/midway 之类的链接贴到 Reddit、Discord、微信等处会显示预览；默认英文，中文版在 /zh/… 下。
//   2. 给 HTML 里引用的 js、css 加上 ?v=内容哈希，配合 vercel.json 的缓存头，回访时不用再逐个向服务器确认。
//   3. 重新拆分英文译文（tools/split_tr.js），生成 sitemap.xml 和 robots.txt。
// 本地试：node tools/build_site.js && npx serve dist   （网站地址可用环境变量 SITE_URL 指定）
// 用法：node tools/build_site.js [--write-index]   加 --write-index 时顺便把首页的预览信息写回仓库里的 index.html
var fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
var ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'dist');
var SITE = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'https://pacific-war.vercel.app')).replace(/\/$/, '');

// ── 读数据 ──
var ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
['groups', 'people', 'events', 'ships', 'units', 'weapons', 'photos', 'battle_accounts', 'battle_maps', 'front'].forEach(function(f){
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data/en/tr.js'), 'utf8') + ';this.TR_EN = TR_EN;', ctx);
var D = vm.runInContext('({G:G,P:P,E:E,S:S,U:U,W:W,PH:PH,BA:BA,BM:BM,FP:FP,TR:TR_EN})', ctx);
var N = { p: D.P.length, e: D.E.length, s: D.S.length, u: D.U.length, w: D.W.length, ba: Object.keys(D.BA).length, bm: Object.keys(D.BM).length };

function en(key, zh){ var t = D.TR[key]; return t === undefined ? zh : t; }
function clean(s){ return String(s || '').replace(/\{[pseuw]:[a-z0-9_]+\|([^}]+)\}/g, '$1').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
function cut(s, lang){
  s = clean(s); var max = lang === 'en' ? 200 : 110; if (s.length <= max) return s;
  var t = s.slice(0, max), i = lang === 'en' ? t.lastIndexOf('. ') + 1 : Math.max(t.lastIndexOf('。'), t.lastIndexOf('；')) + 1;
  return i > max * 0.5 ? t.slice(0, i) : t.replace(lang === 'en' ? /\s+\S*$/ : /.$/, '') + '…';
}
function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// ── 页面清单：[路径, {zh:{t,d}, en:{t,d}}, 图片] ──
var NAME = { zh: '太平洋战争人物图谱', en: 'Pacific War Atlas' };
var pages = [];
function add(p, zh, enm, img, type){ pages.push({ p: p, zh: zh, en: enm, img: img, type: type || 'website' }); }
add('/', { t: NAME.zh, d: '1894 至 1945 年日本对外战争与太平洋战争的交互式图谱：' + N.p + ' 位人物、' + N.e + ' 个事件、' + N.s + ' 艘舰船彼此相连，' + N.ba + ' 场战斗有分阶段经过和兵力示意图，还有可拖动时间轴的控制区地图。' },
  { t: NAME.en, d: 'An interactive atlas of Japan’s wars in Asia and the Pacific, 1894–1945: ' + N.p + ' people, ' + N.e + ' events and ' + N.s + ' ships linked in one graph, ' + N.ba + ' battles told phase by phase with maps, and a time-slider map of the fronts.' });
var TABS = {
  people: [['人物', N.p + ' 位人物：日本陆海军将领、政界和宫廷人物，以及中、美、英等国的对手，各有简介、经历年表、言论、轶事和评价。'], ['People', N.p + ' people: Japanese commanders, politicians and court figures, and the Chinese, American and British leaders who faced them, each with a career timeline, quotations and an assessment.']],
  events: [['事件', '从 1894 年甲午战争到 1945 年日本投降的 ' + N.e + ' 个事件，其中 ' + N.ba + ' 场战斗有分阶段的详细经过和示意图。'], ['Events', N.e + ' events from the First Sino-Japanese War in 1894 to the surrender in 1945, ' + N.ba + ' of them battles told phase by phase with maps.']],
  map: [['地图', '拖动时间轴，看 1894 至 1945 年日本控制区的变化和各场战事的位置。'], ['Map', 'Drag the time slider to watch the areas Japan held change from 1894 to 1945, with every battle on the map.']],
  ships: [['舰船', N.s + ' 艘舰船的简介、性能、舰长和结局，附沉船位置地图。'], ['Ships', N.s + ' ships with their specifications, captains and fates, plus a map of where they sank.']],
  weapons: [['装备', N.w + ' 种飞机、鱼雷、坦克等装备的研制、性能、产量和战绩。'], ['Weapons', N.w + ' aircraft, torpedoes, tanks and other weapons: development, performance, numbers built and service.']],
  units: [['部队', N.u + ' 支舰队、军、师团和部队的编成、驻地、历任主官和结局。'], ['Units', N.u + ' fleets, armies, divisions and other units: organisation, bases, commanders and fate.']],
  offices: [['职位', '日美两国主要军政职位在 1931 至 1945 年的历任人选。'], ['Posts', 'Who held the main Japanese and American military and political posts from 1931 to 1945.']],
  stats: [['数字', '航母数量、飞机产量、商船吨位与损失、各战役伤亡等统计图。'], ['Numbers', 'Charts of carriers, aircraft production, merchant shipping and losses, and the dead in each battle.']],
  about: [['关于本站', '太平洋战争人物图谱收录了什么、怎么做的，以及资料来源的说明。'], ['About', 'What the Pacific War Atlas covers, how it was made, and a note on sources.']]
};
Object.keys(TABS).forEach(function(k){ var a = TABS[k]; add('/' + k, { t: a[0][0] + ' · ' + NAME.zh, d: a[0][1] }, { t: a[1][0] + ' · ' + NAME.en, d: a[1][1] }); });
function photo(t, id){ var p = D.PH[t + ':' + id]; return p ? { u: '/' + p[0].replace(/^\//, ''), w: p[1], h: p[2] } : null; }
D.P.forEach(function(a){ var id = a[0];
  add('/p/' + id, { t: a[1], d: a[4] + '（' + a[3] + '）。' + a[5] }, { t: en('P.' + id + '.1', a[1]), d: en('P.' + id + '.4', a[4]) + ' (' + a[3] + '). ' + en('P.' + id + '.5', a[5]) }, photo('p', id), 'profile'); });
D.E.forEach(function(a){ var id = a[0];
  add('/e/' + id, { t: a[2], d: a[3] + '。' + a[4] }, { t: en('E.' + id + '.2', a[2]), d: en('E.' + id + '.4', a[4]) }, null, 'article'); });
D.S.forEach(function(a){ var id = a[0];
  add('/s/' + id, { t: a[1], d: a[3] + '，' + a[4] + (/^\d{4}$/.test(a[4]) ? ' 年' : ' ') + '服役。' + a[5] }, { t: en('S.' + id + '.1', a[1]), d: en('S.' + id + '.3', a[3]) + ', commissioned ' + a[4] + '. ' + en('S.' + id + '.5', a[5]) }, photo('s', id), 'article'); });
D.U.forEach(function(a){ var id = a[0];
  add('/u/' + id, { t: a[1], d: a[3] + '。' + a[4] }, { t: en('U.' + id + '.1', a[1]), d: en('U.' + id + '.3', a[3]) + '. ' + en('U.' + id + '.4', a[4]) }, null, 'article'); });
D.W.forEach(function(a){ var id = a[0];
  add('/w/' + id, { t: a[1], d: a[3] + '，' + a[4] + ' 年起。' + a[5] }, { t: en('W.' + id + '.1', a[1]), d: en('W.' + id + '.3', a[3]) + ', from ' + a[4] + '. ' + en('W.' + id + '.5', a[5]) }, photo('w', id), 'article'); });

function url(lang, p){ return SITE + (lang === 'zh' ? (p === '/' ? '/zh' : '/zh' + p) : p); }
function metaBlock(pg, lang){
  var m = pg[lang], title = /·/.test(m.t) || m.t === NAME[lang] ? m.t : m.t + ' · ' + NAME[lang], img = pg.img, d = cut(m.d, lang);
  var imgUrl = img ? SITE + img.u : SITE + '/img/og/cover-' + lang + '.png';
  var L = [
    '<meta name="description" content="' + esc(d) + '">',
    '<link rel="canonical" href="' + url(lang, pg.p) + '">',
    '<link rel="alternate" hreflang="zh-CN" href="' + url('zh', pg.p) + '">',
    '<link rel="alternate" hreflang="en" href="' + url('en', pg.p) + '">',
    '<link rel="alternate" hreflang="x-default" href="' + url('en', pg.p) + '">',
    '<meta property="og:site_name" content="' + NAME[lang] + '">',
    '<meta property="og:type" content="' + (pg.type === 'profile' ? 'profile' : pg.type) + '">',
    '<meta property="og:title" content="' + esc(m.t) + '">',
    '<meta property="og:description" content="' + esc(d) + '">',
    '<meta property="og:url" content="' + url(lang, pg.p) + '">',
    '<meta property="og:locale" content="' + (lang === 'en' ? 'en_US' : 'zh_CN') + '">',
    '<meta property="og:image" content="' + imgUrl + '">',
    '<meta property="og:image:width" content="' + (img ? img.w : 1200) + '">',
    '<meta property="og:image:height" content="' + (img ? img.h : 630) + '">',
    '<meta property="og:image:alt" content="' + esc(img ? m.t : (lang === 'en' ? 'Map of the areas Japan held in August 1942, with the title Pacific War Atlas' : '1942 年 8 月日本控制区地图，上写“太平洋战争人物图谱”')) + '">',
    '<meta name="twitter:card" content="' + (img ? 'summary' : 'summary_large_image') + '">',
    '<meta name="twitter:title" content="' + esc(m.t) + '">',
    '<meta name="twitter:description" content="' + esc(d) + '">',
    '<meta name="twitter:image" content="' + imgUrl + '">',
    '<meta name="theme-color" content="#16252f">'
  ];
  return { title: title, meta: L.join('\n') };
}
function fill(tpl, pg, lang){
  var b = metaBlock(pg, lang);
  return tpl.replace(/<html lang="[^"]*">/, '<html lang="' + (lang === 'en' ? 'en' : 'zh-CN') + '">')
    .replace(/<title>[^<]*<\/title>/, '<title>' + esc(b.title) + '</title>')
    .replace(/<!--meta-->[\s\S]*?<!--\/meta-->/, '<!--meta-->\n' + b.meta + '\n<!--/meta-->');
}

// ── 仓库里的 index.html 写回首页的预览信息 ──
var tplPath = path.join(ROOT, 'index.html'), tpl = fs.readFileSync(tplPath, 'utf8');
if (process.argv.indexOf('--write-index') >= 0){ fs.writeFileSync(tplPath, fill(tpl, pages[0], 'en')); console.log('index.html meta updated'); process.exit(0); }

// ── 复制网站文件 ──
fs.rmSync(OUT, { recursive: true, force: true });
function copy(rel){ var s = path.join(ROOT, rel), d = path.join(OUT, rel), st = fs.statSync(s);
  if (st.isDirectory()){ fs.mkdirSync(d, { recursive: true }); fs.readdirSync(s).forEach(function(f){ if (!/^\./.test(f)) copy(path.join(rel, f)); }); }
  else fs.copyFileSync(s, d); }
['css', 'js', 'img', 'CREDITS.md'].forEach(copy);
fs.rmSync(path.join(OUT, 'js/data/en/tr.js'));   // 网站只用拆分后的两个文件
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'split_tr.js'), ROOT, OUT], { stdio: 'inherit' });

// 仓库里的 index.html 用相对路径（双击也能打开）；生成的页面在 /p/、/en/ 等子目录下，改成从根目录算起
tpl = tpl.replace(/(["'])(js|css|img)\//g, '$1/$2/').replace(/href="about"/g, 'href="/about"');
// ── 资源版本号 ──
function hash(rel){ var f = path.join(OUT, rel); return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10) : null; }
tpl = tpl.replace(/(["'])(\/(?:js|css|img)\/[^"'?\s]+\.(?:js|css|png))\1/g, function(m, q, p){ var h = hash(p); return h ? q + p + '?v=' + h + q : m; });

// ── 生成页面 ──
var n = 0, urls = [];
pages.forEach(function(pg){ ['zh', 'en'].forEach(function(lang){
  var rel = lang === 'zh' ? (pg.p === '/' ? '/zh.html' : '/zh' + pg.p + '.html') : (pg.p === '/' ? '/index.html' : pg.p + '.html');
  var f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, fill(tpl, pg, lang)); n++;
  urls.push(url(lang, pg.p));
}); });
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(function(u){ return '<url><loc>' + u + '</loc></url>'; }).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + SITE + '/sitemap.xml\n');
console.log('built', n, 'pages for', SITE);
