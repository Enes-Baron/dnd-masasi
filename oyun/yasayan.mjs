// Yaşayan dünya (kayıt sürümü 3): halk yerleşir, saate göre gelip gider. Sürüm 1 ve 2'de hiçbiri bir şey yapmaz.
// Halk = yer.kisiler (göz önü) + yer.uzakta + düşmana dönmüş kasabalılar (yer.dusmanlar[].kisi).
import { randomBytes } from 'node:crypto';
import * as K from './kasaba.mjs';
import { uzaklik } from './dunya.mjs';
import { bozukMu, katla } from './niyet.mjs';
import { havaSec } from './baslangic.mjs';
import { tohumlu } from '../web/ortak/tohum.mjs';

const GOZ_SINIRI = 8, ACILIS_EN_AZ = 3, ACIK_SOYLENTI = 12, GUNLUK_SOYLENTI = 3;
const AKRABA = ['kardeş', 'evli', 'anne', 'baba', 'çocuk'];
const temiz = (s, n) => String(s ?? '').replace(/[\u0000-\u0009\u000b-\u001f<>]/g, ' ').trim().slice(0, n);
const mutlak = (k) => k.gun * 24 + k.saat;
// Kişi bu saate kadar (bir oyun saati) oyuncunun yanından ayrılmaz.
export const tut = (kayit, kisi) => { kisi.kal = mutlak(kayit) + 1; };
export const yasarMi = (kayit) => (kayit.surum ?? 1) >= 3;
const gozde = (kisi, saat, tur) => K.gozOnunde?.(kisi, saat, tur) ?? K.rutinde(kisi, saat).nerede === 'meydan';

const HEP_MEYDAN = [{ bas: 0, son: 24, nerede: 'meydan', is: '' }];
export const GUNDUZ = [{ bas: 0, son: 7, nerede: 'ev', is: 'uyuyor' }, { bas: 7, son: 22, nerede: 'meydan', is: '' }, { bas: 22, son: 24, nerede: 'ev', is: 'uyuyor' }];
// Kasaba dışından gelen kişiye (dost, hasım, ustanın ya da grubun getirdiği) eksik alanları verir.
export function tamamla(kisi, ek = {}) {
  const r = tohumlu(`${kisi.tohum}|yalan`);
  for (const [alan, v] of Object.entries({ istek: '', sir: null, bag: [], yalanci: Math.round(r() * 100) / 100, rutin: HEP_MEYDAN, bilir: [], ...ek })) kisi[alan] ??= structuredClone(v);
  return kisi;
}

export function halk(yer) { return [...yer.kisiler, ...(yer.uzakta ?? []), ...yer.dusmanlar.filter((n) => n.kisi).map((n) => n.kisi)]; }

// Yeni kurulan yere kasabayı yerleştirir; bekleyen söylentiler bu kurulumda işlenir.
export function halkKur(kayit, yer) {
  if (!yasarMi(kayit)) return yer;
  kayit.soylentiler ??= []; kayit.sonParca ??= [];
  const bekleyen = kayit.soylentiler.filter((s) => s.hedef === yer.id && s.durum === 'duyuldu');
  const k = K.kasabaKur(kayit.tohum, yer, { soylentiler: bekleyen, son: kayit.sonParca.flat() });
  kayit.sonParca = [...kayit.sonParca, k.kullanilan].slice(-3);
  for (const s of bekleyen) { s.durum = 'yerlesti'; s.kim = k.kisiler.filter((q) => q.bilir?.some((b) => b.soylenti === s.id && b.rolu !== 'duymus')).map((q) => q.id); }
  const goz = k.kisiler.filter((q) => gozde(q, kayit.saat, yer.tur)).slice(0, GOZ_SINIRI);
  // açılışta meydan boş kalmasın: uyumayanlar öne alınır
  const yedek = k.kisiler.filter((q) => !goz.includes(q)).sort((a, b) => /uyu/.test(K.rutinde(a, kayit.saat).is) - /uyu/.test(K.rutinde(b, kayit.saat).is));
  while (goz.length < ACILIS_EN_AZ && yedek.length) goz.push(yedek.shift());
  for (const q of goz) tut(kayit, q);
  return Object.assign(yer, { kisiler: goz, uzakta: k.kisiler.filter((q) => !goz.includes(q)), dukkanlar: k.dukkanlar, sirlar: k.sirlar, dertler: k.dertler });
}

