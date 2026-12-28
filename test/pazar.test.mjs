import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { halk, fiyatBul, olumKini, dertGunu } from '../oyun/yasayan.mjs';
import { yerUret } from '../oyun/dunya.mjs';
import { ekle } from '../oyun/dil.mjs';
import { DUKKANLAR } from '../oyun/parcalar.mjs';
import { niyetOku } from '../oyun/niyet.mjs';
import { niyetMetni, belirtme, ustaBilgisi, adGeciyor } from '../oyun/bilgi.mjs';
import { istemKur, kuralliUsta } from '../oyun/usta.mjs';

const form = { ad: 'Bora', irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } };
const kucuk = (s) => s.toLocaleLowerCase('tr');
// Açık dükkânı olan bir yerleşim; sahibi meydanda
function kur(tohum = 'pazar') {
  const kayit = Masa.yeni({ tohum }), m = new Masa(kayit, { hiz: 0 });
  for (let x = 1; ; x++) if (['kasaba', 'sehir'].includes(yerUret(kayit.tohum, x, 0, 3).tur)) { kayit.konum = `${x},0`; break; }
  const id = m.karakterEkle(form, 's').id, y = m.yer(), d = y.dukkanlar[0], q = halk(y).find((x) => x.id === d.sahip);
  if (!y.kisiler.includes(q)) { y.uzakta = y.uzakta.filter((x) => x !== q); y.kisiler.push(q); }
  const p = m.oyuncu(id); p.altin = 999;
  return { m, k: kayit, y, d, q, p, id };
}
const cumleler = (q, fiyat, mal) => [`${ekle(q.ad.split(' ')[0], 'den')} ${fiyat} altına ${mal} almak istiyorum`, `${ekle(q.ad.split(' ')[0], 'e')} ${fiyat} altın verip ${mal} alırım`, `${mal} ne kadar, bir tane ver`, `${mal} satın alıyorum`];

test('bütün dükkân malları: satın alma cümlesi saldırı, beceri zarı ya da hırsızlık olmaz', () => {
  const { m, d, q, p } = kur();
  const kotu = [];
  for (const [ad, , fiyat] of DUKKANLAR.flatMap((x) => x.mal)) {
    d.mal = [{ ad, tur: 'diger', fiyat, adet: 3 }];
    for (const eylem of cumleler(q, fiyat, kucuk(ad))) {
      const h = { eylem, soz: '' };
      const r = m.serbestHamle(p, h) ?? null;
      const c = kuralliUsta(m, { oyuncu: p, eylem });
      if (r || (h.zar && h.zar.yuz !== 10) || h.zar?.vurus || niyetOku(niyetMetni(m, eylem)).saldiri || !c.olaylar.some((o) => o.tur === 'satin_al' && o.mal === ad)) kotu.push(`${eylem} -> ${JSON.stringify(h.zar)} ${c.anlati}`);
    }
  }
  assert.deepEqual(kotu, []);
});

test('satılmayan ya da biten mal da saldırı sayılmaz; kelle ve hırsızlık sözleri yerinde', () => {
  const { m, d, q, p } = kur();
  d.mal = [{ ad: 'Kelle çorbası', tur: 'yiyecek', fiyat: 3, adet: 0 }];
  const ad = q.ad.split(' ')[0];
  for (const eylem of [`${ekle(ad, 'den')} kelle çorbası almak istiyorum`, `${ekle(ad, 'den')} ateş tozu alırım`]) {
    const h = { eylem, soz: '' }; m.serbestHamle(p, h);
    assert.ok(!h.zar?.vurus, eylem);
  }
  for (const eylem of [`${ekle(ad, 'in')} kellesini alırım`, `${ekle(ad, 'in')} kellesini keserim`]) {
    const h = { eylem, soz: '' }; m.serbestHamle(p, h);
    assert.ok(h.zar?.vurus, eylem);
  }
  d.mal = [{ ad: 'Fıçı', tur: 'diger', fiyat: 7, adet: 2 }, { ad: 'Kelle çorbası', tur: 'yiyecek', fiyat: 3, adet: 2 }];
  for (const eylem of ['fıçı çalarım', 'parasını vermeden fıçı alırım', 'kelle çorbası çalarım', 'fıçıyı gizlice alırım', `${ekle(ad, 'den')} fıçı aşırırım`]) {
    const h = { eylem, soz: '' }; m.serbestHamle(p, h);
    assert.equal(h.zar?.yuz, 20, eylem); assert.equal(h.zar.is, 'gizli', eylem); assert.ok(!h.zar.vurus);
  }
});

