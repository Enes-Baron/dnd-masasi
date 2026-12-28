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
Yeni masalar `surum: 3` ile açılır. Sürüm 1 ve 2 kayıtların dünyası, adları, kişileri ve davranışı değişmez; aşağıdaki alanlar onlarda yoktur ve yokken hiçbir şey çökmez. Tek istisna zar seçimi (`isBelirle`): her sürümde aynıdır.

**Başlangıç.** Koordinat yine `0,0`'dır, tehdit ve grup uzaklığı oradan ölçülür. Ama oranın türü, doğası, adı, saat, hava ve durum tohumdan çıkar. `kayit.basla = {durum, metin, tanisik:true|false, saat, hava}`. `kayit.guvenli = <yer id>`: düşmansız son yerleşim ya da başlangıç; bayılınca oraya dönülür. "Son Ocak", "Müzeyyen" ve hep akşam açılış sürüm 3'te hiç geçmez.

**İz ve söylenti.** İz sürmek, incelemek, araştırmak ya da bilinen bir söylentiden söz etmek "söylenti sormak" sayılmaz. Grup açık bir söylentinin hedefinde iz sürüyorsa istem o tura `İZ SÜRÜLÜYOR (<id>)` satırını ekler; `soylenti_bitti` ilk izde değil, işi kimin neden yaptığı oyuncuya söylenince ya da gösterilince yazılır. `esya` olayında `adet` 1'den büyükse çantaya o kadar girer (sınır 24).

**Usta kestirmeden satarsa.** Oyuncunun hamlesi açık dükkândaki bir malı almaksa ve usta `satin_al` yerine `esya` yazdıysa oyun bunu satışa çevirir: stok düşer. Ustanın eksi `altin`ı liste tutarına eşitse silinir, fiyatı oyun keser; eşit değilse ya da yoksa ustanın yazdığı geçerli kalır.

**Başka yerin halkı.** Başka bir yerde yaşayan kişi (tam adı ya da tek adaylı ilk adı) burada replik veremez; buradaki adaş kazanır, aynı cevapta `kisi_ekle` ile geliyorsa replik kalır.

**Tanışma.** `kayit` gerçek adı tutar; `gorunum()`, olaylar ve hata metinleri tanınmayanın adı yerine `kisi.tarif`i gösterir (bir kez verilir, saklanır). Oyuncu satırı ve replik metni değişmez. `kisi.tanindi` şunlarla olur: `{"tur":"tanis","kisi":id}`, görünen replikte adın geçmesi, adını soranın reddedilmeden cevap alması, karakter kartında adın yazması. Eski sürüm 3 kaydı bir kez geçirilir (`kayit.tanisma`). Usta `kim`, `kisi`, `kisi_ekle.ad` alanına tarif yazarsa kişiye eşlenir.

**Sahneye gelme.** Oyuncu uzaktaki birine gider ya da seslenirse (dövüş dışında) o kişi usta çağrılmadan `kisiler`e geçer; yalnız anmak getirmez.

**Kasaba.** `oyun/kasaba.mjs` saf üreticidir, `oyun/parcalar.mjs` hazır listelerdir. Aynı girdi aynı çıktıyı verir, masaya dokunmaz:
`kasabaKur(tohum, yer, {soylentiler=[], son=[]}) → {kisiler, dukkanlar, sirlar, dertler, kullanilan}`
- `yer`: `yerUret` çıktısı. `son`: yakında kullanılmış parça kimlikleri, elden geldiğince seçilmez. `kullanilan`: bu kasabada seçilenler.
- kişi: `kisiUret` alanları (`id, ad, rol, tohum, tavir, huy, dert, hafiza`) + `istek`, `sir:<sır id>|null`, `bag:[{kim:<kişi id>, tur:'kardeş'|'evli'|'düşman'|'borçlu'|...}]` (iki yönlü tutarlı), `yalanci:0..1`, `rutin:[{bas, son, nerede, is}]` (24 saati boşluksuz kaplar; `nerede`: `meydan` göz önünde, ötekiler göz dışı), `bilir:[{soylenti, dogru, anlatim}]`.
- dükkân: `{id, ad, tur, sahip:<kişi id>, mal:[{ad, tur, fiyat, adet}]}`. Kasabada bir iş yoksa yoktur; tek demirci varsa ölünce demirci kalmaz.
- sır: `{id, metin, kim:[kişi id], ipucu, acik:false}`. dert: `{id, metin, kim:[kişi id], asama:0, asamalar:[metin...], sonGun:null, bitti:false}`; karışan olmazsa gün geçtikçe ilerler.
- Köy 6-9, kasaba 10-14, şehir 16-22 kişi; han, kale, liman, tapınak, maden, kamp türüne uygun 4-10. Yaban, harabe, mağara boş ya da en çok 1-2 kişi.

**Yer kaydı.** `yer.kisiler` o an göz önünde olanlardır (en çok 8, sahne bunları çizer), `yer.uzakta` kalan halktır; aynı kişi nesnesi ikisi arasında rutine göre taşınır. İkisi birlikte kasabanın bütün halkıdır. Ayrıca `yer.dukkanlar`, `yer.sirlar`, `yer.dertler`.

