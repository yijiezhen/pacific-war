// 页面逻辑：读取 js/data/ 下的全局数据，渲染图谱、列表与地图
(function(){
var $=function(s){return document.querySelector(s)};
var ORDER=['jn','ja','jp','cn','us','al'];
var NAT={j:[tr('日本'),'jn'],u:[tr('美国'),'us'],b:[tr('英国'),'al'],c:[tr('中国'),'cn']};
// 网站根目录：生成的页面用 /js/… 的绝对路径，仓库里的 index.html 用相对路径
var BASE=(function(){var e=document.querySelector('script[src*="i18n.js"]');return e&&/^\//.test(e.getAttribute('src'))?'/':''})();
var PM={},EM={},SM={},UM={},rel={},pair={},L={p:{},e:{},s:{},u:{},w:{}};
function lk(t,id){return L[t][id]||(L[t][id]={p:[],e:[],s:[],u:[],w:[]})}
function link(t1,i1,t2,i2,note){lk(t1,i1)[t2].push({id:i2,note:note});lk(t2,i2)[t1].push({id:i1,note:note})}
function sp(s){var i=s.indexOf('|');return i<0?[s,'']:[s.slice(0,i),s.slice(i+1)]}
P.forEach(function(a){PM[a[0]]={t:'p',id:a[0],n:a[1],g:a[2],y:a[3],r:a[4],b:a[5],c:a[6],x:a[7],col:a[2],sub:a[4]};rel[a[0]]=[]});
E.forEach(function(a){EM[a[0]]={t:'e',id:a[0],k:a[1],n:a[2],d:a[3],s:a[4],sub:a[3]};a[5].forEach(function(s){var x=sp(s);if(PM[x[0]])link('e',a[0],'p',x[0],x[1])})});
S.forEach(function(a){SM[a[0]]={t:'s',id:a[0],n:a[1],g:a[2],k:a[3],kz:(a.zh||a)[3],y:a[4],b:a[5],f:a[6],col:NAT[a[2]][1],sub:a[3]};
  a[7].forEach(function(s){var x=sp(s);if(EM[x[0]])link('s',a[0],'e',x[0],x[1])});a[8].forEach(function(s){var x=sp(s);if(PM[x[0]])link('s',a[0],'p',x[0],x[1])})});
U.forEach(function(a){UM[a[0]]={t:'u',id:a[0],n:a[1],g:a[2],k:a[3],b:a[4],col:a[2],sub:a[3]};
  a[5].forEach(function(s){var x=sp(s);if(EM[x[0]])link('u',a[0],'e',x[0],x[1])});a[6].forEach(function(s){var x=sp(s);if(PM[x[0]])link('u',a[0],'p',x[0],x[1])})});
if(typeof SU!=='undefined')for(var sk in SU)SU[sk].forEach(function(u){if(SM[sk]&&UM[u])link('s',sk,'u',u,'')});
var WM={};
W.forEach(function(a){WM[a[0]]={t:'w',id:a[0],n:a[1],g:a[2],k:a[3],y:a[4],b:a[5],col:NAT[a[2]][1],sub:a[3]};
  a[6].forEach(function(s){var x=sp(s);if(EM[x[0]])link('w',a[0],'e',x[0],x[1])});a[7].forEach(function(s){var x=sp(s);if(PM[x[0]])link('w',a[0],'p',x[0],x[1])})});
R.forEach(function(r){if(!PM[r[0]]||!PM[r[1]])return;rel[r[0]].push({o:r[1],l:r[2]});rel[r[1]].push({o:r[0],l:r[2]});pair[r[0]+'|'+r[1]]=pair[r[1]+'|'+r[0]]=1});
var MAPS={p:PM,e:EM,s:SM,u:UM,w:WM};
var eIdx={};E.forEach(function(a,i){eIdx[a[0]]=i});['p','s','u','w'].forEach(function(t){for(var k in L[t])L[t][k].e.sort(function(a,b){return eIdx[a.id]-eIdx[b.id]})});
function ent(t,id){return MAPS[t][id]}
function gi(id){return ORDER.indexOf(PM[id].g)}

var sel={t:'p',id:'yamamoto'},hist=[],pfil='all',READY=false;

function icon(o){return o.t==='p'?'<span class="dot '+o.col+'"></span>':o.t==='e'?'<span class="dia"></span>':o.t==='s'?'<span class="shp '+o.col+'"></span>':o.t==='w'?'<span class="tri '+o.col+'"></span>':'<span class="sq '+o.col+'"></span>'}

function renderGraph(){
  var svg=$('#g');var W=Math.max(300,Math.round(svg.getBoundingClientRect().width)||360);
  var H=Math.round(Math.min(Math.max(W*1.2,420),580));
  svg.style.height=H+'px';svg.setAttribute('viewBox','0 0 '+W+' '+H);
  var cx=W/2,cy=H/2-6,RX=W/2-46,RY=H/2-44,l=lk(sel.t,sel.id);
  var people=(sel.t==='p'?rel[sel.id].map(function(r){return r.o}):l.p.map(function(x){return x.id})).slice().sort(function(a,b){return gi(a)-gi(b)});
  var outer=[];['e','s','u','w'].forEach(function(t){l[t].forEach(function(x){outer.push(ent(t,x.id))})});
  var n=people.length,m=outer.length,pos={},o='';
  var rings=n<=8?[m?0.62:0.8]:n<=16?(m?[0.48,0.74]:[0.58,0.95]):(m?[0.40,0.59,0.78]:[0.48,0.72,0.96]);
  var pr=n>16?12:15,pfs=n>16?10:11,efs=m>12?9.5:10.5;
  people.forEach(function(id,i){var a=-Math.PI/2+2*Math.PI*i/n,f=rings[i%rings.length];pos[id]=[cx+Math.cos(a)*RX*f,cy+Math.sin(a)*RY*f]});
  var op=outer.map(function(x,i){var a=-Math.PI/2+2*Math.PI*(i+0.5)/m,f=(m>14&&i%2)?0.9:1;return [cx+Math.cos(a)*RX*f,cy+Math.sin(a)*RY*f]});
  function ln(c,a,b){return '<line class="edge'+c+'" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>'}
  for(var i=0;i<n;i++)for(var j=i+1;j<n;j++)if(pair[people[i]+'|'+people[j]])o+=ln(' x',pos[people[i]],pos[people[j]]);
  op.forEach(function(p){o+=ln(' ev',[cx,cy],p)});
  people.forEach(function(id){o+=ln('',[cx,cy],pos[id])});
  outer.forEach(function(x,i){o+=node(x,op[i][0],op[i][1],8,efs,false)});
  people.forEach(function(id){o+=node(PM[id],pos[id][0],pos[id][1],pr,pfs,false)});
  o+=node(ent(sel.t,sel.id),cx,cy,sel.t==='p'?25:17,14,true);
  svg.innerHTML=o;
}
function node(o,x,y,r,fs,c){
  var xs=x.toFixed(1),ys=y.toFixed(1),shape,ly,label=o.t==='e'?o.k:o.n,en=typeof LANG!=='undefined'&&LANG==='en',sur=o.n;
  if(en&&o.t==='p'){var w=o.n.split(' ');sur=o.g==='cn'?w[0]:w[0]==='Prince'&&w.length>1?w[1]:w[w.length-1];if(label.length>14&&!c)label=sur}
  if(en){if(label.length>15&&!c)label=label.slice(0,14)+'…'}else if(label.length>8&&!c)label=label.slice(0,7)+'…';
  if(o.t==='p'){shape='<circle cx="'+xs+'" cy="'+ys+'" r="'+r+'" style="fill:var(--'+o.col+')"/><text class="ini" x="'+xs+'" y="'+(y+r*0.36).toFixed(1)+'" text-anchor="middle" font-size="'+Math.round(r*0.95)+'">'+sur.charAt(0)+'</text>';ly=y+r+fs+1}
  else if(o.t==='e'){shape='<rect class="evr" x="'+(x-r).toFixed(1)+'" y="'+(y-r).toFixed(1)+'" width="'+2*r+'" height="'+2*r+'" transform="rotate(45 '+xs+' '+ys+')"/>';ly=y+r*1.42+fs+1}
  else if(o.t==='s'){shape='<rect x="'+(x-r*1.7).toFixed(1)+'" y="'+(y-r*0.75).toFixed(1)+'" width="'+(r*3.4).toFixed(1)+'" height="'+(r*1.5).toFixed(1)+'" rx="'+(r*0.75).toFixed(1)+'" style="fill:var(--'+o.col+')"/>';ly=y+r*0.75+fs+2}
  else if(o.t==='w'){shape='<polygon points="'+xs+','+(y-r*1.15).toFixed(1)+' '+(x+r*1.1).toFixed(1)+','+(y+r*0.85).toFixed(1)+' '+(x-r*1.1).toFixed(1)+','+(y+r*0.85).toFixed(1)+'" style="fill:var(--'+o.col+')"/>';ly=y+r*0.85+fs+2}
  else{shape='<rect x="'+(x-r).toFixed(1)+'" y="'+(y-r).toFixed(1)+'" width="'+2*r+'" height="'+2*r+'" rx="2" style="fill:var(--'+o.col+')"/><path d="M'+(x-r).toFixed(1)+' '+(y-r).toFixed(1)+'L'+(x+r).toFixed(1)+' '+(y+r).toFixed(1)+'M'+(x+r).toFixed(1)+' '+(y-r).toFixed(1)+'L'+(x-r).toFixed(1)+' '+(y+r).toFixed(1)+'" class="ux"/>';ly=y+r+fs+2}
  return '<g class="nd" data-t="'+o.t+'" data-id="'+o.id+'" tabindex="0" role="button" aria-label="'+o.n+'">'+shape+'<text x="'+xs+'" y="'+ly.toFixed(1)+'" text-anchor="middle" font-size="'+fs+'"'+(c?' font-weight="700"':'')+' style="paint-order:stroke;stroke:var(--surface);stroke-width:3px">'+label+'</text></g>';
}

var SHIPART={
carrier:'<path d="M4 42h192l-7 11H15z"/><rect x="2" y="35" width="196" height="5"/><rect x="118" y="19" width="15" height="16"/><rect x="136" y="24" width="9" height="11"/><rect x="124" y="7" width="2" height="12"/><rect x="24" y="31" width="10" height="4" rx="1"/><rect x="40" y="31" width="10" height="4" rx="1"/><rect x="56" y="31" width="10" height="4" rx="1"/>',
battleship:'<path d="M3 43h194l-10 11H17z"/><path d="M40 43v-4h112v4z"/><path d="M86 39l3-29h9l3 29z"/><rect x="82" y="20" width="23" height="3"/><rect x="108" y="22" width="11" height="17"/><rect x="126" y="20" width="3" height="19"/><rect x="48" y="33" width="17" height="6" rx="1"/><path d="M48 34l-20-3v2l20 3z"/><rect x="66" y="27" width="15" height="6" rx="1"/><path d="M66 28l-19-3v2l19 3z"/><rect x="137" y="33" width="17" height="6" rx="1"/><path d="M154 34l20-3v2l-20 3z"/>',
cruiser:'<path d="M3 45h194l-9 9H15z"/><path d="M46 45v-4h100v4z"/><path d="M84 41l2-21h10l2 21z"/><path d="M102 41l3-15h8l1 15z"/><path d="M118 41l2-12h7l1 12z"/><rect x="132" y="24" width="2" height="17"/><rect x="52" y="36" width="12" height="5" rx="1"/><path d="M52 37l-15-2v2l15 2z"/><rect x="66" y="31" width="11" height="5" rx="1"/><path d="M66 32l-14-2v2l14 2z"/><rect x="138" y="36" width="12" height="5" rx="1"/><path d="M150 37l15-2v2l-15 2z"/>',
destroyer:'<path d="M3 47h194l-8 7H13z"/><path d="M60 47v-3h78v3z"/><path d="M80 44l1-15h10l1 15z"/><path d="M98 44l2-11h7l1 11z"/><path d="M114 44l2-10h6l1 10z"/><rect x="85" y="17" width="2" height="12"/><rect x="52" y="40" width="9" height="4" rx="1"/><path d="M52 41l-12-1v2l12 1z"/><rect x="142" y="40" width="9" height="4" rx="1"/><path d="M151 41l12-1v2l-12 1z"/>',
submarine:'<path d="M4 46q16-9 56-9h92q32 2 44 9q-12 7-44 7H50q-30 0-46-7z"/><path d="M88 37v-12h24v12z"/><rect x="98" y="12" width="2" height="13"/><rect x="104" y="17" width="2" height="8"/><path d="M190 40l8-4v20l-8-4z"/>'
};
var WART={
single:'<path d="M50 6q4 4 4 14v36l2 14h-12l2-14V20q0-10 4-14z"/><path d="M8 30l42-6 42 6v7l-42 3-42-3z"/><path d="M34 66l16-3 16 3v5l-16 1-16-1z"/><circle cx="50" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1"/>',
twin:'<path d="M50 4q4 4 4 12v44l2 12h-12l2-12V16q0-8 4-12z"/><path d="M2 30l48-5 48 5v8l-48 3-48-3z"/><rect x="26" y="18" width="7" height="22" rx="3"/><rect x="67" y="18" width="7" height="22" rx="3"/><path d="M32 68l18-3 18 3v5l-18 1-18-1z"/>',
four:'<path d="M50 2q4 4 4 12v48l2 12h-12l2-12V14q0-8 4-12z"/><path d="M0 31l50-6 50 6v8l-50 3-50-3z"/><rect x="14" y="21" width="6" height="18" rx="3"/><rect x="30" y="19" width="6" height="20" rx="3"/><rect x="64" y="19" width="6" height="20" rx="3"/><rect x="80" y="21" width="6" height="18" rx="3"/><path d="M30 70l20-3 20 3v5l-20 1-20-1z"/>',
p38:'<path d="M4 30l46-4 46 4v7l-46 3-46-3z"/><path d="M50 14q5 4 5 12v14h-10V26q0-8 5-12z"/><path d="M30 12q3 3 3 8v48h-6V20q0-5 3-8z"/><path d="M70 12q3 3 3 8v48h-6V20q0-5 3-8z"/><rect x="24" y="64" width="52" height="5"/>',
boat:'<path d="M50 2q6 5 6 14v44l2 12h-16l2-12V16q0-9 6-14z"/><path d="M0 29l50-5 50 5v8l-50 3-50-3z"/><rect x="14" y="19" width="6" height="18" rx="3"/><rect x="30" y="17" width="6" height="20" rx="3"/><rect x="64" y="17" width="6" height="20" rx="3"/><rect x="80" y="19" width="6" height="18" rx="3"/><path d="M30 70l20-3 20 3v5l-20 1-20-1z"/><rect x="6" y="38" width="4" height="8" rx="2"/><rect x="90" y="38" width="4" height="8" rx="2"/>',
torpedo:'<path d="M6 40q6-7 16-7h56q8 0 12 7q-4 7-12 7H22q-10 0-16-7z"/><path d="M88 30l8 4v12l-8 4z"/><rect x="26" y="33" width="2" height="14" fill="var(--surface)"/>',
tank:'<path d="M10 52q-6 0-6 7t6 7h80q6 0 6-7t-6-7z"/><path d="M16 50l6-10h50l8 10z"/><path d="M34 40l3-12h26l4 12z"/><rect x="62" y="31" width="34" height="4"/><circle cx="20" cy="59" r="4" fill="var(--surface)"/><circle cx="36" cy="59" r="4" fill="var(--surface)"/><circle cx="52" cy="59" r="4" fill="var(--surface)"/><circle cx="68" cy="59" r="4" fill="var(--surface)"/><circle cx="84" cy="59" r="4" fill="var(--surface)"/>',
craft:'<path d="M6 44h78l10-14h4l-8 34H14z"/><rect x="20" y="34" width="50" height="10"/><rect x="58" y="24" width="10" height="10"/>',
radar:'<rect x="48" y="38" width="4" height="34"/><path d="M30 72h40v4H30z"/><path d="M22 10q28 6 56 0v26q-28 6-56 0z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M36 14v24M50 15v24M64 14v24M24 24h52" stroke="currentColor" stroke-width="2"/>',
shell:'<path d="M50 6q12 14 12 30v36H38V36q0-16 12-30z"/><rect x="38" y="52" width="24" height="3" fill="var(--surface)"/><path d="M20 20q-8 10 0 20M12 14q-13 16 0 32M80 20q8 10 0 20M88 14q13 16 0 32" fill="none" stroke="currentColor" stroke-width="2.5"/>',
flame:'<path d="M50 4q4 16 16 26q12 12 8 28q-4 16-24 18q-20-2-24-18q-3-12 6-22q2 10 8 12q-2-22 10-44z"/><path d="M50 44q8 8 8 16q0 9-8 10q-8-1-8-10q0-8 8-16z" fill="var(--surface)"/>',
rifle:'<path d="M2 46l22-8h30l40-6v4l-36 8v4H30l-24 8z"/><rect x="40" y="46" width="6" height="12" rx="1"/><rect x="88" y="29" width="10" height="3"/>',
cipher:'<rect x="12" y="14" width="76" height="52" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="28" cy="30" r="5"/><circle cx="44" cy="30" r="5"/><circle cx="60" cy="30" r="5"/><circle cx="76" cy="30" r="5"/><rect x="22" y="44" width="8" height="6"/><rect x="34" y="44" width="8" height="6"/><rect x="46" y="44" width="8" height="6"/><rect x="58" y="44" width="8" height="6"/><rect x="70" y="44" width="8" height="6"/><rect x="28" y="54" width="44" height="5"/>',
bomb:'<path d="M50 78q-16-10-16-34q0-18 16-26q16 8 16 26q0 24-16 34z"/><path d="M38 20l-6-14h36l-6 14z"/><rect x="47" y="4" width="6" height="14" fill="var(--surface)"/>'
};
var WKIND={zero:'single',kate:'single',val:'single',shiden:'single',ohka:'single',wildcat:'single',hellcat:'single',corsair:'single',dauntless:'single',avenger:'single',p40:'single',betty:'twin',b25:'twin',b17:'four',b29:'four',p38:'p38',emily:'boat',kaiten:'torpedo',longlance:'torpedo',type91:'torpedo',mk14:'torpedo',chiha:'tank',lvt:'craft',higgins:'craft',radar:'radar',vt:'shell',flame:'flame',garand:'rifle',purple:'cipher',codetalker:'cipher',abomb:'bomb'};
function shipKind(o){var k=o.kz||o.k;return /航空母舰/.test(k)?'carrier':/战列|铁甲|海防/.test(k)?'battleship':/巡/.test(k)?'cruiser':/潜水/.test(k)?'submarine':'destroyer'}
function artSvg(o){
  if(o.t==='s')return '<svg viewBox="0 0 200 60" fill="currentColor" aria-hidden="true">'+SHIPART[shipKind(o)]+'</svg>';
  if(o.t==='w'){var k=WKIND[o.id];return k?'<svg viewBox="0 0 100 80" fill="currentColor" aria-hidden="true">'+WART[k]+'</svg>':''}
  return '';
}
function photoBlock(o){var p=typeof PH!=='undefined'&&PH[o.t+':'+o.id];if(!p)return '';
  return '<figure class="photo '+o.t+'ph"><img src="'+(/^(https?:)?\//.test(p[0])?p[0]:BASE+p[0])+'" width="'+p[1]+'" height="'+p[2]+'" alt="'+o.n+'" loading="lazy"><figcaption>'+tr('图：')+'<a href="'+p[5]+'" target="_blank" rel="noopener">'+(LANG!=='en'&&p[3]==='Unknown author'?'作者不详':p[3])+'</a> · '+(LANG!=='en'&&/^Public domain$/i.test(p[4])?'公有领域':p[4])+'</figcaption></figure>'}
function artBlock(o){var ph=photoBlock(o);if(ph)return ph;var a=artSvg(o);return a?'<figure class="art '+o.t+'art" style="color:var(--'+o.col+')">'+a+'<figcaption>'+(o.t==='s'?tr('舰种示意图，不是该舰的照片'):tr('类别示意图，不是实物照片'))+'</figcaption></figure>':''}
function locBlock(id){
  var c=LL[id];if(!c)return '';
  var q=px(c[0],c[1]),w=44*MP.k,h=28*MP.k;
  return '<figure class="art loc"><svg viewBox="'+(q[0]-w/2).toFixed(1)+' '+(q[1]-h/2).toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1)+'" aria-hidden="true"><rect class="tm-sea" x="-200" y="-200" width="1400" height="1000"/><use href="#tmLand" class="tm-land"/><use href="#tmLand" class="tm-coast" stroke-width="0.8"/><circle cx="'+q[0]+'" cy="'+q[1]+'" r="20" fill="none" stroke="var(--accent)" stroke-width="3" opacity=".5"/><rect class="evr" x="'+(q[0]-7)+'" y="'+(q[1]-7)+'" width="14" height="14" transform="rotate(45 '+q[0]+' '+q[1]+tr(')"/></svg><figcaption>位置示意</figcaption></figure>');
}
function rows(title,t,list){
  if(!list.length)return '';
  return '<section><h3>'+title+' '+list.length+'</h3><div class="rows">'+list.map(function(x){var o=ent(t,x.id);
    return '<button data-t="'+t+'" data-id="'+o.id+'">'+icon(o)+'<span><b>'+o.n+'</b><i>'+o.sub+'</i></span>'+(x.note?'<span class="l">'+x.note+'</span>':'')+'</button>'}).join('')+'</div></section>';
}
function anec(o){var a=X[o.t+':'+o.id];return a?tr('<section><h3>轶事</h3><ul class="anec">')+a.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul></section>':''}
function mergeExp(o){var a=BKX[o.id];if(!a)return o.x;
  function key(t,head){var m=(head?t.slice(0,16):t).match(/(18[6-9]\d|19\d\d)(?:\.(\d{1,2})| 年 (\d{1,2}) 月)?/);return m?(+m[1])*100+(+(m[2]||m[3]||0)):-1}
  var Z=window.ZH_EXP,za=(Z&&Z.bkx[o.id])||a,zx=(Z&&Z.px[o.id])||o.x;
  var out=[],last=0,i,front=0;
  for(i=0;i<o.x.length;i++){var k=key(zx[i]||o.x[i],true),u=k<0;if(u)k=last;last=k;out.push({t:o.x[i],k:k,u:u})}
  for(i=0;i<a.length;i++){var id=o.id+'#'+i;if(BKD[id]||/^1905 年以少尉候补生/.test(za[i]||a[i]))continue;
    var k2=(id in BKH)?BKH[id]:key(za[i]||a[i],false);if(k2<0)k2=999999;var e={t:a[i],k:k2},pos;
    if(k2===0){pos=front++}else{pos=front;for(var j=0;j<out.length;j++){if(!out[j].u&&out[j].k<=k2)pos=Math.max(pos,j+1)}}
    out.splice(pos,0,e)}
  return out.map(function(e){return e.t})}
function sec(t,body){return body?'<section><h3>'+t+'</h3><p>'+body+'</p></section>':''}
// 事件要览：地点、交战各方（指挥、兵力、损失）、结果、影响，见 js/data/event_details.js
function kv(rows){rows=rows.filter(function(r){return r[1]});return rows.length?'<dl class="kv">'+rows.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>'}).join('')+'</dl>':''}
function evBrief(o){var d=typeof ED!=='undefined'&&ED[o.id];if(!d)return '';
  var h=kv([[tr('地点'),d.p],[tr('参与'),d.w]]);
  if(d.s)h+='<div class="sides">'+d.s.map(function(x){return '<div class="side"><b>'+x[0]+'</b>'+kv([[tr('指挥'),x[1]],[tr('兵力'),x[2]],[tr('损失'),x[3]]])+'</div>'}).join('')+'</div>';
  return h?tr('<section><h3>要览</h3>')+h+'</section>':''}
// 人物履历要览：出生、学历、军衔与要职、结局，见 js/data/people_details.js
function pBrief(o){var d=typeof PD!=='undefined'&&PD[o.id];if(!d)return '';var h=kv([[tr('出生'),d.b],[tr('学历'),d.s],[tr('军衔与要职'),d.k],[tr('结局'),d.f]]);return h?tr('<section><h3>履历要览</h3>')+h+'</section>':''}
// 人物补充：最艰难的抉择 HC、战争之外 LF、师友与对手 FR、1945 年以后 AF，见 js/data/people_more.js；文字里可写 {p:id|文字} 链接
function pMore(o){if(typeof HC==='undefined')return '';var h='';[[HC,'最艰难的抉择'],[LF,'战争之外'],[FR,'师友与对手'],[AF,'1945 年以后']].forEach(function(x){var t=x[0]&&x[0][o.id];if(t)h+=sec(tr(x[1]),baRef(t).split('\n').join('</p><p>'))});return h}
// 部队要览：编成、驻地、历任主官、编制、结局，见 js/data/unit_details.js
function uBrief(o){var d=typeof UD!=='undefined'&&UD[o.id];if(!d)return '';var h=kv([[tr('编成'),d.f],[tr('驻地'),d.h],[tr('历任主官'),d.k],[tr('编制'),d.x],[tr('结局'),d.e]]);return h?tr('<section><h3>部队要览</h3>')+h+'</section>':''}
// 舰船要览：建造、性能、舰长、残骸与纪念，见 js/data/ship_details.js
function sBrief(o){var d=typeof SD!=='undefined'&&SD[o.id];if(!d)return '';var h=kv([[tr('建造'),d.b],[tr('性能'),d.d],[tr('舰长'),d.k],[tr('残骸与纪念'),d.w]]);return h?tr('<section><h3>舰船要览</h3>')+h+'</section>':''}
// 装备要览：研制与服役、性能、产量、使用者、主要战绩、结局与影响，见 js/data/weapon_details.js
function wBrief(o){var d=typeof WD!=='undefined'&&WD[o.id];if(!d)return '';var h=kv([[tr('研制与服役'),d.m],[tr('性能'),d.d],[tr('产量'),d.n],[tr('使用者'),d.u],[tr('主要战绩'),d.x],[tr('结局与影响'),d.f]]);return h?tr('<section><h3>装备要览</h3>')+h+'</section>':''}
// 详细战斗经过：BA[id] = [[时间, 阶段标题, [段落…]], …]；有 BM[id] 的另在上方画战斗示意图（js/battlemap.js）；段落里可写 {p:id|文字}、{s:id|文字}、{u:id|文字}、{e:id|文字} 链接到条目
function baRef(t){return t.replace(/\{([pseuw]):([a-z0-9_]+)\|([^}]+)\}/g,function(m,k,id,x){return MAPS[k]&&MAPS[k][id]?'<a class="ref" href="#" data-t="'+k+'" data-id="'+id+'">'+x+'</a>':x})}
function baBlock(a,id){return tr('<section class="ba"><div class="bahead"><h3>经过</h3><button type="button" class="baall">全部展开</button></div>')+(typeof BM!=='undefined'&&BM[id]?'<div class="bm" data-bm="'+id+'"></div>':'')+a.map(function(x,i){return '<details class="ph"'+(i===0?' open':'')+'><summary>'+(x[0]?'<time>'+x[0]+'</time>':'')+'<b>'+x[1]+'</b></summary>'+x[2].map(function(t){return '<p>'+baRef(t)+'</p>'}).join('')+'</details>'}).join('')+'</section>'}
function evAfter(o){var d=typeof ED!=='undefined'&&ED[o.id];return d?sec(tr('结果'),d.r)+sec(tr('影响'),d.c):''}
function renderDetail(){
  var h='',o=ent(sel.t,sel.id),l=lk(sel.t,sel.id);
  if(!READY){$('#detail').innerHTML='<div><h2>'+o.n+'</h2></div><p class="loading">'+(LANG==='en'?'Loading…':'正在载入…')+'</p>';$('#back').disabled=!hist.length;return}
  if(sel.t==='p'){
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill '+o.g+'">'+G[o.g]+'</span><span>'+o.y+'</span><span>'+o.r+'</span></div></div>';
    h+=photoBlock(o);
    h+=sec(tr('简介'),[o.b,M[o.id]].filter(Boolean).join(LANG==='en'?' ':''))+pBrief(o)+sec(tr('性格'),o.c)+anec(o);
    var qs=(Q[o.id]||[]).concat(typeof QX!=='undefined'&&QX[o.id]||[]);
    if(qs.length)h+=tr('<section><h3>言论</h3><div class="qs">')+qs.map(function(q){return '<figure><blockquote>'+q[0]+'</blockquote><figcaption>'+q[1]+'</figcaption></figure>'}).join('')+'</div></section>';
    h+=pMore(o);
    if(typeof EV!=='undefined'&&EV[o.id])h+=sec(tr('评价'),EV[o.id]);
    h+=tr('<section><h3>经历</h3><ol class="exp">')+mergeExp(o).map(function(s){return '<li>'+baRef(s)+'</li>'}).join('')+'</ol></section>';
    h+=rows(tr('相关事件'),'e',l.e)+rows(tr('相关舰船'),'s',l.s)+rows(tr('相关部队'),'u',l.u)+rows(tr('相关装备'),'w',l.w);
    h+=rows(tr('相关人物'),'p',rel[o.id].slice().sort(function(a,b){return gi(a.o)-gi(b.o)}).map(function(r){return {id:r.o,note:r.l}}));
  }else if(sel.t==='e'){
    h+='<div><h2>'+o.n+tr('</h2><div class="meta"><span class="pill evp">事件</span><span>')+o.d+'</span></div></div>';
    h+=locBlock(o.id);
    h+=sec(tr('概要'),o.s)+evBrief(o);
    if(typeof BA!=='undefined'&&BA[o.id])h+=baBlock(BA[o.id],o.id);
    else if(C[o.id])h+=tr('<section><h3>经过</h3><ol class="steps">')+C[o.id].map(function(c){return '<li><b>'+c[0]+'</b><span>'+c[1]+'</span></li>'}).join('')+'</ol></section>';
    h+=evAfter(o);
    h+=anec(o);
    h+=rows(tr('相关人物'),'p',l.p)+rows(tr('参战舰船'),'s',l.s)+rows(tr('参战部队'),'u',l.u)+rows(tr('相关装备'),'w',l.w);
  }else if(sel.t==='s'){
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill '+o.col+'">'+NAT[o.g][0]+'</span><span>'+o.k+'</span><span>'+o.y+tr(' 年服役</span></div></div>');
    h+=artBlock(o);
    h+=sec(tr('简介'),o.b)+sBrief(o)+sec(tr('结局'),o.f)+anec(o)+rows(tr('所属部队'),'u',l.u)+rows(tr('参加的战斗'),'e',l.e)+rows(tr('相关人物'),'p',l.p);
  }else if(sel.t==='w'){
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill '+o.col+'">'+NAT[o.g][0]+'</span><span>'+o.k+'</span><span>'+o.y+tr(' 年起</span></div></div>');
    h+=artBlock(o);
    h+=sec(tr('简介'),o.b)+wBrief(o)+anec(o)+rows(tr('用在哪些战斗'),'e',l.e)+rows(tr('相关人物'),'p',l.p);
  }else{
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill '+o.col+'">'+G[o.g]+'</span><span>'+o.k+'</span></div></div>';
    h+=sec(tr('简介'),o.b)+uBrief(o)+anec(o)+rows(tr('参加的战斗'),'e',l.e)+rows(tr('相关人物'),'p',l.p)+rows(tr('所属舰只'),'s',l.s);
  }
  $('#detail').innerHTML=h;
  if(window.BMAP)BMAP.mount($('#detail'));
  $('#back').disabled=!hist.length;
}
function card(o){var a=(o.t==='s'||o.t==='w')?artSvg(o):'';return '<button data-t="'+o.t+'" data-id="'+o.id+'" style="border-left-color:var(--'+o.col+')">'+(a?'<span class="mini '+o.t+'art" style="color:var(--'+o.col+')">'+a+'</span>':'')+'<b>'+o.n+'</b><span>'+o.sub+'</span></button>'}
function grp(title,cls,items){return items.length?'<div class="grp"><h3><span class="dot '+cls+'"></span>'+title+' '+items.length+'</h3><div class="pgrid">'+items.map(card).join('')+'</div></div>':''}
function renderLists(){
  $('#legend').innerHTML=tr('<span><span class="dot jn"></span>人物（按阵营着色）</span><span><span class="dia"></span>事件</span><span><span class="shp jn"></span>舰船</span><span><span class="sq ja"></span>部队</span><span><span class="tri us"></span>装备</span>');
  $('#pf').innerHTML='<button data-g="all" aria-pressed="'+(pfil==='all')+tr('">全部 ')+P.length+'</button>'+ORDER.map(function(g){var c=P.filter(function(a){return a[2]===g}).length;return '<button data-g="'+g+'" aria-pressed="'+(pfil===g)+'">'+G[g]+' '+c+'</button>'}).join('');
  $('#plist').innerHTML=ORDER.filter(function(g){return pfil==='all'||pfil===g}).map(function(g){return grp(G[g],g,P.filter(function(a){return a[2]===g}).map(function(a){return PM[a[0]]}))}).join('');
  $('#elist').innerHTML=E.map(function(a){return '<button data-t="e" data-id="'+a[0]+'"><time>'+a[3]+(typeof BA!=='undefined'&&BA[a[0]]?tr(' · 详细战斗经过'):C[a[0]]?tr(' · 有详细经过'):'')+'</time><b>'+a[2]+'</b><span>'+a[4]+'</span></button>'}).join('');
  $('#slist').innerHTML=['j','u','b','c'].map(function(nt){var all=S.filter(function(a){return a[2]===nt}).map(function(a){return SM[a[0]]});
    var kinds=[[tr('航空母舰'),function(o){return /航空母舰/.test(o.kz)}],[tr('战列舰、铁甲舰'),function(o){return /战列|铁甲|海防/.test(o.kz)}],[tr('重巡洋舰'),function(o){return /重巡/.test(o.kz)}],[tr('轻巡洋舰及早期巡洋舰'),function(o){return /轻巡|练习巡|^巡洋舰$/.test(o.kz)}],[tr('驱逐舰'),function(o){return /驱逐/.test(o.kz)&&!/舰级/.test(o.k)}],[tr('驱逐舰各舰级'),function(o){return /舰级/.test(o.kz)}],[tr('潜艇'),function(o){return /潜水/.test(o.kz)}]];
    return kinds.map(function(k){return grp(NAT[nt][0]+' · '+k[0],NAT[nt][1],all.filter(k[1]))}).join('')}).join('');
  $('#ulist').innerHTML=['jn','ja','us','cn','al'].map(function(g){return grp(G[g],g,U.filter(function(a){return a[2]===g}).map(function(a){return UM[a[0]]}))}).join('');
  $('#wlist').innerHTML=['j','u'].map(function(nt){return grp(NAT[nt][0],NAT[nt][1],W.filter(function(a){return a[2]===nt}).map(function(a){return WM[a[0]]}))}).join('');
  function offs(list){return '<div class="ogrid">'+list.map(function(o){return '<div class="off"><h3>'+o[0]+'</h3><p>'+(o[1]||tr('1931–1945 历任'))+'</p><div class="rows">'+o[2].map(function(r){var q=PM[r[0]],nt=r[2]?'<i>'+r[2]+'</i>':'';
    return q?'<button data-t="p" data-id="'+q.id+'"><time>'+r[1]+'</time><span><span class="dot '+q.g+'"></span><b>'+q.n+'</b>'+nt+'</span></button>':'<div><time>'+r[1]+'</time><span class="plain">'+r[0]+nt+'</span></div>'}).join('')+'</div></div>'}).join('')+'</div>'}
  $('#olist').innerHTML=tr('<h2 class="oh">日本</h2>')+offs(O.filter(function(o){return o[3]!=='us'}))+tr('<h2 class="oh">美国</h2>')+offs(O.filter(function(o){return o[3]==='us'}));
}
var TABS=['graph','people','events','map','ships','weapons','units','offices','stats','about'],tab='graph';
function setTab(t){
  tab=t;
  document.querySelectorAll('.tabs button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.tab===t)});
  TABS.forEach(function(v){$('#v-'+v).classList.toggle('on',v===t)});
  if(t==='graph')renderGraph();
  if(t==='map'){if(window.renderMap)window.renderMap();else $('#v-map').innerHTML='<p class="loading">'+(LANG==='en'?'Loading the map…':'正在载入地图…')+'</p>'}
  if(t==='stats'){if(window.renderStats)window.renderStats();else $('#v-stats').innerHTML='<p class="loading">'+(LANG==='en'?'Loading…':'正在载入…')+'</p>'}
  if(t==='about'&&window.renderAbout)window.renderAbout($('#v-about'));
}
var MP={x0:70,x1:210,y0:-21,y1:58,k:6.4};
function px(lon,lat){return [+((lon-MP.x0)*MP.k).toFixed(1),+((MP.y1-lat)*MP.k).toFixed(1)]}
// 地图页（时间轴地图）在 js/timemap.js 里
function go(t,id,nopush,nourl){
  if(!MAPS[t]||!ent(t,id))return;
  if(!nopush&&(sel.t!==t||sel.id!==id))hist.push(sel);
  sel={t:t,id:id};setTab('graph');renderDetail();
  if(!nourl)setUrl(false);
  try{window.scrollTo({top:0,behavior:'smooth'})}catch(e){window.scrollTo(0,0)}
}
// 地址：每个条目一个地址，/p/人物、/e/事件、/s/舰船、/u/部队、/w/装备；栏目 /people、/map、/about 等；默认中文，英文版前面加 /en（见 js/i18n.js 的 langPath）。
// 部署时 tools/build_site.js 为每个地址生成一个 HTML 文件，带各自的标题、简介和预览图，贴到 Reddit、Discord 等处会显示预览。
var SITE=LANG==='en'?'Pacific War Atlas':'太平洋战争人物图谱',TABNAME={people:'人物',events:'事件',map:'地图',ships:'舰船',weapons:'装备',units:'部队',offices:'职位',stats:'数字',about:'关于本站'},
  TABNAME_EN={people:'People',events:'Events',map:'Map',ships:'Ships',weapons:'Weapons',units:'Units',offices:'Posts',stats:'Numbers',about:'About'},atRoot=true;
function curPath(){return tab==='graph'?(atRoot?'/':'/'+sel.t+'/'+sel.id):'/'+tab}
function setUrl(replace){
  if(tab!=='graph'||!replace)atRoot=false;
  var p=langPath(LANG,curPath());
  document.title=tab==='graph'?(atRoot?SITE:ent(sel.t,sel.id).n+' · '+SITE):(LANG==='en'?TABNAME_EN:TABNAME)[tab]+' · '+SITE;
  if(!history.pushState||location.protocol==='file:')return;
  try{if(replace)history.replaceState({},'',p+location.hash);else if(location.pathname!==p)history.pushState({},'',p)}catch(e){}
}
function parsePath(p){
  var a=(p||'/').replace(/^\/(en|zh)(?=\/|$)/,'').replace(/\.html$/,'').split('/').filter(Boolean);
  if(a.length===2&&MAPS[a[0]]&&ent(a[0],a[1]))return {t:a[0],id:a[1]};
  if(a.length===1&&TABS.indexOf(a[0])>0)return {tab:a[0]};
  if(a.length===1&&a[0]==='index')return {};
  return a.length?{bad:1}:{};
}
function route(r){
  if(r.t){atRoot=false;go(r.t,r.id,false,true)}
  else if(r.tab){setTab(r.tab);try{window.scrollTo(0,0)}catch(e){}}
  else{atRoot=true;setTab('graph');renderDetail()}
}
window.addEventListener('popstate',function(){var r=parsePath(location.pathname);route(r);setUrl(true)});
document.addEventListener('click',function(ev){
  var ba=ev.target.closest('.baall');if(ba){var ds=ba.closest('.ba').querySelectorAll('details'),op=ba.textContent===tr('全部展开');ds.forEach(function(d){d.open=op});ba.textContent=op?tr('全部收起'):tr('全部展开');return}
  var el=ev.target.closest('[data-t][data-id]');
  if(el){if(el.tagName==='A')ev.preventDefault();go(el.dataset.t,el.dataset.id);$('#res').classList.remove('on');return}
  var nv=ev.target.closest('[data-nav]');if(nv){if(ev.metaKey||ev.ctrlKey||ev.shiftKey)return;ev.preventDefault();setTab(nv.dataset.nav);setUrl(false);try{window.scrollTo(0,0)}catch(e){}return}
  var tb=ev.target.closest('.tabs button');if(tb){setTab(tb.dataset.tab);setUrl(false);return}
  var fb=ev.target.closest('#pf button');if(fb){pfil=fb.dataset.g;renderLists();return}
  if(!ev.target.closest('.search'))$('#res').classList.remove('on');
});
document.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){var el=ev.target.closest('svg [data-id]');if(el){ev.preventDefault();go(el.dataset.t,el.dataset.id)}}});
$('#back').addEventListener('click',function(){var s=hist.pop();if(s)go(s.t,s.id,true)});
// 搜索：不分大小写，忽略空格和标点；中英文名都能搜（中文版用 js/data/en/names.js 的英文名，英文版用各行保存的中文原文 r.zh）；名字开头匹配的排前面
function norm(x){return String(x||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[\s\-–—_'’‘"“”·・.,，。、:：;；()（）《》〈〉「」『』!！?？]/g,'')}
var SIDX=null;
function searchIndex(){
  if(SIDX)return SIDX;SIDX=[];
  function add(t,arr,nameIdx,subIdx){arr.forEach(function(a){var o=ent(t,a[0]);if(!o)return;var z=a.zh||a,names=[],subs=[];
    nameIdx.forEach(function(k){names.push(a[k],z[k])});subIdx.forEach(function(k){subs.push(a[k],z[k])});
    var en=typeof NAMES_EN!=='undefined'&&NAMES_EN[t+':'+a[0]];if(en)names=names.concat(en);
    var words=[];names.forEach(function(x){String(x||'').split(/[\s\-–—·・()（）\/]+/).forEach(function(w){w=norm(w);if(w)words.push(w)})});
    SIDX.push({o:o,n:names.map(norm).filter(Boolean),w:words,s:subs.map(norm).filter(Boolean),r:{p:0,e:1,s:2,u:3,w:4}[t]})})}
  add('e',E,[1,2],[4]);add('p',P,[1],[4]);add('s',S,[1],[3]);add('u',U,[1],[3]);add('w',W,[1],[3]);
  return SIDX;
}
$('#q').addEventListener('input',function(){
  var q=norm(this.value),box=$('#res');if(!q){box.classList.remove('on');return}
  var hits=[];
  searchIndex().forEach(function(x){var sc=9;
    x.n.forEach(function(n){if(n===q)sc=Math.min(sc,0);else if(n.indexOf(q)===0)sc=Math.min(sc,1);else if(n.indexOf(q)>0)sc=Math.min(sc,2)});
    if(sc>1&&x.w.some(function(w){return w.indexOf(q)===0}))sc=1;
    if(sc===9&&q.length>1&&x.s.some(function(n){return n.indexOf(q)>=0}))sc=3;
    if(sc<9)hits.push([sc,x.r,x.o])});
  hits.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
  box.innerHTML=hits.slice(0,30).map(function(h){var o=h[2];return '<button data-t="'+o.t+'" data-id="'+o.id+'">'+icon(o)+'<b>'+o.n+'</b><em>'+o.sub+'</em></button>'}).join('')||tr('<button disabled>没有找到，换个名字试试</button>');
  box.classList.add('on');
});
var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(renderGraph,120)});
// 第二批脚本（见 index.html 的 REST）：并行下载、按顺序执行；全部到齐后补画详情、列表和当前栏目
function loadAll(list,cb){var n=list.length;if(!n)return cb();list.forEach(function(src){var s=document.createElement('script');s.src=src;s.async=false;s.onload=s.onerror=function(){if(--n===0)cb()};document.body.appendChild(s)})}
function loadRest(){
  var R=window.REST||{data:[],en:[],ui:[]};
  loadAll(R.data.concat(LANG==='en'?R.en:[]),function(){
    applyEN(EN_REST);
    loadAll(R.ui,function(){
      READY=true;renderLists();renderDetail();
      if(tab==='map'||tab==='stats'||tab==='about')setTab(tab);
    });
  });
}
var first=parsePath(location.pathname);
renderLists();
if(first.t){sel={t:first.t,id:first.id};atRoot=false}
if(first.tab)setTab(first.tab);else renderGraph();
renderDetail();setUrl(true);
loadRest();
})();
