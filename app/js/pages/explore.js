import { INDICATORS } from "../../data/indicators.js";
import { SERIES as PEOPLE } from "../../data/series-people.js";
import { SERIES as ECON } from "../../data/series-economy.js";
import { SERIES as WORK } from "../../data/series-work.js";
import { SERIES as TRADE } from "../../data/series-trade.js";
import { SERIES as SOC } from "../../data/series-society.js";
import { SERIES as ENV } from "../../data/series-environment.js";
import { COUNTRIES, countryName, formatValue, yearSpan } from "../format.js";
import { href, readRoute } from "../state.js";
import { esc } from "../charts/scale.js";
import { lineChart } from "../charts/line.js";
import { sourceNote } from "../widgets/source-note.js";

const ALL = Object.assign({}, PEOPLE, ECON, WORK, TRADE, SOC, ENV);
const TOPICS = [["", "All topics"], ["people", "People"], ["economy", "Economy"], ["work", "Work"], ["trade", "Trade"], ["society", "Society"], ["environment", "Environment"]];

export async function render(root, route) {
  const q = route.params.get("q") || "";
  const topic = route.params.get("topic") || "";
  const view = route.params.get("view") === "table" ? "table" : "chart";
  const requested = route.params.get("ind") || "population";
  const meta = INDICATORS.find((d) => d.id === requested) || INDICATORS[0];
  const points = (ALL[meta.id] && ALL[meta.id].VNM) || [];
  const keep = { ind: meta.id, view, topic, q };
  const topicChips = TOPICS.map(([id, label]) => `<a class="chip${topic === id ? " is-on" : ""}" href="${href("/explore", Object.assign({}, keep, { topic: id }))}">${label}</a>`).join("");
  const viewChips = ["chart", "table"].map((id) => `<a class="${view === id ? "is-on" : ""}" href="${href("/explore", Object.assign({}, keep, { view: id }))}">${id === "chart" ? "Chart" : "Table"}</a>`).join("");
  const csvUrl = URL.createObjectURL(new Blob([toCsv(meta, ALL[meta.id] || {})], { type: "text/csv" }));
  const visual = view === "table"
    ? `<table class="data"><tr><th>Year</th><th>${esc(meta.name)}</th></tr>${points.map((p) => `<tr><td>${p[0]}</td><td>${esc(formatValue(p[1], meta.unit, meta.decimals))}</td></tr>`).join("")}</table>`
    : lineChart([{ name: meta.name, color: "#9b1c1c", points }], { highlightLast: true, yearLabel: true, unit: meta.unit });
  root.innerHTML = `<article class="page">
    <header class="page-head"><p class="kicker">Explore</p><h1>Indicator explorer</h1></header>
    <div class="tools"><input id="q" type="search" placeholder="Search indicators" value="${esc(q)}" aria-label="Search indicators"></div>
    <div class="chips">${topicChips}</div>
    <div class="explore">
      <div class="ind-list" id="list"></div>
      <section class="panel">
        <h2>${esc(meta.name)}</h2>
        <p>${esc(meta.definition)}</p>
        <p>Unit: ${esc(meta.unit)}. Viet Nam series ${esc(yearSpan(points))}.</p>
        <div class="tools"><span class="seg">${viewChips}</span> <a id="csv" href="${csvUrl}" download="${esc(meta.id)}.csv">Download CSV</a></div>
        ${sourceNote(meta.source, meta.source_url)}
        ${visual}
      </section>
    </div>
  </article>`;
  const input = root.querySelector("#q");
  const list = root.querySelector("#list");
  const paint = () => { list.innerHTML = items(input.value, topic, view, meta.id); };
  paint();
  input.addEventListener("input", () => {
    const obj = Object.fromEntries(readRoute().params.entries());
    if (input.value) obj.q = input.value; else delete obj.q;
    history.replaceState(null, "", href("/explore", obj));
    paint();
  });
}

function items(q, topic, view, current) {
  const query = q.trim().toLowerCase();
  const rows = INDICATORS.filter((d) => (!topic || d.topic === topic) && (!query || (d.name + " " + d.topic).toLowerCase().includes(query)));
  if (!rows.length) return `<p class="empty">No indicators match.</p>`;
  return rows.map((d) => `<a class="${d.id === current ? "is-on" : ""}" href="${href("/explore", { ind: d.id, view, topic, q })}"><strong>${esc(d.name)}</strong><br><span class="topic">${esc(d.topic)} · ${esc(d.unit)}</span></a>`).join("");
}

function toCsv(meta, block) {
  const lines = ["iso,country,year,value,unit,source"];
  COUNTRIES.forEach(([iso]) => {
    (block[iso] || []).forEach(([year, value]) => {
      lines.push([iso, countryName(iso), year, value, meta.unit, meta.source].map(cell).join(","));
    });
  });
  return lines.join("\n");
}

function cell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
