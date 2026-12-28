import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { halk } from '../oyun/yasayan.mjs';
import { yerUret } from '../oyun/dunya.mjs';
import { istemKur, kuralliUsta } from '../oyun/usta.mjs';
import { ustaBilgisi, yakinYerler, niyetMetni } from '../oyun/bilgi.mjs';
import { niyetOku } from '../oyun/niyet.mjs';

const form = (ad) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } });
function kur(tohum = 'halk', turler = ['kasaba', 'sehir']) {
  const kayit = Masa.yeni({ tohum }), m = new Masa(kayit, { hiz: 0 });
  for (let x = 1; ; x++) if (turler.includes(yerUret(kayit.tohum, x, 0, 3).tur)) { kayit.konum = `${x},0`; break; }
  const id = m.karakterEkle(form('Bora'), 's').id;
  return { m, k: kayit, y: m.yer(), p: m.oyuncu(id) };
}

test('bilgi bloğu sınırı aşmaz, sırları işaretler', () => {
  for (const t of ['halk', 'a', 'b', 'c', 'd']) {
    const { m, y, k } = kur(t, ['sehir']);
    for (const q of halk(y)) q.hafiza.push('çok uzun bir hatıra '.repeat(8));
    y.olanlar = [{ gun: 1, metin: 'Değirmen yandı.' }];
    k.soylentiler = [{ id: 's1', metin: 'duyulan söz', gercek: 'ASILGERCEK', hedef: y.id, gun: 1, durum: 'yerlesti' }];
    const b = ustaBilgisi(m);
    assert.ok(b.length <= 2800, `${b.length}`);
    assert.match(b.split('\n')[0], /söyleme/);
    for (const parca of ['SIRLAR', 'ASILGERCEK', 'SÖYLENTİ HEDEFİ', y.kisiler[0].id]) assert.ok(b.includes(parca), parca);
    const istem = istemKur(m, 'etrafa bakarım');
    assert.ok(istem.includes('GİZLİ BİLGİ') && !istem.includes('"kisiler":'));
    assert.ok(istem.length < 28000, `${istem.length}`);
  }
});

test('sürüm 2 istemi değişmez', () => {
  const m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 });
  m.kayit.surum = 2;
  const s = istemKur(m, 'x');
  assert.equal(ustaBilgisi(m), '');
  assert.ok(s.includes('"kisiler":') && !s.includes('GİZLİ BİLGİ') && !s.includes('YAŞAYAN HALK') && !s.includes('satin_al'));
});

test('satın alma cümlesi satin_al üretir, olmayan mal üretmez', () => {
  const { m, y, p } = kur();
  const d = y.dukkanlar[0], sahip = halk(y).find((q) => q.id === d.sahip), mal = d.mal[0];
  if (!y.kisiler.includes(sahip)) { y.uzakta = y.uzakta.filter((q) => q !== sahip); y.kisiler.push(sahip); }
  p.altin = 999;
  for (const eylem of [`${sahip.ad.split(' ')[0]}'den 13 altına ${mal.ad.toLocaleLowerCase('tr')} almak istiyorum`, `${mal.ad} satın alıyorum`]) {
    const c = kuralliUsta(m, { oyuncu: p, eylem });
    const o = c.olaylar.filter((x) => x.tur === 'satin_al');
    assert.equal(o.length, 1, `${eylem}: ${c.anlati}`);
    assert.equal(o[0].kim, p.id);
    assert.ok(y.dukkanlar.some((q) => q.id === o[0].dukkan && q.mal.some((x) => x.ad === o[0].mal)));
  }
  const yok = kuralliUsta(m, { oyuncu: p, eylem: 'bir ejderha yumurtası satın alıyorum' });
  assert.ok(!yok.olaylar.some((x) => x.tur === 'satin_al'));
  assert.equal(yok.replikler.length, 1);
  p.altin = 0;
  assert.ok(!kuralliUsta(m, { oyuncu: p, eylem: `${mal.ad} satın alıyorum` }).olaylar.some((x) => x.tur === 'satin_al'));
});

