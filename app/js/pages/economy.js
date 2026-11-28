import { SERIES } from "../../data/series-economy.js";
import { INDICATORS } from "../../data/indicators.js";
import { HEADLINES } from "../../data/headline.js";
import { lineChart } from "../charts/line.js";
import { stackChart } from "../charts/stack.js";
import { formatValue, yearSpan } from "../format.js";
import { esc } from "../charts/scale.js";
import { cardFrom, metaMap, sliceFrom } from "./card-from.js";
import { fromYear, legend, renderTopic, seriesCsv } from "./topic-shell.js";

const META = metaMap(INDICATORS);
const SECTORS = [
  ["agriculture-share", "Agriculture", "#8a5a12"],
  ["industry-share", "Industry", "#9b1c1c"],
  ["services-share", "Services", "#0e6e66"],
];

export async function render(root, route) {
  const from = fromYear(route);
  const gdp = sliceFrom(SERIES.gdp.VNM, from);
  const growth = sliceFrom(SERIES["gdp-growth"].VNM, from);
  const ppc = sliceFrom(SERIES["gdp-per-capita"].VNM, from);
  const inflation = sliceFrom(SERIES.inflation.VNM, from);
  const layers = SECTORS.map(([id, name, color]) => ({ name, color, points: sliceFrom(SERIES[id].VNM, from) }));
  const gLast = growth[growth.length - 1];
  const gdpLast = gdp[gdp.length - 1];
  const ppcLast = ppc[ppc.length - 1];
  const infLast = inflation[inflation.length - 1];
  const sec = layers.map((layer) => layer.points[layer.points.length - 1]);
  const nsoG = HEADLINES.find((h) => h.id === "gdp-growth-2025");
  const nsoP = HEADLINES.find((h) => h.id === "gdp-per-capita-2025");
  const nsoC = HEADLINES.find((h) => h.id === "cpi-2025");
  const meaning = `World Bank GDP in current dollars was ${esc(formatValue(gdpLast[1], "current US$"))} in ${gdpLast[0]}, or ${esc(formatValue(ppcLast[1], "current US$", 0))} per person. Constant-price growth was ${esc(formatValue(gLast[1], "%", 2))} in ${gLast[0]}. The National Statistics Office reports the same 2025 growth, ${esc(nsoG.value)}%, and a GDP per capita of ${esc(formatValue(nsoP.value, "USD"))}, against the World Bank's ${esc(formatValue(ppcLast[1], "current US$", 0))}. In ${sec[0][0]} agriculture was ${sec[0][1]}% of GDP, industry ${sec[1][1]}% and services ${sec[2][1]}%. Consumer-price inflation was ${esc(formatValue(infLast[1], "%", 1))} in ${infLast[0]}. The Office's full-year average CPI for ${esc(nsoC.year)} was ${esc(nsoC.value)}%.`;
  renderTopic(root, route, {
    kicker: "Economy",
    title: "Output, growth and prices",
    cards: ["gdp", "gdp-growth", "gdp-per-capita", "inflation"].map((id) => cardFrom(META[id], sliceFrom(SERIES[id].VNM, from))),
    charts: [
      chart("GDP, current US$", META.gdp, gdp, lineChart([{ name: "GDP", color: "#9b1c1c", points: gdp }], { highlightLast: true, unit: "current US$", width: 640, height: 176 })),
      chart("GDP growth", META["gdp-growth"], growth, lineChart([{ name: "GDP growth", color: "#0e6e66", points: growth }], { highlightLast: true, unit: "%", callouts: [2020], yearLabel: true, width: 640, height: 176 })),
      { title: "GDP by sector", unit: "% of GDP", source: META["agriculture-share"].source, url: META["agriculture-share"].source_url, years: yearSpan(layers[0].points), legend: legend(layers), svg: stackChart(layers, { percent: true, width: 640, height: 168 }) },
      chart("Inflation, consumer prices", META.inflation, inflation, lineChart([{ name: "Inflation", color: "#8a5a12", points: inflation }], { highlightLast: true, unit: "%", width: 640, height: 176 })),
    ],
    about: `GDP is output at purchaser prices. Growth is the yearly change at constant prices. Per person divides GDP by the mid-year population. Inflation is the yearly change in consumer prices. Source: World Bank WDI. Last year: ${gdpLast[0]}.`,
    csv: seriesCsv("economy.csv", ["gdp", "gdp-growth", "gdp-per-capita", "inflation"].map((id) => META[id]), SERIES),
    meaning,
  });
}

function chart(title, meta, points, svg) {
  return { title, unit: meta.unit, source: meta.source, url: meta.source_url, years: yearSpan(points), svg };
}
