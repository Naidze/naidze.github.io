// Answers the app's /api/... requests from the made-up league in data.js, in the same shapes the ASP.NET Core
// controllers returned (JSON with camelCase names). Reads only; writes are handled in mockApi.js.
import moment from 'moment';
import * as db from './data';

const DATE = d => `${d}T00:00:00`;
const round1 = x => Math.round(x * 10) / 10;
const page = (list, q, defaultLimit) => {
    const from = parseInt(q.from || q.start || 0, 10);
    const limit = parseInt(q.limit || q.count || defaultLimit || list.length, 10) || list.length;
    return list.slice(from, from + limit);
};

// ---------- shapes ----------

const teamEntity = t => ({
    teamID: t.teamID,
    nbaID: t.nbaID,
    name: t.name,
    city: t.city,
    abbreviation: t.abbreviation,
    color: t.color,
    nextOppFormatted: db.nextOpponentLabel(t)
});

const playerEntity = p => ({
    playerID: p.playerID,
    nbaID: p.nbaID,
    fullName: p.fullName,
    firstName: p.firstName,
    lastName: p.lastName,
    abbrName: p.abbrName,
    position: p.position,
    number: p.number,
    gp: p.gp,
    pts: p.pts,
    reb: p.reb,
    ast: p.ast,
    stl: p.stl,
    blk: p.blk,
    tov: p.tov,
    fppg: p.fppg,
    price: p.price,
    previousPrice: p.previousPrice,
    teamID: p.teamID,
    isPlaying: db.playsTonight(p),
    isInGLeague: false,
    team: teamEntity(p.team)
});

const lineupPlayer = (p, date) => ({
    player: playerEntity(p),
    teamColor: p.team.color,
    fp: db.stats[date] && db.stats[date][p.playerID] ? db.stats[date][p.playerID].fp : 0,
    price: p.price
});

const userDto = u => ({userId: u.id, username: u.userName, avatarUrl: u.avatarURL});

function lineupRecord(l, {withYear = false} = {}) {
    const u = db.userById[l.userID];
    return {
        userId: u.id,
        username: u.userName,
        avatarUrl: u.avatarURL,
        date: DATE(l.date),
        longDate: l.date,
        shortDate: moment(l.date).format(withYear ? 'MMM. DD, YYYY' : 'MMM. DD'),
        lineup: l.players.map(p => lineupPlayer(p, l.date)),
        fp: l.fp,
        price: l.players.reduce((sum, p) => sum + p.price, 0),
        gamesPlayed: 0,
        isLive: false
    };
}

function groupedRecords(lineups, withGames) {
    const byUser = {};
    lineups.forEach((l) => {
        byUser[l.userID] = byUser[l.userID] || {fp: 0, games: 0};
        byUser[l.userID].fp += l.fp;
        byUser[l.userID].games += 1;
    });
    return Object.entries(byUser)
        .map(([id, v]) => ({
            ...userDto(db.userById[id]),
            date: '0001-01-01T00:00:00',
            longDate: null,
            shortDate: null,
            lineup: null,
            fp: round1(v.fp),
            price: 0,
            gamesPlayed: withGames ? v.games : 0,
            isLive: false
        }))
        .sort((a, b) => b.fp - a.fp);
}

// ---------- leaderboard date ranges (as CommonFunctions.GetLeaderboardDate did) ----------

function weeklyStart() {
    const today = moment(db.TODAY);
    const dow = today.day();
    const offset = dow === 1 ? 7 : (dow === 0 ? 6 : dow - 1);
    return today.subtract(offset, 'days').format('YYYY-MM-DD');
}

function monthlyStart() {
    const today = moment(db.TODAY);
    return today.date() === 1
        ? today.subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
        : today.startOf('month').format('YYYY-MM-DD');
}