test('200 sohbette söylenti çıkar; hedef geçerli, gerçek dolu, yer tutucu yok', () => {
  const cikan = [];
  for (let t = 0; t < 10; t++) {
    const { m, k, y, p } = kur(`soz${t}`);
    const gecerli = new Set(yakinYerler(m).map((n) => n.id));
    for (let i = 0; i < 20; i++) {
      k.sayac++;
      const q = y.kisiler[i % y.kisiler.length];
      for (const o of kuralliUsta(m, { oyuncu: p, eylem: `${q.ad.split(' ')[0]}, ne haber?` }).olaylar.filter((x) => x.tur === 'soylenti')) {
        assert.ok(gecerli.has(o.hedef));
        assert.ok(o.gercek.length > 20 && o.metin.length > 20);
        assert.doesNotMatch(o.metin + o.gercek, /[{}]|undefined|null/);
        assert.ok(halk(y).some((x) => x.id === o.anlatan));
        cikan.push(o);
        k.soylentiler.push({ ...o, id: `s${cikan.length}`, gun: 1, durum: 'bitti' });
      }
    }
  }
  assert.ok(cikan.length >= 30, `${cikan.length}`);
  assert.ok(new Set(cikan.map((o) => o.tema)).size >= 8);
});

test('sır başarısız iknada geçmez, büyük başarıda açılır', () => {
  const { m, k, y, p } = kur();
  const sir = y.sirlar[0];
  let q = halk(y).find((x) => x.id === sir.kim[0]);
  if (!y.kisiler.includes(q)) { y.uzakta = y.uzakta.filter((x) => x !== q); y.kisiler.push(q); }
  const eylem = `${q.ad.split(' ')[0]} adlı kişiyi ikna ederim`;
  for (let i = 0; i < 20; i++) {
    k.sayac++;
    const c = kuralliUsta(m, { oyuncu: p, eylem, zar: { dogal: 5, basari: false }, sonuc: 'basarisiz' });
    assert.ok(!JSON.stringify(c).includes(sir.metin));
    assert.ok(!c.olaylar.some((o) => o.tur === 'sir_acildi'));
  }
  const c = kuralliUsta(m, { oyuncu: p, eylem, zar: { dogal: 20, basari: true }, sonuc: 'kusursuz' });
  assert.ok(c.olaylar.some((o) => o.tur === 'sir_acildi' && o.id === sir.id), c.anlati);
});

test('varışta söylentinin izi görülür, çözümü söylenmez; yokken olan anılır', () => {
  const { m, k, y, p } = kur();
  k.soylentiler = [{ id: 's1', metin: 'duyulan söz', gercek: 'ASILGERCEK', hedef: y.id, kim: [y.kisiler[0].id], gun: 1, durum: 'yerlesti' }];
  y.olanlar = [{ gun: 2, metin: 'Değirmen yandı.' }];
  const c = kuralliUsta(m, { tip: 'varis', oyuncu: p, metin: 'vardı' });
  assert.ok(c.anlati.includes(y.kisiler[0].ad.split(' ')[0]));
  assert.ok(c.replikler.some((r) => r.soz.includes('Değirmen yandı.')));
  assert.ok(!JSON.stringify(c).includes('ASILGERCEK'));
});

test('20 tohumda tarifler dahil bilgi bloğu 2800 karakteri aşmaz', () => {
  for (let i = 0; i < 20; i++) {
    const { m, y } = kur(`sinir${i}`);
    m.kisiKayitlari();
    for (const q of halk(y)) { q.tanindi = false; q.hafiza.push('çok uzun bir hatıra '.repeat(8)); }
    const b = ustaBilgisi(m);
    assert.ok(b.length <= 2800, `sinir${i}: ${b.length}`);
  }
});
test('döv ve avla yalnız yaşayan dünyada saldırı sayılır', () => {
  const { m, k } = kur(), saldiri = (s) => niyetOku(niyetMetni(m, s)).saldiri;
  for (const s of ['rüstemi döv', 'domuz avla', 'rüstemi döverim', 'domuz avlıyorum']) assert.ok(saldiri(s), s);
  for (const s of ['dövüşü izle', 'dövme yaptır', 'demir döv', 'avluya bakarım', 'rüstemi dövmüyorum']) assert.ok(!saldiri(s), s);
  k.surum = 2;
  for (const s of ['rüstemi döv', 'domuz avla']) assert.ok(!saldiri(s), s);
});
