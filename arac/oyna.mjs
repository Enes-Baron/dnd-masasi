// Uçtan uca deneme: iki tarayıcı, üç karakter, bir dövüş. node arac/oyna.mjs   (sunucuyu kendi açar, kayıtları geçici klasörde tutar)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const PORT = Number(process.env.PORT) || 4877, kls = mkdtempSync(join(tmpdir(), 'dnd-oyna-')), K = `http://localhost:${PORT}`, usta = process.argv[2] ?? 'kural'; mkdirSync('ekran', { recursive: true });
const c = spawn(process.execPath, ['sunucu.mjs'], { env: { ...process.env, PORT, DND_KAYIT: kls }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((r) => c.stdout.once('data', r));
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ac = async (ad, w, h) => { const s = await (await t.newContext({ viewport: { width: w, height: h } })).newPage(); s.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(ad, m.text().slice(0, 300))); s.on('pageerror', (e) => console.log(ad, 'HATA', e.stack.slice(0, 400))); return s; };
const tik = (s, ad, tam) => s.getByRole('button', { name: ad, exact: tam }).first().click({ timeout: 15000 }), cek = (s, n) => s.screenshot({ path: `ekran/${usta}${n}.png` }), bek = (ms) => new Promise((r) => setTimeout(r, ms));
const kur = async (s, ad, irk, sinif, on, bag = {}) => { await s.getByLabel('Ad', { exact: true }).fill(ad); await tik(s, irk); await bek(400); if (on) await cek(s, on + 'a'); await tik(s, 'Devam'); await tik(s, sinif); await bek(400); if (on) await cek(s, on + 'b'); await tik(s, 'Devam'); await bek(200); if (on) await cek(s, on + 'c'); await tik(s, 'Devam'); for (const [k, v] of Object.entries(bag)) await s.getByLabel(k).fill(v); if (on) await cek(s, on + 'd'); await tik(s, 'Devam'); await s.getByLabel('Geçmişin').fill('Tuz kervanlarında büyüdü, bir gece hepsi kayboldu.'); await s.getByLabel('Ne istiyorsun?').fill('Kayıp kervanı bulmak'); if (on) await cek(s, on + 'e'); await tik(s, 'Masaya otur'); };
const metin = (s, k) => s.locator(k).innerText().catch(() => '');
try {
  const a = await ac('A', 1366, 768); await a.goto(K); await a.getByText('Yeni masa kur').waitFor(); await bek(2500); await cek(a, '01'); await tik(a, 'Yeni masa kur');
  await a.getByLabel('Ad', { exact: true }).waitFor(); await kur(a, 'Ferit', 'İnsan', 'Savaşçı', '02', { Memleketin: 'Taşlıbel', 'Eski bir dostun': 'Nazlı', 'Hesabı kapanmamış biri': 'Kör Rıza' }); await a.getByText('Oyuna başla').waitFor(); await bek(600); await cek(a, '03');
  if (usta) { await tik(a, 'Ustayı seç'); await a.getByText('Yapay zekâsız usta').waitFor({ timeout: 40000 }); await cek(a, '04'); await a.locator('#kutu .satir button', { hasText: { kural: 'Yapay zekâsız', codex: 'Codex', agy: 'Antigravity' }[usta] }).click(); }
  const b = await ac('B', 1280, 720); await b.goto(a.url()); await b.getByLabel('Ad', { exact: true }).waitFor(); await kur(b, 'Mira', 'Elf', 'Büyücü'); await b.getByText('Oyuna başla').waitFor();
  await tik(a, 'Bu bilgisayardan biri daha'); await kur(a, 'Bora', 'Cüce', 'Şifacı'); await bek(600); await tik(a, 'Oyuna başla');
  await a.locator('#satirlar .usta').first().waitFor({ timeout: 90000 }); await bek(3000); await cek(a, '05');
  const kn = await a.locator('.etiket.o').first().boundingBox(); await a.mouse.click(kn.x + kn.width / 2, kn.y + kn.height + 45); await bek(500); await cek(a, '06'); console.log('kart:', (await metin(a, '#kart')).replace(/\s+/g, ' ').slice(0, 500)); await a.keyboard.press('Escape');
  await tik(a, 'Harita', true); await bek(2500); await cek(a, '07'); await tik(a, 'Dünyada olanlar'); await bek(200); await cek(a, '08'); await tik(a, 'Kapat', true);
  const yap = async (s, m) => { await s.locator('#eylem form input').fill(m, { timeout: 90000 }); await s.keyboard.press('Enter'); };
  await yap(b, 'Hancıyı yardım etmesi için ikna ederim'); await bek(1500); let vur = 0, zar = 0, bas = Date.now(), dovus = 0, istek = 0;
  while (Date.now() - bas < (usta === 'kural' ? 32000 : 60000)) {
    for (const [ad, s] of [['A', a], ['B', b]]) { if (await s.locator('#eylem.bekle').count()) continue;
      const z = s.getByRole('button', { name: 'Zarı at' }); if (await z.isVisible() && await z.isEnabled()) { if (!zar) await cek(s, '09'); await z.click({ timeout: 2000 }).catch(() => {}); if (zar < 2) { await bek(1900); await cek(s, zar ? '11' : '10'); } zar++; continue; }
      const sv = s.locator('.dizi button', { hasText: 'hasar' }).first(); if (await sv.isVisible()) { if (!dovus++) { await bek(700); await cek(s, '12'); } const by = s.locator('.dizi button', { hasText: 'büyü gücü' }).first(); if (ad === 'B' && await by.isVisible() && await by.isEnabled()) { await by.click({ timeout: 2000 }).catch(() => {}); await bek(700); await cek(s, '13'); } else { await sv.click({ timeout: 2000 }).catch(() => {}); await bek(vur ? 300 : 2300); if (!vur++) await cek(s, '14'); } continue; }
    }
    if (dovus > 7 || (dovus && !(await a.locator('#sira li').count()))) break;
    if (!dovus && await a.locator('#eylem form').isVisible() && !(await a.locator('#sira li').count())) { if (istek++ > 6) break; await yap(a, ['Kılıcımı çekip en yakındakine saldırıyorum', 'Dövüş istiyorum, karşıma çıkana saldırıyorum'][istek % 2]).catch((e) => console.log('yazamadı', e.message.slice(0, 200))); } await bek(500);
  }
  console.log('zar', zar, 'dövüş hamlesi', dovus, 'fps', await a.evaluate('window.__fps.toFixed(0)'));
  if (!(await a.locator('#sira li').count()) && usta === 'kural') { await bek(2500); await tik(a, 'Davet', true); await bek(400); await cek(a, '17'); await tik(a, 'Kapat', true); await tik(a, 'Harita', true); await bek(1500); const yerler = await a.evaluate(() => { const c = document.querySelector('.maket canvas').getBoundingClientRect(); return __harita.kareler().map((q) => __harita.ekranda(q.x, q.y, .35)).filter(Boolean).map(([x, y]) => [x + c.left, y + c.top]); });
    for (const [x, y] of yerler) { await a.mouse.click(x, y); if (await a.getByText('Yola çık').count()) break; } await bek(400); console.log('maket:', JSON.stringify(await a.evaluate(() => __harita.bilgi()))); await cek(a, '18'); await a.getByText('Yola çık').click(); for (let i = 0; i < 60; i++) { if (await a.locator('#yukleme.acik').count()) { await cek(a, '19'); break; } await bek(40); } await bek(3500); await cek(a, '20'); console.log('vardık:', (await metin(a, '#ust')).replace(/\n/g, ' ')); }
  await cek(b, '15'); await b.setViewportSize({ width: 390, height: 800 }); await bek(1200); await cek(b, '16'); console.log((await metin(a, '#satirlar')).slice(-1800));
  await a.reload(); await a.locator('#eylem').waitFor({ timeout: 15000 }); await bek(2500); console.log('yenileyince:', (await metin(a, '#ust')).replace(/\n/g, ' | '), await a.locator('.etiket.o').count(), 'oyuncu');
} catch (e) { console.log('DURDU', e.message.slice(0, 600)); let i = 0; for (const x of t.contexts()) for (const s of x.pages()) await s.screenshot({ path: `ekran/hata-${usta}${i++}.png` }).catch(() => {}); }
await t.close(); c.kill(); await bek(300); rmSync(kls, { recursive: true, force: true });
