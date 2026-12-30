# Pacific War Atlas (太平洋战争人物图谱)

An interactive companion index for reading the Chinese popular history *The Pacific War* (太平洋战争, by 青梅煮酒), covering 1931–1945 plus Meiji-era background. Pick a person, event, ship, weapon or unit to see everything connected to it. The interface and content are in Chinese.

Contents: 275 people, 136 events, 107 ships, 116 units, 31 weapons, lists of office holders, a relationship graph and an event map by period. The text is a summary written from standard sources, not excerpts from the book; the book itself is not in this repo.

## Layout

- `index.html`, `css/style.css`, `js/app.js`: the page and its logic
- `js/data/*.js`: the data, one file per entity type, stored as plain global variables with one record per line. Field order is documented at the top of each file.

No build step and no dependencies.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` and visit http://localhost:8000.

## Deploy on Vercel

Import the GitHub repo in Vercel (Add New → Project), choose Framework Preset **Other**, leave Build Command and Output Directory empty, and deploy. Every push to the default branch redeploys; other branches get preview URLs. No `vercel.json` is needed.

## License

No license chosen yet. Add a `LICENSE` file once decided.
