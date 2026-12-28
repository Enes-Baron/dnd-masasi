// Yaşayan dünya (kayıt sürümü 3): ustanın gördüğü gizli bilgi ve yapay zekâsız ustanın halk davranışı.
import { YER_TURLERI, rol } from '../web/ortak/katalog.mjs';
import { tohumlu } from '../web/ortak/tohum.mjs';
import { uzaklik } from './dunya.mjs';
import { ekle, buyukHarf } from './dil.mjs';
import { sozcukler, katla, HIRSIZLIK, dovAvla } from './niyet.mjs';
import { rutinde } from './kasaba.mjs';
import { ADLAR, DUKKANLAR } from './parcalar.mjs';
import { halk, yasarMi, fiyatBul, soylentiEkle, SATIS } from './yasayan.mjs';

const SINIR = 2800;
const IS_ADI = { terzi: 'terzi', sarac: 'saraç', marangoz: 'marangoz', nalbant: 'nalbant', kuyumcu: 'kuyumcu', mumcu: 'mumcu', kasap: 'kasap', muhtar: 'muhtar' };
const NEREDE = { meydan: 'meydanda', ev: 'evinde', kisla: 'kışlada', meyhane: 'meyhanede', salon: 'salonda', surlar: 'surlarda', dukkan: 'dükkânında', tapinak: 'tapınakta', isyeri: 'iş başında', tarla: 'tarlada', orman: 'ormanda', oda: 'odasında', saklanma: 'saklandığı yerde', sokak: 'sokakta', ahir: 'ahırda', otlak: 'otlakta', mezarlik: 'mezarlıkta' };
const isKimligi = (k) => k.is ?? k.rol;
export const isAdi = (k) => IS_ADI[isKimligi(k)] ?? rol(isKimligi(k))?.ad.toLocaleLowerCase('tr') ?? isKimligi(k);
const ilkAd = (k) => k.ad.split(' ')[0];
const kes = (s, n) => (String(s).length > n ? `${String(s).slice(0, n - 1).trimEnd()}…` : String(s));

// ---------------------------------------------------------------- ustanın bilgisi
// Söylentiye hedef olabilecek yakın yerler; henüz söylentisi olmayanlar ve yerleşimler önde
export function yakinYerler(m, n = 5) {
  const y = m.yer(), dolu = new Set((m.kayit.soylentiler ?? []).filter((s) => s.durum !== 'bitti').map((s) => s.hedef));
  const puan = (k) => (dolu.has(k.id) ? 2 : 0) + ((YER_TURLERI[k.tur].vahsi ?? 0) > .5 ? 1 : 0);
  return m.komsular().sort((a, b) => puan(a) - puan(b)).slice(0, n)
    .map((k) => ({ id: k.id, ad: k.ad, tur: k.tur, uzaklik: Math.max(1, Math.round(uzaklik(y, k))) }));
}

// ---- oyuncu söylenti sorduysa: istemde hatırlat, usta olayı yine yazmazsa replikten kaydet ----
const ACIK_AZ = 3;
const acikSayisi = (k) => (k.soylentiler ?? []).filter((s) => s.durum !== 'bitti').length;
const IZ_SUR = /(?<![a-z])iz(i|ini|inin|ine|inden|ler|leri|lerini)?(?![a-z])|incele|arastir|pesin[ed]|taki[pb]|kovala|sorustur/;
// bilinen bir söylentiden söz etmek yenisini istemek değildir
const BILINEN_SOZ = /(duydugum(uz)?|bahsettigi(n|niz)?|anlattigi(n|niz)?|soyledigi(n|niz)?|(?<![a-z])(o|su|bu)) (\w+ ){0,2}?(soylenti|hikaye|dedikodu|rivayet|efsane)|(soylenti|hikaye|dedikodu|rivayet|efsane)(nin|nun|sinin) (asli|izi|pesi|dogru)/;
const YENISI = /(yeni|baska)( bir)?( tuhaf| garip)? (soylenti|hikaye|dedikodu|rivayet|efsane)|(soylenti|hikaye|dedikodu|rivayet|efsane)(ler|lar)? (var mi|duydun)|ne(ler)? duydun|anlatsana/;
const sozleri = (is) => [is.eylem, is.soz, ...(is.hamleler ?? []).flatMap((h) => [h.eylem, h.soz])];
export function soylentiSorar(is) {
  if (is.tip === 'varis') return false;
  return sozleri(is).flatMap((x) => katla(x).split(/(?<=[.!?;])|\bsonra\b|\bardindan\b/)).some((t) => {
    if ((IZ_SUR.test(t) || BILINEN_SOZ.test(t)) && !YENISI.test(t)) return false;
    if (/ne var ne yok|ne(ler)? duy(dun|uyor)|ne(ler)? duydugunu sor|neler (oluyor|donuyor|konusuluyor|anlatiliyor)|(tuhaf|garip|acayip) (bir )?(sey|olay)(ler)?.*(duydu|oldu mu|var mi|oluyor mu)/.test(t)) return true;
    return /soylenti|hikaye|dedikodu|rivayet|efsane/.test(t) && /sor|dinle|duy|ogren|merak|var mi|anlatsana|anlatir mi|anlatin|\?/.test(t);
  });
}
export function soylentiIstegi(m, is) {
  if (!yasarMi(m.kayit) || !soylentiSorar(is) || acikSayisi(m.kayit) >= ACIK_AZ) return '';
  return `OYUNCU SÖYLENTİ SORUYOR: biri anlatsın ve bu cevapta bir "soylenti" olayı yaz. "hedef" şu id'lerden biri: ${yakinYerler(m, 3).map((n) => `${n.id} (${n.ad})`).join('; ')}`;
}
// Grup açık bir söylentinin yerinde iz sürüyorsa o tura özel hatırlatma; aslı "BURAYI ANLATAN SÖYLENTİ" bölümünde durur
export function izIstegi(m, is) {
  if (!yasarMi(m.kayit) || is.tip === 'varis' || soylentiSorar(is)) return '';
  const suruyor = sozleri(is).some((x) => { const t = katla(x); return IZ_SUR.test(t) || /soylenti|hikaye|rivayet|efsane|aslini|(?<![a-z])ar(a|i)(rim|riz|yorum|yoruz)(?![a-z])/.test(t); });
  const l = suruyor ? buraya(m, m.yer()).slice(-2) : [];
  return l.length ? `İZ SÜRÜLÜYOR (${l.map((s) => s.id).join(', ')}): izi ve aslı bu yerde; yeni söylenti açma. İlk iz yetmez: "soylenti_bitti" yalnız işi kimin, neden yaptığı açığa çıkarsa.` : '';
}
// Ad, Türkçe ekle de geçebilir: "Kulesi'nde", "Kulesinde"
const adYeri = (metin, ad) => metin.search(new RegExp(`(?<![a-z0-9])${katla(ad).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:n?[dt][ae](?:n|ki)?|n?[ae]|y[aeiu]|n?[iu]n)?(?![a-z0-9])`));
export function soylentiYakala(m, is, c, replikler) {
  const k = m.kayit;
  if (!yasarMi(k) || !soylentiSorar(is) || acikSayisi(k) >= ACIK_AZ || (Array.isArray(c.olaylar) ? c.olaylar : []).some((o) => o?.tur === 'soylenti')) return;
  const yerler = m.komsular(), dolu = new Set((k.soylentiler ?? []).filter((s) => s.durum !== 'bitti').map((s) => s.hedef));
  for (const { kisi, soz } of replikler) {
    const metin = katla(soz), gecen = yerler.map((y) => [adYeri(metin, y.ad), y.id]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]);
    if (!gecen.length || gecen.some(([, id]) => dolu.has(id))) continue;       // söz zaten açık bir söylentinin yerini anıyor
    soylentiEkle(m, { metin: soz, hedef: gecen[0][1], anlatan: kisi.id, gercek: 'Aslı henüz belirlenmedi; izini süren olursa somut bir asıl uydur.' }, true);
    return;
  }
}

