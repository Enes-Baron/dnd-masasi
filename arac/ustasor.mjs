// Gerçek usta sınaması: node arac/ustasor.mjs codex "eylem" "eylem >> sonraki eylem" …   Her tırnak yeni bir masadır, >> aynı masada sürer.
// Zar istenirse atılır; ZAR=20 ya da ZAR=1 yüzleri sabitler. {ad} ilk kişinin adıdır.
import { Masa } from '../oyun/masa.mjs'; import { ustalariBul } from '../oyun/yz.mjs'; import { zarKaynagi } from '../oyun/kurallar.mjs';
const [u, ...eylemler] = process.argv.slice(2), um = (await ustalariBul()).find((q) => q.id === u); if (!um) throw new Error('usta yok: ' + u);
const sabit = Number(process.env.ZAR); if (sabit) zarKaynagi((n) => Math.min(n, sabit));
await Promise.all(eylemler.map(async (dizi) => {
  const m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 }), k = m.kayit, cikti = []; k.usta = { id: u, model: um.modeller[0] };
  const p = m.karakterEkle({ ad: 'Bora', irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } }, 's').id, ad = m.yer().kisiler[0].ad.split(' ')[0];
  for (const ham of dizi.split('>>')) {
    const e = ham.trim().replaceAll('{ad}', ad), n0 = k.gunluk.length, t = Date.now(), h = await m.eylem(p, e); let zar = 'yok';
    const w = k.tur.hamle[p]; if (w?.durum === 'zar') { const b = w.zar; zar = b.yuz === 10 ? b.neden : `${b.beceri} ${b.zorluk}${b.vurus ? ' VURUŞ' : ''}`; await m.zar(p); }
    cikti.push(`> ${e}  (${((Date.now() - t) / 1000).toFixed(1)} sn)${h?.hata ? ' HATA ' + h.hata : ''}\n  zar: ${zar} · dövüş: ${!!k.savas} · ölü: ${m.oluler(m.yer()).map((q) => q.ad).join(', ') || '-'}\n${k.gunluk.slice(n0).filter((g) => g.tur !== 'oyuncu').map((g) => `  ${g.tur}: ${g.metin}`).join('\n')}`);
  }
  console.log('\n###\n' + cikti.join('\n'));
}));
