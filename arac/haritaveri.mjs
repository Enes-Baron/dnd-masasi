// Harita stil örnekleri için gerçek dünya üreticisinden örnek veri: node arac/haritaveri.mjs
import { writeFile } from 'node:fs/promises';
import { yerUret } from '../oyun/dunya.mjs';
import { gurultu } from '../web/ortak/tohum.mjs';
const T = '46236f07', d = [];
for (let y = -8; y <= 8; y++) for (let x = -11; x <= 11; x++) {
  const u = Math.hypot(x * .8, y) + gurultu('kesif', x / 2, y / 2) * 3.4, q = yerUret(T, x, y);
  d.push({ x, y, ad: q.ad, tur: q.tur, biyom: q.zemin ?? q.biyom, bolge: q.bolge, kesif: u < 3.9 ? 2 : u < 6.6 ? 1 : 0 });
}
await writeFile(new URL('../web/galeri/harita.json', import.meta.url), JSON.stringify(d)); console.log(d.length, d.filter((q) => q.kesif).length);
