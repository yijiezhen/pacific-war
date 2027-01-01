# 太平洋战争人物图谱

1931–1945，从九一八到密苏里号。这是阅读《太平洋战争》时用的对照索引，另含明治以来的背景：点人物、事件、舰船、装备或部队，就能看到与之相连的人和事。

[English](README_EN.md)

## 内容

- **人物** 275 位：简介、履历要览（出生、学历、军衔与要职、结局）、性格、经历、轶事、言论（译文大意）
- **事件** 136 个：概要、要览（地点、交战各方的指挥、兵力和损失）、经过、结果与影响、参与者，按时间排列，并标在地图上
- **舰船** 107 艘（含建造、性能、舰长、残骸与纪念）、**部队** 116 支（含编成、驻地、历任主官、编制、结局）、**装备** 31 种（含研制与服役、性能、产量、使用者、主要战绩、结局与影响）
- **战斗示意图**：49 场战役的事件页里，“经过”上方有一张小地图，展开哪个阶段就显示哪个阶段的兵力位置和行动路线，也可以用 ◀ ▶ 逐段翻看
- **时间轴地图**：拖动时间条或点播放，从 1894 年到 1945 年逐月看日本控制区的扩张与收缩、盟军夺回的地方，以及当月的战事（点地图上的战事可打开事件页）
- **职位历任表**、人物关系图
- **照片**：部分人物和舰船的档案卡上有照片，均来自 Wikimedia Commons，属于公有领域或自由许可；每张图下注明作者和许可，完整清单见 [CREDITS.md](CREDITS.md)。还没下载的照片在 `tools/photos/list.json` 里，运行 `python3 -I tools/photos/download.py` 接着下载（需要 Pillow）
- **英文版**：页面右上角的 EN / 中文 按钮切换语言，默认中文；也可以用 `?lang=en` 直接打开英文版。界面和全部内容都有英文译文

内容是依据通行史料整理的概要，并非原书摘录；部分事实取自原书，只取事实、另行转述。仓库里不含原书文本。各条目的要览部分参照通行的战史、传记、舰船史和工具书另行整理，各方说法不一的数字注明“说法不一”。

## 目录结构

```
index.html            页面骨架
css/style.css         样式
js/app.js             页面逻辑：建立索引，渲染图谱、列表和档案卡
js/timemap.js         时间轴地图：时间条、播放、缩放、控制区与战事标记
js/battlemap.js       战斗示意图：按阶段画兵力位置和行动路线
img/p/, img/s/        人物和舰船照片（缩小到 320 像素宽）
js/i18n.js            语言切换：界面文字的英文对照 UI_EN，以及把英文译文套到数据上的 applyEN
js/data/
  groups.js           阵营代码 G
  people.js           人物 P
  people_extra.js     生平补记 M、言论 Q、补充经历 BKX（及排序提示 BKH、去重 BKD）
  people_more.js      人物补充：补充言论 QX，最艰难的抉择 HC、战争之外 LF、师友与对手 FR、1945 年以后 AF（英文在 en/people_more.js）
  people_details.js   人物履历要览 PD
  relations.js        人物关系 R
  events.js           事件 E、事件经过 C
  event_details.js    事件要览 ED（地点、交战各方、结果、影响）
  battle_accounts.js  战斗详细经过 BA（分阶段，替代 C 里该战的简要经过）
  ships.js            舰船 S、舰只所属部队 SU
  ship_details.js     舰船要览 SD
  units.js            部队 U
  unit_details.js     部队要览 UD
  weapons.js          装备 W
  weapon_details.js   装备要览 WD
  offices.js          职位历任 O
  anecdotes.js        轶事 X（键为 类型:id，如 p:yamamoto、s:akagi）
  map.js              事件坐标 LL、参考地名 REF
  basemap.js          地图底图（陆地轮廓，由 tools/basemap.sh 生成）
  basemap_hi.js       战斗示意图用的精细海岸线（由 tools/basemap_hi.js 生成）
  battle_maps.js      战斗示意图 BM（按阶段的箭头、部队位置、沉没地点）
  front.js            日本控制区：分界线 FL、区块 FB、阶段 FP、小岛 ISL
  photos.js           照片清单 PH（图片路径、尺寸、作者、许可、Commons 文件页）
  en/tr.js            全部数据的英文译文 TR_EN（只在英文模式下加载）
tools/                重新生成底图的脚本，以及 tools/photos/ 下载照片的脚本和照片清单（网站本身不需要）
```

没有构建步骤，也不依赖任何包。数据文件是普通脚本，用全局变量（`var P = [...]`）存放，每条记录占一行，改一条只产生一行 diff。每个文件开头注明了字段顺序。

## 修改数据

- 加人物：在 `people.js` 里照字段顺序加一行，id 用小写拼音或英文。
- 加关系：在 `relations.js` 里加 `["人物a", "人物b", "说明"]`。
- 加事件：在 `events.js` 的 `E` 里加一行，写在哪里都行，页面会按时间排序；要上地图，再在 `map.js` 的 `LL` 里加经纬度。
- 写战斗经过：在 `battle_accounts.js` 的 `BA` 里加 `"事件id": [["时间", "阶段标题", ["段落", …]], …]`；段落里可以写 `{p:人物id|文字}`、`{s:舰船id|文字}`、`{u:部队id|文字}`、`{e:事件id|文字}`，页面会显示为链接。
- 画战斗示意图：在 `battle_maps.js` 的 `BM` 里加一场，阶段序号对应 `battle_accounts.js` 里该战的阶段；图元的写法见文件开头。改了视野范围（宽度小于 8° 的）后，运行 `tools/basemap_hi.js` 重新生成精细海岸线。
- 舰船、部队、装备里，关联写成 `"id|说明"`，指向事件或人物的 id。
- 英文译文：`en/tr.js` 里的 `TR_EN` 是“路径: 译文”的对照表，路径写法是 变量.id.字段序号（如 `P.yamamoto.6`、`BA.midway.2.0`），没有 id 的用下标。改了中文内容，记得同时改对应的译文；没有译文的条目在英文版里显示中文原文。界面上的固定文字在 `i18n.js` 的 `UI_EN` 里。
- 改控制区：在 `front.js` 的 `FB` 里画区块（经纬度轮廓，只涂其中的陆地，海上可以画宽），再在 `FP` 里加一个阶段，写明哪些区块变成什么类别（`j` 本土与殖民地、`o` 占领区、`a` 盟国或日军进驻、`r` 盟军夺回、`n` 尚未陷落）、哪些移除。中国战场的占领区实际多是城市和交通线，图上做了简化。

## 本地运行

直接双击 `index.html` 就能打开。也可以起一个本地服务器：

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 部署到 Vercel

1. 把仓库推到 GitHub。
2. 在 Vercel 里 **Add New → Project**，导入这个仓库。
3. Framework Preset 选 **Other**，Build Command 留空，Output Directory 留空（即仓库根目录）。
4. 点 Deploy。之后每次推到默认分支都会自动重新部署，其他分支会生成预览链接。

不需要 `vercel.json`。

## 底图

地图的陆地轮廓来自 [Natural Earth](https://www.naturalearthdata.com/) 1:10m 数据，属于公有领域，经 npm 包 world-atlas（ISC 许可）转成 TopoJSON 后裁剪、简化。需要重新生成时运行 `tools/basemap.sh`；战斗示意图的精细海岸线用同一份数据，由 `tools/basemap_hi.js` 按各图的视野裁出。

## 许可

尚未选定许可证。代码可考虑 MIT，资料文字可考虑 CC BY-NC 4.0，确定后加一个 `LICENSE` 文件。
