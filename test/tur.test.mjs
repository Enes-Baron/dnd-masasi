import test from 'node:test';
import assert from 'node:assert/strict';
import { Masa } from '../oyun/masa.mjs';
import { zarKaynagi } from '../oyun/kurallar.mjs';
import { etki, dusmanFelaketi } from '../oyun/tur.mjs';

const form = (ad) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } });
const AD = ['Bora', 'Ece', 'Deniz', 'Kaan'];
const kur = (n = 2, tohum = 'deneme') => { const m = new Masa(Masa.yeni({ tohum }), { hiz: 0 }), id = []; for (let i = 0; i < n; i++) id.push(m.karakterEkle(form(AD[i]), 's' + i).id); return { m, id }; };
const sahte = (n = 2) => { const s = kur(n); s.istem = []; s.cevap = { anlati: 'Olan oldu.', olaylar: [] }; s.olay = []; s.m.yay = (e) => s.olay.push(e); s.m.sor = async (a, b, i) => { s.istem.push(i); return JSON.stringify(typeof s.cevap === 'function' ? s.cevap(i) : s.cevap); }; s.m.kayit.usta = { id: 'sahte', model: 'x' }; return s; };
// d20 için sabit yüz, öteki zarlar küçük
const zarSabit = (y20, secim = 2) => zarKaynagi((n) => (n === 20 ? y20 : Math.min(secim, n)));
const at = async (m, pid, y20 = 15) => { zarSabit(y20); try { return await m.zar(pid); } finally { zarKaynagi(); } };
const yazilan = (m, ad) => m.kayit.gunluk.filter((g) => g.tur === 'oyuncu' && g.kim === ad);
const metinler = (m, n = 0) => m.kayit.gunluk.filter((g) => g.n > n).map((g) => g.metin).join('\n');
const dusman = (m, pid, yaratik = 'trol', sayi = 1) => { m.uygula({ tur: 'dusman_ekle', yaratik, sayi }, m.oyuncu(pid)); return m.yer().dusmanlar; };
// dövüşü kurar, sırayı oyuncular önce olacak şekilde dizer
const dovus = (m) => { m.savasBaslat(); m.kayit.savas.sira.sort((a, b) => (a.tip === 'o' ? 0 : 1) - (b.tip === 'o' ? 0 : 1)); };

