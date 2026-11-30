// Prints every route of the demo, one per line, for build.sh to create folders for.
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const data = readFileSync(join(here, '../src/demo/data.js'), 'utf8');
const usernames = JSON.parse(data.match(/const USERNAMES = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
const tournamentIds = [...data.matchAll(/^\s+id: '([a-z-]+)',$/gm)].map(m => m[1]);

const routes = [
    'login', 'register', 'profile', 'lineup', 'injuries', 'news', 'users', 'notifications', 'history', 'blog',
    'leaderboards', 'leaderboard/users', 'leaderboard/players', 'leaderboard/season', 'leaderboard/selected/players',
    'leaderboard/best-lineups', 'achievements', 'tournaments', 'tournaments/create', 'tournaments/invitations',
    'admin',
    ...usernames.map(u => `profile/${u}`),
    `profile/${usernames[0]}/edit`,
    ...tournamentIds.map(id => `tournaments/summary/${id}`),
    ...tournamentIds.map(id => `tournaments/invitations/${id}`)
];

console.log(routes.join('\n'));