function isoWeekRange(weekNumber, year) {
    const latest = db.calculatedLineups().reduce((max, l) => (l.date > max ? l.date : max), '');
    const ref = parseInt(weekNumber, 10) > 0
        ? moment().isoWeekYear(parseInt(year, 10) > 0 ? parseInt(year, 10) : moment(db.TODAY).isoWeekYear())
            .isoWeek(parseInt(weekNumber, 10))
        : moment(latest);
    return [ref.clone().startOf('isoWeek').format('YYYY-MM-DD'), ref.clone().endOf('isoWeek').format('YYYY-MM-DD')];
}

const parseDate = d => (d && d.length === 8 ? moment(d, 'YYYYMMDD').format('YYYY-MM-DD') : null);

function userLeaderboard(q, onlyUsers) {
    const type = (q.type || 'weekly').toLowerCase();
    let lineups = db.calculatedLineups();
    if (onlyUsers) {
        lineups = lineups.filter(l => onlyUsers.includes(l.userID));
    }
    if (type === 'daily') {
        const date = parseDate(q.date) || db.YESTERDAY;
        return page(lineups.filter(l => l.date === date).sort((a, b) => b.fp - a.fp).map(l => lineupRecord(l)), q, 10);
    }
    if (type === 'weekly') {
        const [start, end] = isoWeekRange(q.weekNumber, q.year);
        return page(groupedRecords(lineups.filter(l => l.date >= start && l.date <= end)), q, 10);
    }
    const start = parseDate(q.date) || monthlyStart();
    return page(groupedRecords(lineups.filter(l => l.date >= start), Boolean(onlyUsers)), q, 10);
}

function playerLeaderboard(q) {
    const type = (q.type || 'weekly').toLowerCase();
    let dates;
    if (type === 'daily') {
        dates = [db.YESTERDAY];
    } else {
        const start = type === 'monthly' ? monthlyStart() : weeklyStart();
        dates = db.PAST_DAYS.filter(d => d >= start);
    }
    const totals = {};
    dates.forEach(d => Object.entries(db.stats[d]).forEach(([id, s]) => {
        totals[id] = (totals[id] || 0) + s.fp;
    }));
    const list = Object.entries(totals)
        .map(([id, fp]) => {
            const p = db.playerById[id];
            return {
                nbaId: p.nbaID, teamColor: p.team.color, fullName: p.fullName, abbrName: p.abbrName,
                fp: round1(fp), longDate: null, shortDate: null, count: 0
            };
        })
        .sort((a, b) => b.fp - a.fp);
    return page(list, q, 30);
}

const inSeason = (date, year) => {
    const y = parseInt(year, 10);
    if (!(y > 0)) {
        return true;
    }
    return date >= `${y}-10-01` && date <= `${y + 1}-07-01`;
};

function seasonLineups(q) {
    const allTime = !(parseInt(q.year, 10) > 0);
    return page(db.calculatedLineups()
        .filter(l => inSeason(l.date, q.year))
        .sort((a, b) => b.fp - a.fp)
        .slice(0, 10)
        .map(l => lineupRecord(l, {withYear: allTime})), q, 10);
}

function seasonPlayers(q) {
    const allTime = !(parseInt(q.year, 10) > 0);
    const list = [];
    db.PAST_DAYS.filter(d => inSeason(d, q.year)).forEach(d => Object.entries(db.stats[d]).forEach(([id, s]) => {
        list.push({id, d, fp: s.fp});
    }));
    return page(list.sort((a, b) => b.fp - a.fp).slice(0, 10).map(({id, d, fp}) => {
        const p = db.playerById[id];
        return {
            nbaId: p.nbaID, teamColor: p.team.color, fullName: p.fullName, abbrName: p.abbrName, fp,
            longDate: d, shortDate: moment(d).format(allTime ? 'MMM. DD, YYYY' : 'MMM. DD'), count: 0
        };
    }), q, 10);
}

function mostSelected(q) {
    const counts = {};
    db.lineups.filter(l => l.date < db.TODAY).forEach(l => l.players.forEach((p) => {
        counts[p.playerID] = (counts[p.playerID] || 0) + 1;
    }));
    return page(Object.entries(counts)
        .map(([id, count]) => {
            const p = db.playerById[id];
            return {nbaId: p.nbaID, teamColor: p.team.color, fullName: null, abbrName: p.abbrName, fp: 0,
                longDate: null, shortDate: null, count};
        })
        .sort((a, b) => b.count - a.count), q, 10);
}

