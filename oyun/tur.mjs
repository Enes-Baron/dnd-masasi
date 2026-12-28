// Tur: yazılan işin zarını ve hedef sayısını belirler, 1 ile 20'nin gerçek sonucunu iş türüne göre seçip uygular.
import { sinif } from '../web/ortak/katalog.mjs';
import { katla, sozcukler, riskOku, niyetOku } from './niyet.mjs';
import { d, zarAt } from './kurallar.mjs';
import { ekle } from './dil.mjs';

const ciplak = (s) => sozcukler(String(s ?? '').replace(/"[^"]*"|“[^”]*”|«[^»]*»/g, ' '));
const OLUMSUZ = /(m[iu]yor|m[ae]m$|m[ae]yiz$|m[ae]den$)/;
const CILGIN = /\b(uc(ar(im|iz|ak)|uyorum|uyoruz|up|mak)|isinlan\w*|gorunmez ol\w*|zamani? (durdur|geri|dondur)\w*|(ay|gunes|yildiz)(i|a|lari|lara) (cek|in|cik|git|kopar|yut|sondur|patlat)\w*|dag(i|lari) (kaldir|yut|devir|tasi|yik)\w*|ejderhaya don\w*|tanri(ya|yi)? (ol|cagir|don)\w*|olumsuz ol\w*|dunyayi (yok|yik|yut|durdur|kaldir|patlat)\w*|(kaleyi|sehri|hani|ejderhayi) (yut|kaldir|sirtla|cebime)\w*)\b/;
// [desen, iş, nitelik, zorluk, zar satırındaki söz]
const BILINEN = [
  [/^(ikna|yalvar|pazarlik|etkile|flort|rica)/, 'soz', 'kar', 12, 'Sözü geçecek mi'],
  [/^(maymuncuk|kilid|kilit)/, 'gizli', 'cev', 14, 'Kilit pes edecek mi'],
  [/^(arar|ariyor|arayip|arayac|arastir|incele|inceli|kurcal|yokla|yokluyor|esel)/, 'ara', 'bil', 11, 'Gözden kaçanı bulabilecek mi'],
  [/^(iyilestir|tedavi|pansuman)/, 'sifa', 'bil', 12, 'Eli yarayı tanıyor mu'],
  [/^(atla(r|y|d|m)|zipla|sicra|hopla|yuz(er|uyor|up)|dengede)/, 'beden', 'cev', 12, 'Ayağını sağlam basacak mı'],
  [/^(kaldir(ir|iy|ip)|kir(ar|iy|ip)|devir(ir|iy|ip)|zorlar|zorluyor|yik(ar|iy|ip)|parcal|cek(er|iy|ip)|omuzla|ittir|iter|itiyor|itip|sirtla)/, 'beden', 'guc', 13, 'Gücü yetecek mi'],
  [/^(dans|sarki|turku|lavta)/, 'soz', 'kar', 11, 'Beğendirebilecek mi'],
];
const KUCUK = /^(otur|kalk|ic(er|iy|ip|ec)|ye(r|riz|rim|yip|mek)$|yiyor|bak|izl|bekl|yuru|git|gid|gel(ir|iy|ip)|gir(er|iy|ip)|cik(ar|iy|ip)|selam|gulums|gul(er|uy|up)|konus|sohbet|sor(ar|uy|up)|soyle|soylu|anlat|ver(ir|iy|ip|ec)|al(ir|iy|ip|ac)|od(er|uy|ey)|uzat|uzan|ac(ar|iy|ip)|kapa|yak(ar|iy|ip)|dinl|temizl|giy|tak(ar|iy|ip)|hazirl|yaz(ar|iy|ip)|oku(r|y)|topla|uyu|salla|yasla|dolas|gez(er|iy|ip)|kos(ar|uy|up)|yaklas|don(er|uy|up)|dur(ur|uy|up)|der(im|iz)?$|diyor|deyip|tesekkur|ismarla|doldur|koy(ar|uy|up)|birak|tut(ar|uy|up)|goster|cagir|seslen|sus(ar|uy|up)|dusun|ugra|takip|kur(ar|uy|up)|pisir|bagl|sev(er|iy|ip)|oksa|sil(er|iy|ip)|egil|dizl|coker|cokuyor|cokup|dua|yikan|say(ar|iy|ip)|yardim|ed(er|iy|ip)|ol(ur|uy|up)|yap(ar|iy|ip)|gec(er|iy|ip)|devam|isit|satin|sat(ar|iy|ip)|bul(us|un)|tanis|merhaba|dinlen)/;
const ISIM = /^(yarim|sahip|kitap|garip|kulup|bizim|benim|senin|birim|serum|adam)$/;
const eylemMi = (w, son) => w.length > 3 && !ISIM.test(w) && (/(r[iu][mz]|yor(um|uz)?|[iu]p|[ae]r[ae]k|[ae]y[iu]m|[ae]l[iu]m|[ae]c[ae]g[iu][mz]|d[iu][mk])$/.test(w) || (son && /[aeiu]r$/.test(w)));
const TEHDIT = /\b(oldur\w*|gebert\w*|keserim|pisman|yoksa|acimam\w*|son (uyari|sans)\w*|dayak|kafani|canini \w+|kemiklerini|tehdit\w*|yakarim|elimde kal\w*)\b/;
const IKNA = /\b(lutfen|ne olur|nolur|rica|yalvar\w*|yardim et\w*|izin ver\w*|birak(in)? \w*|indirim\w*|ucuz\w*|anlas(alim|ma\w*)|bize katil\w*|benimle gel\w*|guven\w*|soz veriyor\w*|yemin\w*|ikna\w*|ver (bana|sunu|onu)|bana ver\w*|teklif\w*|karsilig\w*|inan bana|bana inan\w*)\b/;

// ---- fiil okuma: emir, mastar, geniş ve şimdiki zaman. Zar kuralıdır, kayıt sürümüne bakmaz ----
// ağız ekleri: soracam, gidecem, bakcam, konuşucam, diyom, soruyoz
const EK = '(y?[aeiu]?c[ae](m|z|n)|y?[iu]?yo(m|z|n)|y?(in|iniz|un|unuz|sin|sun|ayim|eyim|alim|elim|acagim|ecegim|acagiz|ecegiz|acak|ecek|up|ip)|mak|mek|maya|meye|mayi|meyi|y?[aeiu]?r(im|iz|um|uz)?|[iu]?yor(um|uz|sun)?)?';
const cek = (kokler) => new RegExp(`^(${kokler})${EK}$`);
const GUNDELIK = cek('konus|sor|bak|gor|oku|ist[ei]?|goster|birak|dinl[ei]?|bul|al|ver|soyl[eiu]?|seslen|anlat|bekl[ei]?|otur|gi[td]|gel|don|yuru|yonel|uzaklas|dile|di|de|kalk|gir|cik|gec|dur|yaklas|selaml[ai]?|gulums[ei]?|tut|koy|ac|kapa|kapat|yak|giy|tak|uyu|yaz|ode|uzat|ic|ye|yi|dolas|gez|kos|sus|dusun|ugra|cagir|doldur|topla|temizl[ei]?|dinlen|ilerl[ei]?|yollan|var|ulas|in|karsil[ai]?|tanis|uyan|kestir|gul');
const BECERI = [
  [cek('kir|kaldir|devir|devr|yik|parcal[ai]?|sirtl[ai]?|omuzl[ai]?|ittir|it|surukl[ei]?|kopar|zorl[ai]?|cek|buk'), 'beden', 'guc', 13, 'Gücü yetecek mi'],
  [cek('tirman|atl[ai]?|zipl[ai]?|sicr[ai]?|hopl[ai]?|yuz'), 'beden', 'cev', 12, 'Ayağını sağlam basacak mı'],
  [cek('ara|ari|incel[ei]?|yokl[ai]?|arastir|kurcal[ai]?|esel[ei]?'), 'ara', 'bil', 11, 'Gözden kaçanı bulabilecek mi'],
  [cek('tekmel[ei]?|tekme'), 'beden', 'guc', 13, 'Gücü yetecek mi'],
  [cek('dov'), 'beden', 'guc', 13, 'Karşısındakine gücü yetecek mi'],
  [cek('avl[ai]?|koval[ai]?'), 'beden', 'cev', 12, 'Yetişebilecek mi'],
  [cek('iyilestir'), 'sifa', 'bil', 12, 'Eli yarayı tanıyor mu'],
];
const DOLGU = /^(simdi|hemen|artik|once|sonra|biraz|lutfen|bari|bakalim|be|ya|bir)$/;
const CALGILI = /^(kapi|zil|can|sarki|turku|ezgi|melodi|muzik|saz|lavta|ud|udu|davul|flut|kaval|islik)/;
const SORU = /^(ne|neler|neyi|neyin|nedir|neden|nicin|niye|naber|napi\w*|nere\w*|nerde\w*|nasil\w*|kim|kimi|kime|kimin|kimde|kimden|kimle|kimsin\w*|kimdir|kac|kaca|hangi\w*|m[iu](yim|yum|yiz|yuz|sin|sun|siniz|sunuz|dir|dur)?)$/;
const CAL = cek('al'), AT = cek('at|firlat'), KAC = cek('kac'), ZORLA = cek('ac|sok|gir|kir|it|cek|al|kapat'), EDIM = cek('et|ed'), CIKIS = cek('cik'), KUR = cek('kur');
const BIRININ_SEYI = /^(kese|cuzdan|para|altin|altinlar|anahtar)(sini|sunu|ini|ni|larini)$/;
const TIRMANILIR = /^(agaca|catiya|duvara|dama|kayaya|kayaliga|direge|surlara|yamaca|bacaya)$/;
// Ana fiil son sözcüktür; "kırmak istiyorum" gibilerde bir önceki mastar. null: tanınmadı
function anaFiil(t) {
  const l = t.filter((w) => !DOLGU.test(w)); if (!l.length) return { kucuk: true };
  let bas = l.at(-1); const once = l.at(-2) ?? '', duz = l.join(' ');
  if (/\b(izin|izni|indirim|yardim)\w*( \w+){0,2} ist\w*$/.test(duz)) return { q: ['soz', 'kar', 12, 'Sözü geçecek mi'] };
  if (/^(ist[ei]|calis|dene|basl[ai])/.test(bas) && /m[ae]([ky]|g[ae])[aeiu]?$/.test(once)) bas = once;
  if (/^cal(in|ayim|alim)?$/.test(bas) && !l.some((w) => CALGILI.test(w))) return { q: ['gizli', 'cev', 14, 'Eli yakalanmadan iş görecek mi'] };
  if (CAL.test(bas) && (l.includes('cebinden') || l.some((w) => BIRININ_SEYI.test(w)))) return { q: ['gizli', 'cev', 14, 'Eli yakalanmadan iş görecek mi'] };
  if (l.includes('zorla') && ZORLA.test(bas)) return { q: ['beden', 'guc', 13, 'Gücü yetecek mi'] };
  if ((/^kamp/.test(l.at(-2) ?? '') && KUR.test(bas)) || (/^basl/.test(bas) && l.some((w) => /^(kamp|hazirli)/.test(w))) || (AT.test(bas) && l.some((w) => /^adim/.test(w))) || /^(selam|merhaba)/.test(l[0])) return { kucuk: true };
  if (CIKIS.test(bas) && l.some((w) => TIRMANILIR.test(w))) return { q: ['beden', 'cev', 12, 'Tutunabilecek mi'] };
  if (AT.test(bas) && l.some((w) => /^(tas|tasi|ok|mizrak|bicak|balta)$/.test(w))) return { q: ['beden', 'cev', 12, 'İsabet ettirebilecek mi'] };
  if (KAC.test(bas) && (bas !== 'kac' || l.length === 1 || /[dt][ae]n$/.test(once))) return { q: ['beden', 'cev', 12, 'Yakayı kurtarabilecek mi'] };
  if (EDIM.test(bas) && once === 'kontrol') return { q: ['ara', 'bil', 11, 'Gözden kaçanı bulabilecek mi'] };
  for (const w of [bas, ...l.filter((x) => /[iu]p$/.test(x))]) for (const [re, ...q] of BECERI) if (re.test(w)) return { q };
  if (EDIM.test(bas) && /^(tesekkur|devam|kabul|veda|sohbet|selam|tamam|red|itiraz|dua|merak|ozur|af|davet)$/.test(once)) return { kucuk: true };
  return GUNDELIK.test(bas) || l.some((w) => SORU.test(w)) ? { kucuk: true } : null;
}

// {yuz:20|10, is, beceri, zorluk, neden, kaynak}. Tanınmayan iş reddedilmez, 20'lik zara gider.
export function isBelirle({ eylem = '', soz = '' }, muhatap = false) {
  const s = ciplak(eylem), t = s.filter((w) => !OLUMSUZ.test(w)), duz = s.join(' '), y20 = (is, beceri, zorluk, neden, kaynak = 'eylem') => ({ yuz: 20, is, beceri, zorluk, neden, kaynak });
  let kucuk = null;
  if (s.length) {
    if (t.some((w) => /^pusu/.test(w))) return y20('pusu', 'cev', 13, 'Pusu fark edilmeden kurulacak mı');
    if (CILGIN.test(duz)) return y20('cilgin', 'bil', 22, 'Olacak iş mi bu');
    const n = niyetOku(eylem); if (n.dirilt) return y20('dirilt', 'bil', 20, 'Ölüyü geri çağırabilecek mi');
    const r = riskOku(eylem); if (r) return y20(r.beceri === 'kar' ? 'soz' : r.beceri === 'guc' || /^Tutun/.test(r.neden) ? 'beden' : 'gizli', r.beceri, r.zorluk, r.neden);
    if (/\biz(i|ini|leri|lerini)? (sur|takip)/.test(duz)) return y20('ara', 'bil', 12, 'İzi kaybetmeden sürebilecek mi');
    for (const [re, ...q] of BILINEN) if (t.some((w) => re.test(w))) return y20(...q);
    if (n.buyu) return y20('buyu', 'zek', 14, 'Büyüyü tutabilecek mi');
    const y = anaFiil(t);
    if (y?.q) return y20(...y.q);
    const fiil = s.filter((w, i) => eylemMi(w, i === s.length - 1));
    if (!y?.kucuk && (fiil.length ? !fiil.every((w) => KUCUK.test(w)) : !s.some((w) => KUCUK.test(w)))) return y20('genel', 'bil', 11, 'Becerebilecek mi');
    kucuk = { yuz: 10, is: 'kucuk', neden: 'Şans zarı', kaynak: 'eylem' };
  }
  const u = katla(soz).replace(/[^a-z0-9]+/g, ' ');
  if (muhatap && TEHDIT.test(u)) return y20('soz', 'kar', 13, 'Gözünü korkutabilecek mi', 'soz');
  if (muhatap && IKNA.test(u)) return y20('soz', 'kar', 12, 'Sözü geçecek mi', 'soz');
  return kucuk ?? { yuz: 10, is: 'kucuk', neden: 'Şans zarı', kaynak: 'soz' };
}

// Gizlilik karşı tarafın en dikkatlisine karşı atılır; karanlık saklar, çok göz, ağır zırh ve yük ele verir
const DIKKAT = { muhafiz: 5, casus: 5, avci: 5, iz: 5, komutan: 4, parali: 4, sovalye: 4, hirsiz: 4, tahsildar: 3 };
export function gizliZorluk(m, p) {
  const y = m.yer(), saat = m.kayit.saat, goz = [...y.kisiler.map((x) => (DIKKAT[x.rol] ?? 1) + (x.huy === 'şüpheci' ? 2 : 0)), ...y.dusmanlar.map((n) => Math.min(6, 1 + m.bilgi(n).tehdit))];
  const ek = [[Math.max(0, ...goz), 'dikkatli göz'], [saat >= 20 || saat < 6 ? -3 : 0, 'karanlık'], [Math.min(3, Math.floor(Math.max(0, goz.length - 1) / 2)), 'kalabalık'], [sinif(p.sinif).zirh >= 15 ? 2 : 0, 'ağır zırh'], [p.esya.length > 16 ? 2 : p.esya.length > 10 ? 1 : 0, 'yük'], [Math.min(4, (y.tetikte ?? 0) * 2), 'tetikteler']].filter(([n]) => n);
  return { zorluk: Math.max(6, Math.min(22, 10 + ek.reduce((a, [n]) => a + n, 0))), sebep: ek.map(([n, ad]) => `${ad} ${n > 0 ? '+' : ''}${n}`) };
}

// ---- 1 ve 20 ----
const kis = (v) => Math.max(-100, Math.min(100, v)), AGIR = ['Uzun kılıç', 'Çifte hançer', 'Asa', 'Topuz', 'Uzun yay', 'İnce kılıç'];
const durumEkle = (p, q) => { p.durum = [...p.durum.filter((x) => x.ad !== q.ad), q]; };
const kisiOf = (m, h) => { const l = m.yer().kisiler; return l.find((x) => x.id === (h.zar?.hedef ?? h.hedef)) ?? l[0]; };
const tavir = (x, n, neden) => { x.tavir = kis(x.tavir + n); x.hafiza = [...x.hafiza, neden].slice(-10); };
const kirik = (p) => p.durum.some((q) => q.ad === 'silahı çatlak');
const dostlar = (m, p) => m.kayit.oyuncular.filter((q) => q !== p && q.can > 0 && (!m.kayit.savas || m.bolge(q) === m.bolge(p)));
const digerDusman = (m, h) => m.yer().dusmanlar.filter((n) => n.id !== h.zar?.vurus?.hedef);
function bilgiSec(m, p) {
  const k = m.kayit, bilinmeyen = Object.keys(k.bilinen).flatMap((id) => { const y = m.ozet(id); return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => `${y.x + a},${y.y + b}`); }).filter((id) => !k.bilinen[id]), id = bilinmeyen[d(Math.max(1, bilinmeyen.length)) - 1];
  if (!id) return null; k.bilinen[id] = 1; const y = m.ozet(id), soz = `${y.ad} diye bir yer var, haritada işaretli.`; p.hakkinda = [...p.hakkinda, soz].slice(-20); return soz;
}
// Her satır: [uygun mu, uygula -> ustaya giden tek cümle]
const yara = [() => true, (m, p) => { const n = d(6); m.yarala(p, n); return `${p.ad} kendini incitti${p.can <= 0 ? ' ve yere yığıldı' : ''}.`; }];
const dusur = [(m, p) => p.esya.some((e) => !AGIR.includes(e)), (m, p) => { const l = p.esya.filter((e) => !AGIR.includes(e)), e = l[d(l.length) - 1]; p.esya.splice(p.esya.indexOf(e), 1); return `${ekle(p.ad, 'in')} şu eşyası kırılıp kullanılmaz oldu: ${e}.`; }];
const sacil = [(m, p) => p.altin > 0, (m, p) => { const n = Math.min(p.altin, d(8) + 2); p.altin -= n; return `${ekle(p.ad, 'in')} kesesinden ${n} altın saçılıp kayboldu.`; }];
const gurultu = [() => true, (m, p) => { const y = m.yer(); y.tetikte = Math.min(3, (y.tetikte ?? 0) + 1); return `${p.ad} gürültü çıkardı, buradaki herkes artık tetikte.`; }];
const gucen = [(m) => m.yer().kisiler.length > 0, (m, p, h) => { const x = kisiOf(m, h); tavir(x, -30, `${p.ad} beni herkesin önünde küçük düşürdü`); return `${x.ad} fena gücendi, bunu unutmayacak.`; }];
const yanlisHedef = [(m, p, h) => dostlar(m, p).length > 0 || m.yer().kisiler.length > 0, (m, p, h) => {
  const l = dostlar(m, p); if (l.length) { const x = l[d(l.length) - 1], n = d(6); m.yarala(x, n); return `Darbe yanlış hedefe, yoldaşı ${ekle(x.ad, 'e')} geldi.`; }
  const x = kisiOf(m, {}); tavir(x, -35, `${ekle(p.ad, 'in')} savurduğu darbe bana geldi`); return `Darbe yanlış hedefe, kenarda duran ${ekle(x.ad, 'e')} geldi. Yaralandı ve öfkeli.`;
}];
const KOTU = {
  vurus: [[(m, p) => !kirik(p), (m, p) => { durumEkle(p, { ad: 'silahı çatlak', ek: -2, yer: 'vurus' }); return `${ekle(p.ad, 'in')} silahı çatladı, dinlenip onarana kadar kötü vuracak.`; }], yanlisHedef, yara],
  buyu: [[(m, p) => p.mana > 0, (m, p) => { p.mana--; m.yarala(p, d(4)); return `Büyü geri tepti, ${ekle(p.ad, 'in')} gücünü ve canını yaktı.`; }], yanlisHedef, yara],
  gizli: [gucen, dusur, gurultu], soz: [gucen, gurultu], beden: [yara, dusur], ara: [sacil, dusur, gurultu], sifa: [dusur, sacil], genel: [yara, dusur, gurultu],
  kucuk: [[(m, p) => p.altin > 0, (m, p) => { const n = Math.min(p.altin, d(3)); p.altin -= n; return `${p.ad} farkında olmadan ${n} altın düşürdü.`; }], [(m) => m.yer().kisiler.length > 0, (m, p, h) => { const x = kisiOf(m, h); tavir(x, -5, `${p.ad} sakarlık edip üstümü başımı batırdı`); return `Ufak bir aksilik oldu, ${x.ad} buna bozuldu.`; }], gurultu],
};
const hiz = [() => true, (m, p) => { durumEkle(p, { ad: 'havaya girdi', ek: 2, tek: true }); return `${p.ad} havaya girdi, sıradaki zarı daha iyi olacak.`; }];
const ogren = [(m) => Object.keys(m.kayit.bilinen).length > 0, (m, p) => { const s = bilgiSec(m, p); return s ? `Fazladan bir şey öğrendi: ${s}` : hiz[1](m, p); }];
const bagla = [(m) => m.yer().kisiler.length > 0, (m, p, h) => { const x = kisiOf(m, h); tavir(x, 25, `${ekle(p.ad, 'in')} sözü içime işledi`); return `${x.ad} ona gönülden ısındı.`; }];
const bul = [() => true, (m, p) => { const n = d(10) + 5; p.altin += n; return `Üstüne bir de ${n} altın buldu.`; }];
const sersem = [(m, p, h) => m.yer().dusmanlar.some((n) => n.id === h.zar?.vurus?.hedef), (m, p, h) => { const x = m.yer().dusmanlar.find((n) => n.id === h.zar.vurus.hedef); x.sersem = true; return `${x.ad} sersemledi, sıradaki hamlesini kaçıracak.`; }];
const bedava = [(m, p, h) => digerDusman(m, h).length > 0, (m, p, h) => { const l = digerDusman(m, h), x = l[d(l.length) - 1], n = zarAt(sinif(p.sinif).silah[1]).toplam; m.yarala(x, n, p); return `Aynı hızla bir bedava hamle daha yaptı, ${x.ad} ${x.can ? 'yaralandı' : 'öldü'}.`; }];
const IYI = {
  vurus: [sersem, bedava, hiz], buyu: [sersem, bedava, hiz], gizli: [bul, ogren], soz: [bagla, ogren], beden: [hiz], ara: [bul, ogren], sifa: [hiz], genel: [hiz, ogren],
  kucuk: [[(m) => m.yer().kisiler.length > 0, (m, p, h) => { const x = kisiOf(m, h); tavir(x, 8, `${p.ad} ile hoş bir an yaşadık`); return `Hoş bir tesadüf oldu, ${x.ad} ona biraz ısındı.`; }], [() => true, (m, p) => { const n = d(4); p.altin += n; return `Hoş bir tesadüf: yerde ${n} altın buldu.`; }], ogren],
};
export function etki(m, p, h, iyi) {
  const l = (iyi ? IYI : KOTU), adaylar = (l[h.zar?.is] ?? l.genel).filter(([uygun]) => uygun(m, p, h)); if (!adaylar.length) return '';
  const s = adaylar[d(adaylar.length) - 1][1](m, p, h); m.yaz('sistem', s, null, { etki: iyi ? 'iyi' : 'kotu' }); return s;
}
// Düşman da 1 atar
export function dusmanFelaketi(m, n) {
  const l = m.yer().dusmanlar.filter((q) => q !== n && m.bolge(q) === m.bolge(n)), z = d(l.length ? 3 : 2);
  let s; if (z === 1) { n.sersem = true; s = `${n.ad} dengesini yitirdi, sıradaki hamlesini kaçıracak.`; }
  else { const x = z === 2 ? n : l[d(l.length) - 1], v = d(6); s = x === n ? `${n.ad} kendini yaraladı.` : `${n.ad} yanlışlıkla ${ekle(x.ad, 'i')} vurdu.`; m.yarala(x, v); }
  m.yaz('sistem', s, null, { etki: 'iyi' }); return s;
}
