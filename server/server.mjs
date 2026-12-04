import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3001);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const DIST_DIR = process.env.DIST_DIR || path.join(__dirname, '..', 'dist-server');
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'app.db');
const SESSION_DAYS = 30;
const SECURE_COOKIE = process.env.COOKIE_SECURE === '1';

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'user')),
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
`);

const countUsers = () => Number(db.prepare('SELECT COUNT(*) AS n FROM users').get().n);

function publicUser(row) {
  if (!row) return null;
  return { id: Number(row.id), username: row.username, role: row.role, createdAt: row.created_at };
}

function hashPassword(password, saltB64) {
  const salt = saltB64 ? Buffer.from(saltB64, 'base64') : crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return { hash: hash.toString('base64'), salt: salt.toString('base64') };
}

function verifyPassword(password, hashB64, saltB64) {
  const expected = Buffer.from(hashB64, 'base64');
  const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function parseCookies(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        return index < 0 ? [part, ''] : [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      }),
  );
}

function sessionTokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(
    sessionTokenHash(token),
    userId,
    expires,
    new Date().toISOString(),
  );
  return { token, expires };
}

function sessionUser(req) {
  const token = parseCookies(req.headers.cookie).sid;
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.username, u.role, u.created_at, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .get(sessionTokenHash(token));
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sessionTokenHash(token));
    return null;
  }
  return publicUser(row);
}

function cookie(name, value, maxAgeSeconds) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (SECURE_COOKIE) parts.push('Secure');
  return parts.join('; ');
}

function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1024 * 1024) {
        reject(new Error('Слишком большой запрос'));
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
        reject(new Error('Некорректный JSON'));
      }
    });
    req.on('error', reject);
  });
}

function requireAdmin(req) {
  const user = sessionUser(req);
  if (!user) {
    const error = new Error('Требуется вход');
    error.status = 401;
    throw error;
  }
  if (user.role !== 'admin') {
    const error = new Error('Недостаточно прав');
    error.status = 403;
    throw error;
  }
  return user;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ico': 'image/x-icon',
};

function serveStatic(req, res, pathname) {
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const candidate = path.resolve(DIST_DIR, relative);
  if (!candidate.startsWith(path.resolve(DIST_DIR))) return false;
  let file = candidate;
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(DIST_DIR, 'index.html');
  }
  if (!fs.existsSync(file)) return false;
  const data = fs.readFileSync(file);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': file.endsWith('index.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  res.end(data);
  return true;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  try {
    if (pathname === '/api/health') {
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/auth/me' && req.method === 'GET') {
      return sendJson(res, 200, { user: sessionUser(req), needsSetup: countUsers() === 0 });
    }

    if (pathname === '/api/auth/setup' && req.method === 'POST') {
      if (countUsers() > 0) return sendJson(res, 400, { error: 'Администратор уже создан' });
      const body = await readBody(req);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      if (username.length < 2) return sendJson(res, 400, { error: 'Имя: минимум 2 символа' });
      if (password.length < 6) return sendJson(res, 400, { error: 'Пароль: минимум 6 символов' });
      const { hash, salt } = hashPassword(password);
      const result = db
        .prepare('INSERT INTO users (username, password_hash, salt, role, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(username, hash, salt, 'admin', new Date().toISOString());
      const userId = Number(result.lastInsertRowid);
      const { token, expires } = createSession(userId);
      const user = publicUser(db.prepare('SELECT id, username, role, created_at FROM users WHERE id = ?').get(userId));
      return sendJson(res, 201, { user }, { 'Set-Cookie': cookie('sid', token, Math.floor((expires - Date.now()) / 1000)) });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await readBody(req);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      const row = db
        .prepare('SELECT id, username, password_hash, salt, role, created_at FROM users WHERE username = ? COLLATE NOCASE')
        .get(username);
      if (!row || !verifyPassword(password, row.password_hash, row.salt)) {
        return sendJson(res, 401, { error: 'Неверное имя пользователя или пароль' });
      }
      const { token, expires } = createSession(Number(row.id));
      return sendJson(
        res,
        200,
        { user: publicUser(row) },
        { 'Set-Cookie': cookie('sid', token, Math.floor((expires - Date.now()) / 1000)) },
      );
    }

    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      const token = parseCookies(req.headers.cookie).sid;
      if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sessionTokenHash(token));
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': cookie('sid', '', 0) });
    }

    if (pathname === '/api/admin/users' && req.method === 'GET') {
      requireAdmin(req);
      const users = db
        .prepare('SELECT id, username, role, created_at FROM users ORDER BY id')
        .all()
        .map(publicUser);
      return sendJson(res, 200, { users });
    }

    if (pathname === '/api/admin/users' && req.method === 'POST') {
      requireAdmin(req);
      const body = await readBody(req);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      const role = body.role === 'admin' ? 'admin' : 'user';
      if (username.length < 2) return sendJson(res, 400, { error: 'Имя: минимум 2 символа' });
      if (password.length < 6) return sendJson(res, 400, { error: 'Пароль: минимум 6 символов' });
      const { hash, salt } = hashPassword(password);
      try {
        db.prepare('INSERT INTO users (username, password_hash, salt, role, created_at) VALUES (?, ?, ?, ?, ?)').run(
          username,
          hash,
          salt,
          role,
          new Date().toISOString(),
        );
      } catch (error) {
        if (String(error).toLowerCase().includes('unique')) {
          return sendJson(res, 409, { error: 'Пользователь с таким именем уже существует' });
        }
        throw error;
      }
      return sendJson(res, 201, { ok: true });
    }

    const deleteMatch = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
    if (deleteMatch && req.method === 'DELETE') {
      const admin = requireAdmin(req);
      const id = Number(deleteMatch[1]);
      if (id === admin.id) return sendJson(res, 400, { error: 'Нельзя удалить текущего пользователя' });
      const target = db.prepare('SELECT id, role FROM users WHERE id = ?').get(id);
      if (!target) return sendJson(res, 404, { error: 'Пользователь не найден' });
      if (target.role === 'admin') {
        const admins = Number(db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").get().n);
        if (admins <= 1) return sendJson(res, 400, { error: 'Нельзя удалить последнего администратора' });
      }
      db.prepare('DELETE FROM users WHERE id = ?').run(id);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'Не найдено' });

    if (!serveStatic(req, res, pathname)) {
      sendJson(res, 404, { error: 'Статика не собрана: выполните npm run build:server' });
    }
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    sendJson(res, status, { error: error.message || 'Ошибка сервера' });
  }
});

server.listen(PORT, () => {
  console.log(`DevAcademy server: http://127.0.0.1:${PORT}`);
  console.log(`SQLite: ${DB_PATH}`);
  console.log(`Static: ${DIST_DIR}`);
});