// ---------- best lineups: the highest scoring lineups that fit the budget ----------

const bestCache = {};
function bestLineups(date) {
    if (bestCache[date]) {
        return bestCache[date];
    }
    const played = Object.keys(db.stats[date] || {}).map(id => db.playerById[id]);
    const fp = p => db.stats[date][p.playerID].fp;
    const byPos = ['PG', 'SG', 'SF', 'PF', 'C']
        .map(pos => played.filter(p => p.position === pos).sort((a, b) => fp(b) - fp(a)).slice(0, 8));
    const results = [];
    const walk = (i, chosen, price, total) => {
        if (price > db.BUDGET) {
            return;
        }
        if (i === byPos.length) {
            results.push({chosen, price, total});
            return;
        }
        byPos[i].forEach(p => walk(i + 1, [...chosen, p], price + p.price, total + fp(p)));
    };
    walk(0, [], 0, 0);
    bestCache[date] = results.sort((a, b) => b.total - a.total).slice(0, 10).map(r => ({
        date: DATE(date),
        lineup: r.chosen.map(p => lineupPlayer(p, date)),
        fp: round1(r.total),
        price: r.price
    }));
    return bestCache[date];
}

// ---------- players and stats ----------

function playerPool() {
    return db.players
        .filter(db.playsTonight)
        .map(p => ({
            playerId: p.playerID,
            id: p.nbaID,
            fullName: p.fullName,
            firstName: p.firstName,
            lastName: p.lastName,
            abbrName: p.abbrName,
            team: {
                teamID: p.team.teamID,
                abbreviation: p.team.abbreviation,
                teamColor: p.team.color,
                opp: db.nextOpponentLabel(p.team)
            },
            price: p.price,
            position: p.position,
            fppg: p.fppg,
            injuryStatus: p.injuryStatus
        }))
        .sort((a, b) => b.price - a.price);
}

function playerStats(nbaId, q) {
    const p = db.playerByNbaId[nbaId];
    if (!p) {
        return null;
    }
    const max = key => Math.max(...db.players.map(x => x[key]));
    const percent = key => Math.round((p[key] / max(key)) * 100);
    const start = parseInt(q.start || 0, 10);
    const count = parseInt(q.count || 10, 10);
    return {
        playerID: p.playerID,
        nbaID: p.nbaID,
        fullName: p.fullName,
        firstName: p.firstName,
        lastName: p.lastName,
        abbrName: p.abbrName,
        number: p.number,
        position: p.position,
        pts: p.pts,
        reb: p.reb,
        ast: p.ast,
        stl: p.stl,
        blk: p.blk,
        tov: p.tov,
        fppg: p.fppg,
        price: p.price,
        team: {
            teamID: p.team.teamID, nbaID: p.team.nbaID, abbreviation: p.team.abbreviation, city: p.team.city,
            name: p.team.name, color: p.team.color
        },
        games: db.gameLines(p).slice(start, start + count).map(({date}) => db.gameStatsDto(p, date)),
        percentages: {
            pts: percent('pts'), ast: percent('ast'), tov: percent('tov'), reb: percent('reb'),
            blk: percent('blk'), stl: percent('stl')
        }
    };
}

// ---------- users ----------

function weeklyPosition(id) {
    const order = groupedRecords(db.calculatedLineups().filter(l => l.date >= weeklyStart())).map(r => r.userId);
    return order.indexOf(id) + 1;
}

function profile(u) {
    const mine = db.calculatedLineups().filter(l => l.userID === u.id);
    return {
        id: u.id,
        userName: u.userName,
        email: u.email,
        description: u.description,
        favoriteTeamId: u.favoriteTeam.teamID,
        team: {name: `${u.favoriteTeam.city} ${u.favoriteTeam.name}`, color: u.favoriteTeam.color},
        streak: u.streak,
        position: weeklyPosition(u.id),
        weeklyScore: round1(mine.filter(l => l.date >= weeklyStart()).reduce((sum, l) => sum + l.fp, 0)),
        userRecord: round1(Math.max(0, ...mine.map(l => l.fp))),
        avatarURL: u.avatarURL
    };
}

