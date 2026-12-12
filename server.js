'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = parseInt(process.env.PORT || '8080', 10);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'scheduler.db');
const SESSION_COOKIE = 'qpk_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const DISABLE_AUTH = process.argv.includes('--no-auth') ||
  ['1', 'true', 'yes'].includes(String(process.env.DISABLE_AUTH || '').toLowerCase());

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS teachers (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS schedules (
    id TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL,
    title TEXT NOT NULL,
    default_min_cap INTEGER NOT NULL DEFAULT 3,
    default_max_cap INTEGER NOT NULL DEFAULT 5,
    finalized INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS slots (
    id TEXT PRIMARY KEY,
    schedule_id TEXT NOT NULL,
    sort_index INTEGER NOT NULL,
    weekday INTEGER NOT NULL,
    time TEXT NOT NULL,
    title TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    min_cap INTEGER NOT NULL DEFAULT 3,
    max_cap INTEGER NOT NULL DEFAULT 5,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS members (
    id TEXT PRIMARY KEY,
    schedule_id TEXT NOT NULL,
    nickname TEXT NOT NULL,
    pin TEXT NOT NULL,
    must_slots_json TEXT NOT NULL DEFAULT '[]',
    avail_slots_json TEXT NOT NULL DEFAULT '[]',
    target_mode TEXT NOT NULL DEFAULT 'all',
    note TEXT NOT NULL DEFAULT '',
    hidden INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
    UNIQUE (schedule_id, nickname, pin)
  );

  CREATE TABLE IF NOT EXISTS assignments (
    id TEXT PRIMARY KEY,
    schedule_id TEXT NOT NULL,
    slot_id TEXT NOT NULL,
    member_id TEXT NOT NULL,
    locked INTEGER NOT NULL DEFAULT 0,
    source TEXT NOT NULL DEFAULT 'auto',
    FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE,
    FOREIGN KEY (slot_id) REFERENCES slots(id) ON DELETE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
    UNIQUE (schedule_id, slot_id, member_id)
  );
`);

// Safe migration for existing databases
try {
  db.exec('ALTER TABLE members ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;');
} catch (_) {}
try {
  db.exec("ALTER TABLE schedules ADD COLUMN mode TEXT NOT NULL DEFAULT 'fixed';");
} catch (_) {}
try {
  db.exec("ALTER TABLE schedules ADD COLUMN themes_json TEXT NOT NULL DEFAULT '[]';");
} catch (_) {}
try {
  db.exec("ALTER TABLE members ADD COLUMN topic_prefs_json TEXT NOT NULL DEFAULT '[]';");
} catch (_) {}
try {
  db.exec("ALTER TABLE members ADD COLUMN custom_times_json TEXT NOT NULL DEFAULT '[]';");
} catch (_) {}

// ---------- Crypto & Helpers ----------
function randomId(bytes = 6) {
  return crypto.randomBytes(bytes).toString('base64url');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash).split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const map = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    map[k] = decodeURIComponent(v);
  }
  return map;
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function readJsonBody(req, limitBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function ensureSingleUserTeacher() {
  const defaultId = 't_local_default';
  let row = db.prepare('SELECT id, username, display_name FROM teachers WHERE id = ?').get(defaultId);
  if (!row) {
    const now = Date.now();
    db.prepare('INSERT INTO teachers (id, username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(defaultId, 'local', '单人工作台', hashPassword(randomId(16)), now);
    row = { id: defaultId, username: 'local', display_name: '单人工作台' };
  }
  return { id: row.id, username: row.username, displayName: row.display_name, singleUser: true };
}

function getAuthenticatedTeacher(req) {
  if (DISABLE_AUTH) {
    return ensureSingleUserTeacher();
  }
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const now = Date.now();
  const row = db.prepare(`
    SELECT t.id, t.username, t.display_name, s.expires_at
    FROM sessions s
    JOIN teachers t ON t.id = s.teacher_id
    WHERE s.token = ?
  `).get(token);
  if (!row || row.expires_at < now) {
    if (row) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return { id: row.id, username: row.username, displayName: row.display_name, token };
}

function makeSessionCookie(token, maxAgeSec) {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}`;
}

function loadFullSchedule(scheduleId) {
  const sched = db.prepare('SELECT * FROM schedules WHERE id = ?').get(scheduleId);
  if (!sched) return null;

  const slotRows = db.prepare('SELECT * FROM slots WHERE schedule_id = ? ORDER BY weekday ASC, time ASC, sort_index ASC').all(scheduleId);
  const memberRows = db.prepare('SELECT * FROM members WHERE schedule_id = ? ORDER BY updated_at ASC').all(scheduleId);
  const assignRows = db.prepare('SELECT * FROM assignments WHERE schedule_id = ?').all(scheduleId);

  return {
    id: sched.id,
    teacherId: sched.teacher_id,
    title: sched.title,
    mode: sched.mode || 'fixed',
    themes: JSON.parse(sched.themes_json || '[]'),
    defaultMinCap: sched.default_min_cap,
    defaultMaxCap: sched.default_max_cap,
    finalized: Boolean(sched.finalized),
    createdAt: sched.created_at,
    updatedAt: sched.updated_at,
    slots: slotRows.map(r => ({
      id: r.id,
      index: r.sort_index,
      weekday: r.weekday,
      time: r.time,
      title: r.title,
      note: r.note,
      minCap: r.min_cap,
      maxCap: r.max_cap
    })),
    members: memberRows.map(r => ({
      id: r.id,
      nickname: r.nickname,
      pin: r.pin,
      mustSlots: JSON.parse(r.must_slots_json || '[]'),
      availSlots: JSON.parse(r.avail_slots_json || '[]'),
      topicPrefs: JSON.parse(r.topic_prefs_json || '[]'),
      customTimes: JSON.parse(r.custom_times_json || '[]'),
      targetMode: r.target_mode,
      note: r.note,
      hidden: Boolean(r.hidden)
    })),
    assignments: assignRows.map(r => ({
      slotId: r.slot_id,
      memberId: r.member_id,
      locked: Boolean(r.locked),
      source: r.source
    }))
  };
}

// ---------- Static File Serving ----------
const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/styles.css': { file: 'styles.css', type: 'text/css; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'application/javascript; charset=utf-8' }
};

