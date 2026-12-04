import http from 'node:http';
import tls from 'node:tls';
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
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const MAIL_FROM = process.env.MAIL_FROM || 'DevAcademy <onboarding@resend.dev>';
const EMAIL_DEV_MODE = process.env.EMAIL_DEV_MODE === '1';
const EMAIL_TRANSPORT = (process.env.EMAIL_TRANSPORT || 'http').toLowerCase();
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.resend.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_USER = process.env.SMTP_USER || 'resend';
const SMTP_PASS = process.env.SMTP_PASS || RESEND_API_KEY;
const CODE_TTL_MS = 10 * 60 * 1000;

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT UNIQUE COLLATE NOCASE,
    email_verified INTEGER NOT NULL DEFAULT 0,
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
  CREATE TABLE IF NOT EXISTS email_codes (
    email TEXT PRIMARY KEY COLLATE NOCASE,
    code_hash TEXT NOT NULL,
    username TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0
  );
`);

// Мягкая миграция баз, созданных до появления email.
const userColumns = new Set(db.prepare('PRAGMA table_info(users)').all().map((row) => row.name));
if (!userColumns.has('email')) db.exec('ALTER TABLE users ADD COLUMN email TEXT');
if (!userColumns.has('email_verified')) {
  db.exec('ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0');
}
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users(email) WHERE email IS NOT NULL');

const countUsers = () => Number(db.prepare('SELECT COUNT(*) AS n FROM users').get().n);

function publicUser(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    username: row.username,
    email: row.email,
    emailVerified: !!row.email_verified,
    role: row.role,
    createdAt: row.created_at,
  };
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

function emailCodeHash(email, code) {
  return crypto.createHash('sha256').update(`${email.toLowerCase()}:${code}`).digest('hex');
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

async function sendEmailCode(email, code) {
  if (EMAIL_DEV_MODE || !RESEND_API_KEY) {
    console.log(`[email] ${email}: код подтверждения ${code}`);
    return;
  }

  if (EMAIL_TRANSPORT === 'smtp') {
    try {
      await sendViaSmtp(email, code);
      return;
    } catch (error) {
      console.error(`[email] SMTP не сработал: ${error.message}`);
      throw error;
    }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: [email],
      subject: 'DevAcademy: код подтверждения',
      text: `Ваш код подтверждения: ${code}\n\nКод действует 10 минут. Если вы не регистрировались, просто проигнорируйте письмо.`,
    }),
  });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Не удалось отправить письмо: HTTP ${response.status}${text ? ` ${text}` : ''}`);
  }
}

function smtpAddress(value) {
  const match = value.match(/<([^>]+)>/);
  return (match ? match[1] : value).trim();
}

