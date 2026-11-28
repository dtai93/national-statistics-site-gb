export function extent(values) {
  let min = Infinity;
  let max = -Infinity;
  values.forEach((v) => {
    if (!Number.isFinite(v)) return;
    if (v < min) min = v;
    if (v > max) max = v;
  });
  if (!Number.isFinite(min)) return { min: 0, max: 1 };
  if (min === max) {
    const pad = Math.abs(min) * 0.08 || 1;
    return { min: min - pad, max: max + pad };
  }
  const pad = (max - min) * 0.1;
  const lo = min >= 0 ? Math.max(0, min - pad) : min - pad;
  return { min: lo, max: max + pad };
}

export function ticks(min, max, count) {
  const span = max - min || 1;
  const step = nice(span / count);
  const start = Math.ceil((min - step * 0.001) / step) * step;
  const out = [];
  for (let v = start; v <= max + step * 0.001; v += step) {
    out.push(Number(v.toPrecision(10)));
    if (out.length > 6) break;
  }
  return out;
}

export function fmtTick(v) {
  const a = Math.abs(v);
  if (a >= 1e12) return (v / 1e12).toFixed(1) + "tn";
  if (a >= 1e9) return (v / 1e9).toFixed(1) + "bn";
  if (a >= 1e6) return trim((v / 1e6).toFixed(1)) + "m";
  if (a >= 100) return Math.round(v).toString();
  const places = a >= 10 ? 1 : 2;
  return trim(v.toFixed(places));
}

export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function nice(step) {
  if (!Number.isFinite(step) || step <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(step)));
  const n = step / p;
  const f = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return f * p;
}

function trim(s) {
  if (!s.includes(".")) return s;
  return s.replace(/0+$/, "").replace(/\.$/, "");
}
