// Bir masa: kayıt, kurallar, savaş, haberler. Ustanın önerdiği her olay burada denetlenir.
import { randomBytes } from 'node:crypto';
import { tohumlu } from '../web/ortak/tohum.mjs';
import { NESNELER, YARATIKLAR, YER_TURLERI, BUYULER, NITELIKLER, yaratik, rol, sinif, irk, mod } from '../web/ortak/katalog.mjs';
import { komsuKareler, adim } from '../web/ortak/altigen.mjs';
import { yerUret, yerDoldur, yerId, uzaklik, dusmanSec, dusmanUret, kisiUret, GRUPLAR, BILINEN } from './dunya.mjs';
import { d, zarAt, ustalik, karakterKur, seviyeKontrol, esik } from './kurallar.mjs';
import { istemKur, kuralliUsta, tavirSoz } from './usta.mjs';
import { sor, jsonAyikla } from './yz.mjs';
import { ekle } from './dil.mjs';
import { bolgeler, komsuMu } from '../web/ortak/bolge.mjs';
import { uzakMi, ilkBolge, yerEtkisi, zarDokumu, sonucOku, tuttuMu, bolgeOku } from './alan.mjs';
import { niyetOku, hedefBul, sinirAsar, SINIR, hortlayan, cumleAt, tekrarMi, askida, katla, riskOku, iskenceMi } from './niyet.mjs';

const kimlik = (n = 6) => randomBytes(n).toString('hex');
const kis = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
const temiz = (s, n) => String(s ?? '').replace(/[\u0000-\u0009\u000b-\u001f<>]/g, ' ').trim().slice(0, n);
const bekle = (ms) => new Promise((t) => setTimeout(t, ms));

const YERLESIM = ['koy', 'kasaba', 'sehir', 'kale', 'liman', 'han'];
export class Masa {
  constructor(kayit, { yay = () => {}, kaydet = () => {}, hiz = 1, uzakVar = () => false, sor: soran = sor } = {}) {
    this.sor = soran;
    this.kayit = kayit; this.yay = yay; this.kaydet = kaydet; this.hiz = hiz; this.uzakVar = uzakVar;
    this.mesgul = false; this.kapali = false;
    kayit.bekleyen ??= null; kayit.isaretler ??= {};
    this.sozler = [];                                      // usta konuşurken yazılanlar
  }
  static yeni(ayar = {}) {
    const kod = kimlik(5);
    return { surum: 2, kod, ev: kimlik(16), tohum: temiz(ayar.tohum, 24) || kimlik(4), gun: 1, saat: 18, konum: '0,0', yerler: {}, bilinen: {}, gruplar: GRUPLAR.map((g) => ({ id: g.id, saat: 0, tavir: 0 })), haberler: [], oyuncular: [], gunluk: [], savas: null, bekleyen: null, oneriler: [], usta: { id: 'kural', model: 'kurallı' }, sayac: 0 };
  }
  // ---- okuma ----
  yer(id = this.kayit.konum) {
    const k = this.kayit;
    if (!k.yerler[id]) { const [x, y] = id.split(',').map(Number); k.yerler[id] = yerDoldur(k.tohum, yerUret(k.tohum, x, y, k.surum ?? 1), this.seviye()); }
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
    const sirasi = this.sirada()?.id === pid;
    k.oyuncular = k.oyuncular.filter((q) => q !== p); if (k.bekleyen?.kim === pid) k.bekleyen = null;
    this.yaz('sistem', `${p.ad} masadan kalktı.`);
    if (k.savas) { const s = k.savas, i = s.sira.findIndex((q) => q.id === pid); if (i >= 0) { s.sira.splice(i, 1); if (i < s.i) s.i--; if (s.i >= s.sira.length) s.i = 0; } if (!s.sira.some((q) => q.tip === 'o')) this.savasBitir('Dövüş dağıldı.'); else if (sirasi) this.dusmanSirasi(); }
    this.duyur(); return {};
  }
  // Ölü listesi yokken açılmış kayıtlarda isimler yer notlarından okunur
  oluler(y = this.yer()) { return y.oluler ?? y.notlar.map((n) => /^(.+) burada öldü\.$/.exec(n)?.[1]).filter(Boolean).map((ad, i) => ({ id: 'c' + i, ad, insan: true, gun: 0 })); }
  oluMu(ad) { const a = katla(ad); return Object.values(this.kayit.yerler).some((y) => this.oluler(y).some((o) => o.insan && katla(o.ad) === a)); }
  oyuncu(id) { return this.kayit.oyuncular.find((p) => p.id === id); }
  sirada() { const s = this.kayit.savas; return s ? s.sira[s.i] : null; }

  gorunum() {
    const k = this.kayit, y = this.yer(), hrt = [];
    if (k.savas) for (const x of [...k.oyuncular, ...y.dusmanlar]) this.bolge(x);
    for (const [id, bil] of Object.entries(k.bilinen)) { const q = this.ozet(id); hrt.push({ id, x: q.x, y: q.y, ad: q.ad, tur: q.tur, biyom: q.zemin, bolge: q.bolge, gidildi: bil === 2, tehdit: q.tehdit, ...(k.isaretler[id] && { isaret: k.isaretler[id] }) }); }
    return {
      kod: k.kod, gun: k.gun, saat: k.saat, mesgul: this.mesgul, usta: k.usta, oneriler: k.oneriler, savas: k.savas, bekleyen: k.bekleyen, sozler: this.sozler.map(({ kim, metin }) => ({ kim, metin })), harita: hrt, bilinenSinir: BILINEN,
      yer: { id: y.id, x: y.x, y: y.y, ad: y.ad, tur: y.tur, turAd: YER_TURLERI[y.tur].ad, biyom: y.biyom, zemin: y.zemin, bolge: y.bolge, tehdit: y.tehdit, itibar: tavirSoz(y.itibar), notlar: y.notlar, bolgeler: bolgeler(y), nesneler: y.nesneler, dusmanlar: y.dusmanlar, oluler: this.oluler(y).filter((o) => o.tohum !== undefined && k.gun - o.gun <= 3).slice(-6).map(({ kisi, ...o }) => o), kisiler: y.kisiler.map((x) => ({ id: x.id, ad: x.ad, rol: x.rol, tohum: x.tohum, huy: x.hafiza.length ? x.huy : null, tavir: tavirSoz(this.tavirOf(x)), hafiza: x.hafiza.slice(-4) })) },
      oyuncular: k.oyuncular.map(({ sahip, ...p }) => ({ ...p, esik: esik(p.seviye) })), haberler: this.duyulan(y).slice(-12).reverse(),
      gruplar: k.gruplar.map((g) => { const s = GRUPLAR.find((q) => q.id === g.id); return { id: g.id, ad: s.ad, renk: s.renk, amac: s.amac, hedef: g.hedef, saat: g.saat, boy: s.boy, tavir: tavirSoz(g.tavir) }; }), gunluk: k.gunluk.slice(-80),
    };
  }
  duyur() { if (this.kapali) return; this.kaydet(this.kayit); this.yay({ t: 'durum' }); }
  olay(o) { if (!this.kapali) this.yay({ t: 'olay', ...o }); }
  yaz(tur, metin, kim, ek) { const k = this.kayit; k.gunluk.push({ n: ++k.sayac, tur, metin: temiz(metin, 2400), ...(kim && { kim }), gun: k.gun, ...ek }); if (k.gunluk.length > 400) k.gunluk.splice(0, 100); }
  async sure(ms) { if (this.hiz) await bekle(ms * this.hiz); }

