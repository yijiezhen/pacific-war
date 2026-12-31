// 底图第二步：把 GeoJSON 转成 SVG 路径（按 MP 投影：东经 70°、北纬 58° 为原点，每度 6.4，相对坐标）。用法：node basemap_path.js 输入.geojson > 路径
const fs=require('fs');const g=JSON.parse(fs.readFileSync(process.argv[2]));
const k=6.4,X0=70,Y1=58,q=v=>Math.round(v*10);
let out=[],n=0,rings=0;
function ring(r){ if(r.length<4)return; {let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];a=Math.abs(a/2);const xs=r.map(p=>p[0]),ys=r.map(p=>p[1]);const bw=Math.max(...xs)-Math.min(...xs),bh=Math.max(...ys)-Math.min(...ys);if(a<0.02*bw*bh&&bw>2)return;} let pts=r.map(([lo,la])=>[q((lo-X0)*k),q((Y1-la)*k)]);
  // dedupe
  let p=[pts[0]];for(const a of pts.slice(1)){const b=p[p.length-1];if(a[0]!==b[0]||a[1]!==b[1])p.push(a)}
  if(p.length<3)return;
  let s='M'+(p[0][0]/10)+' '+(p[0][1]/10),px=p[0][0],py=p[0][1];
  s+='l';for(const a of p.slice(1)){let dx=(a[0]-px)/10,dy=(a[1]-py)/10;s+=(dx<0?'':' ')+dx+(dy<0?'':' ')+dy;px=a[0];py=a[1];n++}
  s=s.replace('l ','l')+'z';out.push(s);rings++;}
for(const f of (g.features||g.geometries.map(x=>({geometry:x})))){const gm=f.geometry;if(!gm)continue;const polys=gm.type==='Polygon'?[gm.coordinates]:gm.coordinates;for(const P of polys)for(const r of P)ring(r)}
process.stdout.write(out.join(''));console.error('rings',rings,'pts',n);
