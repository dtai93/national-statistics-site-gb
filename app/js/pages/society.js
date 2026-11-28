import { SERIES } from "../../data/series-society.js";
import { INDICATORS } from "../../data/indicators.js";
import { lineChart } from "../charts/line.js";
import { yearSpan } from "../format.js";
import { cardFrom, metaMap, sliceFrom } from "./card-from.js";
import { fromYear, renderTopic, seriesCsv } from "./topic-shell.js";

const META = metaMap(INDICATORS);

export async function render(root, route) {
  const from = fromYear(route);
  const take = (id) => sliceFrom(SERIES[id].VNM, from);
  const poverty = take("poverty-3usd");
  const gini = take("gini");
  const net = take("internet-users");
  const power = take("electricity-access");
  const school = take("tertiary-enrollment");
  const health = take("health-expenditure");
  const p = poverty[poverty.length - 1];
  const g = gini[gini.length - 1];
  const n = net[net.length - 1];
  const e = power[power.length - 1];
  const t = school[school.length - 1];
  const h = health[health.length - 1];
  const meaning = `The share of people below $3.00 a day (2021 prices) was ${p[1]}% in ${p[0]}, the latest year in this series. The Gini index was ${g[1]} in ${g[0]}. Internet use reached ${n[1]}% of the population in ${n[0]}, and electricity access was ${e[1]}% in ${e[0]}. Gross tertiary enrollment was ${t[1]}% in ${t[0]}. Current health spending was ${h[1]}% of GDP in ${h[0]}. Years the source leaves blank stay off the charts.`;
  renderTopic(root, route, {
    kicker: "Society",
    title: "Poverty, learning and access",
    cards: ["poverty-3usd", "gini", "internet-users", "electricity-access"].map((id) => cardFrom(META[id], take(id))),
    charts: [
      chart("Poverty at $3.00 a day", META["poverty-3usd"], poverty, lineChart([{ name: "Poverty", color: "#9b1c1c", points: poverty }], { highlightLast: true, unit: "%" })),
      chart("Internet users", META["internet-users"], net, lineChart([{ name: "Internet users", color: "#0e6e66", points: net }], { highlightLast: true, unit: "%" })),
      chart("Tertiary enrollment", META["tertiary-enrollment"], school, lineChart([{ name: "Tertiary enrollment", color: "#1d6a9a", points: school }], { highlightLast: true, unit: "%" })),
      chart("Health expenditure", META["health-expenditure"], health, lineChart([{ name: "Health expenditure", color: "#8a5a12", points: health }], { highlightLast: true, unit: "%" })),
    ],
    about: `Poverty is the share of people living on less than $3.00 a day in 2021 prices. The Gini index measures how uneven incomes are, from 0 to 100. Internet users and electricity access are shares of the population. Health expenditure is current spending as a share of GDP. Source: World Bank, World Development Indicators. Last year for poverty: ${p[0]}.`,
    csv: seriesCsv("society.csv", ["poverty-3usd", "gini", "internet-users", "electricity-access"].map((id) => META[id]), SERIES),
    meaning,
  });
}

function chart(title, meta, points, svg) {
  return { title, unit: meta.unit, source: meta.source, url: meta.source_url, years: yearSpan(points), svg };
}