  // ---- karakter ve dünya bağı ----
  karakterEkle(form, sahip) {
    const k = this.kayit;
    if (k.oyuncular.length >= 6) return { hata: 'Masa dolu, en fazla altı karakter.' };
    const p = karakterKur(form, 'o' + kimlik(4)); if (p.hata) return p;
    if (k.oyuncular.some((o) => o.ad.toLocaleLowerCase('tr') === p.ad.toLocaleLowerCase('tr'))) return { hata: 'Bu isimde biri zaten masada.' };
    p.sahip = sahip; k.oyuncular.push(p); this.dunyayaBagla(p);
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
      if (!ev) { ev = this.yer(aday(4, ['koy', 'kasaba', 'liman', 'kamp'])); ev.ad = p.memleket; ev.memleketi = p.id; ev.dusmanlar = []; }
      ev.itibar += 12; ev.notlar.push(`${p.ad} burada doğdu.`); k.bilinen[ev.id] ??= 1;
      p.hakkinda.push(`Memleketi ${ev.ad}, haritada işaretli.`);
    }
    if (p.dost) {
      const y = ev ?? this.yer(aday(3, ['koy', 'kasaba', 'han', 'kamp']));
      const ki = kisiUret(k.tohum + p.id + 'dost', r.sec(YER_TURLERI[y.tur].rol), { ad: p.dost, tavir: 65, hafiza: [`${p.ad} eski dostum`] });
      y.kisiler.push(ki); k.bilinen[y.id] ??= 1; p.hakkinda.push(`${p.dost}, ${y.ad} tarafında yaşıyor.`);
    }
    if (p.hasim) {
      const y = this.yer(aday(5, ['kasaba', 'sehir', 'kale', 'kamp', 'liman'])), g = r.sec(GRUPLAR.filter((q) => q.id !== p.grup));
      y.kisiler.push(kisiUret(k.tohum + p.id + 'hasim', r.sec(['komutan', 'parali', 'soylu', 'tahsildar', 'casus']), { ad: p.hasim, tavir: -70, dert: `${ekle(p.ad, 'i')} arıyor, ${g.ad} ile anlaştı`, hafiza: [`${p.ad} ile kapanmamış hesabım var`] }));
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
  }
  gunGecti() {
    const k = this.kayit, r = tohumlu(`${k.tohum}|gun|${k.gun}`);
    for (const g of k.gruplar) { if (r.sans(.4)) this.grupAdim(g, 1, r); }
  }
  grupAdim(g, n, r = tohumlu(`${this.kayit.tohum}|g|${this.kayit.sayac}`)) {
    const s = GRUPLAR.find((q) => q.id === g.id); g.saat += n;
    if (g.saat < s.boy) return;
    g.saat = 0;
    const x = s.x + r.tam(-4, 4), y = s.y + r.tam(-4, 4), q = this.yer(yerId(x, y)), is = r.sec(s.isler);
    q.notlar.push(`${this.kayit.gun}. gün: ${s.ad} ${is}.`);
    if (s.etki < -5 && q.id !== this.kayit.konum) { q.nesneler.push({ id: 'n' + kimlik(3), model: 'bayrak', x: 4.9, z: 1.2, don: -.4, olcek: 1.1, tohum: 7, renk: s.renk }); if (q.kisiler.length > 1) q.kisiler.pop(); q.kisiler.push(kisiUret(`${this.kayit.tohum}${this.kayit.gun}${g.id}`, 'parali', { tavir: -20 + g.tavir, dert: `${s.ad} adına burayı tutuyor` })); }
    this.kayit.haberler.push({ id: 'h' + kimlik(3), metin: `${s.ad}, ${q.ad} yakınında ${is}.`, x, y, yer: q.id, gun: this.kayit.gun, siddet: 3, itibar: 0, grup: g.id });
  }
  haber(metin, siddet, itibar) {
    const y = this.yer(), k = this.kayit;
    k.haberler.push({ id: 'h' + kimlik(3), metin: temiz(metin, 180), x: y.x, y: y.y, yer: y.id, gun: k.gun, siddet, itibar });
    if (k.haberler.length > 200) k.haberler.shift();
    y.itibar = kis(y.itibar + itibar, -100, 100);
  }

