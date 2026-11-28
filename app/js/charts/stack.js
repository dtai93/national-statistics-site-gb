import { esc, fmtTick } from "./scale.js";

export function stackChart(layers, opts = {}) {
  if (!layers.length || !layers[0].points.length) return `<p class="empty">No values in this year range.</p>`;
  const maps = layers.map((layer) => new Map(layer.points));
  const years = [...maps[0].keys()].filter((year) => maps.every((m) => m.has(year))).sort((a, b) => a - b);
  if (!years.length) return `<p class="empty">No common years in this range.</p>`;
  const totals = years.map((year) => layers.reduce((sum, layer, i) => sum + maps[i].get(year), 0));
  const percent = !!opts.percent;
  const max = percent ? 100 : Math.max(...totals, 1);
  const tickList = percent ? [0, 25, 50, 75, 100] : [0, max / 2, max];
  const w = opts.width || 680;
  const h = opts.height || 228;
  const pad = { l: 42, r: 10, t: 12, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const gap = years.length > 16 ? 1 : 3;
  const bw = Math.max((iw - gap * (years.length - 1)) / years.length, 1);
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  tickList.forEach((t) => {
    const yy = pad.t + (1 - t / max) * ih;
    const label = percent ? String(t) + "%" : fmtTick(t);
    svg += `<line class="grid" x1="${pad.l}" y1="${yy.toFixed(1)}" x2="${w - pad.r}" y2="${yy.toFixed(1)}"/>`;
    svg += `<text class="tick" x="${pad.l - 5}" y="${(yy + 4).toFixed(1)}" text-anchor="end">${esc(label)}</text>`;
  });
  years.forEach((year, i) => {
    let y = pad.t + ih;
    const x = pad.l + i * (bw + gap);
    layers.forEach((layer, li) => {
      const value = maps[li].get(year);
      const bh = (value / max) * ih;
      y -= bh;
      svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(bh, 0).toFixed(1)}" fill="${layer.color}"><title>${esc(layer.name)} ${year}: ${value}</title></rect>`;
    });
    if (year === years[0] || year === years[years.length - 1] || (years.length > 8 && year % 5 === 0)) {
      svg += `<text class="tick" x="${(x + bw / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle">${year}</text>`;
    }
  });
  svg += `</svg>`;
  return svg;
}