const friendCard = u => ({id: u.id, userName: u.userName, color: u.favoriteTeam.color, avatarURL: u.avatarURL});

function friendStatus(body) {
    const a = body.senderID || body.SenderID;
    const b = body.receiverID || body.ReceiverID;
    if (db.friendships.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) {
        return 1;
    }
    if (db.pendingRequests.some(([x, y]) => x === a && y === b)) {
        return 0;
    }
    if (db.pendingRequests.some(([x, y]) => x === b && y === a)) {
        return 200;
    }
    return -1;
}

// ---------- tournaments ----------

const typeName = type => (type === 0 ? 'One For All' : 'Matchups');
const contestStart = c => `${c.start}T19:00:00`;
const contestEnd = c => `${c.end}T23:59:00`;
const tournamentUser = (u, t, extra = {}) => ({
    ...userDto(u), tournamentId: t.id, position: 0, w: 0, l: 0, points: 0, isEliminated: false, ...extra
});

// Round-robin pairings (circle method) for Matchups tournaments.
function roundRobin(ids, round) {
    const list = ids.length % 2 === 0 ? ids.slice() : [...ids, null];
    const n = list.length;
    const rotated = [list[0], ...list.slice(1).map((_, i) => list[1 + ((i + round) % (n - 1))])];
    const pairs = [];
    for (let i = 0; i < n / 2; i += 1) {
        if (rotated[i] && rotated[n - 1 - i]) {
            pairs.push([rotated[i], rotated[n - 1 - i]]);
        }
    }
    return pairs;
}

function tournamentDetails(t) {
    const viewer = db.DEMO_USER_ID;
    const started = t.status !== 0;
    const table = Object.fromEntries(t.entrants.map(id => [id, {w: 0, l: 0, points: 0, isEliminated: false}]));
    let eliminated = 0;
    const contests = t.contests.map((c, i) => {
        const isFinished = c.end < db.TODAY;
        const begun = c.start <= db.TODAY;
        const score = id => (started && begun ? db.scoreBetween(id, c.start, c.end) : 0);
        let matchups;
        if (t.type === 1) {
            matchups = roundRobin(t.entrants, i).map(([a, b]) => ({
                firstUser: tournamentUser(db.userById[a], t),
                firstUserScore: score(a),
                secondUser: tournamentUser(db.userById[b], t),
                secondUserScore: score(b)
            }));
        } else {
            matchups = t.entrants.filter(id => !table[id].isEliminated).map(id => ({
                firstUser: tournamentUser(db.userById[id], t),
                firstUserScore: score(id),
                secondUser: null,
                secondUserScore: 0
            })).sort((a, b) => b.firstUserScore - a.firstUserScore);
        }
        let winner = null;
        if (isFinished && started) {
            if (t.type === 1) {
                matchups.forEach((m) => {
                    const firstWon = m.firstUserScore >= m.secondUserScore;
                    table[m.firstUser.userId][firstWon ? 'w' : 'l'] += 1;
                    table[m.secondUser.userId][firstWon ? 'l' : 'w'] += 1;
                });
                const top = matchups.flatMap(m => [[m.firstUser, m.firstUserScore], [m.secondUser, m.secondUserScore]])
                    .sort((a, b) => b[1] - a[1])[0];
                winner = top ? top[0] : null;
            } else {
                matchups.forEach((m, rank) => {
                    table[m.firstUser.userId].points += matchups.length - 1 - rank;
                });
                winner = matchups[0] ? matchups[0].firstUser : null;
                if (eliminated < t.droppedContests && matchups.length > 1) {
                    table[matchups[matchups.length - 1].firstUser.userId].isEliminated = true;
                    eliminated += 1;
                }
            }
        }
        return {
            id: i + 1,
            contestNumber: i + 1,
            tournamentId: t.id,
            contestStart: contestStart(c),
            contestEnd: contestEnd(c),
            winner,
            isFinished,
            matchups
        };
    });
    const standings = t.entrants
        .map(id => tournamentUser(db.userById[id], t, table[id]))
        .sort((a, b) => (Number(a.isEliminated) - Number(b.isEliminated))
            || (t.type === 1 ? (b.w - b.l) - (a.w - a.l) : b.points - a.points))
        .map((u, i) => ({...u, position: i + 1}));
    const todays = db.lineups.find(l => l.userID === viewer && l.date === db.TODAY);
    const activeContest = t.contests.some(c => c.start <= db.TODAY && c.end >= db.TODAY);
    const creator = db.userById[t.creatorId];
    return {
        id: t.id,
        status: t.status,
        title: t.title,
        description: t.description,
        type: t.type,
        startDate: contestStart(t.contests[0]),
        endDate: contestEnd(t.contests[t.contests.length - 1]),
        typeName: typeName(t.type),
        imageURL: t.imageURL,
        creator: userDto(creator),
        isCreator: t.creatorId === viewer,
        contests,
        standings,
        currentLineup: activeContest && todays ? lineupRecord(todays) : null,
        acceptedInvite: t.entrants.includes(viewer),
        winner: t.status === 2 ? userDto(db.userById[standings[0].userId]) : null
    };
}

