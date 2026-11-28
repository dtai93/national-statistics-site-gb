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
