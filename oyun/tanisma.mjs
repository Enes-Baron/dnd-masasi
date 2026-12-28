// Tanışılmayan kişinin adı görünmez, tarifi görünür. Saf işlevler: masaya bağlamak çağıranın işi.
// kisi: { id, ad, rol, is?, tohum, tarif?, tanindi? }
import { rol, ROLLER } from '../web/ortak/katalog.mjs';
import { rolGorunus, TENLER, SACLAR, AK_SACLAR } from '../web/ortak/gorunus.mjs';
import { tohumlu } from '../web/ortak/tohum.mjs';
import { katla, sozcukler } from './niyet.mjs';

const kucuk = (s) => String(s ?? '').toLocaleLowerCase('tr');
const buyuk = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

// bilgi.mjs'teki IS_ADI dışa açık değil: modeli başka rolden alan meslekler
const IS_ADI = { terzi: 'terzi', sarac: 'saraç', marangoz: 'marangoz', nalbant: 'nalbant', kuyumcu: 'kuyumcu', mumcu: 'mumcu', kasap: 'kasap', muhtar: 'muhtar' };
export const tarifTemel = (k) => IS_ADI[k.is] ?? kucuk(rol(k.rol)?.ad ?? 'yabancı');

// ---------------------------------------------------------------- tarif
const SAC_ADI = Object.fromEntries([...SACLAR, ...AK_SACLAR].map((c, i) => [c, ['kara', 'koyu kahve', 'kumral', 'kestane', 'sarı', 'kızıl', 'kır', 'ak', 'kır'][i]]));
const HAL = ['sessiz', 'dalgın', 'telaşlı', 'somurtkan', 'güler yüzlü', 'yorgun', 'aceleci', 'dik duruşlu', 'çatık kaşlı', 'uykulu', 'düşünceli', 'tedirgin', 'ağırbaşlı', 'asık suratlı'];
// Sıfatların cümledeki sırası: "uzun boylu kadın", "esmer kır sakallı"
const SIRA = ['boy', 'yapi', 'yas', 'cins', 'ten', 'sac', 'sakal'];

// Modelde gerçekten görünenler, belirginlik katına göre: [[tür, sıfat], ...] x 3
function sifatlar(k) {
  const q = rol(k.rol) ?? rol('koylu'), g = rolGorunus(k.rol, k.tohum), bas = q.bas;
  const kapali = ['kapuson', 'esarp', 'baslik'].includes(bas), sapkali = !!bas && !['tac', 'gozluk', 'bandana'].includes(bas);
  const renk = SAC_ADI[g.sac], uzun = ['uzun', 'orgu', 'atkuyrugu'].includes(g.sacTip);
  const belirgin = [], orta = [], zayif = [];
  if (g.sakal) { belirgin.push(['sakal', `${renk} sakallı`]); orta.push(['sakal', g.sakal > 1 ? 'uzun sakallı' : 'sakallı']); }
  else if (g.biyik) orta.push(['sakal', `${renk} bıyıklı`]);
  if (g.sacTip !== 'kel' && !kapali && (bas !== 'migfer' || uzun)) {
    belirgin.push(['sac', `${renk} saçlı`]);
    const bicim = { uzun: 'uzun saçlı', orgu: 'örgülü saçlı', atkuyrugu: 'at kuyruklu', kabarik: bas === 'migfer' ? null : 'kabarık saçlı',
      topuz: sapkali ? null : 'topuz saçlı', daginik: sapkali ? null : 'dağınık saçlı', kisa: sapkali ? null : 'kısa saçlı' }[g.sacTip];
    if (bicim) orta.push(['sac', bicim]);
  }
  if (g.sacTip === 'kel' && !sapkali && bas !== 'bandana') orta.push(['sac', 'kel']);
  if (g.kadin && q.id !== 'nine') orta.push(['cins', 'kadın']);
  if (g.yasli && !['nine', 'dede', 'cocuk'].includes(q.id)) orta.push(['yas', 'yaşlı']);
  const ten = TENLER.indexOf(g.ten);
  if (ten < 2) zayif.push(['ten', 'açık tenli']); else if (ten > 3) zayif.push(['ten', 'esmer']);
  if (q.id !== 'cocuk' && g.boy > 1.025) zayif.push(['boy', 'uzun boylu']); else if (q.id !== 'cocuk' && g.boy < .975) zayif.push(['boy', 'kısa boylu']);
  if (!q.ek.kas && g.kas > 1.04) zayif.push(['yapi', 'iri yarı']); else if (!q.ek.kas && g.kas < .97) zayif.push(['yapi', 'ince yapılı']);
  return { katlar: [belirgin, orta, zayif], kadin: g.kadin };
}