function tournamentDto(t) {
    const d = tournamentDetails(t);
    return {
        id: t.id,
        status: t.status,
        type: t.type,
        typeName: typeName(t.type),
        startDate: d.startDate,
        endDate: d.endDate,
        title: t.title,
        description: t.description,
        imageURL: t.imageURL,
        entrants: t.entrants.length,
        contests: d.contests,
        droppedContests: t.droppedContests,
        winner: d.winner
    };
}

// ---------- achievements ----------

function userAchievements(u) {
    const mine = db.calculatedLineups().filter(l => l.userID === u.id);
    const progressFor = {
        1: u.streak,
        2: db.PAST_DAYS.some((d) => {
            const day = db.calculatedLineups().filter(l => l.date === d).sort((a, b) => b.fp - a.fp)[0];
            return day && day.userID === u.id;
        }) ? 1 : 0,
        3: db.friendsOf(u.id).length,
        4: mine.some(l => l.fp >= 250) ? 1 : 0,
        5: mine.some(l => l.players.reduce((sum, p) => sum + p.price, 0) === db.BUDGET) ? 1 : 0,
        6: mine.length,
        7: 0,
        8: 1,
        9: db.tournaments.filter(t => t.entrants.includes(u.id)).length,
        10: db.tournaments.some(t => t.status === 2 && tournamentDetails(t).standings[0].userId === u.id) ? 1 : 0,
        11: 1,
        12: 0
    };
    return db.achievements.map((a) => {
        const progress = progressFor[a.id] || 0;
        let level = 0;
        let levelUpGoal = a.goalBase;
        if (a.type === 1) {
            while (progress >= levelUpGoal) {
                level += 1;
                levelUpGoal *= 2;
            }
        } else {
            level = progress >= a.goalBase ? 1 : 0;
        }
        return {
            userId: u.id,
            userName: u.userName,
            progress,
            level,
            levelUpGoal,
            isAchieved: level > 0,
            achievement: a
        };
    });
}

// ---------- routes ----------

