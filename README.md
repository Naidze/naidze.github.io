# naidze.github.io

A GitHub Pages site built with React, TypeScript, and Vite.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```
   Then visit `http://localhost:5173` in your browser.

3. Build for production:
   ```bash
   npm run build
   ```

## Customization

- Edit `src/pages/Home.tsx` to update the homepage
- Edit `src/pages/About.tsx` to update the about page
- Add more pages by creating new components in `src/pages/` and adding routes in `src/App.tsx`
- Customize the layout in `src/components/Layout.tsx`
- Modify styles in `src/index.less` and `src/components/Layout.less`

## Portfolio

- `/portfolio` is `src/pages/Portfolio.tsx`.
- `/portfolio/watts-next/` is a static demo of Watts Next, the cycling coach, generated from the intervals-icu-mcp repo
  with `npm run demo -- ../naidze.github.io/public/portfolio/watts-next /portfolio/watts-next`. Don't edit those
  files by hand; regenerate them.
- `/portfolio/fantasy-hoops/` is the original 2021 React client of
  [Fantasy Hoops](https://github.com/Fantasy-Hoops/fantasy-hoops), built with an in-browser API that answers from a
  made-up league. The sources are in `demos/fantasy-hoops/` (`demo.patch` for the client, `src/demo/` for the data and
  API, `static/` for generated avatars and team badges). The 2021 toolchain (Node 14, Create React App 3) needs
  network access, so the build runs in GitHub Actions: pushing a change under `demos/fantasy-hoops/` to a branch, or
  running the "Build the Fantasy Hoops demo" workflow by hand, rebuilds `public/portfolio/fantasy-hoops/` and commits
  it to that branch. Don't edit the built files by hand.
- GitHub Pages only serves files, so `npm run build` copies `index.html` to `portfolio/`, `about/` and `404.html`
  (`scripts/spa-fallback.mjs`) so those routes load directly.

## Deployment

This site is automatically deployed to GitHub Pages when you push to the `main` branch using GitHub Actions.

The deployment workflow:
1. Builds the React app
2. Deploys the `dist` folder to GitHub Pages
3. Your site will be available at `https://naidzinavicius.dev`

## Project Structure

```
├── src/
│   ├── components/     # Reusable components (Layout)
│   ├── pages/         # Page components (Home, About)
│   ├── App.tsx        # Main app component with routing
│   ├── main.tsx       # Entry point
│   ├── vite-env.d.ts  # Vite TypeScript definitions
│   └── index.less     # Global styles
├── public/            # Static assets (favicon, etc.)
├── index.html         # HTML template
├── vite.config.ts     # Vite configuration
├── tsconfig.json      # TypeScript configuration
├── tsconfig.node.json # TypeScript config for Node.js files
└── package.json       # Dependencies and scripts