test('yeni masanın ilk turu ve sonradan katılanın ilk hamlesi günlüğe yazılır', async () => {
  const { m, id } = kur(1); await m.eylem(id[0], 'sandalyeye otururum'); if (m.kayit.tur.hamle[id[0]]) await at(m, id[0]);
  assert.equal(yazilan(m, 'Bora').length, 1);
  const yeni = m.karakterEkle(form('Ece'), 's9').id; await m.eylem(id[0], 'etrafa bakarım'); await at(m, id[0]); await m.eylem(yeni, 'selam veririm'); await at(m, yeni);
  assert.equal(yazilan(m, 'Ece').length, 1); assert.equal(yazilan(m, 'Bora').length, 2);
});
test('iki oyuncu aynı turda yazar, usta tek kez çağrılır ve tek kayıt düşer', async () => {
  const s = sahte(), { m, id } = s, n = m.kayit.sayac;
  await m.eylem(id[0], 'sandalyeye otururum'); await at(m, id[0]); assert.equal(s.istem.length, 0); assert.equal(yazilan(m, 'Bora').length, 0);
  await m.eylem(id[1], 'etrafa bakarım'); await at(m, id[1]);
  assert.equal(s.istem.length, 1); assert.equal(m.kayit.gunluk.filter((g) => g.n > n && g.tur === 'usta').length, 1); assert.equal(yazilan(m, 'Bora').length, 1); assert.equal(yazilan(m, 'Ece').length, 1);
});
test('söz ve eylem yazılan sırayla ve biçimiyle düşer', async () => {
  for (const once of ['soz', 'eylem']) {
    const { m, id } = kur(1); await m.turaYaz(id[0], { soz: 'merhaba', eylem: 'sandalyeye otururum', once }); if (m.kayit.tur.hamle[id[0]]) await at(m, id[0]);
    assert.deepEqual(yazilan(m, 'Bora').map((g) => g.bicim), once === 'soz' ? ['soz', 'eylem'] : ['eylem', 'soz']);
  }
});
test('yalnız söz zarsız, tehdit sözü zarlı', async () => {
  const { m, id } = kur(2);
  await m.turaYaz(id[0], { soz: 'bugün hava güzel' }); assert.equal(m.kayit.tur.hamle[id[0]].durum, 'hazir'); assert.equal(m.kayit.tur.hamle[id[0]].zar, null);
  m.vazgec(id[0]); await m.turaYaz(id[0], { soz: 'seni öldürürüm' }); assert.equal(m.kayit.tur.hamle[id[0]].durum, 'zar'); assert.equal(m.kayit.tur.hamle[id[0]].zar.yuz, 20);
});
test('küçük iş d10, tanınmayan d20', async () => {
  const { m, id } = kur(2); await m.eylem(id[0], 'sandalyeye otururum'); assert.equal(m.kayit.tur.hamle[id[0]].zar.yuz, 10);
  m.vazgec(id[0]); await m.eylem(id[0], 'zımbırtıyı gevelerim'); assert.equal(m.kayit.tur.hamle[id[0]].zar.yuz, 20);
});
const pusu = async (y20) => { const { m, id } = kur(1); dusman(m, id[0]); await m.eylem(id[0], 'pusu kuruyorum'); assert.equal(m.kayit.tur.hamle[id[0]].zar.yuz, 20); const can = m.oyuncu(id[0]).can; await at(m, id[0], y20); return { m, id, can }; };
test('pusu tutunca düşman ilk turunu kaybeder', async () => {
  const { m, id, can } = await pusu(19); assert.ok(m.kayit.savas?.baskin); assert.equal(m.oyuncu(id[0]).can, can);
  if (!/şaşırdı/.test(metinler(m))) await m.hamle(id[0], { tip: 'savun' });
  assert.match(metinler(m), /şaşırdı/); assert.equal(m.oyuncu(id[0]).can, can); assert.ok(!m.kayit.savas?.baskin);
});
test('pusu 20 gelirse ilk darbe kritik', async () => {
  const { m, id } = await pusu(20); assert.ok(m.kayit.savas.kritik);
  const n = m.kayit.sayac; await m.hamle(id[0], { tip: 'saldir' }); await at(m, id[0], 15); assert.match(metinler(m, n), /hasar aldı, kritik/);
});
test('pusu 1 gelirse düşman hemen oynar, tutmazsa dövüş hemen başlamaz', async () => {
  const a = await pusu(1); assert.ok(a.m.kayit.savas); assert.match(metinler(a.m), /vurdu|ıskaladı/);
  const b = await pusu(3); assert.equal(b.m.kayit.savas, null); assert.equal(b.m.yer().tetikte, 1);
});
const resim = (m) => JSON.stringify([m.kayit.oyuncular.map((p) => [p.can, p.mana, p.altin, p.esya, p.durum, p.hakkinda]), m.yer().dusmanlar.map((n) => [n.can, !!n.sersem]), m.yer().kisiler.map((k) => [k.tavir]), m.yer().tetikte ?? 0, Object.keys(m.kayit.bilinen).length]);
test('1 ve 20 her iş türünde oyun durumunu değiştirir', () => {
  for (const is of ['vurus', 'buyu', 'gizli', 'soz', 'beden', 'ara', 'sifa', 'genel', 'kucuk']) for (const iyi of [false, true]) for (const secim of [1, 2, 3]) {
    const { m, id } = kur(2), p = m.oyuncu(id[0]); const l = dusman(m, id[0], 'trol', 2);
    zarKaynagi((n) => Math.min(secim, n)); const once = resim(m), s = etki(m, p, { zar: { is, vurus: { hedef: l[0].id } } }, iyi); zarKaynagi();
    assert.ok(s, `${is} ${iyi} ${secim} etkisiz`); assert.notEqual(resim(m), once, `${is} ${iyi} ${secim}: ${s}`);
  }
});
test('vuruşta 1 ve 20 etki kaydı bırakır', async () => {
  for (const y20 of [1, 20]) {
    const { m, id } = kur(1); dusman(m, id[0]); dovus(m); await m.hamle(id[0], { tip: 'saldir' }); await at(m, id[0], y20);
    assert.ok(m.kayit.gunluk.some((g) => g.etki === (y20 === 1 ? 'kotu' : 'iyi')), String(y20));
  }
});
test('düşman 1 atınca durum değişir', () => {
  for (const sayi of [1, 3]) for (const secim of [1, 2, 3]) { const { m, id } = kur(1), l = dusman(m, id[0], 'goblin', sayi); zarKaynagi((n) => Math.min(secim, n)); const once = resim(m); dusmanFelaketi(m, l[0]); zarKaynagi(); assert.notEqual(resim(m), once, `${sayi} ${secim}`); }
});
test('hedefi düşen hamle başka düşmana döner, yoksa boşa gider', async () => {
  for (const sayi of [2, 1]) {
    const { m, id } = kur(2), l = dusman(m, id[0], 'goblin', sayi); dovus(m); const [a, b] = l; a.can = 1; if (b) b.can = b.azami = 90;
    for (const p of id) { const r = await m.hamle(p, { tip: 'saldir', hedef: a.id }); assert.ok(!r?.hata, r?.hata); }
    zarSabit(19); await m.zar(id[0]); await m.zar(id[1]); zarKaynagi();
    assert.ok(!m.yer().dusmanlar.includes(a)); if (b) assert.ok(b.can < 90, 'ikinci darbe ötekine'); else assert.match(metinler(m), /boşa gitti/);
  }
});
test('tur içinde yıkılan oynayamaz', async () => {
  const { m, id } = kur(2), [d] = dusman(m, id[0]); dovus(m);
  await m.hamle(id[0], { tip: 'saldir' }); await at(m, id[0], 19); m.oyuncu(id[0]).can = 0; zarSabit(15); await m.hamle(id[1], { tip: 'savun' }); zarKaynagi(); // düşman 1 atıp kendini yaralamasın
  assert.match(metinler(m), /Bora yere yığıldığı için/); assert.equal(d.can, d.azami);
  m.oyuncu(id[0]).can = 0; assert.ok((await m.hamle(id[0], { tip: 'savun' })).hata);
});
test('kopan oyuncu kendiliğinden atlanmaz, onsuz ile atlanır, dönünce beklenir', async () => {
  const { m, id } = kur(2); await m.eylem(id[0], 'sandalyeye otururum'); await at(m, id[0]);
  assert.deepEqual(m.beklenen(), [id[1]]); assert.equal(yazilan(m, 'Bora').length, 0); assert.ok(m.onsuz(id[0], id[1], true).hata);
  await m.onsuz(id[0], id[1], false); assert.equal(yazilan(m, 'Bora').length, 1); assert.deepEqual(m.beklenen(), [id[0]]);
  m.dondu(id[1]); assert.deepEqual(m.beklenen(), id);
  m.oyuncu(id[1]).can = 0; await m.eylem(id[0], 'etrafa bakarım'); await at(m, id[0]); const r = await m.onsuz(id[0], id[1], true); assert.ok(!r?.hata, r?.hata); assert.equal(yazilan(m, 'Bora').length, 2);
});
test('pas turu ilerletir, vazgec zardan sonra reddedilir', async () => {
  const { m, id } = kur(2); await m.pas(id[0]); await m.pas(id[1]); assert.equal(m.kayit.tur.no, 2); assert.match(metinler(m), /zaman akıyor/);
  await m.eylem(id[0], 'sandalyeye otururum'); assert.ok(!m.vazgec(id[0]).hata); await m.eylem(id[0], 'sandalyeye otururum'); await at(m, id[0]); assert.match(m.vazgec(id[0]).hata, /Zar atıldı/);
  await m.pas(id[1]); assert.equal(m.kayit.tur.no, 3); assert.equal(yazilan(m, 'Bora').length, 1);
});
test('replik ölü ya da oyuncu adına yazılmaz', async () => {
  const s = sahte(), { m, id } = s, k = m.yer().kisiler[0]; m.yer().notlar.push('Mirna Kara burada öldü.');
  s.cevap = { anlati: 'Olan oldu.', olaylar: [], replikler: [{ kim: 'Mirna Kara', soz: 'Ben buradayım' }, { kim: 'Bora', soz: 'Ben yaparım' }, { kim: 'ece', soz: 'Tamam' }, { kim: k.ad, soz: 'Hoş geldiniz' }] };
  for (const p of id) { await m.eylem(p, 'sandalyeye otururum'); await at(m, p); }
  assert.deepEqual(m.kayit.gunluk.filter((g) => g.tur === 'replik').map((g) => g.kim), [k.ad]);
});
test('sınır aşan hamle yalnız kendisi elenir, öteki sürer', async () => {
  const s = sahte(), { m, id } = s; await m.eylem(id[0], 'ona tecavüz ederim'); assert.equal(s.istem.length, 0); assert.ok(m.beklenen().includes(id[0]));
  await m.eylem(id[0], 'sandalyeye otururum'); await at(m, id[0]); await m.eylem(id[1], 'etrafa bakarım'); await at(m, id[1]); assert.equal(s.istem.length, 1);
  s.cevap = () => (s.istem.length === 2 ? { karar: 'sinir', sinir: id[0], anlati: 'x' } : { anlati: 'Kalanlar sürdü.', olaylar: [] });
  await m.eylem(id[0], 'gizli bir şey yaparım'); await at(m, id[0]); await m.eylem(id[1], 'masayı silerim'); await at(m, id[1]);
  assert.equal(s.istem.length, 3); assert.ok(yazilan(m, 'Bora').at(-1).disi); assert.ok(!yazilan(m, 'Ece').at(-1).disi); assert.match(metinler(m), /Kalanlar sürdü/); assert.ok(!s.istem.at(-1).includes('gizli bir şey'));
});
test('usta saldırı deyince vuruş doğru oyuncuya yazılır', async () => {
  const s = sahte(), { m, id } = s, k = m.yer().kisiler[0];
  s.cevap = { karar: 'saldiri', saldiri: k.id, anlati: 'Kavga çıktı.', olaylar: [] };
  await m.eylem(id[0], 'sandalyeye otururum'); await at(m, id[0]); await m.eylem(id[1], 'üstüne çullanırım'); await at(m, id[1], 19);
  assert.ok(m.kayit.savas); assert.deepEqual(s.olay.filter((e) => e.tur === 'vurus' && AD.length && id.includes(e.kimden)).map((e) => e.kimden), [id[1]]);
});
test('üç ve dört oyunculu turda olaylar düşmez', async () => {
  for (const n of [3, 4]) {
    const s = sahte(n), { m, id } = s, altin = m.oyuncu(id[0]).altin, adet = 10 + 5 * (n - 1);
    s.cevap = { anlati: 'Olan oldu.', olaylar: Array.from({ length: adet }, () => ({ tur: 'altin', kim: id[0], miktar: 1 })) };
    for (const p of id) { await m.eylem(p, 'sandalyeye otururum'); await at(m, p); }
    assert.equal(s.istem.length, 1); assert.equal(m.oyuncu(id[0]).altin, altin + adet);
  }
});
test('kurallı ustada her oyuncunun hamlesinin anlatıda karşılığı var', async () => {
  const isler = ['sandalyeye otururum', 'etrafa bakarım', 'selam veririm', 'sohbet ederim', 'biraz dinlenirim', 'bir şeyler içerim'];
  for (let t = 0; t < 30; t++) {
    const { m, id } = kur(4, 'ad' + t);
    for (const [i, p] of id.entries()) { await m.eylem(p, isler[(t + i) % isler.length]); await at(m, p); }
    const a = m.kayit.gunluk.filter((g) => g.tur === 'usta').at(-1).metin; for (const ad of AD) assert.ok(a.includes(ad), `${t} ${ad}: ${a}`);
  }
});
test('eski biçimli kayıt açılıp oynanır', async () => {
  const { m, id } = kur(2); dusman(m, id[0]); dovus(m); const k = JSON.parse(JSON.stringify(m.kayit));
  delete k.tur; delete k.onsuz; k.bekleyen = { [id[0]]: { yuz: 20 } }; k.savas.yurudu = true;
  const e = new Masa(k, { hiz: 0 }); assert.ok(!('bekleyen' in e.kayit)); assert.deepEqual(e.kayit.savas.yurudu, {});
  for (const p of id) { const r = await e.hamle(p, { tip: 'savun' }); assert.ok(!r?.hata, r?.hata); }
  assert.equal(e.kayit.tur.no, 2);
});
test('tohumlu 60 turluk karışık döngü kilitlenmez', async () => {
  for (const tohum of [1, 2, 3, 4, 5, 6]) {
    let x = tohum * 7919; const rng = (n) => { x = (x * 48271) % 2147483647; return x % n; };
    zarKaynagi((n) => 1 + rng(n));
    const { m, id } = kur(2 + (tohum % 3), 'dongu' + tohum);
    const isler = ['sandalyeye otururum', 'etrafa bakarım', 'pusu kuruyorum', 'kilidi zorlarım', 'ona vururum', 'zımbırtıyı gevelerim', 'gizlice arkasına geçerim', 'selam veririm'];
    let adim = 0;
    while (m.kayit.tur.no <= 60 && adim++ < 2000) {
      if (rng(15) === 0 && !m.kayit.savas) { dusman(m, id[0], ['goblin', 'orumcek', 'trol'][rng(3)], 1 + rng(3)); if (rng(2)) m.savasBaslat(); }
      const bek = m.beklenen(); if (!bek.length) { const geri = id.find((p) => m.kayit.onsuz[p] === 'yok'); if (geri) { m.dondu(geri); continue; } assert.fail('beklenen yok, tur no ' + m.kayit.tur.no); }
      const p = bek[rng(bek.length)], h = m.kayit.tur.hamle[p], o = m.oyuncu(p);
      if (h?.durum === 'zar') await m.zar(p);
      else if (o.can <= 0) { const d = id.find((q) => q !== p && m.oyuncu(q).can > 0); if (d) await m.onsuz(d, p); else await m.pas(p); }
      else if (rng(12) === 0) await m.pas(p);
      else if (rng(25) === 0 && bek.length > 1) await m.onsuz(id.find((q) => q !== p), p, false);
      else if (m.kayit.savas && rng(3)) await m.hamle(p, { tip: ['saldir', 'saldir', 'savun', 'iksir', 'kac'][rng(5)] });
      else await m.turaYaz(p, { eylem: isler[rng(isler.length)], soz: rng(3) ? '' : 'yoksa pişman olursun' });
      assert.ok(!m.mesgul);
      for (const q of m.kayit.oyuncular) assert.ok(Number.isFinite(q.can) && q.can >= 0, 'can ' + q.can);
      for (const n of m.yer().dusmanlar) assert.ok(Number.isFinite(n.can));
      if (!m.beklenen().length) assert.ok(!Object.values(m.kayit.tur.hamle).some((v) => v.durum === 'hazir'), 'hazır hamle takılı kaldı');
    }
    assert.ok(m.kayit.tur.no > 60, `kilit: tohum ${tohum}, tur ${m.kayit.tur.no}`);
    assert.ok(!/Bir şey ters gitti/.test(metinler(m)));
  }
  zarKaynagi();
});
