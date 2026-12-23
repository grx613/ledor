// Запросы к Google Play Developer API от сервисного аккаунта (D-65, docs/store/google-play.md §0).
// Ключ — ~/.config/ledor/play-service-account.json. Токен и ключ не печатаются.
//   node tools/store/api/play.mjs check                 — открыть правку, показать дорожки и выпуски, закрыть без изменений
//   node tools/store/api/play.mjs GET /reviews          — любой путь после /applications/org.ledor
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const KEY = path.join(os.homedir(), '.config', 'ledor', 'play-service-account.json');
const PACKAGE = 'org.ledor';
const BASE = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}`;

const b64url = (s) => Buffer.from(s).toString('base64url');

export async function accessToken(file = KEY) {
  const sa = JSON.parse(fs.readFileSync(file, 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: sa.token_uri, iat: now, exp: now + 3600,
  }));
  const sig = crypto.sign('sha256', Buffer.from(`${head}.${body}`), sa.private_key).toString('base64url');
  const res = await fetch(sa.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` }),
  });
  const json = await res.json();
  if (!json.access_token) throw new Error(`токен не выдан: ${res.status} ${json.error ?? ''} ${json.error_description ?? ''}`);
  return json.access_token;
}

export async function play(method, apiPath, body, tok) {
  const res = await fetch(`${BASE}${apiPath}`, {
    method,
    headers: { Authorization: `Bearer ${tok ?? await accessToken()}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : null };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd = 'check', apiPath, body] = process.argv.slice(2);
  if (cmd === 'check') {
    const tok = await accessToken();
    const edit = await play('POST', '/edits', null, tok);
    if (edit.status !== 200) { console.log(edit.status, JSON.stringify(edit.json)); process.exit(1); }
    const tracks = await play('GET', `/edits/${edit.json.id}/tracks`, null, tok);
    for (const t of tracks.json?.tracks ?? [])
      console.log(t.track, (t.releases ?? []).map((r) => `${r.name ?? ''} [${(r.versionCodes ?? []).join(',')}] ${r.status}`).join('; '));
    await play('DELETE', `/edits/${edit.json.id}`, null, tok);
  } else {
    const { status, json } = await play(cmd.toUpperCase(), apiPath, body);
    console.log(status);
    console.log(JSON.stringify(json, null, 2));
    if (status >= 400) process.exit(1);
  }
}
