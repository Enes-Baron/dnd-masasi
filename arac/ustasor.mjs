// Gerçek usta sınaması: node arac/ustasor.mjs codex "eylem" "eylem" …   Her eylem yeni bir masada denenir.
import { Masa } from '../oyun/masa.mjs'; import { ustalariBul } from '../oyun/yz.mjs';
const [u, ...eylemler] = process.argv.slice(2), um = (await ustalariBul()).find((q) => q.id === u); if (!um) throw new Error('usta yok: ' + u);
await Promise.all(eylemler.map(async (e) => {
  const m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 }), k = m.kayit; k.usta = { id: u, model: um.modeller[0] };
  const p = m.karakterEkle({ ad: 'Bora', irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } }, 's').id;
  const once = Object.fromEntries(m.yer().kisiler.map((q) => [q.ad, q.tavir])), t = Date.now(); await m.eylem(p, e);
  const deg = m.yer().kisiler.filter((q) => q.tavir !== once[q.ad]).map((q) => `${q.ad} ${once[q.ad]}→${q.tavir}`);
  console.log(`\n### ${e}  (${((Date.now() - t) / 1000).toFixed(1)} sn)\nsavaş: ${!!k.savas} · zar: ${k.bekleyen ? k.bekleyen.beceri + ' ' + k.bekleyen.zorluk : 'yok'} · tavır: ${deg.join(', ') || '-'} · haber: ${k.haberler.map((h) => h.metin).join(' | ') || '-'}\n${k.gunluk.filter((g) => g.tur !== 'oyuncu').map((g) => g.tur + ': ' + g.metin).join('\n')}`);
}));
