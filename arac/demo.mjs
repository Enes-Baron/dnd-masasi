// Sahne tablası için örnek durumlar üretir: node arac/demo.mjs → web/galeri/demo.json
import { writeFile } from 'node:fs/promises';
import { Masa } from '../oyun/masa.mjs';
import { yerUret } from '../oyun/dunya.mjs';
import { SINIFLAR, IRKLAR } from '../web/ortak/katalog.mjs';
const nit = { guc: 13, cev: 14, day: 13, zek: 12, bil: 11, kar: 10 }, cikti = {}, tohum = 'demo';
const kur = async (konum, saat, biyom) => {
  const m = new Masa(Masa.yeni({ tohum }), { hiz: 0 });
  [['Kerem', 0, 0], ['Nil', 4, 1], ['Bora', 2, 2], ['Defne', 3, 5]].forEach(([ad, s, i], j) => m.karakterEkle({ ad, sinif: SINIFLAR[s].id, irk: IRKLAR[i].id, nitelik: nit, memleket: j ? '' : 'Çınarlı', tohum: ad }, 'x'));
  m.kayit.konum = konum; m.kayit.saat = saat; m.kesfet?.(konum); const y = m.yer(); if (y.kisiler.length && y.dusmanlar.length) y.dusmanlar = []; const d = structuredClone(m.gorunum()); return d;
};
cikti.han = await kur('0,0', 20);
const istenen = { orman: (y) => y.biyom === 'orman' && y.tur === 'yaban', kasaba: (y) => y.tur === 'kasaba', liman: (y) => y.tur === 'liman', kar: (y) => y.biyom === 'kar' && y.tur === 'koy', lav: (y) => y.biyom === 'lav', magara: (y) => y.tur === 'magara', col: (y) => y.biyom === 'col' && y.tur === 'kamp', bataklik: (y) => y.biyom === 'bataklik', sehir: (y) => y.tur === 'sehir', kemik: (y) => y.biyom === 'kemik', dag: (y) => y.biyom === 'dag' && y.tur === 'maden' };
const saat = { orman: 9, kasaba: 13, liman: 18, kar: 11, lav: 22, magara: 1, col: 16, bataklik: 6, sehir: 15, kemik: 19, dag: 10 };
for (const [ad, f] of Object.entries(istenen)) ara: for (let n = 3; n < 60; n++) for (let x = -n; x <= n; x++) for (const z of [-n, n]) if (f(yerUret(tohum, x, z))) { cikti[ad] = await kur(`${x},${z}`, saat[ad]); break ara; }
await writeFile(new URL('../web/acilis.json', import.meta.url), JSON.stringify(cikti.han)); await writeFile(new URL('../web/galeri/demo.json', import.meta.url), JSON.stringify(cikti)); console.log(Object.entries(cikti).map(([a, d]) => `${a}: ${d.yer.ad} ${d.yer.kisiler.length}k ${d.yer.dusmanlar.map((q) => q.ad)}`).join('\n'));
