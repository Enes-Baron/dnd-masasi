// Yazıyla yolculuk (yaşayan dünya): "Vade Kuyu'ya git" haritadan gidişe çevrilir. Yalnız hedefi okur, taşımaz.
import { sozcukler } from './niyet.mjs';
import { yerId, uzaklik } from './dunya.mjs';
import { bolgeler } from '../web/ortak/bolge.mjs';
import { ekle } from './dil.mjs';

const YURU = /^(git|gidin|gidiniz|gitsek|gitsem|(gid(elim|eyim|erim|eriz|iyorum|iyoruz|ecegim|ecegiz))|git(mek|meye)|don(un|elim|eyim|uyorum|uyoruz|erim|eriz|ecegim|ecegiz|mek|meye)?|(yuru|yonel)(yun|yelim|yeyim|yorum|yoruz|rum|ruz|yecegim|yecegiz|mek|meye|yorum)?|yonel(in|elim|eyim|iyorum|iyoruz|irim|mek|meye)|ilerl(e|eyin|eyelim|eyeyim|iyorum|iyoruz|erim|emek)|yollan(alim|ayim|iyorum|iyoruz|irim)?|(ulas|var)(alim|ayim|iyorum|iyoruz))$/;
// gir, koş, uğra, var ve ağız ekleri (gidicem, gidiyom, dönüyoz)
const YURU_EK = /^((gir|kos|ugra)(y?(in|un|elim|alim|eyim|ayim|[iu]yorum|[iu]yoruz|yorum|yoruz|[ae]rim|[ae]riz|[ae]cegim|[ae]cegiz|acagim|acagiz|mek|mak|meye|maya))?|var|(gid|gir|kos|don|var|ugra|yuru)y?([aeiu]?c[ae][mz]|[iu]?yo[mz]))$/;
// hedefsiz ayrılma: nereye olduğu belli değil
const EMIR = '(in|un|iniz|unuz|y?alim|y?elim|y?ayim|y?eyim|[iu]?yorum|[iu]?yoruz|[iu]?yom|[iu]rim|erim|eriz|y?[ae]cegim|y?[ae]c[ae]m|y?[ae]cagim|mak|mek)?';
const AYRIL = new RegExp(`^((buradan|burdan) ((ayril|uzaklas|cik)${EMIR}|git|gid(in|elim|eyim|iyorum|iyoruz|iyom|erim|ecegim|ecem|icem))|(ileri )?ilerl(e|eyin|eyelim|eyeyim|iyorum|iyoruz|iyom|erim|eyecegim|eyecem)|devam( (et|ed${EMIR}))?)$`);
const GERI = /^((geri|geriye)|(geldig(im|imiz)|onceki) (yere|yoldan)( geri)?) (don|git|gid|yuru)\w*$/;
const CIK = /^(cik|koyul|dus)(un|alim|elim|ayim|eyim|uyorum|uyoruz|uluyorum|uluyoruz|arim|erim|mak|mek)?$/;
const ARA_HAL = /^(gidip|donup|yuruyup|yonelip|ilerleyip)$/;
const KONUSMA = /^(sor|anlat|soyle|ogren|de$|dusun|oku|yaz)/;
const DOLGU = /^(simdi|hemen|artik|bakalim|be|ya|hadi|haydi|lutfen)$/;
const HAL = /^(ya|ye|a|e|na|ne)$/;
const YONELME = /^(dogru|tarafina|koyune)$/;
const TUR = { hana: 'han', koye: 'koy', kasabaya: 'kasaba', sehre: 'sehir', kaleye: 'kale', kampa: 'kamp', limana: 'liman', madene: 'maden', tapinaga: 'tapinak', kuleye: 'kule', magaraya: 'magara', harabeye: 'harabe' };
const YON = { dogu: 'doğu', guneydogu: 'güneydoğu', guneybati: 'güneybatı', bati: 'batı', kuzeybati: 'kuzeybatı', kuzeydogu: 'kuzeydoğu' };
const UZAK = 8;

// Yer adı metinde varılacak yer olarak geçiyor mu; geçtiği son sıra
function adYeri(t, ad, fiil) {
  const a = sozcukler(ad), son = a.pop(); let bulunan = -1;
  for (let i = 0; i + a.length < t.length; i++) {
    if (!a.every((w, j) => t[i + j] === w)) continue;
    const j = i + a.length, w = t[j];
    if (w === son ? HAL.test(t[j + 1] ?? '') || YONELME.test(t[j + 1] ?? '') || j + 1 === fiil : w.startsWith(son) && HAL.test(w.slice(son.length))) bulunan = i;
  }
  return bulunan;
}

