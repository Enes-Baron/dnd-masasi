# Sözleşme (28 Aralık turu, sunucu ile ekran arası)
Sunucudan gelen `durum.d` alanları. Alan yoksa (eski kayıt) ekran çökmez.
- `d.yer.bolgeler`: `web/ortak/bolge.mjs` çıktısı `[{id:'orta'|'sol'|'sag'|'arka', ad, tur:'acik'|'siper'|'yuksek', komsu:[id]}]`.
- `d.savas.bolge`: `{ [figürId]: bolgeId }`, yalnız dövüşte. `d.savas.yurudu`: sıradaki oyuncu bu tur bölge değiştirdi mi.
- `d.bekleyen`: `{kim, beceri, zorluk, neden, ekler:[{ad:'Güç', deger:2}, ...], ek:toplam, sans:0..100}`.
- `olay` zar: eskilere ek `ekler:[{ad,deger}]`, `sonuc:'kusursuz'|'basari'|'bedelli'|'basarisiz'|'felaket'`. `basari` bedellide de true.
- `d.oyuncular[].etiketler`: en çok 3 kısa söz ("eski korsan"). Karakter formu `form.etiketler: string[]` yollar.
- `d.sozler`: `[{kim:<oyuncu id>, metin}]` usta konuşurken yazılıp sıraya girenler. Sakin sahnede `d.mesgul` iken `eylem` yollamak serbest; dövüşte değil.
- `d.harita[].isaret`: oyuncunun haritaya yazdığı söz (yoksa alan yok).
- `d.gruplar[]`: eskilere ek `hedef` (şu an peşinde olduğu iş, cümle).
Ekrandan giden yeni iletiler (hepsinde `pid`): `{t:'yuru', bolge}` dövüşte, turda bir kez, sırayı bitirmez · `{t:'sozsil'}` kendi sıradaki sözünü siler · `{t:'isaret', yer:<yer id>, metin}` boş metin siler, en çok 40 harf.
