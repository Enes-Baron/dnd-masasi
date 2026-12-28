// Sınırsız dünya: her (x, y) karesi tohumdan üretilir, değişen her şey masanın kaydında durur.
import { tohumlu, gurultu } from '../web/ortak/tohum.mjs';
import { altigenUzak } from '../web/ortak/altigen.mjs';
import { BIYOMLAR, YARATIKLAR, YER_TURLERI, rol as rolBul } from '../web/ortak/katalog.mjs';
import { buyukHarf } from './dil.mjs';

export const BILINEN = 14; // bu yarıçapın dışı hiçbir haritada yok
const BOLGE = 9;

const HECE = [
  { on: ['köz', 'kül', 'kor', 'is', 'duman', 'ocak', 'kav', 'köse'], son: ['diyar', 'pazarı', 'tepe', 'dere', 'yurdu', 'bucağı', 'kuyu', 'geçit'] },
  { on: ['kefil', 'senet', 'haciz', 'mühür', 'altın', 'borç', 'terazi', 'vade'], son: ['köy', 'hisar', 'burgaz', 'ova', 'kapı', 'konak', 'pınar', 'saray'] },
  { on: ['omuz', 'kaburga', 'kulak', 'diz', 'topuk', 'alın', 'çene', 'dev'], son: ['başı', 'sırtı', 'dibi', 'yamacı', 'taşı', 'boğazı', 'eteği', 'doruğu'] },
  { on: ['ak', 'gök', 'kara', 'kızıl', 'boz', 'sarı', 'ala', 'yeşil'], son: ['su', 'orman', 'kaya', 'göl', 'söğüt', 'çam', 'bel', 'yazı'] },
  { on: ['tuz', 'yelken', 'martı', 'fener', 'mercan', 'dalga', 'çapa', 'kum'], son: ['burnu', 'koyu', 'iskele', 'adası', 'kıyı', 'liman', 'boğaz', 'yalı'] },
];
const ON_EK = ['eski ', 'kuru ', 'çifte ', 'yitik ', 'aşağı ', 'yukarı ', 'kör ', 'yanık ', 'üç ', 'ıssız ', 'gizli ', 'koca '];
const YALIN = ['dere', 'tepe', 'kuyu', 'pınar', 'kaya', 'söğüt', 'çam', 'geçit', 'ocak', 'köprü', 'değirmen', 'kavak', 'çınar', 'ambar', 'höyük', 'bent', 'ardıç', 'sarnıç', 'kovan', 'mera'];
const ARAZI = {
  ova: ['Düzlüğü', 'Merası', 'Yolu', 'Çayırı', 'Ovası', 'Kavşağı', 'Tarlaları'], orman: ['Ormanı', 'Korusu', 'Açıklığı', 'Patikası', 'Ağaçlığı', 'Gölgesi'], dag: ['Geçidi', 'Sırtı', 'Doruğu', 'Yamacı', 'Boğazı', 'Uçurumu'],
  kar: ['Buzulu', 'Tipisi', 'Beyazlığı', 'Karlığı', 'Donuğu'], col: ['Kumulu', 'Çölü', 'Serabı', 'Kavruğu', 'Kervan Yolu'], bataklik: ['Bataklığı', 'Sazlığı', 'Çamuru', 'Göleti', 'Sisi'],
  kul: ['Küllüğü', 'Yanığı', 'Tozluğu', 'Issızı', 'Düzü'], lav: ['Çatlağı', 'Akıntısı', 'Kızgınlığı', 'Bacası'], kiyi: ['Kumsalı', 'Kıyısı', 'Sığlığı', 'Dalgakıranı', 'Kayalığı'], kemik: ['Kemikliği', 'Ovası', 'Çukuru', 'Kaburgası'],
};
const adKok = (r, h, tur) => { const z = r(); return z < .45 ? r.sec(h.on) + r.sec(tur === 'koy' ? h.son : YALIN) : z < .8 ? r.sec(ON_EK) + buyukHarf(r.sec(YALIN)) : r.sec(h.on) + ' ' + buyukHarf(r.sec(YALIN)); };
const BOLGE_SON = ['Diyarı', 'Toprakları', 'Uçları', 'Beyliği', 'Yaylası', 'Kıyıları', 'Boşluğu', 'Mirası'];
const ONAD = ['Alâra', 'Bersu', 'Cavit', 'Dorun', 'Elmas', 'Ferhun', 'Gülce', 'Harun', 'Ilgın', 'İskender', 'Kâmer', 'Lodos', 'Mihri', 'Nazlı', 'Orhun', 'Poyraz', 'Rüstem', 'Sabiha', 'Şahap', 'Tomris', 'Umay', 'Vedat', 'Yaman', 'Zülal', 'Bahtiyar', 'Çağrı', 'Dilruba', 'Esved', 'Fatin', 'Gaffar', 'Hüma', 'İdris', 'Kiraz', 'Leylim', 'Müzeyyen', 'Nuri', 'Oğuz', 'Pakize', 'Ruhi', 'Selvi', 'Tahir', 'Ulya', 'Vasıf', 'Yosun', 'Zeki', 'Asuman', 'Barbaros', 'Ceren'];
const LAKAP = ['Tek Göz', 'Yarım Kulak', 'Kırık Diş', 'Külbaşı', 'Uzun', 'Sessiz', 'Topal', 'Bozkırlı', 'Demirel', 'Borçlu', 'Kambur', 'Kızıl', 'Gececi', 'Taşkafa', 'İnce', 'Yalancı', 'Tatlıdil', 'Kör Kuyu', 'Altındiş', 'Rüzgâr'];
const HUY = ['meraklı', 'korkak', 'açgözlü', 'dürüst', 'şüpheci', 'geveze', 'kibirli', 'merhametli', 'kinci', 'neşeli', 'yorgun', 'hesapçı', 'batıl inançlı', 'cesur', 'yalnız', 'içten pazarlıklı'];
const DERT = ['kayıp kardeşini arıyor', 'bir gruba borcu var', 'gece gördüğü bir şeyi kimseye anlatamıyor', 'buradan kaçmanın yolunu arıyor', 'çalıntı bir malı elden çıkarmaya çalışıyor', 'eski bir arkadaşının intikamını istiyor', 'hastasına ilaç bulamıyor', 'haritada olmayan bir yerden söz ediyor', 'biri tarafından izlendiğini sanıyor', 'büyük bir ödülün peşinde', 'yakında kopacak bir kavgayı biliyor', 'sahte bir isim kullanıyor', 'çocuğunu askerden kurtarmak istiyor', 'gömülü bir şeyin yerini biliyor'];

