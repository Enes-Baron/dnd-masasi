// Masanın hafızası: kayit.hafiza içinde kısa kayıtlar. Ustaya yalnız o anla ilgili en önemli birkaçı gider.
export const HAFIZA_SINIR = 120;
export const ANI_SINIR = 8;
const temiz = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

export function hatirla(kayit, { yer, kim = [], metin, onem = 1, gun = kayit.gun }) {
  const m = temiz(metin, 140); if (!m) return null;
  const l = (kayit.hafiza ??= []), eski = l.findIndex((a) => a.metin === m && a.yer === yer);
  if (eski >= 0) l.splice(eski, 1);
  const a = { gun, yer, kim: (Array.isArray(kim) ? kim : [kim]).map((x) => temiz(x, 40)).filter(Boolean).slice(0, 6), metin: m, onem: Math.max(1, Math.min(3, Math.round(+onem) || 1)) };
  l.push(a);
  while (l.length > HAFIZA_SINIR) { let en = 0; for (let i = 1; i < l.length; i++) if (l[i].onem < l[en].onem) en = i; l.splice(en, 1); } // en önemsizin en eskisi düşer
  return a;
}

// O anki yer, oradaki kişiler ve oyuncularla ilgili kayıtlar, eskiden yeniye.
export function ilgiliAnilar(kayit, yer, n = ANI_SINIR) {
  const kisi = new Set((yer.kisiler ?? []).map((x) => x.ad)), oyuncu = new Set(kayit.oyuncular.map((p) => p.ad));
  return (kayit.hafiza ?? []).map((a, i) => {
    const bag = (a.yer === yer.id ? 3 : 0) + (a.kim.some((x) => kisi.has(x)) ? 4 : 0) + (a.kim.some((x) => oyuncu.has(x)) ? 1 : 0);
    return { a, i, puan: bag && bag + a.onem * 2 };
  }).filter((x) => x.puan).sort((x, y) => y.puan - x.puan || y.i - x.i).slice(0, n).sort((x, y) => x.i - y.i).map((x) => x.a);
}

const adlar = (kayit, yer, metin) => [...kayit.oyuncular, ...(yer.kisiler ?? [])].map((x) => x.ad).filter((ad) => metin.includes(ad));
export const haberAni = (kayit, yer, metin, siddet) => hatirla(kayit, { yer: yer.id, kim: adlar(kayit, yer, metin), metin, onem: siddet });
export const olumAni = (kayit, yer, olen, olduren) => hatirla(kayit, { yer: yer.id, kim: [olen, olduren], metin: `${olduren ?? 'Yabancılar'} ile çatışmada ${olen} öldü.`, onem: 3 });
// Ustanın "hatirla" alanı: en çok 2 kayıt, bozuk olan atlanır.
export function ustaAni(kayit, yer, liste) {
  if (!Array.isArray(liste)) return;
  for (const o of liste.slice(0, 2)) {
    const metin = typeof o === 'string' ? o : o?.metin; if (typeof metin !== 'string') continue;
    hatirla(kayit, { yer: yer.id, kim: [...(Array.isArray(o.kim) ? o.kim.filter((x) => typeof x === 'string') : []), ...adlar(kayit, yer, metin)], metin, onem: o.onem });
  }
}
