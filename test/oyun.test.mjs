import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { jsonAyikla } from '../oyun/yz.mjs';
import { ekle } from '../oyun/dil.mjs';
import { zarKaynagi } from '../oyun/kurallar.mjs';
import { yerUret } from '../oyun/dunya.mjs';
import { istemKur } from '../oyun/usta.mjs';

const form = (ad, ek = {}) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 }, ...ek });
const kur = (n = 2) => { const m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 }); const id = []; for (let i = 0; i < n; i++) id.push(m.karakterEkle(form('Kahraman' + i), 's' + i).id); return { m, id }; };

test('ekler ses uyumuna uyar', () => {
  assert.equal(ekle('Kefilköy', 'de'), "Kefilköy'de"); assert.equal(ekle('Tomris', 'i'), "Tomris'i"); assert.equal(ekle('Leyla', 'e'), "Leyla'ya"); assert.equal(ekle('Barut', 'den'), "Barut'tan"); assert.equal(ekle('Son Ocak Hanı', 'de'), "Son Ocak Hanı'nda"); assert.equal(ekle('Çeneyamacı Eteği', 'e'), "Çeneyamacı Eteği'ne");
});
test('aynı tohum aynı yeri verir, dünya sınırsızdır', () => {
  assert.deepEqual(yerUret('a', 412, -907), yerUret('a', 412, -907)); assert.notEqual(yerUret('a', 3, 3).ad + yerUret('a', 4, 3).ad, yerUret('b', 3, 3).ad + yerUret('b', 4, 3).ad);
});
test('puanı aşan ve bozuk form reddedilir', () => {
  const m = new Masa(Masa.yeni(), { hiz: 0 });
  assert.match(m.karakterEkle(form('Hileci', { nitelik: { guc: 15, cev: 15, day: 15, zek: 15, bil: 8, kar: 8 } }), 's').hata, /Puanı aştın/);
  assert.ok(m.karakterEkle(form('X'), 's').hata); assert.ok(m.karakterEkle({}, 's').hata);
});
test('memleket, dost ve hasım dünyada gerçekten var', () => {
  const m = new Masa(Masa.yeni({ tohum: 'bag' }), { hiz: 0 }); m.karakterEkle(form('Bora', { memleket: 'Çakırdere', dost: 'Nine Safiye', hasim: 'Kara Rıza', grup: 'cancilar' }), 's');
  const y = Object.values(m.kayit.yerler).find((q) => q.ad === 'Çakırdere');
  assert.ok(y && m.kayit.bilinen[y.id]); assert.ok(y.kisiler.some((k) => k.ad === 'Nine Safiye' && k.tavir > 50));
  assert.ok(Object.values(m.kayit.yerler).some((q) => q.kisiler.some((k) => k.ad === 'Kara Rıza' && k.tavir < 0)));
  m.karakterEkle(form('Ece', { memleket: 'çakırdere' }), 's'); assert.equal(Object.values(m.kayit.yerler).filter((q) => q.ad === 'Çakırdere').length, 1);
});
test('usta bozuk ya da uçuk olay önerirse dünya bozulmaz', () => {
  const { m, id } = kur(1), p = m.oyuncu(id[0]), y = m.yer(), once = y.kisiler.length;
  for (const o of [{ tur: 'altin', kim: p.id, miktar: 1e9 }, { tur: 'altin', kim: p.id, miktar: -1e9 }, { tur: 'dusman_ekle', yaratik: 'yok' }, { tur: 'kisi_ekle', rol: '__proto__' }, { tur: 'hasar', kim: p.id, zar: '99d999' }, { tur: 'nesne_ekle', model: '../x' }, { tur: 'bilinmeyen' }, {}]) m.uygula(o, p);
  assert.ok(p.altin >= 0 && p.altin <= 200); assert.ok(p.can >= 0); assert.equal(y.kisiler.length, once); assert.equal(y.dusmanlar.length, 0);
});
test('haber günde bir kare yayılır ve tavrı değiştirir', () => {
  const { m } = kur(1), uzak = m.yer('5,0'); m.haber('Hanı yaktılar.', 1, -30);
  assert.equal(m.duyulan(uzak).length, 0); m.kayit.gun += 5; assert.ok(m.duyulan(uzak).some((h) => h.metin === 'Hanı yaktılar.'));
  m.kayit.konum = '5,0'; uzak.kisiler.push({ id: 'z', tavir: 0 }); assert.ok(m.tavirOf(uzak.kisiler.at(-1)) < 0);
});
test('gruplar oyuncular yokken ilerler', () => { const { m } = kur(1); m.zaman(24 * 40); assert.ok(m.kayit.haberler.length >= 6); });
test('kişi öldürmek tanıkla haber olur', () => {
  const { m, id } = kur(1), y = m.yer(), k = y.kisiler[0]; m.uygula({ tur: 'kisi_saldirir', kisi: k.id }, m.oyuncu(id[0]));
  assert.ok(m.kayit.savas); m.yarala(y.dusmanlar[0], 999, m.oyuncu(id[0])); assert.ok(m.kayit.haberler.some((h) => /öldürdü/.test(h.metin))); assert.ok(y.itibar < 0); assert.ok(y.kisiler[0].hafiza.length);
});
test('yapay zekâsız usta: zar iste, at, sonuç', async () => {
  const { m, id } = kur(1); await m.baslat(); await m.eylem(id[0], 'Müzeyyen Külbaşı ikna etmeye çalışırım');
  assert.ok(m.kayit.bekleyen); assert.ok(m.eylem(id[0], 'koşarım').hata); zarKaynagi((n) => n); await m.zar(id[0]); zarKaynagi();
  assert.equal(m.kayit.bekleyen, null); assert.ok(m.yer().kisiler[0].hafiza.length); assert.equal(m.mesgul, false);
});
test('yüz dövüş takılmadan biter', async () => {
  for (let i = 0; i < 100; i++) {
    const { m, id } = kur(1 + (i % 3)); m.uygula({ tur: 'dusman_ekle', yaratik: ['goblin', 'orumcek', 'trol', 'ejderyavru'][i % 4], sayi: 1 + (i % 3) }, m.oyuncu(id[0])); m.savasBaslat();
    if (m.sirada()?.tip === 'd') await m.kilitle(() => m.dusmanlariOynat());
    let n = 0; while (m.kayit.savas && n++ < 300) { const s = m.sirada(); assert.equal(s.tip, 'o'); const r = await m.hamle(s.id, { tip: n % 9 === 0 ? 'savun' : 'saldir' }); assert.ok(!r?.hata, r?.hata); }
    assert.equal(m.kayit.savas, null); assert.ok(m.kayit.oyuncular.every((p) => p.can > 0));
  }
});
test('elli yolculuk ve kayıt gidiş dönüşü', async () => {
  const { m, id } = kur(2);
  for (let i = 0; i < 50; i++) { if (m.kayit.savas) { m.yer().dusmanlar = []; m.savasBitir('x'); } m.yer().dusmanlar = []; const l = Object.keys(m.kayit.bilinen).filter((q) => q !== m.kayit.konum); const r = await m.git(id[0], l[(i * 7) % l.length]); assert.ok(!r?.hata, r?.hata); }
  const k = JSON.parse(JSON.stringify(m.kayit)); assert.deepEqual(new Masa(k, { hiz: 0 }).gorunum(), m.gorunum()); assert.ok(!JSON.stringify(m.gorunum()).includes('"sahip"')); assert.ok(istemKur(m, 'x').length < 28000);
  console.log('istem', istemKur(m, 'x').length, 'kayıt', JSON.stringify(k).length);
});
test('JSON ayıklama', () => { assert.equal(jsonAyikla('laf ```json\n{"anlati":"a } \\" b"}\n``` son').anlati, 'a } " b'); assert.equal(jsonAyikla('yok { bozuk'), null); });
test('usta saldırı derse dövüşü kod başlatır, uydurduğu hasarı saymaz', async () => {
  const m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 }), id = m.karakterEkle(form('Bora'), 's').id, kisi = m.yer().kisiler[0]; let cevap;
  m.sor = async () => JSON.stringify(cevap); m.kayit.usta = { id: 'sahte', model: 'x' };
  cevap = { anlati: 'Laf attın.', saldiri: null, zar: null, olaylar: [] }; await m.eylem(id, 'laf atarım'); assert.equal(m.kayit.savas, null);
  cevap = { anlati: 'Kılıç çekildi.', saldiri: 'olmayan', zar: null, olaylar: [] }; await m.eylem(id, 'vururum'); assert.equal(m.kayit.savas, null);
  cevap = { anlati: 'Kılıç çekildi.', saldiri: kisi.id, zar: { kim: id, beceri: 'guc', zorluk: 12 }, olaylar: [{ tur: 'hasar', kim: id, zar: '9d6' }] };
  await m.eylem(id, 'kılıçla saldırırım'); assert.equal(m.kayit.bekleyen, null); assert.ok(m.kayit.savas); assert.equal(m.yer().dusmanlar.length, 1);
});