const buraya = (m, y) => (m.kayit.soylentiler ?? []).filter((s) => s.hedef === y.id && s.durum !== 'bitti');

// duzey büyüdükçe önemsiz ayrıntı düşer
function yaz(m, duzey) {
  m.kisiKayitlari();
  const y = m.yer(), k = m.kayit, hepsi = halk(y), ad = (id) => { const q = hepsi.find((x) => x.id === id) ?? (y.oluler ?? []).find((x) => x.id === id); return q ? ilkAd(q) : null; };
  const soylenti = buraya(m, y), l = ['GİZLİ BİLGİ: sırları, gerçek işleri, yalanları ve söylentinin aslını oyuncuya söyleme; oyunla, ipucuyla ortaya çıksın.'];
  const uzun = [80, 60, 45, 34, 26][duzey];
  if (y.kisiler.length) l.push('GÖZ ÖNÜNDE (yalnız bunlar konuşur)');
  for (const q of y.kisiler) {
    const bag = (q.bag ?? []).map((g) => ad(g.kim) && `${g.tur} ${ad(g.kim)}`).filter(Boolean).slice(0, duzey < 2 ? 3 : 1);
    const bildik = (q.bilir ?? []).find((b) => soylenti.some((s) => s.id === b.soylenti)) ?? (duzey < 1 ? q.bilir?.[0] : null);
    const akil = duzey < 3 ? (q.hafiza ?? []).slice(duzey < 1 ? -2 : -1) : [];
    l.push(`- ${q.ad} [id ${q.id}], ${isAdi(q)}, ${q.huy}, ${tavirKisa(m.tavirOf(q))}` + [
      !q.tanindi && `; adı bilinmiyor, tarifi: ${q.tarif}`,
      q.istek && `; ister: ${kes(q.istek, uzun)}`,
      !q.istek && q.dert && `; derdi: ${kes(q.dert, uzun)}`,
      bag.length && `; ${bag.join(', ')}`,
      q.yalanci > .6 && '; yalana yatkın',
      bildik && duzey < 4 && `; bildiği (${bildik.dogru ? 'doğru' : 'çarpıtıyor'}): ${kes(bildik.anlatim, uzun)}`,
      akil.length && `; aklında: ${kes(akil.join(' / '), uzun)}`,
    ].filter(Boolean).join(''));
  }
  const uzak = (y.uzakta ?? []).map((q) => {
    const r = q.rutin?.length ? rutinde(q, k.saat) : null;
    return `${q.ad} (${isAdi(q)}${r && duzey < 3 ? `, ${NEREDE[r.nerede] ?? r.nerede}${r.is && duzey < 1 ? ` ${r.is}` : ''}` : ''})`;
  });
  if (uzak.length) l.push(`UZAKTA (konuşamaz, yalnız anılır): ${uzak.slice(0, duzey < 4 ? 22 : 8).join('; ')}`);
  const acik = (y.dukkanlar ?? []).filter((d) => y.kisiler.some((q) => q.id === d.sahip));
  if (acik.length) l.push('AÇIK DÜKKÂNLAR (fiyat bu, uydurma)', ...acik.slice(0, 4).map((d) => `- ${d.id} ${d.ad} (${ad(d.sahip)}): ${d.mal.filter((x) => x.adet > 0).slice(0, duzey < 2 ? 6 : 3).map((x) => `${x.ad} ${fiyatBul(k, x)}`).join(', ')}`));
  const onde = new Set(y.kisiler.map((q) => q.id));
  const sir = (y.sirlar ?? []).filter((s) => !s.acik).sort((a, b) => b.kim.some((i) => onde.has(i)) - a.kim.some((i) => onde.has(i))).slice(0, 3);
  if (sir.length) l.push('SIRLAR (söyleme; ipucu ver)', ...sir.map((s) => `- ${s.id} [${s.kim.map(ad).filter(Boolean).join(', ')}] ${kes(s.metin, uzun + 30)}${duzey < 3 && s.ipucu ? ` İpucu: ${kes(s.ipucu, uzun)}` : ''}`));
  const dert = (y.dertler ?? []).filter((d) => !d.bitti).slice(0, 2);
  if (dert.length) l.push('YÜRÜYEN DERTLER', ...dert.map((d) => `- ${d.id} [${d.kim.map(ad).filter(Boolean).join(', ')}] ${kes(d.asama ? d.asamalar[d.asama - 1] : d.metin, uzun + 30)}`));
  if (soylenti.length) l.push('BURAYI ANLATAN SÖYLENTİ (gerçek burada, çözümü söyleme)', ...soylenti.slice(-2).map((s) => {
    const ilgili = hepsi.filter((q) => s.kim?.includes(q.id) || q.bilir?.some((b) => b.soylenti === s.id && b.rolu !== 'duymus')).map(ilkAd);
    return `- ${s.id} söz: ${kes(s.metin, 140)} ASLI: ${kes(s.gercek, 180)}${ilgili.length ? ` İlgili: ${ilgili.join(', ')}` : ''}`;
  }));
  const olan = (y.olanlar ?? []).slice(duzey < 2 ? -3 : -1);
  if (olan.length) l.push(`SİZ YOKKEN: ${olan.map((o) => `${o.gun}. gün ${kes(o.metin, uzun + 30)}`).join(' | ')}`);
  const yakin = yakinYerler(m, duzey < 2 ? 5 : 3);
  l.push(`SÖYLENTİ HEDEFİ OLABİLECEK YERLER (açık söylenti: ${(k.soylentiler ?? []).filter((s) => s.durum !== 'bitti').length}): ${yakin.map((n) => `${n.id} ${n.ad} (${YER_TURLERI[n.tur].ad}, ${n.uzaklik} gün)`).join('; ')}`);
  return l.join('\n');
}
const tavirKisa = (t) => (t <= -25 ? 'düşmanca' : t < -8 ? 'soğuk' : t < 20 ? 'mesafeli' : 'sıcak');

export function ustaBilgisi(masa) {
  if (!yasarMi(masa.kayit)) return '';
  let s = '';
  for (let d = 0; d < 5; d++) if ((s = yaz(masa, d)).length <= SINIR) return s;
  return kes(s, SINIR);
}