/** Минимальный SMTP-клиент для Resend (SMTPS 465, AUTH LOGIN). */
async function sendViaSmtp(email, code) {
  if (!SMTP_PASS) throw new Error('SMTP_PASS/Resend API key не задан');

  const socket = tls.connect({
    host: SMTP_HOST,
    port: SMTP_PORT,
    servername: SMTP_HOST,
    rejectUnauthorized: true,
  });

  let buffer = '';
  let lines = [];
  const waiters = [];
  const flush = () => {
    let index;
    while ((index = buffer.indexOf('\r\n')) >= 0) {
      const line = buffer.slice(0, index);
      buffer = buffer.slice(index + 2);
      lines.push(line);
      if (/^\d{3} /.test(line)) {
        const response = lines;
        lines = [];
        const waiter = waiters.shift();
        if (waiter) waiter(response);
      }
    }
  };
  const read = () =>
    new Promise((resolve) => {
      waiters.push(resolve);
      flush();
    });

  socket.on('data', (chunk) => {
    buffer += chunk.toString('utf8');
    flush();
  });
  socket.on('error', (error) => {
    while (waiters.length) waiters.shift()([`500 ${error.message}`]);
  });

  await new Promise((resolve, reject) => {
    socket.once('secureConnect', resolve);
    socket.once('error', reject);
  });

  const command = async (line) => {
    socket.write(`${line}\r\n`);
    const response = await read();
    const codeNumber = Number(response[response.length - 1].slice(0, 3));
    if (codeNumber >= 400) throw new Error(`SMTP ${codeNumber}: ${response.join(' / ')}`);
    return response;
  };

  try {
    await read(); // приветствие 220
    await command('EHLO devacademy.local');
    socket.write('AUTH LOGIN\r\n');
    let auth = await read();
    if (Number(auth[auth.length - 1].slice(0, 3)) !== 334) throw new Error('SMTP не принял AUTH LOGIN');
    socket.write(`${Buffer.from(SMTP_USER).toString('base64')}\r\n`);
    auth = await read();
    if (Number(auth[auth.length - 1].slice(0, 3)) !== 334) throw new Error('SMTP не принял логин');
    socket.write(`${Buffer.from(SMTP_PASS).toString('base64')}\r\n`);
    auth = await read();
    if (Number(auth[auth.length - 1].slice(0, 3)) !== 235) throw new Error('SMTP отклонил ключ Resend');

    const from = smtpAddress(MAIL_FROM);
    await command(`MAIL FROM:<${from}>`);
    await command(`RCPT TO:<${email}>`);
    await command('DATA');
    const body = [
      `From: ${MAIL_FROM}`,
      `To: <${email}>`,
      'Subject: DevAcademy: код подтверждения',
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      `Ваш код подтверждения: ${code}`,
      '',
      'Код действует 10 минут. Если вы не регистрировались, просто проигнорируйте письмо.',
    ].join('\r\n');
    socket.write(`${body.replace(/\r\n\./g, '\r\n..')}\r\n.\r\n`);
    await read();
    await command('QUIT');
  } finally {
    socket.end();
  }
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
      `SELECT u.id, u.username, u.email, u.email_verified, u.role, u.created_at, s.expires_at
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
      const email = String(body.email || '').trim();
      const password = String(body.password || '');
      if (username.length < 2) return sendJson(res, 400, { error: 'Имя: минимум 2 символа' });
      if (!validEmail(email)) return sendJson(res, 400, { error: 'Укажите корректный email' });
      if (password.length < 6) return sendJson(res, 400, { error: 'Пароль: минимум 6 символов' });
      const { hash, salt } = hashPassword(password);
      const result = db
        .prepare(
          'INSERT INTO users (username, email, email_verified, password_hash, salt, role, created_at) VALUES (?, ?, 1, ?, ?, ?, ?)',
        )
        .run(username, email, hash, salt, 'admin', new Date().toISOString());
      const userId = Number(result.lastInsertRowid);
      const { token, expires } = createSession(userId);
      const user = publicUser(
        db.prepare('SELECT id, username, email, email_verified, role, created_at FROM users WHERE id = ?').get(userId),
      );
      return sendJson(res, 201, { user }, { 'Set-Cookie': cookie('sid', token, Math.floor((expires - Date.now()) / 1000)) });
    }

    if (pathname === '/api/auth/register/request' && req.method === 'POST') {
      const body = await readBody(req);
      const username = String(body.username || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (username.length < 2) return sendJson(res, 400, { error: 'Имя: минимум 2 символа' });
      if (!validEmail(email)) return sendJson(res, 400, { error: 'Укажите корректный email' });
      if (password.length < 6) return sendJson(res, 400, { error: 'Пароль: минимум 6 символов' });
      const existingEmail = db.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE').get(email);
      if (existingEmail) return sendJson(res, 409, { error: 'Пользователь с таким email уже существует' });
      const existingName = db.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE').get(username);
      if (existingName) return sendJson(res, 409, { error: 'Имя уже занято' });
      const recent = db.prepare('SELECT created_at FROM email_codes WHERE email = ?').get(email);
      if (recent && Date.now() - Number(recent.created_at) < 60_000) {
        return sendJson(res, 429, { error: 'Код уже отправлен. Подождите минуту.' });
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const { hash, salt } = hashPassword(password);
      db.prepare(
        `INSERT INTO email_codes (email, code_hash, username, password_hash, salt, expires_at, created_at, attempts)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)
         ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash, username=excluded.username,
           password_hash=excluded.password_hash, salt=excluded.salt, expires_at=excluded.expires_at,
           created_at=excluded.created_at, attempts=0`,
      ).run(email, emailCodeHash(email, code), username, hash, salt, Date.now() + CODE_TTL_MS, Date.now());
      try {
        await sendEmailCode(email, code);
      } catch (error) {
        console.error(error);
        return sendJson(res, 502, { error: 'Не удалось отправить письмо. Проверьте настройки почты.' });
      }
      return sendJson(res, 200, { ok: true, dev: EMAIL_DEV_MODE || !RESEND_API_KEY });
    }

    if (pathname === '/api/auth/register/verify' && req.method === 'POST') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const code = String(body.code || '').trim();
      const row = db.prepare('SELECT * FROM email_codes WHERE email = ?').get(email);
      if (!row) return sendJson(res, 400, { error: 'Код не найден. Запросите новый.' });
      if (Number(row.expires_at) < Date.now()) {
        db.prepare('DELETE FROM email_codes WHERE email = ?').run(email);
        return sendJson(res, 400, { error: 'Код истёк. Запросите новый.' });
      }
      if (Number(row.attempts) >= 5) {
        return sendJson(res, 429, { error: 'Слишком много попыток. Запросите новый код.' });
      }
      if (row.code_hash !== emailCodeHash(email, code)) {
        db.prepare('UPDATE email_codes SET attempts = attempts + 1 WHERE email = ?').run(email);
        return sendJson(res, 400, { error: 'Неверный код' });
      }
      const result = db
        .prepare(
          'INSERT INTO users (username, email, email_verified, password_hash, salt, role, created_at) VALUES (?, ?, 1, ?, ?, ?, ?)',
        )
        .run(row.username, email, row.password_hash, row.salt, 'user', new Date().toISOString());
      db.prepare('DELETE FROM email_codes WHERE email = ?').run(email);
      const userId = Number(result.lastInsertRowid);
      const { token, expires } = createSession(userId);
      const user = publicUser(
        db.prepare('SELECT id, username, email, email_verified, role, created_at FROM users WHERE id = ?').get(userId),
      );
      return sendJson(res, 201, { user }, { 'Set-Cookie': cookie('sid', token, Math.floor((expires - Date.now()) / 1000)) });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await readBody(req);
      const login = String(body.login || body.username || body.email || '').trim();
      const password = String(body.password || '');
      const row = db
        .prepare(
          `SELECT id, username, email, email_verified, password_hash, salt, role, created_at
           FROM users WHERE email = ? COLLATE NOCASE OR username = ? COLLATE NOCASE`,
        )
        .get(login, login);
      if (!row || !verifyPassword(password, row.password_hash, row.salt)) {
        return sendJson(res, 401, { error: 'Неверный email или пароль' });
      }
      if (!row.email_verified) {
        return sendJson(res, 403, { error: 'Email не подтверждён. Завершите регистрацию.' });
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
        .prepare('SELECT id, username, email, email_verified, role, created_at FROM users ORDER BY id')
        .all()
        .map(publicUser);
      return sendJson(res, 200, { users });
    }

    if (pathname === '/api/admin/users' && req.method === 'POST') {
      requireAdmin(req);
      const body = await readBody(req);
      const username = String(body.username || '').trim();
      const email = String(body.email || '').trim();
      const password = String(body.password || '');
      const role = body.role === 'admin' ? 'admin' : 'user';
      if (username.length < 2) return sendJson(res, 400, { error: 'Имя: минимум 2 символа' });
      if (!validEmail(email)) return sendJson(res, 400, { error: 'Укажите корректный email' });
      if (password.length < 6) return sendJson(res, 400, { error: 'Пароль: минимум 6 символов' });
      const { hash, salt } = hashPassword(password);
      try {
        db.prepare(
          'INSERT INTO users (username, email, email_verified, password_hash, salt, role, created_at) VALUES (?, ?, 1, ?, ?, ?, ?)',
        ).run(username, email, hash, salt, role, new Date().toISOString());
      } catch (error) {
        if (String(error).toLowerCase().includes('unique')) {
          return sendJson(res, 409, { error: 'Пользователь с таким именем или email уже существует' });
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
