[![competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/xingxing717/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/xingxing717/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Deal Sift — Black Friday 2026

A Black Friday / Cyber Monday deal finder for make.fun competition
`black-friday-deal-finder-01`. A static site under `app/` — no build step, no
network requests. Every deal was price-checked by hand on **Nov 28, 2026**;
per-deal sources live in [`DEALS.md`](DEALS.md).

## What it is

- **26 real deals** across 4 stores (Amazon 13, Walmart 7, Best Buy 5, Target 1)
  and 9 categories (Audio 12, Home 3, Toys & LEGO 3, TV 2, Reading 2, Gaming 1,
  Computing 1, Smart Home 1, Wearables 1).
- Each card shows product, store, sale price, usual price, discount % (computed
  from the two prices, never typed), dollars saved, an honest verdict
  (**New low** / **Good price** / **Routine deal**) with its basis, check date,
  price source, and a link to the store product page. A few cards note where
  else the same item is on sale.
- **Search, category chips, store chips, minimum-discount filter, new-lows-only
  toggle, and 5 sort orders** — all working client-side. Filter state can also
  be shared by URL (`?q=sony&cat=audio&store=Amazon&min=50&newlow=1&sort=saving`).
- Desktop and phone layouts; top-picks strip shows the three biggest verified
  new lows.

## Files

```
app/
  index.html   page shell, controls, footer
  style.css    all styling (original design)
  data.js      the 26 deals + check date
  main.js      rendering, search, filters, sorting, URL params
main.ts        hand-written entrypoint: copies app/ + screenshots/ to
               MAKEFUN_OUTPUT_DIR (default /output) and writes dossier.json
               via vendor/makefun-frontend.ts (kit copy, unchanged)
screenshots/  4 real renders from local headless Chrome
DEALS.md       per-deal verification sources + dropped candidates
```

## Run it

```sh
# serve locally (any static server works)
python3 -m http.server 8080 --directory app

# build the hand-in
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` is deterministic: two runs produce byte-identical `dossier.json`.