export const kisiAdi = (r) => r.sec(ONAD) + (r.sans(.4) ? ' ' + r.sec(LAKAP) : '');
export function kisiUret(tohum, rolId, ek = {}) {
  const r = tohumlu(tohum);
  return { id: 'k' + tohumlu(tohum + 'id').tam(1e5, 9.9e7).toString(36), ad: kisiAdi(r), rol: rolId, tohum: String(tohum), tavir: r.tam(-15, 25), huy: r.sec(HUY), dert: r.sec(DERT), hafiza: [], ...ek };
}

function bolge(tohum, x, y) {
  let en = null;
  const i0 = Math.floor(x / BOLGE), j0 = Math.floor(y / BOLGE);
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
    const r = tohumlu(`${tohum}|b|${i}|${j}`);
    const cx = (i + .2 + r() * .6) * BOLGE, cy = (j + .2 + r() * .6) * BOLGE, d = Math.hypot(x - cx, y - cy);
    if (!en || d < en.d) {
      const h = r.tam(0, HECE.length - 1), uzak = Math.hypot(cx, cy);
      en = { d, id: `${i}.${j}`, hece: h, ad: buyukHarf(r.sec(HECE[h].on)) + ' ' + r.sec(BOLGE_SON), biyom: r.sec(uzak > BILINEN ? ['kemik', 'lav', 'kar', 'kul', 'col', 'bataklik', 'orman'] : ['ova', 'orman', 'dag', 'col', 'kiyi', 'kar', 'bataklik', 'kul']) };
    }
  }
  return en;
}

