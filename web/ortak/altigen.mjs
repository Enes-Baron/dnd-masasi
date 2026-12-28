// Dünya altıgen karelerden kurulu: tek numaralı sıralar yarım kare sağa kayık.
export const KOMSU = [['doğu', 1, 0, 1, 0], ['güneydoğu', 0, 1, 1, 1], ['güneybatı', -1, 1, 0, 1], ['batı', -1, 0, -1, 0], ['kuzeybatı', -1, -1, 0, -1], ['kuzeydoğu', 0, -1, 1, -1]]; // yön, çift sırada x y, tek sırada x y
export const komsuKareler = (x, y) => KOMSU.map(([yon, a, b, c, e]) => (y & 1 ? { yon, x: x + c, y: y + e } : { yon, x: x + a, y: y + b }));
export function altigenUzak(a, b) {
  const q = (n) => n.x - (n.y - (n.y & 1)) / 2, dq = q(a) - q(b), dr = a.y - b.y;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}
// a'dan b'ye bir adım; eşitlikte kuş uçuşuna en yakın komşu
const duzlem = (n) => [(n.x + (n.y & 1 ? .5 : 0)) * Math.sqrt(3), n.y * 1.5];
export function adim(a, b) {
  const [ax, ay] = duzlem(a), [bx, by] = duzlem(b), u = altigenUzak(a, b); if (!u) return { x: a.x, y: a.y };
  const sap = (n) => { const [x, y] = duzlem(n); return Math.abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)); };
  const { x, y } = komsuKareler(a.x, a.y).filter((n) => altigenUzak(n, b) === u - 1).sort((m, n) => sap(m) - sap(n))[0]; return { x, y };
}
export function yolKareleri(a, b) { const l = []; let n = a; while (altigenUzak(n, b) > 0 && l.length < 200) l.push(n = adim(n, b)); return l; }
