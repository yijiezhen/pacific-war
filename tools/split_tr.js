// 把 js/data/en/tr.js（英文译文的总表）拆成两个文件，让英文版首屏只载入图谱和列表要用的那部分：
//   js/data/en/tr_core.js  人物、事件、舰船、部队、装备、职位的名称和简介（EN_CORE，见 js/i18n.js）
//   js/data/en/tr_rest.js  其余（详情、战斗经过、地图等），页面出来后再载入
//   js/data/en/names.js    人物、事件、舰船、部队、装备的英文名，中英文版都载入，供搜索用
// 改了 tr.js 以后运行：node tools/split_tr.js   （Vercel 部署时 tools/build_site.js 也会再跑一次）
// 用法：node tools/split_tr.js [仓库目录] [输出目录]
var fs = require('fs'), path = require('path'), vm = require('vm');
var repo = path.resolve(process.argv[2] || path.join(__dirname, '..'));
var out = path.resolve(process.argv[3] || repo);
var ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(repo, 'js/data/en/tr.js'), 'utf8') + ';this.TR_EN = TR_EN;', ctx);
var CORE = ['G', 'P', 'R', 'E', 'S', 'U', 'W', 'O'];
var core = [], rest = [];
Object.keys(ctx.TR_EN).forEach(function(k){
  var line = JSON.stringify(k) + ':' + JSON.stringify(ctx.TR_EN[k]);
  (CORE.indexOf(k.split('.')[0]) >= 0 ? core : rest).push(line);
});
var head = '// 由 tools/split_tr.js 从 js/data/en/tr.js 生成，勿手改。Generated from tr.js by tools/split_tr.js; do not edit.\n';
var dir = path.join(out, 'js/data/en'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'tr_core.js'), head + 'var TR_EN = {\n' + core.join(',\n') + '\n};\n');
fs.writeFileSync(path.join(dir, 'tr_rest.js'), head + '(function(a){ for (var k in a) TR_EN[k] = a[k]; })({\n' + rest.join(',\n') + '\n});\n');
// 英文名索引（两种语言都载入，供搜索用：中文版里也能搜英文名）
var NF = { P: [1], E: [1, 2], S: [1], U: [1], W: [1] }, names = {};
Object.keys(ctx.TR_EN).forEach(function(k){
  var a = k.split('.'); if (a.length !== 3 || !NF[a[0]] || NF[a[0]].indexOf(+a[2]) < 0) return;
  var key = a[0].toLowerCase() + ':' + a[1]; (names[key] = names[key] || []).push(ctx.TR_EN[k]);
});
fs.writeFileSync(path.join(dir, 'names.js'), head + '// 搜索用的英文名：{"类型:id": [英文名, …]}\nvar NAMES_EN = {\n' + Object.keys(names).map(function(k){ return JSON.stringify(k) + ':' + JSON.stringify(names[k]); }).join(',\n') + '\n};\n');
console.log('tr_core.js', core.length, 'keys; tr_rest.js', rest.length, 'keys; names.js', Object.keys(names).length, 'entries');
