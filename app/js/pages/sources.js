import { INDICATORS } from "../../data/indicators.js";
import { RELEASES } from "../../data/releases.js";
import { esc } from "../charts/scale.js";

export async function render(root) {
  const docs = [];
  RELEASES.forEach((row) => {
    const found = docs.find((d) => d.source_url === row.source_url);
    if (found) found.took.push(row.label);
    else docs.push({ release: row.release, source_url: row.source_url, released: row.released, took: [row.label] });
  });
  const nsoRows = docs.map((d) => `<tr><td>National Statistics Office of Viet Nam</td><td>${esc(d.release)} (${esc(d.released)}): ${esc(d.took.join("; "))}</td><td><a href="${esc(d.source_url)}" target="_blank" rel="noopener">Release</a></td><td>28 Nov 2026</td></tr>`).join("");
  const wdiRows = INDICATORS.map((d) => `<tr><td>${esc(d.source)}</td><td>${esc(d.name)} (${esc(d.unit)}). ${esc(d.definition)}</td><td><a href="${esc(d.source_url)}" target="_blank" rel="noopener">Series</a></td><td>28 Nov 2026</td></tr>`).join("");
  root.innerHTML = `<article class="page">
    <header class="page-head"><p class="kicker">Sources</p><h1>Methodology and sources</h1></header>
    <section class="meaning"><h2>How the figures were handled</h2>
      <p>NSO and the World Bank WDI publish different 2025 values for population and GDP per capita because each office uses its own methods. Both are shown, each with its source.</p>
      <p>Sen Atlas copies published numbers. It does not estimate, interpolate or fill a missing year. A blank in a table is a year the source did not publish in this pull. World Bank values are the World Development Indicators API figures fetched on 28 November 2026, rounded only to the decimal places stored with each indicator. Viet Nam keeps every year that had a value. For economy indicators, Thailand, Indonesia, the Philippines, Malaysia and Cambodia also keep every published year from 2000 through 2025. On people, work, trade, society and environment, those peers still keep years divisible by five, plus the latest year. National Statistics Office figures are the numbers written in the English release, including when the release itself says estimated. Where the Office and the World Bank disagree — 2025 population and 2025 GDP per capita — both are shown, each with its own source.</p>
    </section>
    <section class="panel" style="margin-top:8px"><h2>How to cite</h2>
      <p>Sen Atlas, Viet Nam in figures, indicator name, year, then the original source named on the figure. Example: Sen Atlas, Viet Nam in figures, GDP per capita, 2025, National Statistics Office of Viet Nam, socio-economic situation in the fourth quarter and 2025 (issued 6 January 2026). Page updated 28 November 2026.</p>
    </section>
    <section class="panel" style="margin-top:8px"><h2>Source table</h2>
      <table class="data"><tr><th>Source</th><th>What we took</th><th>URL</th><th>Fetched</th></tr>${nsoRows}${wdiRows}</table>
    </section>
  </article>`;
}