  // ---- usta ----
  async kilitle(f) {
    if (this.mesgul) return { hata: 'Usta hâlâ konuşuyor, az bekle.' };
    this.mesgul = true;
    try { return await f(); } catch (e) { console.error('masa hatası:', e); this.yaz('sistem', 'Bir şey ters gitti, elini yeniden oyna.'); return { hata: 'Bir şey ters gitti.' }; } finally { this.mesgul = false; this.duyur(); this.sozleriOynat(); }
  }
  async ustayaSor(is) {
    const k = this.kayit, u = k.usta;
    let c = null;
    if (u.id !== 'kural') {
      if (u.id === 'claude' && this.uzakVar()) this.yaz('sistem', 'Claude aboneliği kişisel kullanım için; bağlantıyla gelen oyuncu varken bu eli yapay zekâsız usta oynattı.');
      else {
        try { c = await this.yzCevap(u, is); }
        catch (e) { this.sonHata = e.message; this.yaz('sistem', `Yapay zekâ usta cevap veremedi (${temiz(e.message, 60)}). Bu eli yapay zekâsız usta oynattı.`); }
      }
    }
    const yz = !!c; c ??= kuralliUsta(this, is);
    if (c.karar === 'sinir' && is.oyuncu && !is.zar) { this.sinirCek(); return { zar: null, yz, sinir: true }; }
    // Usta karşı koyanı olan bir işi zarsız oldu saydıysa zarı kod ister, peşin sonuç yazılmaz
    const risk = yz && is.oyuncu && !is.zar && !is.kesin && c.karar !== 'saldiri' && !c.zar && !c.saldiri ? riskOku(is.eylem) : null;
    if (risk) { c.karar = 'zar'; c.zar = { kim: is.oyuncu.id, ...risk }; c.anlati = `${is.oyuncu.ad} işe girişiyor. Tutup tutmayacağını zar söyleyecek.`; c.olaylar = []; }
    this.yaz('usta', temiz(c.anlati, 2400));
    let zar = null;
    if (is.kesin) { c.zar = null; c.saldiri = null; c.karar = 'oldu'; c.olaylar = (Array.isArray(c.olaylar) ? c.olaylar : []).filter((o) => !['hasar', 'savas', 'dusman_gider', 'iyiles'].includes(o?.tur)); }
    // Oyuncu vurduysa sonuç anlatıya bırakılmaz, vuruş zara bağlanır
    if (is.oyuncu && !is.zar) {
      const y = this.yer(), bul = (id) => y.dusmanlar.find((q) => q.id === id) ?? y.kisiler.find((q) => q.id === id), l = Array.isArray(c.olaylar) ? c.olaylar : [];
      const x = c.karar === 'saldiri' || (c.karar !== 'oldu' && bul(c.saldiri)) ? bul(c.saldiri) ?? this.hedefi(is.eylem, is.hedef).hedef : bul(l.find((o) => o?.tur === 'hasar' && y.dusmanlar.some((q) => q.id === o.kim))?.kim);
      if (x) { this.vurusKur(is.oyuncu, x, is.eylem); return { zar: k.bekleyen, yz }; }
      if (c.karar === 'zar' && !c.zar) c.zar = { kim: is.oyuncu.id, beceri: 'cev', zorluk: 13, neden: 'Başarabilecek mi' };
    }
    // Karşıdaki ilk saldırdıysa dövüşü kod başlatır
    const rakip = !k.savas && is.oyuncu && typeof c.saldiri === 'string' ? c.saldiri : '';
    if (rakip && this.yer().kisiler.some((q) => q.id === rakip)) { c.zar = null; c.olaylar = [...(Array.isArray(c.olaylar) ? c.olaylar : []).filter((o) => !['kisi_saldirir', 'savas', 'hasar'].includes(o?.tur)), { tur: 'kisi_saldirir', kisi: rakip }]; }
    else if (rakip && this.yer().dusmanlar.some((q) => q.id === rakip)) { c.zar = null; c.olaylar = [...(Array.isArray(c.olaylar) ? c.olaylar : []).filter((o) => !['savas', 'hasar'].includes(o?.tur)), { tur: 'savas' }]; }
    if (c.zar && !is.zar && is.oyuncu) {
      const b = NITELIKLER.some((n) => n[0] === c.zar.beceri) ? c.zar.beceri : 'cev';
      const kim = this.oyuncu(c.zar.kim)?.can > 0 ? c.zar.kim : is.oyuncu.id;
      zar = { kim, beceri: b, zorluk: kis(c.zar.zorluk, 5, 25), neden: temiz(c.zar.neden, 80), eylem: is.digerleri?.find((q) => q.kim === kim)?.metin ?? is.eylem };
      k.bekleyen = zar = zarDokumu(this.oyuncu(kim), zar);
    }
    if (!zar) for (const o of (Array.isArray(c.olaylar) ? c.olaylar : []).slice(-10)) { try { this.uygula(o, is.oyuncu); } catch (e) { console.error('olay atlandı:', o, e.message); } }
    k.oneriler = (Array.isArray(c.oneriler) ? c.oneriler : []).slice(0, 3).map((s) => temiz(s, 70)).filter(Boolean);
    return { zar, yz };
  }
  async yzCevap(u, is) {
    const istem = istemKur(this, is.metin), y = this.yer(), diriler = [...y.kisiler, ...y.dusmanlar, ...this.kayit.oyuncular].map((q) => q.ad);
    const olu = is.dirilt ? [] : this.oluler(y).filter((o) => o.insan && o.id !== is.yeniOlu), eski = this.kayit.gunluk.filter((g) => g.tur === 'usta').slice(-3).map((g) => g.metin);
    const al = async (s) => { const c = jsonAyikla(await this.sor(u.id, u.model, s)); if (!c?.anlati) throw new Error('cevabı anlaşılmadı'); c.anlati = String(c.anlati); return c; };
    const kusur = (c) => { if (c.karar === 'sinir') return ''; const h = hortlayan(c.anlati, olu, diriler); return h.length ? `Ölmüş biri yaşıyormuş gibi davranıyor: ${h[0]}` : tekrarMi(c.anlati, eski) ? 'Önceki anlatının neredeyse aynısı, sahne ilerlemiyor.' : is.oyuncu && !is.zar && !c.zar && c.karar !== 'saldiri' && askida(c.anlati) ? 'Eylem yarım kaldı. Ya sonucunu yaz ya zar iste ya da "saldiri" de.' : ''; };
    let c = await al(istem); const n = kusur(c);
    if (n) { try { c = await al(`${istem}\n\nİLK CEVABIN GERİ ÇEVRİLDİ: ${n}\nBunu düzeltip JSON'u baştan yaz.`); } catch { /* ilk cevap elde */ } }
    const h = c.karar === 'sinir' ? [] : hortlayan(c.anlati, olu, diriler);
    if (h.length) { c.anlati = cumleAt(c.anlati, h); if (!c.anlati) throw new Error('ölüyü konuşturdu'); }
    return c;
  }
  sinirCek() { const g = this.kayit.gunluk.findLast((q) => q.tur === 'oyuncu'); if (g) g.disi = true; this.yaz('sistem', SINIR, null, { disi: true }); }
  hedefi(metin, secili) { const y = this.yer(); return hedefBul(niyetOku(metin).t, { dusmanlar: y.dusmanlar, kisiler: y.kisiler, oluler: this.oluler(y), rolAd: (x) => rol(x.rol)?.ad ?? '', secili, savas: !!this.kayit.savas }); }
  // Serbest yazılmış saldırıyı zara çevirir. Dövüş yoksa başlatır, ilk vuran oyuncudur.
  vurusKur(p, x, eylem) {
    const k = this.kayit, y = this.yer(), n = niyetOku(eylem), sn = sinif(p.sinif);
    if (y.kisiler.includes(x)) {
      const tanik = y.kisiler.filter((q) => q !== x); x.hafiza.push(`${p.ad} bana saldırdı`);
      for (const t of tanik) { t.tavir = kis(t.tavir - 15, -100, 100); t.hafiza.push(`${p.ad} gözümün önünde ${ekle(x.ad, 'e')} saldırdı`); t.hafiza = t.hafiza.slice(-10); }
      if (tanik.length) this.haber(`${p.ad}, ${ekle(y.ad, 'de')} ${ekle(x.ad, 'e')} saldırdı.`, 2, -12);
      this.kisiDusman(x); x = y.dusmanlar.find((q) => q.id === x.id);
    }
    if (!k.savas) this.savasBaslat(p.id);
    const b = this.bilgi(x), acemi = n.buyu && (!sn.buyu.length || p.mana < 1);
    k.oneriler = [];
    const yer = yerEtkisi(this.bolge(p), this.bolge(x), n.buyu || uzakMi(p));
    k.bekleyen = zarDokumu(p, { kim: p.id, beceri: sn.ana, zorluk: kis(yer.zirh + (n.olum ? Math.min(22, b.zirh + 2 + Math.ceil(x.can / 8)) : b.zirh) + (acemi ? 3 : 0), 5, 25), neden: `${x.ad}: ${n.olum ? 'tek darbede bitirmek' : n.buyu ? 'büyüyü tutturmak' : 'vurmak'}`, eylem, vurus: { hedef: x.id, olum: n.olum, buyu: n.buyu } }, yer);
  }
  // İşkencenin bedeli zar tutsa da tutmasa da ödenir
  iskenceIsle(p, id) {
    const y = this.yer(), x = y.kisiler.find((q) => q.id === id); if (!x) return null;
    const isle = (q, n, s) => { q.tavir = kis(q.tavir + n, -100, 100); q.hafiza.push(s); q.hafiza = q.hafiza.slice(-10); }, tanik = y.kisiler.filter((q) => q !== x);
    isle(x, -80, `${p.ad} bana işkence etti`); for (const t of tanik) isle(t, -30, `${p.ad} gözümün önünde ${ekle(x.ad, 'e')} işkence etti`);
    if (tanik.length) this.haber(`${p.ad}, ${ekle(y.ad, 'de')} ${ekle(x.ad, 'e')} işkence etti.`, 3, -20);
    return x;
  }
  async vurusCoz(p, b, { dogal, toplam, basari }) {
    const y = this.yer(), h = y.dusmanlar.find((q) => q.id === b.vurus.hedef), sn = sinif(p.sinif), v = b.vurus; if (!h) return { metin: 'SONUÇ KESİN: Hedef artık orada değil, eylem boşa gitti.' };
    if (v.buyu && p.mana > 0) p.mana--;
    this.olay({ tur: 'vurus', kimden: p.id, kime: h.id, tuttu: basari, ...(v.buyu && { renk: '#b48cff' }) }); await this.sure(450);
    const zar = `${sn.silah[1]}+${Math.max(0, mod(p.nitelik[sn.ana])) + Math.floor(p.seviye / 2)}`, a = zarAt(zar).toplam + (dogal === 20 ? zarAt(sn.silah[1]).toplam : 0), acik = b.zorluk - toplam, iri = this.bilgi(h).tehdit >= 5 && h.can > h.azami / 2;
    let n = 0; if (basari) n = v.olum ? (iri ? a * 3 : h.can) : a; else if (v.olum && dogal !== 1 && acik <= 4) n = Math.max(1, Math.floor(a / 2));
    if (n) { this.nasil = b.eylem; this.yarala(h, n, p); this.nasil = ''; }
    let geri = 0; if (dogal === 1 || (v.olum && !basari && !n)) { geri = d(6); this.yarala(p, geri); }
    const oldu = n > 0 && h.can === 0;
    return { oldu, n, geri, ad: h.ad, yeniOlu: oldu ? h.id : null, metin: `SONUÇ KESİN, değiştirme: ${oldu ? `${h.ad} ÖLDÜ. Eylem tam oyuncunun yazdığı gibi oldu, o anı anlat.` : n ? `${h.ad} yaralandı ama ölmedi, ${h.can > h.azami / 2 ? 'hâlâ güçlü' : 'zor ayakta'}.${basari ? '' : ' Darbe hedefini tam bulmadı.'}` : `Vuruş ${ekle(h.ad, 'i')} bulmadı, ona hiçbir şey olmadı.`}${geri ? ` ${p.ad} bu yüzden kendisi yara aldı.${p.can <= 0 ? ' Yere yığıldı.' : ''}` : ''} Zar, hasar ve ölüm işlendi, bunlar için olay yazma; yalnız görenlerin tepkisini yaz.` };
  }
  uygula(o, kendi) {
    const k = this.kayit, y = this.yer(), hedef = this.oyuncu(o.kim) ?? (o.kim ? null : kendi), kisi = y.kisiler.find((x) => x.id === o.kisi);
    switch (o.tur) {
      case 'tavir': if (kisi) { kisi.tavir = kis(kisi.tavir + kis(o.miktar, -40, 40), -100, 100); const n = temiz(o.neden, 90); if (n) { kisi.hafiza.push(n); kisi.hafiza = kisi.hafiza.slice(-10); } } break;
      case 'kisi_ekle': if (rol(o.rol) && y.kisiler.length < 8 && !this.oluMu(temiz(o.ad, 28))) y.kisiler.push(kisiUret(kimlik(4), o.rol, { ...(temiz(o.ad, 28) && { ad: temiz(o.ad, 28) }), tavir: kis(o.tavir, -60, 60) })); break;
      case 'dirilt': { if (!this.diriltme) break; const l = this.oluler(y), q = l.find((x) => x.id === o.kisi && x.kisi); if (!q) break; y.oluler = l.filter((x) => x !== q); y.notlar = y.notlar.filter((n) => n !== `${q.ad} burada öldü.`); q.kisi.hafiza.push(`Öldüm, ${kendi?.ad ?? 'biri'} beni geri getirdi`); y.kisiler.push(q.kisi); this.yaz('sistem', `${q.ad} yeniden nefes alıyor.`); break; }
      case 'kisi_cikar': if (kisi) y.kisiler = y.kisiler.filter((x) => x !== kisi); break;
      case 'dusman_ekle': { const q = yaratik(o.yaratik); if (!q) break; const r = tohumlu(kimlik(4)); for (let i = kis(o.sayi ?? 1, 1, 4); i > 0 && y.dusmanlar.length < 5; i--) { const n = dusmanUret(r, q); y.dusmanlar.push(n); if (k.savas) k.savas.sira.push({ tip: 'd', id: n.id, ini: 0 }); } break; }
      case 'yuru': { const x = this.oyuncu(o.kim) ?? y.dusmanlar.find((q) => q.id === o.kim); if (x && k.savas && bolgeler(y).some((q) => q.id === o.bolge)) { this.bolge(x); k.savas.bolge[x.id] = o.bolge; } break; }
      case 'kisi_saldirir': if (kisi) { this.kisiDusman(kisi); this.savasBaslat(); } break;
      case 'savas': if (y.dusmanlar.length) this.savasBaslat(); break;
      case 'dusman_gider': y.dusmanlar = []; if (k.savas) this.savasBitir('Ortalık duruldu.'); break;
      case 'hasar': { const z = zarAt(o.zar); if (!z) break; const h = Math.min(z.toplam, 30), dn = y.dusmanlar.find((x) => x.id === o.kim); if (dn) this.yarala(dn, h, kendi); else if (hedef) this.yarala(hedef, h); break; }
      case 'iyiles': { const z = zarAt(o.zar); if (z && hedef) this.iyilestir(hedef, Math.min(z.toplam, 30)); break; }
      case 'esya': if (hedef) { const a = temiz(o.ad, 40); if (!a) break; if (+o.adet < 0) { const i = hedef.esya.findIndex((e) => e.toLocaleLowerCase('tr') === a.toLocaleLowerCase('tr')); if (i >= 0) { hedef.esya.splice(i, 1); this.yaz('sistem', `${hedef.ad} artık şunu taşımıyor: ${a}.`); } } else if (hedef.esya.length < 24) { hedef.esya.push(a); this.yaz('sistem', `${hedef.ad} aldı: ${a}.`); } } break;
      case 'altin': if (hedef) { const n = Math.max(-hedef.altin, kis(o.miktar, -200, 200)); hedef.altin += n; if (n) this.yaz('sistem', `${hedef.ad}: ${n > 0 ? '+' : ''}${n} altın.`); } break;
      case 'nesne_ekle': if (NESNELER.includes(o.model) && y.nesneler.length < 60) { const r = tohumlu(kimlik(4)); y.nesneler.push({ id: 'n' + kimlik(3), model: o.model, x: +(r.ara(3.6, 5) * (r.sans(.5) ? 1 : -1)).toFixed(2), z: +r.ara(-1.6, 1.4).toFixed(2), don: +r.ara(-.6, .6).toFixed(2), olcek: .85, tohum: r.tam(1, 1e6) }); } break;
      case 'haber': this.haber(o.metin, kis(o.siddet, 1, 3), kis(o.itibar, -30, 30)); break;
      case 'grup': { const g = k.gruplar.find((q) => q.id === o.grup); if (g) { g.tavir = kis(g.tavir + kis(o.tavir, -30, 30), -100, 100); const a = kis(o.adim, 0, 2); if (a) this.grupAdim(g, a); } break; }
      case 'not': y.notlar.push(temiz(o.metin, 160)); y.notlar = y.notlar.slice(-14); break;
      case 'sir': if (hedef) { hedef.hakkinda.push(temiz(o.metin, 160)); hedef.hakkinda = hedef.hakkinda.slice(-20); this.yaz('sistem', `${hedef.ad} yeni bir şey öğrendi, kartına yazıldı.`); } break;
      case 'tecrube': this.tecrube(kis(o.miktar, 1, 40)); break;
      case 'sure': this.zaman(kis(o.saat, 0, 12)); break;
    }
  }
  tecrube(n) { for (const p of this.kayit.oyuncular) { p.tp += n; if (seviyeKontrol(p)) { this.yaz('sistem', `${p.ad} seviye atladı: ${p.seviye}!`); this.olay({ tur: 'seviye', kim: p.id }); } } }

