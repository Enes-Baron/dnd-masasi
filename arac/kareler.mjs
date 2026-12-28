// Hazır bir dövüş kaydı açıp ekranları çeker: node arac/kareler.mjs   (PORT varsayılan 4879, kareler ekran/k_*.png)
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { Masa } from '../oyun/masa.mjs'; import { YARATIKLAR } from '../web/ortak/katalog.mjs'; import { dusmanUret } from '../oyun/dunya.mjs'; import { tohumlu } from '../web/ortak/tohum.mjs';
const PORT = Number(process.env.PORT) || 4879, kls = mkdtempSync(join(tmpdir(), 'dnd-kare-')), sahip = 'a'.repeat(32), N = { guc: 15, cev: 12, day: 14, zek: 10, bil: 11, kar: 10 };
const m = new Masa(Masa.yeni({ tohum: 'kare' }), { hiz: 0 }); m.kayit.usta = { id: 'kural', model: 'kurallı' };
for (const [ad, irk, sinif, etiketler] of [['Ferit', 'insan', 'savasci', ['Kervancı', 'Eski asker', 'İyi pazarlıkçı']], ['Mira', 'elf', 'buyucu', ['Kitap kurdu']], ['Bora', 'cuce', 'sifaci', ['Hancı oğlu']]]) m.karakterEkle({ ad, irk, sinif, etiketler, nitelik: N, istek: 'Kayıp kervanı bulmak' }, sahip);
await m.baslat(); const dovus = structuredClone(m.kayit); dovus.kod = dovus.kod.replace(/^./, (c) => (c === 'f' ? 'e' : 'f'));
const m2 = new Masa(dovus, { hiz: 0 }), r = tohumlu('d'); for (let i = 0; i < 3; i++) m2.yer().dusmanlar.push(dusmanUret(r, YARATIKLAR[i])); m2.savasBaslat(m2.kayit.oyuncular[0].id);
for (const q of [m, m2]) writeFileSync(join(kls, q.kayit.kod + '.json'), JSON.stringify(q.kayit));
const c = spawn(process.execPath, ['sunucu.mjs'], { env: { ...process.env, PORT, DND_KAYIT: kls, ...(process.env.AG && { AG: process.env.AG }) }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((q) => c.stdout.once('data', q));
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), bek = (ms) => new Promise((q) => setTimeout(q, ms));
const ac = async (ad, w, h, kod, ev) => { const s = await (await t.newContext({ viewport: { width: w, height: h } })).newPage(); s.on('console', (q) => ['error', 'warning'].includes(q.type()) && console.log(ad, q.text().slice(0, 200))); s.on('pageerror', (e) => console.log(ad, 'HATA', e.stack.slice(0, 400))); await s.addInitScript(([k, e, kd]) => { localStorage.setItem('sahip', k); if (e) localStorage.setItem('ev-' + kd, e); }, [sahip, ev, kod]); await s.goto(`http://localhost:${PORT}/#${kod}`); await s.locator('#eylem *').first().waitFor({ timeout: 20000 }); await bek(3000); return s; };
const YALNIZ = process.argv.slice(2), cek = (s, n) => s.screenshot({ path: `ekran/k_${n}.png` }), tik = (s, ad) => s.getByRole('button', { name: ad, exact: true }).first().click({ timeout: 8000 });
const dene = async (ad, f) => { if (YALNIZ.length && !YALNIZ.some((q) => ad.includes(q))) return; try { await f(); } catch (e) { console.log(ad, 'OLMADI', e.message.slice(0, 250)); } };
const D = m2.kayit, S = m.kayit;
await Promise.all([
  dene('genis dövüş', async () => { const s = await ac('gd', 1366, 768, D.kod, D.ev); await cek(s, 'dovus'); const b = s.locator('.bolgeler button:not([disabled]):not(.secili)').first(); console.log('bölgeye', await b.innerText()); await b.click(); await bek(1800); await cek(s, 'dovus_yurudu'); await s.locator('.dizi button', { hasText: 'hasar' }).first().click(); await bek(2600); await cek(s, 'dovus_zar'); await bek(300); }),
  dene('telefon dövüş', async () => { const s = await ac('td', 390, 780, D.kod, ''); await cek(s, 'tel_dovus'); }),
  dene('geniş sakin', async () => { const s = await ac('gs', 1366, 768, S.kod, S.ev);
    await s.route('**/api/davet', (q) => q.fulfill({ json: { ag: true, adresler: ['http://100.64.0.5:4870', 'http://192.168.1.20:4870'] } })); await tik(s, 'Harita'); await bek(2200); const h = await s.locator('.harita canvas').boundingBox(); await s.mouse.click(h.x + h.width * .57, h.y + h.height * .28); await bek(500); await s.getByLabel('Harita notu').fill('Hancıya borcum var').catch(() => console.log('not kutusu yok')); await s.getByRole('button', { name: 'Not koy' }).click({ timeout: 3000 }).catch(() => {}); await bek(900); await cek(s, 'harita'); await tik(s, 'Kapat');
    for (const [ad, n] of [['Ayarlar', 'ayar'], [/çağır|Davet/, 'davet']]) { await s.getByRole('button', { name: ad }).first().click({ timeout: 4000 }); await bek(700); await s.locator('#kutu summary').first().click({ timeout: 600 }).catch(() => {}); await cek(s, n); await s.keyboard.press('Escape'); }
    await s.evaluate(() => 0); const kn = await s.locator('.etiket.o').first().boundingBox(); await s.mouse.click(kn.x + kn.width / 2, kn.y + kn.height + 45); await bek(500); await cek(s, 'kart'); }),
  dene('telefon sakin', async () => { const s = await ac('ts', 390, 780, S.kod, ''); await cek(s, 'tel_sakin'); }),
]);
await t.close(); c.kill(); await bek(300); rmSync(kls, { recursive: true, force: true }); process.exit();
