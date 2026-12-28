import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kasabaKur, rutinde, dertAdimi, soylentiBagla, adlariBul, gozOnunde } from '../oyun/kasaba.mjs';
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

// 300 kurulum: söylentili ve söylentisiz
const COK = ['koy', 'kasaba', 'sehir', 'han'].flatMap((tur) => Array.from({ length: 75 }, (_, i) => [tur, kasabaKur('a' + i, yer(tur, i))]));

test('aile çelişkisi yok', () => {
  let oksuzDert = 0, kardes = 0;
  for (const [, k] of COK) {
    const m = new Map(k.kisiler.map((x) => [x.id, x]));
    const bag = (a, tur) => a.bag.filter((g) => g.tur === tur).map((g) => g.kim).sort();
    for (const a of k.kisiler) {
      for (const id of bag(a, 'kardeş')) {
        const b = m.get(id);
        kardes++;
        assert.deepEqual(bag(a, 'anne-babası'), bag(b, 'anne-babası'), 'kardeşlerin ebeveyni');
        for (const c of bag(b, 'kardeş')) if (c !== a.id) assert.ok(bag(a, 'kardeş').includes(c), 'geçişsiz kardeş');
      }
    }
    for (const d of k.dertler.filter((x) => x.id === 'd31')) { oksuzDert++; assert.deepEqual(bag(m.get(d.kim[0]), 'anne-babası'), []); }
    for (const d of k.dertler.filter((x) => x.id === 'd15')) assert.deepEqual(bag(m.get(d.kim[0]), 'evli'), []);
  }
  assert.ok(oksuzDert && kardes, `${oksuzDert} ${kardes}`);
});

test('söylentide adıyla ya da yalnız işiyle anılan var', () => {
  const s = { id: 'sk', metin: 'Kasap Nuri geceleri et saklıyormuş.', gercek: 'Muhtar yerini biliyor.' };
  for (const tur of ['koy', 'kasaba', 'sehir']) for (let i = 0; i < 20; i++) {
    const k = kasabaKur('m' + i, yer(tur, i), { soylentiler: [s] });
    const nuri = k.kisiler.find((x) => x.ad.startsWith('Nuri')), muhtar = k.kisiler.find((x) => x.is === 'muhtar');
    assert.equal(nuri.is, 'kasap');
    assert.equal(muhtar?.bilir.find((b) => b.soylenti === 'sk').rolu, 'arkasinda');
  }
});

test('akşam ve gece göz önü sayıları', () => {
  const SINIR = { koy: [1, 2], kasaba: [2, 4], sehir: [2, 4], han: [2, 3] };
  for (const [tur, k] of COK) {
    const say = (h) => k.kisiler.filter((x) => gozOnunde(x, h, tur)).length;
    for (const h of tur === 'han' ? [20, 21, 22, 23, 0, 2, 4] : [20, 21, 22]) assert.ok(say(h) >= SINIR[tur][0] && say(h) <= SINIR[tur][1], `${tur} ${h}: ${say(h)}`);
    if (tur === 'koy' || tur === 'kasaba') assert.ok(say(0) <= 1 && say(3) <= 1);
  }
});

test('dert sonuçları aşamalarla aynı uzunlukta ve o derdin kişilerine bakıyor', () => {
  let n = 0;
  for (const [, k] of COK) for (const d of k.dertler.filter((x) => x.sonuclar)) {
    assert.equal(d.sonuclar.length, d.asamalar.length);
    for (const s of d.sonuclar.filter(Boolean)) { n++; assert.ok((s.olen || s.giden) && Object.values(s).every((id) => d.kim.includes(id) && k.kisiler.some((x) => x.id === id))); }
  }
  assert.ok(n);
});
