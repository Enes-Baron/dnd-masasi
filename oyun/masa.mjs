// Bir masa: kayıt, kurallar, savaş, haberler. Ustanın önerdiği her olay burada denetlenir.
import { randomBytes } from 'node:crypto';
import { tohumlu } from '../web/ortak/tohum.mjs';
import { NESNELER, YARATIKLAR, YER_TURLERI, BUYULER, NITELIKLER, yaratik, rol, sinif, irk, mod } from '../web/ortak/katalog.mjs';
import { komsuKareler, adim } from '../web/ortak/altigen.mjs';
import { yerUret, yerDoldur, yerId, uzaklik, dusmanSec, dusmanUret, kisiUret, GRUPLAR, BILINEN, grupAdimi, gruplarGun, gruplarHaber, grupHazirla, grupBilgi } from './dunya.mjs';
import { halkKur, halk, tamamla, halkaKat, geriCek, halkaDon, halkiEsitle, ekranEki, yasarMi, GUNDUZ, tut, yasayanOlay, dertGunu, olumKini, uzaktaBul } from './yasayan.mjs';
import { tarifVer, nesneGizle, adiGecenler, tarifleBul, adiniSorar, tarifTemel } from './tanisma.mjs';
import { rutinde } from './kasaba.mjs';
import { rolGorunus } from '../web/ortak/gorunus.mjs';
import { baslangicKur, havaSec, acilisCoz } from './baslangic.mjs';
import { haberAni, olumAni, ustaAni } from './hafiza.mjs';
import { d, zarAt, ustalik, karakterKur, seviyeKontrol, esik } from './kurallar.mjs';
import { istemKur, kuralliUsta, tavirSoz, saatSoz } from './usta.mjs';
import { sor, jsonAyikla } from './yz.mjs';
import { alisveris, niyetMetni, soylentiYakala, sozTekrari, satisDuzelt } from './bilgi.mjs';
import { ekle, buyukHarf } from './dil.mjs';
import { bolgeler, komsuMu } from '../web/ortak/bolge.mjs';
import { isBelirle, gizliZorluk, etki, dusmanFelaketi } from './tur.mjs';
import { yolOku, gitOnerisi } from './yolculuk.mjs';
import { uzakMi, ilkBolge, yerEtkisi, zarDokumu, sonucOku, tuttuMu, bolgeOku } from './alan.mjs';
import { bozuklar, bozukMu, niyetOku, hedefBul, sinirAsar, SINIR, hortlayan, cumleAt, tekrarMi, askida, katla, yaninaGider, riskOku, iskenceMi, sozcukler, PARASIZ } from './niyet.mjs';

const kimlik = (n = 6) => randomBytes(n).toString('hex');
const kis = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0))) || 0;   // -0 kayda gitmesin
const temiz = (s, n) => String(s ?? '').replace(/[\u0000-\u0009\u000b-\u001f<>]/g, ' ').trim().slice(0, n);
const bekle = (ms) => new Promise((t) => setTimeout(t, ms));

const YERLESIM = ['koy', 'kasaba', 'sehir', 'kale', 'liman', 'han'];
// Adını sorana verilen bu cevaplar tanıştırmaz (katlanmış metin)
const REDDEDER = /soylemem|\bdemem\b|sana ne|ne yapacaks|ne isine|ilgilendirmez|bos ?ver|isine bak|lazim degil|gerek yok|\bsorma\b/;
// ---- yaşayan dünya: ustanın kaçamağı (desenler katla() edilmiş metne bakar) ----
const BIRINE = /\b(birine|birisine|biriyle|birisiyle|oradakine)\b/;
const BILGI_SORAR = /\b(ne kadar|kac|kaca|kacta|kim|kime|kimi|kimin|kimden|kimle|nerede|nereden|nereye|ne zaman|neden|niye|(adin|ismin) ne)\b/;
const OKUNUR = /\b(defter|senet|sened|mektu[pb]|kagi[td]|harita|parsomen|kitap|kitab|ferman|tabela|levha|yazi(yi|ya|da|t\w*|lar\w*)?\b)/;
const BAKAR = /\b(bak|oku|incele|goz at|goz gezdir|karistir)/;
const OKUNMAZ = /karalan|silinmis|silinik|okunmu?yor|okunmaz|okunam|okunaksiz|yirtil|yirtik|secilmiyor|secilemiyor/;
const MIKTAR_SORAR = /\b(ne kadar|kac|kaca)\b/;
const SAYI = /\d|\b(iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan|yuz|bin|yarim)(lik|luk)?\b|\bbir (altin|gumus|bakir|lira|akce|kese|sikke|gun|hafta|ay|yil|kisi|tane|saat)/;
const BILMIYOR = /\bbilm(iyor|iyoruz|em\b|eyiz|ez\b)|bilen yok|haberim yok|fikrim yok|emin degil|hatirlam/;
const ETRAF = /\b(kim var|kimler var|etrafa bak|etrafima bak|etrafi gozle|cevreye bak|cevreme bak)/;
// bilgi isteyen ve boşa gitmemiş hamle: soru soruyor ya da okunur bir şeye bakıyor
function bilgiIster(h) {
  if (h.kesin || ['basarisiz', 'felaket'].includes(h.sonuc)) return null;
  const e = katla(h.eylem), t = `${e} ${katla(h.soz)}`, oku = OKUNUR.test(e) && BAKAR.test(e), soru = BILGI_SORAR.test(t) || adiniSorar(t);
  return oku || soru ? { oku, miktar: MIKTAR_SORAR.test(t) } : null;
}
function kacamak(c, hamleler, kisiVar) {
  const sozler = (Array.isArray(c.replikler) ? c.replikler : []).map((q) => String(q?.soz ?? '')).filter(Boolean), cevap = katla(`${c.anlati} ${sozler.join(' ')}`);
  for (const h of hamleler) {
    if (kisiVar && !h.kesin && !h.olu && !['basarisiz', 'felaket'].includes(h.sonuc) && !sozler.length && adiniSorar(`${h.eylem ?? ''} ${h.soz ?? ''}`)) return 'Oyuncu ad sordu ama kimse cevap vermedi. Sorulan kişinin cevabını "replikler"e yaz.';
    const b = bilgiIster(h); if (!b) continue;
    if (b.oku && OKUNMAZ.test(katla(c.anlati))) return 'Okuma tuttu ama belgeyi okunmaz yaptın. Karalanmış, silinmiş, yırtık deme; yazanı açıkça ver.';
    if (b.miktar && !SAYI.test(cevap) && !BILMIYOR.test(cevap)) return 'Miktar soruldu ama cevapta sayı yok. Sayıyı yaz ya da kimin bildiğini söylet.';
  }
  return '';
}

export class Masa {
  constructor(kayit, { yay = () => {}, kaydet = () => {}, hiz = 1, uzakVar = () => false, sor: soran = sor } = {}) {
    this.sor = soran;
    this.kayit = kayit; this.yay = yay; this.kaydet = kaydet; this.hiz = hiz; this.uzakVar = uzakVar;
    this.mesgul = false; this.kapali = false;
    kayit.isaretler ??= {}; delete kayit.bekleyen; kayit.onsuz ??= {}; kayit.tur ??= this.turKur(null);   // eski kayıtta bekleyen zar vardı, oyuncu yeniden yazar
    if (kayit.savas) { kayit.savas.i = -1; if (typeof kayit.savas.yurudu !== 'object') kayit.savas.yurudu = {}; }
    this.islenenTur = null; this.islenen = null; this.acik = false;
    this.alinan = new Set();                       // bu turda yapılan alışverişler
    // Tanışmadan önce açılmış kayıt: adı usta ya da replik satırında geçmiş kişi tanınmış sayılır, bir kez bakılır
    if (yasarMi(kayit) && !kayit.tanisma) {
      kayit.tanisma = 1;
      this.adlaTani([...(kayit.gunluk ?? []).filter((g) => g.tur === 'usta' || g.tur === 'replik').flatMap((g) => [g.metin, g.kim]), ...(kayit.oyuncular ?? []).flatMap((p) => this.kartMetni(p))].filter(Boolean).join(' . '));
    }
  }
  // ---- tanışma: kayıt gerçek adı tutar, ekrana tanınmayanın tarifi çıkar ----
  // Bütün yerlerin insanları (bulunulan yer önde); tarifi olmayana bir kez verilir, saklanır.
  kisiKayitlari() {
    const k = this.kayit, burasi = k.yerler?.[k.konum];
    return [burasi, ...Object.values(k.yerler ?? {}).filter((y) => y !== burasi)].filter(Boolean).flatMap((y) => {
      const l = [...halk(y), ...this.oluler(y).filter((o) => o.insan).map((o) => o.kisi ?? o)];
      for (const q of l) q.tarif ||= tarifVer({ ...q, rol: q.rol ?? 'koylu' }, l, k.tohum);
      return l;
    });
  }
  gizle(v) {
    if (!yasarMi(this.kayit)) return v;
    return nesneGizle(v, [...this.kisiKayitlari(), ...this.kayit.oyuncular.map((p) => ({ ad: p.ad, tanindi: true }))]);
  }
  // Metinde adı geçen tanınır; "yakin" ise aynı adı taşıyanlardan bulunulan yerdeki seçilir.
  adlaTani(metin, yakin = false) {
    const l = this.kisiKayitlari(), idler = new Set(adiGecenler(metin, l)); if (!idler.size) return;
    let bulunan = l.filter((q) => idler.has(q.id));
    if (yakin) { const burada = new Set(halk(this.yer()).map((q) => q.id)), b = bulunan.filter((q) => burada.has(q.id)); if (b.length) bulunan = b; }
    for (const q of bulunan) q.tanindi = true;
  }
  kartMetni(p) { return [p.gorunus, p.gecmis, p.amac, p.korku, p.dost, p.hasim, p.memleket, ...(p.hakkinda ?? [])]; }
  // Usta id yerine ad ya da tarif yazabilir
  kisiBul(yazi, liste) {
    if (!yazi) return null;
    const a = katla(yazi);
    return liste.find((q) => q.id === yazi || katla(q.ad) === a) ?? tarifleBul(yazi, liste);
  }
  // Oyuncu yanınızda olmayan bir kasabalıya gidiyor ya da sesleniyorsa o kişi göz önüne gelir; gelenlerin id'leri döner.
  cagir(h) {
    const y = this.yer(); if (!y.uzakta?.length) return [];
    const hepsi = this.kisiKayitlari(), ilk = (q) => katla(q.ad).split(' ')[0], gelen = [];
    const tekTarif = (q) => hepsi.filter((n) => halk(y).includes(n) && n.tarif === q.tarif).length === 1;
    for (const q of [...y.uzakta]) {
      const tam = y.kisiler.some((n) => ilk(n) === ilk(q)) || gelen.some((n) => ilk(n) === ilk(q));
      const adlar = [q.ad, !tam && q.ad.split(' ')[0], !q.tanindi && tekTarif(q) && q.tarif].filter(Boolean);
      if (!yaninaGider(h.eylem, h.soz, adlar, y.kisiler.map((n) => n.ad.split(' ')[0]))) continue;
      if (y.kisiler.length >= 8) {
        const hedefte = new Set([h.hedef, ...gelen.map((n) => n.id), ...Object.values(this.kayit.tur.hamle).flatMap((t) => [t.hedef, t.zar?.vurus?.hedef])]);
        const eski = y.kisiler.find((n) => !hedefte.has(n.id)); if (eski) geriCek(y, eski);
      }
      y.uzakta = y.uzakta.filter((n) => n !== q); halkaKat(y, q); tut(this.kayit, q); gelen.push(q);
    }
    return gelen.map((q) => q.id);
  }
  static yeni(ayar = {}) {
    const kod = kimlik(5), tohum = temiz(ayar.tohum, 24) || kimlik(4), y = yerUret(tohum, 0, 0, 3), basla = { ...baslangicKur(tohum), hava: havaSec(tohum, y.zemin ?? y.biyom) };
    return { surum: 3, kod, ev: kimlik(16), tohum, gun: 1, saat: basla.saat, basla, guvenli: '0,0', konum: '0,0', yerler: {}, bilinen: {}, gruplar: GRUPLAR.map((g) => ({ id: g.id, saat: 0, tavir: 0 })), haberler: [], oyuncular: [], gunluk: [], savas: null, oneriler: [], usta: { id: 'kural', model: 'kurallı' }, sayac: 0 };
  }
  // ---- okuma ----
  yer(id = this.kayit.konum, ad) {
    const k = this.kayit;
    if (!k.yerler[id]) { const [x, y] = id.split(',').map(Number); const y2 = yerDoldur(k.tohum, yerUret(k.tohum, x, y, k.surum ?? 1), this.seviye(), k.surum ?? 1); if (ad) y2.ad = ad; k.yerler[id] = halkKur(k, y2); if (yasarMi(k)) this.kisiKayitlari(); }
    return k.yerler[id];
  }
  ozet(id) { const k = this.kayit; if (k.yerler[id]) return k.yerler[id]; const [x, y] = id.split(',').map(Number); return yerUret(k.tohum, x, y, k.surum ?? 1); }
  seviye() { const o = this.kayit.oyuncular; return o.length ? Math.round(o.reduce((a, p) => a + p.seviye, 0) / o.length) : 1; }
  komsular() {
    const y = this.ozet(this.kayit.konum);
    return komsuKareler(y.x, y.y).map((n) => ({ ...this.ozet(yerId(n.x, n.y)), yon: n.yon }));
  }
  // Haber günde bir kare yürür; şiddetlisi daha geniş başlar.
  duyulan(y) { return this.kayit.haberler.filter((h) => uzaklik(h, y) <= h.siddet - 1 + (this.kayit.gun - h.gun)); }
  tavirOf(k) { const y = this.yer(); return kis(k.tavir + y.itibar * .5 + this.duyulan(y).filter((h) => h.yer !== y.id).reduce((a, h) => a + h.itibar * .5, 0), -100, 100); }
  uygunYaratik(r) { const y = this.yer(), s = Math.min(this.seviye() + 1, y.tehdit + 1), a = YARATIKLAR.filter((q) => q.tehdit <= s && (q.biyom.includes(y.biyom) || q.biyom.includes(y.zemin))); return r.sec(a.length ? a : YARATIKLAR.filter((q) => q.tehdit <= 1)); }
  cikar(pid) {
    const k = this.kayit; if (this.mesgul) return { hata: 'Usta konuşurken olmaz.' };
    const p = this.oyuncu(pid); if (!p) return { hata: 'Öyle biri yok.' };
    k.oyuncular = k.oyuncular.filter((q) => q !== p); delete k.tur.hamle[pid]; delete k.onsuz[pid]; k.tur.sira = k.tur.sira.filter((id) => id !== pid);
    this.yaz('sistem', `${p.ad} masadan kalktı.`);
    if (k.savas) { const s = k.savas, i = s.sira.findIndex((q) => q.id === pid); if (i >= 0) s.sira.splice(i, 1); if (!s.sira.some((q) => q.tip === 'o')) this.savasBitir('Dövüş dağıldı.'); }
    this.duyur(); return this.turBak();
  }
  // Ölü listesi yokken açılmış kayıtlarda isimler yer notlarından okunur
  oluler(y = this.yer()) { return y.oluler ?? y.notlar.map((n) => /^(.+) burada öldü\.$/.exec(n)?.[1]).filter(Boolean).map((ad, i) => ({ id: 'c' + i, ad, insan: true, gun: 0 })); }
  oluMu(ad) { const a = katla(ad); return Object.values(this.kayit.yerler).some((y) => this.oluler(y).some((o) => o.insan && katla(o.ad) === a)); }
  oyuncu(id) { return this.kayit.oyuncular.find((p) => p.id === id); }

