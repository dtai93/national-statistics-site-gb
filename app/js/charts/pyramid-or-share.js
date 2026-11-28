import { esc } from "./scale.js";

export function shareBar(parts, opts = {}) {
  const rows = parts.filter((p) => Number.isFinite(p.value) && p.value > 0);
  if (!rows.length) return `<p class="empty">No shares in this year range.</p>`;
  const total = rows.reduce((sum, p) => sum + p.value, 0) || 1;
  const w = opts.width || 680;
  const h = 92;
  const pad = 8;
  const barY = 28;
  const barH = 28;
  let x = pad;
  const iw = w - pad * 2;
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  rows.forEach((p) => {
    const bw = (p.value / total) * iw;
    svg += `<rect x="${x.toFixed(1)}" y="${barY}" width="${Math.max(bw, 0).toFixed(1)}" height="${barH}" fill="${p.color}"><title>${esc(p.label)}: ${p.value}</title></rect>`;
    if (bw > 70) {
      svg += `<text class="share-label" x="${(x + 8).toFixed(1)}" y="${barY + 18}" fill="#fffaf3">${esc(p.label)} ${trim(p.value)}%</text>`;
    }
    svg += `<text class="tick" x="${(x + 2).toFixed(1)}" y="18">${esc(p.label)} ${trim(p.value)}%</text>`;
    x += bw;
  });
  svg += `</svg>`;
  return svg;
}

function trim(n) {
  return Number(n).toFixed(1).replace(/\.0$/, "");
}