// Kişiyi göz önüne koyar; yer doluysa en eskilerden biri (korunan dışında) geri çekilir.
export function halkaKat(yer, kisi) {
  yer.uzakta ??= []; yer.kisiler.push(kisi);
  while (yer.kisiler.length > GOZ_SINIRI) yer.uzakta.push(yer.kisiler.shift());
}
export function geriCek(yer, kisi) { yer.uzakta ??= []; yer.kisiler = yer.kisiler.filter((q) => q !== kisi); yer.uzakta.push(kisi); }
// Uzaktaki kişiyi id, tam ad ya da (göz önünde adaşı yoksa) ilk adıyla bulur.
export function uzaktaBul(yer, ad) {
  const a = katla(ad); if (!a) return null;
  const ilk = (q) => katla(q.ad).split(' ')[0] === a;
  return yer.uzakta?.find((q) => q.id === ad || katla(q.ad) === a) ?? (yer.kisiler.some(ilk) ? null : yer.uzakta?.find(ilk) ?? null);
}
// Ortalıktan çekilen düşmanların kasabalı olanları halka döner.
export function halkaDon(yer, dusmanlar) { yer.uzakta ??= []; for (const n of dusmanlar) if (n.kisi && n.can > 0) yer.uzakta.push(n.kisi); }

export function halkiEsitle(masa) {
  const k = masa.kayit; if (!yasarMi(k) || k.savas || masa.islenenTur || masa.islenen) return;
  const yer = k.yerler[k.konum]; if (!yer) return;
  const hedefte = new Set(Object.values(k.tur?.hamle ?? {}).filter((h) => h.durum !== 'pas').flatMap((h) => [h.hedef, h.zar?.vurus?.hedef]));
  const hepsi = [...yer.kisiler.map((q) => [q, true]), ...(yer.uzakta ?? []).map((q) => [q, false])];
  const goz = hepsi.filter(([q, onde]) => onde && (hedefte.has(q.id) || q.kal >= mutlak(k))).map(([q]) => q);
  for (const [q] of hepsi) if (goz.length < GOZ_SINIRI && !goz.includes(q) && !hedefte.has(q.id) && gozde(tamamla(q), k.saat, yer.tur)) goz.push(q);
  yer.kisiler = goz; yer.uzakta = hepsi.map(([q]) => q).filter((q) => !goz.includes(q));
}

export const havaBak = (kayit, yer) => (kayit.gun <= 1 && kayit.basla?.hava) || havaSec(`${kayit.tohum}|${kayit.gun}`, yer.zemin ?? yer.biyom);

// Ekrana giden ek alanlar. Burada adı geçmeyen hiçbir şey (sır, dert, istek, rutin, uzaktakiler) çıkmaz.
export function ekranEki(masa, d) {
  const k = masa.kayit; if (!yasarMi(k)) return d;
  const yer = masa.yer(), nufus = halk(yer), olu = yer.oluler ?? [];
  d.yer.kisiler = d.yer.kisiler.map((q) => { const x = yer.kisiler.find((n) => n.id === q.id); return { ...q, is: x.is ?? x.rol }; });
  d.yer.dusmanlar = d.yer.dusmanlar.map(({ kisi, ...n }) => n);
  d.yer.nufus = nufus.length;
  d.yer.dukkanlar = (yer.dukkanlar ?? []).map((dk) => ({ id: dk.id, ad: dk.ad, sahipAd: (nufus.find((q) => q.id === dk.sahip) ?? olu.find((o) => o.id === dk.sahip))?.ad ?? dk.sahipAd ?? '', acik: yer.kisiler.some((q) => q.id === dk.sahip), mal: dk.mal.map((m) => ({ ...m, fiyat: fiyatBul(k, m) })) }));
  d.hava = havaBak(k, yer);
  d.soylentiler = (k.soylentiler ?? []).map((s) => ({ id: s.id, metin: s.metin, hedefAd: masa.ozet(s.hedef).ad, hedef: s.hedef, gun: s.gun, durum: s.durum }));
  return d;
}

