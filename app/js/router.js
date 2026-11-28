import { readRoute } from "./state.js";

const TABLE = {
  "/": () => import("./pages/overview.js"),
  "/people": () => import("./pages/people.js"),
  "/economy": () => import("./pages/economy.js"),
  "/work": () => import("./pages/work.js"),
  "/trade": () => import("./pages/trade.js"),
  "/society": () => import("./pages/society.js"),
  "/environment": () => import("./pages/environment.js"),
  "/compare": () => import("./pages/compare.js"),
  "/explore": () => import("./pages/explore.js"),
  "/sources": () => import("./pages/sources.js"),
};

let token = 0;

export function start() {
  window.addEventListener("hashchange", () => { draw(); });
  if (!location.hash) location.replace("#/");
  draw();
}

async function draw() {
  const route = readRoute();
  const load = TABLE[route.path];
  const app = document.getElementById("app");
  mark(route.path);
  const mine = ++token;
  if (!load) {
    app.innerHTML = `<section class="page"><h1>Page not found</h1><p><a href="#/">Back to overview</a></p></section>`;
    return;
  }
  try {
    const mod = await load();
    if (mine !== token) return;
    app.replaceChildren();
    await mod.render(app, route);
  } catch (err) {
    if (mine !== token) return;
    app.innerHTML = `<section class="page"><h1>This section did not load</h1><p>${esc(err && err.message ? err.message : err)}</p></section>`;
    console.error(err);
  }
}

function mark(path) {
  document.querySelectorAll("#nav a").forEach((a) => {
    const on = a.getAttribute("data-path") === path;
    a.classList.toggle("is-on", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
