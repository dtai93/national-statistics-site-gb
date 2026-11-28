export const COUNTRIES = [
  ["VNM", "Viet Nam"],
  ["THA", "Thailand"],
  ["IDN", "Indonesia"],
  ["PHL", "Philippines"],
  ["MYS", "Malaysia"],
  ["KHM", "Cambodia"],
];

export function countryName(iso) {
  const row = COUNTRIES.find((c) => c[0] === iso);
  return row ? row[1] : iso;
}

export function formatValue(value, unit, decimals) {
  if (value == null || !Number.isFinite(Number(value))) return "–";
  const n = Number(value);
  if (unit === "persons") return compactPeople(n);
  if (unit === "current US$") return "US$" + compactMoney(n);
  if (unit === "current international $") return "Intl $" + compactMoney(n);
  if (unit === "USD") return "US$" + grouped(n, 0);
  if (unit === "billion USD") return "US$" + grouped(n, 2) + " bn";
  if (unit === "million persons") return grouped(n, 1) + " million";
  const d = decimals == null ? 1 : decimals;
  const text = trimZeros(n.toFixed(d));
  if (unit === "%") return text + "%";
  if (!unit) return text;
  return text + " " + unit;
}

export function formatParts(value, unit, decimals) {
  if (typeof unit === "string" && unit.startsWith("% of ")) {
    const d = decimals == null ? 1 : decimals;
    const text = trimZeros(Number(value).toFixed(d));
    return { num: text + "%", unit: unit.slice(2) };
  }
  return { num: formatValue(value, unit, decimals), unit: "" };
}

export function formatChange(curr, prev, prevYear, unit) {
  if (prev == null || curr == null || !Number.isFinite(curr) || !Number.isFinite(prev)) return "No earlier year";
  const diff = curr - prev;
  const sign = diff > 0 ? "+" : "";
  const share = unit === "%" || (typeof unit === "string" && unit.includes("%")) || unit === "index";
  if (share || unit === "years" || unit === "births per woman") {
    const shown = trimZeros(diff.toFixed(2));
    if (shown === "0" || shown === "-0") return "unchanged vs " + prevYear;
    return sign + shown + " vs " + prevYear;
  }
  if (prev === 0) return "Prior value was 0 (" + prevYear + ")";
  const pct = (diff / Math.abs(prev)) * 100;
  return sign + trimZeros(pct.toFixed(1)) + "% vs " + prevYear;
}

export function yearSpan(rows) {
  if (!rows || !rows.length) return "no years in range";
  return rows[0][0] + "–" + rows[rows.length - 1][0];
}

export function shortSource(source) {
  if (!source) return "Source";
  if (source.startsWith("World Bank")) return "World Bank WDI";
  if (source.startsWith("National Statistics Office")) return "NSO Viet Nam";
  return source;
}

function compactPeople(n) {
  if (Math.abs(n) >= 1e6) return trimZeros((n / 1e6).toFixed(1)) + " million";
  return grouped(n, 0);
}

function compactMoney(n) {
  const sign = n < 0 ? "−" : "";
  const a = Math.abs(n);
  if (a >= 1e12) return sign + trimZeros((a / 1e12).toFixed(2)) + " tn";
  if (a >= 1e9) return sign + trimZeros((a / 1e9).toFixed(1)) + " bn";
  if (a >= 1e6) return sign + trimZeros((a / 1e6).toFixed(1)) + " m";
  return sign + grouped(a, 0);
}

function grouped(n, d) {
  return Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

function trimZeros(s) {
  if (!s.includes(".")) return s;
  return s.replace(/0+$/, "").replace(/\.$/, "");
}
