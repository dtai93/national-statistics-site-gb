export function readRoute() {
  const raw = (location.hash || "#/").replace(/^#/, "");
  const q = raw.indexOf("?");
  const pathPart = (q === -1 ? raw : raw.slice(0, q)) || "/";
  const params = new URLSearchParams(q === -1 ? "" : raw.slice(q + 1));
  let path = pathPart.startsWith("/") ? pathPart : "/" + pathPart;
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return { path, params };
}

export function href(path, params) {
  const usp = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value != null && value !== "") usp.set(key, String(value));
  });
  const qs = usp.toString();
  return "#" + path + (qs ? "?" + qs : "");
}

export function writeRoute(path, params) {
  const next = href(path, params);
  if (location.hash !== next) location.hash = next;
}

export function setParams(updates) {
  const { path, params } = readRoute();
  const obj = Object.fromEntries(params.entries());
  Object.entries(updates).forEach(([key, value]) => {
    if (value == null || value === "") delete obj[key];
    else obj[key] = value;
  });
  writeRoute(path, obj);
}