export const yerId = (x, y) => `${x},${y}`;
export const uzaklik = altigenUzak;

// Karenin değişmeyen hâli
// surum 1: ilk masaların sık dünyası, kayıtları bozulmasın diye durur. surum 2: yerleşimler seyrek, adlar çeşitli.
export function yerUret(tohum, x, y, surum = 2) {
  const r = tohumlu(`${tohum}|y|${x}|${y}`), b = bolge(tohum, x, y), uzak = Math.hypot(x, y);
  if (x === 0 && y === 0) return { id: '0,0', x, y, biyom: 'kul', bolge: 'Közdiyar', tur: 'han', ad: 'Son Ocak Hanı', tehdit: 1 };
  const g = gurultu(tohum + 'g', x / 3.1, y / 3.1);
  let biyom = g > .8 ? 'orman' : g < .2 ? 'dag' : b.biyom;
  if (uzak < 4) biyom = r.sec(['kul', 'kul', 'ova', 'orman']);
  const dis = uzak > BILINEN;
  const agirlik = dis
    ? { yaban: 8, harabe: 4, magara: 3, taslar: 3, mezarlik: 1, kamp: 1, kule: 1, tapinak: 1, koy: .5, sehir: .2 }
    : { yaban: 6, koy: 3, kasaba: 1.6, sehir: .5, han: 1.3, kale: .8, tapinak: .8, kule: .7, kamp: 1.2, liman: biyom === 'kiyi' ? 3 : 0, maden: biyom === 'dag' ? 2.5 : .3, mezarlik: .7, harabe: 1.4, magara: 1.2, taslar: .7 };
  if (surum > 1) agirlik.yaban = dis ? 34 : 21;
  let t = r() * Object.values(agirlik).reduce((a, c) => a + c, 0), tur = 'yaban';
  for (const [k, a] of Object.entries(agirlik)) { if ((t -= a) <= 0) { tur = k; break; } }
  const h = HECE[r.sans(.75) ? b.hece : r.tam(0, HECE.length - 1)], kok = buyukHarf(surum > 1 ? adKok(r, h, tur) : r.sec(h.on) + r.sec(h.son));
  const ad = tur === 'yaban' ? `${kok} ${r.sec(surum > 1 ? ARAZI[biyom] ?? ARAZI.ova : ['Yolu', 'Düzlüğü', 'Dönemeci', 'Eteği', 'Çatalı', 'Sessizliği'])}` : tur === 'koy' ? kok
    : `${kok} ${{ kasaba: 'Kasabası', sehir: 'Şehri', han: 'Hanı', kale: 'Kalesi', tapinak: 'Tapınağı', kule: 'Kulesi', kamp: 'Kampı', liman: 'Limanı', maden: 'Madeni', mezarlik: 'Mezarlığı', harabe: 'Harabesi', magara: 'Mağarası', taslar: 'Taşları' }[tur]}`;
  return { id: yerId(x, y), x, y, biyom: tur === 'magara' ? 'magara' : tur === 'harabe' ? 'harabe' : biyom, zemin: biyom, bolge: b.ad, tur, ad, tehdit: Math.max(1, Math.min(9, Math.round(uzak / 3.6 + r.ara(-.6, 1.2)))) };
}

