// rapor/kaynaklar.json -> rapor/referanslar.html (tek dosya). Kullanım: node arac/raporyap.mjs <harita.jpg> <secenekler.jpg>
import fs from 'node:fs';
const K = JSON.parse(fs.readFileSync('rapor/kaynaklar.json', 'utf8'));
const b64 = f => fs.readFileSync(f).toString('base64');
const kac = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const byN = new Map(K.liste.map(e => [e.n, e]));

const KONULAR = [
  { id: 'harita', ad: 'Harita', kisa: ['Harita'], q: [17, 18, 19, 20, 21, 32, 33], d: 'bitti', durum: 'Karar verildi: altıgen maket. Oyunda çalışıyor.',
    ozet: 'Beş harita çizip sana gösterdim, altıgen maketi seçtin. Gezdikçe bulutun açılması For The King’den, masada duran maket hissi Skyrim’in haritasından geldi.',
    sec: [[175, 'For The King', 'Altıgen dünya her macerada yeniden kurulur, bulut gezdikçe açılır. Bazı yerler ancak dibine gelince çıkar.'],
      [387, 'Dorfromantik', 'Önce tek bir stil sayfası yapmışlar: şekil, oran, ışık, renk. Sonradan eklenen her karo bu yüzden uyuyor.'],
      [220, 'Skyrim haritası', 'Dünyaya kuş bakışı, masaya konmuş maket gibi bakarsın.'],
      [209, 'Sunless Sea', 'Boş deniz haritası gezdikçe dolar. Mesafeler gerçekçi değil ama kendi içinde tutarlı.'],
      [207, 'Wildermyth', 'Sisle örtülü karolar. Siz oyalandıkça düşmanın planı da ilerler.'],
      [194, 'West Marches', 'Harita, grubun gerçekten gördüğü kadar açılır.']] },
  { id: 'dovus', ad: 'Dövüş düzeni', kisa: ['Dövüş', 'düzeni'], q: [28, 35, 38, 39], d: 'sira', durum: 'Sıra bunda, seçmeni bekliyor.',
    ozet: 'Şu an dövüşte konum yok, herkes havada duruyor. Beş yol var. Favorim bölgeler: çatıya çıkma, köprüyü yıkma, masanın altına girme gibi fikirler ızgaraya sığmaz, bölgeye sığar.',
    sec: [[343, 'Fate bölgeleri, D&D’ye uyarlanmış', 'Metre saymak yok. Mekân gevşek parçalara bölünür, bir turda komşu parçaya geçersin.'],
      [335, 'D&D Beyond: soyut haritalar', 'Aynı fikrin adım adım masada kullanımı.'],
      [500, 'For The King 2', 'Taraf başına ikiye dört ızgara. Öndeki arkadakini korur, bazı saldırılar tüm sırayı vurur.'],
      [514, 'Baldur’s Gate 3', 'Kare yok, herkesin turda yürüyebileceği bir mesafe var. Güzel ama bizim için en pahalı yol.'],
      [339, 'D&D Beyond: anlatıyla dövüş', 'Usta anlatır, sen niyetini söylersin. En serbesti, ama kimin nerede olduğu çabuk karışır.'],
      [420, 'Darkest Dungeon', 'Tek sıra dizilim. Her yetenek belirli sıralardan kullanılır.']],
    not: 'Gloomhaven’ın altıgen savaşı için kaynak bulamadım. Altıgen seçeneğini kendi bilgimle yazdım.' },
  { id: 'zar', ad: 'Zar', kisa: ['Zar'], q: [25, 37], d: 'bekle', durum: 'Sırası gelecek.',
    ozet: 'Favorim, bonusların tek tek göründüğü zar ve arada bir “başardın ama bedeli var” sonucu. Kaybetmek de hikâyeyi yürütmeli.',
    sec: [[270, 'Baldur’s Gate 3 neyi doğru yaptı', 'Masadaki zar ekrana taşınınca neyin işe yarayıp neyin yaramadığını anlatıyor.'],
      [296, 'Baldur’s Gate 3 zar ekranı', 'Zarın yuvarlanışı ve bonusların görünmesi, atışı olaya çeviriyor.'],
      [461, 'Disco Elysium', 'Bazı denemeler tekrarlanır, bazıları tek atışlıktır. Kaybetmek de komik ya da beklenmedik kapılar açar.'],
      [489, 'Blades in the Dark', 'Atmadan önce iki şey konuşulur: batarsan ne olur, tutarsa ne kadar iş görür.'],
      [480, 'Citizen Sleeper', 'Zarları günün başında atar, işlere dağıtırsın. Başarısızlık silinmez, hikâyede kalır.']] },
  { id: 'soz', ad: 'Söz sırası', kisa: ['Söz', 'sırası'], q: [31], d: 'bekle', durum: 'Sırası gelecek.',
    ozet: 'Favorim, sakin sahnede herkesin yazması ve ustanın hepsini tek seferde anlatması. Dövüşte sıra olsun.',
    sec: [[370, 'Baldur’s Gate 3', 'Sırası yan yana gelen arkadaşlar aynı anda oynar, bekleme azalır.'],
      [376, 'The Angry GM', 'Herkesin birbirinin lafını kesmesini beklemek masayı karıştırır.'],
      [371, 'Jenova: grupta sıra', 'Katı sıra, dönerek söz ve hikâyeyi izleyen söz. Kendi ürününü satan bir blog, ona göre oku.'],
      [375, 'GameDev.net tartışması', 'Herkes hamlesini önceden verir, sonra hepsi birden çözülür.'],
      [374, 'Sırasız oyun', 'İkiden fazla kişiyle beklemeden oynatmanın yolları.']] },
  { id: 'karakter', ad: 'Karakter serbestliği', kisa: ['Karakter'], q: [24], d: 'bekle', durum: 'Sırası gelecek.',
    ozet: 'Favorim, sınıfın yanına kendi yazdığın etiketler: “eski korsan”, “yılandan korkar” gibi. İşe yaradığı yerde kod küçük bir bonus ya da ceza verir.',
    sec: [[276, 'Nouns and Verbs', 'Fate karakteri ne olduğuyla, Dungeon World ne yaptığıyla tarif eder. Bize ikisi de lazım.'],
      [291, 'Sly Flourish: etiketler', 'Oyunları kısa etiketlerle tarif etmenin yolu.'],
      [284, 'Legend in the Mist', 'Kural kitabı yerine serbest etiketler zara artı ya da eksi verir.'],
      [282, 'Cannibal Halfling', 'Anlatı oyunlarını yaygınlaştıran tek bir tasarım kararını inceliyor.'],
      [290, 'Fate', 'Serbest yazılan karakter özelliklerinin çıkış noktası.']] },
  { id: 'dunya', ad: 'Dünyanın tepkisi', kisa: ['Dünyanın', 'tepkisi'], q: [14, 15, 22], d: 'bekle', durum: 'Sırası gelecek.',
    ozet: 'Favorim, her grubun kendi hedefini kovalaması ve arkada saatinin ilerlemesi. Siz handa içerken haydutlar köprüyü alabilir.',
    sec: [[157, 'Blades in the Dark: ilerleme saatleri', 'Büyük işler dilimli bir saatle izlenir. Dilimler dolunca olay patlar.'],
      [254, 'Açık dünyada gruplar kurmak', 'Her gruba kurnazlık, güç, servet, büyü gibi puanlar verilir, arkada birbirleriyle çekişirler.'],
      [264, 'Grup evresi kuralları', 'Oyuncular bir grubun malını yıkabilir, kurabilir ya da kurtarabilir.'],
      [162, 'The Alexandrian', 'Blades in the Dark üzerine uzun usta yazıları.'],
      [140, 'Hunter x Hunter: Kara Kıta', 'Bilinen dünya, çok daha büyük bir yerin ortasında küçük bir lekedir. Haritanın kenarı bu yüzden bulut.']] },
  { id: 'usta', ad: 'Ustanın huyu', kisa: ['Ustanın', 'huyu'], q: [3, 4, 8, 9, 29], d: 'bekle', durum: 'Sırası gelecek.',
    ozet: 'Kaynakların çoğu iki dertte birleşiyor: yapay zekâ usta unutuyor ve oyuncuya fazla yüz veriyor. Bu yüzden can, eşya, ölü ve zar kodda durmalı, usta “hayır, ama” diyebilmeli.',
    sec: [[18, 'Song ve Callison-Burch, araştırma', 'Zarı ve oyun durumunu ayrı fonksiyonlara verince usta daha tutarlı anlatmış.'],
      [20, 'ChatRPG v3, araştırma', 'Usta oyuncuya fazla uyuyor. Çözüm olarak dünyayı takip eden ayrı bir arşivci eklemişler.'],
      [22, 'Güvenilir usta için istem düzeni', 'Gerçek kayıt modelin aklında değil, dışarıda durmalı.'],
      [78, 'Friends & Fables', 'Bize en yakın hazır ürün. Türkçe desteğine dair bir şey görmedim.'],
      [345, 'AI Game Master yorumları', 'Oyuncuların şikâyeti aynı: unutuyor, hep senden yana çıkıyor.'],
      [96, 'TechRadar denemesi', '12 yıllık bir D&D oyuncusu yapay zekâyı usta koltuğuna oturtuyor.']] },
  { id: 'kart', ad: 'Karakter kartı', kisa: ['Karakter', 'kartı'], q: [23], d: 'bekle', durum: 'Sırası gelecek.',
    ozet: 'Karaktere tıklayınca açılan kart. Kâğıdı aynen kopyalayan tasarımlar dijitalde şikâyet alıyor.',
    sec: [[268, 'Owlcat', 'Kâğıt sayfayı üç sütunlu ekrana çevirmişler, portre öne çıkmış.'],
      [273, 'Demiplane Daggerheart', 'Yetenekler kart gibi durur, oyunun masadaki hâline sadık.'],
      [269, 'D&D Beyond geri bildirimi', 'Yenilenen sayfaya oyuncuların tepkisi. Kimi kâğıda benzemesini istiyor, kimi istemiyor.'],
      [272, 'D&D Beyond hızlı karakter', 'Saniyeler içinde oynanabilir karakter çıkarmak.'],
      [271, 'Hızlı kurucunun perde arkası', 'Aynı aracı yapanların kendi anlatımı.']] },
  { id: 'ses', ad: 'Ses', kisa: ['Ses'], q: [7, 30, 36], d: 'bekle', durum: 'Sırası gelecek.',
    ozet: 'Ateş, yağmur ve rüzgâr kodla üretilebiliyor, dosya gerekmiyor. Ustanın Türkçe konuşması için en kolay yol tarayıcının kendi sesi.',
    sec: [[438, 'MDN: ses üretme', 'Tarayıcıda gürültüden ve dalgadan ses kurmanın resmi anlatımı.'],
      [444, 'SoundScape', 'Yağmuru, rüzgârı ve ateşi hiç kayıt kullanmadan üretmiş.'],
      [435, 'Kodla ses dokusu', 'Aynı işin adım adım kodlu anlatımı.'],
      [357, 'Tarayıcıların sesleri', 'Edge’de çok ses var. Chrome 14 saniyeden uzun cümleyi kesebiliyor, metni bölmek gerek.'],
      [72, 'Türkçe ses modelleri karşılaştırması', 'Bilgisayarda çalışan sesler. Bazılarının lisansı belirsiz, tek tek bakmak gerek.']] },
  { id: 'davet', ad: 'Uzaktan davet', kisa: ['Uzaktan', 'davet'], q: [11, 27, 34], d: 'bekle', durum: 'Sırası gelecek. İnternete açmadan önce onayını alacağım.',
    ozet: 'Şu an yalnız aynı ağdan girilebiliyor. Favorim Tailscale Funnel: adres sabit kalıyor, arkadaşların bir şey kurmuyor.',
    sec: [[104, 'Tailscale Funnel', 'Sabit adres, giren kişiye Tailscale gerekmez. Hâlâ beta.'],
      [416, 'Funnel sınırları', 'Yalnız üç port ve belirsiz bir bant sınırı var.'],
      [324, 'Cloudflare hızlı tünel', 'Hesap istemez ama adres her açılışta değişir. Cloudflare bunu deneme için veriyor.'],
      [327, 'On alternatif', 'Diğer tünel araçları yan yana. Yazan da tünel satıyor.'],
      [417, 'WebSocket sorusu', 'Oyunun canlı bağlantısı Funnel’dan geçer mi, resmi bilgi bulamadım. Denemeden bilemeyiz.']] },
  { id: 'ai', ad: 'Hangi yapay zekâ', kisa: ['Hangi', 'yapay zekâ'], q: [1, 6, 10, 12, 16], d: 'bilgi', durum: 'Oyunda seçilebiliyor.',
    ozet: 'Usta, bilgisayarında kurulu yapay zekâlardan seçiliyor. Codex, Antigravity ve OpenCode’un arkadaşlarla oyuna izin verip vermediğini doğrulayamadım.',
    sec: [[103, 'Claude Code şartları', 'Kişisel hesap bireysel kullanım içindir, ürün yapacaksan API anahtarı ister.'],
      [171, 'OpenCode izinleri', 'Ustanın dosyalarına dokunmaması için neyi kapatacağımız.'],
      [172, 'OpenCode hata kaydı', 'Bazı durumlarda yasağın yok sayıldığı bildirilmiş.'],
      [111, '8 GB ekran kartına modeller', 'İnternetsiz usta için adaylar. Türkçe rol yapmayı ölçen kaynak bulamadım.'],
      [119, 'Rol yapma için yerel modeller', 'Aynı donanımda hikâye anlatımına bakan bir liste.']] },
  { id: 'akici', ad: 'Akıcılık', kisa: ['Akıcılık'], q: [26], d: 'bilgi', durum: 'Yapılacak. Saniyede 32-36 kare, hedef 50.',
    ozet: 'Yükün büyüğü gölgelerde. Duran eşyanın gölgesi her karede yeniden hesaplanmamalı.',
    sec: [[308, 'three.js gölge önbelleği', 'Yeni sürümlerde gölgeyi dondurmanın yolu değişmiş, ayar artık ışığın kendisinde.'],
      [317, 'NotBlox başarım notları', 'Tarayıcıda çok oyunculu bir oyunun hızlandırma defteri.'],
      [310, 'Gölgeyi bir kez çizmek', 'Duran sahnede tek sefer hesaplatma.'],
      [318, 'Gölge kareyi yarıya indiriyor', 'Aynı dertten çeken birinin konusu.'],
      [319, 'Gölge iyileştirme önerileri', 'Hangi ayar ne kadar yük getiriyor.']] },
  { id: 'model', ad: 'Modeller ve kurallar', kisa: ['Modeller', 've kurallar'], q: [2, 5], d: 'bilgi', durum: 'Modellerimizin hepsi kodla üretildi.',
    ozet: 'Hazır paketlere baktım ama oyunda kullanmadım. Çeşit artırmak istersek ücretsiz ve serbest lisanslı seçenekler hazır.',
    sec: [[42, 'KayKit zindan paketi', '200’den fazla low poly parça, serbest lisans.'],
      [47, 'KayKit maceracılar', 'Animasyonlu low poly karakterler, serbest lisans.'],
      [56, 'dice-box-threejs', 'Fizikli üç boyutlu zar.'],
      [0, 'D&D 5.2.1 açık kuralları', 'Kaynak gösterince kullanmak serbest. Türkçe çevirisini bulamadım.'],
      [63, 'dice-box', 'Aynı ekipten, her siteye takılabilen zar.']] },
  { id: 'masa', ad: 'Masa özellikleri', kisa: ['Masa', 'özellikleri'], q: [13], d: 'bilgi', durum: 'Fikir havuzu.',
    ozet: 'Hazır sanal masaların neler sunduğu. Bizden farkları, ustanın insan olması.',
    sec: [[132, 'D&D Beyond Maps', 'Sis, gizli taş, haritada gezinme.'],
      [135, 'Owlbear Rodeo', 'Az şey yapar, hızlı açılır. Sadeliği yüzünden seviliyor.'],
      [137, 'Sekiz sanal masa yan yana', 'Hangisi kime uygun, tek yazıda.'],
      [128, 'Encounter+', 'Tablette çalışan masa.'],
      [139, 'Sigil ve Maps farkı', 'D&D’nin üç boyutlu masası ile düz haritasının karşılaştırması.']] },
];
const RENK = { bitti: ['#7fa562', '#4f6d3b', '#14180f'], sira: ['#d2a55a', '#8a6529', '#1b1206'], bekle: ['#8d7058', '#5a4433', '#170f09'], bilgi: ['#a9a49a', '#6d6961', '#16140f'] };
const DAD = { bitti: 'Karar verildi', sira: 'Sıra bunda', bekle: 'Sırası gelecek', bilgi: 'Teknik ve fikir' };