export const YASAYAN_KURAL = `YAŞAYAN HALK ("GİZLİ BİLGİ" bölümüne göre oynat)
- Herkesin kendi işi ve derdi var: oyuncunun sorusundan önce kendi işini düşünür. Birbirlerini adıyla anar, laf atar.
- Yer değişmedikçe başka yere varıldığını ya da buradakilerin geride kaldığını anlatma.
- Sırrı hemen söylemez, ipucu verir; ancak gerçekten sıkıştırılır ya da güveni kazanılırsa açar. Yalana yatkın olan yalan söyler.
- Yalnız GÖZ ÖNÜNDE olanlar konuşur; UZAKTAKİ ancak anılır (sahneye gelecekse aynı adla "kisi_ekle" yaz).
- Soru sorulunca kişi bilgi verir ya da neden vermediği belli olur. Zar tuttuysa ya da belgeye, eşyaya bakıldıysa cevap somuttur (sayı, ad, yer, sebep), "satırlar var" gibi boş tarif yasak. Uydurduğun somut bilgiyi "not" ile yaz. Kişi az önce dediğinin tersini söylemez.
- Anlatıda iş yapan, konuşan herkes GÖZ ÖNÜNDE listesinden olur; başkası gerekiyorsa "kisi_ekle" yaz.
- Adı bilinmeyeni anlatıda tarifiyle an; kişiler adını doğal yerde söyler, söyleyince "tanis" yaz.
- "tavir"da "kisi" kasabalının id'sidir (oyuncununki değil); adının yanındaki [id ...] ile eşleştir.
- Söylenti: konuşma yaklaşınca bir kişinin ağzından uydur; her tur değil, açık söylenti 3'ü geçtiyse hiç. Yeni tuhaf olay ya da gizem anlatan olursa aynı cevapta "soylenti" olayını yaz; olaysız söylenti anlatılmaz. "gercek": adlı birinin sakladığı iş, zarar gören ya da çıkar sağlayan biri, orada bulunacak somut iz ya da seçim; "yankıydı, rüzgârdı, yanlıştı" yasak. Örnek: "Hancı Suna kilerde kaçak tuz saklıyor; eşikteki beyaz izi gören tahsildar sus payı alıyor." Söz çarpıtabilir. Fare, kayıp koyun gibi bayat iş yok.
- "soylenti_bitti": ilk iz yetmez. İşi kimin, neden yaptığı oyuncuya açıkça söylendi ya da gösterildiyse aynı cevapta yaz; yalnız iz bulunduysa söylenti açık kalır.
- Replikteki sözü anlatıda tırnakla tekrarlama.
- Alışverişte satin_al yaz; fiyatı oyun keser, ayrıca "altin" ya da "esya" yazma.
Ek olaylar: {"tur":"tanis","kisi":"<kişi id>"}  {"tur":"soylenti","metin":"duyulan söz","gercek":"işin aslı","hedef":"<listedeki yer id>","anlatan":"<kişi id>"}  {"tur":"soylenti_bitti","id":"<söylenti id>"}  {"tur":"sir_acildi","id":"<sır id>"}  {"tur":"dert_bitti","id":"<dert id>"}  {"tur":"satin_al","kim":"<oyuncu id>","dukkan":"<dükkân id>","mal":"mal adı"}`;

