// Öldürme, ceset figürü ve ceset kartı: PORT=4880 node arac/cesetkare.mjs  → ekran/ceset*.png
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Masa } from '../oyun/masa.mjs';
const PORT = Number(process.env.PORT) || 4880, kls = mkdtempSync(join(tmpdir(), 'dnd-ceset-')), m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 });
const p = m.karakterEkle({ ad: 'Ferit', irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } }, 'a'.repeat(32)); Object.assign(m.oyuncu(p.id), { can: 90, azami: 90 }); m.kayit.usta = { id: 'kural' }; m.yer(); await m.baslat(); writeFileSync(join(kls, m.kayit.kod + '.json'), JSON.stringify(m.kayit));
const ad = m.yer().kisiler[0].ad.split(' ')[0], c = spawn(process.execPath, ['sunucu.mjs'], { env: { ...process.env, PORT, DND_KAYIT: kls }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((r) => c.stdout.once('data', r));
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), bek = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  const s = await t.newPage({ viewport: { width: 1366, height: 768 } }); s.on('pageerror', (e) => console.log('HATA', e.message)); await s.addInitScript(() => localStorage.setItem('sahip', 'a'.repeat(32))); await s.goto(`http://localhost:${PORT}/#${m.kayit.kod}`); await bek(4000); await s.screenshot({ path: 'ekran/ceset1.png' });
  const kutu = s.locator('#eylem textarea, #eylem input').first(), son = Date.now() + 45000; let n = 0;
  while (Date.now() < son && !(await s.locator('.etiket.c').count())) { const z = s.getByRole('button', { name: 'Zarı at' }); if (await z.isVisible() && await z.isEnabled()) { await z.click().catch(() => {}); n++; await bek(1500); continue; } if (await kutu.isVisible() && await kutu.isEnabled()) { await kutu.fill(`${ad} kafasını bedeninden ayıracak bir büyü yapıyorum`); await kutu.press('Enter'); } await bek(600); }
  console.log('zar', n, 'ceset', await s.locator('.etiket.c').allInnerTexts()); await bek(3000); await s.screenshot({ path: 'ekran/ceset2.png' });
  const e = s.locator('.etiket.c').first(); if (await e.count()) { const b = await e.boundingBox(); await s.mouse.click(b.x + b.width / 2, b.y + b.height + 14); await bek(500); console.log('kart:', (await s.locator('#kart').innerText()).replace(/\s+/g, ' ')); await s.screenshot({ path: 'ekran/ceset3.png' }); }
} finally { await t.close(); c.kill(); rmSync(kls, { recursive: true, force: true }); }
