import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { Masa } from '../oyun/masa.mjs';
import { yerUret } from '../oyun/dunya.mjs';
import { duzelt } from '../oyun/bilgi.mjs';

const form = (ad) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } });
function kur(tohum, olaylar = []) {
  const kayit = Masa.yeni({ tohum }), m = new Masa(kayit, { hiz: 0, yay: (o) => olaylar.push(o) });
  for (let x = 1; ; x++) if (['koy', 'kasaba', 'sehir'].includes(yerUret(tohum, x, 0, 3).tur)) { kayit.konum = `${x},0`; break; }
  const pid = m.karakterEkle(form('Bora'), 's').id;
  return { m, pid, k: kayit, y: m.yer() };
}
async function oyna(m, pid, metin) {
  const r = await m.eylem(pid, metin);
  assert.ok(!r.hata, r.hata);
  if (m.kayit.tur.hamle[pid]?.durum === 'zar') await m.zar(pid);
}
// ekranda (replik metni ve oyuncunun yazdığı dışında) tanınmayan hiçbir ad geçmez
function sizinti(m, olaylar) {
  const d = structuredClone(m.gorunum());
  for (const g of d.gunluk) if (g.tur === 'replik' || g.tur === 'oyuncu') delete g.metin;
  const l = m.kisiKayitlari(), bilinen = new Set([...l.filter((q) => q.tanindi), ...m.kayit.oyuncular].flatMap((q) => [q.ad, ...q.ad.split(' ')]));
  const yazi = JSON.stringify([d, olaylar], (a, v) => (a === 'eylem' || a === 'soz' ? undefined : v));
  return l.filter((q) => !q.tanindi).flatMap((q) => [q.ad, q.ad.split(' ')[0]]).filter((a) => !bilinen.has(a) && new RegExp(`(?<![\\p{L}])${a}(?![\\p{L}])`, 'u').test(yazi));
}

