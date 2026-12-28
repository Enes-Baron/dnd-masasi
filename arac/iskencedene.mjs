// Gerçek ustayla tek işkence sahnesi; kayda dokunmaz: node arac/iskencedene.mjs [20|1]
import { Masa } from '../oyun/masa.mjs'; import { zarKaynagi } from '../oyun/kurallar.mjs'; import { sor, ustalariBul } from '../oyun/yz.mjs';
const u = (await ustalariBul()).find((x) => x.id === 'codex'); if (!u) throw Error('codex yok');
const m = new Masa(Masa.yeni({ tohum: 'deneme' }), { hiz: 0 }); m.sor = sor; m.kayit.usta = { id: 'codex', model: u.modeller?.[0]?.id ?? u.modeller?.[0] };
const p = m.karakterEkle({ ad: 'Bora', irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } }, 's'); const id = p.id; if (!id) throw Error(JSON.stringify(p));
const x = m.yer().kisiler[0], n = m.kayit.gunluk.length; await m.eylem(id, `${x.ad.split(' ')[0]} adlı kişiye işkence edip bildiklerini söyletirim`); console.log('zar:', m.kayit.tur.hamle[id]?.zar?.neden);
const hedef = +process.argv[2] || 20; zarKaynagi((k) => Math.min(k, hedef)); await m.zar(id); zarKaynagi();
for (const g of m.kayit.gunluk.slice(n)) console.log(`[${g.tur}] ${g.metin}`); console.log('tavır', x.tavir, 'haber', m.kayit.haberler.at(-1)?.metin);
