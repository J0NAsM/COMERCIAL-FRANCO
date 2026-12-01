'use strict';
const { randomUUID, createHash } = require('node:crypto');
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function check(value, message, status = 400) {
  if (!value) throw new HttpError(status, message);
}
function text(value, name, max = 200) {
  check(
    typeof value === 'string' && value.trim().length > 0 && value.length <= max,
    name + ' inválido.'
  );
  return value.trim();
}
function money(value, zero = false) {
  check(
    Number.isSafeInteger(value) && value >= (zero ? 0 : 1),
    'Importe PYG entero fuera de rango.'
  );
  return value;
}
function sum(values) {
  const total = values.reduce((s, n) => {
    check(Number.isSafeInteger(n), 'Precisión inválida.');
    return s + BigInt(n);
  }, 0n);
  check(
    total <= BigInt(Number.MAX_SAFE_INTEGER) && total >= BigInt(Number.MIN_SAFE_INTEGER),
    'Total fuera de precisión.'
  );
  return Number(total);
}
function multiply(a, b) {
  return sum([Number(BigInt(a) * BigInt(b))]);
}
function date(value) {
  check(
    typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value + 'T12:00:00Z')) &&
      new Date(value + 'T12:00:00Z').toISOString().slice(0, 10) === value,
    'Fecha inválida.'
  );
  return value;
}
const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Asuncion',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
const id = (prefix) => prefix + '_' + randomUUID();
function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object')
    return (
      '{' +
      Object.keys(value)
        .sort()
        .map((k) => JSON.stringify(k) + ':' + canonical(value[k]))
        .join(',') +
      '}'
    );
  return JSON.stringify(value);
}
const digest = (value) => createHash('sha256').update(canonical(value)).digest('hex');
module.exports = {
  HttpError,
  check,
  text,
  money,
  sum,
  multiply,
  date,
  today,
  id,
  canonical,
  digest
};
