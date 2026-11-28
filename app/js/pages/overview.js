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
import { lineChart } from "../charts/line.js";
import { barChart } from "../charts/bar.js";
import { esc } from "../charts/scale.js";
import { cardFrom, metaMap } from "./card-from.js";
import { formatValue, countryName, shortSource } from "../format.js";

const ALL = Object.assign({}, PEOPLE, ECON, WORK, TRADE, SOC, ENV);
const META = metaMap(INDICATORS);
const IDS = [
  "population", "gdp", "gdp-growth", "gdp-per-capita", "inflation", "exports-share",
  "life-expectancy", "unemployment", "internet-users", "forest-area", "poverty-3usd", "electricity-access",
];
const SHORT = {
  "exports-share": "Exports",
  inflation: "Inflation",
  "life-expectancy": "Life expectancy",
  unemployment: "Unemployment",
  "internet-users": "Internet users",
  "forest-area": "Forest area",
  "poverty-3usd": "Poverty $3/day",
  "electricity-access": "Electricity access",
};
const COLORS = { VNM: "#9b1c1c", THA: "#0e6e66", IDN: "#c45378", PHL: "#1d6a9a", MYS: "#8a5a12", KHM: "#3f5c6b" };
const METHOD = "NSO and World Bank WDI use different methods, so their 2025 population and GDP per capita differ. Both are shown, each with its source.";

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
  const gPts = ECON["gdp-growth"].VNM;
  const growth = lineChart([{ name: "GDP growth", color: "#9b1c1c", points: gPts }], { highlightLast: true, yearLabel: true, callouts: [2020], unit: "%", width: 740, height: 210 });
  const peers = Object.keys(COLORS).map((iso) => {
    const last = ECON["gdp-per-capita"][iso].slice(-1)[0];
    return { label: countryName(iso), value: last[1], color: COLORS[iso], text: formatValue(last[1], "current US$", 0) };
  }).sort((a, b) => b.value - a.value);
  const bars = barChart(peers, { padL: 102, width: 480, rowH: 30, unit: "US$" });
  const peerYear = ECON["gdp-per-capita"].VNM.slice(-1)[0][0];
  const releases = releaseTable();
  root.innerHTML = `<article class="page cover">
    <header class="hero">
      <p class="kicker">National statistics desk</p>
      <h1>Viet Nam in 2025: ${esc(nsoPop.value)} million people, GDP growth ${esc(nsoGrowth.value)}%.</h1>
      <p class="hero-src">${esc(nsoPop.source)}, full year ${esc(nsoPop.year)}, issued ${esc(popRel.released)}. <a href="${esc(nsoGrowth.source_url)}" target="_blank" rel="noopener">Socio-economic situation in the fourth quarter and 2025</a>.</p>
      <p class="method">${METHOD}</p>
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
      <figure class="panel"><figcaption><strong>GDP growth, constant prices</strong><span class="cap">% | ${gPts[0][0]}–${gPts[gPts.length - 1][0]} | <a href="${esc(gMeta.source_url)}" target="_blank" rel="noopener">${esc(shortSource(gMeta.source))}</a></span></figcaption>${growth}</figure>
      <figure class="panel"><figcaption><strong>Viet Nam vs ASEAN peers</strong><span class="cap">US$ per person | ${peerYear} | <a href="${esc(pMeta.source_url)}" target="_blank" rel="noopener">${esc(shortSource(pMeta.source))}</a></span></figcaption>${bars}</figure>
    </div>
    <section class="panel releases-panel"><h2>Latest national releases</h2>${releases}</section>
    <p class="cover-foot">${figureCount()} figures | ${INDICATORS.length} indicators | sources: NSO Viet Nam, World Bank WDI | data fetched 2026-11-28</p>
  </article>`;
}

function figureCount() {
  let n = RELEASES.length;
  Object.values(ALL).forEach((block) => {
    Object.values(block).forEach((points) => { n += points.length; });
  });
  return n;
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
    <p class="src">${esc(shortPeriod(r.period))}</p>
    <p class="src">Issued ${esc(r.released)} · <a href="${esc(r.source_url)}" target="_blank" rel="noopener">NSO Viet Nam</a></p>
  </article>`;
}

function releaseTable() {
  const shown = new Set(["GDP growth|2026, nine months", "Average CPI|2026, ten months", "Exports of goods|2026, ten months", "Imports of goods|2026, ten months", "Disbursed FDI|2026, ten months", "Average population|2025"]);
  const full = RELEASES.filter((r) => r.period === "2025" && !shown.has(r.label + "|" + r.period));
  const ytd = RELEASES.filter((r) => r.period !== "2025" && !shown.has(r.label + "|" + r.period));
  const ytdBlock = ytd.length ? groupRows("2026 year to date", ytd) : "";
  return `<table class="rel">
    <thead><tr><th>Indicator</th><th class="num">Value</th><th>Period</th><th>Issued</th><th>Source</th></tr></thead>
    <tbody>${groupRows("2025 full year", full)}${ytdBlock}</tbody>
  </table>`;
}

function groupRows(title, rows) {
  const head = `<tr class="group"><td colspan="5">${esc(title)}</td></tr>`;
  return head + rows.map((r) => `<tr><td>${esc(r.label)}</td><td class="num">${esc(releaseValue(r))}</td><td>${esc(r.period)}</td><td>${esc(r.released)}</td><td><a href="${esc(r.source_url)}" target="_blank" rel="noopener">NSO Viet Nam</a></td></tr>`).join("");
}

function shortPeriod(period) {
  if (period === "2026, nine months") return "9 months of 2026";
  if (period === "2026, ten months") return "10 months of 2026";
  if (period === "2025") return "Full year 2025";
  return period;
}

function releaseValue(r) {
  if (r.unit === "%") return formatValue(r.value, "%", 2);
  return formatValue(r.value, r.unit);
}
