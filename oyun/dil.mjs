// Türkçe ek: ekle('Kefilköy', 'de') -> "Kefilköy'de"
const UNLU = 'aıoueiöü', KALIN = 'aıou', SERT = 'fstkçşhp';
export function ekle(ad, tur) {
  const s = ad.toLocaleLowerCase('tr'), harf = [...s].filter((c) => /\p{L}/u.test(c));
  const son = harf.at(-1) ?? 'a', u = harf.filter((c) => UNLU.includes(c)).at(-1) ?? 'a';
  const unlu = UNLU.includes(son), a = KALIN.includes(u) ? 'a' : 'e';
  const i = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[u];
  // "Son Ocak Hanı", "Taş Köprüsü" gibi tamlamalar araya n alır: Hanı'nda
  if (/\s/.test(ad.trim()) && 'ıiuü'.includes(son)) return `${ad}'${{ de: 'nd' + a, den: 'nd' + a + 'n', e: 'n' + a, i: 'n' + i, in: 'n' + i + 'n', le: 'yl' + a }[tur]}`;
  const d = SERT.includes(son) ? 't' : 'd';
  return `${ad}'${{ de: d + a, den: d + a + 'n', e: (unlu ? 'y' : '') + a, i: (unlu ? 'y' : '') + i, in: (unlu ? 'n' : '') + i + 'n', le: (unlu ? 'y' : '') + 'l' + a }[tur]}`;
}
export const buyukHarf = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
