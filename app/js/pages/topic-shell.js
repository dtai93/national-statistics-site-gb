import { href } from "../state.js";
import { esc } from "../charts/scale.js";
import { figureCard } from "../widgets/figure-card.js";
import { shortSource } from "../format.js";

const RANGES = [
  ["", "All years"],
  ["2005", "From 2005"],
  ["2010", "From 2010"],
  ["2015", "From 2015"],
  ["2020", "From 2020"],
];

export function fromYear(route) {
  const n = Number(route.params.get("from"));
  return Number.isFinite(n) && n > 1900 ? n : 0;
}

export function legend(items) {
  return `<div class="legend">${items.map((item) => `<span><i class="swatch" style="background:${item.color}"></i>${esc(item.name)}</span>`).join("")}</div>`;
}

export function renderTopic(root, route, model) {
  const from = route.params.get("from") || "";
  const chips = RANGES.map(([value, label]) => {
    const on = from === value ? " is-on" : "";
    return `<a class="chip${on}" href="${href(route.path, { from: value })}">${label}</a>`;
  }).join("");
  const cards = model.cards.filter(Boolean).map(figureCard).join("");
  const charts = model.charts.map((chart) => `<figure class="panel">
      <figcaption><strong>${esc(chart.title)}</strong><span class="cap">${esc(chart.unit || "")} | ${esc(chart.years)} | <a href="${esc(chart.url)}" target="_blank" rel="noopener">${esc(shortSource(chart.source))}</a></span></figcaption>
      ${chart.legend || ""}
      ${chart.svg}
    </figure>`).join("");
  root.innerHTML = `<article class="page">
    <header class="page-head">
      <p class="kicker">${esc(model.kicker)}</p>
      <h1>${esc(model.title)}</h1>
      <div class="chips" role="group" aria-label="Year range">${chips}</div>
    </header>
    <div class="kpi-grid kpi-4">${cards}</div>
    <div class="chart-grid">${charts}</div>
    <section class="meaning"><h2>What this means</h2><p>${model.meaning}</p></section>
  </article>`;
}
