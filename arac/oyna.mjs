// Uçtan uca deneme: iki tarayıcı, iki oyuncu; aynı turda yazar, zar atar, dövüşürler. node arac/oyna.mjs
// (sunucuyu kendi açar, kayıtları geçici klasörde tutar, usta hep yapay zekâsız)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { hazirDovus } from './hazir.mjs';
const PORT = Number(process.env.PORT) || 4877, kls = mkdtempSync(join(tmpdir(), 'dnd-oyna-')), K = `http://localhost:${PORT}`; mkdirSync('ekran', { recursive: true });
const dv = await hazirDovus(kls);
const c = spawn(process.execPath, ['sunucu.mjs'], { env: { ...process.env, PORT, DND_KAYIT: kls }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((r) => c.stdout.once('data', r));
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });

let kaldi = 0, hata = 0; const bek = (ms) => new Promise((r) => setTimeout(r, ms));
const denet = (ad, kosul, ek = '') => { if (!kosul) kaldi++; console.log(kosul ? 'GEÇTİ' : 'KALDI', ad, kosul ? '' : ek); return !!kosul; };
const sayfa = async (b, ad) => { const s = await b.newPage(); s.on('console', (m) => { if (['error', 'warning'].includes(m.type())) { hata++; console.log(ad, m.text().slice(0, 300)); } }); s.on('pageerror', (e) => { hata++; console.log(ad, 'HATA', e.stack.slice(0, 400)); }); return s; };
const tik = (s, ad) => s.getByRole('button', { name: ad }).first().click({ timeout: 15000 });
const metin = (s, k) => s.locator(k).allInnerTexts().then((l) => l.join(' | ').replace(/\s+/g, ' ')).catch(() => '');
const usta = (s) => s.locator('#satirlar .usta').count();
// Sunucu boşta ve gönderilen ileti cevaplanmış olsun
const sakinle = async (s) => { await bek(300); await s.waitForFunction(() => !document.querySelector('#eylem .dusun') && !document.querySelector('#eylem.bekle'), null, { timeout: 60000 }); await bek(300); };
const durum = (s, ad) => s.evaluate((ad) => [...document.querySelectorAll('#sira li')].find((l) => l.querySelector('b')?.textContent === ad)?.querySelector('small').textContent ?? '', ad);
const durumBekle = (s, ad, d) => s.waitForFunction(([ad, d]) => [...document.querySelectorAll('#sira li')].some((l) => l.querySelector('b')?.textContent === ad && l.querySelector('small').textContent === d), [ad, d], { timeout: 15000 }).then(() => true, () => false);
const kur = async (s, ad, irk, sinif) => { await s.getByLabel('Ad', { exact: true }).fill(ad); await tik(s, irk); await tik(s, 'Devam'); await tik(s, sinif); await tik(s, 'Devam'); await bek(200); await tik(s, 'Devam'); await tik(s, 'Devam'); await s.getByLabel('Geçmişin').fill('Tuz kervanlarında büyüdü, bir gece hepsi kayboldu.'); await s.getByLabel('Ne istiyorsun?').fill('Kayıp kervanı bulmak'); await tik(s, 'Masaya otur'); };
const yaz = async (s, soz, eylem) => { await s.locator('#yaz .soz input').fill(soz); await s.locator('#yaz .eylem input').fill(eylem); await s.locator('#yaz .gonder').click(); await sakinle(s); };
// İki sekmede bekleyen zarlar atılır, anlatı bitene kadar beklenir
const zarlar = async (...l) => { for (let i = 0; i < 4; i++) { let atildi = false; for (const s of l) { const z = s.getByRole('button', { name: 'Zarı at' }); if (await z.isVisible()) { await z.click(); await sakinle(s); atildi = true; } } if (!atildi) break; } await bek(3000); for (const s of l) await sakinle(s); };
const dovusteMi = (s) => s.locator('.dizi.bolgeler').count();