test('yapay zekâ usta saldırı dese de alışverişten dövüş çıkmaz', async () => {
  const { m, k, q, d, id } = kur();
  d.mal = [{ ad: 'Kelle çorbası', tur: 'yiyecek', fiyat: 3, adet: 2 }];
  m.yz = { acik: true };
  m.ustayaSor = async () => ({ yz: true, anlati: 'Kaşık sesi duyuluyor.', replikler: [], olaylar: [{ tur: 'kisi_saldirir', kisi: q.id }], karar: 'saldiri', saldiri: q.id });
  await m.eylem(id, `${ekle(q.ad.split(' ')[0], 'den')} 3 altına kelle çorbası almak istiyorum`);
  if (k.tur.hamle[id]?.durum === 'zar') await m.zar(id);
  assert.ok(!k.savas);
});

test('40 tohumda satın alma: altın düşer, eşya gelir, beceri zarı yok', async () => {
  for (let i = 0; i < 44; i++) {
    const { m, k, d, q, p, id } = kur(`al${i}`), mal = d.mal.find((x) => x.adet > 0), fiyat = fiyatBul(k, mal), n = k.gunluk.length, once = p.esya.length;
    await m.eylem(id, cumleler(q, fiyat, kucuk(mal.ad))[i % 4]);
    if (k.tur.hamle[id]?.durum === 'zar') await m.zar(id);
    const yeni = k.gunluk.slice(n);
    assert.ok(yeni.some((g) => g.tur === 'sistem' && g.metin === `Bora ${fiyat} altına aldı: ${mal.ad}.`), yeni.map((g) => g.metin).join(' | '));
    assert.ok(p.esya.length > once && p.esya.includes(mal.ad));
    assert.ok(yeni.filter((g) => g.tur === 'zar').every((g) => /Şans/.test(g.metin)));
    assert.ok(!k.savas);
  }
});

test('zam varken görünüm, ustanın listesi ve kesilen fiyat aynı', async () => {
  const { m, k, y, d, q, p, id } = kur();
  d.mal = [{ ad: 'Fıçı', tur: 'diger', fiyat: 10, adet: 2 }]; k.fiyat = 130;
  assert.equal(m.gorunum().yer.dukkanlar.find((x) => x.id === d.id).mal[0].fiyat, 13);
  assert.match(ustaBilgisi(m), /Fıçı 13/);
  assert.ok(!istemKur(m, 'x').includes('pahalı'));
  k.surum = 2; assert.ok(istemKur(m, 'x').includes('yüzde 30 pahalı')); k.surum = 3;
  await m.eylem(id, `${ekle(q.ad.split(' ')[0], 'den')} 13 altına fıçı almak istiyorum`);
  if (k.tur.hamle[id]?.durum === 'zar') await m.zar(id);
  assert.ok(k.gunluk.some((g) => g.metin === 'Bora 13 altına aldı: Fıçı.'));
  assert.ok(y && p);
});

