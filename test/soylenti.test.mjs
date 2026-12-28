import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { halk } from '../oyun/yasayan.mjs';
import { yerUret, yerlesim } from '../oyun/dunya.mjs';
import { istemKur } from '../oyun/usta.mjs';
import { ustaBilgisi, soylentiSorar } from '../oyun/bilgi.mjs';

const form = { ad: 'Bora', irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } };
const SORU = 'Harun ile oturup buralarda dolaşan tuhaf hikâyeleri sorarım';
const NOT = /henüz belirlenmedi/;
// Yerleşimde bir masa; en az iki kişi göz önünde, en az biri uzakta; usta sahte
function kur(surum) {
  const kayit = Masa.yeni({ tohum: 'soylenti' }); if (surum) kayit.surum = surum;
  const s = { cevap: null }, m = new Masa(kayit, { hiz: 0, sor: async () => JSON.stringify({ karar: 'oldu', anlati: 'Konuşurlar.', ...s.cevap }) });
  kayit.usta = { id: 'sahte', model: 'x' };
  for (let x = 1; ; x++) if (['kasaba', 'sehir'].includes(yerUret(kayit.tohum, x, 0, 3).tur)) { kayit.konum = `${x},0`; break; }
  const id = m.karakterEkle(form, 's').id, y = m.yer();
  y.uzakta ??= [];
  if (!y.uzakta.length) y.uzakta.push(y.kisiler.pop());
  const p = m.oyuncu(id), yakin = m.komsular();
  const sor = async (cevap, eylem = SORU) => { s.cevap = cevap; const n = kayit.gunluk.at(-1)?.n ?? 0; await m.ustayaSor({ oyuncu: p, eylem, metin: eylem }); return kayit.gunluk.filter((g) => g.n > n); };
  return { m, k: kayit, y, p, id, yakin, sor, liste: () => kayit.soylentiler ?? [] };
}
const de = (kim, soz) => ({ replikler: [{ kim: kim.ad, soz }] });

