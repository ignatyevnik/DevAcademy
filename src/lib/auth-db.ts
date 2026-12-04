import initSqlJs, { type Database } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

export type Role = 'admin' | 'user';

export interface AuthUser {
  id: number;
  username: string;
  email?: string;
  emailVerified?: boolean;
  role: Role;
  createdAt: string;
}

const DB_NAME = 'devacademy-auth';
const STORE = 'sqlite';
const KEY = 'main';
const ITERATIONS = 120_000;

let dbPromise: Promise<Database> | null = null;
let SQLPromise: Promise<Awaited<ReturnType<typeof initSqlJs>>> | null = null;

function idbOpen(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Не удалось открыть IndexedDB'));
  });
}

async function idbGet(): Promise<Uint8Array | null> {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(KEY);
    req.onsuccess = () => resolve(req.result ? new Uint8Array(req.result) : null);
    req.onerror = () => reject(req.error ?? new Error('Не удалось прочитать базу'));
    tx.oncomplete = () => db.close();
  });
}

async function idbPut(bytes: Uint8Array): Promise<void> {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(bytes, KEY);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error ?? new Error('Не удалось сохранить базу'));
  });
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function hashPassword(
  password: string,
  saltB64?: string,
): Promise<{ hash: string; salt: string }> {
  const salt = saltB64
    ? new Uint8Array(fromBase64(saltB64))
    : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  );
  return { hash: toBase64(new Uint8Array(bits)), salt: toBase64(salt) };
}

export async function verifyPassword(
  password: string,
  hash: string,
  salt: string,
): Promise<boolean> {
  const result = await hashPassword(password, salt);
  if (result.hash.length !== hash.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) diff |= result.hash.charCodeAt(i) ^ hash.charCodeAt(i);
  return diff === 0;
}

function schema(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'user')),
      created_at TEXT NOT NULL
    );
  `);
}

async function openDb(): Promise<Database> {
  if (dbPromise) return dbPromise;
  dbPromise = (async () => {
    SQLPromise ??= initSqlJs({ locateFile: () => wasmUrl });
    const SQL = await SQLPromise;
    const bytes = await idbGet();
    const db = bytes ? new SQL.Database(bytes) : new SQL.Database();
    schema(db);
    if (!bytes) await idbPut(db.export());
    return db;
  })();
  return dbPromise;
}

async function persist(db: Database): Promise<void> {
  await idbPut(db.export());
}

function mapUser(row: unknown[]): AuthUser {
  return {
    id: Number(row[0]),
    username: String(row[1]),
    role: row[2] === 'admin' ? 'admin' : 'user',
    createdAt: String(row[3]),
  };
}

export async function listUsers(): Promise<AuthUser[]> {
  const db = await openDb();
  const result = db.exec('SELECT id, username, role, created_at FROM users ORDER BY id');
  if (!result[0]) return [];
  return result[0].values.map(mapUser);
}

export async function countUsers(): Promise<number> {
  const db = await openDb();
  const result = db.exec('SELECT COUNT(*) FROM users');
  return Number(result[0]?.values[0]?.[0] ?? 0);
}

export async function createUser(
  username: string,
  password: string,
  role: Role,
): Promise<AuthUser> {
  const name = username.trim();
  if (name.length < 2) throw new Error('Имя пользователя: минимум 2 символа');
  if (password.length < 6) throw new Error('Пароль: минимум 6 символов');
  const db = await openDb();
  const { hash, salt } = await hashPassword(password);
  const createdAt = new Date().toISOString();
  try {
    db.run('INSERT INTO users (username, password_hash, salt, role, created_at) VALUES (?, ?, ?, ?, ?)', [
      name,
      hash,
      salt,
      role,
      createdAt,
    ]);
  } catch (error) {
    if (String(error).toLowerCase().includes('unique')) {
      throw new Error('Пользователь с таким именем уже существует');
    }
    throw error;
  }
  await persist(db);
  const all = await listUsers();
  const created = all.find((u) => u.username.toLowerCase() === name.toLowerCase());
  if (!created) throw new Error('Не удалось создать пользователя');
  return created;
}

export async function loginUser(
  username: string,
  password: string,
): Promise<AuthUser | null> {
  const db = await openDb();
  const result = db.exec(
    'SELECT id, username, password_hash, salt, role, created_at FROM users WHERE username = ? COLLATE NOCASE',
    [username.trim()],
  );
  const row = result[0]?.values[0];
  if (!row) return null;
  const ok = await verifyPassword(password, String(row[2]), String(row[3]));
  if (!ok) return null;
  return mapUser([row[0], row[1], row[4], row[5]]);
}

export async function deleteUser(id: number): Promise<void> {
  const users = await listUsers();
  const target = users.find((u) => u.id === id);
  if (!target) return;
  if (target.role === 'admin' && users.filter((u) => u.role === 'admin').length <= 1) {
    throw new Error('Нельзя удалить последнего администратора');
  }
  const db = await openDb();
  db.run('DELETE FROM users WHERE id = ?', [id]);
  await persist(db);
}
