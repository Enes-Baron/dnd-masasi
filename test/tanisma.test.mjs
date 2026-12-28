import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rolGorunus } from '../web/ortak/gorunus.mjs';
import { ROLLER } from '../web/ortak/katalog.mjs';
import { ozet } from '../web/ortak/tohum.mjs';
import { tarifVer, tarifTemel, adGizle, nesneGizle, tarifleBul, adiGecenler, adiniSorar } from '../oyun/tanisma.mjs';

const kisi = (id, ad, rol, tarif, ek = {}) => ({ id, ad, rol, tohum: id, tarif, ...ek });
const HEPSI = [
  kisi('k1', 'Kâmer Kambur', 'hanci', 'hancı'), kisi('k2', 'Rüstem', 'ozan', 'ozan'), kisi('k3', 'Nazlı', 'katip', 'kâtip'),
  kisi('k4', 'Davut', 'demirci', 'saraç', { is: 'sarac' }), kisi('k5', 'Elif', 'cocuk', 'çocuk'), kisi('k6', 'Orhun', 'tarikat', 'tarikat üyesi'),
  kisi('k7', 'İskender Tek Göz', 'muhafiz', 'kır sakallı muhafız'), kisi('k8', 'Umay', 'rahip', 'rahip'), kisi('k9', 'Salih', 'kadi', 'kadı'),
];

test('görünüş çekilişleri taşınmadan öncekiyle aynı', () => {
  // taşımadan önce insan.js'in rolModel'i ile 564 örnek birebir karşılaştırıldı; bu onun örneklemi
  const l = [];
  for (const id of [...ROLLER.map((r) => r.id), 'yokboyle']) for (let i = 0; i < 6; i++) {
    const t = `t${i * 7919}`, g = rolGorunus(id, t);
    l.push([id, t, g.kadin, g.ten, g.sac, +g.kas.toFixed(6), g.sacTip, g.sakal, g.biyik, +g.boy.toFixed(6)].map(String).join(' '));
  }
  assert.equal(l[0], 'hanci t0 false #f0c8a4 #a8a5a2 1.048888 kel 0 false 1.027501');
  assert.equal(l[40], 'demirci t31676 true #e6b48c #9c5a2c 1.25 kabarik 0 false 1.02834');
  assert.equal(ozet(l.join('\n')), 2309362599);
});

const EKLER = [
  ['Kâmer’in', 'Hancının'], ["Kâmer'in", 'Hancının'], ["Kâmer'e", 'Hancıya'], ["Kâmer'i", 'Hancıyı'], ["Kâmer'de", 'Hancıda'], ["Kâmer'den", 'Hancıdan'],
  ["Kâmer'le", 'Hancıyla'], ["Kâmer'di", 'Hancıydı'], ["Kâmer'miş", 'Hancıymış'], ["Kâmer'dir", 'Hancıdır'], ["Kâmer'inki", 'Hancınınki'], ["Kâmer'ler", 'Hancılar'],
  ["Kâmer Kambur'a", 'Hancıya'], ["Rüstem'e", 'Ozana'], ["Rüstem'in", 'Ozanın'], ["Rüstem'den", 'Ozandan'], ["Rüstem'le", 'Ozanla'], ["Rüstem'deki", 'Ozandaki'],
  ["Nazlı'ya", 'Kâtibe'], ["Nazlı'nın", 'Kâtibin'], ["Nazlı'yı", 'Kâtibi'], ["Nazlı'dan", 'Kâtipten'], ["Nazlı'yla", 'Kâtiple'],
  ["Davut'a", 'Saraca'], ["Davut'un", 'Saracın'], ["Davut'ta", 'Saraçta'], ["Elif'e", 'Çocuğa'], ["Elif'in", 'Çocuğun'], ["Elif'ten", 'Çocuktan'],
  ["Orhun'a", 'Tarikat üyesine'], ["Orhun'un", 'Tarikat üyesinin'], ["Orhun'u", 'Tarikat üyesini'], ["Orhun'da", 'Tarikat üyesinde'], ["Orhun'la", 'Tarikat üyesiyle'],
  ["İskender'e", 'Kır sakallı muhafıza'], ["İskender Tek Göz'ün", 'Kır sakallı muhafızın'], ["Umay'a", 'Rahibe'], ["Salih'in", 'Kadının'], ["Salih'e", 'Kadıya'],
];
test('Türkçe ek tarife uyar', () => {
  for (const [girdi, beklenen] of EKLER) assert.equal(adGizle(girdi, HEPSI), beklenen, girdi);
});

test('ad gizleme: büyük harf, sınırlar, lakap, tanınan', () => {
  assert.equal(adGizle('Kâmer başını kaldırdı. Sonra Rüstem güldü: "İskender nerede?"', HEPSI), 'Hancı başını kaldırdı. Sonra ozan güldü: "Kır sakallı muhafız nerede?"');
  assert.equal(adGizle('Kambur bir adam, Kâmerhan, Tek Göz.', HEPSI), 'Kambur bir adam, Kâmerhan, Tek Göz.');
  assert.equal(adGizle("Hancı Kâmer geldi, sonra hancı Kâmer'e baktı.", HEPSI), 'Hancı geldi, sonra hancıya baktı.');
  const ince = [kisi('a', 'Poyraz', 'hanci', 'ince yapılı hancı')];
  assert.equal(adGizle('Poyraz güldü.\nPoyraz sustu… İşte Poyraz.', ince), 'İnce yapılı hancı güldü.\nİnce yapılı hancı sustu… İşte ince yapılı hancı.');
  const iki = [kisi('a', 'Kâmer Kambur', 'hanci', 'hancı'), kisi('b', 'Kâmer Uzun', 'ozan', 'ozan', { tanindi: true })];
  assert.equal(adGizle('Kâmer, Kâmer Kambur, Kâmer Uzun', iki), 'Kâmer, hancı, Kâmer Uzun'.replace(/^k/, 'K'));
  assert.equal(adGizle('Selma yaşlı. Yaşlı Selma.', [kisi('a', 'Yaşlı Selma', 'nine', 'yaşlı kadın')]), 'Yaşlı kadın yaşlı. Yaşlı kadın.');
});