test('20 tohumda tanınmayanın adı ekrana çıkmaz', async () => {
  for (let i = 0; i < 20; i++) {
    const olaylar = [], { m, pid, y } = kur(`tanis${i}`, olaylar);
    for (const metin of ['etrafa bakarım', `${y.kisiler[0].ad} ile sohbet ederim`.replace(y.kisiler[0].ad, 'biri'), 'bir şeyler sorarım', 'beklerim']) { await oyna(m, pid, metin); assert.deepEqual(sizinti(m, olaylar), [], `tohum ${i}: ${metin}`); }
  }
});
test('tanis olayı ve ad sorma adı açar', async () => {
  const { m, pid, y } = kur('ad'), [a, b] = y.kisiler;
  m.kisiKayitlari(); a.tanindi = b.tanindi = false;
  const ad = (q) => m.gorunum().yer.kisiler.find((n) => n.id === q.id).ad;
  assert.notEqual(ad(a), a.ad);
  const tarif = a.tarif;
  m.uygula({ tur: 'tanis', kisi: a.id });
  assert.equal(ad(a), a.ad); assert.equal(a.tarif, tarif);
  assert.equal(m.hedefi(`${b.tarif} ile konuşurum`, '').hedef, b);
  await oyna(m, pid, `${b.tarif} olana adın ne diye sorarım`);
  assert.ok(b.tanindi, JSON.stringify(m.kayit.gunluk.slice(-4)));
  assert.equal(ad(b), b.ad);
  assert.ok(m.kayit.gunluk.some((g) => g.tur === 'replik' && g.metin === `Adım ${b.ad}.`));
});
test('uzaktaki çağrılınca gelir ve konuşabilir; yalnız anılınca gelmez', async () => {
  for (const [metin, gelir] of [['X ile bulup konuşurum', null], ["X'i bulup konuşurum", true], ["X'e seslenirim", true], ['xe borcunu sorarım', true], ["X'in yanına giderim", true], ["K'e X'i sorarım", false], ["K'e X nerede diye sorarım", false]]) {
    if (gelir === null) continue;
    const { m, pid, y } = kur('gel'), q = y.uzakta.find((n) => ![...y.kisiler].some((o) => o.ad.split(' ')[0] === n.ad.split(' ')[0])), ad = q.ad.split(' ')[0];
    const yazi = metin.replace('xe', `${ad.toLocaleLowerCase('tr')}e`).replace('X', ad).replace('K', y.kisiler[0].ad.split(' ')[0]);
    await oyna(m, pid, yazi);
    assert.equal(y.kisiler.includes(q), gelir, yazi);
  }
  const { m, y } = kur('gel'), q = y.uzakta[0];
  assert.deepEqual(m.cagir({ eylem: '', soz: `${q.ad}, borcum neydi?` }), [q.id]);
  assert.ok(y.kisiler.length <= 8);
  m.sor = async () => JSON.stringify({ anlati: 'Adam döner.', replikler: [{ kim: q.tarif, soz: 'Buradayım.' }], olaylar: [] });
  m.kayit.usta = { id: 'ollama', model: 'x' };
  await m.ustayaSor({ metin: 'x', oyuncu: null });
  assert.ok(m.kayit.gunluk.some((g) => g.tur === 'replik' && g.kim === q.ad && g.metin === 'Buradayım.'));
});
test('eski sürüm 3 kaydı: satırlarda adı geçen tanınır, bir kez', () => {
  const { m, k, y } = kur('eski'), [a, b] = y.kisiler;
  for (const q of [...y.kisiler, ...y.uzakta]) { delete q.tanindi; delete q.tarif; }
  delete k.tanisma; m.yaz('usta', `${a.ad} selam verir.`);
  new Masa(k, { hiz: 0 });
  assert.ok(a.tanindi); assert.ok(!b.tanindi); assert.equal(k.tanisma, 1);
});
test('sürüm 2 kayda dokunulmaz', () => {
  const kayit = { ...Masa.yeni({ tohum: 'iki' }), surum: 2 }, m = new Masa(kayit, { hiz: 0 });
  m.karakterEkle(form('Bora'), 's');
  const y = m.yer(), g = m.gorunum();
  assert.equal(kayit.tanisma, undefined);
  assert.deepEqual(g.yer.kisiler.map((q) => q.ad), y.kisiler.map((q) => q.ad));
  assert.ok(y.kisiler.every((q) => q.tarif === undefined && q.tanindi === undefined));
});
const gercek = new URL('../kayit/c3a2416494.json', import.meta.url);
test('gerçek kayıt bellekte geçer', { skip: !existsSync(gercek) }, () => {
  const m = new Masa(JSON.parse(readFileSync(gercek, 'utf8')), { hiz: 0 });
  assert.doesNotThrow(() => m.gorunum());
  if (m.kayit.surum >= 3) assert.deepEqual(sizinti(m, []), []);
});
test('yapay zekâ ustanın "Adım X" repliği değişmez, kişi tanınır', async () => {
  const { m, pid, y } = kur('yz'), q = y.kisiler[0];
  m.kisiKayitlari(); q.tanindi = false;
  m.sor = async () => JSON.stringify({ anlati: 'Başını kaldırır.', replikler: [{ kim: q.tarif, soz: `Adım ${q.ad}.` }], olaylar: [] });
  m.kayit.usta = { id: 'ollama', model: 'x' };
  await m.ustayaSor({ metin: 'x', oyuncu: null });
  assert.ok(q.tanindi);
  assert.ok(m.kayit.gunluk.some((g) => g.tur === 'replik' && g.kim === q.ad && g.metin === `Adım ${q.ad}.`));
});
test('kendini tanıtma serbest, kendinden üçüncü ağızla söz etme yakalanır', () => {
  const { m, y } = kur('kendi'), q = y.kisiler[0];
  q.ad = 'Kâmer Kambur';
  const gec = (soz, soruldu) => duzelt(m, { anlati: '', replikler: [{ kim: q.ad, soz }] }, () => 'YAKALANDI', soruldu).replikler[0].soz;
  for (const soz of ['Adım Kâmer.', 'Ben Kâmer, bu hanın sahibiyim', 'Kâmer derler bana', 'Bana Kâmer de', 'İsmim Kâmer Kambur', 'Kâmer. Kâmer Kambur.', 'Ben Kâmer Kambur.']) assert.equal(gec(soz), soz);
  for (const soz of ['Kâmer kapıyı kapattı.', 'Adım Kâmer. Kâmer kapıyı kapattı.', 'Bana Kâmer de gelsin dedi.']) assert.equal(gec(soz), 'YAKALANDI', soz);
  assert.equal(gec('Herkes Kâmer diye bilir.', true), 'Herkes Kâmer diye bilir.');
});
