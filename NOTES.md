# Sen Atlas — research notes

Fetch window: 2026-11-28, World Bank WDI pull started 02:31 UTC. NSO English pages fetched the same day.

Indicators: 38. people 9, economy 8, trade 4, work 6, society 7, environment 4. Most Viet Nam series run 2000–2025. Life expectancy, fertility, infant mortality, internet use, electricity, CO2 and forest area stop at 2024. Health spending stops at 2023. Poverty and the Gini index stop at 2022. Renewable energy stops at 2021. Protected areas start in 2013. Personal remittances for Viet Nam stop at 2004. Cambodia has no poverty or Gini rows in this pull. Missing years are left out.

National releases used:
- Socio-economic situation in the fourth quarter and 2025, date of issue 06/01/2026. GDP growth 8.02%, GDP per capita 5,026 USD, average CPI 3.31%, population 102.3 million, labour force 53.5 million, unemployment at working age 2.22%, goods exports 475.04 billion USD, goods imports 455.01 billion USD, FDI in Viet Nam 27.62 billion USD (the English sentence does not say "disbursed").
- Nine months of 2026, date of issue 03/10/2026. GDP growth 9.01%. The October monthly report has no GDP.
- October and ten months of 2026, date of issue 03/11/2026. Average CPI 4.57%, goods exports 499.24 billion USD, goods imports 511.31 billion USD, disbursed FDI 24.08 billion USD.

NSO and WDI do not match on 2025 population or GDP per capita. Both are kept, each with its own source. nso.gov.vn answered on the first try.

Done: LICENSE, main.ts, headline, indicator catalogue, six topic series, releases, checker (passes).
Next: phase 2 builds the static site (hash routes, charts, phone layout) on this data. Do not invent figures. Show source and year beside every number.

Done: Sen Atlas site in app/. Hash routes for overview, people, economy, work, trade, society, environment, compare, explore and sources. Year chips, country chips, chart/table toggle and CSV download all write the hash. Screenshots: 1-overview.jpg (cover), 2-compare.jpg, 3-explore.jpg, 4-phone.jpg. main.ts copies app and screenshots and writes dossier.json.
Next: phase 3 can tighten type on the six-column cards (a few values wrap) and the life-expectancy spike around 2021, which is in the WDI series as stored. Phone nav is a horizontal scroll, so later sections sit off the first screen. Do not invent figures.

Done: cover, economy (From 2015), compare (VNM THA IDN PHL MYS) and phone shots. Card units sit beside the number. Releases table closes inside the 800px cover. Phone nav wraps so every section is on the first screen. main.ts twice and check-data pass. README written.
Next for a v2: the exports card title still wraps to two lines; life expectancy's 2021 jump is the stored WDI series; peer lines on Compare use five-year steps, so the table shows dashes between them.

Done: V2 cover uses one NSO headline, an NSO official row and a WDI card row, a fixed releases table, larger type, unit axes and captions, annual 2000-2025 economy peers, compare rank plus CSV with all six countries, about panels and CSV on topic pages, and a two-column phone grid. Four screenshots retaken. check-data and main.ts pass. 2,738 figures, 38 indicators.
Next: people, work, trade, society and environment peers are still five-year steps. Regions page was not added. Do not invent figures.

Done: V3 puts the second World Bank row back (12 cards), shows each unit under the value, keeps the NSO row inside the content width, and gives the cover growth chart a full plot with labels off the line. Economy's lower charts sit fully in the 800px frame. Compare has the WDI source line under the latest-year bars. NSO money reads US$499.24 bn. Phone shot ends on whole cards, including Exports of GDP. check-data and main.ts pass. 2,738 figures, 38 indicators.
Next: no new fetch this pass. Do not invent figures.
