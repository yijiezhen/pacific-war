// 页面逻辑：读取 js/data/ 下的全局数据，渲染图谱、列表与地图
(function(){
var $=function(s){return document.querySelector(s)};
var ORDER=['jn','ja','jp','cn','us','al'];
var NAT={j:['日本','jn'],u:['美国','us'],b:['英国','al'],c:['中国','cn']};
var PM={},EM={},SM={},UM={},rel={},pair={},L={p:{},e:{},s:{},u:{},w:{}};
function lk(t,id){return L[t][id]||(L[t][id]={p:[],e:[],s:[],u:[],w:[]})}
function link(t1,i1,t2,i2,note){lk(t1,i1)[t2].push({id:i2,note:note});lk(t2,i2)[t1].push({id:i1,note:note})}
function sp(s){var i=s.indexOf('|');return i<0?[s,'']:[s.slice(0,i),s.slice(i+1)]}
P.forEach(function(a){PM[a[0]]={t:'p',id:a[0],n:a[1],g:a[2],y:a[3],r:a[4],b:a[5],c:a[6],x:a[7],col:a[2],sub:a[4]};rel[a[0]]=[]});
E.forEach(function(a){EM[a[0]]={t:'e',id:a[0],k:a[1],n:a[2],d:a[3],s:a[4],sub:a[3]};a[5].forEach(function(s){var x=sp(s);if(PM[x[0]])link('e',a[0],'p',x[0],x[1])})});
S.forEach(function(a){SM[a[0]]={t:'s',id:a[0],n:a[1],g:a[2],k:a[3],y:a[4],b:a[5],f:a[6],col:NAT[a[2]][1],sub:a[3]};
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

var sel={t:'p',id:'yamamoto'},hist=[],pfil='all';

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
  var xs=x.toFixed(1),ys=y.toFixed(1),shape,ly,label=o.t==='e'?o.k:o.n;
  if(label.length>8&&!c)label=label.slice(0,7)+'…';
  if(o.t==='p'){shape='<circle cx="'+xs+'" cy="'+ys+'" r="'+r+'" style="fill:var(--'+o.col+')"/><text class="ini" x="'+xs+'" y="'+(y+r*0.36).toFixed(1)+'" text-anchor="middle" font-size="'+Math.round(r*0.95)+'">'+o.n.charAt(0)+'</text>';ly=y+r+fs+1}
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
function shipKind(o){return /航空母舰/.test(o.k)?'carrier':/战列|铁甲|海防/.test(o.k)?'battleship':/巡/.test(o.k)?'cruiser':/潜水/.test(o.k)?'submarine':'destroyer'}
function artSvg(o){
  if(o.t==='s')return '<svg viewBox="0 0 200 60" fill="currentColor" aria-hidden="true">'+SHIPART[shipKind(o)]+'</svg>';
  if(o.t==='w'){var k=WKIND[o.id];return k?'<svg viewBox="0 0 100 80" fill="currentColor" aria-hidden="true">'+WART[k]+'</svg>':''}
  return '';
}
function artBlock(o){var a=artSvg(o);return a?'<figure class="art '+o.t+'art" style="color:var(--'+o.col+')">'+a+'<figcaption>'+(o.t==='s'?'舰种示意图，不是该舰的照片':'类别示意图，不是实物照片')+'</figcaption></figure>':''}
function locBlock(id){
  var c=LL[id];if(!c)return '';
  var Wd=(MP.x1-MP.x0)*MP.k,Hd=(MP.y1-MP.y0)*MP.k,q=px(c[0],c[1]),o='';
  LAND.forEach(function(pl){o+='<polygon class="land" points="'+pl.map(function(v){return px(v[0],v[1]).join(',')}).join(' ')+'"/>'});
  o+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="26" fill="none" stroke="var(--accent)" stroke-width="3" opacity=".5"/><rect class="evr" x="'+(q[0]-9)+'" y="'+(q[1]-9)+'" width="18" height="18" transform="rotate(45 '+q[0]+' '+q[1]+')"/>';
  return '<figure class="art loc"><svg viewBox="0 0 '+Wd+' '+Hd+'" aria-hidden="true">'+o+'</svg><figcaption>位置示意</figcaption></figure>';
}
function rows(title,t,list){
  if(!list.length)return '';
  return '<section><h3>'+title+' '+list.length+'</h3><div class="rows">'+list.map(function(x){var o=ent(t,x.id);
    return '<button data-t="'+t+'" data-id="'+o.id+'">'+icon(o)+'<span><b>'+o.n+'</b><i>'+o.sub+'</i></span>'+(x.note?'<span class="l">'+x.note+'</span>':'')+'</button>'}).join('')+'</div></section>';
}
function anec(o){var a=X[o.t+':'+o.id];return a?'<section><h3>轶事</h3><ul class="anec">'+a.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul></section>':''}
function mergeExp(o){var a=BKX[o.id];if(!a)return o.x;
  function key(t,head){var m=(head?t.slice(0,16):t).match(/(18[6-9]\d|19\d\d)(?:\.(\d{1,2})| 年 (\d{1,2}) 月)?/);return m?(+m[1])*100+(+(m[2]||m[3]||0)):-1}
  var out=[],last=0,i,front=0;
  for(i=0;i<o.x.length;i++){var k=key(o.x[i],true),u=k<0;if(u)k=last;last=k;out.push({t:o.x[i],k:k,u:u})}
  for(i=0;i<a.length;i++){var id=o.id+'#'+i;if(BKD[id]||/^1905 年以少尉候补生/.test(a[i]))continue;
    var k2=(id in BKH)?BKH[id]:key(a[i],false);if(k2<0)k2=999999;var e={t:a[i],k:k2},pos;
    if(k2===0){pos=front++}else{pos=front;for(var j=0;j<out.length;j++){if(!out[j].u&&out[j].k<=k2)pos=Math.max(pos,j+1)}}
    out.splice(pos,0,e)}
  return out.map(function(e){return e.t})}
function sec(t,body){return body?'<section><h3>'+t+'</h3><p>'+body+'</p></section>':''}
// 事件要览：地点、交战各方（指挥、兵力、损失）、结果、影响，见 js/data/event_details.js
function kv(rows){rows=rows.filter(function(r){return r[1]});return rows.length?'<dl class="kv">'+rows.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>'}).join('')+'</dl>':''}
function evBrief(o){var d=typeof ED!=='undefined'&&ED[o.id];if(!d)return '';
  var h=kv([['地点',d.p],['参与',d.w]]);
  if(d.s)h+='<div class="sides">'+d.s.map(function(x){return '<div class="side"><b>'+x[0]+'</b>'+kv([['指挥',x[1]],['兵力',x[2]],['损失',x[3]]])+'</div>'}).join('')+'</div>';
  return h?'<section><h3>要览</h3>'+h+'</section>':''}
// 人物履历要览：出生、学历、军衔与要职、结局，见 js/data/people_details.js
function pBrief(o){var d=typeof PD!=='undefined'&&PD[o.id];if(!d)return '';var h=kv([['出生',d.b],['学历',d.s],['军衔与要职',d.k],['结局',d.f]]);return h?'<section><h3>履历要览</h3>'+h+'</section>':''}
// 部队要览：编成、驻地、历任主官、编制、结局，见 js/data/unit_details.js
function uBrief(o){var d=typeof UD!=='undefined'&&UD[o.id];if(!d)return '';var h=kv([['编成',d.f],['驻地',d.h],['历任主官',d.k],['编制',d.x],['结局',d.e]]);return h?'<section><h3>部队要览</h3>'+h+'</section>':''}
// 舰船要览：建造、性能、舰长、残骸与纪念，见 js/data/ship_details.js
function sBrief(o){var d=typeof SD!=='undefined'&&SD[o.id];if(!d)return '';var h=kv([['建造',d.b],['性能',d.d],['舰长',d.k],['残骸与纪念',d.w]]);return h?'<section><h3>舰船要览</h3>'+h+'</section>':''}
// 详细战斗经过：BA[id] = [[时间, 阶段标题, [段落…]], …]；段落里可写 {p:id|文字}、{s:id|文字}、{u:id|文字}、{e:id|文字} 链接到条目
function baRef(t){return t.replace(/\{([pseuw]):([a-z0-9_]+)\|([^}]+)\}/g,function(m,k,id,x){return MAPS[k]&&MAPS[k][id]?'<a class="ref" href="#" data-t="'+k+'" data-id="'+id+'">'+x+'</a>':x})}
function baBlock(a){return '<section class="ba"><div class="bahead"><h3>经过</h3><button type="button" class="baall">全部展开</button></div>'+a.map(function(x,i){return '<details class="ph"'+(i===0?' open':'')+'><summary>'+(x[0]?'<time>'+x[0]+'</time>':'')+'<b>'+x[1]+'</b></summary>'+x[2].map(function(t){return '<p>'+baRef(t)+'</p>'}).join('')+'</details>'}).join('')+'</section>'}
function evAfter(o){var d=typeof ED!=='undefined'&&ED[o.id];return d?sec('结果',d.r)+sec('影响',d.c):''}
function renderDetail(){
  var h='',o=ent(sel.t,sel.id),l=lk(sel.t,sel.id);
  if(sel.t==='p'){
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill '+o.g+'">'+G[o.g]+'</span><span>'+o.y+'</span><span>'+o.r+'</span></div></div>';
    h+=sec('简介',[o.b,M[o.id]].filter(Boolean).join('</p><p>'))+pBrief(o)+sec('性格',o.c)+anec(o);
    if(Q[o.id])h+='<section><h3>言论</h3><div class="qs">'+Q[o.id].map(function(q){return '<figure><blockquote>'+q[0]+'</blockquote><figcaption>'+q[1]+'</figcaption></figure>'}).join('')+'</div></section>';
    h+='<section><h3>经历</h3><ol class="exp">'+mergeExp(o).map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol></section>';
    h+=rows('相关事件','e',l.e)+rows('相关舰船','s',l.s)+rows('相关部队','u',l.u)+rows('相关装备','w',l.w);
    h+=rows('相关人物','p',rel[o.id].slice().sort(function(a,b){return gi(a.o)-gi(b.o)}).map(function(r){return {id:r.o,note:r.l}}));
  }else if(sel.t==='e'){
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill evp">事件</span><span>'+o.d+'</span></div></div>';
    h+=locBlock(o.id);
    h+=sec('概要',o.s)+evBrief(o);
    if(typeof BA!=='undefined'&&BA[o.id])h+=baBlock(BA[o.id]);
    else if(C[o.id])h+='<section><h3>经过</h3><ol class="steps">'+C[o.id].map(function(c){return '<li><b>'+c[0]+'</b><span>'+c[1]+'</span></li>'}).join('')+'</ol></section>';
    h+=evAfter(o);
    h+=anec(o);
    h+=rows('相关人物','p',l.p)+rows('参战舰船','s',l.s)+rows('参战部队','u',l.u)+rows('相关装备','w',l.w);
  }else if(sel.t==='s'){
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill '+o.col+'">'+NAT[o.g][0]+'</span><span>'+o.k+'</span><span>'+o.y+' 年服役</span></div></div>';
    h+=artBlock(o);
    h+=sec('简介',o.b)+sBrief(o)+sec('结局',o.f)+anec(o)+rows('所属部队','u',l.u)+rows('参加的战斗','e',l.e)+rows('相关人物','p',l.p);
  }else if(sel.t==='w'){
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill '+o.col+'">'+NAT[o.g][0]+'</span><span>'+o.k+'</span><span>'+o.y+' 年起</span></div></div>';
    h+=artBlock(o);
    h+=sec('简介',o.b)+anec(o)+rows('用在哪些战斗','e',l.e)+rows('相关人物','p',l.p);
  }else{
    h+='<div><h2>'+o.n+'</h2><div class="meta"><span class="pill '+o.col+'">'+G[o.g]+'</span><span>'+o.k+'</span></div></div>';
    h+=sec('简介',o.b)+uBrief(o)+anec(o)+rows('参加的战斗','e',l.e)+rows('相关人物','p',l.p)+rows('所属舰只','s',l.s);
  }
  $('#detail').innerHTML=h;
  $('#back').disabled=!hist.length;
}
function card(o){var a=(o.t==='s'||o.t==='w')?artSvg(o):'';return '<button data-t="'+o.t+'" data-id="'+o.id+'" style="border-left-color:var(--'+o.col+')">'+(a?'<span class="mini '+o.t+'art" style="color:var(--'+o.col+')">'+a+'</span>':'')+'<b>'+o.n+'</b><span>'+o.sub+'</span></button>'}
function grp(title,cls,items){return items.length?'<div class="grp"><h3><span class="dot '+cls+'"></span>'+title+' '+items.length+'</h3><div class="pgrid">'+items.map(card).join('')+'</div></div>':''}
function renderLists(){
  $('#legend').innerHTML='<span><span class="dot jn"></span>人物（按阵营着色）</span><span><span class="dia"></span>事件</span><span><span class="shp jn"></span>舰船</span><span><span class="sq ja"></span>部队</span><span><span class="tri us"></span>装备</span>';
  $('#pf').innerHTML='<button data-g="all" aria-pressed="'+(pfil==='all')+'">全部 '+P.length+'</button>'+ORDER.map(function(g){var c=P.filter(function(a){return a[2]===g}).length;return '<button data-g="'+g+'" aria-pressed="'+(pfil===g)+'">'+G[g]+' '+c+'</button>'}).join('');
  $('#plist').innerHTML=ORDER.filter(function(g){return pfil==='all'||pfil===g}).map(function(g){return grp(G[g],g,P.filter(function(a){return a[2]===g}).map(function(a){return PM[a[0]]}))}).join('');
  $('#elist').innerHTML=E.map(function(a){return '<button data-t="e" data-id="'+a[0]+'"><time>'+a[3]+(typeof BA!=='undefined'&&BA[a[0]]?' · 详细战斗经过':C[a[0]]?' · 有详细经过':'')+'</time><b>'+a[2]+'</b><span>'+a[4]+'</span></button>'}).join('');
  $('#slist').innerHTML=['j','u','b','c'].map(function(nt){var all=S.filter(function(a){return a[2]===nt}).map(function(a){return SM[a[0]]});
    var kinds=[['航空母舰',function(o){return /航空母舰/.test(o.k)}],['战列舰、铁甲舰',function(o){return /战列|铁甲|海防/.test(o.k)}],['重巡洋舰',function(o){return /重巡/.test(o.k)}],['轻巡洋舰及早期巡洋舰',function(o){return /轻巡|练习巡|^巡洋舰$/.test(o.k)}],['驱逐舰',function(o){return /驱逐/.test(o.k)&&!/舰级/.test(o.k)}],['驱逐舰各舰级',function(o){return /舰级/.test(o.k)}],['潜艇',function(o){return /潜水/.test(o.k)}]];
    return kinds.map(function(k){return grp(NAT[nt][0]+' · '+k[0],NAT[nt][1],all.filter(k[1]))}).join('')}).join('');
  $('#ulist').innerHTML=['jn','ja','us','cn','al'].map(function(g){return grp(G[g],g,U.filter(function(a){return a[2]===g}).map(function(a){return UM[a[0]]}))}).join('');
  $('#wlist').innerHTML=['j','u'].map(function(nt){return grp(NAT[nt][0],NAT[nt][1],W.filter(function(a){return a[2]===nt}).map(function(a){return WM[a[0]]}))}).join('');
  function offs(list){return '<div class="ogrid">'+list.map(function(o){return '<div class="off"><h3>'+o[0]+'</h3><p>'+(o[1]||'1931–1945 历任')+'</p><div class="rows">'+o[2].map(function(r){var q=PM[r[0]],nt=r[2]?'<i>'+r[2]+'</i>':'';
    return q?'<button data-t="p" data-id="'+q.id+'"><time>'+r[1]+'</time><span><span class="dot '+q.g+'"></span><b>'+q.n+'</b>'+nt+'</span></button>':'<div><time>'+r[1]+'</time><span class="plain">'+r[0]+nt+'</span></div>'}).join('')+'</div></div>'}).join('')+'</div>'}
  $('#olist').innerHTML='<h2 class="oh">日本</h2>'+offs(O.filter(function(o){return o[3]!=='us'}))+'<h2 class="oh">美国</h2>'+offs(O.filter(function(o){return o[3]==='us'}));
}
var TABS=['graph','people','events','map','ships','weapons','units','offices'];
function setTab(t){
  document.querySelectorAll('.tabs button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.tab===t)});
  TABS.forEach(function(v){$('#v-'+v).classList.toggle('on',v===t)});
  if(t==='graph')renderGraph();
  if(t==='map')renderMap();
}
var MP={x0:70,x1:210,y0:-21,y1:58,k:6.4},mper='c';
var PERIODS=[['all','全部',0,99999999],['z','1931 年以前',0,19301231],['a','1931–36',19310000,19361231],['b','1937–41.11',19370000,19411130],['c','1941.12–42',19411201,19421231],['d','1943',19430000,19431231],['e','1944',19440000,19441231],['f','1945 以后',19450000,99999999]];
function px(lon,lat){return [+((lon-MP.x0)*MP.k).toFixed(1),+((MP.y1-lat)*MP.k).toFixed(1)]}
function renderMap(){
  var per=PERIODS.filter(function(x){return x[0]===mper})[0];
  $('#mf').innerHTML=PERIODS.map(function(x){return '<button data-p="'+x[0]+'" aria-pressed="'+(x[0]===mper)+'">'+x[1]+'</button>'}).join('');
  var Wd=(MP.x1-MP.x0)*MP.k,Hd=(MP.y1-MP.y0)*MP.k,o='',svg=$('#map');
  svg.setAttribute('viewBox','0 0 '+Wd+' '+Hd);svg.setAttribute('width',Wd);svg.setAttribute('height',Hd);
  for(var lo=80;lo<=200;lo+=20){var a=px(lo,0);o+='<line class="grat" x1="'+a[0]+'" y1="0" x2="'+a[0]+'" y2="'+Hd+'"/><text class="gl" x="'+(a[0]+2)+'" y="10">'+(lo<=180?lo+'°E':(360-lo)+'°W')+'</text>'}
  for(var la=-20;la<=40;la+=20){var b=px(0,la);o+='<line class="grat" x1="0" y1="'+b[1]+'" x2="'+Wd+'" y2="'+b[1]+'"/><text class="gl" x="2" y="'+(b[1]-2)+'">'+(la===0?'赤道':Math.abs(la)+'°'+(la>0?'N':'S'))+'</text>'}
  LAND.forEach(function(pl){o+='<polygon class="land" points="'+pl.map(function(c){return px(c[0],c[1]).join(',')}).join(' ')+'"/>'});
  var evs=E.filter(function(e){return e.k0>=per[2]&&e.k0<=per[3]}),on=evs.filter(function(e){return LL[e[0]]});
  var pts=on.map(function(e){return px(LL[e[0]][0],LL[e[0]][1])}),boxes=[];
  pts.forEach(function(c){boxes.push([c[0]-7,c[1]-7,c[0]+7,c[1]+7])});
  function hit(bx){for(var i=0;i<boxes.length;i++){var q=boxes[i];if(bx[0]<q[2]&&bx[2]>q[0]&&bx[1]<q[3]&&bx[3]>q[1])return true}return false}
  REF.forEach(function(r){var c=px(r[1],r[2]);if(pts.some(function(q){return Math.abs(q[0]-c[0])<22&&Math.abs(q[1]-c[1])<22}))return;
    o+='<circle class="rd" cx="'+c[0]+'" cy="'+c[1]+'" r="1.6"/><text class="gl" x="'+(c[0]+4)+'" y="'+(c[1]-3)+'">'+r[0]+'</text>';boxes.push([c[0],c[1]-12,c[0]+r[0].length*9+4,c[1]])});
  on.forEach(function(e,i){var x=pts[i][0],y=pts[i][1],r=5,w=e[1].length*11+2,lab='';
    if(mper!=='all'){var cand=[[x+9,y+4,'start'],[x-9,y+4,'end'],[x,y-10,'middle'],[x,y+18,'middle'],[x+9,y-8,'start'],[x+9,y+16,'start'],[x-9,y-8,'end'],[x-9,y+16,'end'],[x,y-22,'middle'],[x,y+30,'middle']],pick=cand[0];
      for(var j=0;j<cand.length;j++){var c=cand[j],x0=c[2]==='start'?c[0]:c[2]==='end'?c[0]-w:c[0]-w/2,bx=[x0,c[1]-10,x0+w,c[1]+2];if(x0>0&&x0+w<Wd&&!hit(bx)){pick=c;boxes.push(bx);break}}
      lab='<text class="ml" x="'+pick[0].toFixed(1)+'" y="'+pick[1].toFixed(1)+'" text-anchor="'+pick[2]+'">'+e[1]+'</text>'}
    o+='<g class="nd" data-t="e" data-id="'+e[0]+'" tabindex="0" role="button" aria-label="'+e[2]+'"><circle cx="'+x+'" cy="'+y+'" r="12" fill="transparent"/><rect class="evr" x="'+(x-r)+'" y="'+(y-r)+'" width="'+2*r+'" height="'+2*r+'" transform="rotate(45 '+x+' '+y+')"/>'+lab+'</g>'});
  svg.innerHTML=o;
  $('#mlist').innerHTML='<p class="mnote">'+per[1]+'：共 '+evs.length+' 个事件，'+on.length+' 个标在图上。海岸线是示意画法。</p><div class="tl">'+evs.map(function(a){return '<button data-t="e" data-id="'+a[0]+'"><time>'+a[3]+(LL[a[0]]?'':' · 不在图上')+'</time><b>'+a[2]+'</b></button>'}).join('')+'</div>';
  var wrap=$('.mapwrap');if(wrap&&on.length){var xs=on.map(function(e){return px(LL[e[0]][0],0)[0]}),mid=(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2;wrap.scrollLeft=Math.max(0,mid-wrap.clientWidth/2)}
}
function go(t,id,nopush){
  if(!MAPS[t]||!ent(t,id))return;
  if(!nopush&&(sel.t!==t||sel.id!==id))hist.push(sel);
  sel={t:t,id:id};setTab('graph');renderDetail();
  try{window.scrollTo({top:0,behavior:'smooth'})}catch(e){window.scrollTo(0,0)}
}
document.addEventListener('click',function(ev){
  var ba=ev.target.closest('.baall');if(ba){var ds=ba.closest('.ba').querySelectorAll('details'),op=ba.textContent==='全部展开';ds.forEach(function(d){d.open=op});ba.textContent=op?'全部收起':'全部展开';return}
  var el=ev.target.closest('[data-t][data-id]');
  if(el){if(el.tagName==='A')ev.preventDefault();go(el.dataset.t,el.dataset.id);$('#res').classList.remove('on');return}
  var tb=ev.target.closest('.tabs button');if(tb){setTab(tb.dataset.tab);return}
  var mb=ev.target.closest('#mf button');if(mb){mper=mb.dataset.p;renderMap();return}
  var fb=ev.target.closest('#pf button');if(fb){pfil=fb.dataset.g;renderLists();return}
  if(!ev.target.closest('.search'))$('#res').classList.remove('on');
});
document.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){var el=ev.target.closest('svg [data-id]');if(el){ev.preventDefault();go(el.dataset.t,el.dataset.id)}}});
$('#back').addEventListener('click',function(){var s=hist.pop();if(s)go(s.t,s.id,true)});
$('#q').addEventListener('input',function(){
  var q=this.value.trim(),box=$('#res');if(!q){box.classList.remove('on');return}
  var hits=[];
  P.forEach(function(a){if((a[1]+a[4]).indexOf(q)>=0)hits.push(PM[a[0]])});
  S.forEach(function(a){if((a[1]+a[3]).indexOf(q)>=0)hits.push(SM[a[0]])});
  U.forEach(function(a){if(a[1].indexOf(q)>=0)hits.push(UM[a[0]])});
  W.forEach(function(a){if((a[1]+a[3]).indexOf(q)>=0)hits.push(WM[a[0]])});
  E.forEach(function(a){if((a[1]+a[2]).indexOf(q)>=0)hits.push(EM[a[0]])});
  box.innerHTML=hits.slice(0,24).map(function(o){return '<button data-t="'+o.t+'" data-id="'+o.id+'">'+icon(o)+'<b>'+o.n+'</b><em>'+o.sub+'</em></button>'}).join('')||'<button disabled>没有找到，换个名字试试</button>';
  box.classList.add('on');
});
var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(renderGraph,120)});
renderLists();renderGraph();renderDetail();
})();