// ---- ustanın olayları: söylenti, sır, dert, alışveriş ----
export function soylentiEkle(masa, o, belirsiz = false) {
  const k = masa.kayit, y = masa.yer(), liste = (k.soylentiler ??= []);
  const metin = temiz(o.metin, 200), gercek = temiz(o.gercek, 300), hedef = String(o.hedef ?? '');
  if (!metin || !gercek || bozukMu(metin) || bozukMu(gercek) || !/^-?\d{1,4},-?\d{1,4}$/.test(hedef)) return;
  if (!k.bilinen[hedef] && uzaklik(masa.ozet(hedef), y) > 3) return;
  if (liste.some((s) => katla(s.metin) === katla(metin)) || liste.filter((s) => s.durum !== 'bitti').length >= ACIK_SOYLENTI || liste.filter((s) => s.gun === k.gun).length >= GUNLUK_SOYLENTI) return;
  const s = { id: `s${randomBytes(4).toString('hex')}`, metin, gercek, hedef, anlatan: temiz(o.anlatan, 28), gun: k.gun, durum: 'duyuldu', kim: [], ...(belirsiz && { belirsiz }) };   // belirsiz: "gercek" yalnız ustaya not, halk onu anlatmaz
  liste.push(s); k.bilinen[hedef] ??= 1;
  const kurulu = k.yerler[hedef];
  if (kurulu) { K.soylentiBagla(kurulu, s); s.durum = 'yerlesti'; s.kim = halk(kurulu).filter((q) => q.bilir?.some((b) => b.soylenti === s.id && b.rolu !== 'duymus')).map((q) => q.id); }
  masa.yaz('sistem', `Bir söylenti duydunuz: ${metin}`);
}

// Ustanın gördüğü, oyunun kestiği ve ekranda yazan fiyat hep buradan çıkar; kayıttaki temel fiyat değişmez.
export const fiyatBul = (kayit, mal) => Math.round(mal.fiyat * (kayit.fiyat ?? 100) / 100);

// Usta id'yi kısaltır ya da ad yazar; sırayla denenir. Bir basamakta birden çok aday çıkarsa tahmin edilmez.
function dukkanBul(y, o) {
  const d = y.dukkanlar ?? [], a = katla(o.dukkan).trim(), kisiler = halk(y);
  const sahibi = (x) => { const ad = katla(kisiler.find((q) => q.id === x.sahip)?.ad ?? x.sahipAd); return [katla(x.sahip), ad, ad.split(' ')[0]]; };
  const basamak = [
    (x) => x.id === o.dukkan,
    (x) => a && katla(x.id).split('-').includes(a),
    (x) => a && [katla(x.ad), ...sahibi(x)].includes(a),
    (x) => y.kisiler.some((q) => q.id === x.sahip) && x.mal.some((m) => ayniMal(m, o.mal)),
  ];
  for (const uyar of basamak) { const l = d.filter(uyar); if (l.length) return l.length === 1 ? l[0] : null; }
  return null;
}
const ayniMal = (mal, ad) => katla(mal.ad).trim() === katla(temiz(ad, 60));

// Ustanın "esya" diye yazdığı satış: {adet, odendi}. Sembol olduğu için ustanın JSON'undan gelemez.
export const SATIS = Symbol('satis');
// Fiyatı liste belirler; bir şart tutmazsa yalnız sebebi yazılır, hiçbir şey değişmez.
function satinAl(masa, o, kendi) {
  const y = masa.yer(), p = masa.oyuncu(o.kim) ?? (o.kim ? null : kendi); if (!p) return;
  const olmadi = (sebep) => { masa.yaz('sistem', `${p.ad} alamadı: ${sebep}.`); };
  const dk = dukkanBul(y, o); if (!dk) return olmadi('burada öyle bir dükkân yok');
  if (!y.kisiler.some((q) => q.id === dk.sahip)) return olmadi(`${dk.ad} kapalı`);
  const mal = dk.mal.find((x) => ayniMal(x, o.mal)); if (!mal) return olmadi(`${dk.ad} bunu satmıyor`);
  const anahtar = `${p.id}|${dk.id}|${mal.ad}`; if (masa.alinan.has(anahtar)) return;
  if (!(mal.adet > 0)) return olmadi(`${mal.ad} kalmamış`);
  const adet = Math.min(o[SATIS]?.adet ?? 1, mal.adet, 24 - p.esya.length), odendi = !!o[SATIS]?.odendi, fiyat = fiyatBul(masa.kayit, mal) * Math.max(1, adet);
  if (!odendi && p.altin < fiyat) return olmadi(`${mal.ad} ${fiyat} altın, parası yetmiyor`);
  if (adet < 1) return olmadi('çantası dolu');
  if (!odendi) p.altin -= fiyat;
  mal.adet -= adet; p.esya.push(...Array(adet).fill(mal.ad)); masa.alinan.add(anahtar);
  const ne = adet > 1 ? `${adet} × ${mal.ad}` : mal.ad;
  masa.yaz('sistem', odendi ? `${p.ad} aldı: ${ne}.` : `${p.ad} ${fiyat} altına aldı: ${ne}.`);
}

