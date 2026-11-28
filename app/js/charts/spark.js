export function sparkline(values, w = 86, h = 26) {
  const nums = values.filter((v) => Number.isFinite(v));
  if (nums.length < 2) return "";
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  const step = (w - 4) / (nums.length - 1);
  const d = nums.map((v, i) => {
    const x = 2 + i * step;
    const y = 3 + (1 - (v - min) / span) * (h - 8);
    return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
  }).join(" ");
  const last = nums[nums.length - 1];
  const lx = (2 + (nums.length - 1) * step).toFixed(1);
  const ly = (3 + (1 - (last - min) / span) * (h - 8)).toFixed(1);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="#0e6e66" stroke-width="1.6"/><circle cx="${lx}" cy="${ly}" r="2.3" fill="#9b1c1c"/></svg>`;
}
