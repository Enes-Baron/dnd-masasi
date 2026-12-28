# Notlar (28 Aralık 2026)

## Yapılamayanlar ve çözüm yolları

| Eksik | Çözüm yolu | Durum |
|---|---|---|
| Harita kaba, adlar kesiliyor, genişlik hissi yok | Altıgen maket kuruldu | Bitti |
| Dünya çok dolu: 31x31 karenin 644'ü (%67) yerleşim ya da özel yer | Yerleri seyrelt, araya yol ve yaban koy; mevcut kaydı bozmamak için yeni masalarda | Bitti (yeni masalarda) |
| Aynı 31x31 alanda 59 ad tekrar ediyor (en çok 3 kez) | Hece sayısını artır, yakın çevrede ad tekrarını engelle | Azaldı: 961 yerde 946 ayrı ad (yeni masalarda) |
| Akıcılık hedefin altında: Intel UHD, 1280x720, 32-36 fps (hedef 50) | Gölge seyrek yenilenir, düşük/yüksek görüntü ayarı (`arac/fps.mjs`) | Bitti (28 Aralık): Intel UHD, 1920x1080 ekranda dövüş karesi 28 ms'den 14 ms'e indi, ekranda 56 fps, düşükte 131. Önceki 51 fps 1280x720 ölçümüydü. Parlama tek geçişte birleşiyor (`web/post.js`), malzeme Lambert. Girişte inen veri 2634 KB'tan 624 KB'a, ikinci girişte 5 KB'a indi |
| Ev ağı dışından davet yok | Tailscale Funnel (sabit adres) ya da Cloudflare hızlı tünel (adres her açılışta değişir) | Enes'in onayı şart |
| Davette hangi adresin gönderileceği belirsiz | Tek adres önde, ötekiler "Başka adres" altında | Bitti |
| Dövüşte konum ve hareket yok | Her yerde 4 bölge; düğmeyle ya da yazarak geçilir, siper ve yüksek yer zarı etkiler | Bitti |
| Usta sahneyi tekrarlıyor, tam koşuda hiç zar istemedi (Codex) | Hafıza ve tekrar denetimi kodda, zarı kod zorlar | Bitti |
| Ses yok | Web Audio ile kodla (`web/ses.js`), usta sesli okuma ayarı | Bitti, kulakla dinlenmedi |
| Karakter görünüşü değiştirilemiyor | Enes "ileride" dedi | Bekliyor |

## Denenmeyenler
- Claude ustası: haftalık limit dolu, 30 Aralık 03:00'te açılıyor.
- OpenCode: ücretsiz hak dolu. Ollama ve LM Studio kurulu değil. Antigravity son sürümde yeniden denenmedi.
- Gerçek ikinci cihaz ve telefon. Ağ adresinden 200 yanıtı alındı, o kadar.
- Codex, Antigravity ve OpenCode hesap şartlarının arkadaşlarla oyuna izin verip vermediği doğrulanmadı.

## Harita: altıgen maket (Enes seçti, 28 Aralık)
Dünya altıgen karelerden kurulu, altı komşu, her adım 4 saat; ortak hesap `web/ortak/altigen.mjs`. Bitişik kareler görünür, iki kare ötedeki yerleşimler de seçilir, kalanı bulutla çevrili. Harita yalnız bir şey değişince çizilir. Tabla: `node arac/haritaveri.mjs`, sonra `/galeri/harita.html?veri=bas|yol&sec=5`; kareler: `bash arac/haritakare.sh`.
Yeni masalar `surum: 2`: karelerin üçte biri yerleşim ya da özel yer (eskiden üçte iki), adlar daha çeşitli. Eski masalar kendi dünyasında kalır.
Oyuncu haritaya 40 harflik not bırakır, masadaki herkes görür.

## Eylemler (28 Aralık)
- Öldürme ve vuruş niyetini kod okur (`oyun/niyet.mjs`), zar hemen gelir; usta geçiştiremez. Karşı koyanı olan iş (çalma, itme, kandırma, tehdit) de zarsız olmaz.
- Ölen kişi kodda ölüdür, usta geri getiremez; yalnız oyuncu diriltmeyi dener ve zar tutarsa döner. Cesedi yerde yatar, tıklanır.
- İşkence oynanır (`iskenceMi`): hep zarlı, tutarsa kurban konuşur; kurban, görenler ve haber zardan bağımsız işlenir.
- Cinsel şiddet ve ceset istismarı anlatılmaz: masa dışı tek söz, dünya değişmez, sıra oyuncuda kalır.
- Deneme: `node arac/ustasor.mjs codex "eylem"`, `node arac/cesetkare.mjs`.

