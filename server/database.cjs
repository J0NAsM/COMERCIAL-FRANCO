'use strict';
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const { scryptSync, randomBytes, timingSafeEqual } = require('node:crypto');
const { check, text, id } = require('./validation.cjs');
function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  check(
    typeof password === 'string' && password.length >= 14 && password.length <= 200,
    'Contraseña de 14 a 200 caracteres.'
  );
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}
function verifyPassword(password, hash) {
  if (typeof password !== 'string' || password.length > 200) return false;
  const [salt, expected] = hash.split(':');
  const actual = scryptSync(password, salt, 64);
  return timingSafeEqual(actual, Buffer.from(expected, 'hex'));
}
function publicUser(row) {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    role: row.role,
    disabled: !!row.disabled
  };
}
function createUser(db, p) {
  const username = text(p.username, 'Usuario', 80);
  check(/^[a-zA-Z0-9_.-]{3,80}$/.test(username), 'Nombre de usuario inválido.');
  const name = text(p.name, 'Nombre');
  check(['admin', 'manager', 'cashier', 'auditor'].includes(p.role), 'Rol inválido.');
  check(
    !db.prepare('SELECT id FROM users WHERE username=? COLLATE NOCASE').get(username),
    'Usuario ya registrado.'
  );
  const row = {
    id: id('user'),
    username,
    name,
    role: p.role,
    passwordHash: passwordHash(p.password)
  };
  db.prepare('INSERT INTO users (id,username,name,role,password_hash) VALUES (?,?,?,?,?)').run(
    row.id,
    username,
    name,
    p.role,
    row.passwordHash
  );
  return publicUser(row);
}
function openDatabase(dbPath, alternative, bootstrap) {
  check(['A', 'B'].includes(alternative), 'Alternativa debe ser A o B.');
  if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS configuration (key TEXT PRIMARY KEY,value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY,username TEXT NOT NULL UNIQUE COLLATE NOCASE,name TEXT NOT NULL,role TEXT NOT NULL,password_hash TEXT NOT NULL,disabled INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS user_treasury (user_id TEXT PRIMARY KEY REFERENCES users(id),accounts TEXT NOT NULL,limits TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS snapshot (id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL,business TEXT NOT NULL,treasury TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS requests (actor_id TEXT NOT NULL REFERENCES users(id),key TEXT NOT NULL,hash TEXT NOT NULL,response TEXT NOT NULL,PRIMARY KEY(actor_id,key));
    CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT,at TEXT NOT NULL,actor_id TEXT NOT NULL,command TEXT NOT NULL,revision INTEGER NOT NULL,details TEXT NOT NULL);
  `);
  if (
    !db
      .prepare('PRAGMA table_info(users)')
      .all()
      .some((c) => c.name === 'disabled')
  )
    db.exec('ALTER TABLE users ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0');
  const mode = db.prepare('SELECT value FROM configuration WHERE key=?').get('alternative');
  try {
    check(
      !mode || mode.value === alternative,
      'La base pertenece a otra alternativa; no cambie el modo sobre datos existentes.'
    );
    if (!mode)
      db.prepare('INSERT INTO configuration(key,value) VALUES (?,?)').run(
        'alternative',
        alternative
      );
    if (!db.prepare('SELECT id FROM users LIMIT 1').get()) {
      check(
        bootstrap && bootstrap.username && bootstrap.password,
        'Primera instalación requiere usuario y contraseña de administrador.'
      );
      createUser(db, { ...bootstrap, name: bootstrap.name || 'Administrador', role: 'admin' });
    }
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
module.exports = { openDatabase, createUser, publicUser, passwordHash, verifyPassword };
