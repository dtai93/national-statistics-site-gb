import { SERIES } from "../../data/series-work.js";
import { INDICATORS } from "../../data/indicators.js";
import { HEADLINES } from "../../data/headline.js";
import { lineChart } from "../charts/line.js";
import { stackChart } from "../charts/stack.js";
import { shareBar } from "../charts/pyramid-or-share.js";
import { yearSpan } from "../format.js";
import { esc } from "../charts/scale.js";
import { cardFrom, metaMap, sliceFrom } from "./card-from.js";
import { fromYear, legend, renderTopic, seriesCsv } from "./topic-shell.js";

const META = metaMap(INDICATORS);
const JOBS = [
  ["employment-agriculture", "Agriculture", "#8a5a12"],
  ["employment-industry", "Industry", "#9b1c1c"],
  ["employment-services", "Services", "#0e6e66"],
];

export async function render(root, route) {
  const from = fromYear(route);
  const part = sliceFrom(SERIES["labour-participation"].VNM, from);
  const female = sliceFrom(SERIES["labour-participation-female"].VNM, from);
  const unemp = sliceFrom(SERIES.unemployment.VNM, from);
  const layers = JOBS.map(([id, name, color]) => ({ name, color, points: sliceFrom(SERIES[id].VNM, from) }));
  const last = layers.map((layer) => layer.points[layer.points.length - 1]);
  const nsoU = HEADLINES.find((h) => h.id === "unemployment-2025");
  const nsoL = HEADLINES.find((h) => h.id === "labour-force-2025");
  const meaning = `The World Bank participation rate for people aged 15 and over was ${part[part.length - 1][1]}% in ${part[part.length - 1][0]}, and ${female[female.length - 1][1]}% for women in ${female[female.length - 1][0]}. Modelled unemployment was ${unemp[unemp.length - 1][1]}% of the labour force in ${unemp[unemp.length - 1][0]}. The National Statistics Office reports a labour force of ${esc(nsoL.value)} million in ${esc(nsoL.year)} and an unemployment rate at working age of ${esc(nsoU.value)}% — a different measure from the World Bank series. In ${last[0][0]}, employment shares were agriculture ${last[0][1]}%, industry ${last[1][1]}% and services ${last[2][1]}%.`;
  renderTopic(root, route, {
    kicker: "Work",
    title: "Labour force and jobs",
    cards: ["labour-participation", "unemployment", "labour-participation-female", "employment-services"].map((id) => cardFrom(META[id], sliceFrom(SERIES[id].VNM, from))),
    charts: [
      chart("Labour force participation", META["labour-participation"], part, lineChart([
        { name: "All, 15+", color: "#9b1c1c", points: part },
        { name: "Women, 15+", color: "#c45378", points: female },
      ], { height: 220, unit: "%" }), legend([{ name: "All, 15+", color: "#9b1c1c" }, { name: "Women, 15+", color: "#c45378" }])),
      chart("Unemployment", META.unemployment, unemp, lineChart([{ name: "Unemployment", color: "#0e6e66", points: unemp }], { highlightLast: true, unit: "%" })),
      { title: "Employment by sector", unit: "% of employment", source: META["employment-agriculture"].source, url: META["employment-agriculture"].source_url, years: yearSpan(layers[0].points), legend: legend(layers), svg: stackChart(layers, { percent: true }) },
      { title: "Employment shares, latest year in range", unit: "% of employment", source: META["employment-services"].source, url: META["employment-services"].source_url, years: last[0] ? String(last[0][0]) : "no years", svg: shareBar(last.map((p, i) => ({ label: JOBS[i][1], value: p[1], color: JOBS[i][2] }))) },
    ],
    about: `Labour force participation is the share of people aged 15 and over who are working or looking for work. Unemployment is the share of that labour force without a job. Employment shares split jobs across agriculture, industry and services. Unit: percent. Source: World Bank, World Development Indicators. Last year: ${part[part.length - 1][0]}.`,
    csv: seriesCsv("work.csv", ["labour-participation", "unemployment", "labour-participation-female", "employment-services"].map((id) => META[id]), SERIES),
    meaning,
  });
}

function chart(title, meta, points, svg, legendHtml) {
  return { title, unit: meta.unit, source: meta.source, url: meta.source_url, years: yearSpan(points), svg, legend: legendHtml || "" };
}
