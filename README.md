# أرخصها - Grocery offers comparison (v1)

Static PWA. All data is in `data/offers.json`. Updating = regenerate that one file; no code change.

## Sources (official public pages)
- Panda: https://panda.sa/ar/plp?collection=discounted (pages 1..15, 30 items each). In a panda.sa tab, `fetch('/ar/plp?collection=discounted&page=N')`; JSON is embedded in the server-rendered HTML. Script: tools/panda_extract.js
- Lulu: https://gcc.luluhypermarket.com/en-sa/offers-sa/c/top-deals/ . Needs a real browser (Cloudflare 403 on curl). Scroll, dump text from "Sorted by" (tools/lulu_extract.js)
- Carrefour: https://www.carrefourksa.com/mafsau/en/c/promo-ksa-limited-{pantry,dairy-eggs,beverages,todays} . Browser, scroll, per-card text (tools/carrefour_extract.js). Only cards with an original price are kept.
- Othaim: https://www.othaimmarkets.com/ar/offers/weekly-promotions links to a PDF flyer (image only). Read pages visually and write data/othaim_flyer.json by hand. Validity dates are printed in the page footer.
- Nesto: nestoksa.com publishes no price data. Not included.
- Danube: https://danube.sa/brochures/145 is an image-only PDF, mostly non-food, no validity dates seen. Not included yet.

## Update run
1. panda.sa tab: run tools/panda_extract.js -> /tmp/panda_raw.json
2. Lulu top-deals tab: run tools/lulu_extract.js -> /tmp/lulu_top.txt
3. Each Carrefour promo category: run tools/carrefour_extract.js, append JSON lines (add `cat`) to /tmp/carr_all.jsonl
4. Refresh data/othaim_flyer.json from the new flyer (valid_from / valid_to from the footer)
5. python3 tools/extract_online.py DATE /tmp/lulu_top.txt /tmp/panda_raw.json /tmp/carr_all.jsonl /tmp/online.json
6. python3 tools/build_data.py ISO_NOW_WITH_+03:00 /tmp/online.json data/othaim_flyer.json data/offers.json
7. Commit data/offers.json. Check per-store counts first. Never commit prices not read from a source.
`updated` drives the "آخر تحديث" banner (warns after 3 and 7 days).
