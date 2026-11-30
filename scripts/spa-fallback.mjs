// GitHub Pages serves files, not routes: copy the app's index.html to each route's folder so a direct visit
// (or a refresh) on /portfolio works, and to 404.html so any other route still loads the app.
import { copyFileSync, mkdirSync } from "node:fs";

const ROUTES = ["portfolio", "about"];
copyFileSync("dist/index.html", "dist/404.html");
for (const r of ROUTES) {
  mkdirSync(`dist/${r}`, { recursive: true });
  copyFileSync("dist/index.html", `dist/${r}/index.html`);
}