  gorunum() {
    const k = this.kayit, y = this.yer(), hrt = [];
    if (k.savas) for (const x of [...k.oyuncular, ...y.dusmanlar]) this.bolge(x);
    for (const [id, bil] of Object.entries(k.bilinen)) { const q = this.ozet(id); hrt.push({ id, x: q.x, y: q.y, ad: q.ad, tur: q.tur, biyom: q.zemin ?? q.biyom, bolge: q.bolge, gidildi: bil === 2, tehdit: q.tehdit, ...(k.isaretler[id] && { isaret: k.isaretler[id] }) }); }
    const d = ekranEki(this, {
      kod: k.kod, gun: k.gun, saat: k.saat, mesgul: this.mesgul, usta: k.usta, oneriler: k.oneriler, savas: k.savas, tur: this.turGorunum(), harita: hrt, bilinenSinir: BILINEN,
      yer: { id: y.id, x: y.x, y: y.y, ad: y.ad, tur: y.tur, turAd: YER_TURLERI[y.tur].ad, biyom: y.biyom, zemin: y.zemin, bolge: y.bolge, tehdit: y.tehdit, itibar: tavirSoz(y.itibar), notlar: y.notlar, bolgeler: bolgeler(y), nesneler: y.nesneler, dusmanlar: y.dusmanlar, oluler: this.oluler(y).filter((o) => o.tohum !== undefined && k.gun - o.gun <= 3).slice(-6).map(({ kisi, ...o }) => o), kisiler: y.kisiler.map((x) => ({ id: x.id, ad: x.ad, rol: x.rol, tohum: x.tohum, huy: x.hafiza.length ? x.huy : null, tavir: tavirSoz(this.tavirOf(x)), hafiza: x.hafiza.slice(-4) })) },
      oyuncular: k.oyuncular.map(({ sahip, ...p }) => ({ ...p, esik: esik(p.seviye) })), haberler: this.duyulan(y).slice(-12).reverse(),
      gruplar: k.gruplar.map((g) => { const s = grupBilgi(g.id, k.surum); return { id: g.id, ad: s.ad, renk: s.renk, amac: s.amac, hedef: grupHazirla(g, k.surum).hedef, saat: g.saat, boy: s.boy, tavir: tavirSoz(g.tavir) }; }), gunluk: k.gunluk.slice(-80),
    });
    if (!yasarMi(k)) return d;
    // oyuncunun yazdığı ve replikte söylenen söz olduğu gibi kalır
    const { gunluk, ...geri } = d;
    return { ...this.gizle(geri), gunluk: gunluk.map((g) => (g.tur === 'oyuncu' ? g : g.tur === 'replik' ? { ...g, ...(g.kim && { kim: this.gizle(g.kim) }) } : this.gizle(g))) };
  }
  // Sürüm 3: bayılınca dönülecek yer, düşmansız uğranan son yerleşimdir.
  guvenliBak() {
    const k = this.kayit; if (!(k.surum >= 3) || k.savas) return;
    const y = k.yerler[k.konum]; if (y && YERLESIM.includes(y.tur) && !y.dusmanlar.length) k.guvenli = y.id;
  }
  duyur() { if (this.kapali) return; this.guvenliBak(); this.kaydet(this.kayit); this.yay({ t: 'durum' }); }
  olay(o) { if (!this.kapali) this.yay({ t: 'olay', ...this.gizle(o) }); }
  yaz(tur, metin, kim, ek) { const k = this.kayit; k.gunluk.push({ n: ++k.sayac, tur, metin: temiz(metin, 2400), ...(kim && { kim }), gun: k.gun, ...ek }); if (k.gunluk.length > 400) k.gunluk.splice(0, 100); }
  async sure(ms) { if (this.hiz) await bekle(ms * this.hiz); }

  // ---- karakter ve dünya bağı ----
  karakterEkle(form, sahip) {
    const k = this.kayit;
    if (k.oyuncular.length >= 6) return { hata: 'Masa dolu, en fazla altı karakter.' };
    const p = karakterKur(form, 'o' + kimlik(4)); if (p.hata) return p;
    if (k.oyuncular.some((o) => o.ad.toLocaleLowerCase('tr') === p.ad.toLocaleLowerCase('tr'))) return { hata: 'Bu isimde biri zaten masada.' };
    p.sahip = sahip; k.oyuncular.push(p); k.tur.sira.push(p.id); this.dunyayaBagla(p);
    if (yasarMi(k)) this.adlaTani(this.kartMetni(p).filter(Boolean).join(' . '));
    if (k.savas) k.savas.sira.push({ tip: 'o', id: p.id, ini: 0 });
    this.yaz('sistem', `${p.ad} masaya oturdu: ${irk(p.irk).ad} ${sinif(p.sinif).ad.toLocaleLowerCase('tr')}.`);
    if (Object.keys(k.bilinen).length === 0) this.kesfet('0,0');
    this.duyur(); return { id: p.id };
  }
  dunyayaBagla(p) {
    const k = this.kayit, r = tohumlu(k.tohum + p.ad + p.id), kucuk = (s) => s.toLocaleLowerCase('tr');
    let ev = null;
    const aday = (uz, turler) => { const l = []; for (let x = -uz; x <= uz; x++) for (let y = -uz; y <= uz; y++) if (Math.max(Math.abs(x), Math.abs(y)) > 1) { const q = this.ozet(yerId(x, y)); if (turler.includes(q.tur) && !q.memleketi && q.id !== k.konum) l.push(q.id); } return l.length ? r.sec(l) : yerId(r.tam(2, uz), r.tam(-uz, -2)); };
    if (p.memleket) {
      ev = Object.values(k.yerler).find((q) => kucuk(q.ad) === kucuk(p.memleket));
      if (!ev) { ev = this.yer(aday(4, ['koy', 'kasaba', 'liman', 'kamp']), p.memleket); ev.ad = p.memleket; ev.memleketi = p.id; ev.dusmanlar = []; }
      ev.itibar += 12; ev.notlar.push(`${p.ad} burada doğdu.`); k.bilinen[ev.id] ??= 1;
      p.hakkinda.push(`Memleketi ${ev.ad}, haritada işaretli.`);
    }
    if (p.dost) {
      const y = ev ?? this.yer(aday(3, ['koy', 'kasaba', 'han', 'kamp']));
      const ki = kisiUret(k.tohum + p.id + 'dost', r.sec(YER_TURLERI[y.tur].rol), { ad: p.dost, tavir: 65, hafiza: [`${p.ad} eski dostum`] });
      if (yasarMi(k)) ki.tanindi = true;
      if (yasarMi(k)) halkaKat(y, tamamla(ki, { istek: `${ekle(p.ad, 'le')} eski günleri konuşmak istiyor`, rutin: GUNDUZ })); else y.kisiler.push(ki);
      k.bilinen[y.id] ??= 1; p.hakkinda.push(`${p.dost}, ${y.ad} tarafında yaşıyor.`);
    }
    if (p.hasim) {
      const y = this.yer(aday(5, ['kasaba', 'sehir', 'kale', 'kamp', 'liman'])), g = r.sec(GRUPLAR.filter((q) => q.id !== p.grup));
      const ha = kisiUret(k.tohum + p.id + 'hasim', r.sec(['komutan', 'parali', 'soylu', 'tahsildar', 'casus']), { ad: p.hasim, tavir: -70, dert: `${ekle(p.ad, 'i')} arıyor, ${g.ad} ile anlaştı`, hafiza: [`${p.ad} ile kapanmamış hesabım var`] });
      if (yasarMi(k)) ha.tanindi = true;
      if (yasarMi(k)) halkaKat(y, tamamla(ha, { istek: `${ekle(p.ad, 'i')} bulmak istiyor`, rutin: GUNDUZ })); else y.kisiler.push(ha);
      p.hakkinda.push(`${ekle(p.hasim, 'in')} hâlâ peşinde olduğu söyleniyor.`);
    }
    const g = k.gruplar.find((q) => q.id === p.grup);
    if (g) { g.tavir = Math.min(100, g.tavir + 25); p.grup = GRUPLAR.find((q) => q.id === g.id).ad; p.hakkinda.push(`${p.grup} onu tanıyor.`); } else p.grup = '';
  }
  kesfet(id) {
    const b = this.kayit.bilinen, y = this.ozet(id); b[id] = 2;
    for (const n of komsuKareler(y.x, y.y)) {               // bitişikler görünür, bir ötedeki yerleşimin dumanı da seçilir
      b[yerId(n.x, n.y)] ??= 1;
      for (const u of komsuKareler(n.x, n.y)) { const q = yerId(u.x, u.y); if (!b[q] && YERLESIM.includes(this.ozet(q).tur)) b[q] = 1; }
    }
  }

  // ---- zaman ve gruplar ----
  zaman(saat) {
    const k = this.kayit; k.saat += saat;
    while (k.saat >= 24) { k.saat -= 24; k.gun++; this.gunGecti(); }
    halkiEsitle(this);
  }
  gunGecti() {
    const k = this.kayit, r = tohumlu(`${k.tohum}|gun|${k.gun}`);
    gruplarGun(this, r);
    dertGunu(this);
  }
  grupAdim(g, n, r = tohumlu(`${this.kayit.tohum}|g|${this.kayit.sayac}`)) { grupAdimi(this, g, n, r); }
  haber(metin, siddet, itibar) {
    const y = this.yer(), k = this.kayit;
    k.haberler.push({ id: 'h' + kimlik(3), metin: temiz(metin, 180), x: y.x, y: y.y, yer: y.id, gun: k.gun, siddet, itibar });
    if (k.haberler.length > 200) k.haberler.shift();
    y.itibar = kis(y.itibar + itibar, -100, 100);
    haberAni(k, y, temiz(metin, 180), siddet); gruplarHaber(this, y, itibar);
  }

