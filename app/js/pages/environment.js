import { SERIES } from "../../data/series-environment.js";
import { INDICATORS } from "../../data/indicators.js";
import { lineChart } from "../charts/line.js";
import { yearSpan } from "../format.js";
import { cardFrom, metaMap, sliceFrom } from "./card-from.js";
import { fromYear, renderTopic, seriesCsv } from "./topic-shell.js";

const META = metaMap(INDICATORS);

export async function render(root, route) {
  const from = fromYear(route);
  const take = (id) => sliceFrom(SERIES[id].VNM, from);
  const co2 = take("co2-per-capita");
  const forest = take("forest-area");
  const renew = take("renewable-energy");
  const parks = take("protected-areas");
  const c = co2[co2.length - 1];
  const f = forest[forest.length - 1];
  const r = renew[renew.length - 1];
  const p = parks[parks.length - 1];
  const meaning = `CO2 emissions per person, excluding land-use change, were ${c[1]} tonnes in ${c[0]}. Forest covered ${f[1]}% of land area in ${f[0]}. Renewable energy was ${r[1]}% of final energy consumption in ${r[0]}, the last year published in this series. Protected terrestrial and marine area was ${p[1]}% of territorial area in ${p[0]}. Protected areas in this series run from ${parks[0][0]} to ${p[0]}. Years the source does not publish are left off the chart.`;
  renderTopic(root, route, {
    kicker: "Environment",
    title: "Emissions, forest and energy",
    cards: ["co2-per-capita", "forest-area", "renewable-energy", "protected-areas"].map((id) => cardFrom(META[id], take(id))),
    charts: [
      chart("CO2 emissions per capita", META["co2-per-capita"], co2, lineChart([{ name: "CO2 per capita", color: "#9b1c1c", points: co2 }], { highlightLast: true, unit: META["co2-per-capita"].unit })),
      chart("Forest area", META["forest-area"], forest, lineChart([{ name: "Forest area", color: "#0e6e66", points: forest }], { highlightLast: true, unit: "%" })),
      chart("Renewable energy", META["renewable-energy"], renew, lineChart([{ name: "Renewable energy", color: "#8a5a12", points: renew }], { highlightLast: true, unit: "%" })),
      chart("Protected areas", META["protected-areas"], parks, lineChart([{ name: "Protected areas", color: "#1d6a9a", points: parks }], { highlightLast: true, unit: "%" })),
    ],
    about: `CO2 per person excludes land-use change. Forest area is the share of land under forest. Renewable energy is its share of final energy use. Protected areas cover land and sea set aside from ordinary use. Source: World Bank, World Development Indicators. Last year for forest area: ${f[0]}.`,
    csv: seriesCsv("environment.csv", ["co2-per-capita", "forest-area", "renewable-energy", "protected-areas"].map((id) => META[id]), SERIES),
    meaning,
  });
}

function chart(title, meta, points, svg) {
  return { title, unit: meta.unit, source: meta.source, url: meta.source_url, years: yearSpan(points), svg };
}
