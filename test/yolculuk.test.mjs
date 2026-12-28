import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { yolOku } from '../oyun/yolculuk.mjs';
import { yerUret } from '../oyun/dunya.mjs';
import { YASAYAN_KURAL } from '../oyun/bilgi.mjs';

const form = (ad) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } });
// Kuzeybatıda "Vade Kuyu", bir ötede uzak bir köy, haritada bir han
function kur(surum3 = true) {
  const olaylar = [], kayit = Masa.yeni({ tohum: 'yol' });
  if (!surum3) kayit.surum = 2;
  const m = new Masa(kayit, { hiz: 0, yay: (o) => o.t === 'olay' && olaylar.push(o) });
  const p = m.karakterEkle(form('Bora'), 's').id;
  const koy = (id, ad, tur) => { const y = m.yer(id); Object.assign(y, { ad, tur, dusmanlar: [] }); return y; };
  const bura = koy('0,0', 'Kefiltepe Sisi', 'yaban'), komsu = m.komsular(), kb = komsu.find((q) => q.yon === 'kuzeybatı');
  const kuyu = koy(kb.id, 'Vade Kuyu', 'koy'), han = koy(komsu.find((q) => q.yon === 'güneybatı').id, 'Bozambar Hanı', 'han');
  kayit.bilinen[bura.id] = 2; kayit.bilinen[kuyu.id] = 1; kayit.bilinen[han.id] = 2;
  return { m, k: kayit, p, bura, kuyu, han, olaylar };
}

const GIDER = [
  ["Vade Kuyu'ya git", 'kuyu'], ['Vade Kuyu’ya gidiyorum', 'kuyu'], ["Taş sırtından Vade Kuyu'ya git", 'kuyu'], ['Vade Kuyuya gidelim', 'kuyu'],
  ["Vade Kuyu'ya doğru yürü", 'kuyu'], ["Vade Kuyu'ya gitmek istiyorum", 'kuyu'], ["Vade Kuyu'ya gidip su iste", 'kuyu'], ['Vade Kuyu yolunu tut, kuzeybatıya yürü', 'kuyu'],
  ['kuzeybatıya yürü', 'kuyu'], ['Kuzeybatı yönüne gidiyorum', 'kuyu'], ['hana dön', 'han'], ["Bozambar Hanı'na geri dönelim", 'han'],
  ['vade kuyuya gir', 'kuyu'], ['köye gir', 'kuyu'], ['vade kuyuya koş', 'kuyu'], ['vade kuyuya var', 'kuyu'], ['vade kuyuya uğra', 'kuyu'], ['vade kuyuya gidicem', 'kuyu'], ['vade kuyuya gircem', 'kuyu'], ['vade kuyuya gidiyom', 'kuyu'], ['köye koşalım', 'kuyu'], ['köye uğrayalım', 'kuyu'],
  ['bozambara dön', 'han'], ['bozambara gidiyom', 'han'], ['hana gir', 'han'],
];
const GITMEZ = [
  "Vade Kuyu'yu sor", "Vade Kuyu'ya giden yolu anlat", "Vade Kuyu'ya gitme", "Vade Kuyu'ya gitmek istemiyorum", "Vade Kuyu'ya gidelim mi?",
  'masaya git', "Cavit'in yanına git", "Cavit'e Vade Kuyu'dan bahset", "Vade Kuyu'ya gidip gitmediğini sor", "Vade Kuyu'ya giden adamın peşinden git",
  'Vade Kuyu güzel yermiş', 'kapıya doğru yürü', 'konuşmaya devam ediyorum', "Kefiltepe Sisi'ne dön",
  'kuyuya git', 'kuyunun başına git', 'kapıya git', 'içeri gir', 'konuşmaya devam et', 'aramaya devam et', 'vade kuyu', 'köye yol var', 'buradan ayrılma', 'geri dönme', 'dövüşe gir', 'domuzlardan uzaklaş', 'vade kuyuya girme',
];
const BELIRSIZ = ['yola devam ediyorum', 'Yakındaki bir yere yönel', 'başka bir yere gidelim', 'yola koyuluyorum', 'kuzeye yürü',
  'geri dön', 'geldiğim yere dön', 'geri dönelim', 'geldiğimiz yere geri dönelim', 'devam et', 'devam edelim', 'ilerle', 'ileri ilerleyelim', 'buradan ayrıl', 'buradan gidelim', 'burdan uzaklaşalım', 'buradan çıkalım',
];

test('yazılan hedef tablosu', () => {
  const o = kur();
  for (const [s, hedef] of GIDER) for (const c of [s, s.replaceAll("'", '’'), s.replaceAll('’', "'")]) assert.deepEqual(yolOku(o.m, c), { id: o[hedef].id }, c);
  for (const s of GITMEZ) for (const c of [s, s.replaceAll("'", '’')]) assert.equal(yolOku(o.m, c), null, c);
  for (const s of BELIRSIZ) assert.deepEqual(yolOku(o.m, s), { belirsiz: true }, s);
});

test('handayken "hana gir" yola çıkarmaz', () => {
  const o = kur(); o.k.konum = o.han.id;
  assert.equal(yolOku(o.m, 'hana gir'), null);
});

