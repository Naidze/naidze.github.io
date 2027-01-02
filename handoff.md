# Handoff: adding project showcases to the portfolio

This file is for the next Claude agent (or person) who adds another repo showcase to
**naidzinavicius.dev/portfolio**. It explains how the first showcase, the Watts Next demo, was built, and gives a
recipe for adding the next one.

Last updated: 2026-11-30.

## Owner preferences (read first)

- **Free tiers only.** The owner does not want to pay for anything. Use GitHub Pages, Cloudflare Workers Free,
  free AI API tiers. No paid hosting, no paid APIs, no paid build minutes.
- **Show screenshots before a PR is merged.** Before you open (or at least before you ask to merge) a PR that changes
  the UI, take screenshots of the new pages (desktop and phone width) and show them to the owner. Playwright with
  the preinstalled Chromium works for this; `npm run build && npx vite preview` serves the built site locally.
- **The purple hero banner is only on the home page.** `src/components/Layout.tsx` renders `<Hero />` only when
  `pathname === "/"`. Keep it that way; showcase pages and the Portfolio page get no hero.
- **Demos never log in and never call outside services.** A showcase demo is pre-rendered, static HTML with made-up
  data. No API keys, no real user data, no network calls at view time.
- **Don't ship private source code.** `Naidze/intervals-icu-mcp` is private. The owner chose pre-rendered static
  pages so that none of the app's JS logic is published. The same applies to any other private repo: publish the
  rendered output, not the code.
- **Renames leave no trace.** When the coach was renamed from "Train" to "Watts Next", the owner wanted no mention of
  the old name on the site and no redirect from the old portfolio path.
- Commit on a branch and open a PR; the owner merges.

## Site at a glance

| Thing | Where |
| --- | --- |
| Repo | `Naidze/naidze.github.io` (public) |
| Domain | `naidzinavicius.dev` (`CNAME` file) |
| Stack | React 18 + TypeScript + Vite 5, styles in Less, routing with `react-router-dom` (`BrowserRouter`) |
| Deploy | `.github/workflows/deploy.yml`: on push to `main`, `npm ci && npm run build`, uploads `dist/` to GitHub Pages |
| Node | 20 (as in the workflow) |

```
src/
  App.tsx                 routes: "/", "/about", "/portfolio"
  components/
    Layout.tsx            Header + (Hero on "/" only) + <main>
    Header.tsx            "MN." logo + <Navigation />
    Navigation.tsx        menu: Home, Portfolio, About (desktop bar AND mobile side nav)
    Hero.tsx              purple gradient banner (home page only)
  pages/
    Home.tsx, About.tsx
    Portfolio.tsx         the showcase cards
    Portfolio.less        card styles (accent #667eea -> #764ba2 gradient)
public/
  assets/favicon.png
  portfolio/watts-next/   generated static demo (do not edit by hand)
scripts/spa-fallback.mjs  copies index.html into route folders after the build
```

### Routing on a static host

GitHub Pages serves files, not routes. `npm run build` runs `vite build` and then `scripts/spa-fallback.mjs`, which
copies `dist/index.html` to `dist/404.html` and to `dist/<route>/index.html` for every route in its `ROUTES` list
(`portfolio`, `about`). **If you add a new React route, add it to `ROUTES`**, or a direct visit or refresh on that
URL falls through to the 404 copy.

Anything in `public/` is copied as is into `dist/`, so a folder like `public/portfolio/watts-next/` is served at
`/portfolio/watts-next/` as plain HTML, outside React.

### Paths owned by the Cloudflare Worker

Some paths on the same domain are routed to the Cloudflare Worker from `intervals-icu-mcp` (see its
`wrangler.toml`), not to GitHub Pages: `/intervals-mcp*`, `/watts-next`, `/watts-next/*`, `/train`, `/train/*`, and
two `/.well-known/oauth-*` paths. Don't put showcase pages under those paths; they would never be served. Everything
under `/portfolio/` is served by Pages.

## The Portfolio page and menu item

