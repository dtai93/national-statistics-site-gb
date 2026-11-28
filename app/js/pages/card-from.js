import { formatParts, formatChange, shortSource } from "../format.js";

export function metaMap(list) {
  return Object.fromEntries(list.map((d) => [d.id, d]));
}

export function sliceFrom(points, from) {
  if (!points) return [];
  if (!from) return points.slice();
  return points.filter((p) => p[0] >= from);
}

export function cardFrom(meta, points) {
  if (!points.length) return null;
  const last = points[points.length - 1];
  const prev = points.length > 1 ? points[points.length - 2] : null;
  const parts = formatParts(last[1], meta.unit, meta.decimals);
  return {
    label: meta.name,
    value: parts.num,
    unit: parts.unit,
    year: String(last[0]),
    change: prev ? formatChange(last[1], prev[1], prev[0], meta.unit) : "Single published year",
    source: shortSource(meta.source),
    href: meta.source_url,
    spark: points.map((p) => p[1]),
  };
}