// Sahnedeki eşyalar: önde oyuncular, karşıda rakip, ortası boş; mekân iki yanda ve arkada.
export function yerlesim(tohum, yer) {
  const r = tohumlu(`${tohum}|s|${yer.id}|${yer.tur}`), t = YER_TURLERI[yer.tur], b = BIYOMLAR[yer.biyom], d = [];
  const bos = (x, z, c) => d.every((n) => Math.hypot(n.x - x, n.z - z) > c + n.c);
  const koy = (model, x, z, c, don, olcek = 1) => { d.push({ id: 'n' + d.length, model, x: +x.toFixed(2), z: +z.toFixed(2), don: +don.toFixed(2), olcek: +olcek.toFixed(2), tohum: r.tam(1, 1e6), c }); };
  const buyuk = new Set(['kale', 'han', 'tapinak', 'kubbe', 'kule', 'buyukev', 'magaraagzi', 'madenagzi', 'otag', 'harabekemer', 'iskele']);
  const arka = [[0, -5.1], [-4, -4.4], [4, -4.4], [-7, -2.3], [7, -2.3], [-7.6, .6], [7.6, .6]];
  let yapilar = [...t.yapi];
  if (['koy', 'kasaba', 'sehir'].includes(yer.tur)) while (yapilar.length < 6) yapilar.push(r.sec(t.yapi));
  yapilar.sort((a, c) => buyuk.has(c) - buyuk.has(a)).slice(0, arka.length).forEach((m, i) => {
    const [x, z] = arka[i], px = x + r.ara(-.35, .35), pz = z + r.ara(-.2, .2);
    koy(m, px, pz, buyuk.has(m) ? 1.45 : 1.05, Math.atan2(-px, 3 - pz) * .8 + r.ara(-.12, .12));
  });
  if (['kamp', 'han', 'yaban'].includes(yer.tur) && r.sans(yer.tur === 'yaban' ? .25 : 1)) koy('ates', r.ara(-.8, .8), .7, .8, 0);
  const parca = { koy: ['cit', 'cuvallar', 'fici'], kasaba: ['direkfener', 'fici', 'tabela'], sehir: ['direkfener', 'bayrak'], han: ['fici', 'masa', 'direkfener'], kale: ['bayrak', 'sandik'], liman: ['fici', 'cuvallar', 'kafes'], maden: ['sandik', 'cuvallar'], kamp: ['cuvallar', 'bayrak'], tapinak: ['direkfener'], harabe: ['sandik'], kule: ['kazan', 'sandik'] }[yer.tur] ?? [];
  const serp = (liste, n, c, ic) => { for (let i = 0, k = 0; i < n && k < 120; k++) {
    const a = r.ara(-.25, Math.PI + .25), ro = r.ara(ic, .96), x = Math.cos(a) * 9 * ro, z = -Math.sin(a) * 6.1 * ro;
    if (Math.abs(x) < 4.4 && z > -3.6) continue;
    if (bos(x, z, c)) { koy(r.sec(liste), x, z, c, r.ara(0, 6.28), r.ara(.8, 1.2)); i++; }
  } };
  if (parca.length) serp(parca, r.tam(2, 4), .5, .55);
  const sik = { orman: 13, bataklik: 10, kar: 8, dag: 7, kul: 8, ova: 6, col: 5, kiyi: 5, kemik: 5, lav: 5, magara: 8, harabe: 6 }[yer.biyom] ?? 6;
  serp(b.agac, sik, .62, .5); serp(b.kaya, r.tam(4, 7), .55, .45);
  return d.map(({ c, ...n }) => n);
}

