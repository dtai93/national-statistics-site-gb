import { HEADLINES } from "../../data/headline.js";
import { RELEASES } from "../../data/releases.js";
import { INDICATORS } from "../../data/indicators.js";
import { SERIES as PEOPLE } from "../../data/series-people.js";
import { SERIES as ECON } from "../../data/series-economy.js";
import { SERIES as WORK } from "../../data/series-work.js";
import { SERIES as TRADE } from "../../data/series-trade.js";
import { SERIES as SOC } from "../../data/series-society.js";
import { SERIES as ENV } from "../../data/series-environment.js";
import { figureCard } from "../widgets/figure-card.js";
import { sourceNote } from "../widgets/source-note.js";
import { lineChart } from "../charts/line.js";
import { barChart } from "../charts/bar.js";
import { esc } from "../charts/scale.js";
import { cardFrom, metaMap } from "./card-from.js";
import { formatValue, countryName } from "../format.js";

const ALL = Object.assign({}, PEOPLE, ECON, WORK, TRADE, SOC, ENV);
const META = metaMap(INDICATORS);
const IDS = ["population", "life-expectancy", "gdp", "gdp-growth", "gdp-per-capita", "inflation", "unemployment", "exports-share", "internet-users", "forest-area", "poverty-3usd", "electricity-access"];
const SHORT = { "exports-share": "Exports", "life-expectancy": "Life expectancy", "electricity-access": "Electricity access", "internet-users": "Internet users", "poverty-3usd": "Poverty, $3 a day", "forest-area": "Forest area", inflation: "Inflation" };
const COLORS = { VNM: "#9b1c1c", THA: "#0e6e66", IDN: "#c45378", PHL: "#1d6a9a", MYS: "#8a5a12", KHM: "#3f5c6b" };
const METHOD = "NSO and the World Bank WDI publish different 2025 values for population and GDP per capita because each office uses its own methods. Both are shown, each with its source.";

export async function render(root) {
  const nsoPop = HEADLINES.find((h) => h.id === "population-2025");
  const nsoGrowth = HEADLINES.find((h) => h.id === "gdp-growth-2025");
  const popRel = pick("Average population", "2025");
  const gMeta = META["gdp-growth"];
  const pMeta = META["gdp-per-capita"];
  const official = [
    pick("GDP growth", "2026, nine months"),
    pick("Average CPI", "2026, ten months"),
    pick("Exports of goods", "2026, ten months"),
    pick("Imports of goods", "2026, ten months"),
    pick("Disbursed FDI", "2026, ten months"),
    pick("Average population", "2025"),
  ].map(officialCard).join("");
  const cards = IDS.map((id) => {
    const card = cardFrom(META[id], ALL[id].VNM);
    if (SHORT[id]) card.label = SHORT[id];
    return figureCard(card);
  }).join("");
  const growth = lineChart([{ name: "GDP growth", color: "#9b1c1c", points: ECON["gdp-growth"].VNM }], { highlightLast: true, width: 780, height: 150 });
  const peers = Object.keys(COLORS).map((iso) => {
    const last = ECON["gdp-per-capita"][iso].slice(-1)[0];
    return { label: countryName(iso), value: last[1], color: COLORS[iso], text: formatValue(last[1], "current US$", 0) };
  }).sort((a, b) => b.value - a.value);
  const bars = barChart(peers, { padL: 102, width: 480, rowH: 22 });
  const releases = RELEASES.map((r) => `<div class="release"><a href="${esc(r.source_url)}" target="_blank" rel="noopener">${esc(r.label)}</a><span>${esc(releaseValue(r))}</span><span>${esc(r.period)} · ${esc(r.released)}</span></div>`).join("");
  root.innerHTML = `<article class="page">
    <header class="hero">
      <p class="kicker">National statistics desk</p>
      <h1>Viet Nam in 2025: ${esc(nsoPop.value)} million people, GDP growth ${esc(nsoGrowth.value)}%.</h1>
      <p class="hero-src">${esc(nsoPop.source)}, full year ${esc(nsoPop.year)}, issued ${esc(popRel.released)}. <a href="${esc(nsoGrowth.source_url)}" target="_blank" rel="noopener">Socio-economic situation in the fourth quarter and 2025</a>.</p>
      <p class="method">${esc(METHOD)}</p>
    </header>
    <section class="band">
      <h2>Latest official figures — National Statistics Office of Viet Nam</h2>
      <div class="official-row">${official}</div>
    </section>
    <section class="band">
      <h2>Long-run series — World Bank WDI</h2>
      <div class="kpi-grid kpi-6">${cards}</div>
    </section>
    <div class="split">
      <figure class="panel"><figcaption><strong>GDP growth, constant prices</strong></figcaption>${growth}${sourceNote(gMeta.source, gMeta.source_url)}<p class="srcnote">${ECON["gdp-growth"].VNM[0][0]}–${ECON["gdp-growth"].VNM.slice(-1)[0][0]}. Latest year marked.</p></figure>
      <figure class="panel"><figcaption><strong>Viet Nam vs ASEAN peers</strong></figcaption>${bars}${sourceNote(pMeta.source, pMeta.source_url)}<p class="srcnote">GDP per capita, latest year published for each country (2025 in this pull).</p></figure>
    </div>
    <section class="panel releases-panel"><h2>Latest national releases</h2><div class="releases">${releases}</div></section>
  </article>`;
}

function pick(label, period) {
  const row = RELEASES.find((r) => r.label === label && r.period === period);
  if (!row) throw new Error("missing release " + label + " " + period);
  return row;
}

function officialCard(r) {
  const label = r.label === "Average population" ? "Population" : r.label === "Exports of goods" ? "Goods exports" : r.label === "Imports of goods" ? "Goods imports" : r.label;
  return `<article class="fig official">
    <header><h3>${esc(label)}</h3></header>
    <p class="val">${esc(releaseValue(r))}</p>
    <p class="src">${esc(r.period)} · issued ${esc(r.released)}</p>
    <p class="src"><a href="${esc(r.source_url)}" target="_blank" rel="noopener">NSO Viet Nam</a></p>
  </article>`;
}

function releaseValue(r) {
  if (r.unit === "%") return formatValue(r.value, "%", 2);
  return formatValue(r.value, r.unit);
}
