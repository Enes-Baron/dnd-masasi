import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { halk } from '../oyun/yasayan.mjs';
import { yerUret } from '../oyun/dunya.mjs';

const form = (ad, ek = {}) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 }, ...ek });
// yerleşim olan bir kare bulup grubu oraya koyar
function kur(kayit = Masa.yeni({ tohum: 'halk' })) {
  const m = new Masa(kayit, { hiz: 0 });
  for (let x = 1; ; x++) if (['koy', 'kasaba', 'sehir'].includes(yerUret(kayit.tohum, x, 0, 3).tur)) { kayit.konum = `${x},0`; break; }
  return m;
}
const kimlikler = (y) => halk(y).map((q) => q.id).sort();

test('yer kurulurken halk yerleşir', () => {
  const m = kur(), y = m.yer();
  assert.ok(y.kisiler.length >= 3 && y.kisiler.length <= 8);
  assert.equal(new Set(kimlikler(y)).size, y.kisiler.length + y.uzakta.length);
  assert.ok(y.dukkanlar && y.sirlar && y.dertler);
  assert.equal(m.kayit.sonParca.length, 1);
  assert.equal(m.gorunum().yer.nufus, halk(y).length);
});
test('saat ilerleyince halk gelir gider, toplam değişmez; hedef alınan yerinde kalır', () => {
  const m = kur(), y = m.yer(), once = kimlikler(y), goruntu = new Set();
  const hedef = y.kisiler[0];
  m.kayit.tur.hamle.x = { durum: 'hazir', hedef: hedef.id };
  for (let i = 0; i < 48; i++) {
    m.zaman(1);
    assert.deepEqual(kimlikler(y), once); assert.ok(y.kisiler.length <= 8); assert.ok(y.kisiler.includes(hedef));
    goruntu.add(y.kisiler.map((q) => q.id).sort().join());
  }
  assert.ok(goruntu.size > 1);
});
test('dövüşen kasabalı kaybolmaz', () => {
  const m = kur(), y = m.yer(), once = kimlikler(y);
  m.karakterEkle(form('Bora'), 's');
  for (const bitir of ['dusman_gider', 'yenilgi']) {
    const x = y.kisiler[0] ?? y.uzakta[0];
    if (!y.kisiler.includes(x)) y.kisiler.push(y.uzakta.shift());
    m.kisiDusman(x);
    assert.deepEqual(kimlikler(y), once);
    if (bitir === 'yenilgi') { for (const p of m.kayit.oyuncular) p.can = 0; m.kayit.guvenli = '0,0'; m.bittiMi(); } else m.uygula({ tur: 'dusman_gider' });
    assert.equal(y.dusmanlar.length, 0); assert.deepEqual(kimlikler(y), once);
  }
});
test('ekrana sır sızmaz, düşman olmuş kasabalıyla da', () => {
  const m = kur(), y = m.yer();
  m.kayit.soylentiler = [{ id: 's1', metin: 'duyulan söz', gercek: 'GERCEKSOZ', hedef: y.id, gun: 1, durum: 'duyuldu' }];
  m.kisiDusman(y.kisiler[0]);
  const d = m.gorunum(), json = JSON.stringify(d);
  for (const alan of ['gercek', 'sir', 'sirlar', 'dertler', 'dert', 'istek', 'yalanci', 'bilir', 'rutin', 'uzakta', 'kisi']) assert.ok(!json.includes(`"${alan}":`), alan);
  const gizli = [...y.sirlar.map((s) => s.metin), ...y.dertler.map((t) => t.metin), ...halk(y).map((q) => q.istek), 'GERCEKSOZ'].filter(Boolean);
  assert.ok(gizli.length > 3);
  for (const s of gizli) assert.ok(!json.includes(JSON.stringify(s).slice(1, -1)), s);
  assert.ok(d.yer.kisiler.every((q) => q.is) && d.hava && d.soylentiler[0].hedefAd);
  const sahipler = () => m.gorunum().yer.dukkanlar.map((dk) => [dk.sahipAd, halk(y).find((q) => q.id === y.dukkanlar.find((x) => x.id === dk.id).sahip)]);
  const kucuk = (s) => s.toLocaleLowerCase('tr');       // ekran tarifin baş harfini büyütür
  for (const [ekran, q] of sahipler()) assert.equal(kucuk(ekran), kucuk(q.tanindi ? q.ad : q.tarif));
  for (const [, q] of sahipler()) q.tanindi = true;
  for (const [ekran, q] of sahipler()) assert.equal(ekran, q.ad);
});
test('bekleyen söylenti yer kurulurken yerleşir', () => {
  const m = kur();
  m.kayit.soylentiler = [{ id: 's1', metin: 'Demirci gece bir şey saklıyormuş', gercek: 'Demirci çalıntı gümüş eritiyor', hedef: m.kayit.konum, gun: 1, durum: 'duyuldu' }];
  const y = m.yer(), s = m.kayit.soylentiler[0];
  assert.equal(s.durum, 'yerlesti'); assert.ok(s.kim.length && s.kim.every((id) => kimlikler(y).includes(id)));
});
test('dost ve hasım halka katılır; kayıt JSON olarak aynı kalır', () => {
  const m = new Masa(Masa.yeni({ tohum: 'bag' }), { hiz: 0 }); m.karakterEkle(form('Bora', { dost: 'Nine Safiye', hasim: 'Kara Rıza' }), 's');
  const hepsi = Object.values(m.kayit.yerler).flatMap((q) => q.kisiler);
  for (const ad of ['Nine Safiye', 'Kara Rıza']) { const x = hepsi.find((q) => q.ad === ad); assert.ok(x.rutin && x.bilir && x.bag && x.istek && x.yalanci >= 0 && x.sir === null); }
  assert.deepEqual(JSON.parse(JSON.stringify(m.kayit)), m.kayit);
});
test('sürüm 2 kayıtta yeni alan yok', () => {
  const m = kur({ ...Masa.yeni({ tohum: 'halk' }), surum: 2 });
  m.zaman(30); const d = m.gorunum(), y = m.yer();
  for (const a of ['uzakta', 'dukkanlar', 'sirlar', 'dertler']) assert.ok(!(a in y), a);
  assert.ok(!('soylentiler' in m.kayit) && !('sonParca' in m.kayit) && !('hava' in d) && !('soylentiler' in d) && !('nufus' in d.yer) && d.yer.kisiler.every((q) => !('is' in q)));
});

