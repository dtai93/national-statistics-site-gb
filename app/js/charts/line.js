import { extent, ticks, fmtTick, esc } from "./scale.js";

export function lineChart(series, opts = {}) {
  const points = series.flatMap((s) => s.points.filter((p) => Number.isFinite(p[1])));
  if (!points.length) return `<p class="empty">No values in this year range.</p>`;
  const w = opts.width || 680;
  const h = opts.height || 228;
  const money = opts.unit === "current US$" || opts.unit === "USD" || opts.unit === "US$" || opts.unit === "current international $";
  const pad = { l: money ? 78 : 46, r: 16, t: opts.callouts ? 22 : 16, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const { min, max } = extent(points.map((p) => p[1]));
  const y0 = Math.min(...points.map((p) => p[0]));
  const y1 = Math.max(...points.map((p) => p[0]));
  const spanY = y1 - y0 || 1;
  const xOf = (year) => pad.l + ((year - y0) / spanY) * iw;
  const yOf = (v) => pad.t + (1 - (v - min) / (max - min || 1)) * ih;
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  if (opts.unit) svg += `<text class="tick" x="${pad.l}" y="11">${esc(axisName(opts.unit))}</text>`;
  ticks(min, max, 4).forEach((t) => {
    const yy = yOf(t);
    svg += `<line class="grid" x1="${pad.l}" y1="${yy.toFixed(1)}" x2="${w - pad.r}" y2="${yy.toFixed(1)}"/>`;
    svg += `<text class="tick" x="${pad.l - 6}" y="${(yy + 4).toFixed(1)}" text-anchor="end">${esc(axisText(t, opts.unit))}</text>`;
  });
  yearLabels(y0, y1).forEach((yr) => {
    svg += `<text class="tick" x="${xOf(yr).toFixed(1)}" y="${h - 8}" text-anchor="middle">${yr}</text>`;
  });
  svg += `<line class="axis" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${h - pad.b}"/>`;
  series.forEach((s) => { svg += drawSeries(s, xOf, yOf, opts, w, series.length); });
  svg += drawCallouts(series, opts, xOf, yOf);
  svg += `</svg>`;
  return svg;
}

function drawSeries(s, xOf, yOf, opts, w, seriesCount) {
  const pts = s.points.filter((p) => Number.isFinite(p[1]));
  let out = "";
  if (pts.length > 1) {
    const d = pts.map((p, i) => (i ? "L" : "M") + xOf(p[0]).toFixed(1) + " " + yOf(p[1]).toFixed(1)).join(" ");
    out += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.2"/>`;
  }
  pts.forEach((p) => {
    out += `<circle cx="${xOf(p[0]).toFixed(1)}" cy="${yOf(p[1]).toFixed(1)}" r="6" fill="transparent"><title>${esc(s.name)} ${p[0]}: ${p[1]}</title></circle>`;
  });
  if (opts.highlightLast && pts.length && seriesCount < 2) {
    const last = pts[pts.length - 1];
    const xNum = xOf(last[0]);
    const yNum = yOf(last[1]);
    const below = yNum < 32;
    const anchor = xNum > w - 78 ? "end" : "middle";
    const text = opts.yearLabel ? last[0] + " " + axisText(last[1], opts.unit) : axisText(last[1], opts.unit);
    out += `<circle cx="${xNum.toFixed(1)}" cy="${yNum.toFixed(1)}" r="4.5" fill="${s.color}" stroke="#fffdf8" stroke-width="1.5"/>`;
    out += `<text class="last" x="${xNum.toFixed(1)}" y="${(below ? yNum + 14 : yNum - 8).toFixed(1)}" text-anchor="${anchor}">${esc(text)}</text>`;
  }
  return out;
}

function drawCallouts(series, opts, xOf, yOf) {
  if (!opts.callouts || series.length !== 1) return "";
  let out = "";
  opts.callouts.forEach((year) => {
    const hit = series[0].points.find((p) => p[0] === year && Number.isFinite(p[1]));
    if (!hit) return;
    const x = xOf(hit[0]);
    const y = yOf(hit[1]);
    const below = y < 34;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${series[0].color}"/>`;
    out += `<text class="call" x="${x.toFixed(1)}" y="${(below ? y + 14 : y - 8).toFixed(1)}" text-anchor="middle">${esc(hit[0] + " " + axisText(hit[1], opts.unit))}</text>`;
  });
  return out;
}

export function axisText(v, unit) {
  if (unit === "%" || (typeof unit === "string" && unit.startsWith("%"))) return trim(v.toFixed(Math.abs(v) >= 10 ? 1 : 2)) + "%";
  if (unit === "current US$" || unit === "USD" || unit === "US$") return dollar(v, "US$");
  if (unit === "current international $") return dollar(v, "Int$");
  return fmtTick(v);
}

function axisName(unit) {
  if (unit === "%" || (typeof unit === "string" && unit.startsWith("%"))) return "%";
  if (unit === "current US$" || unit === "USD" || unit === "US$") return "US$";
  if (unit === "current international $") return "Int$";
  return unit;
}

function dollar(v, prefix) {
  const a = Math.abs(v);
  const sign = v < 0 ? "−" : "";
  if (a >= 1e12) return sign + prefix + trim((a / 1e12).toFixed(1)) + "tn";
  if (a >= 1e9) return sign + prefix + trim((a / 1e9).toFixed(1)) + "bn";
  if (a >= 1e6) return sign + prefix + trim((a / 1e6).toFixed(0)) + "m";
  return sign + prefix + Math.round(a).toLocaleString("en-US");
}

function yearLabels(y0, y1) {
  const out = [];
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y1 || (y1 - y0 > 8 && y % 5 === 0)) out.push(y);
  }
  return out;
}

function trim(s) {
  if (!s.includes(".")) return s;
  return s.replace(/0+$/, "").replace(/\.$/, "");
}