test('sohbetlerde kendi adı replikte geçmez, ".." çıkmaz, aynı söz art arda gelmez, hafıza sözü düzgün', () => {
  for (let i = 0; i < 32; i++) {
    const { m, k, y, p } = kur(`soh${i}`);
    for (const q of y.kisiler) {
      let onceki = '';
      for (let j = 0; j < 4; j++) {
        k.sayac++;
        const c = kuralliUsta(m, { oyuncu: p, eylem: `${q.ad.split(' ')[0]} ile konuşurum` });
        const metin = [c.anlati, ...c.replikler.map((r) => r.soz)].join(' ');
        assert.doesNotMatch(metin, /(?<!\.)\.\.(?!\.)|undefined|null|[{}]|Meydanda bilmeyen/);
        for (const r of c.replikler) { const s = halk(y).find((x) => x.ad === r.kim); if (s) assert.ok(!adGeciyor(r.soz, s), `${r.kim}: ${r.soz}`); }
        const istek = q.istek?.replace(/[.\s]+$/, '');
        const anlatti = !!istek && c.anlati.includes(istek);
        assert.ok(!(anlatti && onceki === 'istek'), c.anlati);
        onceki = anlatti ? 'istek' : '';
      }
      const c = kuralliUsta(m, { oyuncu: p, eylem: `${q.ad.split(' ')[0]} adlı kişiyi ikna ederim`, zar: { dogal: 15, basari: true }, sonuc: 'basarili' });
      for (const o of c.olaylar) m.uygula(o);
      for (const s of q.hafiza) { assert.ok(s.length > 10 && s.includes('Bora'), s); assert.doesNotMatch(s, /undefined|null|\.\./); }
    }
  }
});

test('bilinen derdi ikna yeniden vermez; "yeni bir şey öğrendi" yalnız yeniyse çıkar', () => {
  const { m, k, p, q } = kur();
  q.anlatti = [q.dert]; p.hakkinda = [];
  const gorulen = new Set();
  for (let i = 0; i < 8; i++) {
    k.sayac++;
    const c = kuralliUsta(m, { oyuncu: p, eylem: `${q.ad.split(' ')[0]} adlı kişiyi ikna ederim`, zar: { dogal: 15, basari: true }, sonuc: 'basarili' });
    for (const o of c.olaylar.filter((x) => x.tur === 'sir')) { assert.notEqual(o.metin, `${q.ad}: ${q.dert}`); assert.ok(!gorulen.has(o.metin), o.metin); gorulen.add(o.metin); m.uygula(o); }
  }
  const say = () => k.gunluk.filter((g) => /yeni bir şey öğrendi/.test(g.metin)).length, n = say();
  m.uygula({ tur: 'sir', kim: p.id, metin: 'deneme' }); m.uygula({ tur: 'sir', kim: p.id, metin: 'deneme' });
  assert.equal(say(), n + 1);
});

test('ölen kişinin derdi biter ve ilerlemez; dertten ölüm öteki derdi de kapatır', () => {
  const { m, k, y, q } = kur();
  const diger = y.kisiler.find((x) => x !== q);
  y.dertler = [{ id: 'd1', kim: [q.id], metin: 'a', asamalar: ['Bir.', 'İki.'], asama: 0, sonuclar: [] }];
  olumKini(y, { id: q.id, ad: q.ad }, 'Bora');
  for (let i = 0; i < 20; i++) { k.gun++; dertGunu(m); }
  assert.ok(y.dertler[0].bitti); assert.equal(y.dertler[0].asama, 0);
  y.dertler = [{ id: 'd2', kim: [diger.id], metin: 'b', asamalar: ['Öldü.', 'Sonra.'], asama: 0, sonuclar: [{ olen: diger.id }] }, { id: 'd3', kim: [diger.id], metin: 'c', asamalar: ['Üç.'], asama: 0 }];
  k.konum = '999,999';
  y.gorulduGun = k.gun;
  for (let i = 0; i < 6; i++) { k.gun++; y.gorulduGun = k.gun; dertGunu(m); if (y.dertler[0].asama) break; }
  assert.equal(y.dertler[1].bitti, true);
});

test('ekler: Zülal\'i ve cins isimde kesmesiz belirtme', () => {
  assert.equal(ekle('Zülal', 'i'), "Zülal'i");
  for (const [ad, b] of [['Fıçı', 'fıçıyı'], ['Diş ağrısı karanfili', 'diş ağrısı karanfilini'], ['Döşek (bir gece)', 'döşeği'], ['Tütsülenmiş but', 'tütsülenmiş budu'], ['Sadak', 'sadağı'], ['Bir avuç çivi', 'bir avuç çiviyi'], ['Nal takımı', 'nal takımını'], ['Güveç', 'güveci']]) assert.equal(belirtme(ad), b);
});

