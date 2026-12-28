# Sözleşme (28 Aralık turu, sunucu ile ekran arası)
Sunucudan gelen `durum.d` alanları. Alan yoksa (eski kayıt) ekran çökmez.
- `d.yer.bolgeler`: `web/ortak/bolge.mjs` çıktısı `[{id:'orta'|'sol'|'sag'|'arka', ad, tur:'acik'|'siper'|'yuksek', komsu:[id]}]`.
- `d.savas.bolge`: `{ [figürId]: bolgeId }`, yalnız dövüşte. `d.savas.yurudu`: `{ [oyuncuId]: true }` bu tur bölge değiştirenler.
- `d.tur`: `{no, sira:[{id, tip:'o'|'d', ad, durum}], hamle, beklenen:[oyuncuId], islenen:id|null, isleniyor}`. Herkes aynı turda yazar; hepsi hazır olunca sırayla işlenir, usta tek kez anlatır.
  - `durum`: `yaziyor` · `zar` (atacağı zar var) · `hazir` · `pas` · `onsuz` (beklenmeden geçildi) · `yerde` · `dusman`.
  - `hamle`: `{ [oyuncuId]: {soz, eylem, once:'soz'|'eylem', hedef, tip?, buyu?, zar:null|{...}, durum:'zar'|'hazir'|'pas'} }`. `beklenen`: yazmamış ya da zarı atılmamış olanlar.
  - `hamle.zar`: `{yuz:20|10, neden, zorluk, beceri, ekler:[{ad:'Güç', deger:2}, ...], ek:toplam, sans:0..100, sebep:['karanlık -3', ...]}`; atılınca `dogal, toplam, sonuc, basari` eklenir. 10'luk şans zarında `zorluk, beceri, sans` yok.
- `olay` zar: eskilere ek `ekler:[{ad,deger}]`, `sonuc:'kusursuz'|'basari'|'bedelli'|'basarisiz'|'felaket'`. `basari` bedellide de true.
- `d.oyuncular[].etiketler`: en çok 3 kısa söz ("eski korsan"). Karakter formu `form.etiketler: string[]` yollar.
- `d.gunluk[]`: oyuncu kaydında `bicim:'soz'|'eylem'`; yeni tür `replik` (`kim` konuşanın adı, `metin` sözü).
- `d.harita[].isaret`: oyuncunun haritaya yazdığı söz (yoksa alan yok).
- `d.gruplar[]`: eskilere ek `hedef` (şu an peşinde olduğu iş, cümle).
Ekrandan giden yeni iletiler (hepsinde `pid`): `{t:'yuru', bolge}` dövüşte, turda bir kez, hamle yazmadan önce · `{t:'yaz', soz, eylem, once, hedef, tip?, buyu?}` bu turun hamlesi · `{t:'pas'}` · `{t:'vazgec'}` zar atılmadan hamleyi geri alır · `{t:'onsuz', kim:<oyuncu id>}` yerdeki ya da bağlantısı kopmuş olanı beklemeden sürer; bağlı mı sunucu bakar, sahibi dönünce yeniden beklenir · usta konuşurken `yaz` reddedilir · `{t:'isaret', yer:<yer id>, metin}` boş metin siler, en çok 40 harf.