export function tarifVer(kisi, buradakiler = [], tohum = '') {
  const temel = tarifTemel(kisi), digerleri = buradakiler.filter((x) => x !== kisi && (x.id === undefined || x.id !== kisi.id));
  const alinan = new Set(digerleri.map((x) => kucuk(x.tarif)).filter(Boolean)), ayni = digerleri.filter((x) => tarifTemel(x) === temel);
  if (!ayni.length && !alinan.has(temel)) return temel;

  const r = tohumlu(`tarif|${tohum}|${kisi.id}`);
  const karistir = (l) => l.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const benim = sifatlar(kisi), otekiler = ayni.map(sifatlar);
  const onda = new Set(otekiler.flatMap((o) => o.katlar.flat().map((x) => x[1])));
  const katlar = benim.katlar.map((k) => [...k]);
  if (!benim.kadin && kisi.rol !== 'dede' && otekiler.some((o) => o.kadin)) katlar[2].push(['cins', 'erkek']);
  const hepsi = katlar.flatMap(karistir);
  const ciftler = hepsi.flatMap((a, i) => hepsi.slice(i + 1).filter((b) => b[0] !== a[0]).map((b) => [a, b].sort((x, y) => SIRA.indexOf(x[0]) - SIRA.indexOf(y[0]))));
  const haller = karistir(HAL);
  function* adaylar() {
    for (const [, s] of hepsi) if (!onda.has(s)) yield s;
    for (const [a, b] of ciftler) if (!otekiler.some((o) => [a, b].every((x) => o.katlar.flat().some((y) => y[1] === x[1])))) yield `${a[1]} ${b[1]}`;
    yield* haller;
    for (const h of haller) for (const [, s] of hepsi) yield `${h} ${s}`;
    for (const h of haller) for (const i of haller) if (h !== i) yield `${h}, ${i}`;
  }
  for (const s of adaylar()) if (!alinan.has(`${s} ${temel}`)) return `${s} ${temel}`;
  return temel;
}

// ---------------------------------------------------------------- Türkçe ek
const UNLU = 'aeıioöuü', SERT = 'fstkçşhp';
const duz = (s) => s.replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const DORTLU = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' };

// Özel ada gelmiş eki cins ada uydurur: ("hancı", "in") -> "hancının"
function ekUydur(tarif, ek) {
  let e = kucuk(ek).replace(/^y(?=[aeıiuü]|l[ae]|[dm][ıiuü]|s[ae]|ken)/, '').replace(/^n(?=[ıiuü]n)/, '');
  let govde = tarif;
  const d = duz(tarif), son = d.at(-1), unluBiter = UNLU.includes(son), unluyle = UNLU.includes(e[0]);
  if (d.endsWith('üyesi') && (unluyle || /^[dt][ae]/.test(e))) e = `n${e.replace(/^t/, 'd')}`; // tamlama: "üyesine"
  else if (unluBiter) {
    if (/^[ıiuü]n(?!c)/.test(e)) e = `n${e}`;
    else if (unluyle || /^(l[ae](?!r)|[dt][ıiuü](?!r)|m[ıiuü]ş|s[ae]|ken)/.test(e)) e = `y${e}`;
  } else if (unluyle && [...d].filter((c) => UNLU.includes(c)).length > 1) {
    govde = tarif.replace(/k$/, 'ğ').replace(/p$/, 'b').replace(/ç$/, 'c').replace(/nt$/, 'nd');
  }
  if ('dtcç'.includes(e[0])) e = (SERT.includes(son) ? { d: 't', t: 't', c: 'ç', ç: 'ç' } : { d: 'd', t: 'd', c: 'c', ç: 'c' })[e[0]] + e.slice(1);
  let once = [...d].filter((c) => UNLU.includes(c)).at(-1) ?? 'a', sonuc = '';
  for (let i = 0; i < e.length; i++) {
    let c = e[i];
    if (UNLU.includes(c)) {
      const sabit = (c === 'i' && e[i - 1] === 'k') || (c === 'e' && e.slice(i - 1, i + 2) === 'ken') || 'oö'.includes(c);
      if (!sabit) c = 'ae'.includes(c) ? ('aıou'.includes(once) ? 'a' : 'e') : DORTLU[once];
      once = c;
    }
    sonuc += c;
  }
  return govde + sonuc;
}

