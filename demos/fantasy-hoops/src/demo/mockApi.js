// Runs before the app's own modules: signs in a demo user and answers every /api call in the browser.
// Nothing leaves the page: unknown requests fail with "demo: no network".
import axios from 'axios';
import {handle} from './api';
import {demoUser, DEMO_USER_ID} from './data';
import {installDemoBar, showToast} from './ui';

// ---------- a signed-in demo user ----------
// The app only decodes the token's payload (jwt-decode), so an unsigned token is enough.

const b64url = obj => btoa(JSON.stringify(obj)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const token = [
    b64url({alg: 'none', typ: 'JWT'}),
    b64url({
        id: DEMO_USER_ID,
        username: demoUser.userName,
        email: demoUser.email,
        description: demoUser.description,
        team: demoUser.favoriteTeam.name,
        isAdmin: 'False',
        avatarURL: demoUser.avatarURL,
        isSocialAccount: 'False',
        exp: Math.floor(Date.now() / 1000) + 30 * 24 * 3600,
        iss: 'demo'
    }),
    'demo'
].join('.');
window.__DEMO_TOKEN__ = token;
try {
    localStorage.setItem('accessToken', token);
} catch (e) {
    // Storage can be unavailable (some private modes); the app then shows the signed-out views.
}

// ---------- writes: explain instead of saving ----------

const WRITES = [
    [/\/lineup\/submit$/, 'resolve', 'Lineup was updated successfully. (Demo: nothing is stored.)'],
    [/\/notification\/read/, 'resolve', ''],
    [/\/friendrequest\/send$/, 'toast', 'In the real app this sends a friend request and a push notification.'],
    [/\/friendrequest\/accept$/, 'toast', 'In the real app this accepts the friend request.'],
    [/\/friendrequest\/(cancel|remove)$/, 'toast', 'In the real app this cancels the request or removes the friend.'],
    [/\/user\/editProfile$/i, 'toast', 'In the real app this saves your profile and favourite team.'],
    [/\/user\/(uploadAvatar|clearAvatar)$/, 'toast', 'In the real app this uploads or clears your avatar.'],
    [/\/tournaments\/invitations\/accept$/, 'toast', 'In the real app this joins the tournament.'],
    [/\/tournaments\/invitations\/decline$/, 'toast', 'In the real app this declines the invitation.'],
    [/\/tournaments\/(start|simulate)-tournament/, 'toast', 'In the real app this starts the tournament.'],
    [/\/tournaments(\/[^/]+)?$/, 'toast', 'In the real app this creates, updates or deletes the tournament and invites your friends.'],
    [/\/blog/, 'toast', 'In the real app this submits the post for review.'],
    [/\/push\//, 'toast', 'Push notifications are off in the demo.']
];

const never = () => new Promise(() => {});

function respond(config, status, data) {
    const response = {data, status, statusText: String(status), headers: {}, config, request: {}};
    if (status >= 400) {
        const error = new Error(`Request failed with status code ${status}`);
        error.response = response;
        error.config = config;
        return Promise.reject(error);
    }
    return new Promise(resolve => setTimeout(() => resolve(response), 120 + Math.random() * 180));
}

function requestPath(config) {
    const url = `${config.baseURL || ''}${config.url || ''}`;
    return url.replace(/^\.\//, '/').replace(/^https?:\/\/[^/]+/, '');
}

function parseBody(data) {
    if (typeof data !== 'string') {
        return data;
    }
    try {
        return JSON.parse(data);
    } catch (e) {
        return data;
    }
}

function demoRequest(method, path, body, config) {
    if (!path.startsWith('/api/')) {
        return Promise.reject(new Error(`demo: no network (${path})`));
    }
    const read = handle(method, path, body);
    if (read) {
        return respond(config, read[0], read[1]);
    }
    if (method === 'GET') {
        return respond(config, 404, 'Not available in the demo.');
    }
    const write = WRITES.find(([re]) => re.test(path.split('?')[0]));
    if (write && write[1] === 'resolve') {
        return respond(config, 200, write[2] || 'OK');
    }
    showToast(write ? write[2] : 'Changes aren\'t saved in the demo.');
    // Leave the request pending: the page stays as it is instead of reloading or redirecting.
    return never();
}

axios.defaults.adapter = config => demoRequest(
    (config.method || 'get').toUpperCase(), requestPath(config), parseBody(config.data), config
);

const realFetch = window.fetch;
window.fetch = (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    const path = url.replace(/^\.\//, '/').replace(new RegExp(`^${window.location.origin}`), '');
    if (/\/api\/user\/logout$/.test(path)) {
        return never();
    }
    if (path.includes('/api/')) {
        const method = (init.method || 'GET').toUpperCase();
        return demoRequest(method, path.slice(path.indexOf('/api/')), parseBody(init.body), {})
            .then(r => new Response(JSON.stringify(r.data), {status: r.status}));
    }
    // Same-origin static files (the demo's own images) are fine; anything else is blocked.
    if (path.startsWith('/') && !path.startsWith('//')) {
        return realFetch(input, init);
    }
    return Promise.reject(new Error(`demo: no network (${url})`));
};

installDemoBar();