export function yasayanOlay(masa, o, kendi) {
  const k = masa.kayit; if (!yasarMi(k)) return;
  const y = masa.yer(), bul = (liste) => liste?.find((x) => x.id === o.id);
  switch (o.tur) {
    case 'soylenti': soylentiEkle(masa, o); break;
    case 'soylenti_bitti': { const s = bul(k.soylentiler); if (s) s.durum = 'bitti'; break; }
    case 'sir_acildi': { const s = bul(y.sirlar); if (s) s.acik = true; break; }
    case 'dert_bitti': { const s = bul(y.dertler); if (s) s.bitti = true; break; }
    case 'satin_al': satinAl(masa, o, kendi); break;
  }
}

// ---- dertler gün geçtikçe ----
// İçindeki biri öldü ya da gittiyse dert artık yürümez.
export function dertKapat(yer, id, haric) { for (const d of yer.dertler ?? []) if (d !== haric && d.kim.includes(id)) d.bitti = true; }
function ayril(masa, yer, id, oldu) {
  const q = [...yer.kisiler, ...(yer.uzakta ?? [])].find((x) => x.id === id); if (!q) return;
  for (const dk of yer.dukkanlar ?? []) if (dk.sahip === id) dk.sahipAd = q.ad;
  if (oldu) yer.oluler = [...masa.oluler(yer), { id, ad: q.ad, insan: true, rol: q.rol, kisi: q, tohum: q.tohum, gun: masa.kayit.gun, kim: '', nasil: '' }].slice(-20);
  yer.kisiler = yer.kisiler.filter((x) => x !== q); yer.uzakta = (yer.uzakta ?? []).filter((x) => x !== q);
}

export function dertGunu(masa) {
  const k = masa.kayit; if (!yasarMi(k)) return;
  for (const [id, yer] of Object.entries(k.yerler)) {
    const burada = id === k.konum;
    if (burada && yer.gorulduGun != null) yer.gorulduGun = k.gun;
    if (!burada && !(yer.gorulduGun != null && k.gun - yer.gorulduGun <= 7)) continue;
    for (const dert of yer.dertler ?? []) {
      if (dert.bitti) continue;
      const son = dert.sonuclar?.[dert.asama], kimler = son ? [son.olen, son.giden, son.ile].filter(Boolean) : [];
      // yanındaki biri gözünün önünde kendiliğinden ölmez ya da gitmez: aşama ertesi güne kalır
      if (burada && dert.sonGun != null && yer.kisiler.some((q) => kimler.includes(q.id))) continue;
      const metin = K.dertAdimi(dert, k.gun); if (!metin) continue;
      if (son?.olen) { ayril(masa, yer, son.olen, true); dertKapat(yer, son.olen, dert); }
      if (son?.giden) for (const kim of [son.giden, son.ile]) { ayril(masa, yer, kim, false); dertKapat(yer, kim, dert); }
      yer.olanlar = [...(yer.olanlar ?? []), { gun: k.gun, metin }].slice(-5);
    }
  }
}

// Oyuncu bir kasabalıyı öldürdü: yakınları kin tutar, düşmanı memnun olur. İşlenenler tanık cezasını ayrıca almaz.
export function olumKini(yer, olu, olduren) {
  const islenen = new Set();
  dertKapat(yer, olu.id);
  for (const q of halk(yer)) {
    const bag = q.bag?.find((b) => b.kim === olu.id), akraba = AKRABA.includes(bag?.tur);
    if (q.id === olu.id || (!akraba && bag?.tur !== 'düşman')) continue;
    q.tavir = Math.max(-100, Math.min(100, q.tavir + (akraba ? -50 : 10)));
    q.hafiza = [...q.hafiza, akraba ? `${olduren} yakınım ${olu.ad} adlı kişiyi öldürdü` : `${olduren} hasmım ${olu.ad} adlı kişiyi öldürdü`].slice(-10);
    islenen.add(q.id);
  }
  return islenen;
}