  // ---- söz sırası ----
  sozSil(pid) { this.sozler = this.sozler.filter((q) => q.kim !== pid); this.duyur(); return {}; }
  // Usta susunca bekleyen sözler: saldırı ve riskli iş tek başına, gerisi tek anlatıda oynanır
  sozleriOynat() {
    const k = this.kayit; if (!this.sozler.length || this.mesgul || k.bekleyen || this.kapali) return;
    if (k.savas) { this.sozler = []; this.yaz('sistem', 'Dövüş çıktı, sırada bekleyen sözler havada kaldı.'); this.duyur(); return; }
    const agir = (q) => { const n = niyetOku(q.metin); return n.saldiri || n.zayif || n.dirilt || iskenceMi(q.metin) || riskOku(q.metin) || sinirAsar(q.metin); };
    this.sozler = this.sozler.filter((q) => this.oyuncu(q.kim)?.can > 0); const ilk = this.sozler.shift(); if (!ilk) return;
    const yan = agir(ilk) ? [] : this.sozler.filter((q) => !agir(q)); this.sozler = this.sozler.filter((q) => !yan.includes(q));
    const r = this.eylem(ilk.kim, ilk.metin, ilk.secili, yan.map((q) => ({ ...q, ad: this.oyuncu(q.kim).ad })));
    if (r?.hata) { this.yaz('sistem', `${this.oyuncu(ilk.kim).ad}: ${r.hata}`); this.sozler.unshift(...yan); this.duyur(); this.sozleriOynat(); }
  }
  isaretle(pid, id, ham) {
    const k = this.kayit, metin = temiz(ham, 40); if (!Object.hasOwn(k.bilinen, id)) return { hata: 'Orayı henüz bilmiyorsunuz.' };
    if (metin) k.isaretler[id] = metin; else delete k.isaretler[id];
    this.duyur(); return {};
  }

