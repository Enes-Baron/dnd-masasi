// Kasaba üreticisi: hazır parçaları tohumdan birleştirir. Saf; masaya dokunmaz.
import { tohumlu } from '../web/ortak/tohum.mjs';
import { kisiUret } from './dunya.mjs';
import { ekle, buyukHarf } from './dil.mjs';
import { ADLAR, ISTEKLER, SIRLAR, DERTLER, INKAR, CARPITMA, BAG_TURLERI, DUKKANLAR, ROL_GORUNUS, YERLER, RUTINLER, ROL_RUTIN, KONU_ROLLERI } from './parcalar.mjs';

const cocukMu = (k) => k.rol === 'cocuk' || k.is === 'cocuk';
const yasli = (k) => k.rol === 'nine' || k.rol === 'dede';
const ilkAd = (k) => k.ad.split(' ')[0];
const kar = (r, d) => { const a = [...d]; for (let i = a.length - 1; i > 0; i--) { const j = r.tam(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uyar = (liste, v) => !liste || liste.includes(v);
const yerUyar = (p, yer) => uyar(p.yer, yer.tur) && uyar(p.biyom, yer.zemin ?? yer.biyom);

export const doldur = (metin, ad) => metin.replace(/\{(kisi|oteki|yer)(?::(de|den|e|i|in|le))?\}/g, (_, kim, tur) => (tur ? ekle(ad[kim] ?? '', tur) : ad[kim] ?? ''))
  .replace(/^\p{Ll}/u, buyukHarf);

// yakında kullanılanlar ancak başka aday kalmayınca seçilir
const tazeler = (r, liste, son) => { const a = kar(r, liste); return [...a.filter((p) => !son.has(p.id)), ...a.filter((p) => son.has(p.id))]; };

// bag.tur: "kim"in bana göre sıfatı. İki kişi arasında tek bağ olur.
const ASK = ['evli', 'sevdiği', 'seveni'];
const bagVar = (k, turler) => k.bag.some((g) => turler.includes(g.tur));
const ebeveyni = (k) => k.bag.filter((g) => g.tur === 'anne-babası').map((g) => g.kim).sort().join();
// parçanın koşulu: `yok` / `otekiYok` olmaması gereken, `sart` olması gereken bağlar
const kosulUyar = (p, a, b) => !(p.yok && bagVar(a, p.yok)) && !(p.sart && !bagVar(a, p.sart)) && !(b && p.otekiYok && bagVar(b, p.otekiYok));
// seçilen parçanın yasağı sonradan kurulacak bağlar için de geçerli
const yasakla = (k, turler) => { for (const t of turler ?? []) k.yasak.add(t); };
function parcaBagla(p, a, b) { yasakla(a, p.yok); if (b) yasakla(b, p.otekiYok); }

function olur(a, b, tur) {
  if (a.yasak?.has(tur) || b.yasak?.has(BAG_TURLERI[tur])) return false;
  if ((cocukMu(a) || cocukMu(b)) && [...ASK, 'düşman', 'alacaklı', 'borçlu', 'ortak'].includes(tur)) return false;
  if (ASK.includes(tur) && (yasli(a) !== yasli(b) || bagVar(a, ASK) || bagVar(b, ASK) || [a.rol, b.rol].includes('kesis'))) return false;
  if (tur === 'çocuğu' && (!cocukMu(b) || cocukMu(a))) return false;
  if (tur === 'anne-babası' && (!cocukMu(a) || cocukMu(b))) return false;
  return true;
}
const ekleBag = (a, b, tur) => { a.bag.push({ kim: b.id, tur }); b.bag.push({ kim: a.id, tur: BAG_TURLERI[tur] }); };

// kardeşlik geçişli: iki kardeş öbeği bütünüyle birleşir; anne baba aynı olmalı
function bagla(hepsi, a, b, tur, dene = false) {
  if (a === b) return false;
  const var_ = a.bag.find((g) => g.kim === b.id);
  if (var_) return var_.tur === tur;
  if (tur !== 'kardeş') {
    if (!olur(a, b, tur)) return false;
    if (!dene) ekleBag(a, b, tur);
    return true;
  }
  const obek = (k) => [k, ...hepsi.filter((x) => k.bag.some((g) => g.kim === x.id && g.tur === 'kardeş'))];
  const eksik = [];
  for (const x of obek(a)) for (const y of obek(b)) {
    if (x === y) continue;
    const g = x.bag.find((h) => h.kim === y.id);
    if (g) { if (g.tur === 'kardeş') continue; return false; }
    if (!olur(x, y, tur) || cocukMu(x) !== cocukMu(y) || yasli(x) !== yasli(y) || ebeveyni(x) !== ebeveyni(y)) return false;
    eksik.push([x, y]);
  }
  if (!dene) for (const [x, y] of eksik) ekleBag(x, y, tur);
  return true;
}

// ---------------------------------------------------------------- rutin
function rutinKur(r, sablon) {
  const kayma = r.tam(-1, 1);
  const bas = RUTINLER[sablon].map(([s, nerede, is]) => ({ s: (s + kayma + 24) % 24, nerede, is })).sort((a, b) => a.s - b.s);
  const d = bas.map((x, i) => ({ bas: x.s, son: bas[i + 1]?.s ?? 24, nerede: x.nerede, is: x.is }));
  if (bas[0].s > 0) { const son = bas.at(-1); d.unshift({ bas: 0, son: bas[0].s, nerede: son.nerede, is: son.is }); }
  return d;
}

export function rutinde(kisi, saat) {
  const s = ((Math.floor(saat) % 24) + 24) % 24;
  const d = kisi.rutin?.find((x) => s >= x.bas && s < x.son);
  return d ? { nerede: d.nerede, is: d.is } : { nerede: 'meydan', is: '' };
}

// bir saat dilimini kesip yerine başka yer koyar
function araya(rutin, bas, son, nerede, is) {
  const yeni = [];
  for (const d of rutin) {
    if (d.son <= bas || d.bas >= son) { yeni.push(d); continue; }
    if (d.bas < bas) yeni.push({ ...d, son: bas });
    if (d.son > son) yeni.push({ ...d, bas: son });
  }
  yeni.push({ bas, son, nerede, is });
  return yeni.sort((a, b) => a.bas - b.bas);
}

// gece meydanda en çok bir kişi, gündüz en az bir kişi
function meydaniAyarla(r, kisiler) {
  if (!kisiler.length) return;
  for (let s = 0; s < 5; s++) {
    const d = kisiler.filter((k) => rutinde(k, s).nerede === 'meydan');
    for (const k of d.slice(1)) k.rutin = araya(k.rutin, s, s + 1, 'ev', 'uyuyor');
  }
  for (let s = 8; s < 19; s++) {
    if (kisiler.some((k) => rutinde(k, s).nerede === 'meydan')) continue;
    const k = r.sec(kisiler);
    k.rutin = araya(k.rutin, s, s + 1, 'meydan', 'bir iş için meydandan geçiyor');
  }
}

// göz önünde mi: meydan; handa salon da sayılır
export function gozOnunde(kisi, saat, yerTuru) {
  const { nerede } = rutinde(kisi, saat);
  return nerede === 'meydan' || (yerTuru === 'han' && nerede === 'salon');
}

// akşam kalabalığı: köyde 1-2, kasaba ve şehirde 2-4 kişi meydanda; handa gece boyu salonda 2-3 kişi
const AKSAM = { koy: [1, 2], kasaba: [2, 4], sehir: [2, 4], han: [2, 3] };
function aksamAyarla(r, kisiler, tur) {
  if (!AKSAM[tur]) return;
  const han = tur === 'han';
  const buyuk = kar(r, kisiler.filter((k) => !cocukMu(k)));
  if (!han) buyuk.sort((a, b) => (rutinde(b, 20).nerede === 'meydan') - (rutinde(a, 20).nerede === 'meydan'));
  const secili = new Set(buyuk.slice(0, r.tam(...AKSAM[tur])));
  for (const k of kisiler) {
    for (const [bas, son] of han ? [[0, 5], [20, 24]] : [[20, 23]]) {
      if (secili.has(k)) k.rutin = araya(k.rutin, bas, son, han ? 'salon' : 'meydan', han ? 'salonda oyalanıyor' : 'akşam meydanda laflıyor');
      else for (let s = bas; s < son; s++) if (['meydan', 'salon'].includes(rutinde(k, s).nerede)) k.rutin = araya(k.rutin, s, s + 1, 'ev', s < 5 ? 'uyuyor' : 'evine çekilmiş');
    }
  }
}

// ---------------------------------------------------------------- kişi
function kisiYap(durum, rolId, ek = {}) {
  const { r, adlar, tohum, yer } = durum, sira = durum.kisiler.length;
  const gorunen = ROL_GORUNUS[rolId] ?? rolId;
  const k = kisiUret(`${tohum}|${yer.id}|h${sira}`, gorunen, { id: `k${(tohumlu(`${tohum}|${yer.id}|id${sira}`).tam(1e6, 9e7)).toString(36)}` });
  const [ilk, ...lakap] = (ek.ad ?? k.ad).split(' ');
  let ad = ek.ad;
  if (!ad) {
    let yeni = ilk;
    while (adlar.has(yeni)) yeni = r.sec(ADLAR);
    ad = [yeni, ...lakap].join(' ');
  }
  adlar.add(ad.split(' ')[0]);
  const yalanci = Math.min(1, r() ** 1.7 + (['geveze', 'içten pazarlıklı', 'açgözlü'].includes(k.huy) ? .2 : k.huy === 'dürüst' ? -.3 : 0));
  Object.assign(k, { ad, istek: '', sir: null, bag: [], yalanci: +Math.max(0, yalanci).toFixed(2), rutin: [], bilir: [] });
  // dükkâncı rolü katalogda yoksa beden komşu rolden, iş adı `is` alanında
  if (gorunen !== rolId) k.is = rolId;
  // yalnız kurulum sırasında gerekli; kayda ve karşılaştırmaya girmez
  Object.defineProperty(k, 'yasak', { value: new Set() });
  durum.kisiler.push(k);
  return k;
}
const isi = (k) => k.is ?? k.rol;

// koşula uyan ikinci kişi: önce hiç derdi olmayan
function otekiBul(durum, a, roller, tur, dolu) {
  const aday = kar(durum.r, durum.kisiler).filter((b) => b !== a && uyar(roller, isi(b)) && (roller?.includes('cocuk') || !cocukMu(b)) && (!tur || bagla(durum.kisiler, a, b, tur, true)));
  return aday.find((b) => !dolu?.has(b)) ?? aday[0] ?? null;
}

// ---------------------------------------------------------------- dertler
function dertSec(durum, sayi) {
  const { r, yer, kisiler, son } = durum, dolu = new Set();
  let n = 0;
  for (const p of tazeler(r, DERTLER.filter((d) => yerUyar(d, yer)), son)) {
    if (n >= sayi) break;
    let cift = null;
    for (const a of kar(r, kisiler)) {
      if (dolu.has(a) || !(p.rol ? p.rol.includes(isi(a)) : !cocukMu(a)) || !kosulUyar(p, a)) continue;
      const b = otekiBul(durum, a, p.oteki, p.bag);
      if (b && !dolu.has(b) && kosulUyar(p, a, b) && (!p.cocuklu || b.bag.some((g) => g.tur === 'çocuğu'))) { cift = [a, b]; break; }
    }
    if (cift) { dertKur(durum, p, ...cift); dolu.add(cift[0]); dolu.add(cift[1]); n++; }
  }
}

function dertKur(durum, p, a, b) {
  if (p.bag) bagla(durum.kisiler, a, b, p.bag);
  parcaBagla(p, a, b);
  // kayıp çocuğun ailesi: kayıp olan kasabada değil, anne ile babası burada
  if (p.id === 'd02') {
    const es = otekiBul(durum, a, null, 'evli');
    if (es && es !== b) { bagla(durum.kisiler, a, es, 'evli'); durum.aile.set(p.id, es); }
  }
  const ad = { kisi: ilkAd(a), oteki: ilkAd(b), yer: durum.yer.ad };
  const d = { id: p.id, metin: doldur(p.metin, ad), kim: [a.id, b.id], asama: 0, asamalar: p.asamalar.map((m) => doldur(m, ad)), sonGun: null, bitti: false };
  const es = durum.aile.get(p.id);
  if (es) d.kim.push(es.id);
  if (p.sonuc) {
    const kim = { kisi: a.id, oteki: b.id };
    d.sonuclar = p.asamalar.map((_, i) => (p.sonuc[i] ? Object.fromEntries(Object.entries(p.sonuc[i]).map(([tur, x]) => [tur, kim[x]])) : null));
  }
  durum.dertler.push(d);
  durum.kullanilan.push(p.id);
  if (p.sir) {
    const sahip = p.sir.kim === 'kisi' ? a : b;
    if (!sahip.sir) sirEkle(durum, `${p.id}s`, p.sir, sahip, p.sir.kim === 'kisi' ? b : a, ad);
  }
  // bilenler: taraflar doğrusunu, dışarıdan bir iki kişi yanlışını anlatır
  const bil = (k, dogru, anlatim) => k.bilir.push({ soylenti: p.id, dogru, anlatim, rolu: d.kim.includes(k.id) ? 'ilgili' : 'duymus' });
  for (const k of [a, b, es].filter(Boolean)) {
    const carpitir = k.yalanci > .6;
    bil(k, !carpitir, carpitir ? durum.r.sec(INKAR) : d.metin);
  }
  const disari = kar(durum.r, durum.kisiler.filter((k) => !d.kim.includes(k.id))).slice(0, durum.r.tam(2, 3));
  disari.forEach((k, i) => {
    const dogru = i > 0 && k.yalanci < .4;
    bil(k, dogru, dogru ? d.metin : doldur(p.yanlis, ad));
  });
}

function sirEkle(durum, id, p, sahip, oteki, ad) {
  const s = { id, metin: doldur(p.metin, ad), kim: [sahip.id], ipucu: doldur(p.ipucu, ad), acik: false };
  if (oteki && (p.metin.includes('{oteki') || p.kim)) s.kim.push(oteki.id);
  sahip.sir = id;
  durum.sirlar.push(s);
}

// ---------------------------------------------------------------- söylenti
const YER_SOZU = /^(Hanı|Kalesi|Kasabası|Şehri|Limanı|Madeni|Kampı|Tapınağı|Kulesi|Harabesi|Mağarası|Mezarlığı|Taşları|Köyü|Deresi|Dağı|Gölü|Köprüsü|Beyliği|Diyarı)/;
const ROL_SOZU = { demirci: 'demirci', hancı: 'hanci', muhafız: 'muhafiz', tüccar: 'tuccar', rahip: 'rahip', çoban: 'coban', balıkçı: 'balikci', kaptan: 'kaptan', madenci: 'madenci', avcı: 'avci', büyücü: 'buyucu', cadı: 'cadi', şifacı: 'sifaci', mezarcı: 'mezarci', tahsildar: 'tahsildar', ozan: 'ozan', kâtip: 'katip', çiftçi: 'ciftci', aşçı: 'asci', komutan: 'komutan', kadı: 'kadi', dilenci: 'dilenci', hırsız: 'hirsiz', simyacı: 'simyaci', oduncu: 'oduncu', haritacı: 'haritaci', kasap: 'kasap', muhtar: 'muhtar', terzi: 'terzi', nalbant: 'nalbant', marangoz: 'marangoz', kuyumcu: 'kuyumcu', mumcu: 'mumcu', saraç: 'sarac' };
const rolBul = (soz) => ROL_SOZU[soz?.toLocaleLowerCase('tr').replace(/['’].*$/, '')];

// serbest Türkçe metinden kişi adları (ve yanında anılan iş)
export function adlariBul(metin, yerAdi = '') {
  const yerSozleri = new Set(yerAdi.split(/\s+/));
  const sozler = String(metin).match(/[\p{L}]+(?:['’]\p{L}+)?|[.!?]/gu) ?? [];
  const bulunan = new Map();
  sozler.forEach((s, i) => {
    const kok = s.split(/['’]/)[0];
    if (!/^\p{Lu}\p{Ll}/u.test(kok) || yerSozleri.has(kok) || rolBul(kok) || YER_SOZU.test(sozler[i + 1] ?? '') || YER_SOZU.test(kok)) return;
    const basta = i === 0 || /[.!?]/.test(sozler[i - 1]);
    const rol = rolBul(sozler[i - 1]) ?? (/^(usta|ağa|hanım|bey)$/i.test(sozler[i + 1] ?? '') ? null : undefined);
    if (!ADLAR.includes(kok) && (basta || rol === undefined)) return;
    if (!bulunan.get(kok)) bulunan.set(kok, rol ?? null);
  });
  return [...bulunan].map(([ad, rol]) => ({ ad, rol }));
}

const metinRolleri = (metin) => {
  const acik = (String(metin).match(/\p{L}+/gu) ?? []).map(rolBul).filter(Boolean);
  return [...new Set([...acik, ...KONU_ROLLERI.filter(([re]) => re.test(metin)).map(([, rol]) => rol)])];
};

// işin aslında adı verilmeden anılan işler ("muhtar biliyor"): o işte biri olmalı
const adsizRoller = (soylenti, yerAdi = '') => {
  const adli = new Set([soylenti.metin, soylenti.gercek ?? ''].flatMap((m) => adlariBul(m, yerAdi)).map((x) => x.rol));
  return [...new Set((String(soylenti.gercek ?? '').match(/\p{L}+/gu) ?? []).map(rolBul).filter((x) => x && !adli.has(x)))];
};

// "belirsiz" söylentinin "gercek"i ustaya nottur: kişi kurmaz, kimsenin ağzına geçmez
const asliBelli = (s) => (s.belirsiz ? { ...s, gercek: '' } : s);

// ilgili, tanık ve işin arkasındaki kişiye söylentiyi yazar; başkalarına kulaktan dolma hâli gider
function soylentiYaz(r, kisiler, soylenti, secilen) {
  const [ilgili, tanik, arkasinda] = secilen;
  const asil = soylenti.gercek || soylenti.metin;
  const yaz = (k, rolu, dogru, anlatim) => { if (k && !k.bilir.some((b) => b.soylenti === soylenti.id)) k.bilir.push({ soylenti: soylenti.id, dogru, anlatim, rolu }); };
  yaz(ilgili, 'ilgili', !(ilgili?.yalanci > .6), ilgili?.yalanci > .6 ? r.sec(INKAR) : asil);
  yaz(tanik, 'tanik', true, asil);
  yaz(arkasinda, 'arkasinda', false, r.sec(INKAR));
  const kalan = kar(r, kisiler.filter((k) => !secilen.includes(k))).slice(0, r.tam(1, 3));
  if (secilen.some(Boolean)) for (const k of kalan) yaz(k, 'duymus', false, doldur(r.sec(CARPITMA), { kisi: ilkAd(secilen.find(Boolean)) }));
  return secilen.filter(Boolean).map((k) => k.id);
}

// [ilgili, tanık, arkasındaki]: sözde adı geçen ilgilidir; yalnız işin aslında geçen arkasındadır
function diz(sozde, asilda, yeni) {
  const s = [...sozde], yer3 = [s.shift() ?? null, null, asilda[0] ?? s.shift() ?? null];
  yer3[1] = asilda[1] ?? s.shift() ?? null;
  for (let i = 0; i < 3; i++) yer3[i] ??= yeni(yer3, i);
  return yer3;
}

export function soylentiBagla(yerKaydi, soylenti, r = tohumlu(`${soylenti.id}|bagla`)) {
  soylenti = asliBelli(soylenti);
  const hepsi = [...(yerKaydi.kisiler ?? []), ...(yerKaydi.uzakta ?? [])];
  if (!hepsi.length) return [];
  for (const k of hepsi) k.bilir ??= [];
  const adGecen = (metin) => {
    const sozler = [...String(metin ?? '').matchAll(/\p{L}+/gu)].map((m) => m[0]);
    return hepsi.filter((k) => sozler.includes(ilkAd(k))).sort((a, b) => sozler.indexOf(ilkAd(a)) - sozler.indexOf(ilkAd(b)));
  };
  const sozde = adGecen(soylenti.metin).slice(0, 3);
  const asilda = adGecen(soylenti.gercek).filter((k) => !sozde.includes(k));
  const yetiskin = kar(r, hepsi.filter((k) => !cocukMu(k) && !sozde.includes(k) && !asilda.includes(k)));
  const roller = metinRolleri(`${soylenti.metin} ${soylenti.gercek ?? ''}`);
  for (const rol of adsizRoller(soylenti)) {
    if ([...sozde, ...asilda].some((k) => isi(k) === rol)) continue;
    const i = yetiskin.findIndex((k) => isi(k) === rol);
    if (i >= 0) asilda.push(...yetiskin.splice(i, 1));
  }
  const secilen = diz(sozde, asilda, () => {
    const i = yetiskin.findIndex((k) => roller.includes(isi(k)));
    return yetiskin.splice(Math.max(i, 0), 1)[0] ?? null;
  });
  return soylentiYaz(r, hepsi, soylenti, secilen);
}

// söylentinin kişilerini nüfusun en başında kurar
function soylentiYerlestir(durum, soylenti) {
  const { r, yer } = durum;
  const roller = metinRolleri(`${soylenti.metin} ${soylenti.gercek ?? ''}`);
  const havuz = (YERLER[yer.tur] ?? YERLER.yaban).rol.filter((x) => x !== 'cocuk');
  const adsiz = adsizRoller(soylenti, yer.ad);
  const bosRol = () => roller.find((x) => !adsiz.includes(x) && !durum.kisiler.some((k) => isi(k) === x)) ?? r.sec(havuz);
  const sozAd = adlariBul(soylenti.metin, yer.ad).slice(0, 3), asilAd = adlariBul(soylenti.gercek ?? '', yer.ad).slice(0, 3);
  const isAdi = (ad) => [...sozAd, ...asilAd].find((x) => x.ad === ad && x.rol)?.rol;
  const kur = ({ ad }) => durum.kisiler.find((x) => ilkAd(x) === ad) ?? kisiYap(durum, isAdi(ad) ?? bosRol(), { ad });
  const sozde = sozAd.map(kur);
  const asilda = asilAd.map(kur).filter((k) => !sozde.includes(k));
  for (const rol of adsiz) {
    if ([...sozde, ...asilda].some((k) => isi(k) === rol)) continue;
    const k = durum.kisiler.find((x) => isi(x) === rol) ?? (durum.kisiler.length < durum.nufus ? kisiYap(durum, rol) : null);
    if (k) asilda.push(k);
  }
  return diz(sozde, asilda, (secili, i) => {
    const hazir = durum.kisiler.find((x) => !secili.includes(x) && !cocukMu(x) && roller.includes(isi(x)));
    // ıssız yerde yalnız ilgili için kişi açılır
    return hazir ?? (durum.kisiler.length < durum.nufus || i === 0 ? kisiYap(durum, bosRol()) : null);
  });
}

export function dertAdimi(dert, gun, r = tohumlu(`${dert.id}|${gun}`)) {
  if (dert.bitti) return null;
  if (dert.sonGun == null) { dert.sonGun = gun; return null; }
  const gecen = gun - dert.sonGun;
  if (gecen < 2 || (gecen < 5 && !r.sans(.45))) return null;
  const metin = dert.asamalar[dert.asama];
  dert.asama++; dert.sonGun = gun;
  if (dert.asama >= dert.asamalar.length) dert.bitti = true;
  return metin ?? null;
}

// ---------------------------------------------------------------- kasaba
export function kasabaKur(tohum, yer, { soylentiler = [], son = [] } = {}) {
  const t = YERLER[yer.tur] ?? YERLER.yaban;
  const r = tohumlu(`${tohum}|kasaba|${yer.id}|${yer.tur}`);
  const durum = { r, tohum, yer, son: new Set(son), kisiler: [], adlar: new Set(['Müzeyyen']), sirlar: [], dertler: [], dukkanlar: [], kullanilan: [], aile: new Map(), nufus: r.tam(...t.n) };
  const { kisiler } = durum;

  // 1) söylentinin kişileri
  const soylenen = soylentiler.map(asliBelli).map((s) => [s, soylentiYerlestir(durum, s)]);
  durum.nufus = Math.max(durum.nufus, kisiler.length);
  const yerVar = () => kisiler.length < durum.nufus;
  const rolVar = (x) => kisiler.some((k) => isi(k) === x);

  // 2) olmazsa olmaz roller
  for (const rol of t.sart) if (!rolVar(rol) && yerVar()) kisiYap(durum, rol);

  // 3) dükkânlar: her türden en çok bir tane
  if (t.dukkan) {
    const zemin = yer.zemin ?? yer.biyom;
    let aday = DUKKANLAR.filter((d) => t.aday[d.id] && uyar(d.yer, yer.tur) && uyar(d.biyom, zemin));
    const anilan = soylenen.flatMap(([, s]) => s).filter(Boolean);
    for (let kalan = r.tam(...t.dukkan); kalan > 0 && aday.length; kalan--) {
      let z = r() * aday.reduce((a, d) => a + t.aday[d.id], 0);
      const d = aday.find((x) => anilan.some((k) => isi(k) === x.rol)) ?? aday.find((x) => (z -= t.aday[x.id]) <= 0) ?? aday.at(-1);
      aday = aday.filter((x) => x !== d);
      let sahip = kisiler.find((k) => isi(k) === d.rol && !durum.dukkanlar.some((x) => x.sahip === k.id));
      if (!sahip) { if (!yerVar()) continue; sahip = kisiYap(durum, d.rol); }
      const mal = kar(r, d.mal).slice(0, r.tam(4, Math.min(7, d.mal.length))).map(([ad, tur, fiyat]) => ({ ad, tur, fiyat: Math.max(1, Math.round(fiyat * r.ara(.8, 1.25))), adet: fiyat > 40 ? r.tam(1, 2) : r.tam(2, 12) }));
      durum.dukkanlar.push({ id: `dk${durum.dukkanlar.length}-${d.id}`, ad: r.sec(d.adlar), tur: d.id, sahip: sahip.id, mal });
    }
  }

  // 4) kalan halk
  while (yerVar()) {
    const havuz = t.rol.filter((x) => !rolVar(x));
    kisiYap(durum, r.sec(havuz.length && r.sans(.75) ? havuz : t.rol));
  }

  // 5) aile: çocukların anne babası, birkaç hane
  const buyukler = () => kar(r, kisiler.filter((k) => !cocukMu(k) && !['kole', 'kesis'].includes(k.rol)));
  const genc = () => buyukler().filter((k) => !['nine', 'dede'].includes(k.rol));
  // eşli ebeveynin çocukları ikisinindir; aynı anne babanın çocukları kardeştir; arada bir öksüz çıkar
  const haneler = [];
  for (const c of kisiler.filter(cocukMu)) {
    if (r.sans(.15)) continue;
    const anne = genc()[0] ?? buyukler()[0];
    if (!anne) continue;
    let hane = haneler.find((h) => h.buyuk.includes(anne));
    if (!hane) {
      hane = { buyuk: [anne], cocuk: [] };
      const es = genc().find((k) => k !== anne && !haneler.some((h) => h.buyuk.includes(k)) && bagla(kisiler, anne, k, 'evli', true));
      if (es && r.sans(.7)) { bagla(kisiler, anne, es, 'evli'); hane.buyuk.push(es); }
      haneler.push(hane);
    }
    for (const b of hane.buyuk) bagla(kisiler, c, b, 'anne-babası');
    for (const k of hane.cocuk) bagla(kisiler, c, k, 'kardeş');
    hane.cocuk.push(c);
  }

  // 6) dertler, sırlar, istekler
  if (t.dert) dertSec(durum, r.tam(...t.dert));

  const sirSayisi = Math.ceil(kisiler.length * r.ara(.3, .5));
  for (const p of tazeler(r, SIRLAR.filter((x) => yerUyar(x, yer)), durum.son)) {
    if (kisiler.filter((k) => k.sir).length >= sirSayisi) break;
    for (const a of kar(r, kisiler)) {
      if (a.sir || !!p.cocuk !== cocukMu(a) || !uyar(p.rol, isi(a)) || !kosulUyar(p, a)) continue;
      const ikili = p.metin.includes('{oteki');
      const b = ikili ? otekiBul(durum, a, p.oteki, p.bag) : null;
      if (ikili && !b) continue;
      if (b && p.bag) bagla(kisiler, a, b, p.bag);
      parcaBagla(p, a, b);
      sirEkle(durum, p.id, p, a, b, { kisi: ilkAd(a), oteki: b && ilkAd(b), yer: yer.ad });
      durum.kullanilan.push(p.id);
      break;
    }
  }

  // kişiye özel istek, genel olandan önce gelsin
  const havuz = tazeler(r, ISTEKLER.filter((x) => yerUyar(x, yer)), durum.son);
  const alinan = new Set();
  for (const a of kar(r, kisiler)) {
    const uygun = havuz.filter((p) => !alinan.has(p.id) && !!p.cocuk === cocukMu(a) && uyar(p.rol, isi(a)) && kosulUyar(p, a) && (!p.metin.includes('{oteki') || otekiBul(durum, a, p.oteki, p.bag)));
    const taze = uygun.filter((p) => !durum.son.has(p.id)), liste = taze.length ? taze : uygun;
    const p = (r.sans(.6) && liste.find((x) => x.rol)) || liste[0];
    if (!p) continue;
    let b = null;
    if (p.metin.includes('{oteki')) { b = otekiBul(durum, a, p.oteki, p.bag); if (p.bag) bagla(kisiler, a, b, p.bag); }
    parcaBagla(p, a, b);
    a.istek = doldur(p.metin, { kisi: ilkAd(a), oteki: b && ilkAd(b), yer: yer.ad }).replace(/^\p{Lu}/u, (c) => (p.metin.startsWith('{') ? c : c.toLocaleLowerCase('tr')));
    alinan.add(p.id);
    durum.kullanilan.push(p.id);
  }

  // 7) birkaç gündelik bağ
  for (let i = Math.floor(kisiler.length / 4); i > 0; i--) {
    const [a, b] = kar(r, kisiler.filter((k) => !cocukMu(k)));
    if (a && b) bagla(kisiler, a, b, r.sec(['dost', 'komşu', 'akraba', 'kardeş', 'düşman']));
  }

  // 8) söylentiler yazılır, eski `dert` alanı derde ya da isteğe uydurulur
  for (const [s, secilen] of soylenen) soylentiYaz(r, kisiler, s, secilen);
  for (const k of kisiler) {
    const d = durum.dertler.find((x) => x.kim.includes(k.id));
    k.dert = d ? d.metin : k.istek;
    k.rutin = rutinKur(r, k.rol === 'muhafiz' && r.sans(.3) ? 'gecenobeti' : ROL_RUTIN[isi(k)] ?? 'tarla');
  }
  meydaniAyarla(r, kisiler);
  aksamAyarla(r, kisiler, yer.tur);

  return { kisiler, dukkanlar: durum.dukkanlar, sirlar: durum.sirlar, dertler: durum.dertler, kullanilan: durum.kullanilan };
}
