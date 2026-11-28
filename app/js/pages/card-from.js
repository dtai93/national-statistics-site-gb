import { formatParts, formatChange, shortSource } from "../format.js";

export function metaMap(list) {
  return Object.fromEntries(list.map((d) => [d.id, d]));
}

export function sliceFrom(points, from) {
  if (!points) return [];
  if (!from) return points.slice();
  return points.filter((p) => p[0] >= from);
}

const SHORT = {
  "Exports of goods and services": "Exports",
  "Imports of goods and services": "Imports",
  "Foreign direct investment, net inflows": "FDI, net inflows",
  "Life expectancy at birth": "Life expectancy",
  "Inflation, consumer prices": "Inflation",
  "Labour force participation": "Labour force rate",
  "Female labour force participation": "Female labour force",
  "Poverty at $3.00 a day": "Poverty, $3 a day",
  "Access to electricity": "Electricity access",
  "Personal remittances received": "Remittances received",
  "Agriculture share of GDP": "Agriculture share",
  "Industry share of GDP": "Industry share",
  "Services share of GDP": "Services share",
};

export function cardFrom(meta, points) {
  if (!points.length) return null;
  const last = points[points.length - 1];
  const prev = points.length > 1 ? points[points.length - 2] : null;
  const parts = formatParts(last[1], meta.unit, meta.decimals);
  const label = SHORT[meta.name] || meta.name;
  return {
    label,
    value: parts.num,
    unit: besideUnit(meta, parts),
    year: String(last[0]),
    change: prev ? formatChange(last[1], prev[1], prev[0], meta.unit) : "Single published year",
    source: shortSource(meta.source),
    href: meta.source_url,
    spark: points.map((p) => p[1]),
  };
}

function besideUnit(meta, parts) {
  if (parts.unit) return parts.unit;
  if (meta.id === "gdp-growth") return "annual, constant prices";
  if (meta.id === "inflation") return "consumer prices, annual";
  return "";
}
