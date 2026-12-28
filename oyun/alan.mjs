// Dövüş alanı ve zar dökümü: kim nerede, uzaktan mı vuruyor, hangi bonus nereden geliyor. Hepsi saf fonksiyon.
import { NITELIKLER, sinif, mod } from '../web/ortak/katalog.mjs';
import { bolgeler } from '../web/ortak/bolge.mjs';
import { ustalik } from './kurallar.mjs';
import { sozcukler, katla } from './niyet.mjs';

const UZAK_YARATIK = /okcu|saman|buyucu|cadi|tukur/, UZAK_ROL = ['buyucu', 'cadi', 'avci', 'iz'], UZAK_BUYULU = ['yay', 'arbalet', 'sapan'];
export const uzakMi = (x) => (x.sinif ? UZAK_BUYULU.some((s) => katla(sinif(x.sinif).silah[0]).includes(s)) : UZAK_YARATIK.test(x.yaratik ?? '') || UZAK_ROL.includes(x.rol));
export const ilkBolge = (x) => (x.sinif ? 'sol' : uzakMi(x) ? 'arka' : 'orta');

// Uzaktan vuruşta yerin etkisi: yüksekten iyi vurulur, siperdeki zor vurulur, dibindeki adama nişan zor alınır
export function yerEtkisi(kimden, kime, uzak) {
  const l = bolgeler({}), tur = (b) => l.find((q) => q.id === b)?.tur; if (!uzak) return { ek: 0, zirh: 0 };
  if (kimden === kime) return { ek: -2, zirh: 0, ad: 'Burun buruna' };
  const y = tur(kimden) === 'yuksek'; return { ek: y ? 2 : 0, zirh: tur(kime) === 'siper' ? 2 : 0, ad: y ? 'Yüksekten' : '' };
}

// Etiketin işe yaradığı alanlar; listede olmayan etiket kendi sözcüğü geçince işler
const ALAN = [
  ['korsan denizci kaptan balikci tayfa gemici', 'gemi tekne deniz yuz ip dugum yelken liman kurek balik halat iskele'],
  ['hirsiz yankesici kacakci dolandirici sokak', 'cal kilit gizli sessiz kandir yalan cep sakla kac takip maymuncuk'],
  ['asker savasci muhafiz parali komutan gladyator', 'emir nobet zirh kilic savun saldir vur kalkan duzen'],
  ['avci izci orman coban ciftci', 'iz hayvan orman tuzak av kosar bitki pusu at koyun'],
  ['bilgin katip ogrenci buyucu simyaci okumus', 'oku kitap yazi buyu incele arastir tarih rune iksir cevir'],
  ['soylu elci tuccar ozan sarkici dansci guzel', 'ikna konus pazarlik sarki soyle selam yalvar ov dans anlat'],
  ['rahip kesis inancli sifaci hekim', 'dua iyiles yara tedavi kutsa merhem lanet ruh'],
  ['guclu iri demirci madenci hamal', 'kaldir kir it cek tasi zorla kapi demir'],
  ['cevik akrobat hizli kivrak kedi', 'atla tirman kos sicra kac denge zipla'],
];
export function etiketTutar(etiketler, eylem) {
  const s = sozcukler(eylem), var_ = (k) => s.some((q) => (k.length < 4 ? q === k || (q.startsWith(k) && q.length <= k.length + 4) : q.startsWith(k)));
  return (etiketler ?? []).find((e) => { const t = sozcukler(e); return t.some((q) => q.length > 3 && var_(q.slice(0, 5))) || ALAN.some(([kim, is]) => kim.split(' ').some((q) => t.some((w) => w.startsWith(q))) && is.split(' ').some(var_)); }) ?? null;
}

// Bekleyen zara döküm ekler: [{ad, deger}], toplam ek ve başarı ihtimali
export function zarDokumu(p, b, yer = null) {
  const sn = sinif(p.sinif), ekler = [{ ad: NITELIKLER.find((n) => n[0] === b.beceri)[1], deger: mod(p.nitelik[b.beceri]) }, sn.ana === b.beceri ? { ad: 'Ustalık', deger: ustalik(p.seviye) } : { ad: 'Tecrübe', deger: 1 }];
  const e = b.vurus ? null : etiketTutar(p.etiketler, b.eylem); if (e) ekler.push({ ad: e, deger: 2 });
  if (yer?.ek) ekler.push({ ad: yer.ad, deger: yer.ek });
  for (const q of p.durum ?? []) if (q.ek && (q.yer !== 'vurus' || (b.vurus && !b.vurus.buyu))) ekler.push({ ad: q.ad[0].toLocaleUpperCase('tr') + q.ad.slice(1), deger: q.ek });
  const ek = ekler.reduce((a, q) => a + q.deger, 0); let n = 0;
  for (let z = 1; z <= 20; z++) if (tuttuMu(sonucOku(z, z + ek, b.zorluk, !b.vurus && !b.bedelsiz))) n++;
  return { ...b, ekler, ek, sans: n * 5 };
}
// Az farkla kaçan zar "oldu ama bedeli var" sayılır; vuruşta öyle bir ara yok
export const sonucOku = (dogal, toplam, zorluk, bedel = true) => (dogal === 20 ? 'kusursuz' : dogal === 1 ? 'felaket' : toplam >= zorluk ? 'basari' : bedel && zorluk - toplam <= 3 ? 'bedelli' : 'basarisiz');
export const tuttuMu = (s) => s === 'kusursuz' || s === 'basari' || s === 'bedelli';

// "masanın arkasına geçerim" gibi sözden bölge okur
const GIT = /^(gec|kos|tirman|cik|saklan|siper|atla|cekil|sigin|yuru|kay|firla|siz|in[ae]?r|dal|yaklas|gider)/;
const KOK = { arka: 'cati dam ust yuksek tepe merdiven sur guverte sirt cikinti kaya duvar', sag: 'siper saklan masa ard arka sandik fici dikit sutun araba tezgah', sol: 'ocak kuyu kapi iskele gecit kemer dere', orta: 'orta meydan acik avlu rihtim' };
export function bolgeOku(metin, yer) {
  const s = sozcukler(metin); if (!s.some((q) => GIT.test(q))) return null;
  const say = (id, ad) => { const a = sozcukler(ad).filter((q) => q.length > 2).map((q) => q.slice(0, 4)), k = KOK[id].split(' '); return s.reduce((t, q) => t + (a.some((w) => q.startsWith(w)) ? 2 : 0) + (k.some((w) => q.startsWith(w)) ? 1 : 0), 0); };
  const l = bolgeler(yer).map((b) => [say(b.id, b.ad), b]).sort((a, b) => b[0] - a[0]);
  if (!l[0][0]) return null;
  return { bolge: l[0][1], yalniz: s.length <= 6 && !s.some((q) => /[iu]p$/.test(q) || q === 've') };
}
