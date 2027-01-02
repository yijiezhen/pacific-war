# Pacific War Atlas (太平洋战争人物图谱)

An interactive companion index for reading about the Pacific War, covering 1931–1945 plus Meiji-era background. Pick a person, event, ship, weapon or unit to see everything connected to it. The site is bilingual: Chinese by default, with an EN / 中文 button at the top right; the English version lives under `/en`.

Contents: 275 people, 136 events, 107 ships, 116 units, 31 weapons, lists of office holders, a relationship graph, phase-by-phase battle maps for 49 battles, and a time-slider map: drag through 1894–1945 month by month to watch the areas Japan held grow and shrink, the places the Allies took back, and the battles of each month (tap one to open its page). The text is a summary written from standard sources, not excerpts.

## Layout

- `index.html`, `css/style.css`, `js/app.js`: the page and its logic
- `js/data/*.js`: the data, one file per entity type, stored as plain global variables with one record per line. Field order is documented at the top of each file.

- `js/battlemap.js` and `js/data/battle_maps.js`: the battle maps, kept in step with the phases of each battle account
- `js/i18n.js`: the language switch and the English interface strings; `js/about.js`: the About page; `js/data/en/tr.js` holds the English translation of all the data as a table of `path: text` (for example `P.yamamoto.6`), loaded only in English mode; `js/data/en/people_more.js` does the same for the extra person sections in `js/data/people_more.js` (more quotes, the hardest choice, outside the war, friends and rivals, after 1945)
- `js/timemap.js`: the time-slider map; `js/data/front.js` holds the areas Japan held by phase, `js/data/basemap.js` the coastline

- `img/` and `js/data/photos.js`: photos of people and ships from Wikimedia Commons, all public domain or freely licensed; each shows its author and licence, and [CREDITS.md](CREDITS.md) lists them all. Photos not yet downloaded are listed in `tools/photos/list.json`; `python3 -I tools/photos/download.py` fetches more (needs Pillow)

No build step and no dependencies.

## Base map

Coastlines come from [Natural Earth](https://www.naturalearthdata.com/) 1:10m land data (public domain), via the world-atlas npm package (ISC), clipped and simplified by `tools/basemap.sh`. The occupied areas are simplified: in China they were mostly cities and rail lines.

## Page addresses and link previews

Every entry has its own address: people `/p/id`, events `/e/id`, ships `/s/id`, units `/u/id`, weapons `/w/id`, the tabs `/people`, `/events`, `/map`, `/ships`, `/weapons`, `/units`, `/offices`, `/stats`, and `/about`. Chinese is the default; the English version adds `/en` in front (for example `/en/p/nimitz`; the English home page is `/en`). Older `/zh/…` addresses redirect to the unprefixed ones. A visitor's language choice is remembered in the browser. The address bar follows clicks and the browser's back button works.

At deploy time `tools/build_site.js` uses `index.html` as a template and writes one HTML file per address (about 1,350 in both languages), each with its own title, summary and preview image (Open Graph and Twitter card tags), so links pasted into Reddit, Discord or X show a preview. People with a photo use it; everything else uses the cover images in `img/og/`. The output goes to `dist/`, which is not committed.

## Loading order

To keep the first screen fast on phones, `index.html` loads only what the graph, lists and "On this day" need (about 230 KB in Chinese, 360 KB in English, compressed). Details, battle accounts, maps and charts are listed in `REST` in `index.html` and loaded by `js/app.js` after the page appears. The English translations are split the same way: edit `js/data/en/tr.js`, then run `node tools/split_tr.js` to regenerate `tr_core.js` and `tr_rest.js`. At deploy time js and css URLs get a content hash (`?v=…`) and `vercel.json` lets browsers cache them for good.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` and visit http://localhost:8000. To try the per-page addresses, run `node tools/build_site.js` and serve `dist/`.

## Deploy on Vercel

Import the GitHub repo in Vercel (Add New → Project), choose Framework Preset **Other** and deploy; the build command (`node tools/build_site.js`) and output directory (`dist`) are set in `vercel.json`. Every push to the default branch redeploys; other branches get preview URLs.

Visitor counts come from Vercel Web Analytics (`/_vercel/insights/script.js` in `index.html`, no cookies). To see numbers for your own deployment, turn it on in the project's **Analytics** tab; the free Hobby plan includes 50,000 events a month.

## License

No license chosen yet. Add a `LICENSE` file once decided.