## Büyük güncelleme (28 Aralık, Enes hepsini istedi)
- Bölgeler, zar dökümü (bonuslar tek tek, "oldu ama bedeli var", kusursuz, felaket), söz sırası, karakter etiketleri (uyan işte küçük bonus), grup hedefleri ve saatleri, kendiliğinden olay, ses, haritaya not.
- Kalabalıkta "en yakındakine saldırıyorum" isim sormadan çalışır. Ustanın araya kaçırdığı yabancı harf ve bozuk ad ayıklanır.
- Denendi: 42 test, iki tarayıcıyla kurallı ve Codex ustası, 1366x768 ve 390x780 kareler (`arac/kareler.mjs`), eski kaydın kopyası.
- Bilinen kusur: kurallı ustada zar istenen elde kendiliğinden olay atlanabilir; zar pencerede bazı açılarda figürü örter. Ses, sesli okuma ve gerçek telefon denenmedi.

## Sırada
Uzaktan davet: Tailscale Funnel ya da Cloudflare tüneli. Oyunu internete açar, Enes'in onayı şart.

## Kaynaklar
- Harita: https://fortheking.wiki.gg/wiki/Overworld · https://80.lv/articles/how-dorfromantik-expands-its-cozy-world-through-minimalist-design · https://www.gamesradar.com/top-7-amazing-video-game-maps-do-more-just-show-way-go · https://www.failbettergames.com/news/mapping-the-sunless-sea-geography-spoilers · https://wildermyth.com/wiki/Tile · https://www.westmarches.games/guide/hexcrawl
- Dövüş: https://slyflourish.com/fate_style_zones_in_5e.html · https://www.dndbeyond.com/posts/360-using-abstract-maps
- Zar: https://www.gamedeveloper.com/design/what-works-and-doesn-t-work-about-baldur-s-gate-3-s-use-of-d-d-systems · https://www.pcgamer.com/why-i-love-failing-in-disco-elysium · https://roll20.net/compendium/BITD/Rules:Setting%20Position%20and%20Effect
- Söz sırası: https://www.pcgamer.com/baldurs-gate-3s-simultaneous-turn-based-combat-is-a-blessing-for-multiplayer · https://theangrygm.com/everything-all-at-once/
- Karakter: https://walkingmind.evilhat.com/2014/06/25/nouns-and-verbs/ · https://slyflourish.com/rpg_tags.html · https://owlcat.games/news/60
- Dünya: https://glyphngrok.substack.com/p/creating-factions-in-an-open-world · https://roll20.net/compendium/BITD/Progress%20clocks
- Ses: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques · https://readium.org/speech/docs/WebSpeech.html
- Davet: https://tailscale.com/docs/features/tailscale-funnel · https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/
- Akıcılık: https://discourse.threejs.org/t/when-three-js-version-bigger-than-164-the-shadowmap-cant-be-cache-this-leads-to-a-decrease-in-rendering-performance/67687

## Referans raporu (28 Aralık 2026)
`rapor/referanslar.html`: 14 konu, 527 bağlantı, öne çıkanlar, bulunamayanlar. Veri `rapor/kaynaklar.json`. Yeniden üret: `node arac/raporyap.mjs rapor/harita.jpg rapor/secenekler.jpg`, denetle: `node arac/raporkare.mjs <klasör>`. Açıklamalar arama özetlerinden, sayfaların tamamı okunmadı.

## Oynanış raporu (28 Aralık 2026)
`rapor/oynanis.html`: uzun oynanış geri bildirimi, 9 konu, 42 kaynak, 21 soru; seçimler sayfanın altından kopyalanır. Metin ve sayılar `arac/oynanisyap.mjs` içinde. Üret: `node arac/oynanisyap.mjs`, denetle: `node arac/oynaniskare.mjs <klasör>`. Kaynaklar arama özetlerinden okundu. Oyun kodu değişmedi, Enes'in seçimleri bekleniyor.
Bilinen hata: `oyun/niyet.mjs` `RISK` listesinde "pusu" yok, pusu zarsız geçiyor.

Enes seçimlerini yaptı (28 Aralık): kararlar ve yapım sırası `YOL-HARITASI.md` içinde.
