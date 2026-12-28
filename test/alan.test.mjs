// Bölgeler, zar dökümü, bedelli başarı, söz sırası, harita işareti
import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { zarKaynagi } from '../oyun/kurallar.mjs';
import { sonucOku, etiketTutar, bolgeOku, yerEtkisi } from '../oyun/alan.mjs';
import { dusmanUret } from '../oyun/dunya.mjs';
import { tohumlu } from '../web/ortak/tohum.mjs';
import { yaratik } from '../web/ortak/katalog.mjs';

const nitelik = { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 };
const kur = (n = 1, sinif = 'savasci') => { const m = new Masa(Masa.yeni({ tohum: 'alan' }), { hiz: 0 }); const id = ['Bora', 'Mira', 'Ferit'].slice(0, n).map((ad) => m.karakterEkle({ ad, irk: 'insan', sinif, nitelik, etiketler: ['eski korsan'] }, 's').id); return { m, id }; };
const dovus = (m, id, tur = 'goblin') => { const y = m.yer(); y.dusmanlar = [dusmanUret(tohumlu('d'), yaratik(tur))]; m.savasBaslat(id); return y.dusmanlar[0]; };
const dur = async (m) => { for (let i = 0; i < 200 && (m.mesgul || m.sozler.length); i++) { if (!m.mesgul && m.kayit.bekleyen) m.zar(m.kayit.bekleyen.kim); await new Promise((r) => setTimeout(r, 5)); } };

test('sonuç beşe ayrılır, vuruşta bedelli yok', () => {
  assert.deepEqual([sonucOku(20, 5, 25), sonucOku(1, 30, 5), sonucOku(10, 12, 12), sonucOku(9, 11, 12), sonucOku(5, 8, 12), sonucOku(9, 11, 12, false)], ['kusursuz', 'felaket', 'basari', 'bedelli', 'basarisiz', 'basarisiz']);
});
test('etiket yalnız işine yarayan eyleme bonus verir', () => {
  assert.equal(etiketTutar(['eski korsan'], 'gemiyi limana yanaştırırım'), 'eski korsan'); assert.equal(etiketTutar(['eski korsan'], 'hancıyı ikna ederim'), null); assert.equal(etiketTutar(undefined, 'koşarım'), null);
});
test('yazıdan bölge okunur', () => {
  const han = { tur: 'han' };
  assert.equal(bolgeOku('masanın arkasına geçerim', han).bolge.id, 'sag'); assert.equal(bolgeOku('merdivene tırmanırım', han).bolge.id, 'arka'); assert.equal(bolgeOku('çatıya çıkarım', { tur: 'koy' }).bolge.id, 'arka');
  assert.equal(bolgeOku('goblinin kafasına vururum', han), null); assert.equal(bolgeOku('masaya vururum', han), null); assert.equal(bolgeOku('masanın arkasına geçip bağırırım', han).yalniz, false);
});
test('yürümek sırayı bitirmez, turda bir kezdir', () => {
  const { m, id } = kur(); dovus(m, id[0]);
  assert.ok(m.yuru(id[0], 'sag').hata); assert.deepEqual(m.eylem(id[0], 'merdivene tırmanırım'), {}); assert.equal(m.gorunum().savas.bolge[id[0]], 'arka');
  assert.equal(m.sirada().id, id[0]); assert.ok(m.yuru(id[0], 'sag').hata); assert.ok(m.yuru(id[0], 'yok').hata);
});
test('yakın dövüşçü yanına koşar, yetişemezse hamlesi yanmaz', async () => {
  const { m, id } = kur(); const g = dovus(m, id[0]); m.kayit.savas.bolge[g.id] = 'sag'; m.bolge(m.oyuncu(id[0]));
  const once = m.kayit.savas.i; const r = await m.hamle(id[0], { tip: 'saldir', hedef: g.id }); assert.ok(r.hata); assert.equal(m.kayit.savas.i, once);
  m.yuru(id[0], 'orta'); m.kayit.savas.yurudu = false; zarKaynagi(() => 1); await m.hamle(id[0], { tip: 'saldir', hedef: g.id }); zarKaynagi(); assert.equal(m.kayit.savas.bolge[id[0]], 'sag');
});
test('siper ve yükseklik yalnız uzaktan vuruşu etkiler', () => {
  assert.deepEqual(yerEtkisi('arka', 'sag', false), { ek: 0, zirh: 0 }); const u = yerEtkisi('arka', 'sag', true); assert.equal(u.ek, 2); assert.equal(u.zirh, 2); assert.equal(yerEtkisi('sol', 'sol', true).ek, -2);
});
test('bekleyen zarın dökümü toplamı tutar', () => {
  const { m, id } = kur(); const g = dovus(m, id[0]); m.vurusKur(m.oyuncu(id[0]), g, 'goblin vururum'); const b = m.gorunum().bekleyen;
  assert.equal(b.ekler.reduce((a, q) => a + q.deger, 0), b.ek); assert.ok(b.sans >= 5 && b.sans <= 95);
});
test('usta konuşurken yazılan söz sıraya girer ve kaybolmaz', async () => {
  const { m, id } = kur(3); m.eylem(id[0], 'etrafa bakarım'); assert.ok(m.mesgul);
  assert.deepEqual(m.eylem(id[1], 'şarkı söylerim'), {}); assert.deepEqual(m.eylem(id[2], 'otururum'), {}); assert.equal(m.gorunum().sozler.length, 2);
  m.sozSil(id[2]); m.eylem(id[2], 'bir bira isterim'); await dur(m);
  const y = m.kayit.gunluk.filter((g) => g.tur === 'oyuncu').map((g) => g.metin); for (const s of ['etrafa bakarım', 'şarkı söylerim', 'bir bira isterim']) assert.equal(y.filter((q) => q === s).length, 1, s); assert.ok(!y.includes('otururum')); assert.equal(m.mesgul, false);
});
test('harita işareti yazılır, silinir, bilinmeyene yazılmaz', () => {
  const { m, id } = kur(); m.isaretle(id[0], '0,0', 'burada <b> bekle'); assert.ok(!m.kayit.isaretler['0,0'].includes('<')); assert.ok(m.gorunum().harita.find((h) => h.id === '0,0').isaret);
  m.isaretle(id[0], '0,0', ''); assert.equal(m.kayit.isaretler['0,0'], undefined); assert.ok(m.isaretle(id[0], '99,99', 'x').hata); assert.ok(m.isaretle(id[0], '__proto__', 'x').hata);
});