- Menu: `src/components/Navigation.tsx` has **two** link lists, the desktop bar (`.navigation-desktop`) and the
  mobile side nav (`.sidenav-content`). "Portfolio" sits between Home and About in both. A new top-level page needs a
  link in both lists.
- Page: `src/pages/Portfolio.tsx` renders one `<article className="project">` card per showcase:
  - header with title, one-paragraph lede and an "Open the demo →" button (`.project-cta`, gradient)
  - a browser-frame preview: fake window bar with three dots and the URL, plus a lazy `<iframe>` of the live demo
    (the whole preview is a link to the demo)
  - `highlights`: 4 to 5 bullets on what the project does
  - `stack`: tech chips
  - a short note saying the demo uses made-up data and what to click
- Styles are in `src/pages/Portfolio.less`, with a phone breakpoint at 600px.

Right now the card content is written inline for Watts Next (`DEMO`, `highlights`, `stack` constants). When you add a
second showcase, refactor that into an array of project objects and map over it, rather than copying the JSX.

## How the Watts Next demo was built

Watts Next is a personal AI cycling coach that runs in the private `intervals-icu-mcp` Cloudflare Worker at
`/watts-next` (owner only, behind a sign-in). The portfolio needed a public version without a login, real data or
published source.

**Approach: render the real app once, with mocks, and save the HTML.**

The generator lives in the app's repo, `intervals-icu-mcp/demo/` (PR #44 "Portfolio demo: render /train with sample
data into static pages", then PR #46 "Portfolio demo: follow the Watts Next rename"):

- `demo/snapshot.mjs` (the script, run as `npm run demo`)
- `demo/demo.js` (small browser script added to every page)
- `demo/demo.css` (demo bar and toast styles)

What `snapshot.mjs` does, in order:

1. **Made-up rider.** "Demo Rider", FTP 250 W, strength days Mon and Thu, a goal event about 15 weeks out, three
   weeks of history. Randomness is a deterministic hash per key, so builds are repeatable.
2. **Frozen clock.** "Today" is the last Wednesday (or `DEMO_TODAY=YYYY-MM-DD`), and `Date` is patched to 07:30 that
   morning, so the pages don't change between builds unless the code does.
3. **In-memory KV.** A `Map` stands in for the Workers KV namespace; fake secrets (`ADMIN_TOKEN`, `GEMINI_API_KEY`).
4. **Fetch mock, no network.** `globalThis.fetch` is replaced: Intervals.icu API calls get generated activities,
   power streams and wellness; Gemini calls get canned coach notes and chat answers; JSON plan requests get a 503 so
   the rule-based fallback runs. **Any other URL throws** (`demo: no network`), which is how "no outside calls" is
   enforced.
5. **Simulate history.** Builds the plan with the real generator and runs the real daily job day by day, including
   one deliberately missed ride, so the pages show realistic done/missed/adapted states.
6. **Canned coach chat.** The Coach page's suggested questions are run through the real chat and tools on a copy of
   the plan, and the answers are stored in the page (`window.DEMO.replies`).
7. **Crawl.** Starting from `/`, it calls `worker.fetch()` with a fake session cookie, follows every
   `href="/watts-next/..."`, and queues new pages. Settings, privacy, login/logout and refresh links become
   `href="#" data-demo-off`. Query strings are dropped except library filters, which become folder names
   (`/workouts/q-c-vo2max_d-short/`).
8. **Rewrite and write.** Each page gets links rewritten to the base path (`/portfolio/watts-next`), PWA bits removed
   (manifest, service worker, apple tags), the Settings tab removed, `demo.css`/`demo.js` injected, and a top
   **demo bar**: "Demo with made-up sample data. Changes aren't saved. ← Portfolio". Output is
   `<route>/index.html`, plus `icon-192.png`, `demo.css`, `demo.js`. The output folder is wiped first.

In the browser, `demo.js` intercepts every form submit (capture phase) and shows a toast saying what the real app
would do ("In the real app this moves, swaps or skips the ride..."). It also overrides `fetch` for the Coach chat so
it "types" a canned answer after about a second. Only the app's rendered HTML, inline CSS and small inline UI
scripts are published, not its server code.

