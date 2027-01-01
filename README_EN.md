# Pacific War Atlas (太平洋战争人物图谱)

An interactive companion index for reading the Chinese popular history *The Pacific War* (太平洋战争), covering 1931–1945 plus Meiji-era background. Pick a person, event, ship, weapon or unit to see everything connected to it. The site is bilingual: Chinese by default, with an EN / 中文 button at the top right, or open it with `?lang=en`.

Contents: 275 people, 136 events, 107 ships, 116 units, 31 weapons, lists of office holders, a relationship graph, phase-by-phase battle maps for 49 battles, and a time-slider map: drag through 1894–1945 month by month to watch the areas Japan held grow and shrink, the places the Allies took back, and the battles of each month (tap one to open its page). The text is a summary written from standard sources, not excerpts from the book; the book itself is not in this repo.

## Layout

- `index.html`, `css/style.css`, `js/app.js`: the page and its logic
- `js/data/*.js`: the data, one file per entity type, stored as plain global variables with one record per line. Field order is documented at the top of each file.

- `js/battlemap.js` and `js/data/battle_maps.js`: the battle maps, kept in step with the phases of each battle account
- `js/i18n.js`: the language switch and the English interface strings; `js/data/en/tr.js` holds the English translation of all the data as a table of `path: text` (for example `P.yamamoto.6`), loaded only in English mode; `js/data/en/people_more.js` does the same for the extra person sections in `js/data/people_more.js` (more quotes, the hardest choice, outside the war, friends and rivals, after 1945)
- `js/timemap.js`: the time-slider map; `js/data/front.js` holds the areas Japan held by phase, `js/data/basemap.js` the coastline

- `img/` and `js/data/photos.js`: photos of people and ships from Wikimedia Commons, all public domain or freely licensed; each shows its author and licence, and [CREDITS.md](CREDITS.md) lists them all. Photos not yet downloaded are listed in `tools/photos/list.json`; `python3 -I tools/photos/download.py` fetches more (needs Pillow)

No build step and no dependencies.

## Base map

Coastlines come from [Natural Earth](https://www.naturalearthdata.com/) 1:10m land data (public domain), via the world-atlas npm package (ISC), clipped and simplified by `tools/basemap.sh`. The occupied areas are simplified: in China they were mostly cities and rail lines.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` and visit http://localhost:8000.

## Deploy on Vercel

Import the GitHub repo in Vercel (Add New → Project), choose Framework Preset **Other**, leave Build Command and Output Directory empty, and deploy. Every push to the default branch redeploys; other branches get preview URLs. No `vercel.json` is needed.

## License

No license chosen yet. Add a `LICENSE` file once decided.
