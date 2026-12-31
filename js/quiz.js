// 档案卡里的小测验：事件和人物各三道选择题，题目和选项都从本站数据里现编，不另存题库。
// 干扰项只取一定不对的：事件题用事件发生时已去世或还未成年的人、那时还没服役或已经沉没的舰船；
// 人物题用他去世之后或成年之前的事件、另一个国家的人的身份。app.js 渲染档案卡时调用 QUIZ.html(ctx)。
var QUIZ = (function(){
  var EN = typeof LANG !== 'undefined' && LANG === 'en';
  var ctxs = {}, seq = 0;
  function rng(seed){ var h = 2166136261; for (var i = 0; i < seed.length; i++){ h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function(){ h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  function pick(a, r){ return a[Math.floor(r() * a.length)]; }
  function shuffle(a, r){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sample(a, n, r){ return shuffle(a, r).slice(0, n); }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function yrs(s){ var m = String(s || '').match(/1[89]\d\d/g); return m ? m.map(Number) : []; }
  function life(p){ var m = String((p.zh || p)[3] || '').match(/^(\d{4})–(\d{4})?/); return m ? {b: +m[1], d: m[2] ? +m[2] : null} : null; }
  function nat(g){ return /^j/.test(g) ? 'J' : g; }
  function q(text, right, wrong, r){ if (!right || wrong.length < 2) return null; var opts = shuffle([right].concat(wrong.slice(0, 3)), r); return {t: text, o: opts, a: opts.indexOf(right)}; }
  // 跨年的事件问开始的年份，干扰项避开它延续的那几年
  function yearQ(text, y, r, y1){ var c = []; for (var d = -5; d <= 5 + ((y1 || y) - y); d++){ var v = y + d; if (v < y || v > (y1 || y)) c.push(v); } return q(text, String(y), sample(c, 3, r).map(String), r); }
  var SUNK = null;
  function sunk(S){ if (SUNK) return SUNK; SUNK = {}; if (typeof WRK === 'undefined') return SUNK;
    var multi = {}; S.forEach(function(a){ if (/与|、|级|型/.test((a.zh || a)[1])) multi[a[0]] = 1; });
    WRK.forEach(function(w){ if (!multi[w[0]]) SUNK[w[0]] = Math.max(SUNK[w[0]] || 0, +w[3].slice(0, 4)); }); return SUNK; }

  function eventQs(c, r){
    var o = c.o, ey = yrs((c.E.filter(function(a){ return a[0] === o.id; })[0].zh || [])[3] || o.d), y0 = ey[0], y1 = ey[ey.length - 1], out = [];
    if (!y0) return out;
    var multi = y1 > y0;
    out.push(yearQ(multi ? (EN ? 'In what year did “' + o.n + '” begin?' : '“' + o.n + '”是哪一年开始的？') : (EN ? 'In what year did “' + o.n + '” take place?' : '“' + o.n + '”发生在哪一年？'), y0, r, y1));
    var inP = {}; c.l.p.forEach(function(x){ inP[x.id] = 1; });
    var right = c.l.p.length ? c.PM[pick(c.l.p, r).id] : null;
    var wrongP = c.P.filter(function(a){ if (inP[a[0]]) return false; var L = life(a); return L && ((L.d && L.d < y0) || L.b > y0 - 16); }).map(function(a){ return c.PM[a[0]].n; });
    if (right) out.push(q(EN ? 'Which of these people was involved in “' + o.n + '”?' : '下面哪一位与“' + o.n + '”直接相关？', right.n, sample(wrongP, 3, r), r));
    var inS = {}; c.l.s.forEach(function(x){ inS[x.id] = 1; });
    if (c.l.s.length){
      var rs = c.SM[pick(c.l.s, r).id];
      var wrongS = c.S.filter(function(a){ if (inS[a[0]]) return false; var sy = yrs((a.zh || a)[4])[0]; var sk = sunk(c.S)[a[0]]; return (sy && sy > y1) || (sk && sk < y0); }).map(function(a){ return c.SM[a[0]].n; });
      out.push(q(EN ? 'Which of these ships took part in “' + o.n + '”?' : '下面哪一艘舰船参加了“' + o.n + '”？', rs.n, sample(wrongS, 3, r), r));
    }
    if (out.filter(Boolean).length < 3){
      // 没有舰船的事件：问哪一件事发生在它之前（按年份，一定分得开）
      var before = [], after = [];
      c.E.forEach(function(a){ if (a[0] === o.id) return; var y = yrs((a.zh || a)[3]); if (!y.length) return; if (y[y.length - 1] < y0) before.push(c.EM[a[0]].n); else if (y[0] > y1) after.push(c.EM[a[0]].n); });
      if (before.length) out.push(q(EN ? 'Which of these happened before “' + o.n + '”?' : '下面哪一件事发生在“' + o.n + '”之前？', pick(before, r), sample(after, 3, r), r));
    }
    return out;
  }
  function personQs(c, r){
    var o = c.o, row = c.P.filter(function(a){ return a[0] === o.id; })[0], L = life(row), out = [];
    if (!L) return out;
    out.push(yearQ(EN ? 'In what year was ' + o.n + ' born?' : o.n + '生于哪一年？', L.b, r));
    if (c.l.e.length){
      var inE = {}; c.l.e.forEach(function(x){ inE[x.id] = 1; });
      var re = c.EM[pick(c.l.e, r).id];
      var wrongE = c.E.filter(function(a){ if (inE[a[0]]) return false; var y = yrs((a.zh || a)[3]); if (!y.length) return false; return (L.d && y[0] > L.d) || y[y.length - 1] < L.b + 16; }).map(function(a){ return c.EM[a[0]].n; });
      out.push(q(EN ? 'Which of these events was ' + o.n + ' involved in?' : o.n + '亲历了下面哪一件事？', re.n, sample(wrongE, 3, r), r));
    }
    if (!c.l.e.length && c.rel && c.rel[o.id] && c.rel[o.id].length){
      // 没有关联事件的人物：问和谁有过直接交往，干扰项是他成年前已去世或他去世后才出生的人
      var known = {}; c.rel[o.id].forEach(function(x){ known[x.o] = 1; });
      var rp = c.PM[pick(c.rel[o.id], r).o];
      var wrongK = c.P.filter(function(a){ if (known[a[0]] || a[0] === o.id) return false; var M = life(a); return M && ((M.d && M.d < L.b + 16) || (L.d && M.b > L.d)); }).map(function(a){ return c.PM[a[0]].n; });
      out.push(q(EN ? 'Which of these people did ' + o.n + ' deal with directly?' : o.n + '和下面哪一位有过直接交往？', rp.n, sample(wrongK, 3, r), r));
    }
    var mine = nat(row[2]), seen = {}, wrongR = [];
    shuffle(c.P, r).forEach(function(a){ if (nat(a[2]) === mine || seen[a[4]] || a[4] === row[4]) return; seen[a[4]] = 1; wrongR.push(a[4]); });
    out.push(q(EN ? 'What was ' + o.n + ' best known as?' : o.n + '最为人知的身份是？', row[4], wrongR.slice(0, 3), r));
    return out;
  }
  function build(k){
    var c = ctxs[k], r = rng(c.o.t + ':' + c.o.id + ':' + c.round);
    var qs = (c.o.t === 'e' ? eventQs(c, r) : personQs(c, r)).filter(Boolean);
    c.qs = qs; c.done = 0; c.ok = 0;
    if (!qs.length) return '';
    return '<h3>' + (EN ? 'Quick quiz' : '小测验') + '</h3>' + qs.map(function(x, i){
      return '<div class="qz" data-q="' + i + '"><p>' + (i + 1) + '. ' + esc(x.t) + '</p><div class="qzo">' + x.o.map(function(s, j){ return '<button type="button" data-o="' + j + '">' + esc(s) + '</button>'; }).join('') + '</div></div>';
    }).join('') + '<div class="qzend"><span class="qzscore"></span><button type="button" class="qznew">' + (EN ? 'New questions' : '换一组题') + '</button></div>';
  }
  function html(c){
    var k = 'q' + (++seq); c.round = 0; ctxs = {}; ctxs[k] = c;
    var b = build(k); return b ? '<section class="quiz" data-k="' + k + '">' + b + '</section>' : '';
  }
  document.addEventListener('click', function(ev){
    var box = ev.target.closest('.quiz'); if (!box) return;
    var k = box.dataset.k, c = ctxs[k]; if (!c) return;
    if (ev.target.closest('.qznew')){ c.round++; box.innerHTML = build(k); return; }
    var b = ev.target.closest('[data-o]'); if (!b) return;
    var qd = b.closest('.qz'); if (qd.classList.contains('ans')) return;
    var x = c.qs[+qd.dataset.q], j = +b.dataset.o;
    qd.classList.add('ans');
    qd.querySelectorAll('[data-o]').forEach(function(e){ var n = +e.dataset.o; e.disabled = true; if (n === x.a) e.classList.add('right'); else if (n === j) e.classList.add('wrong'); });
    b.setAttribute('aria-label', b.textContent + (j === x.a ? (EN ? ' (correct)' : '（答对了）') : (EN ? ' (wrong)' : '（答错了）')));
    c.done++; if (j === x.a) c.ok++;
    if (c.done === c.qs.length){ var s = box.querySelector('.qzscore'); s.textContent = EN ? c.ok + ' of ' + c.qs.length + ' right' : '答对 ' + c.ok + ' / ' + c.qs.length; }
  });
  return {html: html};
})();
