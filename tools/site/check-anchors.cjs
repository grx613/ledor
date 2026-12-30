// Проверка сайта в настоящем браузере (Chromium через playwright-core): якоря не уходят под закреплённую шапку,
// кнопка «Скачать» в шапке ведёт в свой магазин на телефоне и к значкам на компьютере. Шрифт отдаётся с задержкой
// 800 мс, как бывает на настоящем сайте при первом заходе: так видно, не сдвигает ли его загрузка цель под шапку.
//   node tools/site/check-anchors.cjs <адрес, например http://127.0.0.1:8765> [--shot файл.png]
// Нужны playwright-core и Chromium: PLAYWRIGHT_CORE (путь к модулю) и CHROME (исполняемый файл), если не по умолчанию.
// Код выхода 1 — есть ошибки.
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');

const BASE = process.argv[2];
const shotAt = process.argv.indexOf('--shot');
const SHOT = shotAt > 0 ? process.argv[shotAt + 1] : null;
if (!BASE) { console.log('usage: check-anchors.cjs <base url> [--shot file.png]'); process.exit(2); }
const LANGS = ['en', 'he', 'ru', 'yi', 'fr', 'es'];
const WIDTHS = [360, 393, 414, 600, 768, 1024, 1280, 1440, 1920];
const PAGES = ['', 'family/', 'converter/', 'privacy/'];
const PLAY = 'https://play.google.com/store/apps/details?id=org.ledor';
const APP_STORE = 'https://apps.apple.com/app/id6852056569';
const UA = {
  desktop: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  android: 'Mozilla/5.0 (Linux; Android 15; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
  ipadDesktop: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
  huawei: 'Mozilla/5.0 (Linux; Android 12; HarmonyOS; NOH-AN00) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0 HuaweiBrowser/15.0 Mobile Safari/537.36',
};

const errors = [];
let checks = 0;
const fail = (what) => { errors.push(what); };

async function slowFont(ctx) {
  await ctx.route(/\/assets\/fonts\//, async (route) => { await new Promise((r) => setTimeout(r, 800)); await route.continue(); });
}

async function settle(page) {
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => r()))));
  let last = -1, same = 0;
  for (let i = 0; i < 60 && same < 4; i++) {
    const y = await page.evaluate(() => scrollY);
    same = y === last ? same + 1 : 0; last = y;
    await page.waitForTimeout(80);
  }
}

// Верх цели (и обоих значков для #download) должен быть ниже низа шапки.
async function checkTarget(page, hash, where) {
  checks++;
  const r = await page.evaluate((h) => {
    const top = document.querySelector('.top').getBoundingClientRect().bottom;
    const el = document.getElementById(h);
    if (!el) return { missing: true };
    const items = h === 'download' ? [...el.querySelectorAll('.gp, .as')] : [el];
    return { top, tops: items.map((e) => e.getBoundingClientRect().top), n: items.length };
  }, hash);
  if (r.missing) return fail(`${where}: нет цели #${hash}`);
  if (hash === 'download' && r.n !== 2) return fail(`${where}: в #download не два значка (${r.n})`);
  const bad = r.tops.filter((t) => t < r.top);
  if (bad.length) fail(`${where}: #${hash} под шапкой (верх ${bad.map((t) => t.toFixed(0)).join(', ')} < низ шапки ${r.top.toFixed(0)})`);
}

(async () => {
  // CHROME_ARGS — например '--host-resolver-rules=MAP kalendar.bothub.chat <IP>' для проверки живого сайта в обход CDN.
  const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: process.env.CHROME_ARGS ? [process.env.CHROME_ARGS] : [] });

  // 1. Якоря: шесть языков × ширины; «Скачать» сверху и снизу главной, переход по адресу, кнопка с других страниц,
  //    все остальные ссылки с # на каждой странице.
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, userAgent: UA.desktop });
    await slowFont(ctx);
    const page = await ctx.newPage();
    for (const l of LANGS) {
      const home = `${BASE}/${l}/`;
      await page.goto(home, { waitUntil: 'load' }); await settle(page);
      await page.click('.top .btn-primary'); await settle(page);
      await checkTarget(page, 'download', `${l} ${w}px: «Скачать» сверху главной`);
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })); await settle(page);
      await page.click('.top .btn-primary'); await settle(page);
      await checkTarget(page, 'download', `${l} ${w}px: «Скачать» снизу главной`);
      await page.goto('about:blank');
      await page.goto(`${home}#download`, { waitUntil: 'load' }); await settle(page);
      await checkTarget(page, 'download', `${l} ${w}px: заход по ${l}/#download`);
      for (const p of PAGES.slice(1)) {
        await page.goto(`${BASE}/${l}/${p}`, { waitUntil: 'load' }); await settle(page);
        await page.click('.top .btn-primary'); await page.waitForURL(/#download$/); await settle(page);
        await checkTarget(page, 'download', `${l} ${w}px: «Скачать» со страницы ${p}`);
      }
      for (const p of PAGES) {
        await page.goto(`${BASE}/${l}/${p}`, { waitUntil: 'load' });
        const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href*="#"]')]
          .map((a) => a.getAttribute('href')).filter((h) => !h.startsWith('http') && !/#download$/.test(h)))]);
        for (const h of links) {
          const [path, hash] = h.split('#');
          if (!hash) continue;
          await page.goto('about:blank');
          await page.goto(new URL(path || `/${l}/${p}`, BASE).href + '#' + hash, { waitUntil: 'load' }); await settle(page);
          await checkTarget(page, hash, `${l} ${w}px: ссылка ${h} со страницы /${l}/${p}`);
        }
      }
    }
    await ctx.close();
  }

  // 2. Куда ведёт «Скачать» в шапке на разных устройствах (все страницы, один язык на страницу — разметка общая).
  const want = { desktop: /#download$/, mac: /#download$/, huawei: /#download$/, android: new RegExp(`^${PLAY.replace(/[?.]/g, '\\$&')}&hl=`), iphone: new RegExp(`^${APP_STORE}$`), ipadDesktop: new RegExp(`^${APP_STORE}$`) };
  for (const [kind, re] of Object.entries(want)) {
    const ctx = await browser.newContext({ viewport: { width: kind === 'desktop' || kind === 'mac' ? 1280 : 393, height: 800 }, userAgent: UA[kind], hasTouch: kind !== 'desktop' && kind !== 'mac' });
    if (kind === 'ipadDesktop') await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 5 }));
    if (kind === 'mac') await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 0 }));
    const page = await ctx.newPage();
    for (const l of LANGS) for (const p of PAGES) {
      checks++;
      await page.goto(`${BASE}/${l}/${p}`, { waitUntil: 'load' });
      const href = await page.$eval('.top .btn-primary', (a) => a.href);
      if (!re.test(href)) fail(`${kind} /${l}/${p}: «Скачать» ведёт на ${href}`);
    }
    await ctx.close();
  }

  // 3. Снимок для глаз: ширина обычного телефона (393), заход по /ru/#download.
  if (SHOT) {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, userAgent: UA.desktop });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/ru/`, { waitUntil: 'load' }); await settle(page);
    await page.click('.top .btn-primary'); await settle(page);
    await page.screenshot({ path: SHOT });
    await ctx.close();
  }

  await browser.close();
  console.log(`проверок: ${checks}; ошибок: ${errors.length}`);
  if (errors.length) { console.log(errors.slice(0, 25).join('\n') + (errors.length > 25 ? `\n… и ещё ${errors.length - 25}` : '')); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
