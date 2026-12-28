# Yol haritası: oynanış güncellemesi

28 Aralık 2026. Enes 21 sorunun hepsini cevapladı ve 7 fikri seçti, **hepsi yapılacak, yeniden sorma**. Bu dosya yazılırken kod `b51662d`'deydi ve bu güncellemeden **tek satır oyun kodu yazılmamıştı**. Biten adımı aşağıda işaretle, commit'ini yaz.

Ayrıntı ve kaynaklar: `rapor/oynanis.html` (9 konu, 42 kaynak). Kodun yeri: `Kod-Haritasi.md`. Raporla bu dosya çelişirse bu dosya geçerli.

## Son hâl

28 Aralık 2026'da Enes'e soruldu, cevapları bunlar. İş verilen her işçiye bu bölüm de okutulur; her adım buraya varmak için yapılır.

| Konu | Enes'in cevabı |
|---|---|
| Ertesi gün anlatılan | Saçma sapan anlar, dünyanın tepkisi, zor kazanılan dövüş, karakterin yolu: dördü de |
| Hava | Dünya kendini ciddiye alır, komiklik oyunculardan ve zardan çıkar; üstüne macera havası: merak, tuhaf yer ve insanlar, arada sertleşir |
| Vakit | Konuşma, keşif, dövüş dengeli; oyun bir tarafa itmez |
| Harekete geçiren | Söylenti ve merak |
| Söylenti | **Usta uydurur.** Başka şehirde duyulan şeye gidince gerçekten orada olduğu görülür |
| Yer hazırlığı | Kasabayı ya da bölgeyi siz girmeden önce **kod kurar**: hazır veri listelerinden, şansa bağlı. Kim kimdir, sırlar, dertler, dükkân ve eşya buradan çıkar; kasabada tek demirci mi var, önceden bellidir. (Önce ustanın kurması düşünülmüştü, Enes aynı gün değiştirdi) |
| Öldürmenin bedeli | Kişiye göre değişir: kimsesizi arayan olmaz, lordun oğlu başınızı yakar. Gören olup olmadığı da sayılır |
| Halk | Kendi işi olur, oyuncuyu hatırlar, kendiliğinden laf atar, yalan söyler |
| Anlatım | Kısa ve vurucu, iki üç cümle. Diyalog olunca halk karşılıklı konuşur |
| Ekran | Gerçek masa hissi. Ustanın o an söylediği ekranın üstünde yazar |
| Masada olanlar | Zar elle atılır, karakter kâğıdı önünde durur, usta karşıda oturur |
| Dünyanın görünüşü | Canlanan maket: maket gibi başlar, olay olunca ateş, yağmur ve figürler canlanır |
| 1 gelince | Ağır çekim, zar çatlar, masa kararır, şanssızlığı gösteren efekt |
| 20 gelince | Altın patlama, ağır çekim darbe, şansı gösteren efekt |
| Şimdi rahatsız eden | Dünya boş ve yapay, usta sıkıcı anlatıyor, görüntü: figürler, mekânlar, ışık ve hava, yazı ve düğmeler |

Baron'un çıkardığı, Enes'e ait olmayan ayrıntılar:

- Söylentinin gerçek çıkmasıyla halkın yalan söylemesi şöyle bağdaşır: söylentinin arkasında hep gerçek bir olay durur, anlatan kişi onu çarpıtabilir ya da saklayabilir.
- Söylenti duyulduğu an hedef yerin kaydına yazılır. Kod orayı kurarken önce söylentiyi yerleştirir, kalanını listelerden onun etrafına doldurur. Yer önceden kurulmuşsa söylenti var olan kişi ve yerlere bağlanır.
- Yer hazırlığı bir kez yapılır ve kayda geçer. Usta sonradan yeni demirci uyduramaz, ölen dükkâncının yeri boş kalır.
- Kasabalar birbirine benzemesin diye hazır kasaba değil parça tutulur: ad, iş, huy, istek, sır, akrabalık, dert. Parçalar birbirine uyacak kurallarla eşlenir, yakında çıkan parça bir süre yeniden çıkmaz.
- Yapay zekâsız ustada söylenti de hazır kalıptan gelir.

