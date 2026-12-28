// Sürüm 3 masaların başlangıcı: durum tohumdan çıkar; yer türü, doğa, saat, hava ve açılış ona uyar.
import { tohumlu } from '../web/ortak/tohum.mjs';

const HAVA = {
  ova: ['açık', 'rüzgârlı', 'bulutlu', 'çiseliyor'], orman: ['açık', 'sisli', 'yağmurlu', 'kapalı'], dag: ['açık', 'sert rüzgârlı', 'sisli'], kar: ['kar yağıyor', 'ayaz', 'tipili'],
  col: ['kavurucu', 'açık', 'tozlu'], bataklik: ['sisli', 'çiseliyor', 'bunaltıcı'], kul: ['kül yağıyor', 'kapalı', 'puslu'], kiyi: ['rüzgârlı', 'sisli', 'açık', 'yağmurlu'],
};

// Metinde {tek|grup}: tek oyuncuda soldaki, grupta sağdaki okunur.
const D = (id, turler, saat, tanisik, metin, ek = {}) => ({ id, turler: turler.split(' '), saat, tanisik, metin, ...ek });

export const DURUMLAR = [
  D('kervan', 'kamp han kasaba', [5, 8], true, [
    'Kervancıbaşı sandıkları ikinci kez sayıyor, biri eksik. Gece nöbeti {sende|sizde}ydi.',
    'Katırlar yüklü, yol parası ödenmiş, rehber ortada yok. Haritayı da yanında götürmüş.',
  ]),
  D('zindan', 'kale sehir', [1, 4], false, [
    'Hücrenin kapısı sürgülü. Dışarıda biri şafakta asılacakların adını okuyor, {seninki|birinizinki} listede.',
    'Taş zeminde uyanıyorsun{|uz}, bileklerde demir izi. Nöbetçi uyuyor, anahtar halkası parmağından sarkıyor.',
  ]),
  D('kaza', 'yaban koy kamp', [15, 19], true, [
    'Araba hendekte yan yatmış, tekerleği hâlâ dönüyor. Koşumlar bıçakla kesilmiş, arabacı yok.',
    'Aks kırıldı, yük yola saçıldı. Sandıklardan birinin içinden, taşıdığın{|ız} söylenen kumaş değil, kemik çıktı.',
  ]),
  D('dugun', 'koy kasaba han kale', [13, 19], true, [
    'Davul bir anda susuyor. Gelin yok, damadın babası kalabalıktaki tek yabancıya, {sana|size} bakıyor.',
    'Düğün sofrasında damat devrildi, kadehi yarım. Kadehi getiren tepsi {senin|sizin} önünüzde duruyor.',
  ]),
  D('gemi-batigi', 'yaban liman koy', [5, 8], false, [
    'Dalga, gemiden kalanı kıyıya vuruyor. Sağlam çıkan tek fıçının içinden tırmalama sesi geliyor.',
    'Ağzın{|ız}da tuz, üstün{|üz} sırılsıklam. Kıyıdakiler {seni|sizi} değil, sandıkları topluyor.',
  ], { biyomlar: ['kiyi'] }),
  D('yanlis-kisi', 'kasaba sehir liman koy', [9, 18], true, [
    'Çarşının ortasında bir kadın {koluna|birinizin koluna} yapışıyor: "Üç yıl sonra döndün demek." Arkasından iki adam geliyor, ellerinde ip.',
    'Biri {sana|size} "Efendim" deyip bir kese uzatıyor, "iş bu gece bitecek, değil mi?" diye soruyor. {Seni|Sizi} başkası sanıyor.',
  ]),
  D('cenaze', 'koy kasaba tapinak', [10, 16], true, [
    'Tabut yere konmuş. İçinden üç kez tıklama geliyor, duayı okuyan ihtiyar sesini yükseltip devam ediyor.',
    'Cenazenin ortasında ölünün vasiyeti okunuyor. Son satırda {senin adın|sizin adlarınız} geçiyor.',
  ]),
  D('yabanci-yatak', 'han koy kamp', [6, 10], false, [
    'Tavan yabancı, yatak yabancı. Çizmelerin{|iz} kapının yanında, tabanlarında taze mezar toprağı var.',
    'Başuc{un|unuz}da soğumuş bir çorba ve bir not: "Ayılınca kimseye adını söyleme." Kapıda ayak sesleri.',
  ]),
  D('yankesici', 'kasaba sehir liman', [10, 17], false, [
    'Biri "Yakalayın!" diye bağırıyor. Hırsızın fırlattığı kese tam ayağın{|ız}ın dibine düştü, kalabalık dönüp bakıyor.',
    'Pazar yerinde bir tezgâh devriliyor. Kaçan çocuk {avucuna|birinizin avucuna} bir mühür sıkıştırıp kalabalığa karışıyor.',
  ]),
  D('idam', 'kale sehir kasaba', [11, 13], true, [
    'Cellat hasta. Kadı kalabalıktan yerine birini istiyor ve parmağı {senin|sizin} tarafta duruyor.',
    'Darağacındaki mahkûm kalabalığı tarıyor, {seni|sizi} görünce bağırıyor: "Onlara sorun, orada değildim!"',
  ]),
  D('yangin', 'koy kasaba maden kamp', [23, 3], false, [
    'Ambar yanıyor. Kapısı dışarıdan zincirli, içeriden yumruk sesi geliyor.',
    'Çığlıkla uyanıyorsun{|uz}. Alevler tek bir çadıra, tek bir eve yürümüş; komşular kovayı bırakmış izliyor.',
  ]),
  D('gocuk', 'magara maden', [8, 20], true, [
    'Giriş göçtü, toz hâlâ inmedi. Meşalenin alevi karanlığa doğru yatıyor: bir yerden hava geliyor.',
    'Arka{nda|nızda} tavan çöktü. Taşların öte yanından biri vuruyor, üç kısa bir uzun, sonra susuyor.',
  ]),
  D('kazi', 'harabe', [16, 19], true, [
    'Çukurun dibindeki taş kapak yarım açık. Yukarıdaki ip kesilmiş, kesik uç önün{|üz}e düşüyor.',
    'Kazdığınız yerden bir el çıktı, parmağında {senin|birinizin} aile yüzüğünün eşi. El hâlâ ılık.',
  ]),
  D('cember', 'taslar', [0, 3], false, [
    'Dikili taşların ortasında gözün{|üz}ü açıyorsun{|uz}. Çevre{ne|nize} undan çember çizilmiş, ayak izleri dışarı gidiyor.',
    'Taşlardan biri sıcak, üstünde taze kanla {adın|adlarınız} yazıyor. Uzakta davul, yaklaşıyor.',
  ]),
  D('bos-mezar', 'mezarlik', [22, 2], true, [
    'Yeni kazılmış mezar boş, başucundaki tahtada {senin|birinizin} adı yazıyor. Tarih yarının tarihi.',
    'Mezar taşlarının arasında bir çan çalıyor. İpi toprağın altına iniyor ve çekiliyor.',
  ]),
  D('kule-kapi', 'kule', [18, 23], true, [
    'Merdiven kapısı arkadan kilitlendi. Yukarıdan biri {adını|adlarınızı} sayıyor, oysa burada kimseye söylemedi{n|niz}.',
    'Kulenin tepesindeki ışık söndü. Basamaklardan aşağı mürekkep gibi koyu bir su iniyor.',
  ]),
  D('siginak', 'tapinak', [19, 23], false, [
    'Sunaktaki adak kâsesi boş. Rahip kapıyı sürgüledi: bulunana kadar kimse çıkmayacak.',
    'Dışarıda meşaleli bir kalabalık birini istiyor. İçeride tek yabancı {sensin|sizsiniz}.',
  ]),
  D('vardiya', 'maden', [5, 8], false, [
    'Vardiya çanı çaldı, aşağıdan asansör boş geldi. İçinde yalnız bir başlık, içi kanlı.',
    'Ustabaşı yevmiyeyi kesiyor, madenciler kazmaları bırakmıyor. İki tarafın tam ortasında{sın|sınız}.',
  ]),
  D('askere-yazilma', 'kale kamp', [6, 10], false, [
    'Yazıcı defteri kapatıyor. Akşam sınıra yürüyecekler okunuyor, {senin adın|sizin adlarınız} içinde.',
    'Komutanın çadırından bir harita çalınmış. Nöbetçi son girenin {sen|siz} olduğun{|uz}u söylüyor.',
  ]),
  D('han-hesabi', 'han', [8, 11], true, [
    'Hancı hesabı masaya koyuyor: on dört kişilik yemek, iki kırık sandalye, bir keçi. Dün geceyi hatırlamıyorsun{|uz}.',
    'Üst kattaki tüccar ölü bulundu. Kapısının anahtarı {senin|sizin} masada duruyor.',
  ]),
  D('gece-gemisi', 'liman', [22, 3], true, [
    'Gemi palamarı çözüyor. Güvertedeki adam "Acele edin, anlaştığımız gibi" diye {sana|size} el sallıyor. Anlaşmadan haberin{|iz} yok.',
    'İskelede bir sandık kendi kendine yürür gibi sarsılıyor. Üstündeki etikette alıcı diye {senin adın|sizin adlarınız} yazıyor.',
  ]),
  D('karantina', 'koy kasaba', [8, 17], true, [
    'Girişe halat, tam {sen|siz} geçtikten sonra geriliyor. Kapılarda tebeşirle çarpı var.',
    'Kuyunun başında üç kişi yatıyor, dördüncüsü "Sudan içtiniz mi?" diye soruyor. Matara{n|larınız} dolu.',
  ]),
  D('panayir', 'kasaba sehir koy', [12, 19], true, [
    'Panayırda büyük kafes açık, içi boş. Herkes en son {seni|sizi} onun yanında gördüğünü söylüyor.',
    'Falcı {sana|size} bakınca kartları toplayıp kaçıyor. Masada tek kart kalmış, üstüne bir saat yazılmış: bu gece.',
  ]),
  D('tuzak', 'yaban', [16, 19], true, [
    'Ağ kapandı, yerden üç boy yukarıdasın{|ız}. Aşağıda ateş yeni söndürülmüş, uzaktan zil sesi yaklaşıyor.',
    'Ayağın{|ız}ın dibinde kurulu kapanlar dizi dizi. Birinde bir çizme, çizmenin içinde hâlâ bir ayak var.',
  ], { biyomlar: ['orman', 'kar'] }),
  D('susuzluk', 'yaban kamp', [12, 15], true, [
    'Son tulum delik. Kumda {sen|siz}den başka bir iz daha var, çevren{|iz}de daire çiziyor.',
    'Kuyu kuru, dibinde yeni bir ip ve bir çanta. Biri {senden|sizden} önce inmiş, çıkmamış.',
  ], { biyomlar: ['col'] }),
  D('kopru', 'koy han kamp', [7, 17], true, [
    'Köprünün ortasında{sın|sınız}. İki uçta silahlı adamlar birbirine bağırıyor, ikisi de geçiş parasını {sen|siz}den istiyor.',
    'Köprü ayağına bir adam bağlanmış, su yükseliyor. Buradakiler çözeni hain sayacak.',
  ], { biyomlar: ['ova', 'orman', 'dag'] }),
  D('cig', 'yaban maden kamp', [9, 16], true, [
    'Çığ yolu kapattı. Karın altından kesik kesik bir çan sesi geliyor.',
    'Geçitte bir kızak devrik, köpekler havlayıp karı eşeliyor. Yukarıdaki yamaç yine gümbürdüyor.',
  ], { biyomlar: ['kar'] }),
  D('sal', 'yaban koy', [17, 20], true, [
    'Sal su alıyor. Sazların içinden biri {adını|birinizin adını} fısıldıyor.',
    'Çamura saplanmış bir arabadan ağlama sesi geliyor. Arabanın çevresinde iz yok.',
  ], { biyomlar: ['bataklik'] }),
];

export function baslangicSec(tohum) {
  const r = tohumlu(`${tohum}|basla`), d = r.sec(DURUMLAR), tur = r.sec(d.turler);
  return { durum: d, tur, biyom: d.biyomlar ? r.sec(d.biyomlar) : null };
}
export function baslangicKur(tohum) {
  const { durum: d } = baslangicSec(tohum), r = tohumlu(`${tohum}|basla|2`), [a, b] = d.saat;
  const saat = (a + r.tam(0, (b - a + 24) % 24)) % 24;
  return { durum: d.id, metin: r.sec(d.metin), tanisik: d.tanisik, saat };
}
export const havaSec = (tohum, biyom) => tohumlu(`${tohum}|hava`).sec(HAVA[biyom] ?? HAVA.ova);
// Oyuncu sayısı belli olunca metin tekil ya da çoğul okunur; birbirini tanımayan gruba bu da söylenir.
export function acilisCoz(metin, sayi, tanisik) {
  const coklu = sayi > 1, s = metin.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (coklu ? b : a));
  return coklu && !tanisik ? `${s} Yanınızdakilerin adını bile bilmiyorsunuz.` : s;
}