// Sahte yapay zekâ usta satin_al olayı yazar; dükkân adını ne kadar bozuk yazarsa yazsın
async function ustaSatar(dukkan, { mal = 'tek eldiven', surum, adet = 1, altin = 999, ikinci = false, ikinciAcik = true } = {}) {
  const { m, k, y, d, q, p } = kur();
  if (surum) k.surum = surum;
  d.id = 'dk3-rehinci'; d.ad = 'Paslı Terazi'; d.mal = [{ ad: 'Tek Eldiven', tur: 'diger', fiyat: 4, adet }];
  const oteki = halk(y).find((x) => x !== q);
  y.kisiler = y.kisiler.filter((x) => x !== oteki); y.uzakta = y.uzakta.filter((x) => x !== oteki); (ikinciAcik ? y.kisiler : y.uzakta).push(oteki);
  y.dukkanlar = [d, { id: 'dk4-attar', ad: 'Kuru Dal', tur: 'attar', sahip: oteki.id, mal: ikinci ? structuredClone(d.mal) : [] }];
  k.usta = { id: 'sahte', model: 'x' };
  const yaz = typeof dukkan === 'function' ? dukkan(q) : dukkan;
  m.sor = async () => JSON.stringify({ karar: 'oldu', anlati: 'Satıcı uzatır.', olaylar: [{ tur: 'satin_al', kim: p.id, dukkan: yaz, mal }] });
  p.altin = altin; const once = p.esya.length, n = k.gunluk.at(-1).n;
  await m.ustayaSor({ oyuncu: p, eylem: 'tezgâha bakarım', metin: 'x' });
  return { aldi: p.esya.length > once, p, d, gunluk: k.gunluk.filter((g) => g.n > n).map((g) => g.metin).join('\n') };
}

test('dükkân kısa id, son parça, dükkân adı, satıcı adı ya da tek satan olarak bulunur', async () => {
  for (const yazilan of ['dk3-rehinci', 'dk3', 'Rehinci', 'PASLI TERAZİ', (q) => q.id, (q) => q.ad, (q) => q.ad.split(' ')[0], 'dk9', '']) {
    const r = await ustaSatar(yazilan);
    assert.ok(r.aldi, `${yazilan}: ${r.gunluk}`); assert.equal(r.p.altin, 995); assert.equal(r.d.mal[0].adet, 0);
  }
  assert.ok((await ustaSatar('dk9', { ikinci: true, ikinciAcik: false })).aldi);
});

test('belirsiz aday reddedilir; stok, altın ve sürüm 2 aynı', async () => {
  const belirsiz = await ustaSatar('dk9', { ikinci: true });
  assert.ok(!belirsiz.aldi); assert.match(belirsiz.gunluk, /burada öyle bir dükkân yok/);
  assert.match((await ustaSatar('dk3', { adet: 0 })).gunluk, /kalmamış/);
  assert.match((await ustaSatar('dk3', { altin: 1 })).gunluk, /parası yetmiyor/);
  assert.match((await ustaSatar('dk3', { mal: 'Kılıç' })).gunluk, /bunu satmıyor/);
  assert.ok(!(await ustaSatar('dk3', { surum: 2 })).aldi);
});

// Sahte usta satin_al yerine altin + esya yazar
async function kestirme({ altin = -4, adet = 1, stok = 3, para = 20, surum, eylem, ek = [] } = {}) {
  const { m, k, y, d, q, p } = kur();
  if (surum) k.surum = surum;
  d.mal = [{ ad: 'Tek eldiven', tur: 'diger', fiyat: 4, adet: stok }];
  y.dukkanlar = [d]; k.usta = { id: 'sahte', model: 'x' }; p.altin = para;
  const olaylar = [...(altin ? [{ tur: 'altin', kim: p.id, miktar: altin }] : []), { tur: 'esya', kim: p.id, ad: 'Tek Eldiven', adet }, ...ek];
  m.sor = async () => JSON.stringify({ karar: 'oldu', anlati: 'Satıcı uzatır.', olaylar });
  const n = k.gunluk.at(-1).n, soz = eylem ?? `${ekle(q.ad.split(' ')[0], 'den')} 1 altına tek eldiven almak istiyorum`;
  await m.ustayaSor({ oyuncu: p, eylem: soz, metin: soz });
  return { m, p, d, para: p.altin, stok: d.mal[0].adet, eldiven: p.esya.filter((e) => /eldiven/i.test(e)).length, gunluk: k.gunluk.filter((g) => g.n > n).map((g) => g.metin).join('\n') };
}

