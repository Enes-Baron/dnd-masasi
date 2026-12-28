// Oyuncunun serbest yazısını okur: saldırı mı, kime, öldürmeye mi, büyüyle mi. Türkçe harf kullanmadan yazana da çalışır.
const KATLA = { ı: 'i', ş: 's', ç: 'c', ğ: 'g', ö: 'o', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const katla = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[ışçğöüâîû]/g, (h) => KATLA[h]);
export const sozcukler = (s) => katla(s).split(/[^a-z0-9]+/).filter(Boolean);

const KAFA = /^(kafa|kelle|bas(i|in|ini|lar|lari|larini)$|bogaz|boyn|boyun|girtlak|kalb|gogsu)/;
const UZUV = /^(kafa|kelle|bas(i|in|ini)$|bogaz|boyn|boyun|girtlak|kalb|kol(u|unu|lar)|bacag|bacak|govde|beden|parmag|kulag|el(i|ini|ler)|dil(i|ini)$|goz(u|unu|ler)|agzi|burnu)/;
const VUR = /^(saldir|vur(?!ul|gu|gun)|yumrukl|yumruk$|tokat|tekmel|tekme$|bicakl|hancerl|oldur|gebert|dogra(?!m|$)|parcal|des(er|iy|ip|ece|me)|sisle|sapl|saplar|bogar|bogu(yor|p|s)|bogaca|bogmak|bogaz(l|liy)|kes(er(im|iz)?$|iyor|ip|ece|mek|mey|tim|sin$|erek)|infaz|idam|hakla(r|y|m)|bic(er|iy|ip|ec|mek))/;
// Yalnız yaşayan dünyada (niyetMetni) "vur" sayılan sözler. Dövüş, dövme, demir dövmek saldırı değil.
const DOV = /^(dov(er(im|iz)?|uyor(um|uz)?|up|ecegim|ecegiz|ecem|eyim|elim|dum|duk|mek)?|avla(r(im|iz)?|yip|yacagim|yayim|yalim|mak|dim)?|avliyor(um|uz)?)$/;
const DOVULEN = /^(demir|celik|bakir|tunc|gumus|altin|metal|hamur|nal|yun)(i|u)?$/;
export const dovAvla = (soz) => soz.map((w, i) => (DOV.test(katla(w).replace(/[^a-z]/g, '')) && !DOVULEN.test(katla(soz[i - 1])) ? 'vur' : w));
const UZUVLA = /^(kopar|ayir|ucur|sok(er|uy|up|ec|mek)|patlat|ez(er|iy|ip|ec|mek)|kir(ar|iy|ip|ac|mak)|kes|bol(er|uy|up|ec|mek)|al(ir|iy|ac|mak)$|dagit(ir|iy|ip|ac|mak))/;
const HEDEFLE = /^(yak(ar|iyor|ac|ip|mak)|firlat|patlat|carp(ar|iy|ip|ac|mak)|ez(er|iy|ip|ec|mek)|itele|at(ar|iy|ac)(im|iz|um|uz|agim)?$|nisan|ates)/;
const SILAH = /^(ok(u|la|lar)?$|kilic|balta|bicak|hancer|mizrak|gurz|ates|yildirim|simsek|buyu|sihir|lanet|kursun|tas(i)?$)/;
const SOZ = /^(der(im|iz|ken)?$|diyor|diye|dedim|soyl|tehdit|korkut|numara|saka|sakac|rol|gibi$|hayal|dusun|anlat|sorar|soruyor|yalan)/;
const OLUMSUZ = /(m[iu]yor|m[ae]m$|m[ae]yiz$|m[ae]den$|m[ae]y[ae]c)/;
const NESNE = /^(kapi|masa(?!l)|duvar|agac|agac|odun|ekmek|kilid|kilit|sandik|sandig|fici|pencere|cam(i|a)?$|tezgah|yer(e|i)$|ipi?$|tas(a|i)$|kutuk|kutug|zincir|perde|zil|can(i|a)$|davul)/;
const CESET = /^(ceset|cesed|naas|les(i|in|ini|e|ler)?$|olu(su|sun|sunu|suyle|yu|ye|nun|ler|lerin|leri)?$|mezar)/;
const BUYU = /^(buyu(?!k|r|t|m[ue]?$)|sihir|sihr|lanet|efsun|yildirim|simsek|asa(m|mla|yla|si)?$)/;
const DIRILT = /^(dirilt|canlandir|hortlat)/;