  // ---- dövüş bölgeleri ----
  bolge(x) { const s = this.kayit.savas; if (!s) return null; s.bolge ??= {}; return (s.bolge[x.id] ??= ilkBolge(x)); }
  yuru(pid, id, soz = '') {
    const k = this.kayit, s = k.savas, p = this.oyuncu(pid), b = bolgeler(this.yer()).find((q) => q.id === id);
    if (!s || !p || !b) return { hata: 'Oraya geçilmez.' };
    if (this.mesgul) return { hata: 'Usta hâlâ konuşuyor, az bekle.' };
    if (k.bekleyen) return { hata: 'Önce bekleyen zar atılsın.' };
    if (this.sirada()?.id !== pid) return { hata: 'Sıra sende değil.' };
    if (this.bolge(p) === id) return { hata: 'Zaten oradasın.' };
    if (s.yurudu) return { hata: 'Bu tur zaten yer değiştirdin.' };
    if (!komsuMu(this.bolge(p), id)) return { hata: `${b.ad} buradan uzak, önce ortaya ya da yükseğe geç.` };
    s.bolge[pid] = id; s.yurudu = true; if (soz) this.yaz('oyuncu', soz, p.ad);
    this.yaz('sistem', `${p.ad} yer değiştirdi: ${b.ad}.`); this.duyur(); return {};
  }
  // Yakın dövüşçü hedefin yanına kendiliğinden koşar; yetişemiyorsa sebebini döner
  yanas(p, h, uzak) {
    const s = this.kayit.savas, a = this.bolge(p), b = this.bolge(h); if (uzak || uzakMi(p) || a === b) return '';
    if (s.yurudu) return `${h.ad} uzakta, ${p.ad} bu tur zaten yer değiştirdi. Uzaktan bir şey dene ya da savun.`;
    if (!komsuMu(a, b)) return `${ekle(h.ad, 'e')} buradan yetişilmiyor, önce yaklaş.`;
    s.bolge[p.id] = b; s.yurudu = true; this.duyur(); return '';
  }

  // Serbest yazılan eylem
  eylem(pid, ham, secili = '', digerleri = []) {
    const p = this.oyuncu(pid), metin = temiz(ham, 400), k = this.kayit;
    if (!p || !metin) return { hata: 'Önce ne yaptığını yaz.' };
    if (k.bekleyen && !this.mesgul) return { hata: 'Önce bekleyen zar atılsın.' };
    if (p.can <= 0) return { hata: `${p.ad} yerde, kıpırdayamıyor.` };
    if (k.savas && this.sirada()?.id !== pid) return { hata: 'Sıra sende değil.' };
    if (this.mesgul) {                                      // sakin sahnede söz sıraya girer, dövüşte sıra beklenir
      if (k.savas) return { hata: 'Usta hâlâ konuşuyor, az bekle.' };
      this.sozler = [...this.sozler.filter((q) => q.kim !== pid), { kim: pid, metin, secili }]; this.duyur(); return {};
    }
    if (sinirAsar(metin)) { this.yaz('oyuncu', metin, p.ad); this.sinirCek(); this.duyur(); return {}; }
    const savasta = !!k.savas, n = niyetOku(metin), h = this.hedefi(metin, secili), y = this.yer();
    if (n.saldiri && !h.hedef && !h.olu && y.kisiler.length > 1) return { hata: 'Kime? Adını yaz ya da önce figürüne tıkla.', metin };
    const yol = savasta && !h.olu ? bolgeOku(metin, y) : null;
    if (yol && !this.kayit.savas.yurudu && yol.bolge.id !== this.bolge(p)) { const r = this.yuru(pid, yol.bolge.id, metin); if (yol.yalniz && !n.saldiri) return r; if (r.hata) return { ...r, metin }; }
    const isk = !savasta && !h.olu && iskenceMi(metin);
    if (isk && !h.hedef && y.kisiler.length > 1) return { hata: 'Kime? Adını yaz ya da önce figürüne tıkla.', metin };
    return this.kilitle(async () => {
      this.yaz('oyuncu', metin, p.ad); for (const q of digerleri) this.yaz('oyuncu', q.metin, q.ad); this.duyur();
      if (isk && y.kisiler.includes(h.hedef)) { k.oneriler = []; k.bekleyen = zarDokumu(p, { kim: p.id, ...riskOku(metin), zorluk: h.hedef.huy === 'korkak' ? 10 : 14, neden: `${h.hedef.ad}: çözülüp konuşacak mı`, eylem: metin, iskence: h.hedef.id }); return; }
      if (h.hedef && (n.saldiri || (n.zayif && (h.adiyla || savasta)))) { const u = savasta && this.yanas(p, h.hedef, n.buyu); if (u) { this.yaz('sistem', u); return; } this.vurusKur(p, h.hedef, metin); return; }
      const s = await this.ustayaSor({ oyuncu: p, eylem: metin, hedef: secili, digerleri, metin: `${p.ad} (${p.id}) şunu yapıyor: <<<${metin}>>>${k.savas ? '\nDövüş sürüyor, bu onun tek hamlesi. Zarar vermeye çalışıyorsa karar "saldiri".' : ''}${h.olu ? `\n${h.olu.ad} ÖLÜ. Eylem cesedine yöneliyor, ceset kıpırdamaz ve cevap vermez.` : ''}${digerleri.length ? `\nAynı anda: ${digerleri.map((q) => `${q.ad} (${q.kim}): <<<${q.metin}>>>`).join(' ')} Hepsini tek anlatıda karşıla.` : ''}` });
      if (!s.zar && !s.sinir) { if (savasta && k.savas && this.sirada()?.id === pid) await this.sonraki(); else if (!k.savas) this.zaman(.25); }
    });
  }
  zar(pid) {
    const k = this.kayit, b = k.bekleyen, p = b && this.oyuncu(b.kim);
    if (!b || b.kim !== pid || !p) return { hata: 'Bekleyen zar yok.' };
    const savasta = !!k.savas;
    return this.kilitle(async () => {
      const { ekler, ek } = b.ekler ? b : zarDokumu(p, b), dogal = d(20), toplam = dogal + ek, sonuc = sonucOku(dogal, toplam, b.zorluk, !b.vurus), basari = tuttuMu(sonuc);
      k.bekleyen = null;
      this.olay({ tur: 'zar', kim: p.id, yuz: 20, zarlar: [dogal], ek, ekler, toplam, hedef: b.zorluk, basari, sonuc, etiket: b.neden });
      await this.sure(2600);
      const ad = NITELIKLER.find((n) => n[0] === b.beceri)[1];
      this.yaz('zar', `${ad}: ${dogal} ${ek < 0 ? '-' : '+'} ${Math.abs(ek)} = ${toplam}, gereken ${b.zorluk}. ${{ kusursuz: 'Kusursuz!', felaket: 'Felaket.', basari: 'Oldu.', bedelli: 'Oldu ama bedeli var.', basarisiz: 'Olmadı.' }[sonuc]}`, p.ad); this.duyur();
      if (b.vurus) {
        const s = await this.vurusCoz(p, b, { dogal, toplam, basari }); this.duyur();
        await this.ustayaSor({ oyuncu: p, eylem: b.eylem, kesin: s, sonuc, zar: { dogal, toplam, basari, sonuc }, yeniOlu: s.yeniOlu, metin: `${p.ad} (${p.id}) şunu yaptı: <<<${b.eylem}>>>\n${s.metin}` });
        if (k.savas) await this.sonraki(); return;
      }
      this.diriltme = basari && niyetOku(b.eylem).dirilt;
      const kurban = b.iskence && this.iskenceIsle(p, b.iskence);
      await this.ustayaSor({ oyuncu: p, eylem: b.eylem, sonuc, zar: { dogal, toplam, basari, sonuc }, dirilt: this.diriltme, kurban, metin: `${p.ad} (${p.id}) şunu yapmıştı: <<<${b.eylem}>>>\nZAR SONUCU (${ad}, ${b.neden}): ${dogal === 20 ? 'KUSURSUZ BAŞARI' : dogal === 1 ? 'FELAKET' : sonuc === 'bedelli' ? 'BAŞARDI AMA BEDELİ VAR: istediği oldu, karşılığında hemen somut bir bedel ödedi' : basari ? 'BAŞARI' : 'BAŞARISIZLIK: olmadı, ama durum değişti ve başka bir yol açıldı'}. Sonucu anlat ve olayları yaz.${this.diriltme ? ' Diriltme tuttu: "dirilt" olayını yaz.' : ''}${kurban ? ` İşkence gerçekten oldu, ${kurban.ad} (${kurban.id}) bunu yaşadı. ${basari ? 'Çözüldü ve konuştu; ne bildiyse "sir" olarak yaz. Bedelli başarıda söylediğinin bir kısmı yalan olabilir.' : 'Konuşmadı; kurtulup saldırabilir ("kisi_saldirir"), bayılabilir ya da yanlış bilgi verebilir.'} Kurbanın ve görenlerin tavrı ile haber işlendi, onları yeniden yazma.` : ''}` });
      this.diriltme = false;
      if (savasta && k.savas && this.sirada()?.id === pid) await this.sonraki(); else if (!k.savas) this.zaman(.25);
    });
  }