**Söylenti.** `kayit.soylentiler:[{id, metin, gercek, hedef:<yer id>, tema, anlatan, gun, durum:'duyuldu'|'yerlesti'|'bitti', kim:[kişi id]}]`. Usta uydurur: `{"tur":"soylenti","metin":"duyulan söz","gercek":"işin aslı","hedef":"<yer id>","anlatan":"<kişi id>"}`. `hedef` yalnız ustaya verilen yakın yerlerden biri olabilir. Arkasında hep gerçek bir olay vardır; anlatan çarpıtabilir. Hedef kurulmamışsa kurulurken önce söylenti yerleşir, kurulmuşsa var olan kişilere bağlanır. Varınca ustaya `gercek` ve ilgili kişiler verilir. Hedef haritada görünür olur.

**Ustanın öteki olayları (yalnız sürüm 3; kod denetler).**
- `soylenti`: `hedef` bilinen ya da en çok 3 altıgen uzakta; `metin` ve `gercek` boş olamaz; aynı metin ikinci kez girmez; en çok 12 açık söylenti, oyunda günde en çok 3.
- `{"tur":"soylenti_bitti","id":...}` `{"tur":"sir_acildi","id":...}` `{"tur":"dert_bitti","id":...}`: söylenti `bitti` olur; bulunulan yerin sırrı `acik:true`, derdi `bitti:true`. Olmayan kimlik yok sayılır.
- `{"tur":"satin_al","kim":"<oyuncu id>","dukkan":"<dükkân id>","mal":"mal adı"}`: fiyat listeden gelir, usta fiyat veremez. Olmazsa hiçbir şey değişmez, sebebi günlüğe yazılır. Tek turda aynı kişi aynı malı bir kez alır. Dükkân esnek bulunur: tam id; id'nin `-` öncesi ya da sonrası; dükkân adı ya da sahibinin id'si/adı; o da yoksa malı satan, sahibi göz önünde olan tek dükkân. Birden çok aday kalırsa alışveriş olmaz. Mal adında büyük-küçük ve Türkçe harf farkı önemsizdir.
- `soylentiler[].belirsiz`: usta söylentiyi anlatıp olay yazmadığında replikten kaydedilir; `gercek` yalnız ustaya nottur, halk onu anlatmaz.
- Uzaktakinin repliği düşer; aynı cevapta aynı adla `kisi_ekle` yazılırsa kişi sahneye gelir ve konuşur.
- Anlatıda tırnakla tekrar edilen replik, cümle yarım kalmıyorsa anlatıdan çıkarılır.

**Dert ilerlemesi.** Gün geçince bulunulan yerin ve son 7 günde görülmüş yerlerin dertleri ilerler. `dert.sonuclar` `asamalar` ile aynı sıradadır: her öğe `null` ya da `{olen|giden:<kişi id>, ile?:<kişi id>}` (`ile` gidenle birlikte gider). Ölen `oluler`'e girer, giden halktan çıkar, dükkânı kapanır. Oyuncunun yanındaki biri kendiliğinden ölmez ya da gitmez, aşama ertesi güne kalır. `yer.olanlar:[{gun, metin}]` (son 5) ustaya verilir, ekrana gitmez.

**Yanında kalma.** `kisi.kal` (mutlak saat, `gun*24+saat`): hedef alınan, repliği olan ve yer kurulurken göz önünde olan kişi bir oyun saati ayrılmaz. Ekrana gitmez.

**Rutin ve parçalar.** Handa `rutin.nerede:'salon'` da göz önünde sayılır. `kayit.sonParca`: son 3 kurulumda kullanılan parça kimlikleri.

**Ölüm.** Oyuncu bir kasabalıyı öldürürse kardeş, evli, anne, baba, çocuk bağlılarının tavrı 50 düşer, düşmanınınki 10 artar (ikisi de ayrıca tanık cezası almaz). Sahibi ölen dükkân kapalı kalır.

**Ekrana giden.** `gercek`, `sir`, `sirlar`, `dertler`, `yalanci`, `istek`, `bilir`, `rutin`, `uzakta` ekrana **hiç gitmez** (tarayıcıdan bakılıp öğrenilmesin). Giden: `d.soylentiler:[{id, metin, hedefAd, hedef, gun, durum}]`, `d.yer.dukkanlar:[{id, ad, sahipAd, acik, mal}]`, `d.yer.nufus`, `d.hava`, `d.yer.kisiler[].is` (meslek kimliği: `demirci`, `terzi`...; yalnız sürüm 3).

**Yazıyla yolculuk** (`oyun/yolculuk.mjs`). Eylem kutusuna yazılan bilinen ya da komşu yer ("Vade Kuyu'ya git", "hana dön", "kuzeybatıya yürü") haritadaki `git` ile aynı yoldan yürür: zar yok, süre, yol kesilmesi, engeller ve `yol` olayı aynıdır. Konuşma sözü taşımaz. Nereye olduğu belli değilse ("yola devam ediyorum") yer değişmez, usta yol ayrımını söyler, öneriler komşu yerlerdir.

**Zar.** Günlük fiil (sor, konuş, bak, git...) emir, mastar, geniş ya da şimdiki zamanda şans zarıdır; beceri fiili kendi niteliğine gider; tanınmayan iş Bilgelik 11 ister. Sorunsuz şans zarı günlüğe yazılmaz. Başarısız zarda engel yerinde kalır, usta yerine geçit ya da ipucu vermez. Kendiliğinden olay, cevap bekleyen sorunun üstüne binmez.
