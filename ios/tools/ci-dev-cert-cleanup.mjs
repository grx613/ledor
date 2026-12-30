// Сборка на Mac-машине GitHub (D-66): в конце запуска удалить сертификат разработчика, который создала ЭТА сборка.
// Xcode по ключу API создаёт «Apple Development: Created via API»; машина одноразовая, закрытый ключ пропадает вместе с
// ней, а оставленный сертификат мешает следующим сборкам. Кабинет Apple — общий с другими приложениями,
// поэтому чужие сертификаты не трогаются никогда: удаляется только сертификат, закрытый ключ к которому лежит в связке
// ключей этой машины (SHA-1 сертификата совпадает с подписывающей личностью из `security find-identity`) И в имени
// сертификата стоит наш ключ API («Apple Development: Created via API (<ASC_KEY_ID>)»). Оба условия — Admin, 30.12.2026.
//   security find-identity -v -p codesigning > ids.txt
//   ASC_KEY_PATH ASC_KEY_ID ASC_ISSUER_ID node ios/tools/ci-dev-cert-cleanup.mjs ids.txt
import crypto from 'node:crypto';
import fs from 'node:fs';

const { ASC_KEY_PATH, ASC_KEY_ID, ASC_ISSUER_ID } = process.env;
const mine = new Set((fs.readFileSync(process.argv[2], 'utf8').match(/\b[0-9A-F]{40}\b/g) ?? []));
if (!mine.size) { console.log('в связке ключей нет подписывающих личностей — удалять нечего'); process.exit(0); }

const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = b64({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' });
const body = b64({ iss: ASC_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' });
const sig = crypto.sign('sha256', Buffer.from(`${head}.${body}`), { key: fs.readFileSync(ASC_KEY_PATH), dsaEncoding: 'ieee-p1363' }).toString('base64url');
const auth = { Authorization: `Bearer ${head}.${body}.${sig}` };

const res = await fetch('https://api.appstoreconnect.apple.com/v1/certificates?filter[certificateType]=DEVELOPMENT&limit=200', { headers: auth });
if (!res.ok) { console.log(`список сертификатов: ${res.status}`); process.exit(0); }
for (const c of (await res.json()).data) {
  const a = c.attributes;
  if (!a.certificateContent) continue;
  const sha1 = crypto.createHash('sha1').update(Buffer.from(a.certificateContent, 'base64')).digest('hex').toUpperCase();
  if (!mine.has(sha1)) continue;                         // ключа на этой машине нет — не наш, не трогаем
  const cn = new crypto.X509Certificate(Buffer.from(a.certificateContent, 'base64')).subject.split('\n').find((l) => l.startsWith('CN=')) ?? '';
  if (!cn.includes(`Created via API (${ASC_KEY_ID})`)) { console.log(`${c.id}: ключ здесь, но в имени не наш ключ API (${cn}) — не трогаю`); continue; }
  const del = await fetch(`https://api.appstoreconnect.apple.com/v1/certificates/${c.id}`, { method: 'DELETE', headers: auth });
  console.log(`${c.id}: создан этой сборкой — удалён (${del.status})`);
}