test('yazarak gidiş haritadan gidişle aynı; kalanlar eski yerde kalır', async () => {
  const yazi = kur(), harita = kur();
  for (const o of [yazi, harita]) { o.bura.dusmanlar = [{ id: 'domuz', ad: 'Domuz', yaratik: 'kurt', can: 5, azami: 5, tohum: 1 }]; o.bura.notlar.push('domuzlar eşeleniyor'); }
  await yazi.m.eylem(yazi.p, 'Vade Kuyu’ya git');
  await harita.m.git(harita.p, harita.kuyu.id);
  for (const o of [yazi, harita]) {
    assert.equal(o.k.konum, o.kuyu.id); assert.equal(o.m.yer().ad, 'Vade Kuyu');
    const g = o.m.gorunum().yer;
    assert.equal(g.ad, 'Vade Kuyu'); assert.equal(g.zemin, o.kuyu.zemin); assert.deepEqual(g.nesneler, o.kuyu.nesneler); assert.deepEqual(g.dusmanlar, []);
    assert.deepEqual(g.kisiler.map((x) => x.id), o.kuyu.kisiler.map((x) => x.id)); assert.equal(o.k.yerler[o.bura.id].dusmanlar[0].id, 'domuz');
    assert.ok(!o.k.gunluk.some((x) => x.tur === 'zar')); assert.equal(o.k.savas, null);
  }
  assert.deepEqual(yazi.k.oneriler, harita.k.oneriler); assert.equal(yazi.k.saat, harita.k.saat);
  assert.deepEqual(yazi.olaylar.map((e) => e.tur), harita.olaylar.map((e) => e.tur)); assert.equal(yazi.olaylar[0].tur, 'yol');
  const satirlar = yazi.k.gunluk.map((x) => [x.tur, x.metin]), i = satirlar.findIndex(([tur]) => tur === 'oyuncu');
  assert.deepEqual(satirlar[i], ['oyuncu', 'Vade Kuyu’ya git']); assert.equal(satirlar[i + 1][1], 'Yola çıktınız: Vade Kuyu.');
  await yazi.m.eylem(yazi.p, 'kefiltepe sisine dön');
  assert.equal(yazi.m.yer().dusmanlar[0].id, 'domuz');
});

test('belirsiz hedef: zar yok, taşıma yok, komşu yer önerilir', async () => {
  const o = kur();
  await o.m.eylem(o.p, 'yola devam ediyorum');
  assert.equal(o.k.konum, '0,0'); assert.ok(o.k.oneriler.includes("Vade Kuyu'ya git"), o.k.oneriler.join()); assert.ok(o.k.oneriler.includes("Bozambar Hanı'na git"));
  assert.deepEqual(o.k.gunluk.slice(-2).map((x) => x.tur), ['oyuncu', 'usta']); assert.match(o.k.gunluk.at(-1).metin, /Vade Kuyu/);
  assert.ok(!o.k.gunluk.some((x) => x.tur === 'zar')); assert.deepEqual(o.k.tur.hamle, {});
});

test('bilinmeyen komşu açılır, uzak bilinmeyen yer haritadaki hatayı verir', async () => {
  const o = kur(); delete o.k.bilinen[o.kuyu.id];
  await o.m.eylem(o.p, 'kuzeybatıya yürü');
  assert.equal(o.k.konum, o.kuyu.id); assert.equal(o.k.bilinen[o.kuyu.id], 2);
  const u = kur(); u.m.yer('0,5').ad = 'Issız Çam';
  const r = await u.m.eylem(u.p, "Issız Çam'a git");
  assert.equal(r.hata, u.m.git(u.p, '0,5').hata); assert.equal(u.k.konum, '0,0'); assert.equal(u.k.bilinen['0,5'], undefined);
});

test('haritadaki engeller yazıda da geçerli; konuşma sözü taşımaz', async () => {
  const o = kur(), q = o.m.karakterEkle(form('Ada'), 't').id;
  await o.m.hamle(o.p, { soz: "Vade Kuyu'ya git" });
  assert.equal(o.k.konum, '0,0');
  const r = await o.m.eylem(q, 'Vade Kuyu’ya git');
  assert.equal(r.hata, 'Önce bu tur bitsin.'); assert.equal(r.metin, 'Vade Kuyu’ya git'); assert.equal(o.k.konum, '0,0');
  const s = kur(); s.bura.dusmanlar = [{ id: 'domuz', ad: 'Domuz', yaratik: 'kurt', can: 5, azami: 5, tohum: 1 }]; s.m.savasBaslat();
  assert.equal((await s.m.eylem(s.p, 'Vade Kuyu’ya git')).hata, 'Dövüşün ortasında yola çıkılmaz.'); assert.equal(s.k.konum, '0,0');
});

test('sürüm 2 değişmez: yazılan gidiş taşımaz, eski zar istenir', async () => {
  const o = kur(false);
  await o.m.eylem(o.p, 'Vade Kuyu’ya git');
  assert.equal(o.k.konum, '0,0'); assert.ok(!o.k.gunluk.some((x) => x.metin.startsWith('Yola çıktınız')));
  await o.m.eylem(o.p, 'yola devam ediyorum');
  assert.ok(!o.k.gunluk.some((x) => x.metin.startsWith('Yol burada')));
});

test('usta kuralı: yer değişmeden varılmış gibi anlatılmaz', () => {
  const satir = YASAYAN_KURAL.split('\n').find((l) => l.startsWith('- Yer değişmedikçe'));
  assert.ok(satir && satir.length <= 200);
});
