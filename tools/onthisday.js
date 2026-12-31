// “历史上的今天”：从现有数据里收集有确切年月日的条目，写入 js/data/onthisday.js。
// 用法：node tools/onthisday.js /path/to/repo
// 来源：事件的起始日期（E）、详细战斗经过里写明日期的阶段（BA，只取年份不会弄错的阶段）、
// 舰船结局里的沉没日期（S）、人物履历要览里的出生与去世日期（PD）。中英文都从现有数据和译文里取，不另写内容。
// 输出 OTD = { "MMDD": [[年, 类型, id, 中文, English, 种类], …] }，种类：e 事件、b 战斗阶段、s 沉没、n 出生、d 去世。
const fs = require('fs'), vm = require('vm'), path = require('path');
const repo = process.argv[2] || '.';
const ctx = {}; vm.createContext(ctx);
['people', 'people_details', 'events', 'battle_accounts', 'ships', 'en/tr'].forEach(f =>
  vm.runInContext(fs.readFileSync(path.join(repo, 'js/data', f + '.js'), 'utf8'), ctx, { filename: f }));
vm.runInContext('this.P=P;this.PD=PD;this.E=E;this.BA=BA;this.S=S;this.TR=TR_EN;', ctx);
const { P, PD, E, BA, S, TR } = ctx;
const out = {};
const seen = new Set();
function add(y, m, d, t, id, zh, en, kind, rz, re) {
  if (!(y >= 1850 && y <= 1990 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return;
  const md = String(m).padStart(2, '0') + String(d).padStart(2, '0');
  const key = md + y + t + id + kind;
  if (seen.has(key)) return; seen.add(key);
  const row = [y, t, id, zh, en, kind]; if (rz) row.push(rz, re); (out[md] = out[md] || []).push(row);
}
const trE = (p, zh) => TR[p] !== undefined ? TR[p] : zh;
const EN_OF = {}, ZH_OF = {}; E.forEach(e => { EN_OF[e[0]] = trE('E.' + e[0] + '.2', e[2]); ZH_OF[e[0]] = e[2]; });

// 1. 事件起始日期
E.forEach(e => {
  const m = e[3].match(/^(1[89]\d\d)\.(\d{1,2})\.(\d{1,2})(.*)$/); if (!m) return;
  const range = /[–-]/.test(m[4]);
  add(+m[1], +m[2], +m[3], 'e', e[0], ZH_OF[e[0]] + (range ? '开始' : ''), EN_OF[e[0]] + (range ? ' begins' : ''), 'e');
});

// 2. 战斗阶段：只取事件日期在同一年内、阶段月份落在事件月份范围里的阶段
E.forEach(e => {
  const a = BA[e[0]]; if (!a) return;
  const years = [...new Set((e[3].match(/1[89]\d\d/g) || []))];
  if (years.length !== 1) return;
  const y = +years[0];
  const [l, r] = e[3].replace(/^1[89]\d\d\./, '').split(/[–-]/);
  const lm = (l || '').match(/^(\d{1,2})(\.\d{1,2})?$/); if (!lm) return;
  const m0 = +lm[1];
  let m1 = m0;
  if (r) { const rm = r.match(/^(\d{1,2})(\.\d{1,2})?$/); if (!rm) return; if (rm[2] || !lm[2]) m1 = +rm[1]; }
  addPhases(e, a, y, m0, m1);
});
function addPhases(e, a, y, m0, m1) {
  a.forEach((x, i) => {
    const t = x[0] || '';
    const m = t.match(/^(?:(1[89]\d\d)\.)?(\d{1,2})\.(\d{1,2})(?!\d)/); if (!m) return;
    if (m[1] && +m[1] !== y) return;
    const mo = +m[2]; if (mo < m0 || mo > m1) return;
    add(y, mo, +m[3], 'e', e[0], ZH_OF[e[0]] + '：' + x[1], EN_OF[e[0]] + ': ' + trE('BA.' + e[0] + '.' + i + '.1', x[1]), 'b');
  });
}

// 3. 舰船沉没：结局里写了年月日、并且同一句里有沉没字样
const DATE = /(1[89]\d\d)\s*(?:年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日|\.(\d{1,2})\.(\d{1,2})(?!\d))/g;
const SINK = /沉|击沉|处分|坐底/;
S.forEach(s => {
  const en = trE('S.' + s[0] + '.1', s[1]);
  s[6].split(/[。；;]/).forEach(cl => {
    DATE.lastIndex = 0; let m;
    if (!SINK.test(cl) || /未沉|没有沉|免于|险些|差点/.test(cl)) return;
    while ((m = DATE.exec(cl))) {
      // 两艘合为一条的（如“矢矧与酒匂”）：只写这一句里提到的那艘
      const zp = s[1].split('与'), ep = en.split(/ and /);
      let idx = zp.map((z, i) => i);
      if (zp.length > 1) { const hit = idx.filter(i => cl.includes(zp[i])); if (hit.length) idx = hit; }
      const hao = z => z + (/[号级]$/.test(z) ? '' : '号');
      const zn = idx.map(i => hao(zp[i])).join('与'), enn = ep.length === zp.length ? idx.map(i => ep[i]).join(' and ') : en;
      add(+m[1], +(m[2] || m[4]), +(m[3] || m[5]), 's', s[0], zn + '沉没', enn + (idx.length > 1 ? ' sink' : ' sinks'), 's');
      break;
    }
  });
});

// 4. 人物出生与去世
P.forEach(p => {
  const d = PD[p[0]]; if (!d) return;
  const en = trE('P.' + p[0] + '.1', p[1]);
  const role = p[4], roleEn = trE('P.' + p[0] + '.4', p[4]);
  const yr = (p[3] || '').match(/^(\d{4})–(\d{4})?/);
  DATE.lastIndex = 0; let m = DATE.exec(d.b || '');
  if (m && yr && +m[1] === +yr[1]) add(+m[1], +(m[2] || m[4]), +(m[3] || m[5]), 'p', p[0], p[1] + '出生', en + ' is born', 'n', role, roleEn);
  if (!yr || !yr[2]) return;
  const dy = +yr[2];
  let last = null;
  (d.f || '').split(/[。；;]/).forEach(cl => { DATE.lastIndex = 0; let mm; while ((mm = DATE.exec(cl))) if (+mm[1] === dy) last = [mm, cl]; });
  if (!last) return;
  const [mm, cl] = last;
  let zh = '去世', ev = 'dies';
  if (/处决|绞刑|绞死|枪决|处死|行刑/.test(cl)) { zh = '被处决'; ev = 'is executed'; }
  else if (/自杀|切腹|自尽|自决|剖腹|服毒|开枪自/.test(cl)) { zh = '自杀'; ev = 'dies by suicide'; }
  else if (/遇刺|暗杀|刺杀|被刺|射杀|枪杀|砍杀/.test(cl)) { zh = '遇刺身亡'; ev = 'is assassinated'; }
  else if (/出击/.test(cl) && /没有回来|未归|未返/.test(cl)) { zh = '出击未归'; ev = 'flies off on a last sortie and does not return'; }
  else if (/坠毁|失事/.test(cl)) { zh = '飞机失事身亡'; ev = 'dies in a plane crash'; }
  else if (/失踪/.test(cl)) { zh = '飞行途中失踪'; ev = 'is lost on a flight'; }
  else if (/阵亡|战死|殉职|殉国|击落|击毙|战殁|随舰|同沉|玉碎|特攻|负重伤身亡|伤重/.test(cl)) { zh = '战死'; ev = 'is killed in action'; }
  add(+mm[1], +(mm[2] || mm[4]), +(mm[3] || mm[5]), 'p', p[0], p[1] + zh, en + ' ' + ev, 'd', role, roleEn);
});

for (const k in out) { const ph = new Set(out[k].filter(r => r[5] === 'b').map(r => r[2])); out[k] = out[k].filter(r => !(r[5] === 'e' && / begins$/.test(r[4]) && ph.has(r[2]))); }
// 一行文字里的英文译文若仍含中文（缺译文），英文版就不显示这一条
const CJK = /[\u3400-\u9fff]/;
for (const k in out) out[k].forEach(r => { if (CJK.test(r[4])) r[4] = ''; if (r[7] && CJK.test(r[7])) r[7] = ''; });
const ORD = { e: 0, b: 1, s: 2, d: 3, n: 4 };
const keys = Object.keys(out).sort();
keys.forEach(k => out[k].sort((a, b) => ORD[a[5]] - ORD[b[5]] || a[0] - b[0]));
let txt = '// 历史上的今天：由 tools/onthisday.js 从本站数据生成，请勿手改。\n// OTD = { "MMDD": [[年, 类型(e/s/p), id, 中文, English, 种类(e 事件/b 战斗阶段/s 沉没/d 去世/n 出生), 职务, Role], …] }\nvar OTD = {\n';
txt += keys.map(k => JSON.stringify(k) + ':' + JSON.stringify(out[k])).join(',\n') + '\n};\n';
fs.writeFileSync(path.join(repo, 'js/data/onthisday.js'), txt);
console.log('days', keys.length, 'items', keys.reduce((n, k) => n + out[k].length, 0));
