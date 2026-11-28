import { sparkline } from "../charts/spark.js";
import { esc } from "../charts/scale.js";

export function figureCard(fig) {
  const spark = fig.spark && fig.spark.length > 1 ? sparkline(fig.spark) : "";
  const source = fig.href
    ? `<a href="${esc(fig.href)}" target="_blank" rel="noopener">${esc(fig.source)}</a>`
    : esc(fig.source);
  const unit = fig.unit ? `<span class="unit"> ${esc(fig.unit)}</span>` : "";
  return `<article class="fig">
    <header><h3>${esc(fig.label)}</h3><span class="yr">${esc(fig.year)}</span></header>
    <p class="val">${esc(fig.value)}${unit}</p>
    <div class="fig-row"><p class="chg">${esc(fig.change || "")}</p>${spark}</div>
    <p class="src">Source: ${source}, ${esc(fig.year)}</p>
  </article>`;
}
