// Harita maketi için örnek veri (yeni masa ve çok gezilmiş masa): node arac/haritaveri.mjs → web/galeri/harita.json
import { writeFile } from 'node:fs/promises';
import { Masa } from '../oyun/masa.mjs';
import { SINIFLAR, IRKLAR } from '../web/ortak/katalog.mjs';
import { adim } from '../web/ortak/altigen.mjs';
const kur = (ad, duraklar) => {
  const m = new Masa(Masa.yeni({ tohum: ad }), { hiz: 0 }), nit = { guc: 13, cev: 14, day: 13, zek: 12, bil: 11, kar: 10 };
  [['Kerem', 0, 0], ['Nil', 4, 1], ['Bora', 2, 2], ['Defne', 3, 5]].forEach(([a, s, i]) => m.karakterEkle({ ad: a, sinif: SINIFLAR[s].id, irk: IRKLAR[i].id, nitelik: nit, memleket: '', tohum: a }, 'x'));
  let y = { x: 0, y: 0 }; for (const [hx, hy] of duraklar) while (y.x !== hx || y.y !== hy) { y = adim(y, { x: hx, y: hy }); const id = `${y.x},${y.y}`; m.kayit.konum = id; m.yer(); m.kesfet(id); }
  return structuredClone(m.gorunum());
};
const v = { bas: kur('46236f07', []), yol: kur('46236f07', [[4, -3], [7, 2], [1, 5], [-5, 3], [-4, -3], [0, 0], [2, 1]]) };
await writeFile(new URL('../web/galeri/harita.json', import.meta.url), JSON.stringify(v)); console.log(Object.entries(v).map(([a, d]) => `${a}: ${d.harita.length} kare`).join(', '));
