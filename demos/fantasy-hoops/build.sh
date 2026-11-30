#!/usr/bin/env bash
# Builds the Fantasy Hoops demo into public/portfolio/fantasy-hoops.
#
# Takes the original React client from Fantasy-Hoops/fantasy-hoops at a pinned commit, applies demo.patch
# (demo entry point, a clean index.html without CDN, analytics or ad scripts, base-path fixes), adds src/demo
# (made-up data and an in-browser API) and builds it with the toolchain it was written for (Node 14, CRA 3).
# Needs network access for git and yarn, so it runs in GitHub Actions (.github/workflows/fantasy-hoops-demo.yml).
set -euo pipefail

REPO_URL=https://github.com/Fantasy-Hoops/fantasy-hoops
REF=3285b24debe97a269c6aad48c429966f7c770ba7
BASE=/portfolio/fantasy-hoops

HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../.." && pwd)
OUT="$ROOT/public${BASE}"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

echo "Fetching $REPO_URL@$REF"
git init --quiet "$WORK/app"
git -C "$WORK/app" fetch --quiet --depth 1 "$REPO_URL" "$REF"
git -C "$WORK/app" checkout --quiet FETCH_HEAD
git -C "$WORK/app" apply "$HERE/demo.patch"

APP="$WORK/app/fantasy_hoops/ClientApp"
cp -r "$HERE/src/demo" "$APP/src/demo"

cd "$APP"
yarn install --frozen-lockfile --network-timeout 600000
yarn add --network-timeout 600000 @fortawesome/fontawesome-free@5.7.2 typeface-lato@0.0.75
CI=false GENERATE_SOURCEMAP=false REACT_APP_IMAGES_SERVER_NAME="$BASE" yarn build

rm -rf "$OUT"
mkdir -p "$OUT"
cp -r build/. "$OUT"
# Leftovers of the original site that the demo doesn't use (PWA files, SEO files, old CDN fallbacks).
rm -rf "$OUT/sw.js" "$OUT/manifest.json" "$OUT/offline.html" "$OUT/sitemap.xml" "$OUT/robots.txt" "$OUT/js" \
  "$OUT/asset-manifest.json" "$OUT/precache-manifest."*.js "$OUT/service-worker.js" "$OUT/images"
find "$OUT/icons" -type f ! -name 'favicon-16x16.png' ! -name 'favicon-32x32.png' -delete
# Font Awesome ships every font format; current browsers only load the woff2 files.
find "$OUT/static/media" -type f \( -name 'fa-*.eot' -o -name 'fa-*.ttf' -o -name 'fa-*.svg' -o -name 'fa-*.woff' \) -delete
cp -r "$HERE/static/." "$OUT"

# GitHub Pages serves files, not routes: give every page of the demo its own index.html so links and
# refreshes work. Profile and tournament pages exist for the made-up users and tournaments.
node "$HERE/scripts/routes.mjs" | while read -r route; do
  mkdir -p "$OUT/$route"
  cp "$OUT/index.html" "$OUT/$route/index.html"
done

echo "Demo written to $OUT ($(find "$OUT" -type f | wc -l) files)"