### Regenerating the Watts Next demo

With both repos cloned side by side:

```bash
cd intervals-icu-mcp
npm run demo -- ../naidze.github.io/public/portfolio/watts-next /portfolio/watts-next
cd ../naidze.github.io
git add public/portfolio/watts-next && git commit -m "Regenerate the Watts Next demo"
```

Regenerate after UI changes to the app. Don't edit files in `public/portfolio/watts-next/` by hand. The result is
about 380 HTML pages; that's expected.

## Recipe: adding a new showcase

1. **Pick the slug and check the repo.** Choose a short kebab-case slug (e.g. `my-project`); the demo goes at
   `/portfolio/<slug>/`. Check whether the source repo is private. If it is, only publish rendered output. Ask the
   owner which repo and what to highlight if it's unclear. Make sure the repo is reachable in your session (it may
   need adding to the project).

2. **Choose the demo type** (cheapest that shows the project well):
   - **Static web app or site with no backend:** build it with a base path of `/portfolio/<slug>/` and copy the build
     output into `public/portfolio/<slug>/`. Only fine if its source can be public anyway.
   - **App with a server, login or external APIs (like Watts Next):** write a snapshot script in the *source* repo
     (`demo/snapshot.mjs`, `npm run demo -- <out-dir> <base-path>`) following the pattern above: fake data, frozen
     clock, in-memory storage, a fetch mock that throws on any unknown URL, crawl the pages, rewrite links, inject a
     demo bar and a `demo.js` that turns writes into toasts.
   - **Library, CLI or MCP server with no UI:** no live demo. Make a card with screenshots or a short recorded
     terminal/transcript (static images or an HTML page you write), and link to the repo if it's public.

3. **Generate the files** into `naidze.github.io/public/portfolio/<slug>/`. Every page should show a demo bar with a
   "← Portfolio" link back to `/portfolio`. Search the output for secrets, real names, emails, tokens and real API
   hosts before committing (e.g. `grep -rEi 'api[_-]?key|token|@gmail|intervals.icu/api' public/portfolio/<slug>`).

4. **Add the card** in `src/pages/Portfolio.tsx`: title, lede, "Open the demo →" link, iframe preview, highlights,
   stack chips, note. If this is the second card, first refactor into a `projects` array. Keep the Watts Next card
   unchanged.

5. **Only if you add a new React route** (e.g. a write-up page at `/portfolio/<slug>-story`): add it to
   `src/App.tsx`, to `ROUTES` in `scripts/spa-fallback.mjs`, and, if it's a top-level page, to both menu lists in
   `Navigation.tsx`. Don't add a Hero to it.

6. **Check locally:**
   ```bash
   npm ci
   npm run build
   npx vite preview --port 4173
   ```
   Open `/portfolio` and `/portfolio/<slug>/`, click through, and confirm there are no network requests to outside
   hosts (Playwright: log `page.on("request")`). Check phone width (about 390px) too.

7. **Screenshots for the owner:** the Portfolio page (desktop + phone) and two or three demo pages. Save them in the
   project files folder and show them in the thread before the PR is merged.

8. **PR:** branch, commit, open a PR on `naidze.github.io` (and on the source repo if you added a snapshot script
   there). Update the README "Portfolio" section with the regenerate command for the new demo. After merge, the
   GitHub Action deploys in a minute or two; check the live URL.

## Gotchas

- `vite preview` serves `public/` folders fine, but a folder URL without a trailing slash may behave differently
  than on GitHub Pages. Always link demos with a trailing slash (`/portfolio/<slug>/`).
- The iframe preview loads the full demo; keep the demo's first page light.
- The demo HTML is committed, not built in CI, because the generator needs the private repo. Remember to regenerate
  and commit after the app changes.
- `npm run deploy` in `package.json` is a leftover from before the Actions workflow; deploy is the workflow on push
  to `main`.
