// 底图第一步：把陆地多边形裁到太平洋一带（东经 60° 到西经 150°，西经部分加 360°）。用法：node basemap_clip.js 输入.geojson 输出.geojson
const fs=require('fs'),pc=require('polygon-clipping');
const g=JSON.parse(fs.readFileSync(process.argv[2]));
const out=[];
function bb(P){let a=[1e9,1e9,-1e9,-1e9];for(const r of P)for(const[x,y]of r){a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],y);a[2]=Math.max(a[2],x);a[3]=Math.max(a[3],y)}return a}
const boxes=[[60,-34,180,64,0],[-180,-34,-150,64,360]];
for(const f of g.features){const gm=f.geometry;const polys=gm.type==='Polygon'?[gm.coordinates]:gm.coordinates;
 for(let P of polys){let bxs=boxes;
  if(P.some(r=>r.some((q,i)=>i&&Math.abs(q[0]-r[i-1][0])>180))){P=P.map(r=>r.map(([x,y])=>[x<-100?x+360:x,y]));bxs=[[60,-34,210,64,0]]}
  const b=bb(P);
  for(const[x0,y0,x1,y1,sh]of bxs){ if(b[2]<x0||b[0]>x1||b[3]<y0||b[1]>y1)continue;
   let res;
   if(b[0]>=x0&&b[2]<=x1&&b[1]>=y0&&b[3]<=y1)res=[P];
   else res=pc.intersection(P,[[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]]]);
   for(const Q of res)out.push(Q.map(r=>r.map(([x,y])=>[x+sh,y])));
 }}}
fs.writeFileSync(process.argv[3],JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:out}}]}));
console.log('polys',out.length);
