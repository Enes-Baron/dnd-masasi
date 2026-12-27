# Notlar (28 Aralık 2026)

## Yapılamayanlar ve çözüm yolları

| Eksik | Çözüm yolu | Durum |
|---|---|---|
| Harita kaba, adlar kesiliyor, genişlik hissi yok | Beş stil örneği çizildi | Enes seçecek |
| Dünya çok dolu: 31x31 karenin 644'ü (%67) yerleşim ya da özel yer | Yerleri seyrelt, araya yol ve yaban koy; mevcut kaydı bozmamak için yeni masalarda | Haritayla birlikte |
| Aynı 31x31 alanda 59 ad tekrar ediyor (en çok 3 kez) | Hece sayısını artır, yakın çevrede ad tekrarını engelle | Haritayla birlikte |
| Akıcılık hedefin altında: Intel UHD, 1280x720, 32-36 fps (hedef 50) | Duran gölgeyi dondur, gölge atan ışığı 1-2'ye indir, düşük/yüksek görüntü ayarı (efektsiz ölçüm 90 fps) | Yapılacak |
| Ev ağı dışından davet yok | Tailscale Funnel (sabit adres) ya da Cloudflare hızlı tünel (adres her açılışta değişir) | Enes'in onayı şart |
| Davette hangi adresin gönderileceği belirsiz | Tek adresi öne çıkar, ötekileri gizle | Yapılacak |
| Dövüşte konum ve hareket yok | Bölgeler (aşağıda) | Sırası gelince sorulacak |
| Usta sahneyi tekrarlıyor, tam koşuda hiç zar istemedi (Codex) | Son sahneyi "tekrarlama" diye ver, riskli eylemde zarı kod zorlasın | Zar konusuyla |
| Ses yok | Ateş, yağmur, rüzgâr Web Audio ile kodla; müzik ACE-Step ile | Sırası gelince |
| Karakter görünüşü değiştirilemiyor | Enes "ileride" dedi | Bekliyor |

## Denenmeyenler
- Claude ustası: haftalık limit dolu, 30 Aralık 03:00'te açılıyor.
- OpenCode: ücretsiz hak dolu. Ollama ve LM Studio kurulu değil. Antigravity son sürümde yeniden denenmedi.
- Gerçek ikinci cihaz ve telefon. Ağ adresinden 200 yanıtı alındı, o kadar.
- Codex, Antigravity ve OpenCode hesap şartlarının arkadaşlarla oyuna izin verip vermediği doğrulanmadı.

## Harita: beş stil
Örnekler: sunucu açıkken `/galeri/harita.html?s=1` … `5`. Veri `node arac/haritaveri.mjs` ile üretilir; keşfedilen alan örnek için uydurmadır, el yazısı notlar da.
1. **Altıgen maket** (For The King, Dorfromantik). Favori. Bedeli: kare komşuluğu altıgene çevrilir, model çizimi birleştirilmeli (örnekte 1293 çizim).
2. **Kabartma arazi** (Skyrim). En "gerçek" duran; adları okumak zor, en ağır iş.
3. **Parşömen** (Sunless Sea). Hafif, çok geniş alan sığar; low poly masadan kopuk.
4. **Resimli karolar** (Wildermyth, Curious Expedition). Kart oyunu hissi; dünya parçalı durur.
5. **Kendi çizdiğiniz kâğıt** (West Marches). En serbest; görsel olarak en sade.

Hangisi seçilirse seçilsin oyuncunun haritaya not ve işaret koyması eklenebilir.

## Sırada sorulacak konular ve favoriler
1. Dövüş düzeni: bölgeler (yakın, uzak, çatı, köprü…). Izgara serbest fikri kısıtlar.
2. Zar: BG3 gibi bonusları görünen zar + "başardın ama bedeli var" sonucu.
3. Söz sırası: sakin sahnede herkes yazar, usta tek anlatır; dövüşte sıra.
4. Karakter serbestliği: sınıfın yanına oyuncunun kendi yazdığı etiketler, kod küçük bonus verir.
5. Dünya tepkisi: gruplar kendi hedefini kovalar, saatleri ilerler.
6. Ustanın huyu: hafıza kodda, usta "hayır, ama" diyebilir, kendiliğinden olay çıkarır.
7. Karakter kartı. 8. Ses ve seslendirme. 9. Uzaktan davet.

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