// ---------------------------------------------------------------- hazır söylentiler
// {Y} hedef yerin adı, {A} {B} kişi adı; ':de' gibi ek ekle() ile takılır. a, b: kişinin işi (metinde de o işle anılır).
const YERLESIM = ['koy', 'kasaba', 'sehir', 'han', 'kale', 'liman', 'tapinak', 'maden', 'kamp'];
const YABAN = ['yaban', 'harabe', 'magara', 'mezarlik', 'taslar', 'kule'];
const K = (id, yer, m, g, ek = {}) => ({ id, yer, m, g, ...ek });
export const KALIPLAR = [
  K('degirmen', ['koy', 'kasaba'], "{Y:de} değirmen taşı geceleri kendi kendine dönüyormuş, sabaha çuvallarda kara un bulunuyormuş.", "{A} gece gizlice mezarlıktan getirdiği taşları öğütüyor; unun içindekini kime sattığını yalnız {B} biliyor."),
  K('can', ['koy', 'kasaba', 'sehir'], "{Y:de} çan kulesinde kimse yokken çan üç kez çalıyormuş, her seferinde biri ortadan kayboluyormuş.", "Çanı {A} çalıyor; kaybolanlar kaçıp kurtulmak isteyen borçlular ve onları {B} para karşılığı geçiriyor."),
  K('kuyu', ['koy', 'kasaba'], "{Y:de} eski kuyudan geceleri bir çocuk ninnisi geliyormuş.", "Kuyunun dibindeki geçitte {A} saklanıyor; ona her gece {B} ekmek indiriyor ve nedenini kimseye söylemiyor."),
  K('portre', ['kasaba', 'sehir'], "{Y:de} bir ressamın çizdiği yüzler bir hafta içinde ölüyormuş.", "Ressam {A} bu yüzleri {B:in} siparişiyle çiziyor; liste eski bir mahkeme kaydından geliyor."),
  K('demir', ['koy', 'kasaba', 'sehir'], "{Y:de} demirci {A} aylardır tek bir nal yapmamış ama ocağı hiç sönmüyormuş.", "{A} yer altından çıkan bir zırhı parça parça onarıyor; son parçası {B:de} ve zırh tamamlanınca içinde biri uyanacak.", { a: 'demirci' }),
  K('hanoda', ['han', 'kasaba'], "{Y:de} hancı {A} üst kattaki bir odayı kimseye vermiyormuş, kapının altından tuz dökülüyormuş.", "Odada ölü sanılan {B} yaşıyor; {A} onu yedi yıldır gizliyor çünkü hazinenin yerini yalnız o biliyor.", { a: 'hanci' }),
  K('hanat', ['han'], "{Y:de} ahırdaki atlar her sabah ter içinde bulunuyormuş.", "{A} geceleri atları alıp dağdaki bir gömüye sefer yapıyor; {B} bunu gördü ve pay istiyor."),
  K('komutan', ['kale'], "{Y:de} nöbetçiler güneş batınca kuzey burcuna çıkmayı reddediyormuş.", "Burçta {A} her gece eski komutanın sesini duyuyor; duvarın içinde gömülü biri var ve bunu {B} örttü."),
  K('emir', ['kale'], "{Y:de} komutan {A} aynı emri üst üste üç kez, üç ayrı el yazısıyla imzalamış.", "Komutanın yerine {B} mühür basıyor; gerçek {A} mahzende ve hâlâ nefes alıyor.", { a: 'komutan' }),
  K('liman', ['liman'], "{Y:e} dün gece tayfasız bir tekne yanaşmış, sofrada çorba hâlâ sıcakmış.", "Tayfayı {A} kıyıdaki mağarada tutuyor; teknedeki sandığı açan {B} o günden beri konuşamıyor."),
  K('fener', ['liman'], "{Y:de} fener iki kez yanıp sönünce sabah kıyıya sandık vuruyormuş.", "İşareti {A} veriyor, gemiler {B:in} eski ortaklarına ait ve sandıklarda mektup var."),
  K('tapinak', ['tapinak'], "{Y:de} heykelin gözünden kan değil, mürekkep akıyormuş.", "Mürekkep duvar arkasındaki gizli yazı odasından sızıyor; {A} orada yasaklı bir defteri {B} adına kopyalıyor."),
  K('rahip', ['tapinak', 'koy'], "{Y:de} rahip {A} gece dualarını artık tersten okuyormuş.", "{A} bir pazarlığı bozmaya çalışıyor: {B:i} iyileştirmek için söz verdiği şey geri isteniyor.", { a: 'rahip' }),
  K('maden', ['maden'], "{Y:de} en alt galeriden kazma sesi geliyormuş, oysa orada kimse çalışmıyor.", "Sesi {A} çıkarıyor; ezilmiş galeride sağ kalan kardeşini arıyor ve {B} kazıyı durdurmak için tavanı zayıflatmış."),
  K('gumus', ['maden'], "{Y:den} gelen gümüş geceleri ısınıyormuş.", "Madenden gümüş değil eski bir mezarın süsleri çıkıyor; {A} kayıtları değiştiriyor, {B} ise mezarın sahibini rüyasında görüyor."),
  K('kamp', ['kamp'], "{Y:de} herkes aynı gece aynı rüyayı görmüş: kırmızı kapılı bir ev.", "Rüyayı {A:in} yanında taşıdığı taş gönderiyor; {B} o evi tanıyor ve kimseye söylemiyor."),
  K('pazar', ['sehir', 'kasaba'], "{Y:de} biri pazarda hatıra satın alıyormuş, satanlar o günü hiç hatırlamıyormuş.", "Alıcı {A} adına çalışan bir simyacı; {B} şişelerden birinde kendi düğününü gördü ve geri istiyor."),
  K('mektup', YERLESIM, "{Y:de} yirmi yıl önce ölen birinden mektup gelmeye başlamış.", "Mektupları {A} yazıyor; o el yazısını ölmeden önce sahibinden öğrenmişti ve {B:i} bir itirafa zorlamak istiyor."),
  K('iz', YERLESIM, "{Y:de} sabahları kapı eşiklerinde çıplak ayak izi bulunuyormuş, izler hep bir evde bitiyormuş.", "İzler {A:in} evine gidiyor; uyurgezer değil, {B:in} kaybettiği anahtarı arıyor."),
  K('dogum', ['koy', 'kasaba'], "{Y:de} bu yıl doğan her çocuğun avucunda aynı leke varmış.", "Lekeyi {A:in} karıştırdığı kuyu otu yapıyor; {B} bunu biliyor ve suçu yabancılara atmayı tasarlıyor."),
  K('sesler', YABAN, "{Y:de} adınızı söyleyen bir ses duyuluyormuş, cevap veren geri dönmüyormuş.", "Sesi eski bir boru düzeni taşıyor; {A} orada mahsur kalmış ve yanındaki sandığı bırakmıyor."),
  K('ates', YABAN, "{Y:de} geceleri mavi bir ateş yanıyormuş, etrafında on iki kişi oturuyormuş ama gölgesi on üçmüş.", "Orada {A} bir grubu topluyor; on üçüncü gölge, onların geri getirmeye çalıştığı {B}."),
  K('kapi', ['harabe', 'magara', 'taslar'], "{Y:de} dün olmayan bir taş kapı belirmiş, üstünde yeni kazınmış bir isim varmış.", "Kapıyı {A} açtı; isim {B:e} ait ve içerideki şey yerine geçecek birini bekliyor."),
  K('kervan', YABAN, "{Y:de} yüklü bir kervan yolun ortasında durmuş, develer canlı ama insan yokmuş.", "Kervandakiler {A:in} rehberliğiyle yer altına indi; yükün asıl sahibi {B} ve sandığın boş çıkmasını istemiyor."),
  K('mezar', ['mezarlik', 'taslar'], "{Y:de} bir mezar içeriden kazılmış, ama toprak dışarıya değil içeriye dökülmüş.", "Mezarın altından tünel geçiyor; {A} oradan kasaya ulaşıyor ve {B:in} kemiklerini yer değiştirmiş."),
  K('kule', ['kule'], "{Y:de} pencerede her akşam aynı yaşlı yüz görünüyormuş, oysa merdiveni yıkılmış.", "Yüz bir aynada hapsolmuş {A}; aynayı kıran onu serbest bırakır ama {B} de aynanın içine girer."),
  K('cesme', ['sehir', 'kasaba', 'koy'], "{Y:de} çeşmeden bir sabah saat yerine küçük kemik parçaları akmış.", "Su yolu {A:in} sattığı arsanın altından geçiyor; altındaki toplu gömüyü {B} biliyor."),
  K('sovalye', ['han', 'kale', 'kasaba', 'sehir'], "{Y:de} zırhlı bir yabancı herkese aynı soruyu soruyormuş: mühür sende mi?", "Mührü {A} rehin bıraktı; yabancı aslında {B:in} ölmüş kardeşinin zırhını giyiyor."),
  K('yildiz', YERLESIM.concat(YABAN), "{Y:e} gökten taş düşmüş, dokunan yalan söyleyemiyormuş.", "Taşı {A} bir bez torbaya sardı; {B} ondan korkuyor çünkü eski bir yalanı ortaya çıkacak."),
];

const adlariAl = (m, hedef) => {
  const kullanilan = new Set(Object.values(m.kayit.yerler).flatMap((y) => (y.kisiler ? halk(y).map(ilkAd) : [])));
  for (const s of m.kayit.soylentiler ?? []) for (const w of `${s.metin} ${s.gercek}`.match(/\p{Lu}\p{L}+/gu) ?? []) kullanilan.add(w);
  const hepsi = ADLAR.filter((a) => !kullanilan.has(a) && !hedef.ad.includes(a));
  return hepsi.length > 2 ? hepsi : ADLAR;
};

// Yakın bir yer için hazır kalıptan söylenti olayı. Uygun kalıp yoksa null.
export function soylentiUydur(m, anlatan, anahtar) {
  const k = m.kayit, r = tohumlu(`${k.tohum}|soylenti|${anahtar}`), yerler = yakinYerler(m, 5);
  const eski = new Set((k.soylentiler ?? []).flatMap((s) => [s.tema, s.metin]));
  const sira = yerler.slice(r.tam(0, Math.max(0, yerler.length - 1))).concat(yerler);
  for (const hedef of sira) {
    const kurulu = k.yerler[hedef.id], sakin = kurulu ? halk(kurulu).filter((q) => q.rol !== 'cocuk' && q.is !== 'cocuk') : null;
    const uygun = KALIPLAR.filter((p) => p.yer.includes(hedef.tur) && !eski.has(p.id));
    const bas = uygun.length ? r.tam(0, uygun.length - 1) : 0;
    for (let i = 0; i < uygun.length; i++) {
      const p = uygun[(bas + i) % uygun.length], ad = {};
      if (sakin) {
        // kurulu yerde yalnız oranın kişileri anılır
        const a = sakin.filter((q) => !p.a || isKimligi(q) === p.a), ilk = a.length ? r.sec(a) : null;
        const b = sakin.filter((q) => q !== ilk && (!p.b || isKimligi(q) === p.b));
        if (!ilk || !b.length) continue;
        ad.A = ilkAd(ilk); ad.B = ilkAd(r.sec(b));
      } else {
        const havuz = adlariAl(m, hedef);
        ad.A = r.sec(havuz); ad.B = r.sec(havuz.filter((x) => x !== ad.A));
      }
      ad.Y = hedef.ad;
      const doldur = (s) => buyukHarf(s.replace(/\{([YAB])(?::(\w+))?\}/g, (_, x, t) => (t ? ekle(ad[x], t) : ad[x])));
      const metin = doldur(p.m);
      if (eski.has(metin)) continue;
      return { tur: 'soylenti', metin, gercek: doldur(p.g), hedef: hedef.id, anlatan: anlatan.id, tema: p.id };
    }
  }
  return null;
}