  // ---- yolculuk ----
  git(pid, hedefId) {
    const k = this.kayit;
    if (k.savas) return { hata: 'Dövüşün ortasında yola çıkılmaz.' };
    if (k.bekleyen) return { hata: 'Önce bekleyen zar atılsın.' };
    if (!/^-?\d{1,4},-?\d{1,4}$/.test(hedefId) || !k.bilinen[hedefId] || hedefId === k.konum) return { hata: 'Oraya giden bir yol bilmiyorsunuz.' };
    return this.kilitle(async () => {
      const h = this.ozet(hedefId); this.yaz('sistem', `Yola çıktınız: ${h.ad}.`); this.olay({ tur: 'yol', ad: h.ad }); this.duyur(); await this.sure(700);
      let y = this.ozet(k.konum), kesildi = false;
      for (let n = 0; n < 60 && y.id !== hedefId; n++) {
        { const a = adim(y, h); y = this.ozet(yerId(a.x, a.y)); } k.konum = y.id; this.zaman(4); this.kesfet(y.id);
        const dolu = this.yer(), r = tohumlu(`${k.tohum}|yol|${k.sayac}|${n}|${k.gun}`);
        if (y.id !== hedefId && (dolu.dusmanlar.length || r.sans(.06 + dolu.tehdit * .02))) { if (!dolu.dusmanlar.length) dolu.dusmanlar = dusmanSec(r, dolu, this.seviye(), k.oyuncular.length); kesildi = true; break; }
      }
      const yer = this.yer(), ilk = yer.gorulduGun === null; yer.gorulduGun = k.gun;
      if (kesildi) this.yaz('sistem', `Yolunuz ${ekle(yer.ad, 'de')} kesildi.`);
      this.duyur();
      await this.ustayaSor({ tip: 'varis', metin: `Grup ${yer.ad} denen yere vardı${kesildi ? ', yolları kesildi' : ''}. ${ilk ? 'Burayı ilk kez görüyorlar.' : 'Buraya daha önce gelmişlerdi, kayıttaki izleri hatırla.'} Yeri ve orada kayıtlı olanları anlat. Kayıtta olmayan kişi ya da düşman uydurma. Zar isteme.` });
      if (yer.dusmanlar.length && kesildi) this.savasBaslat();
    });
  }
  baslat() {
    const k = this.kayit; if (k.gunluk.some((g) => g.tur === 'usta') || !k.oyuncular.length) return { hata: 'Oyun zaten başladı.' };
    this.yer().gorulduGun = k.gun; this.kesfet(k.konum);
    return this.kilitle(async () => { this.duyur(); await this.ustayaSor({ tip: 'varis', metin: `Oyun başlıyor. Grup akşam vakti ${ekle(this.yer().ad, 'de')}. Mekânı, içerideki kişileri ve havadaki küçük bir gerginliği anlat, görev verme. Zar isteme.` }); });
  }
  dinlen(pid) {
    const k = this.kayit, y = this.yer(); if (k.savas || k.bekleyen) return { hata: 'Şimdi uyunacak zaman değil.' };
    if (y.dusmanlar.length) return { hata: 'Düşman başınızdayken uyunmaz.' };
    return this.kilitle(async () => {
      const r = tohumlu(`${k.tohum}|uyku|${k.sayac}`); this.zaman(8);
      if (!y.kisiler.length && r.sans(.12 + y.tehdit * .03)) { y.dusmanlar = dusmanSec(r, y, this.seviye(), k.oyuncular.length); this.yaz('usta', `Uykunun ortasında bir çıtırtı. Gözünüzü açtığınızda karşınızda ${y.dusmanlar[0].ad.toLocaleLowerCase('tr')} var.`); this.savasBaslat(); return; }
      for (const p of k.oyuncular) { p.can = p.azami; p.mana = p.azamiMana; p.durum = []; }
      this.yaz('usta', 'Uyuyup uyandınız. Yaralar kapandı, büyü gücü geri geldi. Siz uyurken dünya boş durmadı.');
      const h = this.duyulan(y).filter((q) => q.gun === k.gun).at(-1); if (h) this.yaz('sistem', `Sabahın haberi: ${h.metin}`);
    });
  }

