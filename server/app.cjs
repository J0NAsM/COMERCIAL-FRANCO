'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes, createHash } = require('node:crypto');
const business = require('./business.cjs');
const treasury = require('./treasury.cjs');
const payables = require('./payables.cjs');
const access = require('./access.cjs');
const {
  openDatabase,
  createUser,
  publicUser,
  verifyPassword,
  passwordHash
} = require('./database.cjs');
const { HttpError, check, digest, text, id } = require('./validation.cjs');
const root = path.resolve(__dirname, '..');
const hashToken = (token) => createHash('sha256').update(token).digest('hex');
const SESSION_MS = 8 * 60 * 60 * 1000;
function createApplication({
  dbPath = 'var/franco.sqlite',
  alternative = 'B',
  bootstrap,
  secureCookie = false
} = {}) {
  const db = openDatabase(dbPath, alternative, bootstrap);
  const users = () => access.listUsers(db);
  if (!db.prepare('SELECT id FROM snapshot WHERE id=1').get()) {
    db.prepare('INSERT INTO snapshot (id,revision,business,treasury) VALUES (1,0,?,?)').run(
      JSON.stringify(business.empty()),
      JSON.stringify(treasury.initial(users()))
    );
  }
  const attempts = new Map();
  const fakeHash = passwordHash(randomBytes(32).toString('hex'));
  function headers(response) {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'same-origin');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    );
    response.setHeader('Cache-Control', 'no-store');
  }
  function send(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
  }
  async function json(req) {
    check(
      (req.headers['content-type'] || '').split(';')[0] === 'application/json',
      'Se requiere application/json.',
      415
    );
    let bytes = 0;
    const chunks = [];
    for await (const chunk of req) {
      bytes += chunk.length;
      check(bytes <= 1024 * 1024, 'Solicitud excede 1 MB.', 413);
      chunks.push(chunk);
    }
    try {
      const result = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      check(
        result && typeof result === 'object' && !Array.isArray(result),
        'Objeto JSON requerido.'
      );
      return result;
    } catch (e) {
      if (e instanceof HttpError) throw e;
      throw new HttpError(400, 'JSON inválido.');
    }
  }
  function authenticate(req) {
    let token;
    if (req.headers.authorization) {
      check(/^Bearer [a-f0-9]{64}$/.test(req.headers.authorization), 'Sesión inválida.', 401);
      token = req.headers.authorization.slice(7);
    } else
      token = (req.headers.cookie || '')
        .split(';')
        .map((s) => s.trim())
        .find((s) => s.startsWith('franco_session='))
        ?.slice(15);
    check(token && /^[a-f0-9]{64}$/.test(token), 'Autenticación requerida.', 401);
    const session = db
      .prepare(
        'SELECT s.token_hash,s.expires_at,u.id,u.username,u.name,u.role FROM sessions s JOIN users u ON s.user_id=u.id WHERE s.token_hash=? AND u.disabled=0'
      )
      .get(hashToken(token));
    check(session && session.expires_at > Date.now(), 'Sesión vencida o revocada.', 401);
    return session;
  }
  function readSnapshot() {
    const row = db.prepare('SELECT * FROM snapshot WHERE id=1').get();
    return {
      revision: row.revision,
      business: JSON.parse(row.business),
      treasury: JSON.parse(row.treasury)
    };
  }
  function visible(state, user) {
    // Collection permission explicitly includes portfolio read. Cash/bank ledgers and purchasing are restricted.
    const result = structuredClone(state);
    access.filterTreasury(
      result.treasury,
      users().find((u) => u.id === user.id)
    );
    if (user.role === 'cashier') {
      const b = result.business,
        t = result.treasury;
      b.cashes = b.cashes.filter((c) => c.ownerId === user.id);
      const cashIds = new Set(b.cashes.map((c) => c.id));
      b.cashMovements = b.cashMovements.filter((m) => cashIds.has(m.cashId));
      b.sales = b.sales.filter((s) => s.createdBy === user.id);
      const saleIds = new Set(b.sales.map((s) => s.id));
      b.fiscalDocuments = b.fiscalDocuments.filter((d) => saleIds.has(d.saleId));
      b.collections = b.collections.filter((c) => c.userId === user.id);
      for (const table of [
        'audit',
        'purchases',
        'stockMovements',
        'legacyEvents',
        'integrationOutbox'
      ])
        b[table] = [];
      t.checks = t.checks.filter((c) => c.issuerId === user.id);
      const checkIds = new Set(t.checks.map((c) => c.id));
      t.history = t.history.filter((h) => checkIds.has(h.checkId));
      t.approvals = t.approvals.filter((a) => checkIds.has(a.checkId));
      t.attachments = t.attachments.filter((a) => checkIds.has(a.entityId));
      for (const table of [
        'transactions',
        'statements',
        'reconciliations',
        'audit',
        'received',
        'orders',
        'invoices',
        'allocations',
        'notifications',
        'closedPeriods'
      ])
        t[table] = [];
      t.accounts = t.accounts.map(({ id, bankId, currency, number, alias, status }) => ({
        id,
        bankId,
        currency,
        number,
        alias,
        status
      }));
      t.users = t.users.filter((u) => u.id === user.id);
    }
    result.treasury.users = result.treasury.users.map((u) => ({
      id: u.id,
      name: u.name,
      role: u.role
    }));
    return result;
  }
  const server = http.createServer(async (req, res) => {
    headers(res);
    try {
      const url = new URL(req.url, 'http://local.invalid');
      if (req.method === 'POST') {
        // Deny cross-site cookie requests; bearer requests also use the exact same server controls.
        if (req.headers.origin)
          check(
            new URL(req.headers.origin).host === req.headers.host,
            'Origen no autorizado.',
            403
          );
        check(
          !['cross-site'].includes(req.headers['sec-fetch-site']),
          'Origen no autorizado.',
          403
        );
      }
      if (url.pathname === '/api/health' && req.method === 'GET')
        return send(res, 200, {
          status: 'ok',
          alternative,
          storage: 'sqlite',
          fiscal: 'not_configured'
        });
      if (url.pathname === '/api/login' && req.method === 'POST') {
        const p = await json(req),
          address = req.socket.remoteAddress;
        const previous = attempts.get(address) || { count: 0, until: Date.now() + 15 * 60 * 1000 };
        if (previous.until < Date.now()) {
          previous.count = 0;
          previous.until = Date.now() + 15 * 60 * 1000;
        }
        check(previous.count < 10, 'Demasiados intentos; espere 15 minutos.', 429);
        const row =
          typeof p.username === 'string'
            ? db
                .prepare(
                  'SELECT id,username,name,role,password_hash,disabled FROM users WHERE username=? COLLATE NOCASE'
                )
                .get(p.username)
            : null;
        const valid = verifyPassword(p.password, row?.password_hash || fakeHash);
        if (!row || !valid || row.disabled) {
          previous.count++;
          attempts.set(address, previous);
          throw new HttpError(401, 'Credenciales inválidas.');
        }
        attempts.delete(address);
        const token = randomBytes(32).toString('hex');
        db.prepare('DELETE FROM sessions WHERE expires_at<=?').run(Date.now());
        db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,?)').run(
          hashToken(token),
          row.id,
          Date.now() + SESSION_MS
        );
        res.setHeader(
          'Set-Cookie',
          'franco_session=' +
            token +
            '; Path=/api; HttpOnly; SameSite=Strict; Max-Age=' +
            SESSION_MS / 1000 +
            (secureCookie ? '; Secure' : '')
        );
        return send(res, 200, {
          token,
          user: publicUser(row),
          expiresAt: new Date(Date.now() + SESSION_MS).toISOString()
        });
      }
      if (url.pathname.startsWith('/api/')) {
        const user = authenticate(req);
        if (url.pathname === '/api/logout' && req.method === 'POST') {
          db.prepare('DELETE FROM sessions WHERE token_hash=?').run(user.token_hash);
          res.setHeader(
            'Set-Cookie',
            'franco_session=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0' +
              (secureCookie ? '; Secure' : '')
          );
          return send(res, 200, { revoked: true });
        }
        if (url.pathname === '/api/state' && req.method === 'GET') {
          const state = visible(readSnapshot(), user);
          return send(res, 200, {
            ...state,
            alternative,
            user: publicUser(user),
            capabilities: business.permissions[user.role].filter(
              (c) => alternative === 'B' || !business.ownCommands.includes(c)
            ),
            users: user.role === 'admin' ? users() : undefined
          });
        }
        if (url.pathname === '/api/reports' && req.method === 'GET') {
          check(
            ['admin', 'manager', 'auditor'].includes(user.role),
            'Reportes gerenciales requieren supervisor o auditor.',
            403
          );
          return send(res, 200, business.reports(readSnapshot().business));
        }
        if (url.pathname === '/api/integration/outbox' && req.method === 'GET') {
          check(
            alternative === 'A',
            'La salida al sistema anterior corresponde a la alternativa A.',
            403
          );
          check(
            ['admin', 'manager', 'auditor'].includes(user.role),
            'La salida de integración requiere supervisión o auditoría.',
            403
          );
          return send(res, 200, { events: readSnapshot().business.integrationOutbox || [] });
        }
        if (url.pathname === '/api/commands' && req.method === 'POST') {
          const p = await json(req);
          text(p.type, 'Comando', 80);
          const key = text(req.headers['idempotency-key'], 'Idempotency-Key', 150);
          check(/^[a-zA-Z0-9_.:-]{1,150}$/.test(key), 'Idempotency-Key inválida.');
          check(
            /^\d+$/.test(req.headers['if-match'] || ''),
            'If-Match debe contener la revisión leída.',
            428
          );
          const revision = Number(req.headers['if-match']);
          check(Number.isSafeInteger(revision), 'Revisión inválida.');
          const requestHash = digest(p);
          db.exec('BEGIN IMMEDIATE');
          try {
            const prior = db
              .prepare('SELECT hash,response FROM requests WHERE actor_id=? AND key=?')
              .get(user.id, key);
            if (prior) {
              check(
                prior.hash === requestHash,
                'Idempotency-Key reutilizada con otra solicitud.',
                409
              );
              db.exec('COMMIT');
              return send(res, 200, JSON.parse(prior.response));
            }
            const state = readSnapshot();
            check(
              state.revision === revision,
              'Los datos cambiaron; recargue y revise la operación.',
              409
            );
            payables.synchronize(state.business, state.treasury);
            const runTreasury = (method, args) => {
              const result = treasury.execute(state.treasury, users(), publicUser(user), {
                method,
                args
              });
              state.treasury = result.state;
              return result.result;
            };
            const result = business.execute(
              state.business,
              publicUser(user),
              alternative,
              p.type,
              p.payload,
              {
                issuePurchaseCheck: (payload) =>
                  payables.issue(state.business, state.treasury, payload, runTreasury),
                createUser: (payload) => createUser(db, payload),
                configureTreasury: (payload) => access.configure(db, state.treasury, payload),
                disableUser: (payload) => {
                  const target = db
                    .prepare('SELECT id,username,name,role,disabled FROM users WHERE id=?')
                    .get(payload.userId);
                  check(target, 'Usuario inexistente.');
                  check(
                    target.id !== user.id,
                    'Un administrador no puede deshabilitarse a sí mismo.'
                  );
                  check(!target.disabled, 'Usuario ya deshabilitado.');
                  text(payload.reason, 'Motivo');
                  check(
                    !state.business.cashes.some(
                      (c) => c.ownerId === target.id && c.status === 'open'
                    ),
                    'Cierre las cajas del usuario con arqueo y supervisión antes de deshabilitarlo.'
                  );
                  if (target.role === 'admin')
                    check(
                      db
                        .prepare('SELECT COUNT(*) AS total FROM users WHERE role=? AND disabled=0')
                        .get('admin').total > 1,
                      'Debe conservarse un administrador activo.'
                    );
                  db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(target.id);
                  db.prepare('DELETE FROM sessions WHERE user_id=?').run(target.id);
                  return { ...publicUser(target), disabled: true, reason: payload.reason };
                },
                changePassword: (payload) => {
                  const row = db.prepare('SELECT password_hash FROM users WHERE id=?').get(user.id);
                  check(
                    verifyPassword(payload.currentPassword, row.password_hash),
                    'Contraseña actual incorrecta.',
                    403
                  );
                  check(
                    payload.newPassword !== payload.currentPassword,
                    'La nueva contraseña debe ser diferente.'
                  );
                  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(
                    passwordHash(payload.newPassword),
                    user.id
                  );
                  db.prepare('DELETE FROM sessions WHERE user_id=?').run(user.id);
                  return { changed: true, reauthenticate: true };
                },
                treasury: (payload) => {
                  const result = treasury.execute(
                    state.treasury,
                    users(),
                    publicUser(user),
                    payload
                  );
                  state.treasury = result.state;
                  return result.result;
                }
              }
            );
            payables.synchronize(state.business, state.treasury);
            state.revision++;
            const event = {
              id: id('audit'),
              at: new Date().toISOString(),
              userId: user.id,
              command: p.type,
              revision: state.revision,
              ...(p.type === 'user.configureTreasury' ? { changes: result } : {})
            };
            state.business.audit.push(event);
            db.prepare('UPDATE snapshot SET revision=?,business=?,treasury=? WHERE id=1').run(
              state.revision,
              JSON.stringify(state.business),
              JSON.stringify(state.treasury)
            );
            db.prepare(
              'INSERT INTO audit(at,actor_id,command,revision,details) VALUES (?,?,?,?,?)'
            ).run(
              event.at,
              user.id,
              p.type,
              state.revision,
              JSON.stringify({
                resultId: result?.id || null,
                key,
                ...(p.type === 'user.configureTreasury' ? { changes: result } : {})
              })
            );
            const response = { revision: state.revision, result };
            db.prepare('INSERT INTO requests(actor_id,key,hash,response) VALUES (?,?,?,?)').run(
              user.id,
              key,
              requestHash,
              JSON.stringify(response)
            );
            db.exec('COMMIT');
            return send(res, 200, response);
          } catch (error) {
            db.exec('ROLLBACK');
            throw error;
          }
        }
        throw new HttpError(404, 'Ruta API no encontrada.');
      }
      check(req.method === 'GET' || req.method === 'HEAD', 'Método no permitido.', 405);
      let staticRoot = path.join(root, 'app/web'),
        relative = url.pathname;
      if (relative === '/demo' || relative.startsWith('/demo/')) {
        staticRoot = path.join(root, 'app/demo');
        relative = relative.slice(5) || '/';
      }
      if (relative === '/') relative = '/index.html';
      let filename;
      try {
        filename = path.resolve(staticRoot, '.' + decodeURIComponent(relative));
      } catch {
        throw new HttpError(400, 'Ruta inválida.');
      }
      check(filename.startsWith(staticRoot + path.sep), 'Ruta no encontrada.', 404);
      check(
        fs.existsSync(filename) && fs.statSync(filename).isFile(),
        'Recurso no encontrado.',
        404
      );
      const mime = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.png': 'image/png',
        '.svg': 'image/svg+xml'
      }[path.extname(filename)];
      check(mime, 'Tipo de recurso no permitido.', 404);
      res.writeHead(200, { 'Content-Type': mime });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(filename).pipe(res);
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 400;
      if (!res.headersSent)
        send(res, status, {
          error: status >= 500 ? 'Error interno.' : String(error.message).slice(0, 500)
        });
      else res.end();
    }
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  let closed = false;
  function close() {
    if (closed) return Promise.resolve();
    closed = true;
    if (!server.listening) {
      db.close();
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      server.close((e) => {
        db.close();
        e ? reject(e) : resolve();
      });
      server.closeAllConnections();
    });
  }
  return { server, db, close };
}
module.exports = { createApplication };
