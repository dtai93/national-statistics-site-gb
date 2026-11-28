# national-statistics-site-gb

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/dtai93/national-statistics-site-gb/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/dtai93/national-statistics-site-gb/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

Sen Atlas is a national statistics site for Viet Nam: 38 indicators and 2,738 published figures across people, economy, work, trade, society and environment, 2000–2025, plus the newest National Statistics Office releases. The overview keeps NSO figures and World Bank WDI series in separate bands, each with its year and source. Economy comparisons with five ASEAN peers are annual. Every topic page has a definition and a CSV download, and the same pages work on a phone. It is static HTML, CSS and ES modules in app/, with SVG charts drawn in the page; data in app/data/ was fetched from the World Bank WDI API and the Viet Nam statistics office on 28 November 2026, and main.ts hands the site in with the make.fun dossier.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node serve.ts  # then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=57606m4t&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
