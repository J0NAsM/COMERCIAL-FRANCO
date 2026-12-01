'use strict';
const { DatabaseSync, backup } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
async function createBackup(source, target) {
  if (!fs.existsSync(source)) throw Error('Base origen inexistente.');
  if (path.resolve(source) === path.resolve(target) || fs.existsSync(target))
    throw Error('El destino debe ser nuevo y diferente del origen.');
  fs.mkdirSync(path.dirname(path.resolve(target)), { recursive: true });
  const db = new DatabaseSync(source, { readOnly: true });
  try {
    if (db.prepare('PRAGMA quick_check').get().quick_check !== 'ok')
      throw Error('Integridad origen inválida.');
    await backup(db, target);
  } finally {
    db.close();
  }
  const copy = new DatabaseSync(target, { readOnly: true });
  try {
    if (copy.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok')
      throw Error('Respaldo inválido.');
  } finally {
    copy.close();
  }
  const sha256 = createHash('sha256').update(fs.readFileSync(target)).digest('hex');
  fs.writeFileSync(target + '.sha256', sha256 + '\n', { flag: 'wx' });
  return { target, sha256 };
}
if (require.main === module)
  createBackup(...process.argv.slice(2))
    .then((r) => console.log(JSON.stringify(r)))
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
module.exports = { createBackup };