// ---------------------------------------------------------------- alışveriş
function malEslesir(mal, sozler) {
  const parca = sozcukler(mal.ad), bas = parca.at(-1) ?? '';
  const yumusar = bas.endsWith('k'), kok = yumusar ? bas.slice(0, -1) : bas;
  const tutar = sozler.some((w) => (kok.length < 3 ? w === bas : w.startsWith(kok) && w.length <= bas.length + 4 && (!yumusar || /^[kg]/.test(w.slice(kok.length)))));
  return tutar ? 1 + parca.slice(0, -1).filter((p) => sozler.includes(p)).length : 0;
}

const ALIRIM = /\b(satin al|almak ist|aliyoru[mz]|alayim|alalim|alirim|aliriz|alacagim)/;
// "ne kadar, bir tane ver" ya da "X altın verip alırım" gibi söyleyişler; yalnız mal adı tutarsa sayılır
const PAZARDA = /\b(ne kadar|kac altin|kaca)\b.*\bver\b|\bbir tane (\w+ )?ver\b|\baltin (verip|veriyorum|veririm|odeyip|oduyorum|oderim)\b/;

// Alışveriş niyeti: {anilan, adaylar, bulunan, acikSatin} ya da null. Hırsızlık alışveriş sayılmaz.
export function alisveris(m, eylem) {
  const y = m.yer(), e = katla(eylem);
  if (!(ALIRIM.test(e) || PAZARDA.test(e)) || HIRSIZLIK.test(e) || /\b(elinden|cebinden|belinden|yerden|geri al|nefes|soluk)/.test(e)) return null;
  const dukkanlar = y.dukkanlar ?? [], sozler = sozcukler(eylem), sahip = (d) => halk(y).find((q) => q.id === d.sahip), acikMi = (d) => y.kisiler.some((q) => q.id === d.sahip);
  const anilan = dukkanlar.find((d) => { const q = sahip(d); return q && sozler.some((w) => w.startsWith(katla(ilkAd(q)))); });
  const adaylar = dukkanlar.flatMap((d) => d.mal.filter((x) => x.adet > 0).map((mal) => ({ d, mal, puan: malEslesir(mal, sozler) }))).filter((x) => x.puan)
    .sort((a, b) => b.puan - a.puan || acikMi(b.d) - acikMi(a.d) || (b.d === anilan) - (a.d === anilan));
  // aynı mal iki yerde varsa adı anılan satıcı kazanır
  const bulunan = adaylar.find((x) => x.d === anilan && x.puan === adaylar[0].puan) ?? adaylar[0];
  const acikSatin = /\bsatin al|\d+ altin/.test(e);
  if (!bulunan) {
    const d = anilan ?? (acikSatin ? dukkanlar.find(acikMi) : null);
    if (!ALIRIM.test(e) || !d || !acikMi(d) || (!acikSatin && /\b(bilgi|haber|yardim|izin|soz|cevap|intikam)/.test(e))) return null;
    return { anilan: d, bulunan: null };
  }
  return { anilan, bulunan };
}

// Usta satin_al yerine "esya" (ve eksi "altin") yazarsa satışa çevrilir: stok düşer, fiyatı oyun keser.
// Usta altın kesmediyse ya da başka tutar yazdıysa (pazarlık, hediye) onun altını geçerli kalır.
export function satisDuzelt(m, olaylar, hamleler, kendi) {
  let ol = olaylar;
  for (const h of hamleler) {
    const p = h.oyuncu; if (!p || h.kesin) continue;
    const bulunan = [h.eylem, h.soz].map((x) => x && alisveris(m, x)?.bulunan).find(Boolean);
    if (!bulunan || !m.yer().kisiler.some((q) => q.id === bulunan.d.sahip)) continue;
    const { d, mal } = bulunan, onun = (o) => (o?.kim ? o.kim === p.id : p === kendi);
    if (ol.some((o) => o?.tur === 'satin_al' && onun(o))) continue;
    const adlar = sozcukler(mal.ad);
    const verilen = ol.filter((o) => { const w = sozcukler(o?.ad ?? ''); return o?.tur === 'esya' && onun(o) && !(+o.adet < 0) && w.length && malEslesir(mal, [w.at(-1)]) && w.slice(0, -1).every((x) => x === 'bir' || adlar.includes(x)); });
    if (!verilen.length) continue;
    const adet = Math.min(24, verilen.reduce((n, o) => n + Math.max(1, Math.round(+o.adet) || 1), 0)), tutar = fiyatBul(m.kayit, mal) * adet;
    const odenen = ol.filter((o) => o?.tur === 'altin' && onun(o) && +o.miktar < 0), tam = odenen.find((o) => -o.miktar === tutar);
    const kesilen = tam ? [tam] : odenen.reduce((n, o) => n - o.miktar, 0) === tutar ? odenen : [];
    const satis = { tur: 'satin_al', kim: p.id, dukkan: d.id, mal: mal.ad, [SATIS]: { adet, odendi: !kesilen.length } };
    ol = ol.flatMap((o) => (o === verilen[0] ? [satis] : verilen.includes(o) || kesilen.includes(o) ? [] : [o]));
  }
  return ol;
}

// Alışveriş cümlesinde zar istememesi gereken sözler (mal adı, "bana ver") ayıklanır; alışveriş değilse null.
export function alisverisArtigi(m, metin) {
  const niyet = metin && alisveris(m, metin); if (!niyet) return null;
  const kokler = niyet.bulunan ? sozcukler(niyet.bulunan.mal.ad).map((w) => w.replace(/[kg]$/, '')).filter((w) => w.length >= 3) : [];
  return metin.split(/\s+/).filter((t) => !kokler.some((k) => sozcukler(t)[0]?.startsWith(k))).join(' ').replace(/\b(bana ver|ver bana)\p{L}*/giu, 'ver');
}

// Birden çok sözcüklü mal adları (kökleriyle): "kelle çorbası" kafa kesme, "ateş tozu" saldırı sanılmasın
const UZUN_MAL = DUKKANLAR.flatMap((d) => d.mal).map(([ad]) => sozcukler(ad.replace(/\(.*\)/, ''))).filter((p) => p.length > 1)
  .map((p) => p.map((w, i) => (i === p.length - 1 && w.length > 4 ? w.replace(/(si|su|i|u)$/, '') : w.replace(/k$/, ''))));
// Niyet (saldırı, hedef, risk, zar) okunmadan önce mal adları ayıklanır. Yalnız yaşayan dünya; çalma sözü yerinde kalır.
export function niyetMetni(m, metin) {
  if (!metin || !yasarMi(m.kayit)) return metin;
  const t = (alisverisArtigi(m, metin) ?? metin).split(/\s+/);
  for (const kok of UZUN_MAL) for (let i = t.length - kok.length; i >= 0; i--) if (kok.every((k, j) => sozcukler(t[i + j] ?? '')[0]?.startsWith(k))) t.splice(i, kok.length);
  return dovAvla(t).join(' ');
}

