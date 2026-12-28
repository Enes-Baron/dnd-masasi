import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { hatirla, ilgiliAnilar, ustaAni, HAFIZA_SINIR } from '../oyun/hafiza.mjs';
import { istemKur, kuralliUsta, kendiliginden } from '../oyun/usta.mjs';

const form = (ad) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } });
const kur = () => { const m = new Masa(Masa.yeni({ tohum: 'dunya' }), { hiz: 0 }); const id = m.karakterEkle(form('Bora'), 's').id; return { m, p: m.oyuncu(id) }; };

test('60 günde gruplar iz bırakır, haber boğmaz', () => {
  const { m } = kur(); for (const g of m.kayit.gruplar) delete g.hedef;
  for (let i = 0; i < 60; i++) m.zaman(24);
  assert.ok(m.kayit.gruplar.filter((g) => g.sira > 0).length >= 2);
  assert.ok(m.kayit.gruplar.every((g) => g.hedef && g.saat >= 0 && g.saat < 6));
  assert.ok(m.kayit.haberler.length > 4 && m.kayit.haberler.length < 90, `haber ${m.kayit.haberler.length}`);
});
test('engellenen grup geri gider', () => {
  const { m } = kur(), g = m.kayit.gruplar[0]; g.saat = 3; m.yer().sahip = g.id;
  m.haber('Bora burada ortalığı dağıttı.', 2, -20);
  assert.equal(g.saat, 2); assert.ok(g.tavir < 0); assert.equal(m.kayit.hafiza.length, 1);
});
test('hafıza sınırlı, ilgisiz olan isteme girmez', () => {
  const { m } = kur(), k = m.kayit, y = m.yer();
  hatirla(k, { yer: y.id, metin: 'Büyük söz', onem: 3 });
  for (let i = 0; i < 200; i++) hatirla(k, { yer: '9,9', metin: 'uzak ' + i });
  assert.equal(k.hafiza.length, HAFIZA_SINIR); assert.deepEqual(ilgiliAnilar(k, y).map((a) => a.metin), ['Büyük söz']);
  for (let i = 0; i < 20; i++) hatirla(k, { yer: y.id, metin: 'yakın ' + i });
  assert.equal(ilgiliAnilar(k, y).length, 8);
  ustaAni(k, y, [{ metin: 'x'.repeat(500), onem: 99 }, 5, { metin: 'üçüncü' }]);
  assert.equal(k.hafiza.at(-1).metin.length, 140); assert.equal(k.hafiza.at(-1).onem, 3);
  assert.match(istemKur(m, 'bakıyorum'), /HATIRLADIKLARIN[\s\S]*Büyük söz/);
});
test('sakin eylemlerde ara sıra olay olur, üst üste gelmez', () => {
  const { m, p } = kur(); m.yer().dusmanlar = [];
  const l = []; for (let i = 0; i < 20; i++) { m.kayit.sayac++; const is = { oyuncu: p, eylem: 'etrafa bakınıyorum' }, a = kendiliginden(m, is); assert.equal(kendiliginden(m, is), a); l.push(a); }
  assert.ok(l.filter(Boolean).length >= 3); assert.ok(l.every((x, i) => !x || !l[i + 1]));
});
test('cevap bekleyen sorunun üstüne olay binmez, sonraki sakin tura kalır', () => {
  const { m, p } = kur(); m.yer().dusmanlar = []; const dene = (is) => { m.kayit.sayac++; return kendiliginden(m, { oyuncu: p, ...is }); };
  for (const soz of ['değerli bişeyler var mıdır', 'bu köz kimin', 'adın ne?', 'nereye gidiyorsun']) { m.kayit.kendi = { sakin: 9, kez: 1 }; assert.equal(dene({ eylem: '', hamleler: [{ oyuncu: p, soz }] }), null, soz); }
  assert.ok(dene({ eylem: 'etrafa bakınıyorum' }));
});
test('başarısız zar ustaya yeni yol diye gitmez', () => {
  const { m, p } = kur(), l = m.hamleMetni({ oyuncu: p, eylem: 'taşları iterim', once: 'eylem', sonuc: 'basarisiz', zar: { yuz: 20, neden: 'x', dogal: 5, basari: false } });
  assert.match(l, /OLMADI, engel yerinde/); for (const s of [l, istemKur(m, 'x')]) assert.doesNotMatch(s, /yeni bir yol açıl|başka bir yol açıl/);
});
test('sorunsuz şans zarı günlüğe yazılmaz, 1 ve 10 yazılır', () => {
  const { m, p } = kur(), n = () => m.kayit.gunluk.filter((g) => g.tur === 'zar').length, a = n();
  m.zarYaz(p, { yuz: 10, dogal: 5, sonuc: 'basari' }); assert.equal(n(), a);
  m.zarYaz(p, { yuz: 10, dogal: 1, sonuc: 'felaket' }); m.zarYaz(p, { yuz: 10, dogal: 10, sonuc: 'kusursuz' }); assert.equal(n(), a + 2);
});
test('beş sonuç ve toplu söz kurallı ustada çalışır', () => {
  for (const sonuc of ['kusursuz', 'basari', 'bedelli', 'basarisiz', 'felaket']) {
    const { m, p } = kur(), e = m.oyuncu(m.karakterEkle(form('Ece'), 's').id), zar = { yuz: 20, neden: 'x', dogal: 10, basari: true };
    const hamleler = [{ oyuncu: p, eylem: 'kapıyı omuzluyorum', sonuc, zar }, { oyuncu: e, eylem: 'ışık tutuyorum', sonuc: 'basari', zar }];
    const c = kuralliUsta(m, { oyuncu: p, eylem: 'kapıyı omuzluyorum ışık tutuyorum', hamleler }); assert.ok(c.anlati.includes('Ece'), c.anlati); for (const o of c.olaylar) m.uygula(o, p);
    const s = istemKur(m, { metin: hamleler.map((h) => m.hamleMetni(h)).join('\n'), oyuncu: p, hamleler });
    assert.ok(s.includes('SONUÇ SINIFI: ' + sonuc) && s.includes(`Ece (${e.id}) yaptı: <<<ışık tutuyorum>>>`));
  }
});