  // ---- usta ----
  async kilitle(f) {
    if (this.mesgul) return { hata: 'Usta hâlâ konuşuyor, az bekle.' };
    this.mesgul = true;
    try { return await f(); } catch (e) { console.error('masa hatası:', e); this.yaz('sistem', 'Bir şey ters gitti, elini yeniden oyna.'); return { hata: 'Bir şey ters gitti.' }; } finally { this.mesgul = false; this.duyur(); }
  }
  async ustayaSor(is) {
    const k = this.kayit, u = k.usta, l = is.hamleler ?? [];
    let c = null;
    if (u.id !== 'kural') {
      if (u.id === 'claude' && this.uzakVar()) this.yaz('sistem', 'Claude aboneliği kişisel kullanım için; bağlantıyla gelen oyuncu varken bu eli yapay zekâsız usta oynattı.');
      else {
        try { c = await this.yzCevap(u, is); }
        catch (e) { this.sonHata = e.message; this.yaz('sistem', `Yapay zekâ usta cevap veremedi (${temiz(e.message, 60)}). Bu eli yapay zekâsız usta oynattı.`); }
      }
    }
    const yz = !!c; c ??= kuralliUsta(this, is);
    if (c.karar === 'sinir' && l.some((h) => !h.kesin)) {       // yalnız sınırı aşanın hamlesi silinir, ötekilerin turu sürer
      const asan = l.filter((h) => !h.kesin && (l.length === 1 || !c.sinir || h.oyuncu.id === c.sinir)), kalan = l.filter((h) => !asan.includes(h));
      if (asan.length) { this.sinirCek(asan.flatMap((h) => h.satirlar)); if (!kalan.length) return { yz, sinir: true }; return this.ustayaSor({ ...is, oyuncu: kalan[0].oyuncu, eylem: kalan.map((h) => h.eylem || h.soz).join(' '), hamleler: kalan, dirilt: kalan.some((h) => h.dirilt), metin: `BU TURDA SIRAYLA OLANLAR, hepsini tek anlatıda birleştir:\n${kalan.map((h, i) => `${i + 1}. ${this.hamleMetni(h)}`).join('\n')}` }); }
    }
    const adlar = k.oyuncular.map((p) => katla(p.ad)), soylenen = [];
    this.yaz('usta', temiz(yasarMi(k) ? sozTekrari(c.anlati, (Array.isArray(c.replikler) ? c.replikler : []).filter((q) => !adlar.includes(katla(q?.kim)))) : c.anlati, 2400));
    const gelen = yasarMi(k) ? (Array.isArray(c.olaylar) ? c.olaylar : []).filter((o) => o?.tur === 'kisi_ekle').map((o) => uzaktaBul(this.yer(), temiz(o.ad, 28)) ?? tarifleBul(temiz(o.ad, 28), this.yer().uzakta ?? [])) : [];
    if (yasarMi(k)) this.kisiKayitlari();
    for (const q of (Array.isArray(c.replikler) ? c.replikler : []).slice(0, 6)) {
      const kim = temiz(q?.kim, 28), soz = temiz(q?.soz, 300).replace(/["“”]/g, '').trim(), a = katla(kim); if (!kim || !soz || bozukMu(soz) || adlar.includes(a) || (this.oluMu(kim) && !is.dirilt)) continue;
      let x = [...this.yer().kisiler, ...this.yer().dusmanlar].find((n) => katla(n.ad) === a || n.id === kim); if (!x && yasarMi(k)) x = tarifleBul(kim, this.yer().kisiler) ?? undefined;
      const uzak = !x && yasarMi(k) ? uzaktaBul(this.yer(), kim) ?? tarifleBul(kim, this.yer().uzakta ?? []) : null;
      if (uzak && !gelen.includes(uzak)) continue;       // yanınızda olmayan konuşamaz
      if (!x && !uzak && yasarMi(k) && this.baskaYerde(kim, c.olaylar)) continue;       // başka yerin halkı burada konuşamaz
      this.yaz('replik', soz, (x ?? uzak)?.ad ?? kim);
      if (yasarMi(k)) this.adlaTani(soz, true);
      if (x && yasarMi(k) && this.yer().kisiler.includes(x)) tut(k, x);
      if (uzak || this.yer().kisiler.includes(x)) soylenen.push({ kisi: x ?? uzak, soz });
    }
    // adını soran, muhatap reddetmeden cevap verdiyse tanışmış olur
    if (yasarMi(k)) for (const h of l.length ? l : [is]) {
      const metin = `${h.eylem ?? ''} ${h.soz ?? ''}`; if (!adiniSorar(metin)) continue;
      const r = this.hedefi(metin, h.hedef), x = r.herhangi ? null : r.hedef, muhatap = x?.kisi ?? x, cevap = muhatap ? soylenen.find((q) => q.kisi === muhatap) : soylenen[0];
      if (cevap && !REDDEDER.test(katla(cevap.soz))) cevap.kisi.tanindi = true;
    }
    const y = this.yer(), kesin = l.some((h) => h.kesin), yirmi = l.filter((h) => h.zar?.yuz === 20 && !h.kesin), tutan = yirmi.find((h) => h.zar.basari), tutmayan = yirmi.some((h) => !h.zar.basari || h.sonuc === 'bedelli');
    let ol = (Array.isArray(c.olaylar) ? c.olaylar : []).filter((o) => {
      if (!l.length && !is.satir) return true;
      if (o?.tur === 'savas') return !kesin && !k.savas;
      if (o?.tur === 'dusman_gider' || o?.tur === 'iyiles') return tutan || (!kesin && !k.savas);
      if (o?.tur === 'hasar') return y.dusmanlar.some((n) => n.id === o.kim) ? tutan : tutmayan;
      return true;
    });
    // Usta "bu bir saldırı" dediyse vuruşu kod işler; ilk saldıran karşıdakiyse dövüşü kod başlatır
    // turda yalnız alışveriş varsa, yapay zekâ usta ne derse desin dövüş çıkmaz
    const alim = (h) => yasarMi(k) && !h.kesin && h.eylem && alisveris(this, h.eylem)?.bulunan && !niyetOku(niyetMetni(this, h.eylem)).saldiri, pazar = l.length > 0 && l.every(alim);
    if (pazar) ol = ol.filter((o) => !['kisi_saldirir', 'savas', 'hasar'].includes(o?.tur));
    const rakip = !pazar && !k.savas && l.length && typeof c.saldiri === 'string' ? [...y.kisiler, ...y.dusmanlar].find((q) => q.id === c.saldiri) : null, adaylar = l.filter((h) => !h.kesin && h.eylem && !alim(h)),
      vuran = (rakip && adaylar.find((h) => h.hedef === rakip.id || h.zar?.hedef === rakip.id || this.hedefi(h.eylem, '').hedef?.id === rakip.id)) ?? adaylar.find((h) => niyetOku(niyetMetni(this, h.eylem)).saldiri) ?? adaylar.find((h) => h.zar?.yuz === 20) ?? adaylar[0];
    if (c.karar === 'saldiri' && !k.savas && vuran) {
      const x = rakip ?? this.hedefi(vuran.eylem, vuran.hedef).hedef;
      if (x) {
        ol = ol.filter((o) => !['kisi_saldirir', 'savas', 'hasar'].includes(o?.tur)); const p = vuran.oyuncu, b = this.vurusZar(p, x, vuran.eylem), dogal = vuran.zar?.yuz === 20 ? vuran.zar.dogal : 0, n = this.saldiriBaslat(p, x);
        if (dogal && n) { const toplam = dogal + b.ek, sonuc = sonucOku(dogal, toplam, b.zorluk, false); await this.vurusCoz(p, Object.assign(b, { dogal, toplam, sonuc, basari: tuttuMu(sonuc) })); }
      }
    } else if (rakip) ol = [...ol.filter((o) => !['kisi_saldirir', 'savas', 'hasar'].includes(o?.tur)), y.kisiler.includes(rakip) ? { tur: 'kisi_saldirir', kisi: rakip.id } : { tur: 'savas' }];
    if (yz && yasarMi(k)) ol = satisDuzelt(this, ol, l.length ? l : [is], tutan?.oyuncu ?? is.oyuncu);
    this.alinan.clear();
    for (const o of ol.slice(-(10 + 5 * Math.max(0, l.length - 1)))) {   // sınır tur kalabalıklaştıkça büyür; sondan alınır, eklenen dövüş olayı düşmesin
      try { this.uygula(o, tutan?.oyuncu ?? is.oyuncu); } catch (e) { console.error('olay atlandı:', o, e.message); } }
    if (yz) soylentiYakala(this, is, c, soylenen);
    ustaAni(k, this.yer(), c.hatirla);
    k.oneriler = (Array.isArray(c.oneriler) ? c.oneriler : []).slice(0, 3).map((s) => temiz(s, 70)).filter((s) => s && !this.hayaletOneri(s));
    return { yz };
  }
  // "Köylüyle konuş": göz önünde o role ya da tarife uyan kimse yoksa öneri atılır
  hayaletOneri(s) {
    const tur = yasarMi(this.kayit) && /^(koylu|adam|kadin|yolcu)/.exec(katla(s))?.[1]; if (!tur) return false;
    const y = this.yer();
    return ![...y.kisiler, ...y.dusmanlar.map((n) => n.kisi ?? n)].some((q) => {
      if (katla(`${tarifTemel(q)} ${q.tarif ?? ''}`).includes(tur)) return true;
      return (tur === 'adam' || tur === 'kadin') && q.rol !== 'cocuk' && !!rolGorunus(q.rol ?? 'koylu', q.tohum).kadin === (tur === 'kadin');
    });
  }
  async yzCevap(u, is) {
    const istem = istemKur(this, is), y = this.yer(), diriler = [...y.kisiler, ...y.dusmanlar, ...this.kayit.oyuncular].map((q) => q.ad);
    const olu = is.dirilt ? [] : this.oluler(y).filter((o) => o.insan && !(is.yeniOlu ?? []).flat().includes(o.id)), eski = this.kayit.gunluk.filter((g) => g.tur === 'usta').slice(-3).map((g) => g.metin);
    const al = async (s) => { const c = jsonAyikla(await this.sor(u.id, u.model, s)); if (!c?.anlati) throw new Error('cevabı anlaşılmadı'); c.anlati = String(c.anlati); return c; };
    const kusur = (c) => { if (c.karar === 'sinir') return ''; const h = hortlayan(c.anlati, olu, diriler); return h.length ? `Ölmüş biri yaşıyormuş gibi davranıyor: ${h[0]}` : bozuklar(c.anlati).length ? `Türkçe olmayan ya da bozuk sözcük var: ${bozuklar(c.anlati)[0]}` : tekrarMi(c.anlati, eski) ? 'Önceki anlatının neredeyse aynısı, sahne ilerlemiyor.' : is.hamleler && c.karar === 'zar' ? 'Zarlar atıldı, yeniden zar isteme, sonucu anlat.' : is.hamleler?.length && !this.kayit.savas && c.karar !== 'saldiri' && askida(c.anlati) ? 'Eylem yarım kaldı. Sonucunu yaz.' : yasarMi(this.kayit) ? kacamak(c, is.hamleler ?? [], y.kisiler.length > 0) : ''; };
    let c = await al(istem); const n = kusur(c);
    if (n) { try { c = await al(`${istem}\n\nİLK CEVABIN GERİ ÇEVRİLDİ: ${n}\nBunu düzeltip JSON'u baştan yaz.`); } catch { /* ilk cevap elde */ } }
    const h = c.karar === 'sinir' ? [] : hortlayan(c.anlati, olu, diriler);
    if (h.length) { c.anlati = cumleAt(c.anlati, h); if (!c.anlati) throw new Error('ölüyü konuşturdu'); }
    const b = bozuklar(c.anlati); if (b.length) { c.anlati = cumleAt(c.anlati, b); if (!c.anlati) throw new Error('yabancı dilde yazdı'); }
    return c;
  }
  sinirCek(satirlar) { for (const g of this.kayit.gunluk) if (satirlar.includes(g.n)) g.disi = true; this.yaz('sistem', SINIR, null, { disi: true }); }
  hedefi(metin, secili) {
    const y = this.yer(); let tarifli = null;
    if (yasarMi(this.kayit)) { this.kisiKayitlari(); tarifli = tarifleBul(metin, [...y.dusmanlar.filter((n) => n.kisi).map((n) => ({ ...n, tarif: n.kisi.tarif })), ...y.kisiler]); tarifli &&= [...y.dusmanlar, ...y.kisiler].find((n) => n.id === tarifli.id); }
    const n = niyetOku(niyetMetni(this, metin)), r = hedefBul(n.t, { tarifli, dusmanlar: y.dusmanlar, kisiler: y.kisiler, oluler: this.oluler(y), rolAd: (x) => rol(x.rol)?.ad ?? '', secili, savas: !!this.kayit.savas });
    // "birine sor": adı, tarifi, tıklaması yoksa göz önündeki ilk uyanık kasabalı
    if (yasarMi(this.kayit) && !this.kayit.savas && !r.adiyla && !r.olu && !(secili && r.hedef?.id === secili) && !n.saldiri && BIRINE.test(katla(metin)) && !iskenceMi(metin)) {
      const x = y.kisiler.find((q) => !/uyu/.test(rutinde(q, this.kayit.saat).is));
      if (x) return { hedef: x, herhangi: true };
    }
    return r;
  }
  // Vuruşun zarı: hedef sayı atmadan önce bellidir
  vurusZar(p, x, eylem, { buyu = '', hazir = false, yer = '' } = {}) {
    const n = niyetOku(eylem), sn = sinif(p.sinif), kisi = this.yer().kisiler.includes(x), b = this.bilgi(kisi ? { azami: this.kisiGucu(x) } : x), can = kisi ? this.kisiGucu(x) : x.can, by = BUYULER[buyu], olum = !hazir && n.olum, buyulu = hazir ? !!by : n.buyu, acemi = !hazir && n.buyu && (!sn.buyu.length || p.mana < 1);
    const et = this.kayit.savas ? yerEtkisi(yer || (buyulu || uzakMi(p) ? this.bolge(p) : this.bolge(x)), this.bolge(x), buyulu || uzakMi(p)) : { ek: 0, zirh: 0 };
    const zorluk = buyu === 'avci' ? 2 : kis(et.zirh + (olum ? Math.min(22, b.zirh + 2 + Math.ceil(can / 8)) : b.zirh) + (acemi ? 3 : 0), 5, 25);
    return zarDokumu(p, { yuz: 20, is: buyulu ? 'buyu' : 'vurus', kim: p.id, beceri: sn.ana, zorluk, neden: `${x.ad}: ${olum ? 'tek darbede bitirmek' : by ? by.ad : buyulu ? 'büyüyü tutturmak' : 'vurmak'}`, eylem, vurus: { hedef: x.id, olum, buyu: buyulu, buyuId: buyu, hazir } }, et);
  }
  // Barış içindeki kişiye saldırı onu düşmana çevirir ve dövüşü başlatır. Düşmanı döner.
  saldiriBaslat(p, x, ek = {}, acik = true) {
    const k = this.kayit, y = this.yer();
    if (y.kisiler.includes(x)) {
      const tanik = y.kisiler.filter((q) => q !== x); x.hafiza.push(`${p.ad} bana saldırdı`);
      for (const t of tanik) { t.tavir = kis(t.tavir - 15, -100, 100); t.hafiza.push(`${p.ad} gözümün önünde ${ekle(x.ad, 'e')} saldırdı`); t.hafiza = t.hafiza.slice(-10); }
      if (tanik.length) this.haber(`${p.ad}, ${ekle(y.ad, 'de')} ${ekle(x.ad, 'e')} saldırdı.`, 2, -12);
      this.kisiDusman(x); x = y.dusmanlar.find((q) => q.id === x.id);
    }
    if (!k.savas) { this.savasBaslat(ek); if (acik) this.acik = true; }
    return x;
  }
  // İşkencenin bedeli zar tutsa da tutmasa da ödenir
  iskenceIsle(p, id) {
    const y = this.yer(), x = y.kisiler.find((q) => q.id === id); if (!x) return null;
    const isle = (q, n, s) => { q.tavir = kis(q.tavir + n, -100, 100); q.hafiza.push(s); q.hafiza = q.hafiza.slice(-10); }, tanik = y.kisiler.filter((q) => q !== x);
    isle(x, -80, `${p.ad} bana işkence etti`); for (const t of tanik) isle(t, -30, `${p.ad} gözümün önünde ${ekle(x.ad, 'e')} işkence etti`);
    if (tanik.length) this.haber(`${p.ad}, ${ekle(y.ad, 'de')} ${ekle(x.ad, 'e')} işkence etti.`, 3, -20);
    return x;
  }
  async vurusCoz(p, b) {
    const y = this.yer(), k = this.kayit, v = b.vurus, h = y.dusmanlar.find((q) => q.id === v.hedef), sn = sinif(p.sinif), by = BUYULER[v.buyuId], { basari } = b; if (!h) return { metin: 'SONUÇ KESİN: Hedef artık orada değil, eylem boşa gitti.' };
    if (by) p.mana = Math.max(0, p.mana - by.bedel); else if (v.buyu && p.mana > 0) p.mana--;
    this.olay({ tur: 'vurus', kimden: p.id, kime: h.id, tuttu: basari, ...((by || v.buyu) && { renk: by?.renk ?? '#b48cff' }) }); await this.sure(450);
    const temel = by?.zar ?? sn.silah[1], kritik = b.dogal === 20 || (basari && k.savas?.kritik), zar = `${temel}+${Math.max(0, mod(p.nitelik[sn.ana])) + (by ? 0 : Math.floor(p.seviye / 2))}`, a = zarAt(zar).toplam + (kritik ? zarAt(temel).toplam : 0), acik = b.zorluk - b.toplam, iri = this.bilgi(h).tehdit >= 5 && h.can > h.azami / 2;
    if (basari && k.savas) delete k.savas.kritik;
    let n = 0; if (basari) n = v.olum ? (iri ? a * 3 : h.can) : a; else if (v.olum && b.dogal !== 1 && acik <= 4) n = Math.max(1, Math.floor(a / 2));
    if (n) { this.yaz('sistem', `${h.ad} ${n} hasar aldı${kritik ? ', kritik' : ''}.`); this.nasil = b.eylem; this.yarala(h, n, p); this.nasil = ''; }
    let geri = 0; if (v.olum && !n && b.dogal !== 1) { geri = d(6); this.yarala(p, geri); }
    const oldu = n > 0 && h.can === 0;
    return { oldu, n, geri, ad: h.ad, yeniOlu: oldu ? h.id : null, metin: `SONUÇ KESİN, değiştirme: ${oldu ? `${h.ad} ÖLDÜ. Eylem tam oyuncunun yazdığı gibi oldu, o anı anlat.` : n ? `${h.ad} yaralandı ama ölmedi, ${h.can > h.azami / 2 ? 'hâlâ güçlü' : 'zor ayakta'}.${basari ? '' : ' Darbe hedefini tam bulmadı.'}` : `Vuruş ${ekle(h.ad, 'i')} bulmadı, ona hiçbir şey olmadı.`}${geri ? ` ${p.ad} bu yüzden kendisi yara aldı.${p.can <= 0 ? ' Yere yığıldı.' : ''}` : ''} Zar, hasar ve ölüm işlendi, bunlar için olay yazma; yalnız görenlerin tepkisini yaz.` };
  }
  // Ad yalnız başka bir yerin halkında mı? Tam ad ya da tek adaylı ilk ad; buradaki ilk ad ve "kisi_ekle" ile gelen geçer.
  baskaYerde(kim, olaylar) {
    const a = katla(kim), y = this.yer(), ilk = (q) => katla(q.ad).split(' ')[0];
    const orada = Object.values(this.kayit.yerler).filter((q) => q !== y).flatMap(halk);
    let q = orada.find((n) => n.id === kim || katla(n.ad) === a);
    if (!q) {
      const l = orada.filter((n) => ilk(n) === a);
      if (l.length !== 1 || [...y.kisiler, ...y.dusmanlar].some((n) => ilk(n) === a)) return false;
      q = l[0];
    }
    return !(Array.isArray(olaylar) ? olaylar : []).some((o) => o?.tur === 'kisi_ekle' && [katla(q.ad), ilk(q)].includes(katla(temiz(o.ad, 28))));
  }
  uygula(o, kendi) {
    const k = this.kayit, y = this.yer(), hedef = this.oyuncu(o.kim) ?? (o.kim ? null : kendi);
    // kişi id'siyle bulunuyorsa ya da değer oyuncununsa tarif dağıtmaya gerek yok
    if (yasarMi(k) && o.kisi && !k.oyuncular.some((p) => p.id === o.kisi) && !halk(y).some((x) => x.id === o.kisi)) this.kisiKayitlari();
    const kisi = y.kisiler.find((x) => x.id === o.kisi) ?? (yasarMi(k) ? this.kisiBul(o.kisi, y.kisiler) ?? undefined : undefined);
    switch (o.tur) {
      case 'tanis': { if (!yasarMi(k)) break; const q = kisi ?? this.kisiBul(o.kisi, halk(y)); if (q) q.tanindi = true; break; }
      case 'tavir': if (kisi) { kisi.tavir = kis(kisi.tavir + kis(o.miktar, -40, 40), -100, 100); const n = temiz(o.neden, 90); if (n) { kisi.hafiza.push(n); kisi.hafiza = kisi.hafiza.slice(-10); } } break;
      case 'kisi_ekle': {
        if (yasarMi(k)) this.kisiKayitlari();
        const uzak = yasarMi(k) ? uzaktaBul(y, temiz(o.ad, 28)) ?? tarifleBul(temiz(o.ad, 28), y.uzakta ?? []) : null;       // kasabadaki biri geliyorsa ikizi üretilmez
        if (yasarMi(k) && !uzak && tarifleBul(temiz(o.ad, 28), y.kisiler)) break;       // tarifiyle yazılan zaten burada
        if (yasarMi(k) && /^\p{Ll}/u.test(temiz(o.ad, 28))) o = { ...o, ad: '' };       // küçük harfle başlayan ad değil tariftir
        if (uzak) { y.uzakta = y.uzakta.filter((q) => q !== uzak); halkaKat(y, uzak); tut(k, uzak); }
        else if (rol(o.rol) && y.kisiler.length < 8 && !this.oluMu(temiz(o.ad, 28))) y.kisiler.push(((x) => (yasarMi(k) ? tamamla(x) : x))(kisiUret(kimlik(4), o.rol, { ...(temiz(o.ad, 28) && !bozukMu(o.ad) && { ad: temiz(o.ad, 28) }), tavir: kis(o.tavir, -60, 60) })));
        break;
      }
      case 'dirilt': { if (!this.diriltme) break; const l = this.oluler(y), q = l.find((x) => x.id === o.kisi && x.kisi); if (!q) break; y.oluler = l.filter((x) => x !== q); y.notlar = y.notlar.filter((n) => n !== `${q.ad} burada öldü.`); q.kisi.hafiza.push(`Öldüm, ${kendi?.ad ?? 'biri'} beni geri getirdi`); y.kisiler.push(q.kisi); this.yaz('sistem', `${q.ad} yeniden nefes alıyor.`); break; }
      case 'kisi_cikar': if (!kisi) break; if (yasarMi(k)) geriCek(y, kisi); else y.kisiler = y.kisiler.filter((x) => x !== kisi); break;
      case 'dusman_ekle': { const q = yaratik(o.yaratik); if (!q) break; const r = tohumlu(kimlik(4)); for (let i = kis(o.sayi ?? 1, 1, 4); i > 0 && y.dusmanlar.length < 5; i--) { const n = dusmanUret(r, q); y.dusmanlar.push(n); if (k.savas) k.savas.sira.push({ tip: 'd', id: n.id, ini: 0 }); } break; }
      case 'yuru': { const x = this.oyuncu(o.kim) ?? y.dusmanlar.find((q) => q.id === o.kim); if (x && k.savas && bolgeler(y).some((q) => q.id === o.bolge)) { this.bolge(x); k.savas.bolge[x.id] = o.bolge; } break; }
      case 'kisi_saldirir': if (kisi) { this.kisiDusman(kisi); this.savasBaslat(); } break;
      case 'savas': if (y.dusmanlar.length) this.savasBaslat(); break;
      case 'dusman_gider': if (yasarMi(k)) halkaDon(y, y.dusmanlar); y.dusmanlar = []; if (k.savas) this.savasBitir('Ortalık duruldu.'); break;
      case 'hasar': { const z = zarAt(o.zar); if (!z) break; const h = Math.min(z.toplam, 30), dn = y.dusmanlar.find((x) => x.id === o.kim); if (dn) this.yarala(dn, h, kendi); else if (hedef) this.yarala(hedef, h); break; }
      case 'iyiles': { const z = zarAt(o.zar); if (z && hedef) this.iyilestir(hedef, Math.min(z.toplam, 30)); break; }
      case 'esya': if (hedef) { const a = temiz(o.ad, 40); if (!a) break; if (+o.adet < 0) { const i = hedef.esya.findIndex((e) => e.toLocaleLowerCase('tr') === a.toLocaleLowerCase('tr')); if (i >= 0) { hedef.esya.splice(i, 1); this.yaz('sistem', `${hedef.ad} artık şunu taşımıyor: ${a}.`); } } else if (hedef.esya.length < 24) { const n = yasarMi(k) ? Math.max(1, Math.min(Math.round(+o.adet) || 1, 24 - hedef.esya.length)) : 1; hedef.esya.push(...Array(n).fill(a)); this.yaz('sistem', `${hedef.ad} aldı: ${n > 1 ? `${n} × ${a}` : a}.`); } } break;
      case 'altin': if (hedef) { const n = Math.max(-hedef.altin, kis(o.miktar, -200, 200)); hedef.altin += n; if (n) this.yaz('sistem', `${hedef.ad}: ${n > 0 ? '+' : ''}${n} altın.`); } break;
      case 'nesne_ekle': if (NESNELER.includes(o.model) && y.nesneler.length < 60) { const r = tohumlu(kimlik(4)); y.nesneler.push({ id: 'n' + kimlik(3), model: o.model, x: +(r.ara(3.6, 5) * (r.sans(.5) ? 1 : -1)).toFixed(2), z: +r.ara(-1.6, 1.4).toFixed(2), don: +r.ara(-.6, .6).toFixed(2), olcek: .85, tohum: r.tam(1, 1e6) }); } break;
      case 'haber': this.haber(o.metin, kis(o.siddet, 1, 3), kis(o.itibar, -30, 30)); break;
      case 'grup': { const g = k.gruplar.find((q) => q.id === o.grup); if (g) { g.tavir = kis(g.tavir + kis(o.tavir, -30, 30), -100, 100); const a = kis(o.adim, 0, 2); if (a) this.grupAdim(g, a); } break; }
      case 'not': y.notlar.push(temiz(o.metin, 160)); y.notlar = y.notlar.slice(-14); break;
      case 'sir': if (hedef && !(yasarMi(this.kayit) && hedef.hakkinda.includes(temiz(o.metin, 160)))) { hedef.hakkinda.push(temiz(o.metin, 160)); hedef.hakkinda = hedef.hakkinda.slice(-20); this.yaz('sistem', `${hedef.ad} yeni bir şey öğrendi, kartına yazıldı.`); } break;
      case 'tecrube': this.tecrube(kis(o.miktar, 1, 40)); break;
      case 'soylenti': case 'soylenti_bitti': case 'sir_acildi': case 'dert_bitti': case 'satin_al': yasayanOlay(this, o, kendi); break;
      case 'sure': this.zaman(kis(o.saat, 0, 12)); break;
    }
  }
  tecrube(n) { for (const p of this.kayit.oyuncular) { p.tp += n; if (seviyeKontrol(p)) { this.yaz('sistem', `${p.ad} seviye atladı: ${p.seviye}!`); this.olay({ tur: 'seviye', kim: p.id }); } } }

  // ---- tur ----
  // Herkes aynı turda yazar, zarını atar; hepsi hazır olunca sırayla işlenir ve usta tek kez anlatır.
  turKur(eski) {
    const l = this.kayit.oyuncular.map((p) => p.id), s = [...(eski?.sira ?? []).filter((id) => l.includes(id)), ...l.filter((id) => !eski?.sira?.includes(id))];
    if (eski && s.length > 1) s.push(s.shift());
    return { no: (eski?.no ?? 0) + 1, sira: s, hamle: {} };
  }
  beklenen() { const k = this.kayit; return k.oyuncular.filter((p) => { const h = k.tur.hamle[p.id]; return !k.onsuz[p.id] && (!h || h.durum === 'zar'); }).map((p) => p.id); }
  acikHamle() { return Object.values(this.kayit.tur.hamle).some((h) => h.durum !== 'pas'); }
  turGorunum() {
    const k = this.kayit, t = this.islenenTur ?? k.tur, y = this.yer(), bek = this.islenenTur ? [] : this.beklenen();
    const oyuncu = (id) => { const p = this.oyuncu(id), h = t.hamle[id]; return p && { id, tip: 'o', ad: p.ad, durum: h && !k.onsuz[id] ? h.durum : k.onsuz[id] ? 'onsuz' : p.can <= 0 ? 'yerde' : 'yaziyor' }; };
    const l = k.savas ? k.savas.sira.map((q) => (q.tip === 'o' ? oyuncu(q.id) : { id: q.id, tip: 'd', ad: y.dusmanlar.find((n) => n.id === q.id)?.ad ?? '', durum: 'dusman' })) : [...t.sira, ...k.oyuncular.map((p) => p.id).filter((id) => !t.sira.includes(id))].map(oyuncu);
    return { no: t.no, sira: l.filter((q) => q?.ad), hamle: t.hamle, beklenen: bek, islenen: this.islenen, isleniyor: !!this.islenenTur };
  }
  // Son kişi de hazırsa turu işler
  turBak(ms = 0) {
    const k = this.kayit, l = Object.values(k.tur.hamle); if (this.mesgul || this.kapali || !l.length || this.beklenen().length) return {};
    if (!k.savas && l.every((h) => h.durum === 'pas')) { k.tur = this.turKur(k.tur); this.yaz('sistem', 'Kimse bir şey yapmadı, zaman akıyor.'); this.zaman(.25); this.duyur(); return {}; }
    return this.turuIsle(ms);
  }
  pas(pid) {
    const k = this.kayit, h = k.tur.hamle[pid]; if (!this.oyuncu(pid)) return { hata: 'Öyle biri yok.' };
    if (this.mesgul) return { hata: 'Usta hâlâ konuşuyor, az bekle.' };
    if (h?.durum === 'hazir') return { hata: 'Bu tur hamleni yazdın, ötekileri bekle.' };
    k.tur.hamle[pid] = { soz: '', eylem: '', once: 'soz', hedef: '', zar: null, durum: 'pas' }; delete k.onsuz[pid]; this.duyur(); return this.turBak();
  }
  vazgec(pid) {
    const k = this.kayit, h = k.tur.hamle[pid]; if (this.mesgul || !h) return { hata: 'Geri alınacak bir şey yok.' };
    if (h.zar?.dogal) return { hata: 'Zar atıldı, dönüş yok.' };
    delete k.tur.hamle[pid]; this.duyur(); return {};
  }
  onsuz(pid, kim, bagli = true) {
    const k = this.kayit, p = this.oyuncu(kim); if (!p || pid === kim || !this.beklenen().includes(kim)) return { hata: 'Beklenen biri değil.' };
    if (this.mesgul) return { hata: 'Usta hâlâ konuşuyor, az bekle.' };
    if (p.can > 0 && bagli) return { hata: `${p.ad} masada, onu bekleyin.` };
    k.onsuz[kim] = p.can <= 0 ? 'yerde' : 'yok'; delete k.tur.hamle[kim];
    this.yaz('sistem', `${p.ad} beklenmeden devam ediliyor.`); this.duyur(); return this.turBak();
  }
  dondu(pid) { if (this.kayit.onsuz[pid] === 'yok') delete this.kayit.onsuz[pid]; }
  isaretle(pid, id, ham) {
    const k = this.kayit, metin = temiz(ham, 40); if (!Object.hasOwn(k.bilinen, id)) return { hata: 'Orayı henüz bilmiyorsunuz.' };
    if (metin) k.isaretler[id] = metin; else delete k.isaretler[id];
    this.duyur(); return {};
  }

  // ---- dövüş bölgeleri ----
  bolge(x) { const s = this.kayit.savas; if (!s) return null; s.bolge ??= {}; return (s.bolge[x.id] ??= ilkBolge(x)); }
  yuru(pid, id, soz = '') {
    const k = this.kayit, s = k.savas, p = this.oyuncu(pid), b = bolgeler(this.yer()).find((q) => q.id === id), h = k.tur.hamle[pid];
    if (!s || !p || !b) return { hata: 'Oraya geçilmez.' };
    if (this.mesgul) return { hata: 'Usta hâlâ konuşuyor, az bekle.' };
    if (h && h.durum !== 'pas') return { hata: 'Hamleni yazdın, artık yer değiştiremezsin.' };
    if (p.can <= 0) return { hata: `${p.ad} yerde, kıpırdayamıyor.` };
    const u = this.gecilir(p, b); if (u) return { hata: u };
    s.bolge[pid] = id; s.yurudu[pid] = true; if (soz) this.yaz('oyuncu', soz, p.ad, { bicim: 'eylem' });
    this.yaz('sistem', `${p.ad} yer değiştirdi: ${b.ad}.`); this.duyur(); return {};
  }
  gecilir(p, b) {
    if (this.bolge(p) === b.id) return 'Zaten oradasın.';
    if (this.kayit.savas.yurudu[p.id]) return 'Bu tur zaten yer değiştirdin.';
    return komsuMu(this.bolge(p), b.id) ? '' : `${b.ad} buradan uzak, önce ortaya ya da yükseğe geç.`;
  }
  // Yakın dövüşçü hedefin yanına koşar; yetişemiyorsa sebebini döner
  yetisir(p, h, uzak, yer = '') {
    const a = yer || this.bolge(p), b = this.bolge(h); if (uzak || uzakMi(p) || a === b) return '';
    if (yer || this.kayit.savas.yurudu[p.id]) return `${h.ad} uzakta, ${p.ad} bu tur zaten yer değiştirdi. Uzaktan bir şey dene ya da savun.`;
    return komsuMu(a, b) ? '' : `${ekle(h.ad, 'e')} buradan yetişilmiyor, önce yaklaş.`;
  }

  // ---- hamle yazma ----
  eylem(pid, metin, secili = '') { return this.turaYaz(pid, { eylem: metin, hedef: secili }); }
  hamle(pid, h) { return this.turaYaz(pid, h); }
  turaYaz(pid, { soz = '', eylem = '', once = 'soz', hedef = '', tip = '', buyu = '' } = {}) {
    const k = this.kayit, p = this.oyuncu(pid), eski = k.tur.hamle[pid];
    soz = temiz(soz, 300).replace(/["“”]/g, '').trim(); eylem = temiz(eylem, 400);
    if (!p || (!soz && !eylem && !tip)) return { hata: 'Önce ne yaptığını yaz.' };
    if (this.mesgul) return { hata: 'Usta hâlâ konuşuyor, az bekle.' };
    if (eski && eski.durum !== 'pas') return { hata: eski.durum === 'zar' ? 'Önce bekleyen zar atılsın.' : 'Bu tur hamleni yazdın, ötekileri bekle.' };
    if (p.can <= 0) return { hata: `${p.ad} yerde, kıpırdayamıyor.` };
    const h = { soz, eylem, once: once === 'eylem' ? 'eylem' : 'soz', hedef, zar: null, durum: 'hazir' };
    if (sinirAsar(`${eylem} ${soz}`)) { this.sinirCek(this.sozYaz(p, h)); this.duyur(); return {}; }
    if (eylem && !tip && yasarMi(k)) { const g = this.yaziylaYol(p, h); if (g) return g; }
    if (!tip && !k.savas && yasarMi(k)) { const gelen = this.cagir(h); if (gelen.length) h.gelen = gelen; }
    const r = tip ? this.hazirHamle(p, h, tip, buyu) : eylem ? this.serbestHamle(p, h) : this.isZari(p, h, {}); if (r) return r.hata ? { ...r, hata: this.gizle(r.hata) } : r;
    if (h.zar) h.durum = 'zar';
    k.tur.hamle[pid] = h; delete k.onsuz[pid]; this.duyur(); return this.turBak();
  }
  // Düğmeyle seçilen dövüş hamlesi
  hazirHamle(p, h, tip, buyu) {
    const k = this.kayit, y = this.yer(), sn = sinif(p.sinif), b = BUYULER[buyu]; if (!k.savas) return { hata: 'Dövüş yok.' };
    const x = y.dusmanlar.find((n) => n.id === h.hedef) ?? y.dusmanlar[0], dost = this.oyuncu(h.hedef) ?? p;
    if (!['saldir', 'buyu', 'iksir', 'savun', 'kac'].includes(tip)) return { hata: 'Böyle bir hamle yok.' };
    if (tip === 'buyu') { if (!b || !sn.buyu.includes(buyu)) return { hata: 'Bu büyüyü bilmiyorsun.' }; if (p.mana < b.bedel) return { hata: 'Büyü gücün bitti, dinlenmen lazım.' }; h.buyu = buyu; }
    if (tip === 'iksir' && !p.esya.includes('Şifa iksiri')) return { hata: 'İksirin kalmadı.' };
    h.tip = tip; const kendi = dost === p ? 'kendine' : ekle(dost.ad, 'e');
    if (tip === 'saldir' || (tip === 'buyu' && b.tur === 'hasar')) {
      if (tip === 'saldir') { const u = this.yetisir(p, x, false); if (u) return { hata: u }; }
      h.hedef = x.id; h.eylem ||= tip === 'saldir' ? `${ekle(x.ad, 'e')} saldırıyor: ${sn.silah[0]}` : `${ekle(x.ad, 'e')} büyü yolluyor: ${b.ad}`;
      h.zar = this.vurusZar(p, x, h.eylem, { buyu: tip === 'buyu' ? buyu : '', hazir: true });
    } else if (tip === 'buyu') { h.hedef = b.tur === 'sifa' ? dost.id : x.id; h.eylem ||= b.tur === 'sifa' ? `${kendi} büyü yapıyor: ${b.ad}` : `${ekle(x.ad, 'in')} olduğu yere büyü yolluyor: ${b.ad}`; }
    else if (tip === 'iksir') { h.hedef = dost.id; h.eylem ||= dost === p ? 'şifa iksirini dikiyor' : `${kendi} şifa iksiri içiriyor`; }
    else if (tip === 'savun') h.eylem ||= 'savunmaya geçiyor';
    else { h.eylem ||= 'kaçacak yol arıyor'; h.zar = zarDokumu(p, { yuz: 20, is: 'kac', kim: p.id, beceri: 'cev', zorluk: 9 + Math.max(...y.dusmanlar.map((n) => this.bilgi(n).tehdit)), neden: 'Kaçış', eylem: h.eylem, bedelsiz: true }); }
    return null;
  }
  // Yazıyla yolculuk haritadan gidişle aynı kapıdan geçer (git). null: yolculuk değil, hamle olarak sürer.
  yaziylaYol(p, h) {
    const k = this.kayit, y = this.yer(), yol = yolOku(this, h.eylem);
    if (!yol || (k.savas && (yol.belirsiz || bolgeOku(h.eylem, y)))) return null;
    if (yol.belirsiz) {
      const l = this.komsular().filter((q) => k.bilinen[q.id]).sort((a, b) => (a.tur === 'yaban') - (b.tur === 'yaban') || k.bilinen[b.id] - k.bilinen[a.id]).slice(0, 3);   // önce yerleşimler
      this.sozYaz(p, h);
      this.yaz('usta', `Yol burada ayrılıyor. ${buyukHarf(l.map((q) => `${q.yon}da ${q.ad}`).join(', '))}. Hangisine?`);
      k.oneriler = l.map(gitOnerisi); delete k.onsuz[p.id]; this.duyur(); return {};
    }
    const yeni = !k.bilinen[yol.id] && this.komsular().some((q) => q.id === yol.id);
    if (yeni) k.bilinen[yol.id] = 1;
    const r = this.git(p.id, yol.id, () => { this.sozYaz(p, h); delete k.onsuz[p.id]; });
    if (!r.hata) return r;
    if (yeni) delete k.bilinen[yol.id];
    return { ...r, metin: h.eylem };
  }
  // Serbest yazılan eylem
  serbestHamle(p, h) {
    const k = this.kayit, y = this.yer(), savasta = !!k.savas, n = niyetOku(niyetMetni(this, h.eylem)), hb = this.hedefi(h.eylem, h.hedef), isk = !savasta && !hb.olu && iskenceMi(h.eylem);
    if ((n.saldiri || isk) && !hb.hedef && !hb.olu && y.kisiler.length > 1) return { hata: 'Kime? Adını yaz ya da önce figürüne tıkla.', metin: h.eylem };
    const yol = savasta && !hb.olu ? bolgeOku(h.eylem, y) : null;
    if (yol && yol.bolge.id !== this.bolge(p) && !k.savas.yurudu[p.id]) {
      if (yol.yalniz && !n.saldiri && !h.soz) return this.yuru(p.id, yol.bolge.id, h.eylem);
      const u = this.gecilir(p, yol.bolge); if (u) return { hata: u, metin: h.eylem }; h.yer = yol.bolge.id;
    }
    h.olu = hb.olu?.ad; if (hb.herhangi) h.herhangi = hb.hedef.id;
    if (isk && y.kisiler.includes(hb.hedef)) { h.hedef = hb.hedef.id; h.zar = zarDokumu(p, { yuz: 20, is: 'iskence', kim: p.id, ...riskOku(h.eylem), zorluk: hb.hedef.huy === 'korkak' ? 10 : 14, neden: `${hb.hedef.ad}: çözülüp konuşacak mı`, eylem: h.eylem, iskence: hb.hedef.id }); return null; }
    if (hb.hedef && (n.saldiri || (n.zayif && (hb.adiyla || savasta)))) {
      const u = savasta && this.yetisir(p, hb.hedef, n.buyu, h.yer); if (u) return { hata: u, metin: h.eylem };
      h.hedef = hb.hedef.id; h.zar = this.vurusZar(p, hb.hedef, h.eylem, { yer: h.yer }); return null;
    }
    return this.isZari(p, h, hb);
  }
  // Zar kararı: parasıyla mal almak beceri işi değildir, parasız almak hırsızlıktır (yalnız yaşayan dünya).
  isNe(h, muhatap) {
    if (!yasarMi(this.kayit)) return isBelirle(h, muhatap);
    if (h.eylem && PARASIZ.test(katla(h.eylem)) && !riskOku(h.eylem)) return { yuz: 20, is: 'gizli', beceri: 'cev', zorluk: 14, neden: 'Eli yakalanmadan iş görecek mi', kaynak: 'eylem' };
    const eylem = niyetMetni(this, h.eylem), soz = niyetMetni(this, h.soz), i = isBelirle({ eylem, soz }, muhatap);
    if (!(h.eylem && alisveris(this, h.eylem)) && !(h.soz && alisveris(this, h.soz))) return i;
    return i.is === 'genel' ? isBelirle({ soz }, muhatap) : i;       // "kaça, bir tane ver" gibi laflar beceri istemez
  }
  isZari(p, h, hb) {
    const y = this.yer(), i = this.isNe(h, y.kisiler.length + y.dusmanlar.length > 0), metin = i.kaynak === 'soz' ? h.soz : h.eylem, x = hb.hedef ?? this.hedefi(h.soz, h.hedef).hedef;
    if (i.yuz === 10) { if (h.eylem) h.zar = { ...i, kim: p.id, eylem: h.eylem, ekler: [], ek: 0 }; return null; }
    if (i.is === 'pusu' || /^(gizl|saklan|sessiz|siz)/.test(sozcukler(h.eylem).find((w) => /^(gizl|saklan|sessiz|siz)/.test(w)) ?? '')) Object.assign(i, gizliZorluk(this, p));
    if (i.is === 'soz' && x?.huy) { const t = this.tavirOf(x), kork = /korkut/.test(i.neden) && x.huy === 'korkak'; i.zorluk += (t < -10 && !/korkut/.test(i.neden) ? 4 : t > 25 ? -2 : 0) - (kork ? 4 : 0); }
    if (i.is === 'gizli' && x?.huy === 'şüpheci' && !i.sebep) i.zorluk += 2;
    if (i.is === 'pusu' && !hb.adiyla && !(h.hedef && x?.id === h.hedef)) h.hedef = '';
    else if (x && i.is === 'pusu') h.hedef = x.id;
    h.zar = zarDokumu(p, { ...i, kim: p.id, eylem: metin, ...(x && { hedef: x.id }) }); return null;
  }
  zar(pid) {
    const k = this.kayit, h = k.tur.hamle[pid], p = this.oyuncu(pid), b = h?.zar;
    if (!p || this.mesgul || h?.durum !== 'zar') return { hata: 'Bekleyen zar yok.' };
    const dogal = d(b.yuz), toplam = dogal + b.ek;
    b.sonuc = b.yuz === 10 ? (dogal === 1 ? 'felaket' : dogal === 10 ? 'kusursuz' : 'basari') : sonucOku(dogal, toplam, b.zorluk, !b.vurus && !b.bedelsiz);
    Object.assign(b, { dogal, toplam, basari: b.yuz === 10 || tuttuMu(b.sonuc) }); h.durum = 'hazir'; p.durum = p.durum.filter((q) => !q.tek);
    this.olay({ tur: 'zar', kim: p.id, yuz: b.yuz, zarlar: [dogal], ek: b.ek, ekler: b.ekler, toplam, hedef: b.zorluk, basari: b.basari, sonuc: b.sonuc, etiket: b.neden });
    this.duyur(); return this.turBak(2600);
  }

  // ---- turu işleme ----
  sozYaz(p, h) {
    const l = [h.soz && ['soz', h.soz], h.eylem && ['eylem', h.eylem]].filter(Boolean); if (h.once === 'eylem') l.reverse();
    return l.map(([bicim, m]) => { this.yaz('oyuncu', m, p.ad, { bicim }); return this.kayit.sayac; });
  }
  turuIsle(ms) {
    return this.kilitle(async () => {
      const k = this.kayit, t = k.tur, savasta = !!k.savas, hamleler = [], satir = []; let kacti = false, dusmanOynadi = false;
      k.tur = this.turKur(t); this.islenenTur = t; this.acik = false;      // yarıda kapanırsa masa eski turda takılı kalmasın
      const oynat = async (id) => { const n = this.yer().dusmanlar.find((q) => q.id === id); if (!n) return; this.islenen = id; dusmanOynadi = true; const s = await this.dusmanOyna(n); if (s) satir.push(s); };
      const ayakta = () => k.oyuncular.some((p) => p.can > 0);
      // bu turda hedef alınanlar bir oyun saati yanınızda kalır
      if (yasarMi(k)) for (const h of Object.values(t.hamle)) for (const q of this.yer().kisiler) if (h.durum !== 'pas' && (q.id === h.hedef || q.id === h.zar?.vurus?.hedef)) tut(k, q);
      try {
        this.duyur(); if (ms) await this.sure(ms);
        for (const [id, h] of Object.entries(t.hamle)) if (h.tip === 'savun' && this.oyuncu(id)) this.oyuncu(id).durum.push({ ad: 'savunma' });
        const sira = savasta ? [...k.savas.sira] : t.sira.map((id) => ({ tip: 'o', id }));
        for (const id of Object.keys(t.hamle)) if (!sira.some((q) => q.id === id)) sira.push({ tip: 'o', id });   // sırada olmayan hamle de yutulmaz (eski/bozuk kayıt)
        for (const q of sira) {
          if (this.kapali) return;
          if (savasta && k.savas) k.savas.i = k.savas.sira.findIndex((s) => s.id === q.id);
          if (q.tip === 'd') { if (k.savas && ayakta()) await oynat(q.id); continue; }
          const p = this.oyuncu(q.id), h = t.hamle[q.id]; if (!p || !h || h.durum !== 'hazir') continue;
          this.islenen = p.id; const s = await this.hamleIsle(p, h, kacti); hamleler.push(s); satir.push(this.hamleMetni(s)); kacti ||= !!s.kacti; this.duyur();
        }
        // Açık saldırıyla ya da rezil olmuş pusuyla çıkan dövüşte karşı taraf aynı turda karşılık verir
        if (!savasta && this.acik && k.savas) for (const q of [...k.savas.sira]) if (q.tip === 'd' && ayakta()) await oynat(q.id);
        if (dusmanOynadi && k.savas) delete k.savas.baskin;
        this.islenen = null; this.duyur();
        if (satir.length) await this.ustayaSor({ oyuncu: hamleler[0]?.oyuncu, eylem: hamleler.map((s) => s.eylem || s.soz).join(' '), hamleler, satir, dirilt: hamleler.some((s) => s.dirilt), yeniOlu: hamleler.map((s) => s.kesin?.yeniOlu).filter(Boolean), metin: `BU TURDA SIRAYLA OLANLAR, hepsini tek anlatıda birleştir:\n${satir.map((s, i) => `${i + 1}. ${s}`).join('\n')}${k.savas ? '\nDövüş sürüyor.' : ''}` });
        this.diriltme = false;
        if (k.savas && !this.bittiMi() && savasta) { k.savas.tur++; k.savas.yurudu = {}; this.turBasi(); }
        if (!k.savas) { for (const p of k.oyuncular) if (p.can <= 0) p.can = 1; this.zaman(.25); }
      } finally {
        this.islenenTur = null; this.islenen = null; this.diriltme = false; if (k.savas) k.savas.i = -1;
        halkiEsitle(this);
        for (const p of k.oyuncular) { p.durum = p.durum.filter((q) => q.ad !== 'savunma'); if (p.can > 0 && k.onsuz[p.id] === 'yerde') delete k.onsuz[p.id]; }
      }
    });
  }
  hamleMetni(s) {
    const p = s.oyuncu, z = s.zar, l = [s.soz && `dedi: “${s.soz}”`, s.eylem && `yaptı: <<<${s.eylem}>>>`].filter(Boolean); if (s.once === 'eylem') l.reverse();
    const sonuc = s.kesin ? s.kesin.metin : z?.yuz === 20 ? `ZAR SONUCU (${z.neden}): ${{ kusursuz: 'KUSURSUZ BAŞARI', felaket: 'FELAKET', bedelli: 'BAŞARDI AMA BEDELİ VAR: istediği oldu, karşılığında hemen somut bir bedel ödedi', basari: 'BAŞARI', basarisiz: 'BAŞARISIZLIK: istediği OLMADI, engel yerinde duruyor. Yerine geçit, yarık, eşya ya da ipucu verme' }[s.sonuc]}. SONUÇ SINIFI: ${s.sonuc}` : s.eylem ? 'Küçük iş, oldu.' : 'Yalnız konuştu, karşılık bekliyor.';
    const kurban = s.kurban ? ` İşkence gören ${s.kurban.ad}. ${s.zar.basari ? 'Çözüldü ve konuştu; ne bildiyse "sir" olarak yaz. Bedelli başarıda söylediğinin bir kısmı yalan olabilir.' : 'Konuşmadı; kurtulup saldırabilir ("kisi_saldirir"), bayılabilir ya da yanlış bilgi verebilir.'} Kurbanın ve görenlerin tavrı ile haber işlendi, onları yeniden yazma.` : '';
    const geldi = (s.gelen ?? []).map((id) => this.yer().kisiler.find((q) => q.id === id)?.ad).filter(Boolean).map((ad) => ` ${ad} artık burada, oyuncu onunla konuşuyor; cevabı kendi ağzından ver.`).join('');
    let ek = '';
    if (yasarMi(this.kayit)) {
      const y = this.yer(), q = y.kisiler.find((n) => n.id === s.herhangi), gorunen = () => { this.kisiKayitlari(); return [...y.kisiler, ...y.dusmanlar.map((n) => n.kisi ?? n)].map((n) => (n.tanindi ? n.ad : n.tarif || n.ad)); };
      if (q) ek += ` Sözün muhatabı ${q.ad}; cevabı o verir, kendi ağzından replik yaz.`;
      if (ETRAF.test(katla(`${s.eylem ?? ''} ${s.soz ?? ''}`))) ek += ` Göz önünde yalnız şunlar var: ${gorunen().join(', ') || 'kimse'}. Yalnız bunları say, başka kişi anlatma.`;
      if (bilgiIster(s)) ek += ' CEVAP BU TURDA VERİLİR: sayı, ad, yer ya da sebep açıkça yazılır; okunmuyor, karalanmış, silinmiş, yırtık deme; bilmiyorsa kimin bildiğini adıyla söyler. GİZLİ BİLGİ\'deki büyük sır hemen açılmaz, yerine somut ipucu ver.';
    }
    return `${p.ad} (${p.id}) ${l.join(' ve ')}. ${sonuc}${geldi}${ek}${s.olu ? ` ${s.olu} ÖLÜ, ceset kıpırdamaz ve cevap vermez.` : ''}${s.dirilt ? ' Diriltme tuttu, "dirilt" olayını yaz.' : ''}${kurban}${s.etki ? ` BUNU OYUN İŞLEDİ, anlat ama olay yazma: ${s.etki}` : ''}`;
  }
  zarYaz(p, b) {
    // Sorunsuz geçen küçük iş günlüğü doldurmaz; yalnız 1 ve 10 yazılır
    if (b.yuz === 10) { const not = { felaket: 'Ufak bir aksilik.', kusursuz: 'Hoş bir tesadüf.' }[b.sonuc]; if (not) this.yaz('zar', `Şans zarı: ${b.dogal}. ${not}`, p.ad); return; }
    this.yaz('zar', `${NITELIKLER.find((n) => n[0] === b.beceri)[1]}: ${b.dogal} ${b.ek < 0 ? '-' : '+'} ${Math.abs(b.ek)} = ${b.toplam}, gereken ${b.zorluk}. ${{ kusursuz: 'Kusursuz!', felaket: 'Felaket.', basari: 'Oldu.', bedelli: 'Oldu ama bedeli var.', basarisiz: 'Olmadı.' }[b.sonuc]}`, p.ad);
  }
  async hamleIsle(p, h, kacildi) {
    const k = this.kayit, b = h.zar, s = { oyuncu: p, soz: h.soz, eylem: h.eylem, once: h.once, olu: h.olu, hedef: h.hedef, herhangi: h.herhangi, gelen: h.gelen, zar: b, sonuc: b?.sonuc ?? null, satirlar: this.sozYaz(p, h) }; this.duyur();
    const bos = (metin) => { this.yaz('sistem', metin); s.kesin = { metin: `SONUÇ KESİN: ${metin}`, soz: metin }; return s; };
    if (kacildi) return bos(`${p.ad} da kaçanlara karıştı.`);
    if (p.can <= 0) return bos(`${p.ad} yere yığıldığı için bunu yapamadı.`);
    if (h.yer && k.savas && !k.savas.yurudu[p.id]) { k.savas.bolge[p.id] = h.yer; k.savas.yurudu[p.id] = true; }
    if (h.tip === 'savun') return bos(`${p.ad} savunmaya geçti.`);
    if (h.tip === 'iksir') return this.iksirIc(p, h, bos);
    if (h.tip === 'buyu' && !b) return this.buyuYap(p, h, bos);
    if (b?.vurus) { await this.vurusIsle(p, h, s); }
    else {
      if (b) this.zarYaz(p, b);
      if (b?.is === 'kac') { if (b.basari) return this.kacis(p, s); s.kesin = { metin: 'SONUÇ KESİN: Kaçamadı, düşman yolu kesti.', soz: `${p.ad} kaçacak yol bulamıyor.` }; }
      else if (b?.is === 'pusu') { this.pusuIsle(p, h, s); return s; }
      else if (b?.is === 'dirilt') { s.dirilt = b.basari; this.diriltme ||= b.basari; }
      else if (b?.iskence) s.kurban = this.iskenceIsle(p, b.iskence);
    }
    if (b && (b.dogal === 1 || b.dogal === b.yuz)) s.etki = etki(this, p, h, b.dogal !== 1);
    return s;
  }
  async vurusIsle(p, h, s) {
    const k = this.kayit; let b = h.zar, x = this.yer().dusmanlar.find((q) => q.id === b.vurus.hedef) ?? this.yer().kisiler.find((q) => q.id === b.vurus.hedef), don = '';
    const uzak = b.vurus.buyu || uzakMi(p), ulas = (q) => !k.savas || !this.yetisir(p, q, uzak);
    if (!x || (k.savas && this.yer().dusmanlar.includes(x) && !ulas(x))) {          // hedef düştüyse ya da uzaklaştıysa aynı zar en yakın düşmana döner
      const yeni = this.yer().dusmanlar.find((q) => q !== x && ulas(q));
      if (!yeni) { this.zarYaz(p, b); const m = x ? `${x.ad} uzaklaştı, ${p.ad} yetişemedi.` : `Hedef çoktan düşmüştü, ${ekle(p.ad, 'in')} hamlesi boşa gitti.`; this.yaz('sistem', m); s.kesin = { metin: `SONUÇ KESİN: ${m}`, soz: m }; return; }
      const { dogal } = b; x = yeni; b = this.vurusZar(p, x, h.eylem, b.vurus.hazir ? { buyu: b.vurus.buyuId, hazir: true } : {}); const toplam = dogal + b.ek, sonuc = sonucOku(dogal, toplam, b.zorluk, false);
      Object.assign(b, { dogal, toplam, sonuc, basari: tuttuMu(sonuc) }); h.zar = s.zar = b; s.sonuc = sonuc; don = ` Asıl hedef ortada kalmayınca hamle ${ekle(x.ad, 'e')} döndü.`; this.yaz('sistem', `Asıl hedef ortada yok, ${p.ad} ${ekle(x.ad, 'e')} döndü.`);
    }
    this.zarYaz(p, b);
    x = this.saldiriBaslat(p, x);
    if (!uzak && this.bolge(p) !== this.bolge(x)) { k.savas.bolge[p.id] = this.bolge(x); k.savas.yurudu[p.id] = true; }
    this.duyur(); s.kesin = await this.vurusCoz(p, b); s.kesin.metin += don;
  }
  iksirIc(p, h, bos) {
    const dost = this.oyuncu(h.hedef) ?? p, i = p.esya.indexOf('Şifa iksiri'); if (i < 0) return bos(`${ekle(p.ad, 'in')} iksiri kalmamış.`);
    p.esya.splice(i, 1); const s = bos(`${p.ad} iksiri ${dost === p ? 'dikti' : ekle(dost.ad, 'e') + ' içirdi'}.`); this.iyilestir(dost, zarAt('2d6+2').toplam); return s;
  }
  async buyuYap(p, h, bos) {
    const b = BUYULER[h.buyu], y = this.yer(), am = Math.max(0, mod(p.nitelik[sinif(p.sinif).ana])); if (p.mana < b.bedel) return bos(`${ekle(p.ad, 'in')} büyü gücü yetmedi.`);
    if (b.tur === 'sifa') { const dost = this.oyuncu(h.hedef) ?? p; p.mana -= b.bedel; this.olay({ tur: 'buyu', kim: p.id, kime: [dost.id], renk: b.renk, ad: b.ad }); await this.sure(900); const s = bos(`${ekle(p.ad, 'in')} büyüsü ${ekle(dost.ad, 'e')} iyi geldi: ${b.ad}.`); this.iyilestir(dost, zarAt(b.zar).toplam + am); return s; }
    const x = y.dusmanlar.find((n) => n.id === h.hedef) ?? y.dusmanlar[0]; if (!x) return bos(`Ortada düşman kalmadı, ${p.ad} büyüyü bıraktı.`);
    p.mana -= b.bedel; const yakin = y.dusmanlar.filter((n) => this.bolge(n) === this.bolge(x)), n = zarAt(`${2 + Math.floor(p.seviye / 3)}d6`).toplam;
    this.olay({ tur: 'buyu', kim: p.id, kime: yakin.map((q) => q.id), renk: b.renk, ad: b.ad }); await this.sure(1000);
    const s = bos(`${p.ad}: ${b.ad}, oradaki herkese ${n} hasar.`), olen = []; for (const q of yakin) { this.yarala(q, n, p); if (!q.can) olen.push(q); }
    s.kesin.metin += ` ${yakin.map((q) => `${q.ad} ${q.can ? 'yaralandı' : 'ÖLDÜ'}`).join(', ')}.`; s.kesin.yeniOlu = olen.map((q) => q.id); return s;
  }
  kacis(p, s) {
    const k = this.kayit; this.savasBitir('Hepiniz tabanları yağladınız.'); const e = this.ozet(k.konum), n = tohumlu(kimlik(3)).sec(komsuKareler(e.x, e.y)); k.konum = yerId(n.x, n.y); this.kesfet(k.konum);
    const y = this.yer(); if (yasarMi(k)) halkaDon(y, y.dusmanlar); y.dusmanlar = []; y.gorulduGun ??= k.gun; this.zaman(2); s.kacti = true;
    s.kesin = { metin: `SONUÇ KESİN: Kaçış tuttu. Bütün grup soluk soluğa ${ekle(y.ad, 'e')} vardı, arkalarından gelen yok.`, soz: `Soluk soluğa durduğunuz yer: ${y.ad}. Arkanızdan gelen yok, şimdilik.` }; return s;
  }
  pusuIsle(p, h, s) {
    const k = this.kayit, y = this.yer(), b = h.zar, yirmi = b.dogal === 20, bitir = (m) => { this.yaz('sistem', m); s.kesin = { metin: `SONUÇ KESİN: ${m}`, soz: m }; };
    if (k.savas) { if (b.basari) p.durum = [...p.durum.filter((q) => q.ad !== 'gölgede'), { ad: 'gölgede', ek: 4, tek: true }]; return bitir(b.basari ? `${p.ad} kargaşada gözden kayboldu, sıradaki zarı daha iyi olacak.` : `${p.ad} gizlenemedi, gözler üstünde.`); }
    const x = y.kisiler.find((q) => q.id === h.hedef);
    if (b.basari) {
      if (x) this.saldiriBaslat(p, x, { baskin: true, kritik: yirmi }, false); else if (y.dusmanlar.length) this.savasBaslat({ baskin: true, kritik: yirmi });
      else { y.pusu = { kritik: yirmi }; return bitir(`Pusu kuruldu, ${p.ad} gelecek olanı bekliyor.`); }
      return bitir(`Pusu tuttu, karşı taraf hazırlıksız yakalandı ve ilk turunu kaybetti.${yirmi ? ' İlk darbe can alıcı olacak.' : ''}`);
    }
    y.tetikte = Math.min(3, (y.tetikte ?? 0) + 1); delete y.pusu;
    if (b.dogal === 1 && (x || y.dusmanlar.length)) { if (x) this.saldiriBaslat(p, x, {}, false); else this.savasBaslat(); this.acik = true; return bitir('Pusu ters tepti, ilk hamle karşı tarafın.'); }
    bitir(`Pusu tutmadı, ${ekle(p.ad, 'in')} çıkardığı ses duyuldu. Buradakiler artık tetikte.`);
  }

  // ---- yolculuk ----
  git(pid, hedefId, cikarken) {
    const k = this.kayit;
    if (k.savas) return { hata: 'Dövüşün ortasında yola çıkılmaz.' };
    if (this.acikHamle()) return { hata: 'Önce bu tur bitsin.' };
    if (!/^-?\d{1,4},-?\d{1,4}$/.test(hedefId) || !k.bilinen[hedefId] || hedefId === k.konum) return { hata: 'Oraya giden bir yol bilmiyorsunuz.' };
    return this.kilitle(async () => {
      const h = this.ozet(hedefId); delete this.yer().pusu; k.tur = this.turKur(k.tur); cikarken?.(); this.yaz('sistem', `Yola çıktınız: ${h.ad}.`); this.olay({ tur: 'yol', ad: h.ad }); this.duyur(); await this.sure(700);
      let y = this.ozet(k.konum), kesildi = false;
      for (let n = 0; n < 60 && y.id !== hedefId; n++) {
        { const a = adim(y, h); y = this.ozet(yerId(a.x, a.y)); } k.konum = y.id; this.zaman(4); this.kesfet(y.id);
        const dolu = this.yer(), r = tohumlu(`${k.tohum}|yol|${k.sayac}|${n}|${k.gun}`); this.guvenliBak();
        if (y.id !== hedefId && (dolu.dusmanlar.length || r.sans(.06 + dolu.tehdit * .02))) { if (!dolu.dusmanlar.length) dolu.dusmanlar = dusmanSec(r, dolu, this.seviye(), k.oyuncular.length); kesildi = true; break; }
      }
      const yer = this.yer(), ilk = yer.gorulduGun === null; yer.gorulduGun = k.gun;
      if (kesildi) this.yaz('sistem', `Yolunuz ${ekle(yer.ad, 'de')} kesildi.`);
      halkiEsitle(this); this.duyur();
      await this.ustayaSor({ tip: 'varis', metin: `Grup ${yer.ad} denen yere vardı${kesildi ? ', yolları kesildi' : ''}. ${ilk ? 'Burayı ilk kez görüyorlar.' : 'Buraya daha önce gelmişlerdi, kayıttaki izleri hatırla.'} Yeri ve orada kayıtlı olanları anlat. Kayıtta olmayan kişi ya da düşman uydurma. Zar isteme.` });
      if (yer.dusmanlar.length && kesildi) this.savasBaslat();
    });
  }
  baslat() {
    const k = this.kayit; if (k.gunluk.some((g) => g.tur === 'usta') || !k.oyuncular.length) return { hata: 'Oyun zaten başladı.' };
    this.yer().gorulduGun = k.gun; this.kesfet(k.konum);
    const b = k.surum >= 3 ? k.basla : null;
    if (b) {
      b.metin = acilisCoz(b.metin, k.oyuncular.length, b.tanisik);
      const bag = k.oyuncular.length > 1 && b.tanisik ? ' Gruptakiler birbirini tanıyor.' : '';
      return this.kilitle(async () => { this.duyur(); await this.ustayaSor({ tip: 'varis', acilis: true, metin: `Oyun başlıyor. Vakit ${saatSoz(k.saat)}, hava ${b.hava}, yer ${this.yer().ad}. BAŞLANGIÇ DURUMU (açılış bunun üstüne kurulur): ${b.metin}${bag} Bu durumu sahneye dök, yeri ve oradakileri kısaca göster. Oyuncuların yerine karar verme, görev verme. Kayıtta olmayan isimli kişi ya da düşman uydurma. Zar isteme.` }); });
    }
    return this.kilitle(async () => { this.duyur(); await this.ustayaSor({ tip: 'varis', metin: `Oyun başlıyor. Grup akşam vakti ${ekle(this.yer().ad, 'de')}. Mekânı, içerideki kişileri ve havadaki küçük bir gerginliği anlat, görev verme. Zar isteme.` }); });
  }
  dinlen(pid) {
    const k = this.kayit, y = this.yer(); if (k.savas) return { hata: 'Şimdi uyunacak zaman değil.' }; if (this.acikHamle()) return { hata: 'Önce bu tur bitsin.' };
    if (y.dusmanlar.length) return { hata: 'Düşman başınızdayken uyunmaz.' };
    return this.kilitle(async () => {
      const r = tohumlu(`${k.tohum}|uyku|${k.sayac}`); this.zaman(8);
      if (!(yasarMi(k) ? halk(y) : y.kisiler).length && r.sans(.12 + y.tehdit * .03)) { y.dusmanlar = dusmanSec(r, y, this.seviye(), k.oyuncular.length); this.yaz('usta', `Uykunun ortasında bir çıtırtı. Gözünüzü açtığınızda karşınızda ${y.dusmanlar[0].ad.toLocaleLowerCase('tr')} var.`); this.savasBaslat(); return; }
      for (const p of k.oyuncular) { p.can = p.azami; p.mana = p.azamiMana; p.durum = []; } delete y.tetikte; delete y.pusu; k.tur = this.turKur(k.tur);
      this.yaz('usta', 'Uyuyup uyandınız. Yaralar kapandı, büyü gücü geri geldi. Siz uyurken dünya boş durmadı.');
      const h = this.duyulan(y).filter((q) => q.gun === k.gun).at(-1); if (h) this.yaz('sistem', `Sabahın haberi: ${h.metin}`);
    });
  }

  // ---- savaş ----
  kisiGucu(x) { return { komutan: 40, sovalye: 38, kral: 45, muhafiz: 22, parali: 24, buyucu: 26, cadi: 24, casus: 20 }[x.rol] ?? 9 + Math.min(10, this.yer().tehdit * 2); }
  kisiDusman(x) {
    const y = this.yer(); if (!y.kisiler.includes(x)) return;
    const guclu = this.kisiGucu(x);
    y.kisiler = y.kisiler.filter((q) => q !== x);
    y.dusmanlar.push({ id: x.id, kisi: x, rol: x.rol, ad: x.ad, can: guclu, azami: guclu, tohum: x.tohum });
    if (this.kayit.savas) this.kayit.savas.sira.push({ tip: 'd', id: x.id, ini: 0 });
  }
  bilgi(n) { if (n.yaratik) return yaratik(n.yaratik); const g = n.azami; return { zirh: g > 30 ? 16 : g > 19 ? 14 : 11, isabet: g > 30 ? 6 : g > 19 ? 4 : 2, hasar: g > 30 ? '1d10+4' : g > 19 ? '1d8+2' : '1d6', tehdit: g > 30 ? 4 : g > 19 ? 2 : 1, ek: {} }; }
  savasBaslat({ baskin = false, kritik = false } = {}) {
    const k = this.kayit, y = this.yer(); if (k.savas || !y.dusmanlar.length) return;
    const sira = [...k.oyuncular.filter((p) => p.can > 0).map((p) => ({ tip: 'o', id: p.id, ini: d(20) + mod(p.nitelik.cev) })), ...y.dusmanlar.map((n) => ({ tip: 'd', id: n.id, ini: d(20) + 1 }))].sort((a, b) => b.ini - a.ini);
    if (!sira.some((s) => s.tip === 'o')) return;
    if (y.pusu) { baskin = true; kritik ||= y.pusu.kritik; delete y.pusu; }
    k.savas = { sira, i: -1, tur: 1, bolge: {}, yurudu: {}, ...(baskin && { baskin }), ...(kritik && { kritik }) }; k.oneriler = [];
    this.yaz('sistem', 'Dövüş başladı.'); this.olay({ tur: 'savas' });
  }
  savasBitir(soz) { this.kayit.savas = null; for (const n of this.yer().dusmanlar) delete n.sersem; this.kayit.oneriler = []; for (const p of this.kayit.oyuncular) { p.durum = p.durum.filter((q) => q.ad !== 'savunma'); if (p.can <= 0) { p.can = 1; } } this.yaz('sistem', soz); }
  iyilestir(p, n) { p.can = Math.min(p.azami, Math.max(0, p.can) + n); this.olay({ tur: 'sifa', kime: p.id, miktar: n }); this.yaz('sistem', `${p.ad} ${n} can kazandı.`); }
  yarala(h, n, kimden) {
    h.can = Math.max(0, h.can - n); this.olay({ tur: 'hasar', kime: h.id, miktar: n, oldu: h.can === 0 });
    if (h.can > 0) return;
    const y = this.yer(), k = this.kayit;
    if (!y.dusmanlar.includes(h)) { this.yaz('sistem', `${h.ad} yere yığıldı.`); h.durum = []; return; }
    y.dusmanlar = y.dusmanlar.filter((q) => q !== h); const b = this.bilgi(h);
    if (k.savas) { const s = k.savas, i = s.sira.findIndex((q) => q.id === h.id); if (i >= 0) s.sira.splice(i, 1); }
    this.yaz('sistem', h.kisi ? `${h.ad} öldü.` : `${h.ad} düştü.`);
    y.oluler = [...this.oluler(y), { id: h.id, ad: h.ad, insan: !!h.kisi, ...(h.kisi ? { rol: h.rol, kisi: h.kisi } : { yaratik: h.yaratik }), tohum: h.tohum ?? 1, gun: k.gun, kim: kimden?.ad ?? '', nasil: temiz(this.nasil, 120) }].slice(-20); this.tecrube(b.tehdit * 12);
    if (h.kisi) {
      const yakin = yasarMi(k) && k.oyuncular.includes(kimden) ? olumKini(y, h.kisi, kimden.ad) : new Set();
      if (y.kisiler.length) { for (const t of y.kisiler.filter((q) => !yakin.has(q.id))) { t.tavir = kis(t.tavir - 25, -100, 100); t.hafiza.push(`${kimden?.ad ?? 'Yabancılar'} gözümün önünde ${ekle(h.ad, 'i')} öldürdü`); } this.haber(`${kimden?.ad ?? 'Yabancılar'}, ${ekle(y.ad, 'de')} ${ekle(h.ad, 'i')} öldürdü.`, 3, -30); }
      y.notlar.push(`${h.ad} burada öldü.`); olumAni(k, y, h.ad, kimden?.ad);
    } else if (kimden && this.hiz >= 0 && b.tehdit >= 4) this.haber(`${kimden.ad} ve yanındakiler ${ekle(y.ad, 'de')} ${h.ad.toLocaleLowerCase('tr')} devirmiş.`, 2, 12);
  }
  bittiMi() {
    const k = this.kayit, y = this.yer();
    if (!y.dusmanlar.length) { this.savasBitir('Dövüş bitti, ayaktasınız.'); return true; }
    if (k.oyuncular.every((p) => p.can <= 0)) {
      this.savasBitir('Hepiniz yere serildiniz.'); for (const p of k.oyuncular) { p.altin = Math.floor(p.altin / 2); p.can = Math.max(1, Math.floor(p.azami / 3)); p.durum = []; }
      const kazanan = y.dusmanlar[0].ad, yeni = k.surum >= 3; this.zaman(20);
      k.konum = yeni && k.guvenli !== y.id ? (k.guvenli ?? '0,0') : '0,0';
      if (yeni) halkaDon(y, y.dusmanlar);
      y.dusmanlar = y.dusmanlar.filter((n) => !n.kisi); if (yeni) this.yer().dusmanlar = [];
      this.yaz('usta', `Gözünüzü ${k.surum >= 3 ? ekle(this.yer().ad, 'de') : "Son Ocak Hanı'nda"} açıyorsunuz. Biri sizi yolda bulup getirmiş, keselerinizin yarısı yok. ${kazanan} hâlâ orada bir yerde.`); return true;
    }
    return false;
  }
  turBasi() {
    for (const p of this.kayit.oyuncular) {
      for (const s of p.durum) if (['zehirli', 'yanıyor'].includes(s.ad) && p.can > 1) { const n = d(4); s.tur--; this.yaz('sistem', `${p.ad} ${s.ad === 'zehirli' ? 'zehirden' : 'yanıktan'} ${n} hasar aldı.`); this.yarala(p, Math.min(n, p.can - 1)); }
      p.durum = p.durum.filter((s) => s.tur === undefined || s.tur > 0);
    }
  }
  // Bir düşmanın hamlesi; ustaya gidecek tek cümleyi döner
  async dusmanOyna(n) {
    const k = this.kayit, b = this.bilgi(n), ayakta = k.oyuncular.filter((p) => p.can > 0), soyle = (m) => { this.yaz('sistem', m); this.duyur(); return m; }; if (!ayakta.length) return '';
    await this.sure(700);
    if (k.savas.baskin) return soyle(`${n.ad} neye uğradığını şaşırdı, karşılık veremedi.`);
    if (n.sersem) { delete n.sersem; return soyle(`${n.ad} hâlâ sersem, hamlesini kaçırdı.`); }
    if (b.ek?.oz === 'iyiles' && n.can < n.azami) n.can = Math.min(n.azami, n.can + 3);
    // Önce yanındakine, yoksa yetişebildiğine vurur; kimseye yetişemezse yaklaşır
    const uzak = uzakMi(n), ben = this.bolge(n), dip = ayakta.filter((p) => this.bolge(p) === ben), yet = ayakta.filter((p) => uzak || komsuMu(ben, this.bolge(p))), l = !uzak && dip.length ? dip : yet;
    if (!l.length) { k.savas.bolge[n.id] = 'orta'; return soyle(`${n.ad} yaklaşıyor.`); }
    const h = l[d(l.length) - 1]; if (!uzak && this.bolge(h) !== ben) { k.savas.bolge[n.id] = this.bolge(h); this.duyur(); await this.sure(600); }
    const yer = yerEtkisi(this.bolge(n), this.bolge(h), uzak), z = d(20), zirh = h.zirh + yer.zirh - yer.ek + (h.durum.some((q) => q.ad === 'savunma') ? 4 : 0), tuttu = z === 20 || (z !== 1 && z + b.isabet >= zirh);
    this.olay({ tur: 'vurus', kimden: n.id, kime: h.id, tuttu }); await this.sure(500);
    if (z === 1) { soyle(`${n.ad}, ${ekle(h.ad, 'i')} ıskaladı.`); const s = dusmanFelaketi(this, n); this.duyur(); return `${n.ad}, ${ekle(h.ad, 'i')} ıskaladı. ${s}`; }
    if (!tuttu) return soyle(`${n.ad}, ${ekle(h.ad, 'i')} ıskaladı.`);
    const v = zarAt(b.hasar).toplam + (z === 20 ? zarAt(b.hasar.split('+')[0]).toplam : 0); let m = soyle(`${n.ad}, ${ekle(h.ad, 'e')} vurdu: ${v} hasar${z === 20 ? ', kritik' : ''}.`); this.yarala(h, v); if (h.can <= 0) m += ` ${h.ad} yere yığıldı.`;
    const oz = b.ek?.oz; if ((oz === 'zehir' || oz === 'yanik') && h.can > 0 && d(20) > 12) { const a = oz === 'zehir' ? 'zehirli' : 'yanıyor'; if (!h.durum.some((q) => q.ad === a)) { h.durum.push({ ad: a, tur: 2 }); m += ' ' + soyle(`${h.ad} ${oz === 'zehir' ? 'zehirlendi' : 'tutuştu'}.`); } }
    this.duyur(); await this.sure(500); return m;
  }
}
