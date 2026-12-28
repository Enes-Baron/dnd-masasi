import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kasabaKur, rutinde, dertAdimi, soylentiBagla, adlariBul } from '../oyun/kasaba.mjs';
import { BAG_TURLERI } from '../oyun/parcalar.mjs';

const YER_AD = { koy: 'Kefilköy', kasaba: 'Tuzlu Kuyu Kasabası', sehir: 'Kızıl Söğüt Şehri' };
const yer = (tur, i = 0, biyom = ['ova', 'orman', 'dag', 'col', 'kiyi', 'kar', 'bataklik', 'kul'][i % 8]) => ({ id: `${i},1`, tur, biyom, ad: YER_AD[tur] ?? `Kör Pınar ${tur}` });
const NUFUS = { koy: [6, 9], kasaba: [10, 14], sehir: [16, 22], han: [4, 10], kale: [4, 10], liman: [4, 10], tapinak: [4, 10], maden: [4, 10], kamp: [4, 10], yaban: [0, 2], harabe: [0, 2], magara: [0, 2], mezarlik: [0, 2], taslar: [0, 2], kule: [1, 2] };
const SOYLENTI = { id: 's1', metin: 'Kefilköy\'de demirci Leyla\'nın örsü geceleri kendi kendine çalıyormuş.', gercek: 'Harun geceleri gizlice silah dövüyor.' };
const hepsi = () => Object.keys(NUFUS).flatMap((tur) => Array.from({ length: 25 }, (_, i) => [tur, kasabaKur('t' + i, yer(tur, i), i % 3 ? {} : { soylentiler: NUFUS[tur][0] >= 4 ? [SOYLENTI] : [] })]));
const ORNEKLER = hepsi();

test('aynı tohum aynı sonuç', () => {
  const a = kasabaKur('x', yer('kasaba'), { soylentiler: [SOYLENTI] });
  assert.deepEqual(a, kasabaKur('x', yer('kasaba'), { soylentiler: [SOYLENTI] }));
  assert.notDeepEqual(a.kisiler, kasabaKur('y', yer('kasaba')).kisiler);
});

test('nüfus sınırı, tek ad, tek kimlik, dükkân sahibi', () => {
  for (const [tur, k] of ORNEKLER) {
    const [az, cok] = NUFUS[tur];
    assert.ok(k.kisiler.length >= az && k.kisiler.length <= cok, `${tur} ${k.kisiler.length}`);
    assert.equal(new Set(k.kisiler.map((x) => x.ad.split(' ')[0])).size, k.kisiler.length);
    assert.equal(new Set(k.kisiler.map((x) => x.id)).size, k.kisiler.length);
    assert.equal(new Set(k.dukkanlar.map((d) => d.tur)).size, k.dukkanlar.length);
    for (const d of k.dukkanlar) assert.ok(k.kisiler.some((x) => x.id === d.sahip) && d.mal.length);
  }
});

test('bağlar iki yönlü, sır ve dert var olan kişiye', () => {
  for (const [, k] of ORNEKLER) {
    const m = new Map(k.kisiler.map((x) => [x.id, x]));
    for (const a of k.kisiler) {
      for (const g of a.bag) assert.ok(m.get(g.kim)?.bag.some((h) => h.kim === a.id && h.tur === BAG_TURLERI[g.tur]), `${g.tur}`);
      if (a.sir) assert.ok(k.sirlar.find((s) => s.id === a.sir)?.kim.includes(a.id));
    }
    for (const x of [...k.sirlar, ...k.dertler]) assert.ok(x.kim.every((id) => m.has(id)));
    // borçlunun gerçekten alacaklısı var
    for (const d of k.dertler.filter((d) => d.id === 'd01')) assert.ok(m.get(d.kim[0]).bag.some((g) => g.kim === d.kim[1] && g.tur === 'alacaklı'));
  }
});