const routes = [
    ['GET', /^\/api\/user\/token$/, () => window.__DEMO_TOKEN__],
    ['GET', /^\/api\/user$/, () => db.users.map(u => ({
        userName: u.userName, id: u.id, color: u.favoriteTeam.color, avatarURL: u.avatarURL, roles: u.roles
    })).sort((a, b) => a.userName.localeCompare(b.userName))],
    ['GET', /^\/api\/user\/name\/([^/]+)$/, ([name]) => {
        const u = db.userByName(decodeURIComponent(name));
        return u ? profile(u) : [404, `User with name ${name} has not been found!`];
    }],
    ['GET', /^\/api\/user\/friends\/([^/]+)$/, ([id]) => db.friendsOf(id).map(friendCard)],
    ['GET', /^\/api\/user\/team\/([^/]+)$/, ([id]) => [{team: teamEntity(db.userById[id].favoriteTeam)}]],
    ['GET', /^\/api\/user\/([^/]+)$/, ([id]) => (db.userById[id]
        ? profile(db.userById[id]) : [404, `User with id ${id} has not been found!`])],

    ['GET', /^\/api\/friendrequest\/requests\/([^/]+)$/, ([id]) => db.pendingRequests
        .filter(([s, r]) => s === id || r === id)
        .map(([s, r]) => {
            const other = db.userById[s === id ? r : s];
            return {userName: other.userName, id: other.id, avatarURL: other.avatarURL, status: s === id ? 1 : 0};
        })],
    ['POST', /^\/api\/friendrequest\/status$/, (m, q, body) => friendStatus(body || {})],

    ['GET', /^\/api\/injuries$/, () => db.injuries.map(i => ({
        injuryID: i.injuryID,
        date: i.date,
        player: {
            nbaID: i.player.nbaID, fullName: i.player.fullName, firstName: i.player.firstName,
            lastName: i.player.lastName, abbrName: i.player.abbrName, position: i.player.position,
            team: {
                nbaID: i.player.team.nbaID, city: i.player.team.city, name: i.player.team.name,
                abbreviation: i.player.team.abbreviation, color: i.player.team.color
            }
        },
        status: i.status,
        injury: i.injury,
        title: i.title,
        description: i.description,
        link: i.link
    })).sort((a, b) => b.date.localeCompare(a.date))],

    ['GET', /^\/api\/player$/, playerPool],
    ['GET', /^\/api\/player\/(\d+)$/, ([id]) => {
        const s = playerStats(id, {count: 0});
        return s ? [{...s, injuryStatus: db.playerByNbaId[id].injuryStatus}] : [404, 'Player not found'];
    }],
    ['GET', /^\/api\/team$/, () => db.teams
        .map(t => ({teamID: t.teamID, nbaID: t.nbaID, city: t.city, name: t.name, color: t.color}))
        .sort((a, b) => a.name.localeCompare(b.name))],
    ['GET', /^\/api\/stats\/(\d+)$/, ([id], q) => playerStats(id, q) || [404, `Player with id ${id} has not been found!`]],

    ['GET', /^\/api\/leaderboard\/player$/, (m, q) => playerLeaderboard(q)],
    ['GET', /^\/api\/leaderboard\/user$/, (m, q) => userLeaderboard(q)],
    ['GET', /^\/api\/leaderboard\/user\/([^/]+)$/, ([id], q) => userLeaderboard(q, [id, ...db.friendsOf(id).map(u => u.id)])],
    ['GET', /^\/api\/leaderboard\/season\/lineups$/, (m, q) => seasonLineups(q)],
    ['GET', /^\/api\/leaderboard\/season\/players$/, (m, q) => seasonPlayers(q)],
    ['GET', /^\/api\/leaderboard\/selected\/players$/, (m, q) => mostSelected(q)],

    ['GET', /^\/api\/news$/, (m, q) => ({preview: page(db.previews, q, 6), recap: page(db.recaps, q, 6)})],
    ['GET', /^\/api\/news\/preview$/, (m, q) => page(db.previews, q, 6)],
    ['GET', /^\/api\/news\/recap$/, (m, q) => page(db.recaps, q, 6)],

    ['GET', /^\/api\/lineup\/nextGame$/, () => {
        const next = db.NEXT_GAME.format('YYYY-MM-DDTHH:mm:ss');
        return {nextGame: next, serverTime: moment().format('YYYY-MM-DDTHH:mm:ss'), playerPoolDate: next};
    }],
    ['GET', /^\/api\/lineup\/current$/, () => {
        const l = db.lineups.find(x => x.userID === db.DEMO_USER_ID && x.date === db.TODAY);
        return l ? lineupRecord(l) : [204, ''];
    }],
    ['GET', /^\/api\/lineup\/recent\/([^/]+)$/, ([id], q) => page(db.calculatedLineups()
        .filter(l => l.userID === id)
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(l => lineupRecord(l)), q, 5)],
    ['GET', /^\/api\/lineup\/bestLineups\/?$/, (m, q) => page(bestLineups(parseDate(q.date) || db.YESTERDAY), q, 10)],
    ['GET', /^\/api\/lineup\/([^/]+)$/, ([id]) => {
        const l = db.lineups.find(x => x.userID === id && x.date === db.TODAY);
        if (!l) {
            return [204, ''];
        }
        const [pg, sg, sf, pf, c] = l.players.map(p => p.playerID);
        return {
            id: l.id, date: DATE(l.date), userID: l.userID, pgID: pg, sgID: sg, sfID: sf, pfID: pf, cid: c,
            fp: 0, isCalculated: false
        };
    }],

    ['GET', /^\/api\/notification\/([^/]+)$/, ([id], q) => {
        const list = db.notifications.filter(n => n.receiverID === id)
            .sort((a, b) => b.dateCreated.localeCompare(a.dateCreated));
        return parseInt(q.count || 0, 10) > 0 ? page(list, q) : list;
    }],

    ['GET', /^\/api\/blog$/, () => db.blogPosts.map(p => ({
        id: p.id, title: p.title, body: p.body, author: userDto(db.userById[p.authorId]),
        createdAt: p.createdAt, modifiedAt: p.createdAt, status: 1
    }))],
    ['GET', /^\/api\/blog\/pending$/, () => []],

    ['GET', /^\/api\/achievements$/, () => db.achievements],
    ['GET', /^\/api\/achievements\/user\/([^/]+)$/, ([id]) => userAchievements(db.userById[id] || db.demoUser)],

    ['GET', /^\/api\/tournaments\/types$/, () => [{id: 0, name: 'One For All'}, {id: 1, name: 'Matchups'}]],
    ['GET', /^\/api\/tournaments\/start-dates$/, () => [1, 2, 3, 4, 5, 6]
        .map(w => `${moment(db.TODAY).add(w, 'weeks').startOf('isoWeek').add(1, 'day').format('YYYY-MM-DD')}T00:30:00`)],
    ['GET', /^\/api\/tournaments\/invitations$/, () => db.tournaments
        .filter(t => (t.invited || []).includes(db.DEMO_USER_ID)).map(tournamentDto)],
    ['GET', /^\/api\/tournaments\/user\/([^/]+)$/, ([id]) => ({
        created: db.tournaments.filter(t => t.creatorId === id).map(tournamentDto),
        joined: db.tournaments.filter(t => t.creatorId !== id && t.entrants.includes(id)).map(tournamentDto)
    })],
    ['GET', /^\/api\/tournaments\/([^/]+)\/details$/, ([id]) => {
        const t = db.tournamentById[id];
        return t ? tournamentDetails(t) : [404, `Tournament with id '${id}' does not exist.`];
    }],
    ['GET', /^\/api\/tournaments\/([^/]+)$/, ([id]) => {
        const t = db.tournamentById[id];
        return t ? tournamentDto(t) : [404, `Tournament with id '${id}' does not exist.`];
    }]
];

// Returns [status, data] for a read, or null if no route matches.
export function handle(method, url, body) {
    const [path, query = ''] = url.split('?');
    const q = Object.fromEntries(new URLSearchParams(query));
    for (let i = 0; i < routes.length; i += 1) {
        const [m, re, fn] = routes[i];
        const match = m === method && path.match(re);
        if (match) {
            const out = fn(match.slice(1), q, body);
            if (Array.isArray(out) && out.length === 2 && typeof out[0] === 'number' && out[0] !== 200
                && (typeof out[1] === 'string')) {
                return out;
            }
            return [200, out];
        }
    }
    return null;
}