const usta3 = () => { const m = kur(), y = m.yer(), p = m.oyuncu(m.karakterEkle(form('Bora'), 's').id); return { m, y, p, k: m.kayit }; };
const komsu = (k, n) => { const [x, y] = k.konum.split(',').map(Number); return `${x + n},${y}`; };

test('soylenti olayı: kabul, ret, günlük ve açık sınırı, bitti', () => {
  const { m, y, k } = usta3(), ol = (metin, ek = {}) => m.uygula({ tur: 'soylenti', metin, gercek: 'GERCEKSOZ', hedef: y.id, anlatan: 'x', ...ek });
  ol('bir', { hedef: komsu(k, 40) }); ol('bir', { hedef: 'yok' }); ol('', {}); ol('bir', { gercek: ' ' });
  assert.equal(k.soylentiler.length, 0);
  ol('Değirmende ışık var'); ol('değirmende IŞIK var');
  assert.equal(k.soylentiler.length, 1); assert.equal(k.soylentiler[0].durum, 'yerlesti'); assert.ok(k.soylentiler[0].kim.length);
  assert.match(k.gunluk.at(-1).metin, /söylenti/);
  const uzak = komsu(k, 3); ol('iki', { hedef: uzak }); ol('üç'); ol('dört');
  assert.equal(k.soylentiler.length, 3); assert.ok(k.bilinen[uzak]); assert.equal(k.soylentiler[1].durum, 'duyuldu');
  for (let i = 0; i < 6; i++) { k.gun++; for (let j = 0; j < 3; j++) ol(`s${i}-${j}`); }
  assert.equal(k.soylentiler.length, 12);
  m.uygula({ tur: 'soylenti_bitti', id: 'yok' }); m.uygula({ tur: 'soylenti_bitti', id: k.soylentiler[0].id });
  assert.equal(k.soylentiler[0].durum, 'bitti');
});
test('sır ve dert kapanır; bilinmeyen kimlik sessiz; sürüm 2 etkilenmez', () => {
  const { m, y } = usta3();
  y.sirlar = [{ id: 'sr', metin: 'SIR', kim: [], acik: false }]; y.dertler = [{ id: 'dr', metin: 'DERT', kim: [], asama: 0, asamalar: ['a'], sonGun: null, bitti: false }];
  const once = JSON.stringify(m.kayit);
  m.uygula({ tur: 'sir_acildi', id: 'yok' }); m.uygula({ tur: 'dert_bitti', id: 'yok' }); assert.equal(JSON.stringify(m.kayit), once);
  m.uygula({ tur: 'sir_acildi', id: 'sr' }); m.uygula({ tur: 'dert_bitti', id: 'dr' }); assert.ok(y.sirlar[0].acik && y.dertler[0].bitti);
  const eski = kur({ ...Masa.yeni({ tohum: 'halk' }), surum: 2 }); eski.yer();
  eski.uygula({ tur: 'soylenti', metin: 'a', gercek: 'b', hedef: eski.kayit.konum }); assert.ok(!('soylentiler' in eski.kayit));
});
test('satin_al: fiyat koddan; ret halinde hiçbir şey değişmez; turda bir kez', () => {
  const { m, y, p } = usta3(), sahip = y.kisiler[0];
  y.dukkanlar = [{ id: 'dk', ad: 'Dükkân', tur: 'x', sahip: sahip.id, mal: [{ ad: 'İp', tur: 'x', fiyat: 7, adet: 3 }] }];
  const al = (ek = {}) => m.uygula({ tur: 'satin_al', kim: p.id, dukkan: 'dk', mal: 'ip', fiyat: 0, ...ek });
  const durum = () => JSON.stringify([p.altin, p.esya, y.dukkanlar]);
  const reddet = (ek) => { const once = durum(), n = m.kayit.sayac; al(ek); assert.equal(durum(), once); assert.ok(m.kayit.sayac > n); };
  p.altin = 6; reddet();
  p.altin = 20; reddet({ mal: 'kılıç' });
  y.dukkanlar.push({ ...structuredClone(y.dukkanlar[0]), id: 'dk2', ad: 'Öteki', sahip: y.kisiler[1].id }); reddet({ dukkan: 'yok' }); y.dukkanlar.pop();   // iki satıcı: tahmin edilmez
  y.kisiler = y.kisiler.filter((q) => q !== sahip); reddet(); y.kisiler.push(sahip);
  al(); al(); assert.equal(p.altin, 13); assert.equal(y.dukkanlar[0].mal[0].adet, 2); assert.equal(p.esya.filter((e) => e === 'İp').length, 1);
});
test('konuşulan kişi kalır, 8 saat uyuyunca yerine geçer', async () => {
  const { m, y, k } = usta3(), x = y.kisiler[0];
  x.rutin = [{ bas: 0, son: 24, nerede: 'ev', is: 'uyuyor' }]; delete x.kal;
  m.sor = async () => JSON.stringify({ anlati: 'Konuştu.', replikler: [{ kim: x.ad, soz: 'Buyur.' }], olaylar: [] }); k.usta = { id: 'sahte', model: 'x' };
  await m.ustayaSor({ metin: 'konuş' });
  m.zaman(1); assert.ok(y.kisiler.includes(x));
  m.zaman(8); assert.ok(y.uzakta.includes(x));
});
test('oyuncu öldürürse akraba kin tutar, tanık cezası üst üste binmez', () => {
  const { m, y, p } = usta3(), [olu, es, hasim] = y.kisiler;
  for (const q of y.kisiler) { q.bag = []; q.tavir = 0; }
  es.bag = [{ kim: olu.id, tur: 'evli' }]; hasim.bag = [{ kim: olu.id, tur: 'düşman' }];
  const yabanci = y.uzakta[0]; yabanci.bag = [{ kim: olu.id, tur: 'kardeş' }]; yabanci.tavir = 0;
  m.kisiDusman(olu); m.yarala(y.dusmanlar[0], 999, p);
  assert.equal(es.tavir, -50); assert.equal(yabanci.tavir, -50); assert.equal(hasim.tavir, 10); assert.ok(es.hafiza.at(-1).includes(olu.ad));
  for (const q of y.kisiler.slice(2)) assert.equal(q.tavir, -25);
});
test('dert ölümü göz önündeyken olmaz; uzaktayken olur, olanlar ekrana gitmez', () => {
  const { m, y } = usta3(), x = y.kisiler[0];
  const dert = () => ({ id: 'dr', metin: 'DERTMETNI', kim: [x.id], asama: 0, asamalar: ['OLANSOZ'], sonuclar: [{ olen: x.id }], sonGun: m.kayit.gun - 6, bitti: false });
  y.dertler = [dert()]; y.sirlar = [{ id: 'sr', metin: 'SIRMETNI', kim: [], acik: false }];
  x.rutin = [{ bas: 0, son: 24, nerede: 'meydan', is: '' }];
  m.zaman(24); assert.ok(y.kisiler.includes(x)); assert.equal(y.dertler[0].asama, 0);
  y.kisiler = y.kisiler.filter((q) => q !== x); y.uzakta.push(x);
  x.rutin = [{ bas: 0, son: 24, nerede: 'ev', is: 'uyuyor' }];
  m.zaman(24);
  assert.ok(!kimlikler(y).includes(x.id)); assert.ok(y.oluler.some((o) => o.id === x.id)); assert.equal(y.olanlar[0].metin, 'OLANSOZ');
  m.uygula({ tur: 'soylenti', metin: 'duyulan', gercek: 'GERCEKSOZ', hedef: y.id });
  const json = JSON.stringify(m.gorunum());
  for (const yasak of ['"gercek"', '"olanlar"', '"kal"', 'SIRMETNI', 'GERCEKSOZ', 'OLANSOZ']) assert.ok(!json.includes(yasak), yasak);
  assert.deepEqual(JSON.parse(JSON.stringify(m.kayit)), m.kayit);
});