test('yer tutucu kalmıyor', () => {
  for (const [, k] of ORNEKLER) assert.ok(k.kisiler.every((x) => x.istek && x.dert));
  for (const [, k] of ORNEKLER) assert.doesNotMatch(JSON.stringify(k), /\{(kisi|oteki|yer)|undefined|Son Ocak|Müzeyyen/);
});

test('rutin 24 saati boşluksuz kaplar; gece meydan boşa yakın, gündüz dolu', () => {
  for (const [tur, k] of ORNEKLER) {
    for (const x of k.kisiler) {
      let s = 0;
      for (const d of x.rutin) { assert.equal(d.bas, s); assert.ok(d.son > d.bas); s = d.son; }
      assert.equal(s, 24);
    }
    const meydan = (h) => k.kisiler.filter((x) => rutinde(x, h).nerede === 'meydan').length;
    assert.ok(meydan(0) <= 1 && meydan(3) <= 1, tur);
    if (k.kisiler.length) assert.ok(meydan(10) >= 1 && meydan(15) >= 1, tur);
  }
});

test('söylentideki kişiler kasabada; bazıları yanlış anlatıyor', () => {
  for (let i = 0; i < 20; i++) {
    const k = kasabaKur('s' + i, yer('koy', i), { soylentiler: [SOYLENTI] });
    const leyla = k.kisiler.find((x) => x.ad.startsWith('Leyla')), harun = k.kisiler.find((x) => x.ad.startsWith('Harun'));
    assert.equal(leyla.rol, 'demirci');
    assert.equal(leyla.bilir.find((b) => b.soylenti === 's1').rolu, 'ilgili');
    assert.equal(harun.bilir.find((b) => b.soylenti === 's1').rolu, 'arkasinda');
    const b = k.kisiler.flatMap((x) => x.bilir);
    assert.ok(b.some((x) => x.dogru) && b.some((x) => !x.dogru));
  }
  assert.deepEqual(adlariBul('Dün gece kuyudan ses gelmiş. Kefilköy karışık.', 'Kefilköy'), []);
});

test('soylentiBagla kurulu yerin kişilerine bağlar', () => {
  const k = kasabaKur('b', yer('kasaba'));
  const adlar = k.kisiler.slice(0, 1).map((x) => x.ad.split(' ')[0]);
  const s = { id: 's9', metin: `${adlar[0]} geceleri madene iniyormuş.`, gercek: 'Gizli bir damar var.' };
  const ids = soylentiBagla({ kisiler: k.kisiler.slice(0, 5), uzakta: k.kisiler.slice(5) }, s);
  assert.equal(ids[0], k.kisiler[0].id);
  assert.equal(ids.length, 3);
  assert.ok(ids.every((id) => k.kisiler.find((x) => x.id === id).bilir.some((b) => b.soylenti === 's9')));
});

test('dert karışılmazsa aşama aşama ilerler ve biter', () => {
  const d = structuredClone(kasabaKur('d', yer('kasaba')).dertler[0]);
  assert.equal(dertAdimi(d, 1), null);
  assert.equal(dertAdimi(d, 2), null);
  const gelen = [];
  for (let gun = 3; gun < 60; gun++) { const m = dertAdimi(d, gun); if (m) gelen.push(m); }
  assert.deepEqual(gelen, d.asamalar);
  assert.ok(d.bitti);
});

test('40 kasabada tekrar makul, son verilince azalıyor', () => {
  // ortalama: bir kasabanın parçalarından kaçı önceki 3 kasabada da vardı
  const oran = (sonKullan) => {
    const gecmis = []; let top = 0, ortak = 0;
    for (let i = 0; i < 40; i++) {
      const once = new Set(gecmis.slice(-3).flat());
      const { kullanilan } = kasabaKur('r' + i, yer('kasaba', i), { son: sonKullan ? [...once] : [] });
      if (i) { top += kullanilan.length; ortak += kullanilan.filter((x) => once.has(x)).length; }
      gecmis.push(kullanilan);
    }
    return ortak / top;
  };
  const sonsuz = oran(false), sonlu = oran(true);
  // son'suz: 3 kasaba ~55 parça, havuz ~170; rastgele seçimde ~üçte bir örtüşme beklenir
  assert.ok(sonsuz < .5, `son'suz ${sonsuz}`);
  assert.ok(sonlu < .08 && sonlu < sonsuz / 3, `son'lu ${sonlu} / ${sonsuz}`);
  console.log(`tekrar: son'suz ${sonsuz.toFixed(2)}, son'lu ${sonlu.toFixed(2)}`);
});