// ---------- HTTP Router ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const method = req.method.toUpperCase();

  try {
    // 1. Static assets
    if (method === 'GET' && STATIC_FILES[pathname]) {
      const entry = STATIC_FILES[pathname];
      const content = fs.readFileSync(path.join(__dirname, entry.file));
      res.writeHead(200, { 'Content-Type': entry.type, 'Cache-Control': 'no-cache' });
      res.end(content);
      return;
    }

    // 2. Auth endpoints
    if (pathname === '/api/auth/me' && method === 'GET') {
      const teacher = getAuthenticatedTeacher(req);
      if (!teacher) return sendJson(res, 200, { teacher: null });
      return sendJson(res, 200, {
        teacher: {
          id: teacher.id,
          username: teacher.username,
          displayName: teacher.displayName,
          singleUser: Boolean(teacher.singleUser)
        }
      });
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim();
      const displayName = String(body.displayName || username).trim();
      const password = String(body.password || '');

      if (username.length < 2 || username.length > 32) {
        return sendJson(res, 400, { error: '账号长度需在 2~32 个字符之间' });
      }
      if (password.length < 6) {
        return sendJson(res, 400, { error: '密码至少需要 6 位' });
      }

      const exists = db.prepare('SELECT id FROM teachers WHERE username = ?').get(username);
      if (exists) {
        return sendJson(res, 409, { error: '该账号已存在，请直接登录或更换账号名' });
      }

      const teacherId = `t_${randomId(8)}`;
      const now = Date.now();
      db.prepare('INSERT INTO teachers (id, username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(teacherId, username, displayName || username, hashPassword(password), now);

      const token = randomId(24);
      db.prepare('INSERT INTO sessions (token, teacher_id, expires_at) VALUES (?, ?, ?)')
        .run(token, teacherId, now + SESSION_TTL_MS);

      return sendJson(
        res,
        201,
        { teacher: { id: teacherId, username, displayName: displayName || username } },
        { 'Set-Cookie': makeSessionCookie(token, Math.floor(SESSION_TTL_MS / 1000)) }
      );
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');

      const row = db.prepare('SELECT * FROM teachers WHERE username = ?').get(username);
      if (!row || !verifyPassword(password, row.password_hash)) {
        return sendJson(res, 401, { error: '账号或密码错误' });
      }

      const token = randomId(24);
      const now = Date.now();
      db.prepare('INSERT INTO sessions (token, teacher_id, expires_at) VALUES (?, ?, ?)')
        .run(token, row.id, now + SESSION_TTL_MS);

      return sendJson(
        res,
        200,
        { teacher: { id: row.id, username: row.username, displayName: row.display_name } },
        { 'Set-Cookie': makeSessionCookie(token, Math.floor(SESSION_TTL_MS / 1000)) }
      );
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      const cookies = parseCookies(req);
      if (cookies[SESSION_COOKIE]) {
        db.prepare('DELETE FROM sessions WHERE token = ?').run(cookies[SESSION_COOKIE]);
      }
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': makeSessionCookie('', 0) });
    }

    // 3. Public Member H5 Endpoints (No teacher secret, no exposure of other members!)
    const pubMatch = pathname.match(/^\/api\/public\/schedules\/([A-Za-z0-9_-]+)(\/(lookup|submit))?$/);
    if (pubMatch) {
      const scheduleId = pubMatch[1];
      const action = pubMatch[3];
      const sched = db.prepare(`
        SELECT s.*, t.display_name AS teacher_name
        FROM schedules s
        JOIN teachers t ON t.id = s.teacher_id
        WHERE s.id = ?
      `).get(scheduleId);

      if (!sched) {
        return sendJson(res, 404, { error: '未找到该排课活动，请确认链接是否正确' });
      }

      if (!action && method === 'GET') {
        const slotRows = db.prepare('SELECT * FROM slots WHERE schedule_id = ? ORDER BY weekday ASC, time ASC, sort_index ASC').all(scheduleId);
        return sendJson(res, 200, {
          id: sched.id,
          title: sched.title,
          mode: sched.mode || 'fixed',
          themes: JSON.parse(sched.themes_json || '[]'),
          teacherName: sched.teacher_name,
          finalized: Boolean(sched.finalized),
          slots: slotRows.map(r => ({
            id: r.id,
            index: r.sort_index,
            weekday: r.weekday,
            time: r.time,
            title: r.title,
            note: r.note
          }))
        });
      }

      if (action === 'lookup' && method === 'POST') {
        const body = await readJsonBody(req);
        const nickname = String(body.nickname || '').trim();
        const pin = String(body.pin || '').trim();
        if (!nickname || !/^\d{4}$/.test(pin)) {
          return sendJson(res, 200, { found: false });
        }
        const row = db.prepare('SELECT must_slots_json, avail_slots_json, topic_prefs_json, custom_times_json, target_mode, note FROM members WHERE schedule_id = ? AND nickname = ? AND pin = ?')
          .get(scheduleId, nickname, pin);
        if (!row) return sendJson(res, 200, { found: false });
        return sendJson(res, 200, {
          found: true,
          mustSlots: JSON.parse(row.must_slots_json || '[]'),
          availSlots: JSON.parse(row.avail_slots_json || '[]'),
          topicPrefs: JSON.parse(row.topic_prefs_json || '[]'),
          customTimes: JSON.parse(row.custom_times_json || '[]'),
          targetMode: row.target_mode,
          note: row.note || ''
        });
      }

      if (action === 'submit' && method === 'POST') {
        if (sched.finalized) {
          return sendJson(res, 403, { error: '本次排课已定稿，如需调整请微信联系老师' });
        }
        const body = await readJsonBody(req);
        const nickname = String(body.nickname || '').trim();
        const pin = String(body.pin || '').trim();
        if (!nickname || nickname.length > 32) {
          return sendJson(res, 400, { error: '请输入有效昵称' });
        }
        if (!/^\d{4}$/.test(pin)) {
          return sendJson(res, 400, { error: '请输入 4 位手机尾号数字' });
        }

        const schedMode = sched.mode || 'fixed';
        let mustSlots = [];
        let availSlots = [];
        let topicPrefs = [];
        let customTimes = [];
        let note = String(body.note || '').trim().slice(0, 120);

        if (schedMode === 'topic') {
          const validThemeIds = new Set(JSON.parse(sched.themes_json || '[]').map(t => t.id));
          topicPrefs = [...new Set((body.topicPrefs || []).filter(id => validThemeIds.has(id)))];
          const seenTimes = new Map();
          for (const ct of (Array.isArray(body.customTimes) ? body.customTimes : [])) {
            const wd = parseInt(ct && ct.weekday, 10);
            const tm = String((ct && ct.time) || '').trim();
            if (wd >= 1 && wd <= 7 && /^\d{2}:\d{2}$/.test(tm)) {
              const tIds = Array.isArray(ct.themeIds)
                ? [...new Set(ct.themeIds.filter(id => validThemeIds.has(id)))]
                : [];
              const k = `${wd}_${tm}`;
              if (!seenTimes.has(k)) {
                const entry = { weekday: wd, time: tm, themeIds: tIds };
                seenTimes.set(k, entry);
                customTimes.push(entry);
              } else if (tIds.length > 0) {
                const existingEntry = seenTimes.get(k);
                existingEntry.themeIds = [...new Set([...existingEntry.themeIds, ...tIds])];
              }
            }
          }
          if (customTimes.length === 0) {
            return sendJson(res, 400, { error: '请至少添加一个你方便上课的时间段' });
          }
        } else {
          const validSlotIds = new Set(
            db.prepare('SELECT id FROM slots WHERE schedule_id = ?').all(scheduleId).map(r => r.id)
          );
          mustSlots = [...new Set((body.mustSlots || []).filter(id => validSlotIds.has(id)))];
          availSlots = [...new Set((body.availSlots || []).filter(id => validSlotIds.has(id) && !mustSlots.includes(id)))];

          if (mustSlots.length + availSlots.length === 0) {
            return sendJson(res, 400, { error: '请至少选择一个可上课时间段' });
          }
        }

        const targetMode = String(body.targetMode || (customTimes.length > 1 ? 'exact:1' : 'all'));
        const now = Date.now();
        const existing = db.prepare('SELECT id FROM members WHERE schedule_id = ? AND nickname = ? AND pin = ?')
          .get(scheduleId, nickname, pin);

        if (existing) {
          db.prepare(`
            UPDATE members
            SET must_slots_json = ?, avail_slots_json = ?, topic_prefs_json = ?, custom_times_json = ?, target_mode = ?, note = CASE WHEN ? != '' THEN ? ELSE note END, hidden = 0, updated_at = ?
            WHERE id = ?
          `).run(JSON.stringify(mustSlots), JSON.stringify(availSlots), JSON.stringify(topicPrefs), JSON.stringify(customTimes), targetMode, note, note, now, existing.id);
          db.prepare('UPDATE schedules SET updated_at = ? WHERE id = ?').run(now, scheduleId);
          return sendJson(res, 200, { ok: true, updated: true });
        } else {
          const memberId = `m_${randomId(8)}`;
          db.prepare(`
            INSERT INTO members (id, schedule_id, nickname, pin, must_slots_json, avail_slots_json, topic_prefs_json, custom_times_json, target_mode, note, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(memberId, scheduleId, nickname, pin, JSON.stringify(mustSlots), JSON.stringify(availSlots), JSON.stringify(topicPrefs), JSON.stringify(customTimes), targetMode, note || '微信H5填报', now);
          db.prepare('UPDATE schedules SET updated_at = ? WHERE id = ?').run(now, scheduleId);
          return sendJson(res, 201, { ok: true, updated: false });
        }
      }
    }

    // 4. Teacher Protected Endpoints
    if (pathname.startsWith('/api/schedules')) {
      const teacher = getAuthenticatedTeacher(req);
      if (!teacher) {
        return sendJson(res, 401, { error: '请先登录教师账号' });
      }

      // List teacher's schedules
      if (pathname === '/api/schedules' && method === 'GET') {
        const rows = db.prepare(`
          SELECT s.*,
            (SELECT COUNT(*) FROM slots sl WHERE sl.schedule_id = s.id) AS slot_count,
            (SELECT COUNT(*) FROM members mb WHERE mb.schedule_id = s.id AND mb.hidden = 0) AS member_count
          FROM schedules s
          WHERE s.teacher_id = ?
          ORDER BY s.updated_at DESC
        `).all(teacher.id);

        return sendJson(res, 200, {
          schedules: rows.map(r => ({
            id: r.id,
            title: r.title,
            mode: r.mode || 'fixed',
            defaultMinCap: r.default_min_cap,
            defaultMaxCap: r.default_max_cap,
            finalized: Boolean(r.finalized),
            slotCount: r.slot_count,
            memberCount: r.member_count,
            createdAt: r.created_at,
            updatedAt: r.updated_at
          }))
        });
      }

      // Create new schedule (blank or cloned from a previous period's course template)
      if (pathname === '/api/schedules' && method === 'POST') {
        const body = await readJsonBody(req);
        const now = Date.now();
        const newId = randomId(6);
        const copyFromId = body.copyFromId ? String(body.copyFromId) : null;

        let title = String(body.title || '').trim();
        let mode = body.mode === 'topic' ? 'topic' : 'fixed';
        let themesJson = '[]';
        let defaultMinCap = Math.max(1, parseInt(body.defaultMinCap || 3, 10));
        let defaultMaxCap = Math.max(defaultMinCap, parseInt(body.defaultMaxCap || 5, 10));
        let sourceSlots = [];

        if (copyFromId) {
          const src = db.prepare('SELECT * FROM schedules WHERE id = ? AND teacher_id = ?').get(copyFromId, teacher.id);
          if (!src) return sendJson(res, 404, { error: '未找到要复制的源期次' });
          if (!title) title = `${src.title}（新一期）`;
          mode = src.mode || 'fixed';
          themesJson = src.themes_json || '[]';
          defaultMinCap = src.default_min_cap;
          defaultMaxCap = src.default_max_cap;
          sourceSlots = db.prepare('SELECT * FROM slots WHERE schedule_id = ? ORDER BY sort_index ASC').all(copyFromId);
        }

        if (!title) {
          const d = new Date();
          title = `${d.getFullYear()}年${d.getMonth() + 1}月 · 团课排班`;
        }

        db.exec('BEGIN');
        try {
          db.prepare(`
            INSERT INTO schedules (id, teacher_id, title, mode, themes_json, default_min_cap, default_max_cap, finalized, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
          `).run(newId, teacher.id, title, mode, themesJson, defaultMinCap, defaultMaxCap, now, now);

          const insertSlot = db.prepare(`
            INSERT INTO slots (id, schedule_id, sort_index, weekday, time, title, note, min_cap, max_cap)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const sl of sourceSlots) {
            insertSlot.run(`sl_${randomId(6)}`, newId, sl.sort_index, sl.weekday, sl.time, sl.title, sl.note, sl.min_cap, sl.max_cap);
          }
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }

        return sendJson(res, 201, { schedule: loadFullSchedule(newId) });
      }

      // Batch delete finalized history schedules
      if (pathname === '/api/schedules/clear-finalized' && method === 'POST') {
        const result = db.prepare('DELETE FROM schedules WHERE teacher_id = ? AND finalized = 1').run(teacher.id);
        return sendJson(res, 200, { ok: true, deletedCount: result.changes });
      }

      const itemMatch = pathname.match(/^\/api\/schedules\/([A-Za-z0-9_-]+)$/);
      if (itemMatch) {
        const scheduleId = itemMatch[1];
        const sched = db.prepare('SELECT * FROM schedules WHERE id = ? AND teacher_id = ?').get(scheduleId, teacher.id);
        if (!sched) {
          return sendJson(res, 404, { error: '未找到该期排课或无权访问' });
        }

        if (method === 'GET') {
          return sendJson(res, 200, { schedule: loadFullSchedule(scheduleId) });
        }

        if (method === 'PUT') {
          const body = await readJsonBody(req);
          const now = Date.now();
          const title = String(body.title || sched.title).trim() || sched.title;
          const mode = body.mode ? (body.mode === 'topic' ? 'topic' : 'fixed') : (sched.mode || 'fixed');
          const themesJson = Array.isArray(body.themes) ? JSON.stringify(body.themes) : (sched.themes_json || '[]');
          const defaultMinCap = Math.max(1, parseInt(body.defaultMinCap ?? sched.default_min_cap, 10));
          const defaultMaxCap = Math.max(defaultMinCap, parseInt(body.defaultMaxCap ?? sched.default_max_cap, 10));
          const finalized = body.finalized ? 1 : 0;

          const incomingSlots = Array.isArray(body.slots) ? body.slots : [];
          const incomingMembers = Array.isArray(body.members) ? body.members : [];
          const incomingAssigns = Array.isArray(body.assignments) ? body.assignments : [];

          db.exec('BEGIN');
          try {
            db.prepare(`
              UPDATE schedules
              SET title = ?, mode = ?, themes_json = ?, default_min_cap = ?, default_max_cap = ?, finalized = ?, updated_at = ?
              WHERE id = ?
            `).run(title, mode, themesJson, defaultMinCap, defaultMaxCap, finalized, now, scheduleId);

            db.prepare('DELETE FROM assignments WHERE schedule_id = ?').run(scheduleId);
            db.prepare('DELETE FROM slots WHERE schedule_id = ?').run(scheduleId);
            db.prepare('DELETE FROM members WHERE schedule_id = ?').run(scheduleId);

            const slotIdMap = new Set();
            const insertSlot = db.prepare(`
              INSERT INTO slots (id, schedule_id, sort_index, weekday, time, title, note, min_cap, max_cap)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);
            incomingSlots.forEach((s, i) => {
              const sid = String(s.id || `sl_${randomId(6)}`);
              slotIdMap.add(sid);
              insertSlot.run(
                sid,
                scheduleId,
                Number(s.index || i + 1),
                Number(s.weekday || 1),
                String(s.time || '19:30'),
                String(s.title || '团课'),
                String(s.note || ''),
                Math.max(1, Number(s.minCap || defaultMinCap)),
                Math.max(1, Number(s.maxCap || defaultMaxCap))
              );
            });

            const memberIdMap = new Set();
            const seenUnique = new Set();
            const insertMember = db.prepare(`
              INSERT INTO members (id, schedule_id, nickname, pin, must_slots_json, avail_slots_json, topic_prefs_json, custom_times_json, target_mode, note, hidden, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);
            incomingMembers.forEach((m, idx) => {
              const mid = String(m.id || `m_${randomId(6)}`);
              const nick = String(m.nickname || `会员${idx + 1}`).trim();
              let pin = String(m.pin || String(1001 + idx)).trim();
              // Ensure uniqueness within schedule if teacher imported duplicate names without distinct pin
              let uniqueKey = `${nick}::${pin}`;
              while (seenUnique.has(uniqueKey)) {
                pin = String(Math.floor(1000 + Math.random() * 9000));
                uniqueKey = `${nick}::${pin}`;
              }
              seenUnique.add(uniqueKey);
              memberIdMap.add(mid);
              insertMember.run(
                mid,
                scheduleId,
                nick,
                pin,
                JSON.stringify((m.mustSlots || []).filter(id => slotIdMap.has(id))),
                JSON.stringify((m.availSlots || []).filter(id => slotIdMap.has(id))),
                JSON.stringify(Array.isArray(m.topicPrefs) ? m.topicPrefs : []),
                JSON.stringify(Array.isArray(m.customTimes) ? m.customTimes : []),
                String(m.targetMode || 'all'),
                String(m.note || ''),
                m.hidden ? 1 : 0,
                now
              );
            });

            const insertAssign = db.prepare(`
              INSERT OR IGNORE INTO assignments (id, schedule_id, slot_id, member_id, locked, source)
              VALUES (?, ?, ?, ?, ?, ?)
            `);
            for (const a of incomingAssigns) {
              if (!slotIdMap.has(a.slotId) || !memberIdMap.has(a.memberId)) continue;
              insertAssign.run(`as_${randomId(6)}`, scheduleId, a.slotId, a.memberId, a.locked ? 1 : 0, String(a.source || 'auto'));
            }

            db.exec('COMMIT');
          } catch (err) {
            db.exec('ROLLBACK');
            throw err;
          }

          return sendJson(res, 200, { schedule: loadFullSchedule(scheduleId) });
        }

        if (method === 'DELETE') {
          db.prepare('DELETE FROM schedules WHERE id = ? AND teacher_id = ?').run(scheduleId, teacher.id);
          return sendJson(res, 200, { ok: true });
        }
      }
    }

    // 5. Teacher-scoped backup export / restore
    if (pathname.startsWith('/api/backup')) {
      const teacher = getAuthenticatedTeacher(req);
      if (!teacher) {
        return sendJson(res, 401, { error: '请先登录教师账号' });
      }

      if (pathname === '/api/backup/export' && method === 'GET') {
        const rows = db.prepare('SELECT id FROM schedules WHERE teacher_id = ? ORDER BY created_at ASC').all(teacher.id);
        return sendJson(res, 200, {
          format: 'qingpaike-backup',
          version: 1,
          exportedAt: Date.now(),
          teacher: { username: teacher.username, displayName: teacher.displayName },
          schedules: rows.map(r => loadFullSchedule(r.id))
        });
      }

      if (pathname === '/api/backup/import' && method === 'POST') {
        const body = await readJsonBody(req, 8 * 1024 * 1024);
        if (body.format !== 'qingpaike-backup' || !Array.isArray(body.schedules)) {
          return sendJson(res, 400, { error: '备份文件格式不正确' });
        }
        for (const s of body.schedules) {
          if (!s || typeof s !== 'object' || !Array.isArray(s.slots) || !Array.isArray(s.members) || !Array.isArray(s.assignments)) {
            return sendJson(res, 400, { error: '备份文件内容不完整' });
          }
        }

        db.exec('BEGIN');
        try {
          db.prepare('DELETE FROM schedules WHERE teacher_id = ?').run(teacher.id);
          const insertSchedule = db.prepare(`
            INSERT INTO schedules (id, teacher_id, title, mode, themes_json, default_min_cap, default_max_cap, finalized, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          const insertSlot = db.prepare(`
            INSERT INTO slots (id, schedule_id, sort_index, weekday, time, title, note, min_cap, max_cap)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          const insertMember = db.prepare(`
            INSERT INTO members (id, schedule_id, nickname, pin, must_slots_json, avail_slots_json, topic_prefs_json, custom_times_json, target_mode, note, hidden, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          const insertAssign = db.prepare(`
            INSERT OR IGNORE INTO assignments (id, schedule_id, slot_id, member_id, locked, source)
            VALUES (?, ?, ?, ?, ?, ?)
          `);
          const now = Date.now();

          for (const s of body.schedules) {
            const newScheduleId = `s_${randomId(8)}`;
            insertSchedule.run(
              newScheduleId,
              teacher.id,
              String(s.title || '导入的排课'),
              s.mode === 'topic' ? 'topic' : 'fixed',
              JSON.stringify(Array.isArray(s.themes) ? s.themes : []),
              Math.max(1, Number(s.defaultMinCap || 3)),
              Math.max(1, Number(s.defaultMaxCap || 5)),
              s.finalized ? 1 : 0,
              Number(s.createdAt) || now,
              Number(s.updatedAt) || now
            );

            const slotMap = new Map();
            s.slots.forEach((sl, i) => {
              const oldId = String(sl.id || `sl_${i}`);
              const newSlotId = `sl_${randomId(6)}`;
              slotMap.set(oldId, newSlotId);
              insertSlot.run(
                newSlotId,
                newScheduleId,
                Number(sl.index || i + 1),
                Number(sl.weekday || 1),
                String(sl.time || '19:30'),
                String(sl.title || '团课'),
                String(sl.note || ''),
                Math.max(1, Number(sl.minCap || 3)),
                Math.max(1, Number(sl.maxCap || 5))
              );
            });

            const memberMap = new Map();
            s.members.forEach((m, i) => {
              const oldId = String(m.id || `m_${i}`);
              const newMemberId = `m_${randomId(6)}`;
              memberMap.set(oldId, newMemberId);
              insertMember.run(
                newMemberId,
                newScheduleId,
                String(m.nickname || `会员${i + 1}`),
                String(m.pin || String(1001 + i)),
                JSON.stringify((Array.isArray(m.mustSlots) ? m.mustSlots : []).map(id => slotMap.get(String(id))).filter(Boolean)),
                JSON.stringify((Array.isArray(m.availSlots) ? m.availSlots : []).map(id => slotMap.get(String(id))).filter(Boolean)),
                JSON.stringify(Array.isArray(m.topicPrefs) ? m.topicPrefs : []),
                JSON.stringify(Array.isArray(m.customTimes) ? m.customTimes : []),
                String(m.targetMode || 'all'),
                String(m.note || ''),
                m.hidden ? 1 : 0,
                Number(m.updatedAt) || now
              );
            });

            for (const a of s.assignments) {
              const resolvedSlot = slotMap.get(String(a.slotId));
              const resolvedMember = memberMap.get(String(a.memberId));
              if (!resolvedSlot || !resolvedMember) continue;
              insertAssign.run(
                `as_${randomId(6)}`,
                newScheduleId,
                resolvedSlot,
                resolvedMember,
                a.locked ? 1 : 0,
                String(a.source || 'auto')
              );
            }
          }
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }

        return sendJson(res, 200, { ok: true, restoredSchedules: body.schedules.length });
      }
    }

    sendJson(res, 404, { error: 'Not Found' });
  } catch (err) {
    console.error('[Server Error]', err);
    sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`轻排课服务已启动: http://localhost:${PORT} (数据目录: ${DATA_DIR})`);
  });
}

module.exports = { server, db };