const cakismasiz = (l) => assert.equal(new Set(l).size, l.length, l.join(' | '));
test('tarif: tek kişi rol adı; aynı roldekiler ayrışır, görünüşle çelişmez, sabittir', () => {
  assert.equal(tarifVer(HEPSI[0], HEPSI, 'd'), 'hancı');
  assert.equal(tarifVer(HEPSI[3], [], 'd'), 'saraç');
  assert.equal(tarifTemel({ rol: 'yokboyle' }), 'yabancı');
  for (let n = 0; n < 20; n++) for (const rol of ['muhafiz', 'ozan', 'rahip', 'cocuk', 'nine', 'kesis']) {
    const l = Array.from({ length: 10 }, (_, i) => ({ id: `${rol}${i}`, ad: 'x', rol, tohum: `${n}|${i}` }));
    for (const k of l) {
      const t = tarifVer(k, l, `d${n}`);
      assert.equal(tarifVer(k, l, `d${n}`), t);
      assert.ok(t !== tarifTemel(k) && !/\d/.test(t), t);
      const g = rolGorunus(rol, k.tohum);
      if (/sakal/.test(t)) assert.ok(g.sakal, t);
      if (/bıyık/.test(t)) assert.ok(g.biyik && !g.sakal, t);
      if (/saçlı|örgülü|at kuyruklu/.test(t)) assert.ok(g.sacTip !== 'kel', t);
      if (/(^| )kel /.test(t)) assert.equal(g.sacTip, 'kel', t);
      if (/(^| )kadın /.test(t) && rol !== 'nine') assert.ok(g.kadin, t);
      if (/erkek/.test(t)) assert.ok(!g.kadin, t);
      k.tarif = t;
    }
    cakismasiz(l.map((k) => k.tarif));
  }
});

test('tarifle bulma', () => {
  const l = [...HEPSI, kisi('m2', 'Hamza', 'muhafiz', 'sarı saçlı muhafız')];
  const bul = (m) => tarifleBul(m, l)?.id ?? null;
  assert.equal(bul('hancıya sor'), 'k1');
  assert.equal(bul("Hancı'nın yanına git"), 'k1');
  assert.equal(bul('kır sakallı muhafıza bakarım'), 'k7');
  assert.equal(bul('kâtibe selam ver'), 'k3');
  assert.equal(bul('çocuğa ekmek uzat'), 'k5');
  assert.equal(bul('tarikat üyesine yaklaş'), 'k6');
  assert.equal(bul('ozanla konuş'), 'k2');
  assert.equal(bul('hancıya değil kır sakallı muhafıza sor'), 'k7');
  for (const m of ['muhafıza bak', 'sakallı adama bak', 'kır muhafız', 'hancılık yap', 'kadına bak', 'hancıya ve ozana sor']) assert.equal(bul(m), null, m);
});

test('replikte geçen adlar ve ad sorma', () => {
  assert.deepEqual(adiGecenler("Kâmer'e söyle, İskender Tek Göz'ün haberi var. Rüstemin de.", HEPSI).sort(), ['k1', 'k2', 'k7']);
  assert.deepEqual(adiGecenler('Kambur herif, Elifba.', HEPSI), []);
  for (const m of ['Adın ne?', 'ismini sor', 'sen kimsin', 'Adını öğrenmek istiyorum', 'adınızı bağışlar mısınız', 'sana ne derler']) assert.ok(adiniSorar(m), m);
  for (const m of ['köyün adı ne', 'kimse var mı', 'adım adım ilerle', 'hancıya yol sor']) assert.ok(!adiniSorar(m), m);
});

test('nesneGizle: yeni nesne döner, girdiyi bozmaz, atlananlara dokunmaz', () => {
  const veri = { id: 'Kâmer', eylem: 'Kâmer', kisiler: [{ ad: 'Kâmer Kambur', can: 3, not: null }], gunluk: ["Rüstem'e bak"], ic: { soz: 'Ben Kâmer' } };
  const kopya = structuredClone(veri), y = nesneGizle(veri, HEPSI);
  assert.deepEqual(veri, kopya);
  assert.deepEqual(y, { id: 'Kâmer', eylem: 'Kâmer', kisiler: [{ ad: 'Hancı', can: 3, not: null }], gunluk: ['Ozana bak'], ic: { soz: 'Ben Kâmer' } });
  assert.equal(nesneGizle(veri, HEPSI.map((k) => ({ ...k, tanindi: true }))), veri);
  assert.equal(nesneGizle(veri, HEPSI, []).ic.soz, 'Ben hancı');
});
