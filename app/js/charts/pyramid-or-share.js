import { esc } from "./scale.js";

export function shareBar(parts) {
  const rows = parts.filter((p) => p && Number.isFinite(p.value) && p.value > 0);
  if (!rows.length) return `<p class="empty">No shares in this year range.</p>`;
  const total = rows.reduce((sum, p) => sum + p.value, 0) || 1;
  const w = 680;
  const h = 78;
  const pad = 4;
  const barY = 8;
  const barH = 32;
  const iw = w - pad * 2;
  let x = pad;
  let svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  rows.forEach((p) => {
    const bw = (p.value / total) * iw;
    const label = esc(p.label) + " " + trim(p.value) + "%";
    svg += `<rect x="${x.toFixed(1)}" y="${barY}" width="${Math.max(bw, 1).toFixed(1)}" height="${barH}" fill="${p.color}"><title>${label}</title></rect>`;
    if (bw > 86) svg += `<text class="share-label" x="${(x + bw / 2).toFixed(1)}" y="${barY + 21}" text-anchor="middle" fill="#fffaf3">${label}</text>`;
    else svg += `<text class="tick" x="${(x + bw / 2).toFixed(1)}" y="62" text-anchor="middle">${label}</text>`;
    x += bw;
  });
  svg += `</svg>`;
  return svg;
}

function trim(n) {
  return Number(n).toFixed(1).replace(/\.0$/, "");
}
