// “关于本站”页（地址 /about、/en/about）：收录范围、做法、来源说明。数字按数据实时统计。
(function(){
  function n(v){ return typeof v === 'undefined' ? 0 : Array.isArray(v) ? v.length : Object.keys(v).length; }
  window.renderAbout = function(el){
    if (!el) return;
    var EN = typeof LANG !== 'undefined' && LANG === 'en';
    var c = { p: n(window.P), e: n(window.E), s: n(window.S), u: n(window.U), w: n(window.W), ba: n(window.BA), bm: n(window.BM), ph: n(window.FP) };
    var battles = c.ba ? (EN ? ', ' + c.ba + ' of them battles told phase by phase' + (c.bm ? ' with maps of the forces’ moves' : '') : '，其中 ' + c.ba + ' 场战斗有分阶段的详细经过' + (c.bm ? '和兵力移动示意图' : '')) : '';
    var h = EN ?
      '<h2>About this site</h2>' +
      '<p>The Pacific War Atlas is an interactive companion for reading about Japan’s wars from the First Sino-Japanese War of 1894 to the surrender in 1945, with the focus on 1931 to 1945. Every person, event, ship, unit and weapon is linked to the others, so you can follow a thread from a commander to his battles, ships and rivals.</p>' +
      '<h3>What it covers</h3><ul>' +
      '<li><b>' + c.p + ' people:</b> Japanese army and navy officers, politicians and court figures, and the Chinese, American, British and other leaders they fought. Each has a summary, a career timeline, quotations, anecdotes and an assessment.</li>' +
      '<li><b>' + c.e + ' events</b>' + battles + '.</li>' +
      '<li><b>' + c.s + ' ships, ' + c.u + ' units and ' + c.w + ' weapons</b>, plus who held the main Japanese and American posts.</li>' +
      '<li><b>Maps and numbers:</b> a time-slider map of the areas Japan held' + (c.ph ? ' (' + c.ph + ' phases)' : '') + ', a map of shipwrecks, “On this day”, and charts of wartime production and losses.</li></ul>' +
      '<h3>How it was made</h3>' +
      '<p>It began as a list of names kept while reading about the Pacific War, and grew into this site. The entries are summaries written in our own words, not excerpts.</p>' +
      '<h3>About sources</h3>' +
      '<p>The content is drawn from standard histories and reference works. To keep the pages short, entries do not list sources one by one. Where historians give different figures or details, the text says so. Quotations give the sense in translation, not the exact words. Photos come from Wikimedia Commons and are in the public domain or under free licences, with the author and licence under each picture. The coastlines come from Natural Earth’s public-domain map data.</p>' +
      '<h3>Contribute</h3>' +
      '<p>Found a mistake, or want to add something? Corrections and additions are welcome on GitHub: open an issue or a pull request at <a href="https://github.com/yijiezhen/pacific-war" target="_blank" rel="noopener">github.com/yijiezhen/pacific-war</a>.</p>' +
      '<h3>Tips</h3>' +
      '<p>Tap any shape in the graph to make it the centre. Every page has its own address, so you can share a link straight to a person or a battle. The button at the top right switches between English and Chinese.</p>'
    :
      '<h2>关于本站</h2>' +
      '<p>太平洋战争人物图谱是一份交互式的对照索引，范围从 1894 年甲午战争到 1945 年日本投降，重点是 1931 至 1945 年。人物、事件、舰船、部队和装备彼此相连，可以从一位指挥官顺着看到他打过的仗、坐过的舰和他的对手。</p>' +
      '<h3>收录了什么</h3><ul>' +
      '<li><b>人物 ' + c.p + ' 位：</b>日本陆海军将领、政界和宫廷人物，以及中、美、英等国的对手。每人有简介、履历要览、经历年表、言论、轶事和评价。</li>' +
      '<li><b>事件 ' + c.e + ' 个</b>' + battles + '。</li>' +
      '<li><b>舰船 ' + c.s + ' 艘、部队 ' + c.u + ' 支、装备 ' + c.w + ' 种</b>，还有日美两国主要职位的历任人选。</li>' +
      '<li><b>地图与数字：</b>可拖动时间轴的日本控制区地图' + (c.ph ? '（' + c.ph + ' 个阶段）' : '') + '、沉船地图、“历史上的今天”，以及战时产量和损失的统计图。</li></ul>' +
      '<h3>怎么做的</h3>' +
      '<p>起初是阅读太平洋战争史时随手做的人物对照表，后来扩展成这个网站。各条目是用自己的话写成的概要，不是摘录。</p>' +
      '<h3>关于来源</h3>' +
      '<p>内容依据通行的战史著作和参考资料整理。为了让页面简洁，各条目不逐条列出处。史家说法不一的数字和细节，文中会注明。人物言论是译文大意，不是逐字引文。照片来自 Wikimedia Commons，都是公有领域或自由许可，作者和许可写在每张图下面；海岸线底图用的是 Natural Earth 的公有领域数据。</p>' +
      '<h3>参与</h3>' +
      '<p>发现错误，或者想补充内容、改进网站，欢迎到 GitHub 上提 issue 或 pull request：<a href="https://github.com/yijiezhen/pacific-war" target="_blank" rel="noopener">github.com/yijiezhen/pacific-war</a>。</p>' +
      '<h3>使用提示</h3>' +
      '<p>点图谱里任意一个图形，就以它为中心。每个页面都有自己的地址，可以把某位人物或某场战斗的链接直接分享出去。右上角的按钮切换中英文。</p>';
    el.innerHTML = '<article class="card about">' + h + '</article>';
  };
})();
