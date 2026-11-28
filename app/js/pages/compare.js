import { INDICATORS } from "../../data/indicators.js";
import { SERIES as PEOPLE } from "../../data/series-people.js";
import { SERIES as ECON } from "../../data/series-economy.js";
import { SERIES as WORK } from "../../data/series-work.js";
import { SERIES as TRADE } from "../../data/series-trade.js";
import { SERIES as SOC } from "../../data/series-society.js";
import { SERIES as ENV } from "../../data/series-environment.js";
import { COUNTRIES, countryName, formatValue, shortSource } from "../format.js";
import { href } from "../state.js";
import { esc } from "../charts/scale.js";
import { lineChart } from "../charts/line.js";
import { barChart } from "../charts/bar.js";


const ALL = Object.assign({}, PEOPLE, ECON, WORK, TRADE, SOC, ENV);
const COLORS = { VNM: "#9b1c1c", THA: "#0e6e66", IDN: "#c45378", PHL: "#1d6a9a", MYS: "#8a5a12", KHM: "#3f5c6b" };

export async function render(root, route) {
  const requested = route.params.get("ind") || "gdp-per-capita";
  const meta = INDICATORS.find((d) => d.id === requested) || INDICATORS.find((d) => d.id === "gdp-per-capita");
  let chosen = (route.params.get("c") || "VNM,THA,IDN,PHL,MYS,KHM").split(",").map((s) => s.trim()).filter((iso) => COLORS[iso]);
  if (!chosen.includes("VNM")) chosen.unshift("VNM");
  const block = ALL[meta.id] || {};
  const options = INDICATORS.map((d) => `<option value="${esc(d.id)}"${d.id === meta.id ? " selected" : ""}>${esc(d.name)}</option>`).join("");
  const chips = COUNTRIES.map(([iso, name]) => {
    const on = chosen.includes(iso);
    let next = iso === "VNM" || !on ? chosen.concat(iso) : chosen.filter((c) => c !== iso);
    next = [...new Set(next)];
    if (!next.includes("VNM")) next.unshift("VNM");
    return `<a class="chip${on ? " is-on" : ""}" href="${href("/compare", { ind: meta.id, c: next.join(",") })}">${esc(name)}</a>`;
  }).join("");
  const lines = chosen.map((iso) => ({ name: countryName(iso), color: COLORS[iso], points: block[iso] || [] }));
  const latest = chosen.map((iso) => {
    const pts = block[iso] || [];
    if (!pts.length) return null;
    const last = pts[pts.length - 1];
    return { label: countryName(iso), value: last[1], year: last[0], color: COLORS[iso], text: formatValue(last[1], meta.unit, meta.decimals) };
  }).filter(Boolean).sort((a, b) => b.value - a.value);
  const years = [...new Set(chosen.flatMap((iso) => (block[iso] || []).map((p) => p[0])))].sort((a, b) => a - b);
  const span = years.length ? years[0] + "–" + years[years.length - 1] : "no years";
  const axisUnit = meta.unit === "current US$" || meta.unit === "USD" ? "US$" : meta.unit;
  const rankText = rankLine(meta, block);
  const csvUrl = URL.createObjectURL(new Blob([toCsv(meta, block)], { type: "text/csv" }));
  const head = `<tr><th>Year</th>${chosen.map((iso) => `<th>${esc(countryName(iso))}</th>`).join("")}</tr>`;
  const body = years.map((year) => `<tr><td>${year}</td>${chosen.map((iso) => {
    const hit = (block[iso] || []).find((p) => p[0] === year);
    return `<td>${hit ? esc(formatValue(hit[1], meta.unit, meta.decimals)) : "–"}</td>`;
  }).join("")}</tr>`).join("");
  root.innerHTML = `<article class="page">
    <header class="page-head"><p class="kicker">Compare</p><h1>${esc(meta.name)}</h1></header>
    <div class="tools"><label>Indicator <select id="ind">${options}</select></label> <a class="download" href="${csvUrl}" download="${esc(meta.id)}-compare.csv">Download CSV</a></div>
    <div class="chips" role="group" aria-label="Countries">${chips}</div>
    <p class="rank">${esc(rankText)}</p>
    <p>${esc(meta.definition)} Unit: ${esc(meta.unit)}.</p>
    <div class="split">
      <figure class="panel"><figcaption><strong>Over time</strong><span class="cap">${esc(meta.unit)} | ${esc(span)} | <a href="${esc(meta.source_url)}" target="_blank" rel="noopener">${esc(shortSource(meta.source))}</a></span></figcaption><div class="legend">${lines.map((s) => `<span><i class="swatch" style="background:${s.color}"></i>${esc(s.name)}</span>`).join("")}</div>${lineChart(lines, { highlightLast: chosen.length < 2, unit: meta.unit })}<p class="srcnote">Lines join published years only. A missing year stays a gap.</p></figure>
      <figure class="panel"><figcaption><strong>Latest published year</strong><span class="cap">${esc(meta.unit)} | newest year per country | <a href="${esc(meta.source_url)}" target="_blank" rel="noopener">${esc(shortSource(meta.source))}</a></span></figcaption>${barChart(latest, { padL: 110, width: 480, unit: axisUnit })}<p class="srcnote">Source: ${esc(meta.source)}. Each bar is that country's newest published year.</p></figure>
    </div>
    <section class="panel" style="margin-top:8px"><h2>All published years</h2><table class="data">${head}${body}</table></section>
  </article>`;
  root.querySelector("#ind").addEventListener("change", (e) => {
    location.hash = href("/compare", { ind: e.target.value, c: chosen.join(",") });
  });
}

function rankLine(meta, block) {
  const vnm = block.VNM || [];
  const rankYear = vnm.some((p) => p[0] === 2025) ? 2025 : (vnm.length ? vnm[vnm.length - 1][0] : null);
  if (rankYear == null) return "Viet Nam has no published year in this series.";
  const board = COUNTRIES.map(([iso]) => {
    const hit = (block[iso] || []).find((p) => p[0] === rankYear);
    return hit ? { iso, value: hit[1] } : null;
  }).filter(Boolean).sort((a, b) => b.value - a.value);
  const place = board.findIndex((row) => row.iso === "VNM");
  if (place < 0) return "Viet Nam has no " + rankYear + " value in this series.";
  return "Viet Nam: " + ordinal(place + 1) + " of " + board.length + " on " + meta.name + ", " + rankYear + ".";
}

function ordinal(n) {
  const v = n % 100;
  const suf = v >= 11 && v <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th";
  return n + suf;
}

function toCsv(meta, block) {
  const lines = ["iso,country,year,value,unit,source"];
  COUNTRIES.forEach(([iso, name]) => {
    (block[iso] || []).forEach(([year, value]) => {
      lines.push([iso, name, year, value, meta.unit, meta.source].map(cell).join(","));
    });
  });
  return lines.join("\n");
}

function cell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
