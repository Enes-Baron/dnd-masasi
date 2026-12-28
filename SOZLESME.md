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

# Yaşayan dünya (kayıt sürümü 3)
Yeni masalar `surum: 3` ile açılır. Sürüm 1 ve 2 kayıtların dünyası, adları, kişileri ve davranışı değişmez; aşağıdaki alanlar onlarda yoktur ve yokken hiçbir şey çökmez.

**Başlangıç.** Koordinat yine `0,0`'dır, tehdit ve grup uzaklığı oradan ölçülür. Ama oranın türü, doğası, adı, saat, hava ve durum tohumdan çıkar. `kayit.basla = {durum, metin, tanisik:true|false, saat, hava}`. `kayit.guvenli = <yer id>`: düşmansız son yerleşim ya da başlangıç; bayılınca oraya dönülür. "Son Ocak", "Müzeyyen" ve hep akşam açılış sürüm 3'te hiç geçmez.

**Kasaba.** `oyun/kasaba.mjs` saf üreticidir, `oyun/parcalar.mjs` hazır listelerdir. Aynı girdi aynı çıktıyı verir, masaya dokunmaz:
`kasabaKur(tohum, yer, {soylentiler=[], son=[]}) → {kisiler, dukkanlar, sirlar, dertler, kullanilan}`
- `yer`: `yerUret` çıktısı. `son`: yakında kullanılmış parça kimlikleri, elden geldiğince seçilmez. `kullanilan`: bu kasabada seçilenler.
- kişi: `kisiUret` alanları (`id, ad, rol, tohum, tavir, huy, dert, hafiza`) + `istek`, `sir:<sır id>|null`, `bag:[{kim:<kişi id>, tur:'kardeş'|'evli'|'düşman'|'borçlu'|...}]` (iki yönlü tutarlı), `yalanci:0..1`, `rutin:[{bas, son, nerede, is}]` (24 saati boşluksuz kaplar; `nerede`: `meydan` göz önünde, ötekiler göz dışı), `bilir:[{soylenti, dogru, anlatim}]`.
- dükkân: `{id, ad, tur, sahip:<kişi id>, mal:[{ad, tur, fiyat, adet}]}`. Kasabada bir iş yoksa yoktur; tek demirci varsa ölünce demirci kalmaz.
- sır: `{id, metin, kim:[kişi id], ipucu, acik:false}`. dert: `{id, metin, kim:[kişi id], asama:0, asamalar:[metin...], sonGun:null, bitti:false}`; karışan olmazsa gün geçtikçe ilerler.
- Köy 6-9, kasaba 10-14, şehir 16-22 kişi; han, kale, liman, tapınak, maden, kamp türüne uygun 4-10. Yaban, harabe, mağara boş ya da en çok 1-2 kişi.

**Yer kaydı.** `yer.kisiler` o an göz önünde olanlardır (en çok 8, sahne bunları çizer), `yer.uzakta` kalan halktır; aynı kişi nesnesi ikisi arasında rutine göre taşınır. İkisi birlikte kasabanın bütün halkıdır. Ayrıca `yer.dukkanlar`, `yer.sirlar`, `yer.dertler`.

**Söylenti.** `kayit.soylentiler:[{id, metin, gercek, hedef:<yer id>, tema, anlatan, gun, durum:'duyuldu'|'yerlesti'|'bitti', kim:[kişi id]}]`. Usta uydurur: `{"tur":"soylenti","metin":"duyulan söz","gercek":"işin aslı","hedef":"<yer id>","anlatan":"<kişi id>"}`. `hedef` yalnız ustaya verilen yakın yerlerden biri olabilir. Arkasında hep gerçek bir olay vardır; anlatan çarpıtabilir. Hedef kurulmamışsa kurulurken önce söylenti yerleşir, kurulmuşsa var olan kişilere bağlanır. Varınca ustaya `gercek` ve ilgili kişiler verilir. Hedef haritada görünür olur.

**Ekrana giden.** `gercek`, `sir`, `sirlar`, `dertler`, `yalanci`, `istek`, `bilir`, `rutin`, `uzakta` ekrana **hiç gitmez** (tarayıcıdan bakılıp öğrenilmesin). Giden: `d.soylentiler:[{id, metin, hedefAd, hedef, gun, durum}]`, `d.yer.dukkanlar:[{id, ad, sahipAd, acik, mal}]`, `d.yer.nufus`, `d.hava`.
