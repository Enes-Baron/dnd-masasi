import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { yerUret } from '../oyun/dunya.mjs';
import { YASAYAN_KURAL } from '../oyun/bilgi.mjs';

const form = (ad) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } });
function kur(tohum) {
  const kayit = Masa.yeni({ tohum }), m = new Masa(kayit, { hiz: 0 });
  for (let x = 1; ; x++) if (['koy', 'kasaba', 'sehir'].includes(yerUret(tohum, x, 0, 3).tur)) { kayit.konum = `${x},0`; break; }
  const p = m.oyuncu(m.karakterEkle(form('Bora'), 's').id);
  kayit.usta = { id: 'ollama', model: 'x' }; kayit.saat = 12;
  return { m, p, k: kayit, y: m.yer() };
}
// sahte usta: cevaplar sırayla verilir, sonuncusu yinelenir
function usta(m, ...cevaplar) {
  const istemler = [];
  m.sor = async (_i, _m, istem) => { istemler.push(istem); return JSON.stringify({ karar: 'oldu', replikler: [], olaylar: [], ...cevaplar[Math.min(istemler.length, cevaplar.length) - 1] }); };
  return istemler;
}
const hamle = (p, eylem, ek = {}) => ({ oyuncu: p, eylem, soz: '', sonuc: null, satirlar: [], ...ek });
const sorul = (m, h) => m.ustayaSor({ metin: m.hamleMetni(h), oyuncu: h.oyuncu, hamleler: [h] });

test('bilgi sorusu başarılıysa cevap bu turda istenir, başarısızsa istenmez', () => {
  const { m, p } = kur('emir');
  for (const e of ['borcun ne kadar kime borçlusun diye sorarım', 'borç defterine bak', 'mektubu okurum']) assert.match(m.hamleMetni(hamle(p, e)), /CEVAP BU TURDA VERİLİR/, e);
  assert.doesNotMatch(m.hamleMetni(hamle(p, 'borç defterine bak', { sonuc: 'basarisiz' })), /CEVAP BU TURDA/);
  assert.doesNotMatch(m.hamleMetni(hamle(p, 'kapıyı açarım')), /CEVAP BU TURDA/);
});
test('karalanmış belge bir kez geri çevrilir, ikinci kusurlu cevap da kabul edilir', async () => {
  const { m, p, k } = kur('karali'), istemler = usta(m, { anlati: 'Miktarın üstü mürekkeple karalanmış.' });
  await sorul(m, hamle(p, 'borç defterine bak'));
  assert.equal(istemler.length, 2); assert.match(istemler[1], /İLK CEVABIN GERİ ÇEVRİLDİ: Okuma tuttu/);
  assert.ok(k.gunluk.some((g) => g.tur === 'usta' && /karalanmış/.test(g.metin)));
});
test('miktar sorusunda sayı ya da bilmiyorum yoksa geri çevrilir', async () => {
  for (const [anlati, kez] of [['Senette yazan miktarı elime vermeden söylemem.', 2], ['Borç kırk gümüş.', 1], ['Bunu bilmiyorum, muhtar bilir.', 1]]) {
    const { m, p } = kur('miktar'), istemler = usta(m, { anlati });
    await sorul(m, hamle(p, 'borcun ne kadar diye sorarım'));
    assert.equal(istemler.length, kez, anlati);
  }
});
test('"birine adını sor" uyanık kasabalıya gider, cevapsız kalırsa geri çevrilir', async () => {
  const { m, p, y, k } = kur('birine'), [a, b] = y.kisiler;
  a.rutin = [{ bas: 0, son: 24, nerede: 'ev', is: 'uyuyor' }]; b.rutin = []; m.kisiKayitlari(); b.tanindi = false;
  const r = m.hedefi('birine adını sor', '');
  assert.equal(r.hedef, b); assert.ok(r.herhangi);
  assert.equal(m.hedefi(`${a.ad.split(' ')[0]} dışında birine sor`, '').herhangi, undefined);
  const h = hamle(p, 'birine adını sor', { herhangi: b.id });
  assert.ok(m.hamleMetni(h).includes(`muhatabı ${b.ad}`));
  const istemler = usta(m, { anlati: 'Kimse aldırmaz.' }, { anlati: 'Döner.', replikler: [{ kim: b.ad, soz: `Adım ${b.ad}.` }] });
  await sorul(m, h);
  assert.equal(istemler.length, 2); assert.ok(b.tanindi); assert.ok(k.gunluk.some((g) => g.tur === 'replik' && g.kim === b.ad));
});
test('"birine vur" ve sürüm 2 eskisi gibi', () => {
  const { m, y, k } = kur('eski2');
  y.kisiler[0].rutin = [{ bas: 0, son: 24, nerede: 'ev', is: 'uyuyor' }];
  assert.equal(m.hedefi('birine yumruk atarım', '').herhangi, undefined);
  k.surum = 2;
  assert.equal(m.hedefi('birine adını sor', '').herhangi, undefined);
});
test('etrafa bakınca yalnız göz önündekiler sayılır, hayalet köylü önerisi atılır', async () => {
  const { m, p, k, y } = kur('hayalet');
  for (const q of y.kisiler) if (q.rol === 'koylu') q.rol = 'demirci';
  m.kisiKayitlari(); for (const q of y.kisiler) q.tarif = q.tarif.replace(/köylü/g, 'usta');
  y.dusmanlar = [];
  assert.ok(y.kisiler.every((q) => q.is !== 'koylu'));
  assert.match(m.hamleMetni(hamle(p, 'etrafa bak')), /Göz önünde yalnız şunlar var: /);
  usta(m, { anlati: 'Meydan sakin.', oneriler: ['Köylüyle konuş', 'Meydanı gez'] });
  await sorul(m, hamle(p, 'etrafa bak'));
  assert.deepEqual(k.oneriler, ['Meydanı gez']);
  y.kisiler[0].rol = 'koylu'; y.kisiler[0].is = undefined; y.kisiler[0].tarif = 'köylü';
  await sorul(m, hamle(p, 'etrafa bak'));
  assert.deepEqual(k.oneriler, ['Köylüyle konuş', 'Meydanı gez']);
  assert.match(YASAYAN_KURAL, /GÖZ ÖNÜNDE listesinden/);
});