// Mal adının belirtme hâli. Cins isimde kesme olmaz: fıçıyı, takımını, sandığı.
export function belirtme(ad) {
  const s = ad.replace(/\s*\(.*\)/, '').toLocaleLowerCase('tr'), sozler = s.split(' '), son = sozler.at(-1);
  if (son === 'but') return `${s.slice(0, -1)}du`;
  const i = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[[...son].filter((c) => 'aıoueiöü'.includes(c)).at(-1) ?? 'a'];
  if (/[ıiuü]$/.test(son) && sozler.length > 1 && !['çivi', 'sıvı', 'sökücü'].includes(son)) return `${s}n${i}`;
  if (/[aıoueiöü]$/.test(son)) return `${s}y${i}`;
  if ((son.match(/[aıoueiöü]/g) ?? []).length < 2) return s + i;
  return s.replace(/nk$/, 'ng').replace(/[çkp]$/, (h) => ({ ç: 'c', k: 'ğ', p: 'b' })[h]) + i;
}

// "X'ten hançer satın alıyorum": {anlati, soz, kisi, olay?} ya da alışveriş değilse null. s: ustanın sec'i.
export function satinAl(m, p, eylem, s) {
  const niyet = p && alisveris(m, eylem); if (!niyet) return null;
  const y = m.yer(), sahip = (d) => halk(y).find((q) => q.id === d.sahip), acikMi = (d) => y.kisiler.some((q) => q.id === d.sahip), { bulunan } = niyet;
  if (!bulunan) {
    const d = niyet.anilan;
    const q = sahip(d), elde = d.mal.filter((x) => x.adet > 0).slice(0, 5).map((x) => x.ad.toLocaleLowerCase('tr')).join(', ') || 'boş raflar';
    return { kisi: q, anlati: s('al-yok', [`${q.ad} başını iki yana sallayıp tezgâhı gösteriyor.`, `${q.ad} raflara şöyle bir bakıp omuz silkiyor.`, `${q.ad} elini önlüğüne silip malını sayıyor.`, `${q.ad} istediğini bulamayacağını yüzünden belli ediyor.`]),
      soz: s('al-yok-soz', [`O bende yok. Elimde ${elde} var.`, `Onu satmıyorum. ${buyukHarf(elde)}: seç birini.`, `Yanlış tezgâh. Bende ${elde} bulunur.`, `Kalmadı öyle şey. Şunlar var: ${elde}.`]) };
  }
  const { d, mal } = bulunan, q = sahip(d);
  if (!q || !acikMi(d)) return { kisi: null, anlati: s('al-kapali', [`${d.ad} kapalı, ortada satacak kimse yok.`, `${ekle(d.ad, 'in')} kepengi inik.`, `${d.ad} bu saatte boş. Tezgâh başında kimse yok.`, `${ekle(d.ad, 'in')} kapısı sürgülü.`]) };
  if (p.altin < fiyatBul(m.kayit, mal)) return { kisi: q, anlati: s('al-para', [`${q.ad} kesene bakıp malı geri çekiyor.`, `${q.ad} avucundaki altını sayıp kaşını kaldırıyor.`, `${q.ad} elini uzatıyor, sonra geri alıyor.`, `${q.ad} tezgâha iki kez vurup bekliyor.`]),
    soz: s('al-para-soz', ['Bu paraya olmaz.', 'Kesen yetmiyor, sonra gel.', 'Veresiye yok bende.', 'Altını tamamla, öyle konuşalım.']) };
  return { kisi: q, olay: { tur: 'satin_al', kim: p.id, dukkan: d.id, mal: mal.ad },
    anlati: s('al-oldu', [`${q.ad} ${mal.ad.toLocaleLowerCase('tr')} için elini uzatıp altını sayıyor.`, `${q.ad} altını alıp ${belirtme(mal.ad)} ${ekle(p.ad, 'e')} teslim ediyor.`, `Altın el değiştiriyor. ${mal.ad} artık ${ekle(p.ad, 'in')}.`, `${q.ad} paraları dişiyle yoklayıp ${belirtme(mal.ad)} ${ekle(p.ad, 'e')} ayırıyor.`]),
    soz: s('al-oldu-soz', ['Güle güle kullan.', 'İyi seçim, pişman olmazsın.', 'Geri getirme, almam.', 'Bozulursa bana gel.']) };
}

