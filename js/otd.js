// 首页“历史上的今天”：按访问者本地日期，从 js/data/onthisday.js 的 OTD 里取当天的条目；◀ ▶ 可以前后翻日期。
// 条目是按钮，带 data-t / data-id，点击由 app.js 统一处理（跳到该条目的详情）。
(function(){
  if (typeof OTD === 'undefined') return;
  var box = document.getElementById('otd'); if (!box) return;
  var EN = typeof LANG !== 'undefined' && LANG === 'en';
  var MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var SHOW = 4, PG = {};
  if (typeof P !== 'undefined') P.forEach(function(a){ PG[a[0]] = a[2]; });
  var now = new Date(), cur = new Date(2024, now.getMonth(), now.getDate()); // 2024 是闰年，2 月 29 日也能翻到
  var open = false;
  function key(d){ return ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
  function label(d){ return EN ? d.getDate() + ' ' + MON[d.getMonth()] : (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日'; }
  function isToday(d){ return d.getMonth() === now.getMonth() && d.getDate() === now.getDate(); }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function ico(r){ return r[5] === 's' ? '<span class="otdk s" aria-hidden="true"></span>' : r[1] === 'p' ? '<span class="dot ' + (PG[r[2]] || 'jn') + '" aria-hidden="true"></span>' : '<span class="dia" aria-hidden="true"></span>'; }
  function item(r){
    var ago = now.getFullYear() - r[0];
    var role = r[6] ? '<i>' + esc(EN ? r[7] : r[6]) + '</i>' : '';
    return '<button type="button" data-t="' + r[1] + '" data-id="' + r[2] + '"><time>' + r[0] + '<small>' + (EN ? ago + ' years ago' : ago + ' 年前') + '</small></time>' + ico(r) + '<span><b>' + esc(EN ? r[4] : r[3]) + '</b>' + role + '</span></button>';
  }
  function render(){
    var k = key(cur), list = OTD[k], note = '';
    if (!list){
      // 当天没有收录的条目：往后找最近的一天
      var d = new Date(cur);
      for (var i = 0; i < 366 && !OTD[key(d)]; i++) d.setDate(d.getDate() + 1);
      list = OTD[key(d)] || [];
      note = '<p class="otdnote">' + (EN ? 'Nothing recorded for ' + label(cur) + '. The next date with entries is ' + label(d) + ':' : label(cur) + '没有收录的条目，下面是最近的 ' + label(d) + '：') + '</p>';
    }
    var head = '<div class="otdhead"><h2>' + (EN ? 'On this day' : '历史上的今天') + '<span>' + label(cur) + '</span></h2><div class="otdnav">' +
      (isToday(cur) ? '' : '<button type="button" data-otd="today">' + (EN ? 'Today' : '回到今天') + '</button>') +
      '<button type="button" data-otd="-1" aria-label="' + (EN ? 'Previous day' : '前一天') + '">◀</button><button type="button" data-otd="1" aria-label="' + (EN ? 'Next day' : '后一天') + '">▶</button></div></div>';
    var shown = open ? list : list.slice(0, SHOW), more = list.length - shown.length;
    box.innerHTML = head + note + '<div class="otdlist">' + shown.map(item).join('') + '</div>' +
      (more > 0 ? '<button type="button" class="otdmore" data-otd="more">' + (EN ? 'Show ' + more + ' more' : '再看 ' + more + ' 条') + '</button>' :
       open && list.length > SHOW ? '<button type="button" class="otdmore" data-otd="less">' + (EN ? 'Show fewer' : '收起') + '</button>' : '');
  }
  box.addEventListener('click', function(ev){
    var b = ev.target.closest('[data-otd]'); if (!b) return;
    var a = b.dataset.otd;
    if (a === 'more'){ open = true; }
    else if (a === 'less'){ open = false; }
    else if (a === 'today'){ cur = new Date(2024, now.getMonth(), now.getDate()); open = false; }
    else { cur.setDate(cur.getDate() + (+a)); cur = new Date(2024, cur.getMonth(), cur.getDate()); open = false; }
    render();
  });
  render();
})();
