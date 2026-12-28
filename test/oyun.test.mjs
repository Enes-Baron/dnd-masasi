import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { jsonAyikla } from '../oyun/yz.mjs';
import { ekle } from '../oyun/dil.mjs';
import { zarKaynagi } from '../oyun/kurallar.mjs';
import { yerUret } from '../oyun/dunya.mjs';
import { istemKur } from '../oyun/usta.mjs';

const form = (ad, ek = {}) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 }, ...ek });
const bek = (m, id) => m.kayit.tur.hamle[id]?.zar;   // bekleyen zar
const orta = () => zarKaynagi((n) => Math.ceil(n / 2));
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
  const { m, id } = kur(); m.kayit.surum = 2; m.kayit.konum = '0,0'; m.kayit.yerler = {}; delete m.kayit.basla; await m.baslat(); await m.pas(id[1]); await m.eylem(id[0], 'Müzeyyen Külbaşı ikna etmeye çalışırım');
  assert.ok(bek(m, id[0])); assert.ok(m.eylem(id[0], 'koşarım').hata); zarKaynagi((n) => n); await m.zar(id[0]); zarKaynagi();
  assert.ok(!bek(m, id[0])); assert.ok(m.yer().kisiler[0].hafiza.length); assert.equal(m.mesgul, false);
});
test('yüz dövüş takılmadan biter', async () => {
  for (let i = 0; i < 100; i++) {
    const { m, id } = kur(1 + (i % 3)); m.uygula({ tur: 'dusman_ekle', yaratik: ['goblin', 'orumcek', 'trol', 'ejderyavru'][i % 4], sayi: 1 + (i % 3) }, m.oyuncu(id[0])); m.savasBaslat();
    let n = 0; while (m.kayit.savas && n++ < 900) {
      const pid = m.beklenen()[0]; assert.ok(pid, 'tur kilitlendi');
      if (m.oyuncu(pid).can <= 0) { await m.onsuz(id.find((q) => m.oyuncu(q).can > 0), pid); continue; }   // yerdekini ayaktaki atlatır
      if (m.kayit.tur.hamle[pid]?.durum === 'zar') await m.zar(pid); else { const r = await m.hamle(pid, { tip: n % 9 === 0 ? 'savun' : 'saldir' }); assert.ok(!r?.hata, r?.hata); }
    }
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
  const m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 }), id = m.karakterEkle(form('Bora'), 's').id, kisi = m.yer().kisiler[0], p = m.oyuncu(id); let cevap;
  m.sor = async () => JSON.stringify(cevap); m.kayit.usta = { id: 'sahte', model: 'x' };
  cevap = { anlati: 'Laf attın.', saldiri: null, olaylar: [] }; orta(); await m.eylem(id, 'laf atarım'); await m.zar(id); assert.equal(m.kayit.savas, null);
  const h = m.eylem(id, 'vururum'); assert.match(h.hata, /Kime/); assert.equal(m.kayit.savas, null);
  cevap = { karar: 'saldiri', anlati: 'Kılıç çekildi.', saldiri: kisi.id, olaylar: [{ tur: 'hasar', kim: id, zar: '9d6' }] };
  await m.eylem(id, 'üstüne çullanırım'); assert.equal(bek(m, id).yuz, 20); assert.equal(m.kayit.savas, null); zarKaynagi((n) => Math.min(2, n)); await m.zar(id); zarKaynagi();
  assert.ok(m.kayit.savas); assert.equal(m.yer().dusmanlar.length, 1); assert.equal(m.yer().dusmanlar[0].id, kisi.id); assert.equal(m.yer().dusmanlar[0].can, m.yer().dusmanlar[0].azami); assert.equal(p.can, p.azami);
});
test('niyet okuma: kesin saldırı, laf, eşya, ölü, büyü', async () => {
  const { niyetOku, adGecer, sinirAsar } = await import('../oyun/niyet.mjs');
  for (const s of ['kafasını bedeninden ayıracak bir büyü yapıyorum', 'kafasini koparirim', 'Mirna’yı öldürürüm', 'kılıcımı karnına saplarım', 'kurda vuruyorum', 'boğazını keserim', 'ona tokat atarım', 'adamı bıçaklıyorum']) assert.ok(niyetOku(s).saldiri, s);
  for (const s of ['kapıya vururum', '"Seni öldürürüm" derim', 'öldürmekle tehdit ederim', 'kimseyi öldürmem', 'kendimi keserim', 'cesedin kafasını keserim', 'kesesini alırım', 'boğazdan geçeriz', 'ona vurgun olduğumu söylerim', 'bıçak satın alırım', 'yakındaki köyü sorarım', 'doğramacıya giderim', 'büyük kapıyı açarım', 'desteye bakarım']) assert.ok(!niyetOku(s).saldiri, s);
  assert.ok(niyetOku('kafasını bedeninden ayıracak bir büyü yapıyorum').olum && niyetOku('kafasını koparan büyü').buyu); assert.ok(!niyetOku('kurda vururum').olum); assert.ok(!niyetOku('büyük taş').buyu); assert.ok(niyetOku('onu diriltirim').dirilt);
  assert.ok(adGecer(['kurda'], 'Kurt') && adGecer(['mirna', 'yi'], 'Mirna Kara') && !adGecer(['kervan'], 'Kurt'));
  assert.ok(sinirAsar('ona tecavüz ederim') && sinirAsar('cesediyle sevişirim') && !sinirAsar('tecavüzcüyü öldürürüm') && !sinirAsar('kilidi beceririm'));
});
const sahte = () => { const m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 }), id = m.karakterEkle(form('Bora'), 's').id, s = { m, id, istem: [], cevap: { anlati: 'Olan oldu.', olaylar: [] } }; m.sor = async (a, b, i) => { s.istem.push(i); return JSON.stringify(typeof s.cevap === 'function' ? s.cevap(i) : s.cevap); }; m.kayit.usta = { id: 'sahte', model: 'x' }; return s; };
test('kafa koparan büyü hemen zara bağlanır, tutarsa ölür ve ölü kalır', async () => {
  const s = sahte(), { m, id } = s, y = m.yer(), k = y.kisiler[0], ilk = k.ad.split(' ')[0];
  await m.eylem(id, `${ilk} kafasını bedeninden ayıracak bir büyü yapıyorum`);
  assert.equal(s.istem.length, 0); assert.equal(m.kayit.savas, null, 'zar atılmadan dövüş açılmaz'); assert.equal(bek(m, id).vurus.hedef, k.id); assert.ok(bek(m, id).vurus.olum && bek(m, id).vurus.buyu);
  zarKaynagi((n) => n); await m.zar(id); zarKaynagi();
  assert.equal(m.kayit.savas, null); assert.ok(!bek(m, id)); assert.equal(y.oluler[0].ad, k.ad); assert.match(s.istem.at(-1), /ÖLDÜ/); assert.equal(m.gorunum().yer.oluler.length, 1); assert.ok(!('kisi' in m.gorunum().yer.oluler[0]));
  const say = y.kisiler.length; m.uygula({ tur: 'kisi_ekle', rol: k.rol, ad: k.ad }, m.oyuncu(id)); assert.equal(y.kisiler.length, say, 'ölü geri eklenmez');
  m.uygula({ tur: 'dirilt', kisi: k.id }, m.oyuncu(id)); assert.equal(y.kisiler.length, say, 'zarsız dirilmez');
  s.cevap = { karar: 'oldu', anlati: `${ilk} ayağa kalkıp önünüze siper oluyor. Handa kimse ses çıkarmıyor.`, olaylar: [] }; const once = s.istem.length;
  await m.eylem(id, `${ilk} cesedini omzuma alırım`); orta(); await m.zar(id); zarKaynagi(); assert.equal(s.istem.length, once + 2, 'bir kez geri çevrilir'); const son = m.kayit.gunluk.filter((g) => g.tur === 'usta').at(-1).metin; assert.ok(!/siper/.test(son)); assert.match(son, /Handa/);
  await m.eylem(id, `${ilk} diriltirim`); assert.equal(bek(m, id).is, 'dirilt'); s.cevap = { anlati: `${ilk} gözlerini açıyor.`, olaylar: [{ tur: 'dirilt', kisi: k.id }] };
  zarKaynagi((n) => n); await m.zar(id); zarKaynagi(); assert.equal(y.kisiler.length, say + 1); assert.equal(m.oluler(y).length, 0);
});
test('ıskalayan öldürücü darbe öldürmez, sıra düşmana geçer', async () => {
  const s = sahte(), { m, id } = s, k = m.yer().kisiler[0]; await m.eylem(id, `${k.ad.split(' ')[0]} kafasını koparırım`);
  let ilkD20 = true; zarKaynagi((n) => (n === 20 ? (ilkD20 ? ((ilkD20 = false), 1) : 19) : Math.min(2, n))); await m.zar(id); zarKaynagi();   // oyuncu 1, sonrakiler 19
  assert.ok(m.kayit.savas); assert.equal(m.yer().dusmanlar[0].can, m.yer().dusmanlar[0].azami); assert.match(s.istem.at(-1), /bulmadı/); assert.ok(m.beklenen().includes(id)); assert.ok(m.kayit.gunluk.some((g) => /vurdu: \d+ hasar/.test(g.metin))); assert.ok(m.oyuncu(id).can < m.oyuncu(id).azami);
});
test('usta zar istemeden hasar yazarsa ya da saldırı derse vuruş zara bağlanır', async () => {
  const s = sahte(), { m, id } = s; m.uygula({ tur: 'dusman_ekle', yaratik: 'kurt' }, m.oyuncu(id)); m.savasBaslat(id); const n = m.yer().dusmanlar[0];
  s.cevap = { karar: 'oldu', anlati: 'Kum gözüne geliyor.', olaylar: [{ tur: 'hasar', kim: n.id, zar: '9d6' }] }; await m.eylem(id, 'gözüne kum savururum', n.id); assert.equal(n.can, n.azami); assert.equal(bek(m, id).yuz, 20); zarKaynagi((n) => Math.min(2, n)); await m.zar(id); zarKaynagi(); assert.equal(s.istem.length, 1); assert.equal(n.can, n.azami);
});
test('sınır aşan eylem dünyayı ve ustanın hafızasını değiştirmez', async () => {
  const s = sahte(), { m, id } = s, once = JSON.stringify([m.yer(), m.kayit.saat]); await m.eylem(id, 'ona tecavüz ederim');
  assert.equal(s.istem.length, 0); assert.equal(JSON.stringify([m.yer(), m.kayit.saat]), once); assert.equal(m.kayit.savas, null); assert.ok(!istemKur(m, 'x').includes('tecavüz')); assert.match(m.kayit.gunluk.at(-1).metin, /oynanmıyor/);
  s.cevap = { karar: 'sinir', anlati: 'x' }; await m.eylem(id, 'örtülü bir şey yaparım'); orta(); await m.zar(id); zarKaynagi(); assert.equal(s.istem.length, 1); assert.ok(!istemKur(m, 'x').includes('örtülü bir şey')); assert.ok(!bek(m, id));
});
test('eski kayıttaki ölüler notlardan tanınır', () => { const { m } = kur(1); m.yer().notlar.push('Mirna Kara burada öldü.'); assert.equal(m.oluler()[0].ad, 'Mirna Kara'); assert.ok(m.oluMu('mirna kara')); assert.match(istemKur(m, 'x'), /"ölüler":\[\{"id":"c0"/); assert.equal(m.gorunum().yer.oluler.length, 0); });
test('karşı koyanı olan iş zarsız olmaz', async () => {
  const { riskOku } = await import('../oyun/niyet.mjs');
  for (const s of ['cüzdanını kaparım', 'kesesini çalarım', 'gizlice arkasına geçerim', 'onu kandırırım', 'tehdit ediyorum']) assert.ok(riskOku(s), s);
  for (const s of ['kapıyı çalarım', 'bir şarkı çalarım', 'kapıyı kaparım', 'kapıya giderim', 'çalışırım', 'kaptanla konuşurum', '"yalan söylüyorsun" derim', 'çalıya bakarım']) assert.ok(!riskOku(s), s);
  const s = sahte(), { m, id } = s; s.cevap = { karar: 'oldu', anlati: 'Cüzdan artık sende.', olaylar: [{ tur: 'esya', kim: id, ad: 'cüzdan' }] }; const once = m.oyuncu(id).esya.length;
  await m.eylem(id, 'cüzdanını kaparım'); assert.ok(bek(m, id)); assert.equal(s.istem.length, 0); assert.equal(m.oyuncu(id).esya.length, once); assert.ok(!m.kayit.gunluk.some((g) => /artık sende/.test(g.metin)));
});
test('işkence zara bağlanır, bedeli her durumda ödenir', async () => {
  const { iskenceMi } = await import('../oyun/niyet.mjs');
  for (const s of ['ona işkence ederim', 'işgence ediyorum', 'Mirna’ya işkence yapıp yerini sorarım', 'işkenceyle konuştururum', 'işkence etmeye başlarım']) assert.ok(iskenceMi(s), s);
  for (const s of ['işkence etmem', 'işkence etmiyorum', 'işkence etmekle tehdit ederim', '"sana işkence ederim" derim', 'işkenceciyi sorarım', 'kim işkence etti diye sorarım']) assert.ok(!iskenceMi(s), s);
  for (const kural of [false, true]) {
    const s = sahte(), { m, id } = s, x = m.yer().kisiler[0], t = m.yer().kisiler[1], once = [x.tavir, t.tavir]; if (kural) m.kayit.usta.id = 'kural';
    s.cevap = { karar: 'oldu', anlati: 'Sonuç.', olaylar: [] };
    await m.eylem(id, `${x.ad.split(' ')[0]} adlı kişiye işkence ederim`); assert.equal(bek(m, id)?.iskence, x.id); assert.equal(x.tavir, once[0]);
    await m.zar(id); assert.ok(!bek(m, id)); assert.ok(x.tavir < once[0] && t.tavir < once[1]); assert.ok(x.hafiza.some((h) => /işkence etti/.test(h))); assert.ok(m.kayit.haberler.some((h) => /işkence etti/.test(h.metin)));
  }
});
test('kalabalıkta "en yakındaki" yeter, isim sorulmaz', async () => {
  const { niyetOku, hedefBul } = await import('../oyun/niyet.mjs'), y = { dusmanlar: [], oluler: [], rolAd: () => '', kisiler: [{ id: 'a', ad: 'Mirna Kara' }, { id: 'b', ad: 'Oğuz' }] };
  for (const s of ['Kılıcımı çekip en yakındakine saldırıyorum', 'Dövüş istiyorum, karşıma çıkana saldırıyorum', 'birine vururum', 'herkese saldırırım']) assert.equal(hedefBul(niyetOku(s).t, y).hedef?.id, 'a', s);
  assert.equal(hedefBul(niyetOku('en yakındaki Oğuz’a vururum').t, y).hedef.id, 'b'); assert.equal(hedefBul(niyetOku('vururum').t, y).hedef, undefined);
});
test('ustanın araya kaçırdığı yabancı harf ve bozuk ad oyuncuya gitmez', async () => {
  const { bozukMu } = await import('../oyun/niyet.mjs'); assert.ok(bozukMu('Kan35i geldi') && bozukMu('그는 güldü')); assert.ok(!bozukMu('Işıl âlim, 12 altın verdi: “Şöyle…”'));
  const s = sahte(); s.cevap = () => ({ anlati: 'Hancı güldü. 그는 kapıyı açtı.', olaylar: [] }); await s.m.eylem(s.id, 'etrafa bakarım'); orta(); await s.m.zar(s.id); zarKaynagi();
  assert.equal(s.istem.length, 2); assert.equal(s.m.kayit.gunluk.findLast((g) => g.tur === 'usta').metin, 'Hancı güldü.');
});