test('istem söylenti kuralını ve soran tura özel hedefleri taşır', () => {
  const { m, k, yakin } = kur();
  const soran = istemKur(m, { metin: 'x', eylem: SORU });
  assert.match(soran, /olaysız söylenti anlatılmaz/);
  const satir = soran.split('\n').find((l) => l.startsWith('OYUNCU SÖYLENTİ SORUYOR'));
  assert.ok(satir && yakin.some((n) => satir.includes(`${n.id} (${n.ad})`)));
  assert.doesNotMatch(istemKur(m, { metin: 'x', eylem: 'etrafa bakarım' }), /SÖYLENTİ SORUYOR/);
  k.soylentiler = [1, 2, 3].map((i) => ({ id: `s${i}`, metin: `söz ${i}`, gercek: 'g', hedef: `9,${i}`, gun: 1, durum: 'duyuldu' }));
  assert.doesNotMatch(istemKur(m, { metin: 'x', eylem: SORU }), /SÖYLENTİ SORUYOR/);
  assert.ok(ustaBilgisi(m).length <= 2800);
});
test('istemde ad ile kimlik bir arada, uzaktakiler konuşamaz diye işaretli', () => {
  const { m, y } = kur(), b = ustaBilgisi(m);
  for (const q of y.kisiler) assert.ok(b.includes(`- ${q.ad} [id ${q.id}]`), q.ad);
  assert.match(b, /UZAKTA \(konuşamaz/);
});
test('soru kalıpları', () => {
  for (const eylem of [SORU, 'ne var ne yok', 'Buralarda neler duydun?', 'hancıya dedikodu sorarım', 'bir söylenti var mı']) assert.ok(soylentiSorar({ eylem }), eylem);
  for (const eylem of ['etrafa bakarım', 'masaları silerim', 'çocuklara hikâye uydururum', 'hancıya fiyat sorarım']) assert.ok(!soylentiSorar({ eylem }), eylem);
  assert.ok(soylentiSorar({ hamleler: [{ eylem: '', soz: 'Ne duydun bu aralar' }] }));
});
test('olay gelmezse replikteki yer adından söylenti kaydedilir, not ekrana ve halka geçmez', async () => {
  for (const [kesme, ek] of [["'", 'nde'], ['’', 'nde'], ["'", 'ye'], ['', 'nde']]) {
    const { m, y, yakin, sor, liste } = kur(), hedef = yakin[0], kim = y.kisiler[0];
    const soz = `${hedef.ad}${kesme}${ek} geceleri çan çalmadan ses duyulur derler.`;
    await sor(de(kim, soz));
    assert.equal(liste().length, 1, soz);
    const s = liste()[0];
    assert.equal(s.metin, soz); assert.equal(s.hedef, hedef.id); assert.equal(s.anlatan, kim.id); assert.match(s.gercek, NOT);
    assert.equal(m.gorunum().soylentiler.length, 1);
    assert.doesNotMatch(JSON.stringify(m.gorunum()), NOT);
    assert.ok(!halk(y).some((q) => q.bilir?.some((b) => NOT.test(b.anlatim))));
    // aynı hedefe ikinci açılmaz
    await sor(de(kim, `${hedef.ad}${kesme}${ek} bir de ışık görülmüş.`));
    assert.equal(liste().length, 1);
  }
});
test('hedef yer sonradan ya da önceden kurulmuş olsun, not kimsenin ağzına geçmez', async () => {
  for (const once of [false, true]) {
    const { m, k, y, yakin, sor, liste } = kur(), hedef = yakin[0], ev = k.konum;
    if (once) { k.konum = hedef.id; m.yer(); k.konum = ev; }
    await sor(de(y.kisiler[0], `${hedef.ad} tarafında tuhaf sesler var.`));
    assert.equal(liste().length, 1);
    k.konum = hedef.id;
    const orasi = m.yer();
    assert.ok(!halk(orasi).some((q) => q.bilir?.some((b) => NOT.test(b.anlatim))));
    assert.doesNotMatch(JSON.stringify(m.gorunum()), NOT);
  }
});
test('yer adı geçmeyen replik, sorulmayan tur, 3 sınırı ve gelen olay: yakalama yok', async () => {
  const { k, y, yakin, sor, liste } = kur(), kim = y.kisiler[0], soz = `${yakin[0].ad} tarafında ses duyulurmuş.`;
  await sor(de(kim, 'Geceleri bir ses duyulur derler.')); assert.equal(liste().length, 0);
  await sor(de(kim, soz), 'etrafa bakarım'); assert.equal(liste().length, 0);
  await sor({ replikler: [{ kim: 'Gezgin Yolcu', soz }] }); assert.equal(liste().length, 0);
  await sor({ ...de(kim, soz), olaylar: [{ tur: 'soylenti', metin: 'başka söz', gercek: 'asıl', hedef: yakin[1].id, anlatan: kim.id }] });
  assert.deepEqual(liste().map((s) => s.metin), ['başka söz']);
  k.soylentiler = [1, 2, 3].map((i) => ({ id: `s${i}`, metin: `söz ${i}`, gercek: 'g', hedef: `9,${i}`, gun: 1, durum: 'duyuldu' }));
  await sor(de(kim, soz)); assert.equal(liste().length, 3);
});
test('uzaktaki susar, uydurma yolcu geçer, sahneye getirilen konuşur', async () => {
  const { y, sor } = kur(), uzak = y.uzakta[0], ilk = uzak.ad.split(' ')[0];
  const cevap = { replikler: [{ kim: uzak.ad, soz: 'Ben buradayım.' }, { kim: uzak.id, soz: 'Kimliğimle.' }, { kim: ilk, soz: 'İlk adımla.' }, { kim: 'Gezgin Yolcu', soz: 'Yoldan geldim.' }] };
  const konusan = (l) => l.filter((g) => g.tur === 'replik').map((g) => g.kim);
  const adasVar = y.kisiler.some((q) => q.ad.split(' ')[0] === ilk);
  assert.deepEqual(konusan(await sor(cevap)), adasVar ? [ilk, 'Gezgin Yolcu'] : ['Gezgin Yolcu']);
  const say = halk(y).length;
  const l = await sor({ replikler: [{ kim: uzak.ad, soz: 'Geldim.' }], olaylar: [{ tur: 'kisi_ekle', ad: uzak.ad, rol: 'koylu' }] });
  assert.deepEqual(konusan(l), [uzak.ad]);
  assert.ok(y.kisiler.includes(uzak) && !y.uzakta.includes(uzak)); assert.equal(halk(y).length, say);
});
test('sürüm 2: uzaktaki susturulmaz, söylenti yakalanmaz, ek satır yok', async () => {
  const { m, y, yakin, sor, liste } = kur(2), uzak = y.uzakta[0];
  const l = await sor({ replikler: [{ kim: uzak.ad, soz: `${yakin[0].ad} tarafında ses var.` }, { kim: y.kisiler[0].ad, soz: `${yakin[0].ad} tarafında ses var.` }] });
  assert.equal(l.filter((g) => g.tur === 'replik').length, 2);
  assert.equal(liste().length, 0);
  assert.doesNotMatch(istemKur(m, { metin: 'x', eylem: SORU }), /SÖYLENTİ SORUYOR|olaysız söylenti/);
});
test('tavir oyuncu id\'siyle gelirse hata vermez, kimse değişmez', async (t) => {
  const { m, y, id, sor } = kur(), once = JSON.stringify([y.kisiler, y.uzakta]), hata = t.mock.method(console, 'error', () => {});
  await sor({ olaylar: [{ tur: 'tavir', kisi: id, miktar: 10, neden: 'x' }] });
  m.uygula({ tur: 'tavir', kisi: id, miktar: 10, neden: 'x' });
  assert.equal(hata.mock.callCount(), 0);
  assert.equal(JSON.stringify([y.kisiler, y.uzakta]), once);
});
test('çok sayıda dünyada konum ve açılarda -0 yok', () => {
  const eksiSifir = [];
  for (let t = 0; t < 150; t++) for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
    const tohum = `sifir${t}`;
    for (const n of yerlesim(tohum, yerUret(tohum, x, z, 3))) for (const alan of ['x', 'z', 'don', 'olcek']) if (Object.is(n[alan], -0)) eksiSifir.push(`${tohum} ${x},${z} ${n.id}.${alan}`);
  }
  assert.deepEqual(eksiSifir.slice(0, 5), []);
});