// ---------------------------------------------------------------- adlar
// Adın başındaki unvan ön ad sayılmaz: "Yaşlı Selma" -> "Selma"
const UNVAN = new Set([...ROLLER.flatMap((r) => kucuk(r.ad).split(' ')), ...Object.values(IS_ADI),
  'usta', 'yaşlı', 'genç', 'küçük', 'koca', 'kara', 'deli', 'topal', 'kör', 'sir', 'bey', 'hanım', 'ağa', 'baba', 'ana', 'teyze', 'amca', 'dayı', 'hala', 'abla', 'kardeş', 'molla', 'hoca']);
const onAd = (ad) => ad.split(/\s+/).find((p) => p.length > 1 && !UNVAN.has(kucuk(p)));
const kacir = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const secenek = (adlar) => [...adlar].sort((a, b) => b.length - a.length).map(kacir).join('|');
const CUMLE_BASI = /(^|[.!?…\n])["'“”‘’«»()[\]*_\s—–-]*$|:\s*["'“‘«]$/;

// Gizlenecek kimse yoksa null, yoksa metin -> metin
function gizleyici(kisiler) {
  const ad = new Map();
  for (const k of kisiler) {
    if (k.tanindi || !k.ad) continue;
    const tarif = k.tarif || tarifTemel(k);
    for (const a of [k.ad.trim(), onAd(k.ad.trim())]) if (a && !ad.has(a)) ad.set(a, tarif);
  }
  if (!ad.size) return null;
  // Tanınan kişinin adı olduğu gibi kalır; aynı ön adı paylaşıyorlarsa ön ad da
  for (const k of kisiler) if (k.tanindi && k.ad) for (const a of [k.ad.trim(), onAd(k.ad.trim())]) if (a) ad.set(a, null);
  const govde = `(?<![\\p{L}\\p{N}])(${secenek(ad.keys())})(?![\\p{L}\\p{N}])(?:['’](\\p{L}+))?`;
  const var_ = new RegExp(govde, 'u'), hepsi = new RegExp(govde, 'gu');
  return (metin) => {
    if (!var_.test(metin)) return metin;
    let sonuc = '', son = 0;
    for (const m of metin.matchAll(hepsi)) {
      const tarif = ad.get(m[1]); if (!tarif) continue;
      sonuc += metin.slice(son, m.index); son = m.index + m[0].length;
      // "Hancı Kâmer" -> "hancı hancı" olmasın: öndeki unvanı tarif yutar
      const sozler = tarif.split(' ');
      let kes = 0;
      for (let i = 0; i < sozler.length && !kes; i++) {
        const q = `${sozler.slice(i).join(' ')} `, kuyruk = sonuc.slice(-q.length);
        if (kucuk(kuyruk) === q && !/\p{L}/u.test(sonuc.at(-q.length - 1) ?? '')) kes = q.length;
      }
      if (kes) sonuc = sonuc.slice(0, -kes);
      const yeni = m[2] ? ekUydur(tarif, m[2]) : tarif;
      sonuc += CUMLE_BASI.test(sonuc.slice(-24)) ? buyuk(yeni) : yeni;
    }
    return sonuc + metin.slice(son);
  };
}

export const adGizle = (metin, kisiler) => gizleyici(kisiler)?.(String(metin)) ?? metin;

export function nesneGizle(deger, kisiler, atla = ['id', 'tohum', 'eylem', 'soz']) {
  const f = gizleyici(kisiler); if (!f) return deger;
  const atlanan = new Set(atla);
  const gez = (v) => {
    if (typeof v === 'string') return f(v);
    if (Array.isArray(v)) return v.map(gez);
    if (!v || typeof v !== 'object' || (Object.getPrototypeOf(v) !== Object.prototype && Object.getPrototypeOf(v) !== null)) return v;
    const o = {};
    for (const k of Object.keys(v)) o[k] = atlanan.has(k) ? v[k] : gez(v[k]);
    return o;
  };
  return gez(deger);
}

export function adiGecenler(metin, kisiler) {
  const ad = new Map();
  const ekle = (a, id) => { if (a) (ad.get(a) ?? ad.set(a, new Set()).get(a)).add(id); };
  for (const k of kisiler) if (k.ad) { const tam = duz(k.ad.trim()); ekle(tam, k.id); ekle(onAd(tam), k.id); }
  if (!ad.size) return [];
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${secenek(ad.keys())})(?:['’]\\p{L}+|[ıiuü]n|y?[ae]|[dt][ae]n?|y?l[ae])?(?![\\p{L}\\p{N}])`, 'gu');
  const bulunan = new Set();
  for (const m of duz(String(metin)).matchAll(re)) for (const id of ad.get(m[1])) bulunan.add(id);
  return [...bulunan];
}

// ---------------------------------------------------------------- oyuncunun yazısı
const YUMUSAK = { k: 'g', p: 'b', t: 'd' };
// Katlanmış sözcük, tarifin son sözcüğünün ekli hali mi
function ekliMi(w, s) {
  const unlu = /[aeiou]$/.test(s);
  if (w.startsWith(s)) {
    const re = s === 'uyesi' ? /^(n[aei]|nin|nd[ae]n?|yl[ae]|ydi)?$/
      : unlu ? /^(l[ae]r)?(y[aeiu]|n[iu]n(ki)?|[dt][ae](n|ki)?|y?l[ae]|y?d[iu]r?)?$/
        : /^(l[ae]r)?([aeiu]|[iu]n(ki)?|[dt][ae](n|ki)?|l[ae]|[dt][iu]r?)?$/;
    if (re.test(w.slice(s.length))) return true;
  }
  const y = YUMUSAK[s.at(-1)];
  return !!y && w.startsWith(s.slice(0, -1) + y) && /^([aeiu]|[iu]n(ki)?)$/.test(w.slice(s.length));
}

export function tarifleBul(metin, kisiler) {
  const t = sozcukler(String(metin).replace(/['’]/g, ''));
  let en = 0, bulunan = [];
  for (const k of kisiler) {
    const s = sozcukler(k.tarif); if (!s.length || s.length < en) continue;
    const uyar = t.some((_, i) => s.every((x, j) => (t[i + j] !== undefined) && (j < s.length - 1 ? t[i + j] === x : ekliMi(t[i + j], x))));
    if (!uyar) continue;
    if (s.length > en) { en = s.length; bulunan = []; }
    bulunan.push(k);
  }
  return bulunan.length === 1 ? bulunan[0] : null;
}

const ADINI_SOR = [
  /\b(adin|ismin|adiniz|isminiz) (ne|nedir|neydi|neymis)\b/,
  /\b(adini|ismini|adinizi|isminizi) (\S+ ){0,2}?(sor|ogren|soyle|bagisla|bahset)/,
  /\bkimsin(iz)?\b/, /\bsen kim\b/, /\bsiz kimsiniz\b/,
  /\bsana (ne|nasil) (derler|diyeyim|diyelim|hitap)/, /\bkim oldugunu (sor|ogren)/,
  /\bkendi(ni|nizi) tanit/, /\btanisalim\b/,
];
export function adiniSorar(metin) {
  const t = katla(metin).replace(/[^a-z0-9]+/g, ' ').trim();
  return ADINI_SOR.some((re) => re.test(t));
}
