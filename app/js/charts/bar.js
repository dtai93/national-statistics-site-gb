import { esc, ticks } from "./scale.js";

export function barChart(rows, opts = {}) {
  const data = rows.filter((r) => Number.isFinite(r.value));
  if (!data.length) return `<p class="empty">No values for this comparison.</p>`;
  const w = opts.width || 460;
  const rowH = opts.rowH || 30;
  const axisH = opts.unit ? 16 : 0;
  const h = 12 + data.length * rowH + axisH;
  const padL = opts.padL || 108;
  const padR = 78;
  const vals = data.map((r) => r.value);
  const min = Math.min(0, ...vals);
  const max = Math.max(0, ...vals);
  const span = max - min || 1;
  const iw = w - padL - padR;
  const xOf = (v) => padL + ((v - min) / span) * iw;
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  data.forEach((r, i) => {
    const y = 8 + i * rowH;
    const x = r.value >= 0 ? xOf(0) : xOf(r.value);
    const bw = Math.max(Math.abs(xOf(r.value) - xOf(0)), 1);
    const color = r.color || "#0e6e66";
    svg += `<text class="tick" x="${padL - 8}" y="${y + 13}" text-anchor="end">${esc(r.label)}</text>`;
    svg += `<rect x="${x.toFixed(1)}" y="${y}" width="${bw.toFixed(1)}" height="18" fill="${color}" rx="2"><title>${esc(r.label)}: ${esc(r.text || r.value)}</title></rect>`;
    svg += `<text class="tick" x="${(r.value >= 0 ? x + bw + 6 : x - 6).toFixed(1)}" y="${y + 13}" text-anchor="${r.value >= 0 ? "start" : "end"}">${esc(r.text || r.value)}</text>`;
  });
  if (opts.unit) svg += axisRow(opts.unit, min, max, xOf, data.length * rowH + 10, w, padL);
  svg += `</svg>`;
  return svg;
}

function axisRow(unit, min, max, xOf, y, w, padL) {
  const money = unit === "US$" || unit === "current US$" || unit === "USD";
  let out = `<line class="axis" x1="${padL}" y1="${y}" x2="${w - 8}" y2="${y}"/>`;
  ticks(min, max, 3).forEach((t) => {
    const label = money ? "US$" + Math.round(t).toLocaleString("en-US") : (unit === "%" || String(unit).startsWith("%") ? trim(t.toFixed(Math.abs(t) >= 10 ? 0 : 1)) + "%" : String(t));
    out += `<text class="tick" x="${xOf(t).toFixed(1)}" y="${y + 12}" text-anchor="middle">${esc(label)}</text>`;
  });
  return out;
}

function trim(s) {
  if (!s.includes(".")) return s;
  return s.replace(/0+$/, "").replace(/\.$/, "");
}
