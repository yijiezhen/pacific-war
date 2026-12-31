// 战斗示意图的精细海岸线：为 js/data/battle_maps.js 里宽度小于 8° 的视野各裁一块较精细的陆地轮廓，写入 js/data/basemap_hi.js。
// 用法（在装好 polygon-clipping、mapshaper 的目录里）：node basemap_hi.js land.geojson /path/to/repo
// land.geojson 的来历见 tools/basemap.sh（Natural Earth 1:10m 陆地，公有领域）。
const fs = require('fs'), vm = require('vm'), path = require('path'), cp = require('child_process');
const pc = require('polygon-clipping');
const [landFile, repo] = process.argv.slice(2);
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(repo, 'js/data/battle_maps.js'), 'utf8'), ctx);
const land = JSON.parse(fs.readFileSync(landFile));
const polys = [];
for (const f of land.features) { const g = f.geometry; (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).forEach(p => polys.push(p)); }
// 收集视野
const boxes = [];
for (const id in ctx.BM) {
  const m = ctx.BM[id]; const list = [m.b];
  for (const k in m.s) m.s[k].forEach(e => { if (e[0] === 'b' && e.length > 1) list.push(e.slice(1)); });
  list.forEach(b => { let w = b[2] - b[0]; if (w < 0) w += 360; if (w < 8) boxes.push(b); });
}
const uniq = [...new Map(boxes.map(b => [b.join(','), b])).values()];
const X0 = 70, Y1 = 58, K = 6.4;
const out = [];
for (const b of uniq) {
  let [w0, s0, e0, n0] = b; const w = (e0 - w0), h = n0 - s0, pad = Math.max(w, h) * 0.15;
  const clip = [[[w0 - pad, s0 - pad], [e0 + pad, s0 - pad], [e0 + pad, n0 + pad], [w0 - pad, n0 + pad], [w0 - pad, s0 - pad]]];
  const hits = polys.filter(p => { const xs = p[0].map(c => c[0]), ys = p[0].map(c => c[1]); return Math.max(...xs) > w0 - pad && Math.min(...xs) < e0 + pad && Math.max(...ys) > s0 - pad && Math.min(...ys) < n0 + pad; });
  let res = [];
  for (const p of hits) { try { res = res.concat(pc.intersection(p, clip)); } catch (e) {} }
  const gj = {type: 'FeatureCollection', features: [{type: 'Feature', properties: {}, geometry: {type: 'MultiPolygon', coordinates: res}}]};
  if (!res.length) { out.push([w0, s0, e0, n0, '']); console.error(b.join(','), 'no land'); continue; }
  fs.writeFileSync('box.geojson', JSON.stringify(gj));
  const iv = Math.round(w * 111000 / 450);   // mapshaper 对经纬度数据的 interval 单位是米
  cp.execSync(`npx mapshaper box.geojson -explode -simplify interval=${iv} keep-shapes -o boxs.geojson force`, {stdio: 'ignore'});
  const g = JSON.parse(fs.readFileSync('boxs.geojson'));
  const q = v => Math.round(v * 100);
  let s = '';
  for (const f of (g.features || (g.geometries || []).map(x => ({geometry: x})))) { const gm = f.geometry; if (!gm) continue; (gm.type === 'Polygon' ? [gm.coordinates] : gm.coordinates).forEach(P => P.forEach(r => {
    const pts = r.map(([lo, la]) => { if (lo < 0) lo += 360; return [q((lo - X0) * K), q((Y1 - la) * K)]; });
    const p = [pts[0]]; for (const a of pts.slice(1)) { const z = p[p.length - 1]; if (a[0] !== z[0] || a[1] !== z[1]) p.push(a); }
    if (p.length < 3) return;
    let d = 'M' + p[0][0] / 100 + ' ' + p[0][1] / 100 + 'l', px = p[0][0], py = p[0][1];
    for (const a of p.slice(1)) { const dx = (a[0] - px) / 100, dy = (a[1] - py) / 100; d += (dx < 0 ? '' : ' ') + dx + (dy < 0 ? '' : ' ') + dy; px = a[0]; py = a[1]; }
    s += d.replace('l ', 'l') + 'z';
  })); }
  out.push([w0, s0, e0, n0, s]);
  console.error(b.join(','), 'interval', iv, 'chars', s.length);
}
const head = '// 战斗示意图的精细海岸线 LANDHI = [[西, 南, 东, 北, SVG 路径], …]，坐标按 MP 投影（与 basemap.js 相同）。\n// 由 tools/basemap_hi.js 从 Natural Earth 1:10m 陆地数据（公有领域）生成，勿手改。\n';
fs.writeFileSync(path.join(repo, 'js/data/basemap_hi.js'), head + 'var LANDHI = [\n' + out.map(r => JSON.stringify(r)).join(',\n') + '\n];\n');
