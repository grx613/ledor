// Запросы к App Store Connect API по ключу команды (D-65, docs/store/app-store.md).
// Ключ — ~/.config/ledor/appstore/: appstore.env (ASC_ISSUER_ID, ASC_KEY_ID, APPLE_TEAM_ID) и AuthKey_<ASC_KEY_ID>.p8.
// Токен и ключ не печатаются.
//   node tools/store/api/asc.mjs GET /v1/apps
//   node tools/store/api/asc.mjs POST /v1/bundleIds '{"data":{...}}'
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DIR = path.join(os.homedir(), '.config', 'ledor', 'appstore');

export function readEnv(file = path.join(DIR, 'appstore.env')) {
  const env = {};
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (m) env[m[1]] = m[2];
  }
  for (const k of ['ASC_ISSUER_ID', 'ASC_KEY_ID']) if (!env[k]) throw new Error(`${k} нет в ${file}`);
  return env;
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');

/** Токен на 15 минут (Apple принимает не больше 20). */
export function token(env = readEnv()) {
  const key = fs.readFileSync(path.join(DIR, `AuthKey_${env.ASC_KEY_ID}.p8`), 'utf8');
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'ES256', kid: env.ASC_KEY_ID, typ: 'JWT' }));
  const body = b64url(JSON.stringify({ iss: env.ASC_ISSUER_ID, iat: now, exp: now + 900, aud: 'appstoreconnect-v1' }));
  const sig = crypto.sign('sha256', Buffer.from(`${head}.${body}`), { key, dsaEncoding: 'ieee-p1363' });
  return `${head}.${body}.${b64url(sig)}`;
}

export async function asc(method, apiPath, body) {
  const res = await fetch(`https://api.appstoreconnect.apple.com${apiPath}`, {
    method,
    headers: { Authorization: `Bearer ${token()}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : null };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [method = 'GET', apiPath = '/v1/apps', body] = process.argv.slice(2);
  const { status, json } = await asc(method.toUpperCase(), apiPath, body);
  console.log(status);
  console.log(JSON.stringify(json, null, 2));
  if (status >= 400) process.exit(1);
}
