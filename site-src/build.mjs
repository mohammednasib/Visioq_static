// Static site generator for the VisioQ website.
//
//   node site-src/build.mjs
//
// Reads the content in site-src/data/ and writes plain .html files into
// visioq_new/public/site/. No framework and no server-side code: the output is
// ordinary HTML + CSS + a little vanilla JS (js/site.js), and every link is
// relative, so the folder also works when opened straight from disk.
//
// Edit text in site-src/data/*.mjs or the page functions in site-src/pages.mjs,
// then run the command above again. Do not edit the generated .html by hand —
// the next build overwrites it.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { SERVICES } from "./data/services.mjs";
import { layout } from "./layout.mjs";
import * as pages from "./pages.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "visioq_new", "public", "site");

// Site route ("/services/cctv") -> output file ("services/cctv.html").
export const routeFile = (route) => (route === "/" ? "index.html" : `${route.replace(/^\//, "")}.html`);

// Everything a page needs to build links relative to its own location.
function context(route) {
  const from = posix.dirname(routeFile(route));
  const rel = (file) => posix.relative(from, file) || ".";
  return {
    route,
    link: (target) => rel(routeFile(target)),
    asset: (file) => rel(file),
    img: (file) => rel(`img/${file}`),
  };
}

const ROUTES = [
  ["/", pages.home],
  ["/about", pages.about],
  ["/contact", pages.contact],
  ["/media/news", pages.news],
  ["/media/projects", pages.projects],
  ["/privacy-policy", pages.privacy],
  ...SERVICES.map((service) => [service.path, (ctx) => pages.service(ctx, service)]),
];

for (const [route, render] of ROUTES) {
  const ctx = context(route);
  const file = join(OUT, routeFile(route));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, layout(ctx, render(ctx)));
}

// The client portal preview has its own shell (sidebar layout, light theme).
{
  const ctx = context("/portal/dashboard");
  const file = join(OUT, routeFile("/portal/dashboard"));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, pages.portal(ctx));
}

console.log(`Built ${ROUTES.length + 1} pages into ${OUT}`);