export function yerDoldur(tohum, yer, seviye = 1) {
  const r = tohumlu(`${tohum}|d|${yer.id}`), t = YER_TURLERI[yer.tur], kisiler = [];
  const roller = [...t.rol];
  for (let i = r.tam(...t.n); i > 0 && roller.length; i--) kisiler.push(kisiUret(`${tohum}|${yer.id}|${i}`, roller.splice(r.tam(0, roller.length - 1), 1)[0]));
  if (yer.id === '0,0') { kisiler.length = 3; kisiler[0] = kisiUret(tohum + 'hanci', 'hanci', { ad: 'Müzeyyen Külbaşı', tavir: 20, huy: 'geveze', dert: 'ocaktaki son korun sönmesinden korkuyor' }); }
  return { ...yer, kisiler, dusmanlar: r.sans(t.vahsi ?? 0) ? dusmanSec(r, yer, seviye) : [], nesneler: yerlesim(tohum, yer), notlar: [], itibar: 0, gorulduGun: null };
}

export function dusmanSec(r, yer, seviye, kisiSayisi = 2) {
  const ust = Math.max(1, Math.min(seviye + 1, yer.tehdit + 1));
  let a = YARATIKLAR.filter((y) => y.tehdit <= ust && (y.biyom.includes(yer.biyom) || y.biyom.includes(yer.zemin)));
  if (!a.length) a = YARATIKLAR.filter((y) => y.tehdit <= ust);
  const y = r.sec(a), n = Math.max(1, Math.min(4, Math.round((kisiSayisi * (ust + .5)) / (y.tehdit + 1))));
  return Array.from({ length: y.tehdit >= 4 ? 1 : r.tam(1, n) }, () => dusmanUret(r, y));
}
export function dusmanUret(r, y) {
  const can = Math.max(3, Math.round(y.can * r.ara(.85, 1.15)));
  return { id: 'd' + r.tam(1e5, 9.9e7).toString(36), yaratik: y.id, ad: y.ad, can, azami: can, tohum: r.tam(1, 1e6) };
}

// Oyuncular yokken de kendi işini yürüten gruplar
export const GRUPLAR = [
  { id: 'kozyiyenler', ad: 'Köz Yiyenler', renk: '#d8582a', x: 2, y: -2, boy: 5, amac: 'Son Ocak\'ın korunu ele geçirmek', isler: ['bir köyün ocağını söndürdü', 'yolu kesip yolculardan kor istedi', 'terk edilmiş bir tapınağa yerleşti'], etki: -8 },
  { id: 'tahsil', ad: 'Tahsil Dairesi', renk: '#c9a33f', x: -5, y: 3, boy: 6, amac: 'Bütün borçları tek elde toplamak', isler: ['kasabanın ambarına haciz koydu', 'borcunu ödeyemeyenleri madene yolladı', 'yeni bir vergi ilan etti'], etki: -5 },
  { id: 'cancilar', ad: 'Çancılar', renk: '#6fa8c9', x: 6, y: 5, boy: 7, amac: 'Uyuyan devi uyandırmamak', isler: ['bir geçidi yolculara kapattı', 'gece çan çalmayı yasakladı', 'dağdan gelen sesleri dinlemeye başladı'], etki: 2 },
  { id: 'haritacilar', ad: 'Kayıp Haritacılar', renk: '#7ab07a', x: 1, y: 4, boy: 6, amac: 'Haritanın dışına yol açmak', isler: ['haritanın dışından dönen bir yolcu getirdi', 'yeni keşif ekibi için adam toplamaya başladı', 'yasak bir haritayı satışa çıkardı'], etki: 3 },
  { id: 'kizilsancak', ad: 'Kızıl Sancak', renk: '#b8344a', x: -3, y: -5, boy: 5, amac: 'Yolları haraca bağlamak', isler: ['bir kervanı bastı', 'köprüyü tutup geçiş parası istedi', 'bir köyün gençlerini zorla yanına aldı'], etki: -7 },
  { id: 'gecepazari', ad: 'Gece Pazarı', renk: '#9a6fc4', x: 4, y: -4, boy: 6, amac: 'Satılmayacak şeyi satın almak', isler: ['bir gecelik gizli pazar kurdu', 'birinin gölgesini satın aldı', 'çalıntı bir tacı elden ele dolaştırdı'], etki: 0 },
];
