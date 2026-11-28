import { SERIES } from "../../data/series-people.js";
import { INDICATORS } from "../../data/indicators.js";
import { lineChart } from "../charts/line.js";
import { stackChart } from "../charts/stack.js";
import { shareBar } from "../charts/pyramid-or-share.js";
import { formatValue, yearSpan } from "../format.js";
import { esc } from "../charts/scale.js";
import { cardFrom, metaMap, sliceFrom } from "./card-from.js";
import { fromYear, legend, renderTopic, seriesCsv } from "./topic-shell.js";

const META = metaMap(INDICATORS);
const AGES = [
  ["age-0-14", "Ages 0–14", "#c45378"],
  ["age-15-64", "Ages 15–64", "#0e6e66"],
  ["age-65-up", "Ages 65+", "#9b1c1c"],
];

export async function render(root, route) {
  const from = fromYear(route);
  const pop = sliceFrom(SERIES.population.VNM, from);
  const life = sliceFrom(SERIES["life-expectancy"].VNM, from);
  const fert = sliceFrom(SERIES.fertility.VNM, from);
  const infant = sliceFrom(SERIES["infant-mortality"].VNM, from);
  const ageLayers = AGES.map(([id, name, color]) => ({ name, color, points: sliceFrom(SERIES[id].VNM, from) }));
  const lastAge = ageLayers.map((layer) => layer.points[layer.points.length - 1]).filter(Boolean);
  const popLast = pop[pop.length - 1];
  const lifeLast = life[life.length - 1];
  const fertLast = fert[fert.length - 1];
  const infantLast = infant[infant.length - 1];
  const meaning = `In ${popLast[0]} the World Bank put Viet Nam's mid-year population at ${esc(formatValue(popLast[1], "persons"))}. Life expectancy at birth was ${esc(formatValue(lifeLast[1], "years", 1))} in ${lifeLast[0]}, fertility was ${esc(formatValue(fertLast[1], "births per woman", 1))}, and infant mortality was ${esc(formatValue(infantLast[1], "per 1,000 live births", 1))}. In ${lastAge[0][0]} the age shares were ${lastAge[0][1]}% under 15, ${lastAge[1][1]}% aged 15–64 and ${lastAge[2][1]}% aged 65 and over.`;
  renderTopic(root, route, {
    kicker: "People",
    title: "Population, age and survival",
    cards: ["population", "life-expectancy", "fertility", "infant-mortality"].map((id) => cardFrom(META[id], sliceFrom(SERIES[id].VNM, from))),
    charts: [
      chart("Population", META.population, pop, lineChart([{ name: "Population", color: "#9b1c1c", points: pop }], { highlightLast: true, unit: "persons" })),
      chart("Life expectancy at birth", META["life-expectancy"], life, lineChart([{ name: "Life expectancy", color: "#0e6e66", points: life }], { highlightLast: true, unit: "years" })),
      { title: "Age structure", unit: "% of population", source: META["age-0-14"].source, url: META["age-0-14"].source_url, years: yearSpan(ageLayers[0].points), legend: legend(ageLayers), svg: stackChart(ageLayers, { percent: true }) },
      { title: "Age shares, latest year in range", unit: "% of population", source: META["age-65-up"].source, url: META["age-65-up"].source_url, years: lastAge[0] ? String(lastAge[0][0]) : "no years", svg: shareBar(lastAge.map((p, i) => ({ label: AGES[i][1], value: p[1], color: AGES[i][2] }))) },
    ],
    about: `Population is the mid-year count of residents. Life expectancy is how long a newborn would live if current death rates stayed in place. Fertility is the average number of births per woman. Infant mortality is deaths before the first birthday per 1,000 live births. Source: World Bank, World Development Indicators. Last year: ${popLast[0]}.`,
    csv: seriesCsv("people.csv", ["population", "life-expectancy", "fertility", "infant-mortality"].map((id) => META[id]), SERIES),
    meaning,
  });
}

function chart(title, meta, points, svg) {
  return { title, unit: meta.unit, source: meta.source, url: meta.source_url, years: yearSpan(points), svg };
}
