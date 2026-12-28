// rapor/oynanis.html denetimi: node arac/oynaniskare.mjs <çıktı klasörü>
import { chromium } from 'playwright-core'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const c = process.argv[2], b = await chromium.launch({ channel: 'chrome' });
await Promise.all([['m', 1366, 850], ['t', 390, 844]].map(async ([ad, w, h]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), hata = [];
  p.on('pageerror', e => hata.push(e.message)); p.on('console', m => m.type() === 'error' && hata.push(m.text()));
  await p.goto(pathToFileURL(path.resolve('rapor/oynanis.html')).href); await p.evaluate(() => document.fonts.ready);
  const r = { ad, tasma: await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), kirik: await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.querySelector(a.getAttribute('href'))).length) };
  await p.click('.nokta >> nth=4'); await p.keyboard.type('pusuya yatıyorum'); await p.click('.nokta >> nth=0'); r.cumle = await p.inputValue('#h-yaz'); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${c}/${ad}0.png` });
  await p.click('#t-yer'); await p.click('#t-at'); r.tur = await p.textContent('#t-gun'); await p.click('#k-1'); r.krt = await p.textContent('#k-ad');
  await p.check('#c-canta'); const koy = async (a, x, y) => { await p.click(`#c-liste button:has-text("${a}")`); await p.click(`[aria-label="Boş kare, satır ${y}, sütun ${x}"]`); };
  await koy('Savaş baltası', 3, 1); await koy('Kamp takımı', 1, 4); r.sigmaz = (await koy('Kalkan', 4, 4), await p.textContent('#c-not')); await koy('Kalkan', 3, 4); await p.click('#c-liste button:has-text("İp")'); await p.click('#c-don'); await p.click('[aria-label="Boş kare, satır 2, sütun 2"]'); r.yuk = await p.textContent('#c-yuk');
  for (const [i, s] of ['#tur', '#d-tur', '#zar', '#d-krt', '#uzman', '#d-cnt', '#kamp', '#dunya', '#fikir', '#secim'].entries()) { await p.evaluate(s => document.querySelector(s).scrollIntoView(), s); await p.screenshot({ path: `${c}/${ad}${i + 1}.png` }); }
  await p.click('#s-fav'); r.sec = await p.textContent('#s-dur'); await p.reload(); r.hatirla = await p.textContent('#s-dur'); await p.uncheck('#c-canta').catch(() => {}); console.log(JSON.stringify({ ...r, hata }));
})); await b.close();