// null: yolculuk değil · {id}: oraya gidiliyor · {belirsiz}: yola çıkmak istiyor ama nereye belli değil
export function yolOku(m, metin) {
  const acik = String(metin ?? '').replace(/"[^"]*"|“[^”]*”|«[^»]*»/g, ' '), t = sozcukler(acik);
  if (!t.length || acik.includes('?') || t.some((w) => /^m[iu](yim|yum|yiz|yuz|sin|sun)?$/.test(w) || /^(giden\w*|yanina|pesinden|pesine)$/.test(w))) return null;
  let fiil = t.length - 1; while (fiil > 0 && DOLGU.test(t[fiil])) fiil--;
  let bas = t[fiil];
  if (/^(ist[ei]|calis|karar)/.test(bas) && !/m[ie]yor/.test(bas) && /m[ae]([ky]|g[ae])[aeiu]?$/.test(t[fiil - 1] ?? '')) bas = t[--fiil];
  const yalin = t.filter((w) => !DOLGU.test(w)).join(' ');
  if (AYRIL.test(yalin)) return { belirsiz: true };
  const duz = t.slice(0, fiil + 1).join(' '), devam = /\b(yol(a|uma|umuza)?|ilerlemeye|yurumeye) devam( (et|edin|edelim|ediyorum|ediyoruz|ederim|ederiz|edeyim))?$/.test(duz);
  const yola = CIK.test(bas) && t.includes('yola'), araHal = t.some((w) => ARA_HAL.test(w)) && !KONUSMA.test(bas) && !/m[ae](m|yiz)?$|m[iu]yor/.test(bas);
  if (!devam && !yola && !araHal && !YURU.test(bas) && !YURU_EK.test(bas)) return null;
  if (bas === 'var' && !/[ae]$/.test(t[fiil - 1] ?? '')) return null;      // "yol var" gidiş değil

  const k = m.kayit, y = m.yer(), komsu = m.komsular();
  const sec = (idler) => idler.map((id) => [id, adYeri(t, m.ozet(id).ad, fiil)]).filter(([, i]) => i >= 0).sort((a, b) => b[1] - a[1] || m.ozet(b[0]).ad.length - m.ozet(a[0]).ad.length)[0]?.[0];
  let id = sec([...new Set([...Object.keys(k.bilinen), ...komsu.map((q) => q.id)])]);
  id ??= kisaAd(t, m, Object.keys(k.bilinen));
  if (id) return id === k.konum ? null : { id };

  const tur = t.map((w) => TUR[w]).find(Boolean);
  if (tur) {
    if (y.tur === tur || bolgeler(y).some((b) => sozcukler(b.ad).some((w) => TUR[`${w}a`] === tur || TUR[`${w}e`] === tur))) return null;
    const l = Object.keys(k.bilinen).map((q) => ({ ...m.ozet(q), bil: k.bilinen[q] })).filter((q) => q.tur === tur && q.id !== k.konum)
      .sort((a, b) => b.bil - a.bil || uzaklik(a, y) - uzaklik(b, y));
    return l.length ? { id: l[0].id } : null;
  }
  const yon = t.map((w, i) => YON[w.replace(/(ya|ye)$/, '')] && (/(ya|ye)$/.test(w) || HAL.test(t[i + 1] ?? '') || /^(dogru|yonune|yonunde|tarafina)$/.test(t[i + 1] ?? '')) ? YON[w.replace(/(ya|ye)$/, '')] : null).find(Boolean);
  if (yon) { const q = komsu.find((n) => n.yon === yon); if (q) return { id: q.id }; }

  // adı söylenen ama bilinmeyen uzak yer: haritadan gidişin hatasını versin
  if (t.some((w) => HAL.test(w) || /(ya|ye|na|ne)$/.test(w))) {
    const uzak = []; for (let a = -UZAK; a <= UZAK; a++) for (let b = -UZAK; b <= UZAK; b++) uzak.push(yerId(y.x + a, y.y + b));
    id = sec(uzak.filter((q) => q !== k.konum));
    if (id) return { id };
  }
  if (devam || yola || GERI.test(yalin) || /\b((bir|baska|yakin|uzak) yere|yakindaki (\w+ )?yer\w*|ileriye|kuzeye|guneye)\b/.test(duz)) return { belirsiz: true };
  return null;
}

// "Bozambar'a dön": adın ilk sözcüğü tek bir bilinen yere uyuyorsa
function kisaAd(t, m, idler) {
  const l = idler.filter((id) => {
    const a = sozcukler(m.ozet(id).ad), w0 = a[0];
    return a.length > 1 && t.some((w, i) => (w === w0 && HAL.test(t[i + 1] ?? '')) || (w.startsWith(w0) && HAL.test(w.slice(w0.length))));
  });
  return l.length === 1 ? l[0] : undefined;
}

// "Vade Kuyu'ya git": köy adı tamlama değildir, ek son sözcüğe göre gelir
export function gitOnerisi(q) {
  const i = q.ad.lastIndexOf(' ');
  return `${q.tur === 'koy' && i > 0 ? q.ad.slice(0, i + 1) + ekle(q.ad.slice(i + 1), 'e') : ekle(q.ad, 'e')} git`;
}