## Adımlar

- [x] 1. Tur çekirdeği: iki kutu, sıra çubuğu, zar, 1 ve 20, pusu (`977510d`, 28 Aralık; yapay zekâ ustayla ve gerçek telefonda denenmedi)
Enes 28 Aralık'ta yeni sırayı onayladı. Numaralar aşağıdaki başlıkları gösterir.

**1. parça, yaşayan dünya**
- [x] 2. Rastgele başlangıç ve dünya (`32268a0`, 28 Aralık)
- [x] 2b. Hazır parçalardan kurulan kasaba, söylenti, hatırlayan ve laf atan halk, kısa anlatım (`SOZLESME.md`, "Yaşayan dünya") (`32268a0`, 28 Aralık; Codex ustayla denendi, Claude ustayla ve gerçek telefonda denenmedi)

**2. parça, masa ve görüntü**
- [ ] M. Canlanan maket, yeni figür ve mekânlar, karşıdaki usta, elle atılan zar, 1 ve 20 gösterisi
- [ ] 6. Yaşayan mekân (duraklar, kişiye özel sahne)
- [ ] S. Ses ve müzik

**3. parça, karakter**
- [ ] 3. Uzmanlıklar
- [ ] 4. Kareli envanter ve eşya nitelikleri
- [ ] 5. Kamp, erzak, gece

**4. parça, son kat**
- [ ] 7. Seçilen yedi fikir
- [ ] 8. İki oyuncuyla deneme, karelere bakma, notlar

Her adım: kod, test, ekranda kare, ayrı commit. Sıra bilerek böyle: ötekilerin hepsi 1. adımdaki tur ve zar düzenine dayanıyor.

## Enes'in kararları

| Konu | Karar |
|---|---|
| Sakin sahnede sıra | Her tur bir kişi kayar |
| Dövüş | Herkes aynı anda yazar, çeviklik sırasıyla işlenir |
| Yazmayan | Masa bekler. İsteyen boş geçer |
| Küçük iş | 10'luk şans zarı |
| Zarı kim atar | Hamlesini yazan, düğmeyle |
| Felaketin sertliği | İş türüne göre |
| Felaket atan | Hiçbir şey kazanmaz, kader puanı yok |
| Baskın yiyen | İlk turunu kaybeder |
| Grup gizliliği | Yolculukta yarısı yetsin, nöbetçi önünde en kötü zar geçsin |
| Uzmanlık | Hepsi sıfırdan, yaptıkça gelişir. Sınıftan ya da serbest puan yok |
| Eşya boyu | Değişik dikdörtgenler, döndürülebilir |
| Eşya kartı | **Kare ölçüsü yazılmaz.** Hasar, zırh, etki gibi nitelikler yazar, internetteki oyunlardan örnek alınır |
| Kare kaplayan dert | Yalnız ağır yara ve lanet |
| Komşu eşya etkisi | Yok |
| Erzak | Her gün harcanır |
| Uyku | Handa rahat, açıkta kötü |
| Ekran | Herkes kendi yerini görür |
| Başka durakta konuşulan | Herkes hepsini okur |
| Halk | Rutini kod, tepkiyi usta yönetir |
| Başlangıç | Tam rastgele durum, tanışıklığı durum belirler |

Mesajlarında ayrıca istedikleri: söz ve eylem için iki ayrı kutu, ikisi aynı turda yazılabilsin, sırası değişebilsin; günlükte kimin konuştuğu belli olsun; her söz ya da eylemden sonra zar düğmesi çıksın; 1 ve 20 gerçekten fark yaratsın; dünya her oyunda rastgele ve çok büyük olsun, gezdikçe açılsın; hanın içi dışı olsun, içeridekiler hareket etsin; bir yere tıklayınca metne yürüme yazılsın; çanta daha çok taşıtsın ama ağırlaştırsın.

Aşağıdaki sayılar ve ayrıntılar benim tasarımım, denerken ayarlanabilir.

## 1. Tur çekirdeği