// ---------------------------------------------------------------- metin temizliği
const ikiNokta = (s) => s.replace(/(?<!\.)\.\.(?!\.)/g, '.').replace(/([!?…])\.(?!\.)/g, '$1');
const ekTuru = (ek) => [['den', /^n?[dt][ae]n$/], ['de', /^n?[dt][ae]$/], ['le', /^y?l[ae]$/], ['in', /^n?[ıiuü]n$/], ['e', /^[yn]?[ae]$/], ['i', /^[yn]?[ıiuü]$/]].find(([, re]) => re.test(ek))?.[0];
// Anlatıda kişi ikinci kez geçerken yalnız ilk adıyla anılır; ek yeni ada göre yeniden çekilir.
export function tekrarAd(metin, adlar) {
  for (const tam of adlar) {
    const ilk = tam.split(' ')[0]; if (ilk === tam || !metin.includes(tam)) continue;
    const once = new RegExp(`(?<![\\p{L}])${ilk}(?![\\p{L}])`, 'u');
    metin = metin.replace(new RegExp(`${tam}(?![\\p{L}])(?:'(\\p{L}+))?`, 'gu'), (t, ek, yer, hepsi) => {
      if (!once.test(hepsi.slice(0, yer))) return t;
      const tur = ek && ekTuru(ek);
      return !ek ? ilk : tur ? ekle(ilk, tur) : `${ilk}'${ek}`;
    });
  }
  return metin;
}
// Anlatıda tırnakla tekrar edilen replik çıkarılır. Yalnız tek başına duran söz: cümle yarım kalacaksa ya da anlatı boşalacaksa dokunulmaz.
const YARIM = /(^|\s)(ki|şöyle|şunu|şunları|diye|de[rd]\p{L}*|diyor\p{L}*|söyl\p{L}+|sor\p{L}+|ekl[ei]\p{L}+)$/u;
export function sozTekrari(anlati, replikler) {
  const metin = String(anlati ?? ''), oz = (s) => katla(s).replace(/[^a-z0-9]+/g, '');
  const sozler = new Set((Array.isArray(replikler) ? replikler : []).map((q) => oz(q?.soz ?? '')).filter(Boolean));
  let sonuc = '', son = 0;
  for (const m of metin.matchAll(/"([^"]*)"|“([^”]*)”|«([^»]*)»/g)) {
    const ic = (m[1] ?? m[2] ?? m[3]).trim(); if (!sozler.has(oz(ic))) continue;
    let once = (sonuc + metin.slice(son, m.index)).trimEnd();
    const nokta = /^\s*[.!?…]+/.exec(metin.slice(m.index + m[0].length))?.[0] ?? '';
    const bitis = m.index + m[0].length + nokta.length, sonra = metin.slice(bitis).trimStart();
    if (sonra && (!(nokta || /[.!?…]$/.test(ic)) || !/^["“«(]?\p{Lu}/u.test(sonra))) continue;
    if (once.endsWith(':') && !YARIM.test(once.slice(0, -1).trimEnd())) once = `${once.slice(0, -1)}.`;
    else if (once && !/[.!?…]["”»)]?$/.test(once)) continue;
    sonuc = once && `${once} `; son = metin.length - sonra.length;
  }
  return (sonuc + metin.slice(son)).trim() || metin;
}

// Replikte kendi adı yalnız kendini tanıtıyorsa geçer: "Adım X", "Ben X, ...", "X derler", "Bana X de", tek başına ad.
function tanitiyor(soz, q) {
  const ad = `(?:${[q.ad, ilkAd(q)].map(katla).join('|')})`;
  const kalip = new RegExp(`\\b(adim|ismim|adima|ismime)\\b.*\\b${ad}\\b|^ben ${ad}(?: \\p{L}+)?(?=\\s*(?:,|$))|\\b${ad}( \\p{L}+)? derler\\b|\\bderler bana ${ad}\\b|\\bbana ${ad} (de|deyin|diyebilirsin|diyebilirsiniz)$|^(ben )?${katla(q.ad)}$|^${ad}$`, 'u');
  return String(soz).split(/[.!?…;]+/).map((c) => katla(c).trim()).filter((c) => new RegExp(`\\b${ad}\\b`).test(c)).every((c) => kalip.test(c));
}

// Yapay zekâsız ustanın cevabını düzeltir: çift nokta, tekrar eden tam ad, kendinden üçüncü ağızla söz eden replik.
// soruldu: oyuncu ad sorduysa kişi adını dilediği gibi söyler.
export function duzelt(m, c, s, soruldu = false) {
  const y = m.yer(), kisiler = [...halk(y), ...(y.oluler ?? [])];
  c.replikler = c.replikler.map((r) => {
    const q = kisiler.find((x) => x.ad === r.kim);
    return { ...r, soz: q && !soruldu && adGeciyor(r.soz, q) && !tanitiyor(r.soz, q) ? s('kendi-soz', ['Gerisini sen de görüyorsun.', 'Bunu benden duymuş olma.', 'Daha fazlasını sorma.', 'İşin aslı karışık.']) : ikiNokta(r.soz) };
  });
  c.anlati = tekrarAd(ikiNokta(c.anlati), kisiler.map((q) => q.ad));
  return c;
}

// ---------------------------------------------------------------- kişinin kendi derdi
export const sirBul = (y, kisi) => (y.sirlar ?? []).find((x) => !x.acik && x.kim.includes(kisi.id));
export function ipucuSoz(y, kisi, sir, s) {
  const asil = halk(y).find((q) => q.id === sir.kim[0]), ad = asil && asil !== kisi ? ilkAd(asil) : null;
  return (ad ? s('ipucu-baska', [`Laf dönüp ${ekle(ad, 'e')} geliyor, ${kisi.ad} bir an duruyor.`, `${ekle(ad, 'in')} adı geçince ${kisi.ad} sesini kısıyor.`, `${kisi.ad} farkında olmadan ${ekle(ad, 'in')} olduğu yana bakıyor.`, `${kisi.ad}, ${ekle(ad, 'i')} göz ucuyla yokluyor.`])
    : s('ipucu', [`${kisi.ad} bir şeyi yutkunup geçiyor.`, `${ekle(kisi.ad, 'in')} elleri bir an duruyor.`, `${kisi.ad} omzunun üstünden arkaya bakıyor.`, `${kisi.ad} lafın ucunu kaçırıp toparlıyor.`])) + (sir.ipucu ? ` ${sir.ipucu}` : '');
}

const BAG_SOZU = { 'kardeş': 'kardeşi', evli: 'eşi', 'düşman': 'arasının bozuk olduğu', dost: 'dostu', 'komşu': 'komşusu', ortak: 'ortağı', akraba: 'akrabası', 'sevdiği': 'sevdiği', seveni: 'kendisine tutkun olan', 'alacaklı': 'alacaklısı', 'borçlu': 'borçlusu', 'ustası': 'ustası', 'çırağı': 'çırağı', 'çocuğu': 'evladı', 'anne-babası': 'büyüğü' };
// Metinde kişinin kendi adı (ekli de olsa) geçiyor mu
export const adGeciyor = (metin, kisi) => new RegExp(`(?<![\\p{L}])${ilkAd(kisi)}(?![\\p{L}])`, 'u').test(metin ?? '');
// Sürüm 3 sohbeti: [anlatı, söz]. Söylentisiz, soğuksuz hâli; kişi önce kendi işinden konuşur.
export function derttenKonus(m, kisi, t, s) {
  const y = m.yer(), sir = sirBul(y, kisi), dert = (y.dertler ?? []).find((d) => !d.bitti && d.kim.includes(kisi.id));
  const bag = (kisi.bag ?? []).map((g) => ({ tur: g.tur, q: halk(y).find((x) => x.id === g.kim) })).find((x) => x.q);
  const konular = [kisi.istek && 'istek', dert && 'dert', bag && 'bag'].filter(Boolean);
  const n = (m.kayit.anlatim ??= {})[`konu-${kisi.id}`] = (m.kayit.anlatim[`konu-${kisi.id}`] ?? -1) + 1;
  const asamaSozu = dert && (dert.asama ? dert.asamalar[dert.asama - 1] : dert.metin);
  const anahtar = (x) => (x === 'istek' ? kisi.istek : x === 'dert' ? asamaSozu : x === 'bag' ? `bag:${bag.q.id}` : '');
  let konu = konular[n % (konular.length || 1)];
  // aynı kişi aynı şeyi art arda iki kez anlatmaz
  if (konu && anahtar(konu) === kisi.sonSoylenen) konu = konular.find((x) => anahtar(x) !== kisi.sonSoylenen) ?? 'soylendi';
  kisi.sonSoylenen = konu === 'soylendi' ? '' : anahtar(konu) ?? '';
  if (kisi.sonSoylenen) anlatildi(kisi, kisi.sonSoylenen, ...(konu === 'dert' ? [dert.metin] : []));
  let anlati, soz;
  if (konu === 'soylendi') {
    anlati = s('soylendi', [`${kisi.ad} omuz silkiyor.`, `${kisi.ad} başını iki yana sallıyor.`, `${kisi.ad} işine dönüyor.`, `${kisi.ad} bir süre yüzüne bakıyor.`]);
    soz = s('soylendi-soz', ['Diyeceğimi dedim.', 'Aynı lafı iki kez etmem.', 'Daha yeni anlattım ya.', 'Yeni bir şey yok bende.']);
  } else if (konu === 'dert') {
    anlati = s('dert', [`${kisi.ad} seni dinlemiyor, aklı başka yerde.`, `${kisi.ad} lafını kesip kendi derdine dönüyor.`, `${kisi.ad} alnını ovuşturuyor.`, `${kisi.ad} sorunu duymazdan geliyor.`]);
    const is = asamaSozu;
    // kişi kendinden üçüncü ağızla söz etmez: adı geçiyorsa olayı anlatıcı söyler
    if (adGeciyor(is, kisi)) {
      anlati = s('dert-ac', [`${kisi.ad} sesini alçaltıp başındaki işi açıyor.`, `${kisi.ad} alnını ovuşturup olanı ortaya döküyor.`, `${kisi.ad} etrafa bakıp kendi meselesine giriyor.`, `${kisi.ad} derin bir soluk alıyor; canını sıkan belli.`]);
      anlati += ` ${/[.!?…]$/.test(is) ? is : `${is}.`}`;
      soz = s('dert-kendi', ['Gördüğün gibi, işin içindeyim.', 'Uzaktan bakması kolay.', 'Bunu bir de bana sor.', 'Lafını etmek istemiyorum, ama hâl bu.']);
    } else soz = s('dert-soz', [`Sen onu bırak. ${is}`, `Bizim başımız dertte. ${is}`, `Haberin yok mu? ${is}`, `Kimse konuşmuyor ama durum şu. ${is}`]);
  } else if (konu === 'bag') {
    const o = ilkAd(bag.q);
    anlati = s('bag', [`${kisi.ad} işine ara veriyor.`, `${kisi.ad} etrafa göz atıyor.`, `${kisi.ad} iç çekiyor.`, `${kisi.ad} sana dönüp kısık sesle konuşuyor.`]) + ` Laf arasında ${BAG_SOZU[bag.tur] ?? 'tanıdığı'} ${ekle(o, 'i')} anıyor.`;
    soz = s(`bag-${bag.tur === 'düşman' ? 'kotu' : 'iyi'}`, bag.tur === 'düşman'
      ? [`${o} buralardaysa ben yokum.`, `${ekle(o, 'e')} güvenme, sonra söylemedi deme.`, `${o} yine bir şeyler karıştırıyor.`, `${ekle(o, 'le')} aramız bozuk, sorma.`]
      : [`${o} bugün ortalıkta görünmedi, merak ettim.`, `${ekle(o, 'e')} sor, o benden iyi bilir.`, `${o} olmasa bu işlerin altından kalkamazdım.`, `${ekle(o, 'i')} gördün mü? Son günlerde bir tuhaf.`]);
  } else {
    const is = String(kisi.istek ?? '').replace(/[.\s]+$/, ''), A = kisi.ad;
    anlati = is ? s('istek-anlat', [
      `${A} lafı döndürüp dolaştırıp aynı yere getiriyor: ${is}.`,
      `Biraz kurcalayınca ${A} ağzındaki baklayı çıkarıyor: ${is}.`,
      `${A} ne zamandır aklında bir şey taşıyor: ${is}.`,
      `${A} biraz tartıyor, sonra içindekini söylüyor: ${is}.`,
      `${A} ile konuşunca lafın sonu hep aynı yere varıyor: ${is}.`,
      `${A} sorunu yarım cevaplayıp kendi işine dönüyor. Aklındaki belli: ${is}.`,
      `${A} bir iç çekiyor, sonra söylüyor: ${is}.`,
      `Sorunca ${A} saklamıyor: ${is}.`,
    ]) : s('istek', [`${A} konuşurken gözü kendi işinde.`, `${A} önce kendi meselesine dönüyor.`, `${A} elindekini bırakmadan cevap veriyor.`, `${A} sana bakıyor, ama aklı belli ki başka yerde.`]);
    soz = s('istek-soz', ['Benim derdim bana yetiyor.', 'Yardımın dokunacaksa konuşalım.', 'Şu işim bitmeden rahat yok bana.', 'Herkesin bir hesabı var, benimki de bu.']);
  }
  if (sir && t >= 20) anlati += ` ${ipucuSoz(y, kisi, sir, s)}`;
  return [anlati, soz];
}

const anlatildi = (kisi, ...x) => { kisi.anlatti = [...new Set([...(kisi.anlatti ?? []), ...x])].slice(-12); };
export const biliniyor = (p, kisi, x) => !x || !!kisi.anlatti?.includes(x) || p.hakkinda.some((h) => h.startsWith(`${kisi.ad}: ${x}`.slice(0, 150)));
// İkna tuttu ama derdi zaten biliniyor: sır ipucu, bağ ya da duyduğu bir söz. {anlati, not, replik?} ya da null.
export function yeniBilgi(m, p, kisi, sir, s) {
  const y = m.yer(), ver = (x, sonuc) => { anlatildi(kisi, x); return { not: x, ...sonuc }; };
  if (sir?.ipucu && !biliniyor(p, kisi, sir.ipucu)) return ver(sir.ipucu, { anlati: ipucuSoz(y, kisi, sir, s) });
  for (const g of kisi.bag ?? []) {
    const q = halk(y).find((x) => x.id === g.kim); if (!q) continue;
    const x = `${BAG_SOZU[g.tur] ?? 'tanıdığı'} ${ilkAd(q)}`;
    if (!biliniyor(p, kisi, x) && !biliniyor(p, kisi, `bag:${q.id}`)) return ver(x, { anlati: `Laf arasında ${BAG_SOZU[g.tur] ?? 'tanıdığı'} ${ekle(ilkAd(q), 'i')} anıyor.` });
  }
  const duyum = (kisi.bilir ?? []).map((b) => b.anlatim).find((a) => a?.length > 40 && !adGeciyor(a, kisi) && !biliniyor(p, kisi, a));
  return duyum ? ver(duyum, { anlati: `Kulağına gelen bir şeyi aktarıyor.`, replik: duyum }) : null;
}

// Varışta: buraya dair söylentinin izi ve yokken olanlar. {anlati, replik?}
export function varisIzi(m, s) {
  const y = m.yer(), kisiler = y.kisiler, sonuc = { anlati: '' };
  const soylenti = buraya(m, y).at(-1);
  if (soylenti) {
    const q = kisiler.find((x) => soylenti.kim?.includes(x.id)) ?? kisiler.find((x) => x.bilir?.some((b) => b.soylenti === soylenti.id));
    sonuc.anlati = q ? s('iz-kisi', [`${q.ad} sizi görünce lafını yarıda kesiyor; duyduğunuz iş burada herkesin dilinde.`, `${q.ad} telaşla bir şeyi arkasına saklıyor, duyduklarınız boş değilmiş.`, `${q.ad} yanındakine fısıldayıp uzaklaşıyor. Duyduğunuz işin izi burada.`, `${q.ad} gözünü kaçırıyor; buraya neden geldiğinizi sezmiş gibi.`])
      : s('iz-bos', ['Duyduğunuz söz boş değilmiş, etrafta taze bir iz var.', 'Burada bir şeyin yerinden oynatıldığı belli.', 'Toprakta yeni ayak izleri, anlatılanı doğruluyor.', 'Bir şey yanmış, külü daha soğumamış.']);
  }
  const olan = (y.olanlar ?? []).at(-1), q = olan && (kisiler.findLast((x) => !adGeciyor(olan.metin, x)) ?? kisiler.at(-1));
  if (olan && q && adGeciyor(olan.metin, q)) sonuc.anlati = `${sonuc.anlati} ${olan.metin}`.trim();
  else if (olan && q) sonuc.replik = { kim: q.ad, soz: s('yokken-soz', [`Siz yokken neler oldu: ${olan.metin}`, `Gittiniz, arkanızdan şu oldu: ${olan.metin}`, `Duymadınız tabii. ${olan.metin}`, `Laf aramızda, ${olan.metin}`]) };
  return sonuc;
}
