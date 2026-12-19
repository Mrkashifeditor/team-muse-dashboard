// Team Muse Dashboard — self-hostable, data saves to data/db.json
// No dependencies. Node >= 18.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

const DEFAULT_MUSE_LINK = 'https://muse.ai';
function cleanMuseLink(v) {
  const s = String(v ?? '').trim().slice(0, 500);
  if (!s.startsWith('https://')) return DEFAULT_MUSE_LINK;
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' || !u.hostname) return DEFAULT_MUSE_LINK;
    return s;
  } catch { return DEFAULT_MUSE_LINK; }
}
function emptyDb() {
  return { owner: null, sessions: [], members: [], tasks: [], chats: [], threads: [], main: { name: 'Main Muse', connected: false, status: 'idle', process: '', museLink: DEFAULT_MUSE_LINK }, mainChats: [], dispatches: [], nextNumber: 1 };
}
function loadDb() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const db = Object.assign(emptyDb(), JSON.parse(raw));
    // migration: stable member numbers in creation order
    let max = 0;
    for (const m of db.members) {
      if (!m.number) m.number = ++max; else max = Math.max(max, m.number);
      m.museLink = cleanMuseLink(m.museLink); // migration: per-member Muse link
    }
    if (!db.nextNumber || db.nextNumber <= max) db.nextNumber = max + 1;
    if (!db.main || typeof db.main !== 'object') db.main = emptyDb().main;
    db.main.museLink = cleanMuseLink(db.main.museLink); // migration: Main Muse link
    return db;
  } catch { return emptyDb(); }
}
let db = loadDb();
function saveDb() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const tmp = DB_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_PATH); // atomic write
}
const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const token = () => crypto.randomBytes(24).toString('hex');

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return { salt, hash };
}
function verifyPassword(pw, stored) {
  const hash = crypto.scryptSync(pw, stored.salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(stored.hash));
}

function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
function sessionUser(req) {
  const t = parseCookies(req).session;
  if (!t || !db.owner) return null;
  const th = crypto.createHash('sha256').update(t).digest('hex');
  const s = db.sessions.find(s => s.tokenHash === th && s.expires > Date.now());
  return s ? db.owner.username : null;
}
function makeSession(res) {
  const t = token();
  db.sessions = db.sessions.filter(s => s.expires > Date.now());
  db.sessions.push({ tokenHash: crypto.createHash('sha256').update(t).digest('hex'), expires: Date.now() + 1000 * 60 * 60 * 24 * 180 });
  saveDb();
  res.setHeader('Set-Cookie', `session=${t}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 180}`);
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}
const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max);
function publicMember(m) { return { ...m }; } // token shown to owner in edit view