test('ustanın altin + esya kestirmesi satışa çevrilir: stok düşer, fiyat oyunun', async () => {
  const sonuc = (r) => [r.para, r.stok, r.eldiven];
  assert.deepEqual(sonuc(await kestirme()), [16, 2, 1]);
  assert.deepEqual(sonuc(await kestirme({ altin: -1 })), [19, 2, 1]);       // pazarlık
  assert.deepEqual(sonuc(await kestirme({ altin: 0 })), [20, 2, 1]);        // hediye
  assert.deepEqual(sonuc(await kestirme({ altin: -8, adet: 2 })), [12, 1, 2]);
  assert.deepEqual(sonuc(await kestirme({ altin: -2, adet: 2 })), [18, 1, 2]);
  const fakir = await kestirme({ para: 2 });
  assert.deepEqual(sonuc(fakir), [2, 3, 0]); assert.match(fakir.gunluk, /parası yetmiyor/);
  assert.deepEqual(sonuc(await kestirme({ eylem: 'Eldivene bakarım' })), [16, 3, 1]);       // alışveriş değil
  assert.deepEqual(sonuc(await kestirme({ surum: 2 })), [16, 3, 1]);
  const rusvet = await kestirme({ ek: [{ tur: 'altin', miktar: -3 }] });
  assert.deepEqual(sonuc(rusvet), [13, 2, 1]);
});

test('turda iki alıcı karışmaz', async () => {
  const { m, k, y, d, q, p } = kur();
  const p2 = m.oyuncu(m.karakterEkle({ ...form, ad: 'Cem' }, 't').id);
  d.mal = [{ ad: 'Tek eldiven', tur: 'diger', fiyat: 4, adet: 3 }]; y.dukkanlar = [d]; k.usta = { id: 'sahte', model: 'x' }; p.altin = p2.altin = 20;
  m.sor = async () => JSON.stringify({ karar: 'oldu', anlati: 'Satıcı uzatır.', olaylar: [{ tur: 'altin', kim: p2.id, miktar: -4 }, { tur: 'esya', kim: p2.id, ad: 'eldiven' }, { tur: 'altin', kim: p.id, miktar: -4 }, { tur: 'esya', kim: p.id, ad: 'Tuz kesesi' }] });
  const al = `${ekle(q.ad.split(' ')[0], 'den')} tek eldiven almak istiyorum`;
  const hamleler = [{ oyuncu: p, eylem: 'etrafa bakarım', soz: '' }, { oyuncu: p2, eylem: al, soz: '' }];
  await m.ustayaSor({ oyuncu: p, eylem: hamleler.map((h) => h.eylem).join(' '), hamleler, metin: 'x' });
  assert.deepEqual([p.altin, p2.altin, d.mal[0].adet], [16, 16, 2]);
  assert.ok(p.esya.includes('Tuz kesesi') && p2.esya.includes('Tek eldiven') && !p.esya.includes('Tek eldiven'));
});

test('esya adet: yaşayan dünyada o kadar girer, sınır 24; sürüm 1 ve 2 tek koyar', () => {
  for (const [surum, beklenen] of [[undefined, [3, 1, 24]], [2, [1, 1, 23]], [1, [1, 1, 23]]]) {
    const { m, k, p } = kur(); if (surum) k.surum = surum;
    const ver = (ad, adet) => { m.uygula({ tur: 'esya', kim: p.id, ad, adet }); return p.esya.filter((e) => e === ad).length; };
    p.esya = [];
    const uc = ver('Ok', 3), bir = ver('Mum', undefined);
    p.esya = Array(22).fill('Taş'); ver('Taş', 99);
    assert.deepEqual([uc, bir, p.esya.length], beklenen, `sürüm ${surum ?? 3}`);
  }
});