**Şimdi:** `k.bekleyen` tek kişilik, turda bir kişi yazabiliyor. 1 ve 20 AI'a yalnız cümle olarak gidiyor. `niyet.mjs` içindeki `RISK` listesinde pusu yok, o yüzden zar çıkmadı.

**Yapılacak**
- `tur` nesnesi: her oyuncu için `{soz, eylem, once, hedef, zar, durum}`; durum: yazıyor, zar bekliyor, hazır, pas. `bekleyen` ve `this.sozler` yerine geçer.
- Akış: yaz → kod işi ve hedef sayıyı belirler → oyuncu zarı atar → herkes hazır olunca sırayla işlenir → usta **bir kez** çağrılır, hepsini tek anlatıda verir. Önceki hamle yüzünden boşa düşen hamle en yakın mantıklı hâline çevrilir.
- Metin kutularının üstünde sıra çubuğu: ad, sıra, durum.
- Ayakta olmayan ya da bağlantısı kopan oyuncu masayı kilitlemesin: ötekilere "onsuz devam" düğmesi çıkar, kendiliğinden atlanmaz.
- Dövüş aynı turu kullanır, düşmanlar çeviklik sırasına girer. `hamle`, `sonraki`, `ilerle`, `turBasi`, `dusmanlariOynat` (`oyun/masa.mjs`) buna göre değişir. Hazır düğmeler (saldır, büyü, iksir, savun, kaç) da hamle olarak tura yazılır.
- Günlük: söz `Ferit: “söz”`, eylem italik `Ferit eylem`. Usta JSON'una `replikler:[{kim,soz}]` eklenir, halkın sözü de aynı biçimde yazılır. Niyet yalnız eylem kutusundan okunur, tehdit ve ikna gibi sözler sözden.
- Zar: riskli iş d20 + nitelik + uzmanlık, hedef atmadan önce görünür. Çılgınlıkta hedef 20 ve üstü. Küçük iş d10: iş olur, 1 aksilik, 10 hoş tesadüf. Tanınmayan eylem d20'ye gider.
- 1 ve 20: etkiyi **kod** iş türüne göre listeden seçer ve uygular (kırılan silah, yanlış hedef, fazladan bilgi, bedava hamle gibi), usta yalnız anlatır. Düşman da 1 atabilir.
- Pusu: gizlilik zarı, karşı tarafın en dikkatlisine karşı; karanlık, kalabalık, zırh ve yük etkiler. Tutarsa baskın yiyen ilk turunu kaybeder, 20'de ilk darbe kritik. Tutmazsa ses duyulur, dövüş hemen başlamaz. 1'de ilk tur düşmanın.
- Bak: kaçış denemesindeki "Kaçış yolu kapandı." satırı eski kayıtta gereksiz tekrar ediyor.

**Bitti sayılır:** iki tarayıcıdan aynı turda yazılıyor, tek anlatı geliyor; "pusu kuruyorum" zar çıkarıyor; 1 ve 20 oyun durumunu değiştiriyor; kopan oyuncu masayı kilitlemiyor.

## 2. Rastgele başlangıç ve dünya

**Şimdi:** `konum:'0,0'`, `kesfet('0,0')`, 0,0'da hep Son Ocak Hanı ve aynı hancı, ilk dört kare hep aynı, bayılınca yine 0,0, `baslat` metni hep akşam, `GRUPLAR` amaçları Son Ocak'a bağlı.

**Yapılacak**
- Tohumdan rastgele: bölge, yer türü, saat, hava ve durum (kervanda, zindanda, kazadan sonra, düğünde gibi). Tanışıklığı durum söyler.
- Başlangıç koordinatı 0,0 kalır, orada ne olduğu tohumdan çıkar; durum kayda `basla` olarak yazılır, tehdit oradan ölçülür. Bayılınca son güvenli yere dönülür.
- Sabit hancı, sabit bölge ve Son Ocak göndermeleri kalkar. Kareler gezildikçe üretilir, sınır çok uzak.
- Yeni kurallar **`surum` 3** masalarda çalışır, sürüm 1 ve 2 kayıtlar eskisi gibi açılır. Tek istisna zar seçimi (`isBelirle`): her sürümde aynıdır.

