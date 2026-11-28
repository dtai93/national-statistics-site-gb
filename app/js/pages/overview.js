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
const COLORS = { VNM: "#9b1c1c", THA: "#0e6e66", IDN: "#c45378", PHL: "#1d6a9a", MYS: "#8a5a12", KHM: "#3f5c6b" };

export async function render(root) {
  const nsoPop = HEADLINES.find((h) => h.id === "population-2025");
  const nsoGrowth = HEADLINES.find((h) => h.id === "gdp-growth-2025");
  const nsoPpc = HEADLINES.find((h) => h.id === "gdp-per-capita-2025");
  const gdp = ECON.gdp.VNM[ECON.gdp.VNM.length - 1];
  const ppc = ECON["gdp-per-capita"].VNM[ECON["gdp-per-capita"].VNM.length - 1];
  const gMeta = META["gdp-growth"];
  const pMeta = META["gdp-per-capita"];
  const cards = IDS.map((id) => figureCard(cardFrom(META[id], ALL[id].VNM))).join("");
  const growth = lineChart([{ name: "GDP growth", color: "#9b1c1c", points: ECON["gdp-growth"].VNM }], { highlightLast: true, width: 780, height: 168 });
  const peers = Object.keys(COLORS).map((iso) => {
    const last = ECON["gdp-per-capita"][iso].slice(-1)[0];
    return { label: countryName(iso), value: last[1], color: COLORS[iso], text: formatValue(last[1], "current US$", 0) };
  }).sort((a, b) => b.value - a.value);
  const bars = barChart(peers, { padL: 102, width: 480, rowH: 24 });
  const releases = RELEASES.map((r) => `<div class="release"><a href="${esc(r.source_url)}" target="_blank" rel="noopener">${esc(r.label)}</a><span>${esc(releaseValue(r))}</span><span>${esc(r.period)} · ${esc(r.released)}</span></div>`).join("");
  root.innerHTML = `<article class="page">
    <header class="hero">
      <p class="kicker">National statistics desk</p>
      <h1>Viet Nam: ${esc(nsoPop.value)} million people, GDP ${esc(formatValue(gdp[1], "current US$"))} in ${gdp[0]}, growth ${esc(nsoGrowth.value)}%.</h1>
      <p class="hero-src">Average population ${esc(nsoPop.value)} million and GDP growth ${esc(nsoGrowth.value)}%: ${esc(nsoPop.source)}, ${esc(nsoPop.year)}. GDP ${esc(formatValue(gdp[1], "current US$"))}: ${esc(META.gdp.source)}, ${gdp[0]}. NSO GDP per capita ${esc(formatValue(nsoPpc.value, "USD"))}; World Bank ${esc(formatValue(ppc[1], "current US$", 0))} in ${ppc[0]}.</p>
    </header>
    <div class="kpi-grid kpi-6">${cards}</div>
    <div class="split">
      <figure class="panel"><figcaption><strong>GDP growth, constant prices</strong></figcaption>${growth}${sourceNote(gMeta.source, gMeta.source_url)}<p class="srcnote">${ECON["gdp-growth"].VNM[0][0]}–${ECON["gdp-growth"].VNM.slice(-1)[0][0]}. Latest year marked.</p></figure>
      <figure class="panel"><figcaption><strong>Viet Nam vs ASEAN peers</strong></figcaption>${bars}${sourceNote(pMeta.source, pMeta.source_url)}<p class="srcnote">GDP per capita, latest year published for each country (2025 in this pull).</p></figure>
    </div>
    <section class="panel" style="margin-top:8px"><h2>Latest national releases</h2><div class="releases">${releases}</div></section>
  </article>`;
}

function releaseValue(r) {
  if (r.unit === "%") return formatValue(r.value, "%", 2);
  return formatValue(r.value, r.unit);
}
