import { extent, ticks, fmtTick, esc } from "./scale.js";

export function lineChart(series, opts = {}) {
  const points = series.flatMap((s) => s.points.filter((p) => Number.isFinite(p[1])));
  if (!points.length) return `<p class="empty">No values in this year range.</p>`;
  const w = opts.width || 680;
  const h = opts.height || 228;
  const pad = { l: 48, r: 14, t: 18, b: 28 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const { min, max } = extent(points.map((p) => p[1]));
  const y0 = Math.min(...points.map((p) => p[0]));
  const y1 = Math.max(...points.map((p) => p[0]));
  const spanY = y1 - y0 || 1;
  const xOf = (year) => pad.l + ((year - y0) / spanY) * iw;
  const yOf = (v) => pad.t + (1 - (v - min) / (max - min || 1)) * ih;
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  ticks(min, max, 4).forEach((t) => {
    const yy = yOf(t);
    svg += `<line class="grid" x1="${pad.l}" y1="${yy.toFixed(1)}" x2="${w - pad.r}" y2="${yy.toFixed(1)}"/>`;
    svg += `<text class="tick" x="${pad.l - 6}" y="${(yy + 4).toFixed(1)}" text-anchor="end">${esc(fmtTick(t))}</text>`;
  });
  yearLabels(y0, y1).forEach((yr) => {
    svg += `<text class="tick" x="${xOf(yr).toFixed(1)}" y="${h - 8}" text-anchor="middle">${yr}</text>`;
  });
  svg += `<line class="axis" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${h - pad.b}"/>`;
  series.forEach((s) => { svg += drawSeries(s, xOf, yOf, opts.highlightLast, w, series.length); });
  svg += `</svg>`;
  return svg;
}

function drawSeries(s, xOf, yOf, highlight, w, seriesCount) {
  const pts = s.points.filter((p) => Number.isFinite(p[1]));
  let out = "";
  if (pts.length > 1) {
    const d = pts.map((p, i) => (i ? "L" : "M") + xOf(p[0]).toFixed(1) + " " + yOf(p[1]).toFixed(1)).join(" ");
    out += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.2"/>`;
  }
  pts.forEach((p) => {
    out += `<circle cx="${xOf(p[0]).toFixed(1)}" cy="${yOf(p[1]).toFixed(1)}" r="6" fill="transparent"><title>${esc(s.name)} ${p[0]}: ${p[1]}</title></circle>`;
  });
  if (highlight && pts.length) {
    const last = pts[pts.length - 1];
    const xNum = xOf(last[0]);
    const yNum = yOf(last[1]);
    const x = xNum.toFixed(1);
    const y = yNum.toFixed(1);
    const below = yNum < 28;
    const anchor = xNum > w - 70 ? "end" : "middle";
    out += `<circle cx="${x}" cy="${y}" r="4.5" fill="${s.color}" stroke="#fffdf8" stroke-width="1.5"/>`;
    if (seriesCount < 2) out += `<text class="last" x="${x}" y="${(below ? yNum + 15 : yNum - 8).toFixed(1)}" text-anchor="${anchor}">${esc(fmtTick(last[1]))}</text>`;
  }
  return out;
}

function yearLabels(y0, y1) {
  const out = [];
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y1 || (y1 - y0 > 8 && y % 5 === 0)) out.push(y);
  }
  return out;
}