**Bitti sayılır:** 20 tohumda başlangıç yeri ve durumu belirgin farklı, iki eski kayıt bozulmadan açılıyor.

## 3. Uzmanlıklar

- Liste: Gizlilik, El çabukluğu, Atletizm, Gözcülük, İz sürme, Hayatta kalma, İkna, Yalan, Gözdağı, Şifacılık, Demircilik, Simya, Aşçılık, Tuzakçılık, Büyü bilgisi, Hayvandan anlama ve oyuncunun uydurduğu bir tane.
- 0 ile 20 arası, hepsi 0'dan başlar, zara üçte biri eklenir.
- Gelişme: işi yapınca işaret konur; uyuyunca işaretli olan için d20, sonuç şimdiki sayıdan büyükse +1.
- 5, 10, 15 ve 20'de yeni iş açılır (ör. demircilikte onar, döv, özellik ekle, usta işi).
- Karakter kartında çubukla ve açılan işlerle görünür.

**Bitti sayılır:** iş yapınca işaret, uyuyunca artış ve zar dökümünde uzmanlık satırı görünüyor.

## 4. Kareli envanter

**Şimdi:** `p.esya` düz metin listesi, 24 sınırı var (`uygula`). Kartta "Yanındakiler" diye sıralanıyor (`web/ana.js`, `kartCiz`).

**Önce araştır (yapılmadı):** Resident Evil, Diablo, Baldur's Gate 3, Tarkov ve Dredge eşya kartlarında hangi bilgi hangi sırayla yazıyor. Kaynakları `NOTLAR.md`'ye ekle.

**Yapılacak**
- Eşya nesnesi: ad, tür, boy, yön, konum, ağırlık, hasar, zırh, etki, sağlamlık, değer, özellikler, gizli özellik.
- Kartta yazılacaklar: ad ve tür, büyük rakamla ana nitelik (hasar, zırh ya da etki), eldekine göre iyi mi kötü mü, özellikler, sağlamlık, ağırlık, değer. Kare ölçüsü hiçbir yerde yazmaz, ızgarada zaten görünür.
- 12 kare (4×3). Sırt çantası +8 kare ve +2 yük. Yük Güç'e kadar rahat; iki katına kadar gizlilik, kaçma ve tırmanma −2; üç katına kadar −5 ve bölge değiştirilemez. Çantayı atmak bir hamle.
- Sürükle, döndür, bırak, başkasına ver. Yerleşmeyen eşya yerde kalır.
- Ustanın uydurduğu eşyanın boyunu, yükünü ve gücünü kod sınırlar. Özellikler zara ve hasara gerçekten işler.
- Sürükleme için başlangıç: `arac/oynanis.istemci.js` (raporun çanta denemesi).

**Bitti sayılır:** eşya sığmayınca oyun söylüyor, ağır yük zar dökümünde görünüyor, telefon genişliğinde de sürükleniyor.

## 5. Kamp, erzak, gece

**Şimdi:** `dinlen` 8 saat, her yerde tam can.

- Kamp takımı, odun ve kişi başı erzak ister. Erzak kamp kurulmasa da her gün düşer, bitince ceza başlar.
- Kamp işleri: nöbet, yemek, onar ya da döv, yara sar, iz gizle, çalış, dertleş.
- Gece d20, tehdit sayısı ya da altıysa olay çıkar; ateş yanıyorsa sayıya 3 eklenir. Nöbetçi varsa baskın yenmez.
- Handa tam can, açıkta canın yarısı. Uzmanlık gelişmesi burada işler.

## 6. Yaşayan mekân

**Şimdi:** `bolge.mjs` yer başına 4 bölge veriyor, figürler yerinde duruyor.

- Her yerde 3 ile 5 durak, içeri ve dışarı (salon, mutfak, üst kat, ahır, avlu).
- Halkın saatlik rutini kodda; figürler duraklar arasında yürür, oturur, işini yapar. Usta yalnız tepkilerini yönetir.
- Yere tıklayınca eylem kutusuna `Ahıra yürüyorum, ` yazılır, devamını oyuncu yazar.
- Sunucu şu an herkese aynı `gorunum()`'u yolluyor, oyuncuya göre ayrılacak. Metin ortak kalır, sahne ayrılır.
- Hareket `threejs-motoru` kuralına uyar: tek saatin fonksiyonu, `?t=` bozulmaz. Şimdiki akıcılık korunur (1920x1080 dövüşte 56 fps).

