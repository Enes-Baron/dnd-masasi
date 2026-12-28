import test from 'node:test';
import assert from 'node:assert/strict';
import { isBelirle } from '../oyun/tur.mjs';
import { Masa } from '../oyun/masa.mjs';

const SANS = null;
// [cümle, beklenen nitelik (SANS: şans zarı), zorluk]
const TABLO = [
  ["Rüstem'e borcunu sor", SANS], ["Kâmer'den hesabı görmek", SANS], ["Rüstem'i bulup konuş", SANS], ['Yakındaki bir yere yönel', SANS],
  ['Hancıyla konuş', SANS], ['Etrafa bak', SANS], ['Tabelayı oku', SANS], ['Su iste', SANS], ["Cavit'e haritayı göster", SANS], ['Yükü bırak', SANS],
  ['Kapıyı dinle', SANS], ['Ekmeği al', SANS], ['Parayı ver', SANS], ["Rüstem'e seslen", SANS], ['Olanları anlat', SANS], ['Burada bekle', SANS],
  ['Masaya otur', SANS], ["Kâmer'in yanına git", SANS], ['Hana dönüyorum', SANS], ['Kuyuya doğru yürümek', SANS], ['Kâmer ile konuşmak istiyorum', SANS],
  ['Rüstem’den borcunu soruyorum', SANS], ['Gidip bakayım', SANS],
  ['Kapıyı kır', 'guc', 13], ['Kayayı kaldır', 'guc', 13], ['Kapıyı kırmak istiyorum', 'guc', 13], ['Halatı çek', 'guc', 13],
  ['Duvara tırman', 'cev', 12], ['Hendeğin üstünden atla', 'cev', 12], ['Nehri yüz', 'cev', 12],
  ['Odayı ara', 'bil', 11], ['Sandığı incele', 'bil', 11], ['Cesedin üstünü yokla', 'bil', 11], ["Rüstem'in odasını aramak", 'bil', 11],
  ["Rüstem'in cebinden çal", 'cev', 14], ['Kapının ardını gizlice dinle', 'cev', 13],
  ["Muhafızdan izin iste", 'kar', 12], ['Hancıdan indirim iste', 'kar', 12], ["Kâmer'den yardım istiyorum", 'kar', 12], ["Rüstem'i ikna et", 'kar', 12],
  ['Amuda kalk da perende çevir', 'bil', 11], ['Ateşin üstünde hokkabazlık yap', 'bil', 11], ['Kilimi dokumak', 'bil', 11],
  ['rüstem nerede', SANS], ['kimsin sen', SANS], ['adın ne', SANS], ['burada ne oluyor', SANS], ['nerelisin', SANS], ['bu kimin evi', SANS], ['burada mısın', SANS], ['kaç para', SANS],
  ['kâmere borcumu soracam', SANS], ['gidecem', SANS], ['bakcam', SANS], ['konuşucam', SANS], ['diyom', SANS], ['gidiyom', SANS], ['soruyom', SANS], ['hancıya soracaz', SANS], ['bakıcam', SANS], ['gelcem', SANS], ['söylicem', SANS],
  ['domuzlardan uzaklaş', SANS], ['teşekkür et', SANS], ['devam et', SANS], ['kabul et', SANS], ['veda et', SANS], ['özür dile', SANS], ['ekmeği al', SANS], ['hesabı al', SANS], ['kesemi al', SANS], ['parayı al', SANS],
  ['sandığı zorla aç', 'guc', 13], ['kapıyı tekmele', 'guc', 13], ['kapıyı omuzla', 'guc', 13], ['kapıyı zorla it', 'guc', 13], ['rüstemi döv', 'guc', 13], ['adamı dövücem', 'guc', 13], ['sandığı kircam', 'guc', 13],
  ['ağaca çık', 'cev', 12], ['çatıya çık', 'cev', 12], ['duvara çıkalım', 'cev', 12], ['domuza taş at', 'cev', 12], ['kurda ok at', 'cev', 12], ['domuzlardan kaç', 'cev', 12], ['buradan kaçalım', 'cev', 12], ['domuz avla', 'cev', 12], ['domuzları kovala', 'cev', 12], ['kurt avlayalım', 'cev', 12],
  ['rüstemin kesesini al', 'cev', 14], ['cebinden parayı al', 'cev', 14], ['muhafızın anahtarını al', 'cev', 14], ['tüccarın cüzdanını al', 'cev', 14],
  ['Atlıların kim olduğunu sor.', SANS], ['uyanır', SANS], ['kamp hazırlığına başlar', SANS], ['kamp kurar', SANS], ['gideceği yöne yönelir bir kaç adım atar', SANS], ['bir adım daha atar', SANS], ['selamın aleyküm ağalar', SANS], ['yürümeye başlar', SANS],
  ['çevrede iz aramaya başlar', 'bil', 11], ['Duman kokusunun kaynağını aramaya başlar', 'bil', 11], ['duvara tırmanmaya başlar', 'cev', 12], ['kapıyı kırmaya başlar', 'guc', 13],
  ['hesabı kontrol et', 'bil', 11], ['yükü kontrol edelim', 'bil', 11],
];

test('zar seçimi (düz ve kıvrık kesme)', () => {
  assert.ok(TABLO.length >= 40);
  for (const [cumle, beceri, zorluk] of TABLO) for (const eylem of [cumle, cumle.replaceAll("'", '’'), cumle.replaceAll('’', "'")]) {
    const i = isBelirle({ eylem }, true);
    if (beceri === SANS) assert.equal(i.yuz, 10, `${eylem}: ${i.beceri} ${i.zorluk}`);
    else assert.deepEqual([i.yuz, i.beceri, i.zorluk], [20, beceri, zorluk], eylem);
  }
});

test('zar seçimi kayıt sürümüne bakmaz: eski masa da her işe Çeviklik istemez', () => {
  for (const surum of [1, 2, 3]) {
    const m = new Masa({ ...Masa.yeni({ tohum: 'zar' }), surum }, { hiz: 0 });
    assert.equal(m.isNe({ eylem: 'Atlıların kim olduğunu sor.' }, true).yuz, 10, `sürüm ${surum}`);
    assert.equal(m.isNe({ eylem: 'uyanır' }, true).yuz, 10, `sürüm ${surum}`);
    assert.equal(m.isNe({ eylem: 'Kapıyı kır' }, true).beceri, 'guc', `sürüm ${surum}`);
    assert.equal(m.isNe({ eylem: 'çevrede iz aramaya başlar' }, true).beceri, 'bil', `sürüm ${surum}`);
    assert.equal(m.isNe({ eylem: 'Duvara tırman' }, true).beceri, 'cev', `sürüm ${surum}`);
  }
});