  // ---- savaş ----
  kisiDusman(x) {
    const y = this.yer(); if (!y.kisiler.includes(x)) return;
    const guclu = { komutan: 40, sovalye: 38, kral: 45, muhafiz: 22, parali: 24, buyucu: 26, cadi: 24, casus: 20 }[x.rol] ?? 9 + Math.min(10, y.tehdit * 2);
    y.kisiler = y.kisiler.filter((q) => q !== x);
    y.dusmanlar.push({ id: x.id, kisi: x, rol: x.rol, ad: x.ad, can: guclu, azami: guclu, tohum: x.tohum });
    if (this.kayit.savas) this.kayit.savas.sira.push({ tip: 'd', id: x.id, ini: 0 });
  }
  bilgi(n) { if (n.yaratik) return yaratik(n.yaratik); const g = n.azami; return { zirh: g > 30 ? 16 : g > 19 ? 14 : 11, isabet: g > 30 ? 6 : g > 19 ? 4 : 2, hasar: g > 30 ? '1d10+4' : g > 19 ? '1d8+2' : '1d6', tehdit: g > 30 ? 4 : g > 19 ? 2 : 1, ek: {} }; }
  savasBaslat(ilk) {
    const k = this.kayit, y = this.yer(); if (k.savas || !y.dusmanlar.length) return;
    const sira = [...k.oyuncular.filter((p) => p.can > 0).map((p) => ({ tip: 'o', id: p.id, ini: d(20) + mod(p.nitelik.cev) })), ...y.dusmanlar.map((n) => ({ tip: 'd', id: n.id, ini: d(20) + 1 }))].sort((a, b) => b.ini - a.ini);
    if (!sira.some((s) => s.tip === 'o')) return;
    const bas = sira.findIndex((s) => s.id === ilk); if (bas > 0) sira.unshift(...sira.splice(bas, 1));
    k.savas = { sira, i: 0, tur: 1, bolge: {}, yurudu: false }; k.oneriler = [];
    this.yaz('sistem', 'Dövüş başladı.'); this.olay({ tur: 'savas' });
    if (sira[0].tip === 'd') setTimeout(() => this.dusmanSirasi(), 1500 * this.hiz);
  }
  async dusmanSirasi() { if (this.mesgul) { setTimeout(() => this.dusmanSirasi(), 300); return; } if (this.sirada()?.tip === 'd') await this.kilitle(() => this.dusmanlariOynat()); }
  savasBitir(soz) { this.kayit.savas = null; this.kayit.oneriler = []; for (const p of this.kayit.oyuncular) { p.durum = p.durum.filter((q) => q.ad !== 'savunma'); if (p.can <= 0) { p.can = 1; } } this.yaz('sistem', soz); }
  iyilestir(p, n) { p.can = Math.min(p.azami, Math.max(0, p.can) + n); this.olay({ tur: 'sifa', kime: p.id, miktar: n }); this.yaz('sistem', `${p.ad} ${n} can kazandı.`); }
  yarala(h, n, kimden) {
    h.can = Math.max(0, h.can - n); this.olay({ tur: 'hasar', kime: h.id, miktar: n, oldu: h.can === 0 });
    if (h.can > 0) return;
    const y = this.yer(), k = this.kayit;
    if (!y.dusmanlar.includes(h)) { this.yaz('sistem', `${h.ad} yere yığıldı.`); h.durum = []; return; }
    y.dusmanlar = y.dusmanlar.filter((q) => q !== h); const b = this.bilgi(h);
    if (k.savas) { const s = k.savas, i = s.sira.findIndex((q) => q.id === h.id); if (i >= 0) { s.sira.splice(i, 1); if (i < s.i) s.i--; else if (i === s.i) s.i = (s.i - 1 + s.sira.length) % Math.max(1, s.sira.length); } }
    this.yaz('sistem', h.kisi ? `${h.ad} öldü.` : `${h.ad} düştü.`);
    y.oluler = [...this.oluler(y), { id: h.id, ad: h.ad, insan: !!h.kisi, ...(h.kisi ? { rol: h.rol, kisi: h.kisi } : { yaratik: h.yaratik }), tohum: h.tohum ?? 1, gun: k.gun, kim: kimden?.ad ?? '', nasil: temiz(this.nasil, 120) }].slice(-20); this.tecrube(b.tehdit * 12);
    if (h.kisi) {
      if (y.kisiler.length) { for (const t of y.kisiler) { t.tavir = kis(t.tavir - 25, -100, 100); t.hafiza.push(`${kimden?.ad ?? 'Yabancılar'} gözümün önünde ${ekle(h.ad, 'i')} öldürdü`); } this.haber(`${kimden?.ad ?? 'Yabancılar'}, ${ekle(y.ad, 'de')} ${ekle(h.ad, 'i')} öldürdü.`, 3, -30); }
      y.notlar.push(`${h.ad} burada öldü.`);
    } else if (kimden && this.hiz >= 0 && b.tehdit >= 4) this.haber(`${kimden.ad} ve yanındakiler ${ekle(y.ad, 'de')} ${h.ad.toLocaleLowerCase('tr')} devirmiş.`, 2, 12);
  }
  hamle(pid, h) {
    const k = this.kayit, p = this.oyuncu(pid);
    if (!k.savas || !p) return { hata: 'Dövüş yok.' };
    if (k.bekleyen) return { hata: 'Önce bekleyen zar atılsın.' };
    if (this.sirada()?.id !== pid) return { hata: 'Sıra sende değil.' };
    const y = this.yer(), hedef = y.dusmanlar.find((n) => n.id === h.hedef) ?? y.dusmanlar[0], b = BUYULER[h.buyu], dost = this.oyuncu(h.hedef) ?? p;
    if (h.tip === 'buyu') { if (!b || !sinif(p.sinif).buyu.includes(h.buyu)) return { hata: 'Bu büyüyü bilmiyorsun.' }; if (p.mana < b.bedel) return { hata: 'Büyü gücün bitti, dinlenmen lazım.' }; }
    if (h.tip === 'iksir' && !p.esya.includes('Şifa iksiri')) return { hata: 'İksirin kalmadı.' };
    if (!['saldir', 'buyu', 'iksir', 'savun', 'kac'].includes(h.tip)) return { hata: 'Böyle bir hamle yok.' };
    if (h.tip === 'saldir') { const u = this.yanas(p, hedef, false); if (u) return { hata: u }; }
    const yer = yerEtkisi(this.bolge(p), this.bolge(hedef), h.tip === 'buyu' || uzakMi(p));
    return this.kilitle(async () => {
      const sn = sinif(p.sinif), us = ustalik(p.seviye), am = mod(p.nitelik[sn.ana]);
      if (h.tip === 'saldir') await this.vurus(p, hedef, am + us, `${sn.silah[1]}+${Math.max(0, am) + Math.floor(p.seviye / 2)}`, this.bilgi(hedef).zirh, sn.silah[0], undefined, yer);
      else if (h.tip === 'buyu') {
        p.mana -= b.bedel;
        if (b.tur === 'sifa') { const z = zarAt(b.zar); this.olay({ tur: 'buyu', kim: p.id, kime: [dost.id], renk: b.renk, ad: b.ad }); await this.sure(900); this.yaz('sistem', `${p.ad}: ${b.ad}.`); this.iyilestir(dost, z.toplam + Math.max(0, am)); }
        else if (b.tur === 'alan') { const yakin = y.dusmanlar.filter((n) => this.bolge(n) === this.bolge(hedef)), z = zarAt(`${2 + Math.floor(p.seviye / 3)}d6`); this.olay({ tur: 'buyu', kim: p.id, kime: yakin.map((n) => n.id), renk: b.renk, ad: b.ad }); await this.sure(1000); this.yaz('sistem', `${p.ad}: ${b.ad}, oradaki herkese ${z.toplam}.`); for (const n of yakin) this.yarala(n, z.toplam, p); }
        else await this.vurus(p, hedef, am + us, `${b.zar}+${Math.max(0, am)}`, h.buyu === 'avci' ? 0 : this.bilgi(hedef).zirh, b.ad, b.renk, yer);
      } else if (h.tip === 'iksir') { p.esya.splice(p.esya.indexOf('Şifa iksiri'), 1); this.yaz('sistem', `${p.ad} iksiri ${dost === p ? 'dikti' : ekle(dost.ad, 'e') + ' içirdi'}.`); this.iyilestir(dost, zarAt('2d6+2').toplam); }
      else if (h.tip === 'savun') { p.durum = p.durum.filter((q) => q.ad !== 'savunma'); p.durum.push({ ad: 'savunma', tur: 1 }); this.yaz('sistem', `${p.ad} savunmaya geçti.`); }
      else if (h.tip === 'kac') {
        const z = d(20), t = z + mod(p.nitelik.cev), zor = 9 + Math.max(...y.dusmanlar.map((n) => this.bilgi(n).tehdit)); this.olay({ tur: 'zar', kim: p.id, yuz: 20, zarlar: [z], ek: mod(p.nitelik.cev), toplam: t, hedef: zor, basari: t >= zor, etiket: 'Kaçış' }); await this.sure(2600);
        if (t >= zor) { this.savasBitir('Hepiniz tabanları yağladınız.'); const e = this.ozet(k.konum), r = tohumlu(kimlik(3)); { const n = r.sec(komsuKareler(e.x, e.y)); k.konum = yerId(n.x, n.y); } this.kesfet(k.konum); this.yer().dusmanlar = []; this.yer().gorulduGun ??= k.gun; this.zaman(2); this.yaz('usta', `Soluk soluğa durduğunuz yer: ${this.yer().ad}. Arkanızdan gelen yok, şimdilik.`); return; }
        this.yaz('sistem', 'Kaçış yolu kapandı.');
      }
      await this.sonraki();
    });
  }
  async vurus(p, h, isabet, hasar, zirh, ad, renk, yer = { ek: 0, zirh: 0 }) {
    const sn = sinif(p.sinif), ekler = [{ ad: NITELIKLER.find((n) => n[0] === sn.ana)[1], deger: mod(p.nitelik[sn.ana]) }, { ad: 'Ustalık', deger: ustalik(p.seviye) }, ...(yer.ek ? [{ ad: yer.ad, deger: yer.ek }] : [])];
    isabet += yer.ek; if (zirh) zirh += yer.zirh;
    const z = d(20), t = z + isabet, tuttu = z === 20 || (z !== 1 && t >= zirh);
    this.olay({ tur: 'zar', kim: p.id, yuz: 20, zarlar: [z], ek: isabet, ekler, toplam: t, hedef: zirh, basari: tuttu, sonuc: z === 20 ? 'kusursuz' : z === 1 ? 'felaket' : tuttu ? 'basari' : 'basarisiz', etiket: `${ad}: ${h.ad}` }); await this.sure(2400);
    this.olay({ tur: 'vurus', kimden: p.id, kime: h.id, tuttu, renk }); await this.sure(450);
    if (!tuttu) { this.yaz('zar', `${ad}: ${t}, gereken ${zirh}. Iskaladı.`, p.ad); return; }
    const a = zarAt(hasar), n = a.toplam + (z === 20 ? zarAt(hasar.split('+')[0]).toplam : 0);
    this.yaz('zar', `${ad}: ${t}, gereken ${zirh}. ${z === 20 ? 'Kritik! ' : ''}${n} hasar.`, p.ad); this.yarala(h, n, p);
  }
  async sonraki() {
    const k = this.kayit; if (!k.savas) return;
    if (this.bittiMi()) return;
    this.ilerle(); this.duyur(); await this.dusmanlariOynat();
  }
  bittiMi() {
    const k = this.kayit, y = this.yer();
    if (!y.dusmanlar.length) { this.savasBitir('Dövüş bitti, ayaktasınız.'); return true; }
    if (k.oyuncular.every((p) => p.can <= 0)) {
      this.savasBitir('Hepiniz yere serildiniz.'); for (const p of k.oyuncular) { p.altin = Math.floor(p.altin / 2); p.can = Math.max(1, Math.floor(p.azami / 3)); p.durum = []; }
      const kazanan = y.dusmanlar[0].ad; this.zaman(20); k.konum = '0,0'; y.dusmanlar = y.dusmanlar.filter((n) => !n.kisi);
      this.yaz('usta', `Gözünüzü Son Ocak Hanı'nda açıyorsunuz. Biri sizi yolda bulup getirmiş, keselerinizin yarısı yok. ${kazanan} hâlâ orada bir yerde.`); return true;
    }
    return false;
  }
  ilerle() { const s = this.kayit.savas; s.yurudu = false; for (let n = 0; n < s.sira.length + 1; n++) { s.i++; if (s.i >= s.sira.length) { s.i = 0; s.tur++; } const q = s.sira[s.i]; if (q.tip === 'd' || this.oyuncu(q.id)?.can > 0) break; } this.turBasi(); }
  turBasi() {
    const q = this.sirada(), p = q?.tip === 'o' && this.oyuncu(q.id); if (!p) return;
    p.durum = p.durum.filter((s) => s.ad !== 'savunma');
    for (const s of p.durum) { const n = d(4); s.tur--; this.yaz('sistem', `${p.ad} ${s.ad === 'zehirli' ? 'zehirden' : 'yanıktan'} ${n} hasar aldı.`); this.yarala(p, Math.min(n, Math.max(0, p.can - 1))); if (p.can <= 1) break; }
    p.durum = p.durum.filter((s) => s.tur > 0);
  }
  async dusmanlariOynat() {
    const k = this.kayit;
    for (let guv = 0; guv < 40 && k.savas && this.sirada()?.tip === 'd' && !this.kapali; guv++) {
      const y = this.yer(), n = y.dusmanlar.find((q) => q.id === this.sirada().id);
      if (n) {
        const b = this.bilgi(n), ayakta = k.oyuncular.filter((p) => p.can > 0); if (!ayakta.length) { this.bittiMi(); return; }
        await this.sure(700);
        if (b.ek?.oz === 'iyiles' && n.can < n.azami) n.can = Math.min(n.azami, n.can + 3);
        // Önce yanındakine, yoksa yetişebildiğine vurur; kimseye yetişemezse yaklaşır
        const uzak = uzakMi(n), ben = this.bolge(n), dip = ayakta.filter((p) => this.bolge(p) === ben), yet = ayakta.filter((p) => uzak || komsuMu(ben, this.bolge(p))), l = !uzak && dip.length ? dip : yet;
        if (!l.length) { k.savas.bolge[n.id] = 'orta'; this.yaz('sistem', `${n.ad} yaklaşıyor.`); this.duyur(); await this.sure(700); this.ilerle(); this.duyur(); continue; }
        const h = l[d(l.length) - 1]; if (!uzak && this.bolge(h) !== ben) { k.savas.bolge[n.id] = this.bolge(h); this.duyur(); await this.sure(600); }
        const yer = yerEtkisi(this.bolge(n), this.bolge(h), uzak), z = d(20), zirh = h.zirh + yer.zirh - yer.ek + (h.durum.some((q) => q.ad === 'savunma') ? 4 : 0), tuttu = z === 20 || (z !== 1 && z + b.isabet >= zirh);
        this.olay({ tur: 'vurus', kimden: n.id, kime: h.id, tuttu }); await this.sure(500);
        if (tuttu) {
          const v = zarAt(b.hasar).toplam + (z === 20 ? zarAt(b.hasar.split('+')[0]).toplam : 0);
          this.yaz('sistem', `${n.ad}, ${ekle(h.ad, 'e')} vurdu: ${v} hasar${z === 20 ? ', kritik' : ''}.`); this.yarala(h, v);
          const oz = b.ek?.oz; if ((oz === 'zehir' || oz === 'yanik') && h.can > 0 && d(20) > 12) { const a = oz === 'zehir' ? 'zehirli' : 'yanıyor'; if (!h.durum.some((q) => q.ad === a)) { h.durum.push({ ad: a, tur: 2 }); this.yaz('sistem', `${h.ad} ${oz === 'zehir' ? 'zehirlendi' : 'tutuştu'}.`); } }
        } else this.yaz('sistem', `${n.ad}, ${ekle(h.ad, 'i')} ıskaladı.`);
        this.duyur(); await this.sure(500);
      }
      if (this.bittiMi()) return;
      this.ilerle(); this.duyur();
    }
  }
}