## 7. Seçilen yedi fikir

- **Usta düşünce haber versin:** yapay zekâ cevap vermeyince belirgin uyarı, yeniden dene ve usta değiştir düğmesi. Şimdi yalnız sistem satırı çıkıyor.
- **Geçen bölümde:** masa açılınca kısa özet.
- **Ün:** yapılanlar bölgeye yayılır, halkın tavrını ve fiyatı değiştirir.
- **Haritaya ad verme:** bulunan yere oyuncu ad koyar, halk da kullanır.
- **Dünya sizsiz de dönsün:** kapalı geçen süre için sınırlı sayıda grup ve yer olayı, açılışta haber olarak.
- **Gizli hamle:** yalnız yazan ve usta görür, öteki oyunculara "bir şey yaptı" düşer. Metin sunucudan ötekilere hiç gitmemeli, 6. adımdaki kişiye özel görünüme dayanır.
- **Ölen karakter kaybolmasın:** mezarı, eşyası ve hatırası dünyada kalır, oyuncu yeni karakterle katılır.

## 8. Son deneme

- Testler: `node --test test/`. Son koşu `a5873fd` sonrası temizdi (alan 9, dünya 5, oyun 23, sunucu 6).
- İki tarayıcıyla en az 10 tur: sakin sahne, pusu, dövüş, kamp, kopma.
- Bir gerçek ustayla (Codex) ve kurallı ustayla. Deneme için ayrı `PORT` ve `DND_KAYIT` kullan.
- Masaüstü ve telefon boyunda karelere bak. Bakmadan "bitti" deme.
- `NOTLAR.md`, `SOZLESME.md`, `README.md`, `Kod-Haritasi.md` ve kasadaki `Threads.md` güncellenir.

## Dokunma

- `kayit/` içindeki masalar Enes'in, yalnız oku.
- `sinirAsar` ve `SINIR` davranışı aynı kalır. İşkence yazıyla, zarla ve bedeliyle oynanır.
- Serbest fikir engellenmez: tanınmayan eylem reddedilmez, zara gider.
- Funnel ve Linux sunucu işi durdu, Enes "devam" deyince başlar.
- GitHub deposu gizli (`Enes-Baron/dnd-masasi`), commit'ler oraya gider; herkese açmak ve dosya indirmek için önce Enes'e sor.

## S. Ses ve müzik

Enes 28 Aralık: "sesler eksikse onu da ayarlayabiliriz." Bugün: `web/ses.js` 9 ortam ve zar, vuruş, büyü, hasar, şifa, savaş seslerini kodla üretir; müzik yok, hiçbiri kulakla dinlenip onaylanmadı.

- Müzik: ACE-Step (`D:\ACE-Step\muzik.py`) ile sözsüz, kısık, döngüye uygun parçalar: sakin yol, yerleşim, gece, tekinsiz yer, dövüş. Sahne değişince yumuşak geçer, konuşmayı bastırmaz. Müzik ve efekt düzeyi ayrı ayarlanır.
- Yeni olay sesleri: 1 (zarın çatlaması, masanın kararması), 20 (altın patlama, ağır çekim darbe), elle atılan zarın masaya çarpması, kapı, para, adım, söylenti duyulması, kalabalık uğultusu.
- Yeni yer türleri ve hava (yağmur, rüzgâr, kum) ortam sesine yansır.
- Dosyalar telefonda oyunu bekletmez, sonradan yüklenir. İlk dokunuştan önce ses çıkmaz.
- Bitti: her ses sırayla çalınan bir dinleme sayfasından Enes'e dinletilir, beğenmediği değişir.

## Denenmemiş olanlar

Ses, sesli okuma, gerçek telefon, Claude ustası (limiti 30 Aralık 03:00'ten sonra açılıyor).