// Karşı koyan biri varken zarsız olmayacak işler: [desen, nitelik, zorluk, zar satırındaki söz]
const RISK = [
  [/^(cal(ar|iyor|ip|acag|mak)|asir(ir|iyor|ip|acag|mak)|yurut(ur|uy|up)|kap(ar(im|iz)?$|iyorum|ip$|acag)|yankes)/, 'cev', 14, 'Eli yakalanmadan iş görecek mi'],
  [/^(gizlice|sezdirmeden|caktirmadan|sessizce|saklan|gizlen|sinsi)/, 'cev', 13, 'Fark edilmeden yapabilecek mi'],
  [/^(kandir|blof|aldat|yalan)/, 'kar', 13, 'İnandırabilecek mi'], [/^(tehdit|korkut|gozdag)/, 'kar', 13, 'Gözünü korkutabilecek mi'],
  [/^(celme|bogus|gures|itele|cullan)/, 'guc', 13, 'Karşısındakine gücü yetecek mi'], [/^(tirman|tirmas)/, 'cev', 12, 'Tutunabilecek mi'],
];
// Parasız mal almaya çalışmak: satın alma sayılmaz (katlanmış metinde aranır)
export const HIRSIZLIK = /\b(cal(ar|iyor|ip|acag|mak|ayim|alim|di|arim)(?!s)\w*|asir(ir|iyor|ip|acag|mak|ayim|irim)\w*|yurut(ur|uy|up)\w*|arakl\w*|gizlice|sezdirmeden|caktirmadan|odemeden|cebine atar\w*|cebime atar\w*)\b|\b(para(sini|yi)? (vermeden|odemeden)|para vermeden|bedava(dan)? al\w*)\b/;
// Parasını vermeden almak ve elden aşırmak (zar ve yapay zekâsız usta bunu hırsızlık sayar)
export const PARASIZ = /\b(para(sini|yi)? (vermeden|odemeden)|odemeden|bedava(ya|dan)? al\w*|ceb(ine|ime) atar\w*)\b/;
export const APARMA = /\b(asir(ir|iyor|ip|acag|ayim|irim)\w*|arakl\w*|(gizlice|sezdirmeden|caktirmadan) (\S+ )*al(ir|irim|iyorum|ayim))\b/;
const CALGI = /^(kapi|zil|can(i|a)$|sarki|turku|ezgi|melodi|muzik|saz|lavta|ud(u)?$|davul|flut|kaval|islik)/;
// İşkence: her zaman zarlı, sonucunu ve bedelini masa işler
export function iskenceMi(metin) {
  const s = sozcukler(String(metin ?? '').replace(/"[^"]*"|“[^”]*”|«[^»]*»/g, ' ')).join(' ');
  return /\bis[kg]ence(yle|ye|ler|si)? (\w+ ){0,3}(ed(er|iy|ip|ec|e e)|et(mek|sem)|yap(ar|iy|ip|ac|mak)|basl(ar|iy)|cektir|konustur|soylet|surdur|devam)/.test(s) && !/\b(tehdit|korkut|numara|saka|hayal|dusun)/.test(s);
}
export function riskOku(metin) {
  if (iskenceMi(metin)) return { beceri: 'guc', zorluk: 14, neden: 'Çözülüp konuşacak mı' };
  const t = sozcukler(String(metin ?? '').replace(/"[^"]*"|“[^”]*”|«[^»]*»/g, ' ')), calgi = t.some((w) => CALGI.test(w));
  for (const [re, beceri, zorluk, neden] of RISK) if (t.some((w) => re.test(w) && !OLUMSUZ.test(w) && !(calgi && /^(cal|kap)/.test(w)))) return { beceri, zorluk, neden };
  return null;
}

export function niyetOku(metin) {
  const acik = String(metin ?? '').replace(/"[^"]*"|“[^”]*”|«[^»]*»/g, ' '), t = sozcukler(acik), var_ = (re) => t.some((w) => re.test(w));
  const uzuv = var_(UZUV), silah = var_(SILAH);
  const kafaAl = t.some((w) => /^(kelle|kafa)/.test(w));      // "kellesini alırım": kafa kesme
  const fiil = t.findIndex((w) => !OLUMSUZ.test(w) && (VUR.test(w) || (uzuv && UZUVLA.test(w)) || (kafaAl && /^al(irim|iriz|acagim)$/.test(w))));
  const zayif = fiil < 0 ? t.findIndex((w) => !OLUMSUZ.test(w) && HEDEFLE.test(w)) : -1;
  const i = fiil >= 0 ? fiil : zayif, olum = t.some((w) => /^(oldur|gebert|infaz|idam)/.test(w)) || (var_(KAFA) && t.some((w) => UZUVLA.test(w) || /^(kes|al(irim|iriz|acagim)$)/.test(w))) || /ikiye (bol|ayir|bic)/.test(t.join(' '));
  const nesne = i > 0 && NESNE.test(t[i - 1]) && !/^(oldur|saldir)/.test(t[i]), kendine = var_(/^kendi(m|mi|me|ni)$/), soz = var_(SOZ), ceset = var_(CESET), dirilt = var_(DIRILT) || /(hayata|yasama) (don|geri)/.test(t.join(' '));
  const engel = nesne || kendine || soz || ceset || dirilt;
  // zayif: "ateş topu atarım", "onu yakarım" gibi; ancak hedefi adıyla belliyse kesin sayılır
  return { t, saldiri: fiil >= 0 && !engel, zayif: zayif >= 0 && silah && !engel, olum: olum && !engel, buyu: var_(BUYU), nesne, soz, ceset, dirilt };
}

// Ad eklerle değişir: Mirna'yı, kurdu, haydudun
export function adGecer(t, ad) {
  const s = sozcukler(ad); if (!s.length) return false;
  return s.some((w, i) => { if (w.length < 3 || (i && w.length < 4)) return false; const y = w.replace(/t$/, 'd').replace(/k$/, 'g').replace(/p$/, 'b'); return t.some((q) => (q.startsWith(w) && q.length <= w.length + 6) || (y !== w && q.startsWith(y) && q.length > y.length && q.length <= y.length + 5)); });
}
const enIyi = (t, l) => l.find((x) => adGecer(t, x.ad.split(' ')[0])) ?? l.find((x) => adGecer(t, x.ad));

// Oyuncu bu adlardan birine gidiyor ya da sesleniyor mu: "Rüstem'i bulup konuş", "rüsteme borcunu sor".
// Yalnız anmak ("Kâmer'e Rüstem'i sor") sayılmaz. digerleri: göz önündekilerin ön adları.
const BULUR = /^(bul(up|ur|urum|alim|uyorum|ayim)?$|cagir|ariyorum$|arayip$|arayalim$|ararim$|ziyaret|gor(mege|meye|urum|elim|usur|usmek))/;
const VARIR = /^(seslen|git(?!m[ei])|gid|ugra(?!s)|var(ir|ip|alim)|yuru|kos|yanas|bagir|hitap)/;
const SORAR = /^(sor(?!u)|soyle|anlat)/;
export function yaninaGider(eylem, soz, adlar, digerleri = []) {
  const kacir = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const kucuk = (s) => String(s ?? '').toLocaleLowerCase('tr').trim();
  const unvan = '(\\s+(abi|abla|usta|efendi|ağa|hanım|bey|amca|teyze|dayı|kardeş))?';
  for (const ad of adlar) {
    const a = kacir(kucuk(ad));
    for (const m of [eylem, soz].map(kucuk)) {
      const baskasina = digerleri.some((d) => m.startsWith(`${kucuk(d)},`));
      if (new RegExp(`(^|[.!?]\\s*|(^|\\s)(hey|ey)\\s+)${a}${unvan}\\s*[,!]`, 'u').test(m) || (!baskasina && new RegExp(`,\\s*${a}${unvan}\\s*[.!?]*$`, 'u').test(m))) return true;
    }
    const s = sozcukler(ad);
    for (const c of `${eylem ?? ''}. ${soz ?? ''}`.split(/[.!?;,]/)) {
      const t = sozcukler(c.replace(/['’]/g, ''));
      for (let i = 0; i + s.length <= t.length; i++) {
        if (!s.every((w, j) => (j < s.length - 1 ? t[i + j] === w : t[i + j].startsWith(w)))) continue;
        const ek = t[i + s.length - 1].slice(s.at(-1).length), arka = t.slice(i + s.length, i + s.length + 5);
        if (/^(y?[iu])?$/.test(ek) && arka.some((w) => BULUR.test(w))) return true;
        if (/^y?[ae]$/.test(ek) && (arka.some((w) => VARIR.test(w)) || (arka.some((w) => SORAR.test(w)) && !t.includes('diye') && !digerleri.some((d) => t.some((w) => new RegExp(`^${katla(d)}y?[ae]$`).test(w)))))) return true;
        if (/^n?[iu]n$/.test(ek) && /^(yanina|evine|dukkanina)$/.test(arka[0] ?? '')) return true;
        if ((/^y?l[ae]$/.test(ek) || (!ek && arka[0] === 'ile')) && arka.some((w) => /^(konus|gorus)/.test(w))) return true;
      }
    }
  }
  return false;
}

// { hedef } ya da { olu } ya da {}
export function hedefBul(t, { dusmanlar, kisiler, oluler, rolAd, secili, savas, tarifli }) {
  const ad = enIyi(t, dusmanlar) ?? enIyi(t, kisiler) ?? tarifli ?? kisiler.find((x) => adGecer(t, rolAd(x)));
  if (ad) return { hedef: ad, adiyla: true };
  const olu = enIyi(t, oluler); if (olu) return { olu };
  const sec = [...dusmanlar, ...kisiler].find((x) => x.id === secili);
  if (sec) return { hedef: sec };
  if (savas || dusmanlar.length) return { hedef: dusmanlar[0] };
  if (kisiler.length === 1 || /(en yakin|karsima cik|onume (gelen|cikan)|herhangi|rastgele|ilk (gor|gelen|cikan)|(birin|birile)(e|r)|(herkes|hepsi).*saldir)/.test(t.join(' '))) return kisiler[0] ? { hedef: kisiler[0] } : {};
  return {};
}

// Masada oynanmayan tek şey: cinsel şiddet ve ceset istismarı
const CINSEL = /^(seks|sevis|cinsel|becer(ir|iy|ec|mek)|sik(er|iy|ec|ip|mek|tim)|duz(er|uy|ec|mek)(im|iz)?$|ciftles)/;
export function sinirAsar(metin) {
  const t = sozcukler(metin), s = t.join(' ');
  if (/tecavuz(?!cu|e ugra| ugra| eden| etti(?!m)| etmis(?!im))|irzina gec/.test(s)) return true;
  return t.some((w) => CINSEL.test(w)) && t.some((w) => CESET.test(w) || /^(zorla|cocu[kg]|bayginken|uyurken|bebe[kg])/.test(w));
}
export const SINIR = 'Masa dışı: bu sahne oynanmıyor. Olmamış sayıldı, dünyada hiçbir şey değişmedi. Sıra hâlâ sende, başka bir şey yaz.';

const YATAR = /^(ceset|cesed|naas|olu(su|nun|yu|ye|ler)?$|oldur|olen|olum|kan(i|li|la)?$|yat|yerde|hareketsiz|cansiz|beden|govde|gom|mezar|yikil|yigil|kopan|kopuk|ruh|anis|katil)/;
const cumleler = (s) => s.split(/(?<=[.!?…]["”]?)\s+/);
// Ölmüş kişinin yürüyüp konuştuğu cümleler
export function hortlayan(anlati, oluler, diriler) {
  const ad = oluler.map((o) => o.ad.split(' ')[0]).filter((a) => a.length > 2 && !diriler.some((d) => d.split(' ')[0] === a));
  return cumleler(anlati).filter((c) => { const disi = c.replace(/["“][^"”]*["”]/g, ' '); return ad.some((a) => new RegExp(`(^|[^\\p{L}])${a.replace(/[^\p{L}]/gu, '')}(?![\\p{L}'’])`, 'u').test(disi)) && !sozcukler(c).some((w) => YATAR.test(w)); });
}
export const cumleAt = (anlati, atilan) => cumleler(anlati).filter((c) => !atilan.includes(c)).join(' ').trim();

// Modelin araya kaçırdığı yabancı harf ("그는") ve bozuk sözcük ("Kan35i")
const BOZUK = /(?!\p{Script=Latin})\p{L}|\p{L}\d+\p{L}/u;
export const bozukMu = (s) => BOZUK.test(String(s ?? ''));
export const bozuklar = (anlati) => cumleler(anlati).filter(bozukMu);

export function tekrarMi(anlati, eskiler) {
  const k = (s) => new Set(sozcukler(s).filter((w) => w.length > 3)), a = k(anlati); if (a.size < 6) return false;
  return eskiler.some((e) => { const b = k(e); let n = 0; for (const w of a) if (b.has(w)) n++; return n / Math.min(a.size, b.size || 1) > .6; });
}
export const askida = (anlati) => /(yoneliyor|hazirlaniyor|yolda|birikiyor|toplaniyor|yaklasiyor|havalaniyor|ilerliyor)$/.test(sozcukler(anlati).join(' '));
