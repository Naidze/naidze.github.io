// A made-up league for the demo: real team names and colours, invented players, users, box scores, lineups,
// tournaments and news. Everything is generated from a fixed seed, with dates relative to today, so the game
// always has a slate tonight and a few weeks of history behind it.
import moment from 'moment';

// ---------- seeded randomness ----------

function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const rand = mulberry32(20211105);
const between = (lo, hi) => lo + (hi - lo) * rand();
const intBetween = (lo, hi) => Math.floor(between(lo, hi + 1));
const pick = arr => arr[Math.floor(rand() * arr.length)];
const gauss = () => {
    const u = 1 - rand();
    const v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
const round1 = x => Math.round(x * 10) / 10;

// ---------- dates ----------
// The real server worked in US Eastern time. Tonight's slate tips off at 00:30 UTC (19:30 Eastern).

const DAYS_OF_HISTORY = 42;
export const BUDGET = 300;

function nextTipOff() {
    const now = moment.utc();
    let tip = now.clone().startOf('day').add(30, 'minutes');
    while (tip.diff(now, 'minutes') < 90) {
        tip = tip.add(1, 'day');
    }
    return tip;
}

export const NEXT_GAME = nextTipOff();
// The Eastern calendar date of tonight's games.
export const TODAY = NEXT_GAME.clone().subtract(5, 'hours').format('YYYY-MM-DD');
export const dayOffset = n => moment(TODAY).add(n, 'days').format('YYYY-MM-DD');
export const PAST_DAYS = Array.from({length: DAYS_OF_HISTORY}, (_, i) => dayOffset(-(DAYS_OF_HISTORY - i)));
export const YESTERDAY = dayOffset(-1);

// ---------- teams ----------

const TEAM_ROWS = [
    ['ATL', 'Atlanta', 'Hawks', '#C8102E', 1610612737],
    ['BOS', 'Boston', 'Celtics', '#007A33', 1610612738],
    ['BKN', 'Brooklyn', 'Nets', '#000000', 1610612751],
    ['CHA', 'Charlotte', 'Hornets', '#1D1160', 1610612766],
    ['CHI', 'Chicago', 'Bulls', '#CE1141', 1610612741],
    ['CLE', 'Cleveland', 'Cavaliers', '#860038', 1610612739],
    ['DAL', 'Dallas', 'Mavericks', '#00538C', 1610612742],
    ['DEN', 'Denver', 'Nuggets', '#0E2240', 1610612743],
    ['DET', 'Detroit', 'Pistons', '#C8102E', 1610612765],
    ['GSW', 'Golden State', 'Warriors', '#1D428A', 1610612744],
    ['HOU', 'Houston', 'Rockets', '#CE1141', 1610612745],
    ['IND', 'Indiana', 'Pacers', '#002D62', 1610612754],
    ['LAC', 'LA', 'Clippers', '#C8102E', 1610612746],
    ['LAL', 'Los Angeles', 'Lakers', '#552583', 1610612747],
    ['MEM', 'Memphis', 'Grizzlies', '#5D76A9', 1610612763],
    ['MIA', 'Miami', 'Heat', '#98002E', 1610612748],
    ['MIL', 'Milwaukee', 'Bucks', '#00471B', 1610612749],
    ['MIN', 'Minnesota', 'Timberwolves', '#0C2340', 1610612750],
    ['NOP', 'New Orleans', 'Pelicans', '#0C2340', 1610612740],
    ['NYK', 'New York', 'Knicks', '#006BB6', 1610612752],
    ['OKC', 'Oklahoma City', 'Thunder', '#007AC1', 1610612760],
    ['ORL', 'Orlando', 'Magic', '#0077C0', 1610612753],
    ['PHI', 'Philadelphia', '76ers', '#006BB6', 1610612755],
    ['PHX', 'Phoenix', 'Suns', '#1D1160', 1610612756],
    ['POR', 'Portland', 'Trail Blazers', '#E03A3E', 1610612757],
    ['SAC', 'Sacramento', 'Kings', '#5A2D81', 1610612758],
    ['SAS', 'San Antonio', 'Spurs', '#8A8D8F', 1610612759],
    ['TOR', 'Toronto', 'Raptors', '#CE1141', 1610612761],
    ['UTA', 'Utah', 'Jazz', '#002B5C', 1610612762],
    ['WAS', 'Washington', 'Wizards', '#002B5C', 1610612764]
];

export const teams = TEAM_ROWS.map(([abbreviation, city, name, color, nbaID], i) => ({
    teamID: i + 1,
    nbaID,
    abbreviation,
    city,
    name,
    color
}));
export const teamById = Object.fromEntries(teams.map(t => [t.teamID, t]));

// ---------- schedule: ten games a night ----------

const schedule = {}; // date -> [{home, away}] (team objects)
[...PAST_DAYS, TODAY].forEach((date) => {
    const order = shuffle(teams).slice(0, 20);
    schedule[date] = [];
    for (let i = 0; i < 20; i += 2) {
        schedule[date].push({home: order[i], away: order[i + 1]});
    }
});
export const gamesOn = date => schedule[date] || [];

function opponentOf(team, date) {
    const game = gamesOn(date).find(g => g.home === team || g.away === team);
    if (!game) {
        return null;
    }
    return game.home === team ? {opp: game.away, home: true} : {opp: game.home, home: false};
}

// ---------- players (invented names) ----------

const FIRST = ['Darnell', 'Rowan', 'Isaiah', 'Mateo', 'Quinton', 'Jalen', 'Tobias', 'Kofi', 'Elias', 'Marcus',
    'Desmond', 'Andre', 'Lucian', 'Terrence', 'Malik', 'Caleb', 'Dorian', 'Nikola', 'Tariq', 'Emeka', 'Silas',
    'Rashad', 'Jonah', 'Felix', 'Cedric', 'Omari', 'Victor', 'Brandon', 'Xavier', 'Damon', 'Leon', 'Hugo',
    'Kendrick', 'Mason', 'Aleksander', 'Theo', 'Reggie', 'Bastian', 'Jamal', 'Corey'];
const LAST = [
    'Ashby', 'Bellweather', 'Castellano', 'Ellery', 'Fairbanks', 'Hollister', 'Jansen', 'Kowalczyk', 'Lindqvist',
    'Marchetti', 'Nakamura', 'Oduya', 'Pemberton', 'Quarles', 'Rourke', 'Sandoval', 'Underhill', 'Varga',
    'Whitlock', 'Yarbrough', 'Abernathy', 'Blackwood', 'Corrigan', 'Delacroix', 'Eastwick', 'Fontaine', 'Grimaldi',
    'Halvorsen', 'Jessup', 'Kincaid', 'Lockhart', 'Northcott', 'Ostrowski', 'Prescott-Lane', 'Quintero',
    'Radcliffe', 'Stanek', 'Tamura', 'Vukovic', 'Wexley', 'Yilmaz', 'Brightwater', 'Coldwell', 'Everhart',
    'Farrow', 'Hargrove', 'Juarez', 'Kettering', 'Achterberg', 'Adeyemi', 'Albright', 'Alvarado', 'Amsel',
    'Andersson', 'Arkwright', 'Ballantyne', 'Barrowman', 'Beaumont', 'Bergstrom', 'Birchall', 'Bonneville',
    'Brannigan', 'Brightman', 'Calloway', 'Carrow', 'Cavanaugh', 'Chadwick', 'Claremont', 'Copeland',
    'Crane-Wallace', 'Cutler', 'Dalgleish', 'Darrow', 'Deverell', 'Doucette', 'Draycott', 'Dunmore', 'Edgerton',
    'Ekwueme', 'Esposito', 'Falkner', 'Fenwick', 'Fitzwater', 'Fleming-Oyelaran', 'Forsythe', 'Fullerton',
    'Garnier', 'Gladstone', 'Goodfellow', 'Granville', 'Gustafsson', 'Hadley', 'Halloran', 'Harcourt', 'Hawthorne',
    'Heathcote', 'Hendry', 'Holbrook', 'Huxley', 'Ilunga', 'Ingleby', 'Jaramillo', 'Jovanovic', 'Kaminski',
    'Keswick', 'Kilbride', 'Kingsley', 'Kovalenko', 'Lachance', 'Langford', 'Larkspur', 'Leclair', 'Lennox',
    'Llewellyn', 'Lombardi', 'Lowell', 'Macaulay', 'Maddox', 'Mallory', 'Marston', 'Mayfield', 'Mercer-Hall',
    'Montague', 'Morrow', 'Mwangi', 'Nesbitt', 'Norwood', 'Nwachukwu', 'Oakley', 'Ogilvie', 'Onyango', 'Orlov',
    'Pacheco', 'Paxton', 'Pendergast', 'Petrakis', 'Pickering', 'Radford', 'Ramsdell', 'Ravenscroft', 'Redfern',
    'Renwick', 'Rinaldi', 'Rockwell', 'Rothwell', 'Rutledge', 'Salazar', 'Saunderson', 'Selwyn', 'Sheffield',
    'Sinclair-Moyo', 'Slater', 'Somerset', 'Stratton', 'Sutcliffe', 'Szabo', 'Talbot', 'Tennant', 'Thorne',
    'Tillman', 'Townsend', 'Treadwell', 'Uzoma', 'Vance-Ortega', 'Vasquez-Hill', 'Vickers', 'Waverly', 'Wendell',
    'Whitaker', 'Wilder', 'Winslow', 'Wolcott', 'Wrenfield', 'Yardley', 'Zamora', 'Zielinski', 'Ashworth',
    'Beckford', 'Carmody', 'Dempsey-Rowe', 'Eldridge', 'Fairweather', 'Gorski', 'Hatfield', 'Iverslund',
    'Jettison', 'Kerrigan', 'Lomax', 'Merriweather', 'Nakashima', 'Osterhout', 'Prendergast', 'Quayle', 'Rosales',
    'Stamford', 'Thackeray', 'Underwood', 'Valdivia', 'Whitcombe', 'Yeboah'
];

const POSITIONS = ['PG', 'SG', 'SF', 'PF', 'C'];
// Per position: rebounds, assists, steals, blocks and turnovers per point scored.
const ARCHETYPE = {
    PG: {reb: 0.22, ast: 0.36, stl: 0.06, blk: 0.015, tov: 0.12},
    SG: {reb: 0.25, ast: 0.2, stl: 0.06, blk: 0.03, tov: 0.09},
    SF: {reb: 0.33, ast: 0.18, stl: 0.06, blk: 0.04, tov: 0.09},
    PF: {reb: 0.47, ast: 0.14, stl: 0.05, blk: 0.07, tov: 0.09},
    C: {reb: 0.62, ast: 0.12, stl: 0.04, blk: 0.12, tov: 0.1}
};
const fpOf = s => round1(s.pts + 1.2 * s.treb + 1.5 * s.ast + 3 * s.stl + 3 * s.blk - s.tov);

// Every player gets a different surname, so lineups never show two of the same.
const surnames = shuffle(LAST);
function inventName() {
    return {first: pick(FIRST), last: surnames.pop()};
}

export const players = [];
teams.forEach((team) => {
    const star = intBetween(0, 4);
    const roles = [...POSITIONS, pick(POSITIONS)];
    roles.forEach((position, i) => {
        const {first, last} = inventName();
        let target;
        if (i === star) {
            target = between(42, 56);
        } else if (i < 5) {
            target = between(24, 38);
        } else {
            target = between(14, 24);
        }
        const a = ARCHETYPE[position];
        const ptsPerGame = target / (1 + 1.2 * a.reb + 1.5 * a.ast + 3 * a.stl + 3 * a.blk - a.tov);
        const id = players.length + 1;
        players.push({
            playerID: id,
            nbaID: 9100000 + id,
            fullName: `${first} ${last}`,
            firstName: first,
            lastName: last,
            abbrName: `${first[0]}. ${last}`,
            position,
            number: String(intBetween(0, 45)),
            teamID: team.teamID,
            team,
            minutes: i < 5 ? between(29, 36) : between(17, 24),
            means: {
                pts: ptsPerGame,
                reb: ptsPerGame * a.reb,
                ast: ptsPerGame * a.ast,
                stl: ptsPerGame * a.stl,
                blk: ptsPerGame * a.blk,
                tov: ptsPerGame * a.tov
            }
        });
    });
});
export const playerById = Object.fromEntries(players.map(p => [p.playerID, p]));
export const playerByNbaId = Object.fromEntries(players.map(p => [p.nbaID, p]));

// ---------- injuries ----------

const INJURY_KINDS = [
    ['Left ankle sprain', 'rolled his ankle in the third quarter and did not return'],
    ['Right hamstring tightness', 'felt tightness in his hamstring during shootaround'],
    ['Lower back soreness', 'has been dealing with back soreness since the weekend'],
    ['Left knee contusion', 'took a knee to the thigh and was limited in practice'],
    ['Illness', 'missed practice with a non-COVID illness'],
    ['Right wrist sprain', 'landed hard on his wrist after a drive to the rim'],
    ['Concussion protocol', 'entered the league\'s concussion protocol after a collision'],
    ['Rest', 'is expected to sit out the second night of a back-to-back']
];
const INJURY_STATUSES = ['Out', 'Questionable', 'Day-To-Day', 'Probable', 'Out', 'Questionable', 'Doubtful',
    'Day-To-Day', 'Probable', 'Questionable', 'Out', 'Day-To-Day'];

export const injuries = shuffle(players.filter(p => p.minutes > 25))
    .slice(0, INJURY_STATUSES.length)
    .map((player, i) => {
        const [title, what] = INJURY_KINDS[i % INJURY_KINDS.length];
        const status = INJURY_STATUSES[i];
        const date = moment(TODAY).subtract(i % 4, 'days').hour(8 + i).minute(15);
        player.injuryStatus = status;
        player.injuredSince = date.format('YYYY-MM-DD');
        return {
            injuryID: i + 1,
            player,
            status,
            injury: title,
            title: `${player.fullName} (${title.toLowerCase()}) listed as ${status.toLowerCase()}`,
            description: `${player.fullName} ${what}. The ${player.team.name} list him as ${status.toLowerCase()}`
                + ' for their next game; check back before tip-off.',
            date: date.format('YYYY-MM-DDTHH:mm:ss'),
            link: null
        };
    });
players.forEach((p) => {
    if (!p.injuryStatus) {
        p.injuryStatus = 'Active';
    }
});

// ---------- box scores ----------

function boxScore(player) {
    const m = player.means;
    const form = Math.max(0.35, 1 + 0.28 * gauss());
    const stat = mean => Math.max(0, Math.round(mean * form * (0.75 + 0.5 * rand())));
    let pts = stat(m.pts);
    const treb = stat(m.reb);
    const ast = stat(m.ast);
    const stl = Math.max(0, Math.round(m.stl * (0.4 + 1.2 * rand()) + (rand() < 0.25 ? 1 : 0)));
    const blk = Math.max(0, Math.round(m.blk * (0.4 + 1.2 * rand()) + (rand() < 0.15 ? 1 : 0)));
    const tov = Math.max(0, Math.round(m.tov * (0.5 + rand())));
    let ftm = Math.round(pts * between(0.1, 0.25));
    const tpm = Math.min(Math.floor((pts - ftm) / 3), Math.round(pts * between(0.0, 0.14)));
    if ((pts - ftm - tpm * 3) % 2 !== 0) {
        ftm += 1;
        if (ftm > pts) {
            pts += 1;
        }
    }
    const fgm2 = Math.max(0, (pts - ftm - tpm * 3) / 2);
    const fgm = fgm2 + tpm;
    const fga = Math.max(fgm, Math.round(fgm / between(0.4, 0.58)));
    const tpa = Math.max(tpm, Math.round(tpm / between(0.3, 0.45)) + (tpm === 0 ? intBetween(0, 2) : 0));
    const fta = Math.max(ftm, Math.round(ftm / between(0.7, 0.9)));
    const oreb = Math.round(treb * between(0.15, 0.35));
    const minutes = Math.max(8, player.minutes * (0.85 + 0.3 * rand()));
    const s = {
        pts, treb, oreb, dreb: treb - oreb, ast, stl, blk, tov, fgm, fga, tpm, tpa, ftm, fta,
        fls: intBetween(0, 5),
        min: `${Math.floor(minutes)}:${String(Math.floor((minutes % 1) * 60)).padStart(2, '0')}`
    };
    s.fp = fpOf(s);
    s.gs = round1(s.pts + 0.4 * s.fgm - 0.7 * s.fga - 0.4 * (s.fta - s.ftm) + 0.7 * s.oreb + 0.3 * s.dreb
        + s.stl + 0.7 * s.ast + 0.7 * s.blk - 0.4 * s.fls - s.tov);
    return s;
}

const pct = (made, att) => (att === 0 ? '' : (made / att).toFixed(3).replace(/^0/, ''));

// stats[date] -> {playerID -> game line}; teamScores[date] -> {teamID -> points}
export const stats = {};
const teamScores = {};
let statsId = 1;
PAST_DAYS.forEach((date) => {
    stats[date] = {};
    teamScores[date] = {};
    gamesOn(date).forEach(({home, away}) => {
        [home, away].forEach((team) => {
            const lines = players
                .filter(p => p.teamID === team.teamID && !(p.injuryStatus === 'Out' && date >= p.injuredSince))
                .map(p => [p, boxScore(p)]);
            const starters = lines.reduce((sum, [, s]) => sum + s.pts, 0);
            teamScores[date][team.teamID] = Math.max(starters + intBetween(4, 16), intBetween(98, 124));
            lines.forEach(([p, s]) => {
                stats[date][p.playerID] = {...s, statsID: statsId};
                statsId += 1;
            });
        });
        if (teamScores[date][home.teamID] === teamScores[date][away.teamID]) {
            teamScores[date][home.teamID] += intBetween(2, 7);
        }
    });
});

export function gameLines(player) {
    return PAST_DAYS.filter(date => stats[date][player.playerID])
        .map(date => ({date, s: stats[date][player.playerID]}))
        .reverse();
}

// Season averages, fantasy points per game and price, as the real nightly job worked them out.
players.forEach((p) => {
    const lines = gameLines(p).map(l => l.s);
    const n = Math.max(lines.length, 1);
    const avg = key => round1(lines.reduce((sum, s) => sum + s[key], 0) / n);
    p.gp = lines.length;
    p.pts = avg('pts');
    p.reb = avg('treb');
    p.ast = avg('ast');
    p.stl = avg('stl');
    p.blk = avg('blk');
    p.tov = avg('tov');
    p.fppg = Math.round((lines.reduce((sum, s) => sum + s.fp, 0) / n) * 100) / 100;
    p.price = Math.max(10, Math.round(p.fppg * 1.22 - 3));
    p.previousPrice = p.price + intBetween(-3, 3);
});

export function gameStatsDto(player, date) {
    const s = stats[date][player.playerID];
    const {opp, home} = opponentOf(player.team, date);
    const mine = teamScores[date][player.teamID];
    const theirs = teamScores[date][opp.teamID];
    const score = home ? `${theirs}-${mine};vs` : `${mine}-${theirs};@`;
    return {
        statsID: s.statsID,
        date: `${date}T00:00:00`,
        opponent: {nbaID: opp.nbaID, abbreviation: opp.abbreviation},
        score,
        min: s.min,
        fgm: s.fgm,
        fga: s.fga,
        fgp: pct(s.fgm, s.fga),
        tpm: s.tpm,
        tpa: s.tpa,
        tpp: pct(s.tpm, s.tpa),
        ftm: s.ftm,
        fta: s.fta,
        ftp: pct(s.ftm, s.fta),
        dreb: s.dreb,
        oreb: s.oreb,
        treb: s.treb,
        ast: s.ast,
        blk: s.blk,
        stl: s.stl,
        fls: s.fls,
        tov: s.tov,
        pts: s.pts,
        gs: s.gs,
        fp: s.fp,
        price: player.price
    };
}

export function nextOpponentLabel(team) {
    const o = opponentOf(team, TODAY);
    if (!o) {
        return null;
    }
    return `${o.home ? 'vs' : '@'} ${o.opp.abbreviation}`;
}

export const playsTonight = p => Boolean(opponentOf(p.team, TODAY));
export const playedOn = (p, date) => Boolean(stats[date] && stats[date][p.playerID]);

// ---------- users ----------

const USERNAMES = ['DemoPlayer', 'courtvision', 'pick_and_roll', 'baseline_bandit', 'fastbreak_fiona', 'triple_dbl',
    'zone_buster', 'rimrunner', 'dimes_dealer', 'glass_cleaner', 'swish_city', 'lockdown_lena', 'boxout_ben',
    'corner3_carla', 'alley_oop_al', 'full_court', 'paint_beast', 'nothing_but_net', 'midrange_mia',
    'hardwood_hank', 'shot_clock', 'euro_stepper', 'bench_mob', 'sixth_man'];
const BIOS = ['Here for the box scores.', 'Centers win championships.', 'Streaming guards since 2019.',
    'Never fade a hot hand.', 'Fantasy hoops, real bragging rights.', '', 'Punting assists, as always.', ''];

export const DEMO_USER_ID = 'demo-user';

export const users = USERNAMES.map((userName, i) => {
    const id = i === 0 ? DEMO_USER_ID : `user-${String(i).padStart(2, '0')}`;
    const team = i === 0 ? teams.find(t => t.abbreviation === 'BOS') : teams[(i * 7) % teams.length];
    return {
        id,
        userName,
        email: `${userName}@example.com`,
        description: i === 0 ? 'Demo account. Pick a lineup, check the leaderboards, join a tournament.' : BIOS[i % BIOS.length],
        favoriteTeam: team,
        // About two thirds of the users have an uploaded avatar (images are generated for the demo).
        avatarURL: i % 3 === 2 ? null : id,
        skill: i === 0 ? 0.8 : between(0.25, 0.95),
        activity: i === 0 ? 1 : between(0.55, 0.95),
        roles: i === 1 ? ['Creator'] : []
    };
});
export const userById = Object.fromEntries(users.map(u => [u.id, u]));
export const userByName = name => users.find(u => u.userName.toLowerCase() === String(name).toLowerCase());
export const demoUser = userById[DEMO_USER_ID];

// ---------- lineups ----------

function chooseLineup(candidates, skill) {
    const byPos = Object.fromEntries(POSITIONS.map(pos => [pos, candidates.filter(p => p.position === pos)]));
    let best = null;
    for (let attempt = 0; attempt < 60; attempt += 1) {
        const lineup = POSITIONS.map((pos) => {
            const pool = byPos[pos];
            const sorted = pool.slice().sort((x, y) => y.fppg - x.fppg);
            // Better players get picked more often by more skilled users.
            const idx = Math.min(sorted.length - 1, Math.floor(Math.pow(rand(), 1 + skill * 1.4) * sorted.length));
            return sorted[idx];
        });
        const price = lineup.reduce((sum, p) => sum + p.price, 0);
        if (price <= BUDGET) {
            const value = lineup.reduce((sum, p) => sum + p.fppg, 0) + gauss() * (1 - skill) * 25;
            if (!best || value > best.value) {
                best = {lineup, value, price};
            }
        }
    }
    return best ? best.lineup : null;
}

export const lineups = []; // {id, userID, date, players: [PG, SG, SF, PF, C], fp, isCalculated}
let lineupId = 1;
users.forEach((user) => {
    PAST_DAYS.forEach((date, i) => {
        const missedDays = user.id === DEMO_USER_ID ? [3, 4, 17, 25] : [];
        if (rand() > user.activity || missedDays.includes(i)) {
            return;
        }
        const picks = chooseLineup(players.filter(p => playedOn(p, date)), user.skill);
        if (!picks) {
            return;
        }
        lineups.push({
            id: lineupId,
            userID: user.id,
            date,
            players: picks,
            fp: round1(picks.reduce((sum, p) => sum + stats[date][p.playerID].fp, 0)),
            isCalculated: true
        });
        lineupId += 1;
    });
});

// Tonight: most users have already set a lineup, including the demo user.
const tonightPool = players.filter(p => playsTonight(p) && p.injuryStatus !== 'Out');
users.forEach((user) => {
    if (user.id !== DEMO_USER_ID && rand() > 0.7) {
        return;
    }
    const picks = chooseLineup(tonightPool, user.skill);
    if (picks) {
        lineups.push({id: lineupId, userID: user.id, date: TODAY, players: picks, fp: 0, isCalculated: false});
        lineupId += 1;
    }
});

export const lineupsOf = userID => lineups.filter(l => l.userID === userID);
export const calculatedLineups = () => lineups.filter(l => l.isCalculated);

// Current streak of the demo user and others: consecutive days with a lineup, ending yesterday.
users.forEach((user) => {
    let streak = 0;
    for (let i = PAST_DAYS.length - 1; i >= 0; i -= 1) {
        if (!lineups.some(l => l.userID === user.id && l.date === PAST_DAYS[i])) {
            break;
        }
        streak += 1;
    }
    user.streak = streak;
});

// ---------- friends ----------

export const friendships = [
    ['user-01', DEMO_USER_ID], [DEMO_USER_ID, 'user-02'], ['user-04', DEMO_USER_ID], [DEMO_USER_ID, 'user-05'],
    [DEMO_USER_ID, 'user-07'], ['user-08', DEMO_USER_ID], [DEMO_USER_ID, 'user-11'], ['user-13', DEMO_USER_ID],
    ['user-01', 'user-02'], ['user-03', 'user-04'], ['user-05', 'user-06'], ['user-09', 'user-10']
];
// [sender, receiver]
export const pendingRequests = [['user-09', DEMO_USER_ID], [DEMO_USER_ID, 'user-12'], ['user-16', DEMO_USER_ID]];

export const friendsOf = id => friendships
    .filter(([a, b]) => a === id || b === id)
    .map(([a, b]) => userById[a === id ? b : a]);

// ---------- tournaments ----------

const contestDays = (startDay, count, length) => Array.from({length: count}, (_, i) => ({
    start: dayOffset(startDay + i * length),
    end: dayOffset(startDay + (i + 1) * length - 1)
}));

export const tournaments = [
    {
        id: 'office-league',
        title: 'Office League',
        description: 'Weekly head-to-head matchups. Loser buys coffee.',
        type: 1,
        imageURL: '007-trophy.svg',
        creatorId: DEMO_USER_ID,
        entrants: [DEMO_USER_ID, 'user-01', 'user-02', 'user-04', 'user-05', 'user-07'],
        contests: contestDays(-17, 5, 7),
        droppedContests: 0,
        status: 1
    },
    {
        id: 'sunday-hoopers',
        title: 'Sunday Hoopers',
        description: 'One for all: the lowest score each week is eliminated.',
        type: 0,
        imageURL: '005-fire.svg',
        creatorId: 'user-01',
        entrants: ['user-01', DEMO_USER_ID, 'user-02', 'user-03', 'user-08', 'user-11', 'user-13'],
        contests: contestDays(-24, 6, 7),
        droppedContests: 1,
        status: 1
    },
    {
        id: 'october-sprint',
        title: 'October Sprint',
        description: 'Three-week warm-up for the new season.',
        type: 1,
        imageURL: '001-basketball.svg',
        creatorId: 'user-04',
        entrants: ['user-04', DEMO_USER_ID, 'user-05', 'user-08'],
        contests: contestDays(-41, 3, 7),
        droppedContests: 0,
        status: 2
    },
    {
        id: 'rookie-cup',
        title: 'Rookie Cup',
        description: 'For first-season players. Starts next week.',
        type: 0,
        imageURL: '010-trainer.svg',
        creatorId: 'user-09',
        entrants: ['user-09', 'user-10', 'user-14'],
        invited: [DEMO_USER_ID],
        contests: contestDays(7, 4, 7),
        droppedContests: 0,
        status: 0
    }
];
export const tournamentById = Object.fromEntries(tournaments.map(t => [t.id, t]));

export const scoreBetween = (userID, start, end) => round1(lineups
    .filter(l => l.userID === userID && l.isCalculated && l.date >= start && l.date <= end)
    .reduce((sum, l) => sum + l.fp, 0));

// ---------- notifications ----------

const lastLineup = lineups.filter(l => l.userID === DEMO_USER_ID && l.isCalculated).slice(-1)[0];
const injured = injuries.filter(i => i.status !== 'Probable').slice(0, 2);
const at = (days, hour) => moment(TODAY).add(days, 'days').hour(hour).format('YYYY-MM-DDTHH:mm:ss');

export const notifications = [
    {notificationID: 1, dateCreated: at(0, 9), readStatus: false, senderID: 'user-16',
        requestMessage: 'Sent you a friend request.', friendUsername: 'full_court', friendAvatarUrl: 'user-16'},
    {notificationID: 2, dateCreated: at(0, 7), readStatus: false, senderID: 'user-09',
        requestMessage: 'Invited you to the tournament "Rookie Cup".', friendUsername: 'dimes_dealer',
        friendAvatarUrl: 'user-09', tournamentId: 'rookie-cup'},
    {notificationID: 3, dateCreated: at(0, 6), readStatus: false, score: lastLineup ? lastLineup.fp : 211.4},
    ...injured.map((inj, i) => ({
        notificationID: 4 + i,
        dateCreated: at(-1, 15 - i),
        readStatus: i > 0,
        playerID: inj.player.playerID,
        nbaID: inj.player.nbaID,
        nbaId: inj.player.nbaID,
        abbrName: inj.player.abbrName,
        position: inj.player.position,
        teamColor: inj.player.team.color,
        injuryStatus: inj.status,
        injuryDescription: inj.injury
    })),
    {notificationID: 8, dateCreated: at(-2, 6), readStatus: true, score: 188.6},
    {notificationID: 9, dateCreated: at(-3, 18), readStatus: true, senderID: 'user-13',
        requestMessage: 'Accepted your friend request.', friendUsername: 'boxout_ben', friendAvatarUrl: 'user-13'}
].map(n => ({receiverID: DEMO_USER_ID, ...n}));

// ---------- achievements ----------

export const achievements = [
    [1, 1, 'Hot Streak', 'Submit a lineup on consecutive game days.', 'Your streak is on fire!', '/flame.svg', 5],
    [2, 0, 'First Win', 'Finish first on a daily leaderboard.', 'You topped a daily leaderboard.', '/winner.svg', 1],
    [3, 1, 'Social Butterfly', 'Make friends on Fantasy Hoops.', 'You have plenty of friends.', '/friends.svg', 3],
    [4, 0, 'Strategist', 'Score 250 FP or more with a single lineup.', 'A 250 FP night!', '/strategist.svg', 1],
    [5, 0, 'Balancer', 'Spend the whole 300K budget exactly.', 'Not a single K left over.', '/balancer.svg', 1],
    [6, 1, 'Veteran', 'Play game days on Fantasy Hoops.', 'Many game days played.', '/veteran.svg', 10],
    [7, 0, 'Month King', 'Win the monthly leaderboard.', 'King of the month.', '/month-king.svg', 1],
    [8, 0, 'Buzzer Beater', 'Submit a lineup in the last minute before tip-off.', 'Just in time!', '/buzzer-beater.svg', 1],
    [9, 1, 'Tournament Regular', 'Join tournaments.', 'You love a tournament.', '/tournament.svg', 2],
    [10, 0, 'Champion', 'Win a tournament.', 'Tournament champion!', '/champion.svg', 1],
    [11, 0, 'Injury Report', 'Have a player in your lineup ruled out.', 'Ouch.', '/injured.svg', 1],
    [12, 0, 'Zero', 'A player in your lineup scored 0 FP.', 'Better luck next time.', '/zero.svg', 1]
].map(([id, type, title, description, completedMessage, icon, goalBase]) => ({
    id, type, title, description, completedMessage, icon, goalBase
}));

// ---------- blog ----------

export const blogPosts = [
    {
        id: 3,
        title: 'Tournaments are here',
        body: 'You can now create **tournaments** and invite your friends.\n\n'
            + '- **Matchups**: every contest you face one opponent; wins and losses make the standings.\n'
            + '- **One for all**: everyone plays everyone, and the lowest scores get dropped as the weeks go by.\n\n'
            + 'Pick an icon, choose the start date and invite friends from your list. Good luck!',
        authorId: 'user-01',
        createdAt: at(-9, 12)
    },
    {
        id: 2,
        title: 'How prices work',
        body: 'Every player has a price between 10K and about 70K, and your lineup has to fit under **300K**.\n\n'
            + 'Prices follow fantasy points per game (FPPG) and are updated every night after the games finish, '
            + 'so a player on a hot streak gets more expensive. Look for cheap players with a good matchup.',
        authorId: 'user-01',
        createdAt: at(-23, 10)
    },
    {
        id: 1,
        title: 'Welcome to Fantasy Hoops',
        body: 'Pick five NBA players (a point guard, shooting guard, small forward, power forward and center) '
            + 'before tip-off and score fantasy points from their real box scores:\n\n'
            + '`points + 1.2 x rebounds + 1.5 x assists + 3 x steals + 3 x blocks - turnovers`\n\n'
            + 'Climb the daily, weekly and monthly leaderboards, unlock achievements and challenge your friends.',
        authorId: 'user-01',
        createdAt: at(-38, 9)
    }
];

// ---------- news ----------

const PREVIEW_LINES = [
    (h, a, hs, as) => `The ${a.name} visit ${h.city} looking for a road win, with ${as.fullName} averaging ${as.pts} points over his last games.`,
    (h, a, hs) => `${hs.fullName} leads the ${h.name} at ${hs.pts} points, ${hs.reb} rebounds and ${hs.ast} assists per game.`,
    (h, a, hs, as) => `Fantasy players should keep an eye on ${as.abbrName} (${as.price}K) and ${hs.abbrName} (${hs.price}K), who both carry a strong FPPG into tonight.`,
    h => `Tip-off is at 7:30 PM Eastern in ${h.city}.`
];
const RECAP_LINES = [
    (w, l, ws, wsLine, ls, lsLine) => `${ws.fullName} had ${wsLine.pts} points, ${wsLine.treb} rebounds and ${wsLine.ast} assists as the ${w.name} beat the ${l.name}.`,
    (w, l, ws, wsLine, ls, lsLine) => `${ls.fullName} scored ${lsLine.pts} for ${l.city}, which could not keep up in the fourth quarter.`,
    (w, l, ws, wsLine) => `${ws.abbrName} finished with ${wsLine.fp} fantasy points, one of the best lines of the night.`
];

const starOf = (team, date) => {
    const roster = players.filter(p => p.teamID === team.teamID && (!date || stats[date][p.playerID]));
    if (!date) {
        return roster.sort((x, y) => y.fppg - x.fppg)[0];
    }
    return roster.sort((x, y) => stats[date][y.playerID].fp - stats[date][x.playerID].fp)[0];
};

let newsId = 1;
export const previews = gamesOn(TODAY).map(({home, away}) => {
    const hs = starOf(home);
    const as = starOf(away);
    const item = {
        id: newsId,
        type: 'preview',
        title: `${away.name} at ${home.name}`,
        date: moment(TODAY).format('MM/DD/YYYY'),
        hTeam: home.abbreviation,
        vTeam: away.abbreviation,
        paragraphs: PREVIEW_LINES.map(f => f(home, away, hs, as))
    };
    newsId += 1;
    return item;
});

export const recaps = PAST_DAYS.slice(-5).reverse().flatMap(date => gamesOn(date).map(({home, away}) => {
    const homeWon = teamScores[date][home.teamID] > teamScores[date][away.teamID];
    const [w, l] = homeWon ? [home, away] : [away, home];
    const ws = starOf(w, date);
    const ls = starOf(l, date);
    const item = {
        id: newsId,
        type: 'recap',
        title: `${w.name} ${teamScores[date][w.teamID]}, ${l.name} ${teamScores[date][l.teamID]}`,
        date: moment(date).format('MM/DD/YYYY'),
        hTeam: home.abbreviation,
        vTeam: away.abbreviation,
        paragraphs: RECAP_LINES.map(f => f(w, l, ws, stats[date][ws.playerID], ls, stats[date][ls.playerID]))
    };
    newsId += 1;
    return item;
}));