const bA = await t.newContext({ viewport: { width: 1366, height: 768 } }), bB = await t.newContext({ viewport: { width: 1280, height: 720 } });
try {
  const a = await sayfa(bA, 'A'); await a.goto(K); await tik(a, 'Yeni masa kur');
  await kur(a, 'Ferit', 'İnsan', 'Savaşçı'); await a.getByText('Oyuna başla').waitFor();
  await tik(a, 'Ustayı seç'); await a.locator('#kutu .satir button', { hasText: 'Yapay zekâsız' }).click({ timeout: 40000 }); await bek(500);
  let b = await sayfa(bB, 'B'); await b.goto(a.url()); await kur(b, 'Mira', 'Elf', 'Büyücü'); await b.getByText('Oyuna başla').waitFor();
  await tik(a, 'Oyuna başla'); await a.locator('#satirlar .usta').first().waitFor({ timeout: 90000 }); await sakinle(a); await sakinle(b);
  denet('sıra çubuğunda iki oyuncu (A, B)', (await a.locator('#sira li').count()) === 2 && (await b.locator('#sira li').count()) === 2, await metin(a, '#sira li'));

  // ---- aynı tur: B yazarken A gönderir, B'nin odağı ve metni bozulmaz ----
  const once = await usta(a), taslak = 'Hancıyı yardım etmesi için ikna';
  await b.locator('#yaz .eylem input').click(); await b.keyboard.type(taslak);
  await yaz(a, 'Sessiz olun', 'Kapının yanında pusu kuruyorum');
  await durumBekle(b, 'Ferit', 'zar bekliyor'); await bek(400);
  const odak = await b.evaluate(() => [!!document.activeElement?.closest('.eylem'), document.activeElement?.value]);
  denet('B yazarken odak ve metin korundu', odak[0] && odak[1] === taslak, JSON.stringify(odak));
  denet('"pusu kuruyorum" zar kutusu çıkardı', await a.locator('.zarkutu .zarat').isVisible(), await metin(a, '#eylem'));
  denet('iki sekmede Ferit "zar bekliyor"', (await durum(a, 'Ferit')) === 'zar bekliyor' && (await durum(b, 'Ferit')) === 'zar bekliyor', `${await durum(a, 'Ferit')} / ${await durum(b, 'Ferit')}`);

  // ---- reddedilen taslak silinmez (ileti yabancı karakter adıyla gider, sunucu geri çevirir) ----
  await b.evaluate(() => { const asil = WebSocket.prototype.send; WebSocket.prototype.send = function (v) { WebSocket.prototype.send = asil; asil.call(this, v.replace(/"pid":"[^"]+"/, '"pid":"oyok"')); }; });
  await b.locator('#yaz .gonder').click(); await b.locator('#uyari').getByText('senin değil').waitFor({ timeout: 8000 }).catch(() => {}); await bek(300);
  denet('reddedilen taslak duruyor', (await b.locator('#yaz .eylem input').inputValue()) === taslak, await metin(b, '#uyari'));

  // ---- Vazgeç ve yeniden yazma ----
  await tik(a, 'Vazgeç'); await sakinle(a);
  denet('Vazgeç: kutular geri geldi, durum "yazıyor"', await a.locator('#yaz').isVisible() && await durumBekle(b, 'Ferit', 'yazıyor'), await durum(b, 'Ferit'));
  await yaz(a, 'Sessiz olun', 'Kapının yanında pusu kuruyorum');
  await b.locator('#yaz .soz input').fill('Bize yardım et'); await b.locator('#yaz .gonder').click(); await sakinle(b);
  denet('kabul edilen taslak silindi (B)', (await b.locator('#yaz .eylem input').inputValue()) === '');
  denet('herkes hazır olmadan anlatı gelmedi', (await usta(a)) === once, `${once} -> ${await usta(a)}`);
  await zarlar(a, b);
  denet('günlüğe TEK usta anlatısı (A, B)', (await usta(a)) === once + 1 && (await usta(b)) === once + 1, `${once} -> ${await usta(a)} / ${await usta(b)}\n${(await metin(a, '#satirlar > *')).slice(-900)}`);
  const soz = await a.locator('#satirlar .oyuncu.soyler').last().innerText(), yapar = a.locator('#satirlar .oyuncu.yapar').last();
  denet('söz tırnaklı', /“.+”/.test(soz), soz);
  denet('eylem italik', (await yapar.evaluate((e) => getComputedStyle(e).fontStyle)) === 'italic', await yapar.innerText());

  // ---- kopan oyuncu ----
  if (await a.locator('#yaz').isVisible()) {
    await b.close(); const dg = a.getByRole('button', { name: 'Mira olmadan devam' });
    if (denet('B kapanınca "olmadan devam" çıktı', await dg.waitFor({ timeout: 8000 }).then(() => true, () => false), await metin(a, '#eylem'))) {
      denet('sırada "bağlı değil"', (await durum(a, 'Mira')) === 'bağlı değil', await durum(a, 'Mira'));
      const once3 = await usta(a); await dg.click(); await sakinle(a);
      const sv = a.locator('.dizi button', { hasText: 'Savun' }); if (await sv.count()) { await sv.click(); await sakinle(a); } else await yaz(a, '', 'Etrafı dikkatle süzerim');
      await zarlar(a);
      denet('onsuz tur işlendi', (await usta(a)) > once3, await metin(a, '#eylem'));
      b = await sayfa(bB, 'B'); await b.goto(a.url()); await b.locator('#eylem .ustk *').first().waitFor(); await sakinle(b);
      denet('dönünce yeniden bekleniyor', await durumBekle(a, 'Mira', 'yazıyor'), await metin(a, '#sira li'));
    }
  } else console.log('ATLANDI kopma: A yazamıyor', await metin(a, '#eylem'));

  // ---- Boş geç ----
  const bg = a.getByRole('button', { name: 'Boş geç' }); if (await bg.count() && await b.locator('#yaz').isVisible()) { await bg.click(); await sakinle(a); denet('Boş geç "pas" yazdı', await durumBekle(b, 'Ferit', 'pas'), await metin(b, '#sira li')); }
  // ---- saldırıyla dövüş ----
  // yapay zekâsız ustada tek vuruş adamı indirebilir, o yüzden her turda sıradaki kişiye saldırılır
  const adlar = (await a.locator('.etiket:not(.o)').allInnerTexts()).map((q) => q.split('\n')[0]);
  for (let i = 0; i < 5 && !(await dovusteMi(a)); i++) {
    const kime = adlar[i % adlar.length];
    if (await a.locator('#yaz').isVisible()) await yaz(a, '', `Kılıcımla ${kime} adlı kişiye saldırıyorum`);
    if (!(await dovusteMi(b)) && await b.locator('#yaz').isVisible()) await yaz(b, '', `Ben de asamla ${kime} adlı kişiye saldırıyorum`);
    await zarlar(a, b);
  }
  if (denet('saldırıyla dövüş başladı', await dovusteMi(a), (await metin(a, '#satirlar > *')).slice(-900))) {
    const once2 = await usta(a); await a.locator('.dizi:not(.bolgeler) button', { hasText: 'hasar' }).first().click(); await sakinle(a);
    denet('dövüş düğmesi hamle yazdı', (await a.locator('.zarkutu').count()) > 0, await metin(a, '#eylem'));
    const sv = b.locator('.dizi button', { hasText: 'Savun' }); if (await sv.count()) { await sv.click(); await sakinle(b); }
    await zarlar(a, b);
    denet('dövüş turu işlendi', (await usta(a)) > once2, (await metin(a, '#satirlar > *')).slice(-500));
  }

  // ---- bölge değişimi: saldırı yürütmüş ya da dövüş bitmiş olabileceği için hazır bir dövüş kaydında ----
  const bD = await t.newContext({ viewport: { width: 1366, height: 768 } }); await bD.addInitScript(([k, e, kd]) => { localStorage.setItem('sahip', k); localStorage.setItem('ev-' + kd, e); }, [dv.sahip, dv.kayit.ev, dv.kayit.kod]);
  const d = await sayfa(bD, 'D'); await d.goto(`${K}/#${dv.kayit.kod}`); await d.locator('.bolgeler button.secili').waitFor({ timeout: 20000 });
  const gec = d.locator('.bolgeler button:not([disabled]):not(.secili)').first(), yer = await gec.evaluate((e) => e.firstChild.textContent); await gec.click(); await sakinle(d);
  denet('bölge değişti', (await d.locator('.bolgeler button.secili').innerText()).startsWith(yer), await metin(d, '.bolgeler'));
  denet('konsol hatası sıfır', hata === 0, `${hata} tane`);
} catch (e) { kaldi++; console.log('DURDU', e.message.slice(0, 600), e.stack.split('\n').filter((q) => q.includes('oyna.mjs')).join(' ')); let i = 0; for (const x of t.contexts()) for (const s of x.pages()) await s.screenshot({ path: `ekran/o_hata${i++}.png` }).catch(() => {}); }
console.log(kaldi ? `${kaldi} KALDI` : 'HEPSİ GEÇTİ');
await t.close(); c.kill(); await bek(300); rmSync(kls, { recursive: true, force: true }); process.exit(kaldi ? 1 : 0);
