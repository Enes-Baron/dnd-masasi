// Oynanış raporu -> rapor/oynanis.html (tek dosya). Kullanım: node arac/oynanisyap.mjs
import fs from 'node:fs';
const b64 = f => fs.readFileSync(f).toString('base64');
const LA = 'U+0000-00FF,U+0131,U+2000-206F', LE = 'U+0100-02FF,U+1E00-1EFF';
const font = (a, f, w, u) => `@font-face{font-family:"${a}";font-weight:${w};src:url(data:font/woff2;base64,${b64('node_modules/@fontsource/' + f)}) format("woff2");unicode-range:${u}}`;
const fontlar = [['Alegreya', 'alegreya'], ['Alegreya Sans', 'alegreya-sans']].flatMap(([A, s]) => [400, 700].flatMap(w => [font(A, `${s}/files/${s}-latin-${w}-normal.woff2`, w, LA), font(A, `${s}/files/${s}-latin-ext-${w}-normal.woff2`, w, LE)])).join('\n');
const tablo = (bas, sat) => `<div class="kay" tabindex="0"><table><thead><tr>${bas.map(b => `<th scope="col">${b}</th>`).join('')}</tr></thead><tbody>${sat.map(s => `<tr>${s.map((h, i) => i ? `<td data-b="${bas[i]}">${h}</td>` : `<th scope="row">${h}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const KONULAR = [
{ id: 'tur', ad: 'Tur ve iki yazı kutusu',
  simdi: 'Sakin sahnede ilk yazan ustaya gidiyor, öteki sıraya düşüyor. Ortada atılmamış zar varsa kimse yazamıyor. Dövüşte de yalnız sırası gelen yazıyor. 28 Aralık güncellemesinde sıraya alma geldi ama senin istediğin tur düzeni bu değil.',
  baska: [['Baldur’s Gate 3', 'https://www.pcgamer.com/baldurs-gate-3s-simultaneous-turn-based-combat-is-a-blessing-for-multiplayer', 'Sırası yan yana gelen arkadaşlar aynı anda oynar, bekleme azalır.'],
    ['EN World: önce söyle, sonra çöz', 'https://www.enworld.org/goto/post?id=7016460', 'Bir D&D ev kuralı. Herkes hamlesini bildirir, ardından hepsi birden çözülür.'],
    ['Greyhawk hamle sırası', 'https://media.wizards.com/2017/dnd/downloads/UAGreyhawkInitiative.pdf', 'Sırayı yaptığın işin türü belirler. Ok atan, kılıç sallayandan küçük zar atar.'],
    ['AI Dungeon', 'https://help.aidungeon.com/faq/how-to-play', 'Söz, eylem ve anlatı için ayrı giriş türleri var. Çok kişilik oyunda anlatım üçüncü şahsa geçiyor.']],
  oneri: `<p>Her tur herkes yazar. Söz ve eylem ayrı kutudadır, ikisini de doldurabilirsin, hangisinin önce olacağını değiştirebilirsin. Kutuların üstünde sıra çubuğu durur ve kimin yazdığını, kimin hazır olduğunu, kimin pas geçtiğini gösterir. Herkes hazır olunca usta hepsini sırayla işler, tek anlatıda verir.</p>
  <p>Senden önceki hamle seninkini bozarsa (vuracağın adam çoktan öldüyse) usta hamleni boşa saymaz, en yakın mantıklı hâline çevirir.</p>`,
  demo: 'tur',
  karar: [['sira', 'Sakin sahnede sıra neye göre olsun?', [['Her tur bir kişi kaysın', 'Kimse hep ilk ya da hep son olmaz.'], ['Hazır diyen önce gitsin', 'Hızlı akar ama yavaş yazan hep sona kalır.'], ['Çeviklik zarı', 'Dövüşteki gibi. Her tur fazladan zar demek.']]],
    ['dovustur', 'Dövüşte de herkes aynı anda mı yazsın?', [['Evet, çeviklik sırasıyla işlensin', 'Kimse beklemez, düşmanlar da sıraya girer.'], ['Hayır, sırası gelen yazsın', 'Şimdiki gibi. Daha satranç gibi, daha yavaş.']]],
    ['sure', 'Biri yazmazsa ne olsun?', [['Masa beklesin', 'Öteki oyuncular “onsuz devam” diyebilir.'], ['90 saniye sonra pas sayılsın', 'Akış durmaz, düşünen sıkışır.']]]] },
{ id: 'zar', ad: 'Her işe zar',
  simdi: 'Kod, içinde riskli kelime geçen yazıya zar istiyor. Listede olmayan iş zarsız geçiyor. Ustaya da “kolay işte ve konuşmada zar isteme” denmiş. Kayıtlarda 40 oyuncu yazısına yalnız 14 zar düşmüş, bir kısmı da hasar zarı.',
  baska: [['Tribality', 'https://www.tribality.com/2021/02/24/when-should-gms-ask-for-dice-rolls/', 'Klasik görüş: sonuç gerçekten belirsizse zar at.'],
    ['Gnome Stew', 'https://gnomestew.com/worry-about-failure/', '“Yalnız sonuç ilginçse zar attır” öğüdünü tartışıyor.'],
    ['Know Direction', 'https://knowdirectionpodcast.com/2022/07/behind-the-screens-why-i-have-players-make-easy-checks/', 'Senin tarafında. Kolay işte de attırıyor, oyuncular kartlarını böyle öğreniyormuş.'],
    ['Blades in the Dark', 'https://roll20.net/compendium/BITD/Rules:Setting%20Position%20and%20Effect', 'Zardan önce işin ne kadar tehlikeli olduğu belli olur: kontrollü, riskli, çaresiz.'],
    ['Karmik zar', 'https://www.escapistmagazine.com/how-do-karmic-rolls-work-in-baldurs-gate-3/', 'Baldur’s Gate 3 üst üste kötü gelmesini yumuşatır. İstersen kapatırsın.']],
  oneri: `<p>Listeyi ters çevirelim: <strong>her şey zarlı, yalnız küçük işler küçük zarlı.</strong> Kodun tanımadığı eylem de 20’lik zara gider, böylece pusu gibi iş arada kaynamaz.</p>`
  + tablo(['İş', 'Zar', 'Nasıl okunur'], [
    ['Küçük: selam verme, bira isteme, kapı açma', '10’luk şans zarı', 'İş zaten olur. 1 gelirse ufak bir aksilik, 10 gelirse güzel bir tesadüf eklenir.'],
    ['Gerçek deneme: ikna, tırmanma, pusu, büyü', '20’lik + nitelik + uzmanlık', 'Hedef sayıyı geçmen gerekir. Hedef, zarı atmadan önce görünür.'],
    ['Çılgınlık: ejderhayı tokatlama', '20’lik, hedef 20 ve üstü', 'Yasak yok. Tutarsa efsane, tutmazsa bedeli büyük.']])
  + `<p>Yan faydası hız. Bugün zarlı işte usta iki kez çağrılıyor: önce zar istiyor, sonra anlatıyor. Zar baştan atılırsa bir çağrı yeter.</p>
  <p>Tek itirazım, küçük işi 20’lik zarla “başaramadın”a bağlamak. Selam veremeyen kahraman üçüncü seferde bıktırır.</p>`,
  karar: [['kucuk', 'Küçük işte hangi zar?', [['10’luk şans zarı', 'On atışta bir aksilik, bir tesadüf.'], ['6’lık şans zarı', 'Altıda bir aksilik. Daha kaotik, daha komik.'], ['Hep 20’lik', 'Tek zar türü. Küçük işte de çuvallarsın.']]],
    ['bas', 'Zarı kim atsın?', [['Hamlesini yazan düğmeye bassın', 'Her hamlenin kendi zar anı olur.'], ['Herkes hazır olunca hepsi birden atılsın', 'Masaya aynı anda dökülür, daha hızlı.']]]] },
{ id: 'kritik', ad: '1 ve 20 gerçekten hissedilsin',
  simdi: '1 ve 20 kodda ayrı sonuç sayılıyor ama ustaya tek cümle olarak gidiyor. Somut etkisi yalnız saldırıda var: 20 fazladan hasar, 1 kendine hasar. Sözde ve öteki eylemlerde fark ustanın keyfine kalmış.',
  baska: [['Pathfinder 2', 'https://2e.aonprd.com/Rules.aspx?ID=2286', 'Dört sonuç var. 20 sonucu bir basamak yukarı, 1 bir basamak aşağı iter.'],
    ['EN World tartışması', 'https://www.enworld.org/goto/post?id=9803728', 'Uyarı: çok saldıran savaşçı çok da 1 atar. Ceza sertse en çok o çeker.'],
    ['Beceri tabloları', 'https://www.enworld.org/goto/post?id=8985441', 'Beceri zarları için ayrı kusursuz ve felaket listesi arayanların başlığı.'],
    ['Disco Elysium', 'https://www.pcgamer.com/why-i-love-failing-in-disco-elysium', 'Kaybetmek de eğlenceli ya da beklenmedik kapı açar.']],
  oneri: `<p>Etkiyi kod seçsin, usta yalnız anlatsın. Her iş türünün kendi kusursuz ve felaket listesi olur, içinden duruma uyan biri çekilir. Usta “bir şey olmadı” deyip geçemez, çünkü sonuç çoktan yazılmıştır. Düşman da 1 atar.</p>`,
  demo: 'kritik',
  karar: [['sertlik', 'Felaket ne kadar can yaksın?', [['İş türüne göre', 'Sözde rezil olursun, dövüşte silahın düşer, büyüde sahne karışır.'], ['Acımasız', 'Uzuv kaybı, kalıcı düşman, kırılan efsane eşya da listede olur.'], ['Çoğu komik', 'Can yakmaz, güldürür.']]],
    ['kader', 'Felaket atan bir şey kazansın mı?', [['Kader puanı kazansın', 'Sonra bir zarı yeniden atmak için harcarsın, en çok 3 tane birikir.'], ['Hayır', '1 geldiyse geldi.']]]] },
{ id: 'pusu', ad: 'Pusu ve gizlilik',
  simdi: 'Kodda hata var. Riskli kelimeler arasında “gizlice” ve “saklan” geçiyor, “pusu” geçmiyor. Purna kapıda pusu kurunca zar istenmedi, Boran çıkıp fark etti, dövüş başladı. Zar ancak ondan sonra atıldı ve 1 geldi. Dövüşte baskın diye bir kural da yok.',
  baska: [['Baldur’s Gate 3', 'https://bg3.wiki/wiki/Surprised_(condition)', 'Gafil avlanan, dövüşün ilk turunu kaybeder.'],
    ['Assassinate: Ambush', 'https://baldursgate3.wiki.fextralife.com/Assassinate+Ambush', 'Suikastçının gafil hedefe tutan her vuruşu kritiktir.'],
    ['D&D 2024', 'https://comicbook.com/gaming/news/dungeons-dragons-surprise-rules-2024-players-handbook', 'Yumuşatmışlar: gafil avlanan tur kaybetmez, sıra zarını dezavantajla atar.'],
    ['Grupça gizlenme', 'https://www.enworld.org/goto/post?id=8576673', 'Herkes atar, yarısı tutturursa grup geçer. Tek hatanın yaktığı işte bu kural önerilmiyor.']],
  oneri: `<p>Pusu iki adım olsun: önce saklanma zarı, sonra darbe. Hedef sayı, karşı taraftaki en dikkatli kişiden gelir. Karanlık, kalabalık, zırh sesi ve sırtındaki yük onu değiştirir.</p>`
  + tablo(['Zar', 'Pusuda ne olur'], [['Kusursuz', 'Hedef yalnız ve arkası dönük gelir. İlk darben kendiliğinden kritik.'], ['Oldu', 'İlk tur sizin, düşman o tur bir şey yapamaz.'], ['Olmadı', 'Sesini duyar, “kim var orada” der. Dövüş hemen başlamaz: kaçar, konuşur ya da saldırırsın.'], ['Felaket', 'Meğer o seni bekliyormuş. İlk tur onların.']])
  + `<p>Purna’nın pususu bu kuralla “Olmadı” çıksaydı bile, dövüşten önce bir hamle hakkı daha olurdu.</p>`,
  karar: [['baskin', 'Baskın yiyen ne kaybetsin?', [['İlk turunu', 'Baldur’s Gate 3 gibi. Pusu kurmaya değer. Size de yapılır.'], ['Sırada sona düşsün', 'D&D 2024 gibi, daha yumuşak.']]],
    ['grupgizli', 'Grupça gizlenirken?', [['Yolculukta yarısı yetsin, nöbetçi önünde en kötü zar geçsin', 'Duruma göre iki kural.'], ['Hep yarısı yetsin', 'Zırhlı arkadaş herkesi yakmaz.']]]] },
{ id: 'uzman', ad: 'Uzmanlıklar',
  simdi: 'Altı nitelik, seviyeyle büyüyen ustalık ve senin yazdığın üç etiket var. Etiket uyduğu işte küçük bonus veriyor. Demircilik ya da gizlilik gibi ayrı bir sayı yok.',
  baska: [['Basic Roleplaying', 'https://brp.chaosium.com/basic-roleplaying/3-0-system/3-5-experience/', 'İşe yarattığın beceriyi işaretlersin. Macera arasında zar atarsın, sayın yüksekse gelişmesi zorlaşır.'],
    ['Skyrim', 'https://en.uesp.net/wiki/Skyrim:Leveling', 'Kullandıkça gelişir. Öğretmenden ve kitaptan da öğrenilir.'],
    ['Valheim', 'https://www.gameskinny.com/tips/valheim-skills-and-how-to-level-them-up/', 'Silah becerisi genelde ancak düşmana vurunca artar, boşa sallamak saymaz.'],
    ['D&D 2024 aletleri', 'https://www.wargamer.com/dnd/tools', 'Hem beceriyi hem aleti biliyorsan avantajla atarsın.'],
    ['D&D 2024 üretim', 'https://www.dndbeyond.com/posts/1788-lets-explore-the-crafting-rules-in-the-2024', 'Eşya yapmak için doğru alet, o alette yetkinlik ve fiyatın yarısı kadar malzeme ister.']],
  oneri: `<p>Her uzmanlık 0 ile 20 arası bir sayı. Zara üçte biri eklenir. 18’i olduğu gibi eklesek hiçbir zar kaybedilmezdi.</p>`
  + tablo(['Gizlilik', 'Zara eklenen', 'Hedef 12, Çeviklik +2 iken tutma şansı'], [['0', '+0', '%55'], ['10', '+3', '%70'], ['18', '+6', '%85']])
  + `<p>Sayının yanında 5, 10, 15 ve 20’de yeni bir iş açılır. “Demircilik 10” böylece kartta duran bir rakam olmaz:</p>`
  + tablo(['Uzmanlık', '5', '10', '15', '20'], [
    ['Demircilik', 'Kırığı onarır', 'Silah ve zırh döver', 'Eşyaya özellik katar', 'Adını taşıyan bir eser yapar'],
    ['Gizlilik', 'Kalabalıkta kaybolur', 'Yükü gizliliğini bozmaz', 'Dövüşün ortasında saklanır', 'Bir kez, görülmüşken bile yok olur'],
    ['İkna', 'Fiyat kırar', 'Kavgayı sözle durdurur', 'Düşman saflarından adam çeler', 'Bir kalabalığı ayaklandırır'],
    ['Şifacılık', 'Kanamayı durdurur', 'Kampta fazladan can verir', 'Ölmek üzere olanı döndürür', 'Hastalık ve laneti çözer']])
  + `<p><strong>Gelişme:</strong> bir uzmanlıkla iş başardığında ya da felaket attığında yanına işaret konur. Kampta 20’lik atarsın, sayının üstünde gelirse 1 puan artar. 5’ten 6’ya çıkmak kolay, 18’den 19’a onda bir.</p>
  <p><strong>Liste:</strong> Gizlilik, El çabukluğu, Atletizm, Gözcülük, İz sürme, Hayatta kalma, İkna, Yalan, Gözdağı, Şifacılık, Demircilik, Simya, Aşçılık, Tuzakçılık, Büyü bilgisi, Hayvandan anlama. Bir tane de sen uydurursun: “mezar soyma”, “sarhoş dövüşü”.</p>`,
  karar: [['basla', 'Başta kaç puan?', [['Sınıftan hazır, üstüne serbest puan', 'İkisi 8’den, üçü 5’ten başlar, 6 puanı sen dağıtırsın.'], ['Hepsini ben dağıtayım', 'Tam serbest, karakter kurmak uzar.'], ['Hepsi sıfırdan', 'Ne yaparsan o olursun. İlk saatler zor geçer.']]],
    ['gelisim', 'Nasıl gelişsin?', [['Yaptıkça', 'İşaret topla, kampta zar at.'], ['Seviye atlayınca puan dağıt', 'Basit, ama hiç dövmediğin demirde ustalaşırsın.'], ['İkisi birden', 'En hızlı büyüme.']]]] },
{ id: 'envanter', ad: 'Envanter',
  simdi: 'Eşya, en çok 24 satırlık düz bir isim listesi. Boyu, ağırlığı, özelliği yok. “Paslı hançer” ile “ejder dişi hançer” kod için aynı şey.',
  baska: [['Resident Evil 7', 'https://www.gamesradar.com/resident-evil-7-backpacks-locations-inventory-expansion', 'Çoğu rehbere göre 12 kareyle başlarsın, bulunan üç çantanın her biri 4 kare açar.'],
    ['Resident Evil 4', 'https://screenrant.com/resident-evil-village-inventory-re4-attache-case-better/', 'Her eşyanın kendi kare sayısı var. Yerleştirmesi başlı başına oyun.'],
    ['Backpack Hero', 'https://store.epicgames.com/news/backpack-hero-makes-inventory-management-a-blissful-delight', 'Eşyanın çantadaki yeri gücünü değiştirir. Döndürüp sığdırırsın.'],
    ['Mausritter', 'https://www.prismaticwasteland.com/blog/mausritter-boxed-set-review', 'Açlık ve yorgunluk da çantada kare kaplar.'],
    ['Izgara çantanın tuzakları', 'https://saschb2b.github.io/game-mechanics/concepts/grid-inventory', 'Şekiller birbirine benzerse kareler anlamsız kalır. Komşuluk kuralı çoğalırsa kimse çözemez.'],
    ['D&D’de yük', 'https://www.enworld.org/threads/encumbrance-variant.535657/', 'Yük kademeleri Güç’le ölçülür, ağırlaştıkça yavaşlarsın.']],
  oneri: `<p>Üstünde 12 kare var. Sırt çantası 8 kare daha açar, ama hem kendisi ağır hem de seni daha çok yüklenmeye iter. Kareler ne kadar <em>yer</em> olduğunu, yük ne kadar <em>taşıyabildiğini</em> söyler. Güç 10 ise 10 yüke kadar rahatsın.</p>`,
  demo: 'canta',
  sonra: tablo(['Durum', 'Yük', 'Etkisi'], [['Rahat', 'Güç kadar', 'Etkisi yok.'], ['Yüklü', 'Güç’ün iki katına kadar', 'Gizlilik, kaçma ve tırmanma 2 azalır.'], ['Ezilmiş', 'Güç’ün üç katına kadar', '5 azalır, dövüşte yer değiştiremezsin. Çantayı yere atmak bir hamle.']])
  + `<p>Eşyanın bir türü, boyu, yükü ve sağlamlığı olur. Bazılarının özelliği de olur, bir kısmı ilk başta gizlidir:</p>
  <ul class="esya"><li><b>Boran’ın hançeri</b> Arkadan vurunca bir zar fazla. Boran’ı tanıyanlar görürse tepki verir.</li><li><b>Kül feneri</b> Görünmeyeni gösterir. Yakan da uzaktan görünür.</li><li><b>Aç kılıç</b> Her ölümde keskinleşir. Üç gün kan görmezse seni keser.</li><li><b>Yarım sikke</b> Hiçbir işe yaramaz. Diğer yarısı dünyada bir yerde.</li></ul>
  <p>Usta yeni eşya uydurabilsin, ama boyunu, yükünü ve gücünü kod sınırlasın. Yoksa üçüncü elde herkesin tanrı öldüren kılıcı olur.</p>`,
  karar: [['sekil', 'Eşya boyları?', [['Değişik dikdörtgenler, döndürülebilir', 'Resident Evil 4’e yakın. Kılıç 1×3, balta 2×3.'], ['En çok 2 kare', 'Resident Evil 7’ye daha yakın. Hızlı ama bulmacası az.']]],
    ['yaraKare', 'Açlık ve yara da kare kaplasın mı?', [['Yalnız ağır yara ve lanet', 'Nadir olur, olunca acıtır.'], ['Evet, hepsi', 'Daha sert hayatta kalma oyunu.'], ['Hayır', 'Çanta yalnız eşyanın.']]],
    ['yakin', 'Yan yana eşyalar birbirini etkilesin mi?', [['Şimdilik hayır', 'Önce sığdırma otursun.'], ['Birkaç özel eşyada', 'Buz taşı yanındaki eti bozdurmaz gibi.']]]] },
{ id: 'kamp', ad: 'Kamp',
  simdi: 'Tek bir Uyu düğmesi var, geceyi geçirip can veriyor. Yeri, malzemesi, riski yok.',
  baska: [['Darkest Dungeon', 'https://darkestdungeon.wiki.gg/wiki/Camp', 'Kamp odun ister. Kahramanlar ateş başında kendi kamp yeteneklerini kullanır.'],
    ['Gece baskını', 'https://darkestdungeon.wiki.gg/wiki/Night-Time_Ambush', 'Wiki’ye göre kamptan sonra %33 baskın ihtimali var. Bazı yetenekler önler.'],
    ['Baldur’s Gate 3', 'https://bg3.wiki/wiki/Camp', 'Hikâye olaylarının çoğu kampta, dinlenmeye başlarken çıkar.'],
    ['Ironsworn', 'https://celestialisle.pages.dev/systems/Ironsworn/Make-Camp', 'Erzağınla zar atarsın. İyi gelirse herkes iki, ortaysa bir kamp işi seçer.']],
  oneri: `<p>Kamp takımı, odun ve kişi başı bir erzak ister. Masada gerçek bir kamp sahnesi kurulur: çadır, ateş, gece. Sonra herkes bir iş seçer.</p>`
  + tablo(['Kamp işi', 'Kazancı'], [['Nöbet tut', 'Baskın gelirse gafil avlanmazsınız. Sen az dinlenirsin.'], ['Yemek yap', 'Aşçılık zarı. Tutarsa herkese ertesi güne bir bonus.'], ['Onar ya da döv', 'Demircilik zarı, eşyanın sağlamlığı döner.'], ['Yara sar', 'Şifacılık zarı, fazladan can.'], ['İz gizle', 'Baskın ihtimali düşer.'], ['Çalış', 'İşaretli bir uzmanlığına ikinci gelişme zarı.'], ['Dertleş', 'Birine geçmişinden bir şey anlat, ikinize de kader puanı.']])
  + `<p><strong>Gece zarı:</strong> 20’lik atılır. Yerin tehdidine eşit ya da altındaysa bir şey olur. Ateş yaktıysanız tehdit 3 artar. Olan şey hep dövüş değildir: yolunu kaybetmiş bir çocuk, uzakta yanan bir köy, çantayı kurcalayan bir tilki. Uzmanlık zarları da burada atılır.</p>`,
  karar: [['erzak', 'Erzak ne kadar sıkı olsun?', [['Yalnız kamp ve uzun yolda', 'Muhasebeye dönmez.'], ['Her gün', 'Aç kalan zayıflar.'], ['Hiç', 'Kamp bedava.']]],
    ['uyu', 'Kampsız uyunsun mu?', [['Handa rahat, açıkta kötü uyku', 'Açıkta canının yarısı döner.'], ['Hayır', 'Ya han ya kamp.']]]] },
{ id: 'yasayan', ad: 'Yaşayan mekân',
  simdi: 'Her yerin tek sahnesi var. Oyuncular önde, halk karşıda, eşyalar sabit. Bölgeye yürüme yalnız dövüşte çalışıyor. Usta arada bir olay yazıyor ama masadaki figürler kımıldamıyor. Haklısın, bu düzelmedi.',
  baska: [['Oblivion ve rutinler', 'https://fictionhorizon.com/games-with-npc-schedules-youll-actually-notice/', 'Halk yer, çalışır, gezer, uyur. Acıkınca ya da korkunca planı değişir.'],
    ['Saate bağlı halk', 'https://tvtropes.org/pmwiki/pmwiki.php/Main/NPCScheduling', 'Tam benzetim değil, saate göre başka yerde olmak bile yetiyor.'],
    ['Unity tartışması', 'https://discussions.unity.com/t/curating-data-driven-world-state/674967', 'İşi yer söyler: demirci sabah yedide örsün önüne gelince dövmeye başlar.'],
    ['Smallville', 'https://arxiv.org/abs/2304.03442/', 'Yapay zekâyla yaşayan 25 kasabalı, tek bir fikirden sevgililer günü partisi düzenlemiş.'],
    ['The Alexandrian', 'https://thealexandrian.net/wordpress/48666/roleplaying-games/pointcrawls', 'Yerler, yollarla bağlı duraklardır. Durağın içinde başka duraklar olabilir.'],
    ['Maniac Mansion', 'https://www.pcgamer.com/how-maniac-mansions-verb-object-interface-revolutionised-adventure-games', '“Şuraya yürü” komutunu tıklayarak kurma fikrinin atası.']],
  oneri: `<p><strong>İçi dışı:</strong> her yer 3 ile 5 duraktan oluşur. Hanın avlusu, salonu, mutfağı, üst katı ve ahırı ayrı küçük maketlerdir. Kapıya tıklayınca oraya geçersin.</p>
  <p><strong>Rutin:</strong> herkesin saate göre yeri ve işi olur. Hancı sabah mutfakta, akşam tezgâhta. Figürler durakta gezinir, oturur, birbirine döner, konuşana bakar. Bunu kod yapar, yapay zekâyı beklemez. Siz bir şey yapınca rutin bozulur: kavga çıkarsa kimi kaçar, kimi izler.</p>
  <p><strong>Tıkla, yaz:</strong> en üstteki sahnede denediğin şey. Tıkladığın yer cümlenin başına yazılır, figürünün gölgesi orada belirir, devamını sen getirirsin.</p>`,
  karar: [['ayril', 'Biri ahırda, biri salondayken ekranda ne görünsün?', [['Herkes kendi yerini görsün', 'Tek bilgisayarda oynarken hamlesi işlenenin yeri görünür.'], ['Hep aynı yer', 'Grup ayrılamaz, yapması daha kolay.']]],
    ['duyma', 'Başka durakta konuşulanı duyayım mı?', [['Hayır, yalnız orada olan görsün', 'Gizli iş çevirebilirsin. Dönünce anlatırsın ya da anlatmazsın.'], ['Evet, herkes her şeyi okusun', 'Kimse kopmaz.']]],
    ['derin', 'Halk ne kadar derin yaşasın?', [['Rutini kod, tepkiyi usta yönetsin', 'Akıcı. Yapay zekâ yalnız gerekince çağrılır.'], ['Önemli kişilerin planını da yapay zekâ yazsın', 'Daha canlı ama kota yer, geç gelir.']]]] },
{ id: 'dunya', ad: 'Rastgele başlangıç ve büyüyen dünya',
  simdi: 'Dünya her masada zaten başka tohumdan çıkıyor ve ucu yok. Ama ortadaki kare sabit: hep Son Ocak Hanı, hep Müzeyyen Külbaşı. Çevresi de hep kül, ova ya da orman. O yüzden her oyun aynı geliyor.',
  baska: [['Sonsuz dünya kurmak', 'https://spin.atomicobject.com/infinite-procedurally-generated-world/', 'Her parça ana tohum ve konumundan üretilir. Uzaklaşınca silinse de dönünce aynısı çıkar.'],
    ['Valheim', 'https://www.gamepressure.com/valheim/world-how-is-it-generated/zfe2ce', 'Hangi bölgenin nerede çıkacağını merkeze uzaklık belirler.'],
    ['Handa başlama', 'https://www.dndbeyond.com/posts/980-ditch-the-tavern-7-other-settings-to-kick-off-your', 'Yedi başka açılış: şenlik, yol, dövüş çukuru, zindan, rüya...'],
    ['Minecraft isteği', 'https://feedback.minecraft.net/hc/en-us/community/posts/360048384912-Filter-world-seeds-based-on-world-spawn-location', 'Oyuncular başlangıcın köye ya da belli bir bölgeye yakın olmasını seçmek istiyor.']],
  oneri: `<p>Başlangıç da tohumdan gelsin: bölge, yer, saat, hava ve <strong>içine düştüğünüz durum</strong>. Tehlike dünyanın ortasından değil sizin başladığınız yerden ölçülür. Çölde başlasanız da ilk çevre oynanır kalır.</p>
  <p>Dünya sınırsız kalır, siz yürüdükçe açılır. Her masada bölge adları, halklar ve gruplar da yeniden dağıtılır. Bayılınca hana değil, en son güvende olduğunuz yere dönersiniz.</p>`,
  demo: 'baslangic',
  karar: [['acilis', 'Nasıl başlayalım?', [['Tam rastgele durum', 'Zindanda da uyanabilirsin, düğünde de.'], ['Üç durum çıksın, masa seçsin', 'Yine rastgele ama istemediğinizden kaçarsınız.'], ['Karakterlerin memleketinden', 'Geçmişinize bağlı, daha az sürprizli.']]],
    ['birlikte', 'Karakterler tanışık mı başlasın?', [['Durum belirlesin', 'Aynı hücrede yabancı ya da aynı gemide tayfa.'], ['Hep tanışık', 'Oyun çabuk başlar.'], ['Ayrı yerlerde', 'Buluşması güzel, ilk saat dağınık.']]]] },
];

const FIKIR = [['Gizli hamle', 'Yalnız ustanın gördüğü bir yazı. Arkadaşının cebinden çalarsın, o ancak zarı kötü gelirse anlar.'],
  ['Dünya sizsiz de dönsün', 'Her kampta uzaktaki gruplar bir adım atar. Sabah bir haber gelir, bazen sizin yaptığınızın sonucu.'],
  ['Ün', 'Handa yaptığın üç köy öteye dedikoduyla ulaşır, yolda da değişir. “Boran’ı arkadan bıçaklayan” diye tanınırsın.'],
  ['Haritaya ad verme', 'İlk bulduğunuz yerin adını siz koyarsınız, halk da öyle demeye başlar.'],
  ['Geçen bölümde', 'Masa yeniden açılınca usta üç cümleyle özet geçer, yarım kalan işleri hatırlatır.'],
  ['Ölen karakter kaybolmasın', 'Ölen karakterin mezarı, eşyası ve hikâyesi haritada kalır. Yeni karakterin bulabilir.'],
  ['Usta düşünce haber versin', 'Kayıtlarda yapay zekâ kotası ya da girişi düşünce oyun sessizce kurallı ustaya geçmiş, saçma cevaplar oradan. Masada açıkça yazmalı, oyuna başlamadan denenmeli.']];
const SIRA = [['Tur çekirdeği', 'İki kutu, “isim: söz” satırları, sıra çubuğu, her işe zar, 1 ve 20 listeleri, pusu. Hepsi aynı yere dokunuyor, birlikte yapılmalı.', 'Büyük'],
  ['Rastgele başlangıç', 'Bağımsız ve hemen fark edilir.', 'Küçük'], ['Uzmanlıklar', 'Zar düzeni oturunca üstüne biner.', 'Orta'],
  ['Envanter, ardından kamp', 'Kamp; erzak, onarım ve uzmanlık ister. O yüzden arkadan gelir.', 'Büyük'],
  ['Yaşayan mekân', 'İç mekân maketleri, yürüyen figürler, tıkla ve yaz. En çok görsel iş burada.', 'En büyük']];

const karar = ([id, soru, sec]) => `<fieldset class="karar" data-soru="${soru}"><legend>${soru}</legend>${sec.map(([a, b], i) => `<label><input type="radio" name="${id}" value="${a}"><span><b>${a}</b>${i ? '' : ' <em>favorim</em>'}<small>${b}</small></span></label>`).join('')}</fieldset>`;
const DEMO = {
  tur: `<div class="demo" id="d-tur"><h3>Şöyle dururdu</h3><ol class="cubuk"><li class="hazir"><b>Purna</b>hazır</li><li class="sen"><b>Ferit</b>sen</li><li><b>Mira</b>yazıyor</li><li class="pas"><b>Bora</b>pas</li></ol>
  <div class="kutular"><label class="soz">Söz<input id="t-soz" value="Bu gece kimse dışarı çıkmıyor."></label><label class="eyl">Eylem<input id="t-eyl" value="kapının sürgüsünü indiriyorum"></label></div>
  <div class="dug"><button type="button" id="t-yer">Yerlerini değiştir</button><button type="button" id="t-at" class="ana">Zarı at ve hazır ol</button></div>
  <div class="gunluk" id="t-gun" aria-live="polite"></div></div>`,
  kritik: `<div class="demo" id="d-krt"><h3>Aynı hamle, dört ayrı son</h3><div class="sekme" role="group" aria-label="Hamle"></div><p class="hamle" id="k-hamle"></p>
  <div class="zarsat"><div class="d20" id="k-zar" aria-hidden="true">20</div><div aria-live="polite"><b id="k-ad"></b><p id="k-son"></p></div></div>
  <div class="dug"><button type="button" class="ana" id="k-at">Zar at</button><button type="button" id="k-1">1 gelsin</button><button type="button" id="k-20">20 gelsin</button></div></div>`,
  canta: `<div class="demo" id="d-cnt"><h3>Sığdırmayı dene</h3><p class="yard">Eşyaya bas, sonra koyacağın kareye bas. Karedeki eşyaya basarsan geri alırsın.</p>
  <div class="cnt"><div><div id="c-izgara"></div><label class="takili"><input type="checkbox" id="c-canta"> Sırt çantasını tak</label></div><div><div id="c-liste"></div><div class="dug"><button type="button" id="c-don">Döndür</button><button type="button" id="c-bos">Boşalt</button></div>
  <p id="c-yuk"></p><div class="terazi"><i></i></div><p id="c-not" aria-live="polite"></p></div></div></div>`,
  baslangic: `<div class="demo" id="d-bas"><h3>Bir başlangıç çek</h3><p id="b-yazi" aria-live="polite"></p><div class="dug"><button type="button" class="ana" id="b-at">Başka dünya</button></div></div>` };

const bolum = k => `<section class="konu" id="${k.id}"><h2>${k.ad}</h2>
<div class="simdi"><h3>Şu an</h3><p>${k.simdi}</p></div>
<div class="oneri"><h3>Önerim</h3>${k.oneri}</div>${k.demo ? DEMO[k.demo] : ''}${k.sonra ? `<div class="oneri">${k.sonra}</div>` : ''}
<h3>Başkaları nasıl yapmış</h3><ul class="kay-l">${k.baska.map(([a, u, t]) => `<li><a href="${u}" target="_blank" rel="noopener">${a}</a><p>${t}</p></li>`).join('')}</ul>
<div class="kararlar">${k.karar.map(karar).join('')}</div></section>`;

const KISA = { tur: 'Tur', zar: 'Zar', kritik: '1 ve 20', pusu: 'Pusu', uzman: 'Uzmanlık', envanter: 'Envanter', kamp: 'Kamp', yasayan: 'Yaşayan mekân', dunya: 'Dünya' };
const NOKTA = [[36, 31, 'Ahıra'], [53, 27, 'Hanın kapısına'], [51, 55, 'Ateşin başına'], [69, 27, 'Arabanın yanına'], [15, 42, 'Kayaların arkasına'], [44, 37, 'Kapıdaki kadının yanına'], [4, 44, 'Fenerin altına'], [83, 40, 'Yanan kayaya']];
const js = fs.readFileSync('arac/oynanis.istemci.js', 'utf8'), css = fs.readFileSync('arac/oynanis.css', 'utf8');
const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DnD Masası oynanış raporu</title><style>${fontlar}\n${css}</style></head><body>
<header class="tabla"><div><div><h1>Masa nasıl canlanır?</h1><p>Oynarken takıldığın her şeyin kodda sebebini buldum, başkaları nasıl çözmüş diye baktım. Her konunun sonunda sana sorum var. Seçimlerini en altta tek mesaj olarak kopyalarsın.</p><p>Resim oyunun şimdiki hâli. Noktalara bas: yürüyeceğin yer yazılır, eylemini sen eklersin.</p></div>
<div class="sahne"><div class="resim"><img src="data:image/jpeg;base64,${b64('rapor/han.jpg')}" alt="Oyunun şimdiki han sahnesi: dört oyuncu önde, üç kişi karşıda duruyor" width="1400">${NOKTA.map(([x, y, a]) => `<button type="button" class="nokta" style="left:${x}%;top:${y}%" data-y="${a}" aria-label="${a} yürü"></button>`).join('')}</div>
<label class="cumle">Eylem<input id="h-yaz" placeholder="Sahnede bir yere bas"></label></div></div></header>
<nav aria-label="Konular"><ul>${KONULAR.map(k => `<li><a href="#${k.id}">${KISA[k.id]}</a></li>`).join('')}<li><a href="#fikir">Fikirlerim</a></li><li><a href="#sirasi">Yapım sırası</a></li><li><a href="#secim">Seçimlerin</a></li></ul></nav>
<main>${KONULAR.map(bolum).join('')}
<section class="konu" id="fikir"><h2>Benim fikirlerim</h2><p>Bunları sen istemedin. Beğendiğini işaretle.</p><div class="fikir">${FIKIR.map(([a, b]) => `<label><input type="checkbox" value="${a}"><span><b>${a}</b><small>${b}</small></span></label>`).join('')}</div></section>
<section class="konu" id="sirasi"><h2>Yapım sırası</h2><p>Hangi sırayla yaparsam en az şey iki kere yazılır, ona göre dizdim. Eski kayıtların bozulmaz, yeni kurallar yeni masalarda çalışır.</p><ol class="sira">${SIRA.map(([a, b, c]) => `<li><b>${a}</b> <span>${c} iş</span><p>${b}</p></li>`).join('')}</ol></section>
<section class="konu" id="secim"><h2>Seçimlerin</h2><div class="dug"><button type="button" id="s-fav">Boşlara favorini koy</button><button type="button" id="s-kop" class="ana">Seçimleri kopyala</button></div><p id="s-dur" aria-live="polite"></p><textarea id="s-met" readonly rows="14" aria-label="Seçimlerin"></textarea></section>
<footer><p>Kaynakları arama sonuçlarındaki özetlerinden okudum, sayfaların tamamını tek tek açmadım. Sayı veren kaynaklar oyun rehberleri ve forumlar, yamayla değişmiş olabilir. Resident Evil 7’nin başlangıç karesinde kaynaklar ayrışıyor: rehberler 12, Wikipedia 8 artı 4 kısayol diyor. Önerilerdeki sayılar benim başlangıç ayarım, oynayınca değişir.</p></footer></main>
<script>${js}</script></body></html>`;
fs.writeFileSync('rapor/oynanis.html', html); console.log((html.length / 1024 | 0) + ' KB', KONULAR.reduce((n, k) => n + k.baska.length, 0) + ' kaynak', KONULAR.reduce((n, k) => n + k.karar.length, 0) + ' karar');
