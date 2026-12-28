// rapor/referanslar.html karelerini ve temel denetimlerini alır: node arac/raporkare.mjs <çıktı klasörü>
import { chromium } from 'playwright-core'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const c = process.argv[2], b = await chromium.launch({ channel: 'chrome' });
await Promise.all([['m', 1366, 850], ['t', 390, 844]].map(async ([ad, w, h]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), hata = [];
  p.on('pageerror', e => hata.push(e.message)); p.on('console', m => m.type() === 'error' && hata.push(m.text()));
  await p.goto(pathToFileURL(path.resolve('rapor/referanslar.html')).href); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${c}/${ad}1.png` });
  for (const [i, s] of ['#harita', '#dovus', '#usta', '#hepsi'].entries()) { await p.evaluate(s => document.querySelector(s).scrollIntoView(), s); await p.screenshot({ path: `${c}/${ad}${i + 2}.png` }); }
  const r = { ad, tasma: await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), kirik: await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.querySelector(a.getAttribute('href'))).length) };
  await p.fill('#ara', 'dorfromantik'); r.ara = await p.textContent('#sonuc'); await p.screenshot({ path: `${c}/${ad}6.png` });
  await p.selectOption('#konu', 'ses'); r.bos = await p.textContent('#sonuc');
  await p.click('a[data-k=dovus]'); r.hepsi = await p.textContent('#sonuc'); r.konum = await p.evaluate(() => Math.round(document.querySelector('#liste-dovus').getBoundingClientRect().top));
  await p.check('#zayif'); r.zayif = await p.textContent('#sonuc'); console.log(JSON.stringify({ ...r, hata }));
})); await b.close();
