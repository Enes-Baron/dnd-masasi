# DnD Masası

Low poly bir masada, ustalığını yapay zekânın yaptığı açık dünya DnD oyunu. Ana hikâye yok; dünya yaptıklarınıza tepki verir. Arkadaş arasında oynamak için yapıldı.

## Çalıştırma

Node.js 20 veya üstü gerekir.

1. `npm install`
2. `Masayı Aç.bat` dosyasına çift tıkla. Aynı odada mı, davetle mi oynayacağını sorar.

Komutla: `npm start` yalnız bu bilgisayarda açar, `npm run davet` aynı ağdaki arkadaşlara da açar.

## Usta

Usta, bilgisayarında kurulu olan yapay zekâ programlarından seçilir (Claude Code, Codex, Antigravity, OpenCode, Ollama, LM Studio). Oyun ayrıca API anahtarı istemez. Hiçbiri yoksa basit, hazır metinli usta devreye girer. Zarı, canı ve kuralları her durumda oyunun kendisi tutar.

Uzaktan bir oyuncu bağlıyken Claude ustası kullanılmaz.

## Davet

Bağlantıyı masayı kuran kişi gönderir. Şu an yalnız aynı Wi-Fi ya da aynı Tailscale ağındaki kişiler girebilir.

## Dosyalar

- `oyun/` kurallar, dünya, usta · `web/` ekran ve modeller · `kayit/` masa kayıtları (depoya girmez)
- `npm test` testleri çalıştırır · tasarım notları ve bilinen eksikler: `NOTLAR.md`

## Lisanslar

three.js ve ws: MIT. Alegreya ve Alegreya Sans: SIL Open Font License. Modellerin hepsi kodla üretilir.
