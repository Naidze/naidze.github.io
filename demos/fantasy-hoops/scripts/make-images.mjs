// Generates the demo's avatar pictures (initials on a coloured circle) and simple team badges (abbreviation on
// the team colour). Run once after changing the user or team lists in src/demo/data.js:
//   node demos/fantasy-hoops/scripts/make-images.mjs   (needs the sharp package)
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
let sharp;
try {
    sharp = require('sharp');
} catch (e) {
    sharp = require(join(process.env.HOME, '.npm-global/lib/node_modules/sharp'));
}

const here = dirname(fileURLToPath(import.meta.url));
const data = readFileSync(join(here, '../src/demo/data.js'), 'utf8');
const out = join(here, '../static/content/images');
mkdirSync(join(out, 'avatars'), {recursive: true});
mkdirSync(join(out, 'logos'), {recursive: true});

const usernames = JSON.parse(data.match(/const USERNAMES = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
const teams = [...data.matchAll(/\['([A-Z]{3})', '[^']+', '[^']+', '(#[0-9A-F]{6})'/g)].map(m => [m[1], m[2]]);

const PALETTE = ['#667eea', '#764ba2', '#e67e22', '#16a085', '#c0392b', '#2980b9', '#8e44ad', '#d35400',
    '#27ae60', '#2c3e50', '#f39c12', '#1abc9c'];

const initials = name => name.replace(/[^a-zA-Z_]/g, '').split('_').filter(Boolean)
    .map(w => w[0].toUpperCase()).slice(0, 2).join('') || name.slice(0, 2).toUpperCase();

for (let i = 0; i < usernames.length; i += 1) {
    if (i % 3 === 2) {
        continue; // these users have no avatar, as in data.js
    }
    const id = i === 0 ? 'demo-user' : `user-${String(i).padStart(2, '0')}`;
    const label = i === 0 ? 'DP' : initials(usernames[i]);
    const color = PALETTE[i % PALETTE.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
  <rect width="256" height="256" fill="${color}"/>
  <circle cx="200" cy="56" r="90" fill="#ffffff" fill-opacity="0.12"/>
  <text x="128" y="128" dy="0.35em" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif"
        font-size="104" font-weight="700" fill="#ffffff">${label}</text>
</svg>`;
    await sharp(Buffer.from(svg)).png().toFile(join(out, 'avatars', `${id}.png`));
}

for (const [abbr, color] of teams) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <circle cx="60" cy="60" r="56" fill="${color}" stroke="#ffffff" stroke-width="6"/>
  <path d="M8 66 Q60 50 112 66" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="4"/>
  <text x="60" y="44" dy="0.35em" text-anchor="middle" font-family="Arial, Helvetica, sans-serif"
        font-size="30" font-weight="700" fill="#ffffff">${abbr}</text>
</svg>
`;
    writeFileSync(join(out, 'logos', `${abbr}.svg`), svg);
}

console.log(`avatars and ${teams.length} team badges written to ${out}`);
