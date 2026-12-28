// Dövüşte akıcılık, 1920x1080 ekranda yüksek ve düşük görüntü: node arac/fps.mjs [ek tarayıcı bayrağı]   Örnek: --force_low_power_gpu (tümleşik kart)
import { chromium } from 'playwright-core'; import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { Masa } from '../oyun/masa.mjs'; import { YARATIKLAR } from '../web/ortak/katalog.mjs'; import { dusmanUret } from '../oyun/dunya.mjs'; import { tohumlu } from '../web/ortak/tohum.mjs';
const PORT = Number(process.env.PORT) || 4881, kls = mkdtempSync(join(tmpdir(), 'dnd-fps-')), sahip = 'a'.repeat(32), m = new Masa(Masa.yeni({ tohum: 'kare' }), { hiz: 0 }), r = tohumlu('d'); m.kayit.usta = { id: 'kural', model: 'kurallı' };
for (const sinif of ['savasci', 'buyucu', 'sifaci']) m.karakterEkle({ ad: sinif, irk: 'insan', sinif, nitelik: { guc: 15, cev: 12, day: 14, zek: 10, bil: 11, kar: 10 } }, sahip);
await m.baslat(); for (let i = 0; i < 3; i++) m.yer().dusmanlar.push(dusmanUret(r, YARATIKLAR[i])); m.savasBaslat(m.kayit.oyuncular[0].id); writeFileSync(join(kls, m.kayit.kod + '.json'), JSON.stringify(m.kayit));
const c = spawn(process.execPath, ['sunucu.mjs'], { env: { ...process.env, PORT, DND_KAYIT: kls }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((q) => c.stdout.once('data', q));
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', ...process.argv.slice(2)] });
for (const g of ['yuksek', 'dusuk']) {
  const s = await (await t.newContext({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 })).newPage(); await s.addInitScript(([k, v]) => { localStorage.setItem('sahip', k); localStorage.setItem('goruntu', v); }, [sahip, g]);
  await s.goto(`http://localhost:${PORT}/#${m.kayit.kod}`); await s.locator('#eylem *').first().waitFor({ timeout: 20000 }); await new Promise((q) => setTimeout(q, 5000));
  console.log(g, await s.evaluate(() => new Promise((q) => { const f = [], b = performance.now(); let o = b; const k = (n) => { f.push(n - o); o = n; if (n - b < 6000) return requestAnimationFrame(k); f.sort((x, y) => x - y); const gl = document.createElement('canvas').getContext('webgl'), e = gl.getExtension('WEBGL_debug_renderer_info'); q(`${(f.length / 6).toFixed(0)} fps, en yavaş %5: ${f[Math.floor(f.length * .95)].toFixed(1)} ms, ${gl.getParameter(e.UNMASKED_RENDERER_WEBGL)}`); }; requestAnimationFrame(k); }))); await s.close();
}
await t.close(); c.kill(); await new Promise((q) => setTimeout(q, 300)); rmSync(kls, { recursive: true, force: true }); process.exit();
