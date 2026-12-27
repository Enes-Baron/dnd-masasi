// Tohumlu rastgelelik: aynı tohum her makinede aynı dünyayı ve aynı modeli verir.
export function ozet(metin) {
  let h = 2166136261;
  for (const c of String(metin)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function tohumlu(tohum) {
  let a = (typeof tohum === 'number' ? tohum : ozet(tohum)) >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.ara = (x, y) => x + (y - x) * r();
  r.tam = (x, y) => Math.floor(x + (y - x + 1) * r());
  r.sec = (d) => d[Math.floor(r() * d.length)];
  r.sans = (p) => r() < p;
  return r;
}
// Düzgün gürültü, 0..1
export function gurultu(tohum, x, y) {
  const k = (i, j) => tohumlu(`${tohum}|${i}|${j}`)();
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const s = (t) => t * t * (3 - 2 * t), a = s(u), b = s(v);
  return (k(i, j) * (1 - a) + k(i + 1, j) * a) * (1 - b) + (k(i, j + 1) * (1 - a) + k(i + 1, j + 1) * a) * b;
}