const ZAYIF = new Set([14, 28, 85, 92, 159, 163, 166, 169, 186, 189, 191, 222, 234, 255, 256, 258, 259, 260, 262, 266, 267, 301, 303, 304, 306, 307, 350, 373, 379, 384, 389, 397, 400, 406, 407, 414, 434, 471, 503, 505, 506, 508, 509, 512, 534]);
const TASI = { 270: 'zar' };
const konuBul = e => TASI[e.n] ?? KONULAR.find(k => k.q.includes(e.q[0])).id;
const AD = { 21: 'NSF arşivinden makale (başlığı okunamadı)', 23: 'arXiv 2605.24719 (başlığı okunamadı)', 97: 'Product Hunt: AI Game Master yorumları', 88: 'AlternativeTo: Friends & Fables', 149: 'IMDb haberi (başlığı okunamadı)', 179: 'Tartu Üniversitesi tezi (başlığı okunamadı)', 208: 'Wildermyth Wiki: Site', 210: 'RPGWatch: Wildermyth', 214: 'Giant Bomb: The Curious Expedition', 215: 'GameSpot: Sunless Sea incelemesi', 216: 'TV Tropes: Curious Expedition 2', 246: 'arXiv 2505.09350 (başlığı okunamadı)', 277: 'ToDiGRA dergisinden makale (başlığı okunamadı)', 325: 'Cloudflare Sandbox: Tunnels', 375: 'GameDev.net: sıralı çok oyunculu dövüş tartışması', 381: 'RPG Codex konusu 120820', 488: 'Blades in the Dark: Effect (Roll20)', 1: 'Açık kurallar, lisans sayfası', 85: 'Friends & Fables tanıtım sitesi (kapalı deneme adresi)', 306: 'infosec.pub gönderisi', 406: 'awesome.ecosyste.ms: Azgaar', 407: 'awesome.ecosyste.ms: Azgaar, ikinci sayfa', 268: 'Owlcat: karakter sayfası tasarımı', 14: 'Gaming Nexus ana sayfası', 28: 'VideoSDK ana sayfası' };
const slug = u => { const x = new URL(u); let p = ''; try { p = decodeURIComponent(x.pathname); } catch { p = x.pathname; } const s = p.split('/').filter(Boolean).pop() || ''; const t = s.replace(/\.(html?|md|pdf|php|aspx)$/i, '').replace(/^Rules:/, '').replace(/[-_+]+/g, ' ').trim(); return /[a-zA-Z]{3}/.test(t) && t.length > 4 && !/^[\w]{18,}$/.test(t) ? t[0].toUpperCase() + t.slice(1) : ''; };
function baslik(e) {
  if (AD[e.n]) return AD[e.n];
  const h = new URL(e.u).host.replace(/^www\./, '');
  let t = (e.b || e.t).replace(/^#+\s*/, '').replace(/\s*https?:\/\/\S+/g, '').trim();
  if (h === 'docs.google.com') return 'Google Docs belgesi (başlığı okunamadı)';
  const bos = !t || t.length < 5 || /^(www\.)?[\w.-]+\.(com|org|net|gg|io|ai|gov|ee|se|as|uk|edu)$/i.test(t) || /Compendium and Rule Set|Virtual Tabletop for Playing|^Loading|^Client Challenge|^GitBook$|^UNPKG$|Forgot password|Please login|^About this mod$|^Protected Dep|metrics tool|^Release Dates|หน้าหลัก|^Follow TV|Member-only|^Point Value$|^A downloadable|^Back to Article|Documentation index|^Pricing$|^Friends.*icon$|^DEV Community/i.test(t);
  if (bos) t = slug(e.u) || t || h;
  return t.length > 130 ? t.slice(0, 127).trimEnd() + '…' : t;
}
const durum = s => s === 200 ? '' : [404, 410].includes(s) ? 'sayfa kalkmış' : [401, 402, 403, 405, 429, 202].includes(s) ? 'kontrol edilemedi' : 'yanıt vermedi';
const L = K.liste.map(e => ({ ...e, k: konuBul(e), ad: baslik(e), h: new URL(e.u).host.replace(/^www\./, ''), d: durum(e.s), z: ZAYIF.has(e.n) }));
const say = Object.fromEntries(KONULAR.map(k => [k.id, L.filter(e => e.k === k.id).length]));

const COS = Math.sqrt(3) / 2;
function hexHarita(satirlar, r, cls) {
  const w = r * 2 * COS, enb = Math.max(...satirlar), der = r * .3;
  let i = 0, g = '';
  satirlar.forEach((n, y) => { for (let x = 0; x < n; x++) {
    const k = KONULAR[i++]; if (!k) return;
    const cx = w * (x + .5) + (enb - n) * w / 2 + 6, cy = r + y * r * 1.5 + 6 + (y ? 0 : 0);
    const R = r * .955, p = (a, dy = 0) => `${(cx + R * Math.cos(a * Math.PI / 180)).toFixed(1)},${(cy + dy + R * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
    const ust = [30, 90, 150, 210, 270, 330].map(a => p(a)).join(' '), [c1, c2, c3] = RENK[k.d];
    const yan = [p(150), p(90), p(30), p(30, der), p(90, der), p(150, der)].join(' ');
    const fs_ = r * .25, sat = k.kisa, y0 = cy - (sat.length - 1) * fs_ * .55 - fs_ * .1;
    g += `<a href="#${k.id}" aria-label="${kac(k.ad)}: ${DAD[k.d]}, ${say[k.id]} bağlantı"><polygon class="yan" points="${yan}" fill="${c2}"/><polygon class="ust" points="${ust}" fill="${c1}"/><polygon points="${p(210)} ${p(270)} ${p(330)} ${cx.toFixed(1)},${cy.toFixed(1)}" fill="#fff" opacity=".07"/><polygon points="${p(30)} ${p(90)} ${cx.toFixed(1)},${cy.toFixed(1)}" fill="#000" opacity=".07"/>${sat.map((s, j) => `<text x="${cx.toFixed(1)}" y="${(y0 + j * fs_ * 1.05).toFixed(1)}" font-size="${fs_.toFixed(1)}" font-weight="700" fill="${c3}">${s}</text>`).join('')}<text x="${cx.toFixed(1)}" y="${(y0 + sat.length * fs_ * 1.05 + r * .06).toFixed(1)}" font-size="${(r * .2).toFixed(1)}" fill="${c3}">${say[k.id]}</text></a>`;
  } });
  const H = satirlar.length * r * 1.5 + r * .5 + der + 12;
  return `<svg class="${cls}" viewBox="0 0 ${(enb * w + 12).toFixed(0)} ${H.toFixed(0)}" role="group" aria-label="Konu haritası">${g}</svg>`;
}

// Dövüş çizimleri: a = biz, b = düşman
const a = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#6c9fc0" stroke="#171110" stroke-width="2"/>`, b = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#c2503f" stroke="#171110" stroke-width="2"/>`;
const yz = (x, y, t) => `<text x="${x}" y="${y}" font-size="13" fill="#ece1cd" text-anchor="middle">${t}</text>`;
const ciz = s => `<svg viewBox="0 0 240 140" aria-hidden="true">${s}</svg>`;
let izgara = ''; for (const [ox, f] of [[14, a], [134, b]]) for (let x = 0; x < 2; x++) for (let y = 0; y < 4; y++) izgara += `<rect x="${ox + x * 46}" y="${8 + y * 31}" width="42" height="27" fill="#43352d"/>`;
izgara += a(81, 21) + a(81, 83) + a(35, 52) + b(155, 21) + b(155, 52) + b(201, 114);
let alti = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { const cx = 22 + x * 31 + (y % 2) * 15.5, cy = 18 + y * 26.5; if (cx > 225) continue; alti += `<polygon points="${[30, 90, 150, 210, 270, 330].map(t => (cx + 16.4 * Math.cos(t * Math.PI / 180)).toFixed(1) + ',' + (cy + 16.4 * Math.sin(t * Math.PI / 180)).toFixed(1)).join(' ')}" fill="#43352d"/>`; }
alti += a(53, 71) + a(37.5, 97.5) + a(84, 71) + b(177, 71) + b(192.5, 44.5) + b(146, 18);
const DOVUS = [
  ['Bölgeler', 'Favorim. Her yerin adı var, komşu yere bir hamlede geçilir. Akla gelen her fikir oynanır.', ciz(`<polygon points="8,8 104,8 96,62 8,66" fill="#5d4a35"/><polygon points="110,8 232,8 232,58 102,62" fill="#4b5a3a"/><polygon points="8,72 96,68 112,132 8,132" fill="#4a3f52"/><polygon points="102,68 232,64 232,132 118,132" fill="#3d4d5a"/>${yz(54, 27, 'Çatı')}${yz(170, 27, 'Avlu')}${yz(54, 92, 'Mahzen')}${yz(174, 88, 'Köprü')}${a(40, 46)}${a(62, 46)}${b(150, 44)}${b(172, 44)}${a(56, 112)}${b(174, 112)}`), 1],
  ['İkiye dört ızgara', 'For The King 2 gibi. Çabuk öğrenilir, öndeki arkayı korur. Mekân dövüşü etkilemez.', ciz(izgara)],
  ['Serbest mesafe', 'Baldur’s Gate 3 gibi. En güzel duranı. Yapması uzun, telefonda oynaması zor.', ciz(`<circle cx="78" cy="78" r="54" fill="#6c9fc0" opacity=".16"/><circle cx="78" cy="78" r="54" fill="none" stroke="#6c9fc0" stroke-dasharray="4 5"/><path d="M78 78Q105 52 122 56" fill="none" stroke="#ece1cd" stroke-width="2"/><polygon points="150,100 172,92 184,112 160,122" fill="#6d6961"/>${a(78, 78)}${a(40, 112)}${b(186, 44)}${b(212, 72)}${b(150, 24)}`)],
  ['Yalnız anlatı', 'Konum tutulmaz, usta ne derse o. En serbesti, kimin nerede olduğu çabuk karışır.', ciz(`<path d="M20 18h200v78h-104l-20 24v-24h-76z" fill="#43352d"/>${[36, 52, 68].map((y, i) => `<rect x="38" y="${y}" width="${[160, 140, 96][i]}" height="6" fill="#ab9b88"/>`).join('')}${a(56, 122)}${a(76, 126)}`)],
  ['Altıgen savaş alanı', 'Haritayla aynı dil, tam taktik. Her sahneye kare kare alan çizmek gerekir, serbest fikri daraltır.', ciz(alti)],
];

const dis = 'target="_blank" rel="noopener noreferrer"';
const bolum = k => `<section id="${k.id}" class="konu d-${k.d}"><header><h2>${kac(k.ad)}</h2><p class="durum">${kac(k.durum)}</p></header>
<p class="ozet">${kac(k.ozet)}</p>
${k.id === 'harita' ? `<figure><img src="data:image/jpeg;base64,${b64(process.argv[2])}" alt="Oyundaki altıgen harita: köyler, dağlar ve bulutlarla çevrili dünya" width="1100" height="514"><figcaption>Oyunun bugünkü haritası.</figcaption></figure><details><summary>Aralarından seçtiğin beş harita</summary><img src="data:image/jpeg;base64,${b64(process.argv[3])}" alt="Beş harita denemesi: altıgen maket, kabartma arazi, parşömen, resimli karolar, kendi çizdiğiniz kâğıt" width="1000" height="984"></details>` : ''}
${k.id === 'dovus' ? `<ol class="yollar">${DOVUS.map(d => `<li${d[3] ? ' class="fav"' : ''}>${d[2]}<div><h3>${d[0]}</h3><p>${d[1]}</p></div></li>`).join('')}</ol><p class="acik"><span class="nk m"></span> siz <span class="nk k"></span> düşman</p>` : ''}
<ul class="sec">${k.sec.map(([n, ad, ne]) => { const e = byN.get(n); if (!e) throw Error('yok ' + n); const d = durum(e.s); return `<li><a href="${kac(e.u)}" ${dis}>${kac(ad)}</a><p>${kac(ne)}${d ? ` <span class="im">${d}</span>` : ''}</p></li>`; }).join('')}</ul>
${k.not ? `<p class="yan-not">${kac(k.not)}</p>` : ''}
<p><a class="hepsi" href="#liste-${k.id}" data-k="${k.id}">Bu konudaki ${say[k.id]} bağlantının hepsi</a></p></section>`;

const satir = e => `<li data-a="${kac((e.ad + ' ' + e.h).toLocaleLowerCase('tr'))}"${e.z ? ' data-z' : ''}><a href="${kac(e.u)}" ${dis}>${kac(e.ad)}</a> <span class="site">${kac(e.h)}</span>${e.d ? ` <span class="im">${e.d}</span>` : ''}${e.z ? ' <span class="im">ilgisi zayıf</span>' : ''}</li>`;
const top = f => L.filter(f).length;
const YOK = ['Üç boyutlu, çok oyunculu ve Türkçe hazır bir yapay zekâ usta. Yani yaptığımız şeyin aynısı.', 'Gloomhaven, Demeo, Bad North, Townscaper ve Scythe’ın tasarımını anlatan yazılar.', 'Yapay zekâ ustada oyuncunun kaç saniye beklediğine dair ölçüm.', 'Bilgisayarda çalışan modellerin Türkçe rol yapmada nasıl olduğu.', 'Tailscale Funnel’ın oyunun canlı bağlantısını taşıdığına dair resmi bilgi.', 'D&D açık kurallarının Türkçe çevirisi.', 'Worlds Without Number’ın üs, gemi ve han kuralları.'];
const font = (ad, dos, w, ara) => `@font-face{font-family:"${ad}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(`node_modules/@fontsource/${dos}`)}) format("woff2");unicode-range:${ara}}`;
const LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122', LE = 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F';
const fontlar = [['Alegreya', 'alegreya'], ['Alegreya Sans', 'alegreya-sans']].flatMap(([A, s]) => [400, 700].flatMap(w => [font(A, `${s}/files/${s}-latin-${w}-normal.woff2`, w, LA), font(A, `${s}/files/${s}-latin-ext-${w}-normal.woff2`, w, LE)])).join('\n');

const html = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DnD Masası referansları</title>
<style>
${fontlar}
:root{--zemin:#1b1513;--panel:#241c19;--cizgi:#43352d;--yazi:#ece1cd;--soluk:#b8a894;--pirinc:#d2a55a;--kirmizi:#c2503f;--mavi:#6c9fc0;color-scheme:dark}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:1.5rem}
body{margin:0;background:var(--zemin);color:var(--yazi);font:400 1.125rem/1.55 "Alegreya Sans",sans-serif}
h1,h2,h3{font-family:Alegreya,serif;line-height:1.1;margin:0;text-wrap:balance}
a{color:var(--yazi);text-decoration-color:var(--pirinc);text-underline-offset:.18em;text-decoration-thickness:1px}a:hover{color:var(--pirinc)}
:focus-visible{outline:3px solid var(--pirinc);outline-offset:3px}
.tabla{background:repeating-linear-gradient(180deg,#0000 0 74px,#2b120a 74px 77px),linear-gradient(180deg,#5b2c1b,#47200f);padding:3.5rem 1.5rem 3rem;border-bottom:10px solid #2b120a}
.tabla>div{max-width:72rem;margin:auto;display:grid;grid-template-columns:minmax(17rem,22rem) 1fr;gap:3rem;align-items:center}
h1{font-size:clamp(2.6rem,5vw,3.9rem);color:#fff3dc}
.tabla p{margin:1.1rem 0 0;max-width:36ch}
.renk{list-style:none;margin:1.5rem 0 0;padding:0;display:grid;gap:.35rem}.renk li{display:flex;gap:.6rem;align-items:center}
.renk i{width:1rem;height:1.1rem;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.tabla svg{width:100%;height:auto;display:block;overflow:visible}.tabla svg text{text-anchor:middle;font-family:"Alegreya Sans",sans-serif;pointer-events:none}
.tabla svg a{outline-offset:-4px;text-decoration:none}.tabla svg a:hover .ust,.tabla svg a:focus-visible .ust{stroke:#fff3dc;stroke-width:4}
.dar{display:none!important}
main{max-width:60rem;margin:auto;padding:0 1.5rem 4rem}
.konu{padding:3.5rem 0 1rem}
.konu header{border-left:8px solid var(--r);padding-left:1rem}.konu h2,.genel h2{font-size:2.1rem}
.d-bitti{--r:#7fa562}.d-sira{--r:#d2a55a}.d-bekle{--r:#8d7058}.d-bilgi{--r:#a9a49a}
.durum{margin:.35rem 0 0;color:var(--soluk)}.d-sira .durum{color:var(--pirinc);font-weight:700}
.ozet{font-size:1.25rem;line-height:1.5;max-width:62ch;margin:1.2rem 0 1.6rem}
figure{margin:0 0 1rem}img{display:block;width:100%;height:auto}figcaption{color:var(--soluk);margin-top:.5rem}
summary{cursor:pointer;margin-bottom:1rem;text-decoration:underline;text-decoration-color:var(--pirinc);text-underline-offset:.18em}
.sec{list-style:none;margin:1.8rem 0 1.4rem;padding:0;display:grid;grid-template-columns:repeat(2,1fr);gap:1.3rem 2.5rem}
.sec a{font:700 1.2rem/1.25 Alegreya,serif}.sec p{margin:.25rem 0 0;color:#d5c8b2}
.yollar{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,1fr);gap:1.5rem}
.yollar li{grid-column:span 2}.yollar .fav{grid-column:1/-1;display:grid;grid-template-columns:1.25fr 1fr;gap:1.6rem;align-items:center;background:var(--panel);padding:1.3rem;border:2px solid var(--pirinc)}
.yollar li:nth-child(n+2){grid-column:span 3}.yollar svg{width:100%;display:block;background:#171110}.yollar li:nth-child(n+2) svg{max-height:12rem}
.yollar h3{font-size:1.35rem;margin-top:.7rem}.yollar .fav h3{font-size:1.8rem;margin:0}.yollar p{margin:.3rem 0 0;color:#d5c8b2}
.acik{color:var(--soluk)}.nk{display:inline-block;width:.75rem;height:.75rem;border-radius:50%}.m{background:var(--mavi)}.k{background:var(--kirmizi);margin-left:.8rem}
.yan-not{color:var(--soluk);max-width:62ch}
.genel{padding-top:4rem}.genel>p,.genel>ul{max-width:64ch}.genel li{margin:.35rem 0}
.ara{position:sticky;top:0;z-index:2;background:var(--zemin);padding:.9rem 0;display:flex;flex-wrap:wrap;gap:.8rem 1.2rem;align-items:end;border-bottom:1px solid var(--cizgi)}
.ara label{display:grid;gap:.2rem;color:var(--soluk)}.ara label:first-child{flex:1 1 16rem}
.ara input[type=search],.ara select{font:inherit;color:var(--yazi);background:#171110;border:1px solid #7a6351;padding:.5rem .7rem;min-height:2.75rem;width:100%}
.ara .kutu{display:flex;gap:.5rem;align-items:center;min-height:2.75rem;color:var(--yazi)}.kutu input{width:1.15rem;height:1.15rem;accent-color:var(--pirinc)}
#sonuc{flex-basis:100%;margin:0;color:var(--soluk)}
.grup{scroll-margin-top:12rem}.grup h3{font-size:1.45rem;margin:2.2rem 0 .7rem}
.grup ul{list-style:none;margin:0;padding:0}.grup li{padding:.42rem 0;border-bottom:1px solid #2e2420;overflow-wrap:anywhere;margin:0}
.site{color:var(--soluk);margin-left:.4rem}.im{color:#e0a08f;font-size:.95rem;margin-left:.4rem;white-space:nowrap}
[hidden]{display:none!important}
@media(max-width:860px){.tabla{padding:2.2rem 1rem}.tabla>div{grid-template-columns:1fr;gap:1.8rem}.genis{display:none!important}.dar{display:block!important}main{padding:0 1rem 3rem}
.sec{grid-template-columns:1fr}.yollar,.yollar .fav{display:block}.yollar li{margin-bottom:1.5rem}.yollar .fav h3{margin-top:.8rem}.konu h2,.genel h2{font-size:1.8rem}.ara{position:static}.grup{scroll-margin-top:1rem}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<div class="tabla"><div><div><h1>DnD Masası referansları</h1>
<p>${KONULAR.length} konuda ${L.length} bağlantı. Bir altıgene bas, o konuda işe yarayanları ve ne öğrendiğimi gör. Sayı, konudaki bağlantı sayısı.</p>
<ul class="renk">${Object.keys(DAD).map(d => `<li><i style="background:${RENK[d][0]}"></i>${DAD[d]}</li>`).join('')}</ul></div>
<nav aria-label="Konular">${hexHarita([5, 4, 5], 100, 'genis')}${hexHarita([3, 2, 3, 2, 3, 1], 100, 'dar')}</nav></div></div>
<main>
${KONULAR.map(bolum).join('\n')}
<section class="genel"><h2>Bulamadıklarım</h2><ul>${YOK.map(y => `<li>${kac(y)}</li>`).join('')}</ul></section>
<section class="genel" id="hepsi"><h2>Tüm bağlantılar</h2>
<p>Aramalardan ${K.ham} adres çıktı. Aynı sayfanın başka dildeki ve biçimdeki kopyalarını birleştirdim, ele geçirilmiş sitelere benzeyen ${K.spamHam} çöp adresi attım, ${L.length} kaldı.</p>
<p>28 Aralık’ta hepsini denedim: ${top(e => !e.d)} tanesi açıldı, ${top(e => e.d === 'kontrol edilemedi')} site otomatik kontrolü engelledi (tarayıcıda açılabilir), ${top(e => e.d === 'sayfa kalkmış')} sayfa kalkmış, ${top(e => e.d === 'yanıt vermedi')} site yanıt vermedi. Açıklamaları arama özetlerinden yazdım, sayfaların tamamını tek tek okumadım.</p>
<form class="ara" role="search" onsubmit="return false"><label>Ara<input type="search" id="ara" autocomplete="off"></label><label>Konu<select id="konu"><option value="">Bütün konular</option>${KONULAR.map(k => `<option value="${k.id}">${kac(k.ad)}</option>`).join('')}</select></label><label class="kutu"><input type="checkbox" id="zayif">İlgisi zayıf olanları gizle</label><p id="sonuc" role="status">${L.length} bağlantı</p></form>
${KONULAR.map(k => `<div class="grup" id="liste-${k.id}" data-k="${k.id}"><h3>${kac(k.ad)}</h3><ul>${L.filter(e => e.k === k.id).sort((x, y) => x.z - y.z || !!x.d - !!y.d).map(satir).join('')}</ul></div>`).join('\n')}
</section></main>
<script>
const $=s=>document.querySelector(s),ara=$('#ara'),konu=$('#konu'),zayif=$('#zayif'),gr=[...document.querySelectorAll('.grup')];
function suz(){const m=ara.value.toLocaleLowerCase('tr').trim().split(/\\s+/).filter(Boolean);let t=0;
for(const g of gr){let n=0;const u=!konu.value||g.dataset.k===konu.value;for(const l of g.querySelectorAll('li')){const v=u&&!(zayif.checked&&'z'in l.dataset)&&m.every(x=>l.dataset.a.includes(x));l.hidden=!v;n+=v}g.hidden=!n;t+=n}
$('#sonuc').textContent=t?t+' bağlantı':'Eşleşen bağlantı yok. Başka bir kelime dene ya da konuyu genişlet.'}
ara.oninput=konu.onchange=zayif.onchange=suz;
document.querySelectorAll('.hepsi').forEach(a=>a.onclick=()=>{ara.value='';zayif.checked=false;konu.value='';suz()});
</script></body></html>`;
fs.writeFileSync('rapor/referanslar.html', html);
console.log(L.length, Math.round(html.length / 1024) + ' KB', say);
const sup = L.filter(e => !e.z && (e.ad === e.h || e.ad.length < 9)); console.log('zayıf başlık:', sup.map(e => e.n + ':' + e.ad + ' ' + e.u.slice(-50)).join('\n'));
