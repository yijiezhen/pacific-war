#!/bin/sh
# 重新生成 js/data/basemap.js（地图底图）。只有想换底图精度时才需要运行，网站本身不需要构建。
# 数据：Natural Earth 1:10m 陆地（公有领域），取自 npm 包 world-atlas（ISC 许可）。
# 需要 Node.js；在一个空目录里运行：sh /path/to/tools/basemap.sh /path/to/repo
set -e
REPO=${1:?repo path}
npm init -y >/dev/null
npm install world-atlas@2 topojson-client polygon-clipping mapshaper >/dev/null
node -e "const t=require('world-atlas/land-10m.json');require('fs').writeFileSync('land.geojson',JSON.stringify(require('topojson-client').feature(t,t.objects.land)))"
node "$REPO/tools/basemap_clip.js" land.geojson region.geojson        # 裁出东经 60° 到西经 150° 一带，跨 180° 经线的岛屿接成一块
npx mapshaper region.geojson -explode -o x.geojson force
npx mapshaper x.geojson -simplify interval=0.05 keep-shapes -o s.geojson force   # 简化到约 0.05°
{ echo '// 地图底图：陆地轮廓，SVG 路径，坐标已按 app.js 里的 MP（东经 70°、北纬 58° 为原点，每度 6.4）投影。'
  echo '// 由 tools/basemap.sh 从 Natural Earth 1:10m 陆地数据（公有领域）裁剪、简化生成，勿手改。'
  printf 'var LANDPATH = "'; node "$REPO/tools/basemap_path.js" s.geojson; echo '";'; } > "$REPO/js/data/basemap.js"
# 战斗示意图的精细海岸线（js/data/basemap_hi.js）：
node "$REPO/tools/basemap_hi.js" land.geojson "$REPO"