test('anlatıda tırnakla tekrar edilen replik çıkar, yarım kalacak cümle ve sürüm 2 aynı kalır', async () => {
  const soz = "Sakladığım bir şey yok. Ama Lodos'u soracaksan kışlaya git…", tirnak = `“Sakladığım bir şey yok. Ama Lodos’u  soracaksan kışlaya git.”`;
  const durumlar = [
    [`Kadın doğrulur. ${tirnak} Sonra susar.`, 'Kadın doğrulur. Sonra susar.'],
    [`Kadın doğrulur. "${soz}"`, 'Kadın doğrulur.'],
    [`Kadın omuz silkiyor: "${soz}"`, 'Kadın omuz silkiyor.'],
    [`Kadın dedi ki: "${soz}"`],
    [`Kadın, "${soz}" diye mırıldanır.`],
    [`Kadın doğrulur. "${soz}" diyor.`],
    [`"${soz}"`],
    [`Tabelada "Kışla" yazar.`],
  ];
  for (const surum of [undefined, 2]) {
    const { y, sor } = kur(surum);
    for (const [anlati, beklenen = anlati] of durumlar) {
      const l = await sor({ anlati, ...de(y.kisiler[0], soz) }, 'etrafa bakarım');
      assert.equal(l.find((g) => g.tur === 'usta').metin, surum ? anlati : beklenen);
      assert.equal(l.filter((g) => g.tur === 'replik').length, 1);
    }
  }
});
