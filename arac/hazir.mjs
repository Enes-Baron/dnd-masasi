// Denemeler için kayıt klasörüne hazır masalar yazar: sakin masa, aynı ekiple dövüş ve bir kopuk oyunculu masa
import { writeFileSync } from 'node:fs'; import { join } from 'node:path';
import { Masa } from '../oyun/masa.mjs'; import { YARATIKLAR } from '../web/ortak/katalog.mjs'; import { dusmanUret } from '../oyun/dunya.mjs'; import { tohumlu } from '../web/ortak/tohum.mjs';
export async function hazirDovus(kls) {
  const sahip = 'a'.repeat(32), N = { guc: 15, cev: 12, day: 14, zek: 10, bil: 11, kar: 10 };
  const m = new Masa(Masa.yeni({ tohum: 'kare' }), { hiz: 0 }); m.kayit.usta = { id: 'kural', model: 'kurallı' };
  for (const [ad, irk, sinif, etiketler] of [['Ferit', 'insan', 'savasci', ['Kervancı', 'Eski asker', 'İyi pazarlıkçı']], ['Mira', 'elf', 'buyucu', ['Kitap kurdu']], ['Bora', 'cuce', 'sifaci', ['Hancı oğlu']]]) m.karakterEkle({ ad, irk, sinif, etiketler, nitelik: N, istek: 'Kayıp kervanı bulmak' }, sahip);
  await m.baslat(); const dovus = structuredClone(m.kayit); dovus.kod = dovus.kod.replace(/^./, (c) => (c === 'f' ? 'e' : 'f'));
  const m2 = new Masa(dovus, { hiz: 0 }), r = tohumlu('d'); for (let i = 0; i < 3; i++) m2.yer().dusmanlar.push(dusmanUret(r, YARATIKLAR[i])); m2.savasBaslat(m2.kayit.oyuncular[0].id);
  // üçüncü masa: Mira başka tarayıcının, o bağlanmadığı için "olmadan devam" görünür
  const kopuk = structuredClone(m.kayit); kopuk.kod = kopuk.kod.replace(/^./, (c) => (c === 'd' ? 'c' : 'd')); kopuk.oyuncular[1].sahip = 'b'.repeat(32);
  for (const k of [m.kayit, m2.kayit, kopuk]) writeFileSync(join(kls, k.kod + '.json'), JSON.stringify(k));
  return { sahip, kayit: m2.kayit, sakin: m.kayit, kopuk };
}
