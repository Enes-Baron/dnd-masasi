// Hazır bir dövüş kaydı açıp ekranları çeker: node arac/kareler.mjs   (PORT varsayılan 4879, kareler ekran/k_*.png)
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, mkdirSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { hazirDovus } from './hazir.mjs';
mkdirSync('ekran', { recursive: true });
const PORT = Number(process.env.PORT) || 4879, kls = mkdtempSync(join(tmpdir(), 'dnd-kare-')), { sahip, kayit: D, sakin: S, kopuk: K } = await hazirDovus(kls);
const c = spawn(process.execPath, ['sunucu.mjs'], { env: { ...process.env, PORT, DND_KAYIT: kls, ...(process.env.AG && { AG: process.env.AG }) }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((q) => c.stdout.once('data', q));
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }), bek = (ms) => new Promise((q) => setTimeout(q, ms));
const ac = async (ad, w, h, kod, ev) => { const s = await (await t.newContext({ viewport: { width: w, height: h } })).newPage(); s.on('console', (q) => ['error', 'warning'].includes(q.type()) && console.log(ad, q.text().slice(0, 200))); s.on('pageerror', (e) => console.log(ad, 'HATA', e.stack.slice(0, 400))); await s.addInitScript(([k, e, kd]) => { localStorage.setItem('sahip', k); if (e) localStorage.setItem('ev-' + kd, e); }, [sahip, ev, kod]); await s.goto(`http://localhost:${PORT}/#${kod}`); await s.locator('#eylem *').first().waitFor({ timeout: 20000 }); await bek(3000); return s; };
const YALNIZ = process.argv.slice(2), cek = (s, n) => s.screenshot({ path: `ekran/k_${n}.png` }), tik = (s, ad) => s.getByRole('button', { name: ad, exact: true }).first().click({ timeout: 8000 });
const dene = async (ad, f) => { if (YALNIZ.length && !YALNIZ.some((q) => ad.includes(q))) return; try { await f(); } catch (e) { console.log(ad, 'OLMADI', e.message.slice(0, 250)); } };
// Eylem yazıp zar bekleme kutusunu açar
const zarAc = async (s) => { await s.locator('#yaz .eylem input').fill('Kapının yanında pusu kuruyorum'); await s.locator('#yaz .gonder').click(); await s.getByRole('button', { name: 'Zarı at' }).waitFor({ timeout: 8000 }); await bek(1200); };
await Promise.all([
  dene('genis dövüş', async () => { const s = await ac('gd', 1366, 768, D.kod, D.ev); await cek(s, 'dovus'); const b = s.locator('.bolgeler button:not([disabled]):not(.secili)').first(); console.log('bölgeye', await b.innerText()); await b.click(); await bek(1800); await cek(s, 'dovus_yurudu'); await s.locator('.dizi:not(.bolgeler) button', { hasText: 'hasar' }).first().click(); await bek(2600); await cek(s, 'dovus_zar'); await bek(300); }),
  dene('telefon dövüş', async () => { const s = await ac('td', 390, 780, D.kod, ''); await cek(s, 'tel_dovus'); }),
  dene('geniş sakin', async () => { const s = await ac('gs', 1366, 768, S.kod, S.ev);
    await s.route('**/api/davet', (q) => q.fulfill({ json: { ag: true, adresler: ['http://100.64.0.5:4870', 'http://192.168.1.20:4870'] } })); await tik(s, 'Harita'); await bek(2200); const h = await s.locator('.harita canvas').boundingBox(); await s.mouse.click(h.x + h.width * .57, h.y + h.height * .28); await bek(500); await s.getByLabel('Harita notu').fill('Hancıya borcum var').catch(() => console.log('not kutusu yok')); await s.getByRole('button', { name: 'Not koy' }).click({ timeout: 3000 }).catch(() => {}); await bek(900); await cek(s, 'harita'); await tik(s, 'Kapat');
    for (const [ad, n] of [['Ayarlar', 'ayar'], [/çağır|Davet/, 'davet']]) { await s.getByRole('button', { name: ad }).first().click({ timeout: 4000 }); await bek(700); await s.locator('#kutu summary').first().click({ timeout: 600 }).catch(() => {}); await cek(s, n); await s.keyboard.press('Escape'); }
    await s.evaluate(() => 0); const kn = await s.locator('.etiket.o').first().boundingBox(); await s.mouse.click(kn.x + kn.width / 2, kn.y + kn.height + 45); await bek(500); await cek(s, 'kart'); }),
  dene('telefon sakin', async () => { const s = await ac('ts', 390, 780, S.kod, ''); await cek(s, 'tel_sakin'); }),
]);
// Sakin masayı değiştiren kareler en sona: önce olmadan devam, sonra zar
for (const [ek, w, h] of [['', 1366, 768], ['tel_', 390, 780]]) {
  await dene(`${ek}onsuz`, async () => { const s = await ac('on', w, h, K.kod, K.ev); await cek(s, `${ek}onsuz`); await s.context().close(); });
  await dene(`${ek}zar`, async () => { const s = await ac('za', w, h, S.kod, S.ev); await zarAc(s); await cek(s, `${ek}zar`); await s.getByRole('button', { name: 'Vazgeç' }).click(); await bek(500); await s.context().close(); });
}
await dene('dovus_kart', async () => { const s = await ac('dk', 1366, 768, D.kod, D.ev); const kn = await s.locator('.etiket.o').first().boundingBox(); await s.mouse.click(kn.x + kn.width / 2, kn.y + kn.height + 45); await bek(600); await cek(s, 'dovus_kart'); });
await dene('tel_kart', async () => { const s = await ac('tk', 390, 780, S.kod, S.ev); const kn = await s.locator('.etiket.o').first().boundingBox(); await s.mouse.click(kn.x + kn.width / 2, kn.y + kn.height + 25); await bek(600); await cek(s, 'tel_kart'); });
await t.close(); c.kill(); await bek(300); rmSync(kls, { recursive: true, force: true }); process.exit();
