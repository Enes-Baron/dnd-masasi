// Geliştirici aracı: node arac/kare.mjs cikti.png "/galeri/?grup=halk" [cikti2 yol2 …]  Sunucu 4870'te açık olmalı.
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
const [boy, ...a] = /^\d+x\d+$/.test(process.argv[2]) ? process.argv.slice(2) : ['1600x900', ...process.argv.slice(2)], [w, h] = boy.split('x').map(Number);
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
await Promise.all(Array.from({ length: a.length / 2 }, async (_, i) => {
  const s = await t.newPage({ viewport: { width: w, height: h }, bypassCSP: true });
  s.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 400))); s.on('pageerror', (e) => console.log('HATA', e.message));
  await s.goto('http://127.0.0.1:' + (process.env.PORT || 4870) + a[i * 2 + 1]); await s.waitForFunction('window.__hazir', null, { timeout: 25000 }).catch(() => console.log('hazır olmadı'));
  await mkdir(dirname(a[i * 2]), { recursive: true }); await s.screenshot({ path: a[i * 2] }); console.log(a[i * 2], JSON.stringify(await s.evaluate('window.__hazir')));
}));
await t.close();