async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api', ...]
  const method = req.method;

  // --- auth (public) ---
  if (url.pathname === '/api/me' && method === 'GET') {
    return sendJson(res, 200, { setupNeeded: !db.owner, user: sessionUser(req) });
  }
  if (url.pathname === '/api/setup' && method === 'POST') {
    if (db.owner) return sendJson(res, 400, { error: 'Owner already set up. Login karein.' });
    const b = await readBody(req);
    const username = clean(b.username, 60), password = String(b.password || '');
    if (!username || password.length < 6) return sendJson(res, 400, { error: 'Username aur kam se kam 6 character ka password chahiye.' });
    db.owner = { username, ...hashPassword(password), createdAt: now() };
    saveDb(); makeSession(res);
    return sendJson(res, 200, { ok: true, user: username });
  }
  if (url.pathname === '/api/login' && method === 'POST') {
    const b = await readBody(req);
    if (!db.owner) return sendJson(res, 400, { error: 'Pehle setup karein.' });
    if (clean(b.username, 60) !== db.owner.username || !verifyPassword(String(b.password || ''), db.owner)) {
      return sendJson(res, 401, { error: 'Username ya password ghalat hai.' });
    }
    makeSession(res);
    return sendJson(res, 200, { ok: true, user: db.owner.username });
  }
  if (url.pathname === '/api/logout' && method === 'POST') {
    const t = parseCookies(req).session;
    if (t) {
      const th = crypto.createHash('sha256').update(t).digest('hex');
      db.sessions = db.sessions.filter(s => s.tokenHash !== th); saveDb();
    }
    res.setHeader('Set-Cookie', 'session=; HttpOnly; Path=/; Max-Age=0');
    return sendJson(res, 200, { ok: true });
  }

  // --- member status report via token (no owner session needed) ---
  // POST /api/members/:id/status  header: x-member-token: <token>
  if (parts[1] === 'members' && parts[3] === 'status' && method === 'POST') {
    const m = db.members.find(x => x.id === parts[2]);
    if (!m) return sendJson(res, 404, { error: 'member not found' });
    if (req.headers['x-member-token'] !== m.token) return sendJson(res, 401, { error: 'bad token' });
    const b = await readBody(req);
    if (b.process !== undefined) m.process = clean(b.process, 1000);
    if (b.status !== undefined) m.status = clean(b.status, 60);
    if (b.connected !== undefined) m.connected = !!b.connected;
    m.updatedAt = now();
    if (b.task) db.tasks.push({ id: id(), memberId: m.id, text: clean(b.task, 1000), status: clean(b.taskStatus || 'running', 60), createdAt: now(), updatedAt: now() });
    saveDb();
    return sendJson(res, 200, { ok: true, member: publicMember(m) });
  }

  // --- everything below needs owner login ---
  if (!sessionUser(req)) return sendJson(res, 401, { error: 'Login zaroori hai.' });

  if (url.pathname === '/api/state' && method === 'GET') {
    return sendJson(res, 200, { members: db.members, tasks: db.tasks, chats: db.chats, threads: db.threads, main: db.main, mainChats: db.mainChats, dispatches: db.dispatches });
  }

  // members CRUD
  if (url.pathname === '/api/members' && method === 'POST') {
    const b = await readBody(req);
    if (!clean(b.personName) || !clean(b.accountName)) return sendJson(res, 400, { error: 'Banday ka naam aur Muse account naam dono chahiye.' });
    const m = {
      id: id(), number: db.nextNumber++, personName: clean(b.personName, 100), accountName: clean(b.accountName, 100),
      role: clean(b.role, 200), connected: !!b.connected, museLink: cleanMuseLink(b.museLink),
      status: clean(b.status || 'idle', 60), process: clean(b.process, 1000),
      token: token(), createdAt: now(), updatedAt: now()
    };
    db.members.push(m); saveDb();
    return sendJson(res, 200, { ok: true, member: m });
  }
  if (parts[1] === 'members' && parts[2] && method === 'PUT') {
    const m = db.members.find(x => x.id === parts[2]);
    if (!m) return sendJson(res, 404, { error: 'member not found' });
    const b = await readBody(req);
    for (const k of ['personName', 'accountName', 'role', 'status', 'process']) if (b[k] !== undefined) m[k] = clean(b[k], k === 'process' ? 1000 : 200);
    if (b.museLink !== undefined) m.museLink = cleanMuseLink(b.museLink);
    if (b.connected !== undefined) m.connected = !!b.connected;
    if (b.regenToken) m.token = token();
    m.updatedAt = now(); saveDb();
    return sendJson(res, 200, { ok: true, member: m });
  }
  if (parts[1] === 'members' && parts[2] && method === 'DELETE') {
    db.members = db.members.filter(x => x.id !== parts[2]);
    db.tasks = db.tasks.filter(x => x.memberId !== parts[2]);
    db.chats = db.chats.filter(x => x.memberId !== parts[2]);
    saveDb();
    return sendJson(res, 200, { ok: true });
  }

  // tasks / process entries
  if (url.pathname === '/api/tasks' && method === 'POST') {
    const b = await readBody(req);
    const m = db.members.find(x => x.id === b.memberId);
    if (!m || !clean(b.text)) return sendJson(res, 400, { error: 'member aur task text chahiye.' });
    const t = { id: id(), memberId: m.id, text: clean(b.text, 1000), status: clean(b.status || 'assigned', 60), createdAt: now(), updatedAt: now() };
    db.tasks.push(t);
    m.process = t.text; m.status = t.status; m.updatedAt = now();
    saveDb();
    return sendJson(res, 200, { ok: true, task: t });
  }
  if (parts[1] === 'tasks' && parts[2] && method === 'PUT') {
    const t = db.tasks.find(x => x.id === parts[2]);
    if (!t) return sendJson(res, 404, { error: 'task not found' });
    const b = await readBody(req);
    if (b.text !== undefined) t.text = clean(b.text, 1000);
    if (b.status !== undefined) t.status = clean(b.status, 60);
    t.updatedAt = now(); saveDb();
    return sendJson(res, 200, { ok: true, task: t });
  }
  if (parts[1] === 'tasks' && parts[2] && method === 'DELETE') {
    db.tasks = db.tasks.filter(x => x.id !== parts[2]); saveDb();
    return sendJson(res, 200, { ok: true });
  }

  // owner <-> account chat
  if (url.pathname === '/api/chats' && method === 'POST') {
    const b = await readBody(req);
    const m = db.members.find(x => x.id === b.memberId);
    if (!m || !clean(b.text, 4000)) return sendJson(res, 400, { error: 'member aur message chahiye.' });
    const msg = { id: id(), memberId: m.id, from: clean(b.from || 'owner', 40), text: clean(b.text, 4000), createdAt: now() };
    db.chats.push(msg); saveDb();
    return sendJson(res, 200, { ok: true, message: msg });
  }

  // --- Main Muse ---
  if (url.pathname === '/api/main' && method === 'PUT') {
    const b = await readBody(req);
    if (b.name !== undefined && clean(b.name, 100)) db.main.name = clean(b.name, 100);
    if (b.status !== undefined) db.main.status = clean(b.status, 60);
    if (b.process !== undefined) db.main.process = clean(b.process, 1000);
    if (b.museLink !== undefined) db.main.museLink = cleanMuseLink(b.museLink);
    if (b.connected !== undefined) db.main.connected = !!b.connected;
    saveDb();
    return sendJson(res, 200, { ok: true, main: db.main });
  }
  if (url.pathname === '/api/main/chats' && method === 'POST') {
    const b = await readBody(req);
    if (!clean(b.text, 4000)) return sendJson(res, 400, { error: 'message chahiye.' });
    const msg = { id: id(), from: clean(b.from || 'owner', 40), text: clean(b.text, 4000), createdAt: now() };
    db.mainChats.push(msg); saveDb();
    return sendJson(res, 200, { ok: true, message: msg });
  }
  // owner -> Main Muse -> numbered members dispatch
  if (url.pathname === '/api/main/command' && method === 'POST') {
    const b = await readBody(req);
    const instruction = clean(b.instruction, 2000);
    const type = ['train', 'videos', 'general'].includes(b.type) ? b.type : 'general';
    if (!instruction) return sendJson(res, 400, { error: 'Instruction likhein — Main Muse ko kya kehna hai?' });
    let targets;
    if (b.target === 'all') targets = db.members.slice();
    else if (b.number !== undefined && b.number !== null && b.number !== '') targets = db.members.filter(m => m.number === Number(b.number));
    else targets = db.members.filter(m => m.id === b.target);
    if (!targets.length) return sendJson(res, 400, { error: 'Target member nahi mila. Pehle team member add karein.' });
    const typeLabel = { train: 'Train karo', videos: 'Videos banao', general: 'General kaam' }[type];
    const targetLabel = targets.map(m => '#' + m.number + ' ' + m.accountName).join(', ');
    const mainMsg = { id: id(), from: 'owner', text: '[' + typeLabel + ' → ' + targetLabel + '] ' + instruction, createdAt: now() };
    db.mainChats.push(mainMsg);
    const taskIds = [];
    for (const m of targets) {
      const t = { id: id(), memberId: m.id, text: 'Main Muse (' + typeLabel + '): ' + instruction, status: 'assigned', source: 'main-dispatch', type, createdAt: now(), updatedAt: now() };
      db.tasks.push(t); taskIds.push(t.id);
      m.process = t.text; m.status = 'assigned'; m.updatedAt = now();
      db.chats.push({ id: id(), memberId: m.id, from: 'main', text: 'Main Muse: ' + instruction, createdAt: now() });
    }
    db.main.process = typeLabel + ' → ' + targetLabel + ': ' + instruction;
    db.main.status = 'dispatching';
    const dispatch = { id: id(), instruction, type, targets: targets.map(m => ({ memberId: m.id, number: m.number, accountName: m.accountName, personName: m.personName })), taskIds, status: 'sent', createdAt: now(), updatedAt: now() };
    db.dispatches.push(dispatch);
    saveDb();
    return sendJson(res, 200, { ok: true, dispatch });
  }
  if (parts[1] === 'dispatches' && parts[2] && method === 'PUT') {
    const d = db.dispatches.find(x => x.id === parts[2]);
    if (!d) return sendJson(res, 404, { error: 'dispatch not found' });
    const b = await readBody(req);
    if (['sent', 'acknowledged', 'done'].includes(b.status)) {
      d.status = b.status; d.updatedAt = now();
      const taskStatus = { sent: 'assigned', acknowledged: 'running', done: 'done' }[b.status];
      for (const tid of d.taskIds || []) { const t = db.tasks.find(x => x.id === tid); if (t) { t.status = taskStatus; t.updatedAt = now(); } }
    }
    saveDb();
    return sendJson(res, 200, { ok: true, dispatch: d });
  }

  // muse-to-muse threads
  if (url.pathname === '/api/threads' && method === 'POST') {
    const b = await readBody(req);
    const a = db.members.find(x => x.id === b.aId), c = db.members.find(x => x.id === b.bId);
    if (!a || !c || a.id === c.id) return sendJson(res, 400, { error: 'Do alag Muse account select karein.' });
    const th = {
      id: id(), aId: a.id, bId: c.id, topic: clean(b.topic, 1000) || 'General discussion',
      status: 'running', createdAt: now(),
      messages: [{ id: id(), from: 'owner', label: 'Owner (topic)', text: clean(b.topic, 1000) || 'General discussion', createdAt: now() }]
    };
    db.threads.push(th); saveDb();
    return sendJson(res, 200, { ok: true, thread: th });
  }
  if (parts[1] === 'threads' && parts[2] && parts[3] === 'messages' && method === 'POST') {
    const th = db.threads.find(x => x.id === parts[2]);
    if (!th) return sendJson(res, 404, { error: 'thread not found' });
    const b = await readBody(req);
    if (!clean(b.text, 4000)) return sendJson(res, 400, { error: 'message chahiye.' });
    const msg = { id: id(), from: clean(b.from || 'owner', 60), label: clean(b.label || b.from || 'Owner', 120), text: clean(b.text, 4000), createdAt: now() };
    th.messages.push(msg); saveDb();
    return sendJson(res, 200, { ok: true, message: msg, thread: th });
  }
  if (parts[1] === 'threads' && parts[2] && method === 'PUT') {
    const th = db.threads.find(x => x.id === parts[2]);
    if (!th) return sendJson(res, 404, { error: 'thread not found' });
    const b = await readBody(req);
    if (['running', 'paused', 'stopped'].includes(b.status)) th.status = b.status;
    if (b.topic !== undefined) th.topic = clean(b.topic, 1000);
    saveDb();
    return sendJson(res, 200, { ok: true, thread: th });
  }
  if (parts[1] === 'threads' && parts[2] && method === 'DELETE') {
    db.threads = db.threads.filter(x => x.id !== parts[2]); saveDb();
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: 'not found' });
}

const UI = require('./ui.js');
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname === '/' || url.pathname === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(UI);
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  } catch (e) {
    sendJson(res, 500, { error: String(e.message || e) });
  }
});
server.listen(PORT, () => console.log(`Team Muse Dashboard running on http://localhost:${PORT}`));
