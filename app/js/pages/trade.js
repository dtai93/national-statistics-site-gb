import { SERIES } from "../../data/series-trade.js";
import { INDICATORS } from "../../data/indicators.js";
import { HEADLINES } from "../../data/headline.js";
import { lineChart } from "../charts/line.js";
import { formatValue, yearSpan } from "../format.js";
import { esc } from "../charts/scale.js";
import { cardFrom, metaMap, sliceFrom } from "./card-from.js";
import { fromYear, legend, renderTopic, seriesCsv } from "./topic-shell.js";

const META = metaMap(INDICATORS);

export async function render(root, route) {
  const from = fromYear(route);
  const exp = sliceFrom(SERIES["exports-share"].VNM, from);
  const imp = sliceFrom(SERIES["imports-share"].VNM, from);
  const fdi = sliceFrom(SERIES["fdi-inflows"].VNM, from);
  const rem = sliceFrom(SERIES.remittances.VNM, from);
  const nsoX = HEADLINES.find((h) => h.id === "exports-2025");
  const nsoM = HEADLINES.find((h) => h.id === "imports-2025");
  const nsoF = HEADLINES.find((h) => h.id === "fdi-2025");
  const remLast = rem[rem.length - 1];
  const meaning = `Goods and services exports were ${exp[exp.length - 1][1]}% of GDP in ${exp[exp.length - 1][0]}, and imports were ${imp[imp.length - 1][1]}%. Those World Bank shares are not the same as the customs totals from the National Statistics Office: goods exports ${esc(formatValue(nsoX.value, nsoX.unit))} and goods imports ${esc(formatValue(nsoM.value, nsoM.unit))} in ${esc(nsoX.year)}. FDI net inflows were ${esc(formatValue(fdi[fdi.length - 1][1], "current US$"))} in ${fdi[fdi.length - 1][0]}. The Office's 2025 figure for FDI in Viet Nam is ${esc(formatValue(nsoF.value, nsoF.unit))}, and the release calls it estimated. Personal remittances in this World Bank series for Viet Nam run only through ${remLast ? remLast[0] : "no year"}, at ${remLast ? esc(formatValue(remLast[1], "current US$")) : "–"}. Later years are absent, so they are left blank.`;
  renderTopic(root, route, {
    kicker: "Trade",
    title: "Exports, imports and investment",
    cards: ["exports-share", "imports-share", "fdi-inflows", "remittances"].map((id) => cardFrom(META[id], sliceFrom(SERIES[id].VNM, from))),
    charts: [
      {
        title: "Trade as a share of GDP",
        source: META["exports-share"].source,
        url: META["exports-share"].source_url,
        unit: "% of GDP",
        years: yearSpan(exp),
        legend: legend([{ name: "Exports", color: "#9b1c1c" }, { name: "Imports", color: "#0e6e66" }]),
        svg: lineChart([
          { name: "Exports", color: "#9b1c1c", points: exp },
          { name: "Imports", color: "#0e6e66", points: imp },
        ], { unit: "% of GDP" }),
      },
      chart("FDI net inflows", META["fdi-inflows"], fdi, lineChart([{ name: "FDI", color: "#8a5a12", points: fdi }], { highlightLast: true, unit: "current US$" })),
      chart("Remittances received", META.remittances, rem, lineChart([{ name: "Remittances", color: "#c45378", points: rem }], { highlightLast: true, unit: "current US$" })),
    ],
    about: `Exports and imports of goods and services are shares of GDP. Foreign direct investment is net inflows in current US dollars. Personal remittances are money sent home by people working abroad. Source: World Bank, World Development Indicators. Last year for the export share: ${exp[exp.length - 1][0]}.`,
    csv: seriesCsv("trade.csv", ["exports-share", "imports-share", "fdi-inflows", "remittances"].map((id) => META[id]), SERIES),
    meaning,
  });
}

function chart(title, meta, points, svg) {
  return { title, unit: meta.unit, source: meta.source, url: meta.source_url, years: yearSpan(points), svg };
}
