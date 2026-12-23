// GitHub Pages serves files, not routes: copy the app's index.html to each route's folder so a direct visit
// (or a refresh) on /portfolio works, and to 404.html so any other route still loads the app.
// Chat apps read these files without running the app, so each route's title and link preview are written in here.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const SITE = "https://naidzinavicius.dev";
const NAME = "Mantas Naidzinavičius";
const ROUTES = {
  portfolio: {
    title: `Portfolio · ${NAME}`,
    description: "Watts Next, a personal AI cycling and running coach, and Fantasy Hoops, a daily NBA fantasy game. Both with a demo to click around.",
    image: "https://watts-next.cc/watts-next/link-preview.jpg", // served by the Watts Next app
  },
  about: { title: `About · ${NAME}`, description: `About ${NAME}` },
};

const attr = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const page = readFileSync("dist/index.html", "utf8");
copyFileSync("dist/index.html", "dist/404.html");
for (const [route, { title, description, image }] of Object.entries(ROUTES)) {
  const og = [["og:type", "website"], ["og:title", title], ["og:description", description], ["og:url", `${SITE}/${route}`]];
  if (image) og.push(["og:image", image], ["og:image:width", "1200"], ["og:image:height", "630"]);
  const tags = og.map(([p, c]) => `<meta property="${p}" content="${attr(c)}" />`);
  if (image) tags.push('<meta name="twitter:card" content="summary_large_image" />');
  const html = page
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${attr(description)}" />`)
    .replace("</head>", `  ${tags.join("\n    ")}\n  </head>`);
  mkdirSync(`dist/${route}`, { recursive: true });
  writeFileSync(`dist/${route}/index.html`, html);
}
