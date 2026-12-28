// Dövüş bölgeleri: her yerin dört bölgesi vardır. Yerden hesaplanır, kayda yazılmaz.
// yer: figürlerin maketteki yeri (orta, sol, sag, arka). tur: siper (uzaktan vuruşa +2 zırh), yuksek (uzaktan vuruşa +2), acik (etkisiz)
const AD = {
  ic: ['Salonun ortası', 'Ocak başı', 'Devrik masaların ardı', 'Merdiven üstü'],
  sokak: ['Meydan', 'Kuyu başı', 'Araba arkası', 'Dam üstü'],
  kale: ['Avlu', 'Kapı önü', 'Fıçıların ardı', 'Sur üstü'],
  liman: ['Rıhtım', 'İskele ucu', 'Sandıkların ardı', 'Güverte'],
  magara: ['Oyuğun ortası', 'Dar geçit', 'Dikitlerin ardı', 'Kaya çıkıntısı'],
  yikinti: ['Taş döşeme', 'Kırık kemer altı', 'Devrik sütun ardı', 'Yıkık duvar üstü'],
  yaban: ['Açıklık', 'Dere yatağı', 'Kayaların ardı', 'Sırt'],
};
const GRUP = { han: 'ic', koy: 'sokak', kasaba: 'sokak', sehir: 'sokak', kale: 'kale', liman: 'liman', magara: 'magara', harabe: 'yikinti', tapinak: 'yikinti', mezarlik: 'yikinti', kule: 'yikinti' };
export function bolgeler(yer) {
  const a = AD[GRUP[yer?.tur] ?? 'yaban'];
  return [
    { id: 'orta', ad: a[0], tur: 'acik', komsu: ['sol', 'sag', 'arka'] },
    { id: 'sol', ad: a[1], tur: 'acik', komsu: ['orta', 'arka'] },
    { id: 'sag', ad: a[2], tur: 'siper', komsu: ['orta', 'arka'] },
    { id: 'arka', ad: a[3], tur: 'yuksek', komsu: ['orta', 'sol', 'sag'] },
  ];
}
export const komsuMu = (a, b) => a === b || bolgeler({}).find((q) => q.id === a)?.komsu.includes(b);
