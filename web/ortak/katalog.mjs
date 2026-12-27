// Oyunun tek listesi: usta yalnız buradaki kimlikleri sahneye koyabilir, istemci bunları modele çevirir.

// id | ad | gövde planı | boy | renkler | can | zırh | isabet | hasar | tehdit | biyomlar | ek
const Y = (id, ad, govde, boy, renk, can, zirh, isabet, hasar, tehdit, biyom, ek = {}) =>
  ({ id, ad, govde, boy, renk, can, zirh, isabet, hasar, tehdit, biyom: biyom.split(' '), ek });

export const YARATIKLAR = [
  // Dört ayaklılar
  Y('kurt', 'Kurt', 'dort', .95, ['#7d8290', '#c9ccd2', '#e8b84a'], 11, 12, 3, '1d6+1', 1, 'orman ova kar', { kulak: 1, kuyruk: 'pof', dis: 1 }),
  Y('kulkurdu', 'Kül Kurdu', 'dort', 1.1, ['#3b3a40', '#6a6266', '#ff7a2c'], 18, 13, 4, '1d8+2', 2, 'kul lav', { kulak: 1, kuyruk: 'pof', dis: 1, isik: 1, yele: 1 }),
  Y('ayi', 'Boz Ayı', 'dort', 1.45, ['#7a4e30', '#a97a50', '#2a1c14'], 30, 12, 5, '1d12+3', 3, 'orman dag', { kalin: 1.4, kulak: .6 }),
  Y('buzayisi', 'Buz Ayısı', 'dort', 1.6, ['#dfe8ee', '#b8ccd8', '#4aa3c8'], 38, 13, 6, '1d12+4', 4, 'kar', { kalin: 1.45, kulak: .6, diken: 1 }),
  Y('domuz', 'Yaban Domuzu', 'dort', .85, ['#5d4639', '#8a6a54', '#efe6cf'], 13, 12, 3, '1d8+1', 1, 'orman ova bataklik', { kalin: 1.3, fildis: 1, yele: 1 }),
  Y('sican', 'Dev Sıçan', 'dort', .6, ['#6d5f5c', '#d09a95', '#1b1414'], 6, 11, 2, '1d6', 1, 'magara bataklik harabe', { kulak: 1.3, kuyruk: 'ince', bacak: .6 }),
  Y('aslan', 'Bozkır Aslanı', 'dort', 1.25, ['#d39a49', '#7d4524', '#ffe08a'], 26, 13, 5, '1d8+4', 3, 'ova col', { yele: 2, kuyruk: 'pus', dis: 1 }),
  Y('panter', 'Gölge Panteri', 'dort', 1.1, ['#24212e', '#3c3650', '#a7ff6b'], 24, 15, 5, '1d8+3', 3, 'orman bataklik', { kulak: .8, kuyruk: 'ince', isik: 1 }),
  Y('geyik', 'Taç Geyiği', 'dort', 1.3, ['#a06a3f', '#e2c79a', '#f0e3c2'], 20, 12, 4, '1d8+2', 2, 'orman kar ova', { boynuz: 'geyik', bacak: 1.4, kuyruk: 'kisa' }),
  Y('keci', 'Uçurum Keçisi', 'dort', .85, ['#cfc4b4', '#8c8175', '#514739'], 10, 12, 3, '1d6+1', 1, 'dag kar', { boynuz: 'koc', kuyruk: 'kisa', bacak: 1.1 }),
  Y('gergedan', 'Taşburun', 'dort', 1.7, ['#7f8388', '#a5a9ad', '#e8e0c8'], 48, 15, 6, '1d12+5', 5, 'ova col', { kalin: 1.6, boynuz: 'burun' }),
  Y('kertenkele', 'Kaya Kertenkelesi', 'dort', 1, ['#7d8d4c', '#c7b765', '#e25d2f'], 19, 14, 4, '1d8+2', 2, 'col dag lav', { bacak: .55, kuyruk: 'uzun', diken: 1 }),
  Y('timsah', 'Çamur Timsahı', 'dort', 1.25, ['#55663a', '#a3a56a', '#e9c43b'], 28, 14, 5, '1d12+2', 3, 'bataklik kiyi', { bacak: .45, kuyruk: 'uzun', diken: 1, burun: 1.8, dis: 1 }),
  Y('cehennemtazi', 'Kor Tazısı', 'dort', 1.05, ['#4a1c18', '#a5301c', '#ffb02e'], 27, 14, 5, '1d8+4', 4, 'lav kul', { kulak: 1.2, kuyruk: 'ince', isik: 1, dis: 1, diken: 1, oz: 'yanik' }),
  Y('ikibasli', 'İki Başlı Köpek', 'dort', 1.35, ['#4c4038', '#8d6d52', '#f05030'], 36, 13, 6, '1d10+4', 4, 'harabe magara', { bas: 2, kulak: 1, kuyruk: 'ince', dis: 1 }),
  // İki ayaklılar
  Y('goblin', 'Goblin', 'iki', .72, ['#7fa04a', '#6b4a2c', '#f2d64b'], 7, 13, 3, '1d6+1', 1, 'orman magara dag', { kulak: 2, kiyafet: 'pacavra', silah: 'bicak', kafa: 1.35 }),
  Y('goblinokcu', 'Goblin Okçusu', 'iki', .72, ['#8aa552', '#34506b', '#f2d64b'], 7, 13, 4, '1d6+2', 1, 'orman magara dag', { kulak: 2, kiyafet: 'pacavra', silah: 'yay', kafa: 1.35 }),
  Y('goblinsaman', 'Goblin Şamanı', 'iki', .75, ['#6d9a63', '#6d3a78', '#8df0d0'], 14, 12, 4, '1d8+2', 2, 'orman magara bataklik', { kulak: 2, kiyafet: 'cubbe', silah: 'asa', kafa: 1.35, tuy: 1 }),
  Y('ork', 'Ork Akıncı', 'iki', 1.12, ['#5f7f4a', '#4b3a35', '#efe6cf'], 19, 13, 5, '1d12+3', 2, 'ova dag col', { fildis: 1, kas: 1.3, kiyafet: 'zirh', silah: 'balta' }),
  Y('orkreis', 'Ork Reisi', 'iki', 1.3, ['#4e7040', '#7d2a24', '#f0c040'], 42, 15, 6, '1d12+5', 5, 'ova dag col', { fildis: 1, kas: 1.5, kiyafet: 'zirh', silah: 'cekic', omuz: 1, tuy: 1 }),
  Y('dev', 'Tepe Devi', 'iki', 2.05, ['#c59a78', '#6a5340', '#4a3325'], 62, 12, 7, '2d8+5', 6, 'dag ova', { kas: 1.35, kiyafet: 'pacavra', silah: 'tomruk', kafa: .75, gobek: 1 }),
  Y('buzdev', 'Buz Devi', 'iki', 2.15, ['#8fb9d4', '#e6eef4', '#cbeeff'], 74, 14, 8, '2d8+6', 7, 'kar', { kas: 1.4, kiyafet: 'kurk', silah: 'balta', kafa: .75, sakal: 1 }),
  Y('trol', 'Bataklık Trolü', 'iki', 1.65, ['#5f7768', '#8da08a', '#e8d44d'], 50, 13, 6, '1d12+5', 5, 'bataklik orman', { kas: 1.2, kambur: 1, kol: 1.45, burun: 1, kiyafet: 'pacavra', oz: 'iyiles' }),
  Y('iskelet', 'İskelet', 'iki', 1, ['#e9e2cc', '#5b4a3a', '#6cf0ff'], 12, 13, 4, '1d6+2', 1, 'harabe magara kemik', { kemik: 1, silah: 'kilic', kalkan: 1 }),
  Y('iskeletsov', 'İskelet Şövalye', 'iki', 1.2, ['#ded5bb', '#3c4252', '#ff5a5a'], 34, 16, 6, '1d10+4', 4, 'harabe kemik', { kemik: 1, silah: 'kilic', kalkan: 1, omuz: 1, migfer: 1 }),
  Y('zombi', 'Yürüyen Ölü', 'iki', 1, ['#8d9c74', '#5b5560', '#c8d67a'], 20, 9, 3, '1d6+2', 1, 'harabe bataklik kemik', { kiyafet: 'pacavra', kambur: .6, uzat: 1 }),
  Y('minotor', 'Boğa Başlı', 'iki', 1.6, ['#7d4a30', '#3e2a22', '#f1e3c2'], 54, 14, 7, '1d12+6', 6, 'magara harabe', { boynuz: 'boga', kas: 1.6, silah: 'balta', kiyafet: 'pacavra', kafa: 1.1, burun: 1.4 }),
  Y('kurtadam', 'Kurt Adam', 'iki', 1.35, ['#5a5058', '#8d8088', '#ffcf3a'], 40, 14, 6, '1d10+5', 5, 'orman kar', { kurt: 1, kas: 1.35, kambur: .7, kol: 1.2, isik: 1 }),
  Y('kertenadam', 'Pullu Mızrakçı', 'iki', 1.1, ['#4d8a72', '#c9a24a', '#f36c3d'], 22, 15, 4, '1d8+2', 2, 'bataklik kiyi col', { burun: 1.8, kuyruk: 1, silah: 'mizrak', kalkan: 1, kiyafet: 'pacavra' }),
  Y('kargaadam', 'Karga Adam', 'iki', .95, ['#2c2d3b', '#5a3a62', '#f0b03a'], 14, 13, 4, '1d6+3', 2, 'orman harabe dag', { gaga: 1, tuy: 1, kiyafet: 'cubbe', silah: 'bicak' }),
  Y('kozyiyen', 'Köz Yiyen', 'iki', 1.25, ['#2b2529', '#57302a', '#ff6a1f'], 32, 13, 6, '1d10+3', 4, 'kul lav', { kol: 1.35, kambur: .5, isik: 1, cene: 1, oz: 'yanik' }),
  Y('haydut', 'Haydut', 'iki', 1, ['#d1a27c', '#4b5540', '#b83a2e'], 12, 12, 3, '1d6+2', 1, 'ova orman dag col kiyi kul', { kiyafet: 'yelek', silah: 'kilic', maske: 1 }),
  Y('haydutbasi', 'Haydut Başı', 'iki', 1.12, ['#b98560', '#7a2430', '#e8c14a'], 34, 15, 5, '1d8+4', 3, 'ova orman dag col kiyi', { kiyafet: 'zirh', silah: 'kilic', maske: 1, omuz: 1, tuy: 1 }),
  Y('tarikatci', 'Tarikatçı', 'iki', 1, ['#c9a58c', '#54243f', '#ff4a68'], 13, 12, 4, '1d8+1', 2, 'harabe magara kul kemik', { kiyafet: 'cubbe', kapuson: 1, silah: 'bicak' }),
  Y('korkuluk', 'Yürüyen Korkuluk', 'iki', 1.15, ['#d1a94e', '#6f5234', '#ff8a1c'], 21, 11, 4, '1d8+2', 2, 'ova', { balkabagi: 1, kiyafet: 'pacavra', silah: 'tirpan', isik: 1, uzat: 1 }),
  // Böcekler
  Y('orumcek', 'Dev Örümcek', 'bocek', 1, ['#4a3b46', '#8c5a5a', '#f04848'], 18, 14, 4, '1d8+1', 2, 'orman magara', { bacak: 8, karin: 1.3, oz: 'zehir' }),
  Y('buzorumcek', 'Buz Örümceği', 'bocek', 1.2, ['#9cc4d8', '#e4f2f7', '#3cd0ff'], 27, 14, 5, '1d8+3', 3, 'kar', { bacak: 8, karin: 1.4, diken: 1, oz: 'zehir' }),
  Y('akrep', 'Kum Akrebi', 'bocek', 1.25, ['#c08a3e', '#e3b765', '#3c2415'], 32, 15, 5, '1d10+3', 4, 'col', { bacak: 8, kiskac: 1, igne: 1, oz: 'zehir' }),
  Y('korakrep', 'Kor Akrebi', 'bocek', 1.35, ['#33262a', '#7a2c1c', '#ff7d22'], 42, 16, 6, '1d10+5', 5, 'lav kul', { bacak: 8, kiskac: 1, igne: 1, isik: 1, oz: 'yanik' }),
  Y('karinca', 'Asker Karınca', 'bocek', .85, ['#7a2f22', '#a94a30', '#1b0f0c'], 14, 14, 3, '1d6+2', 1, 'col ova magara', { bacak: 6, kiskac: .6, karin: 1.1 }),
  Y('gergedanbocek', 'Boynuzlu Kınkanat', 'bocek', 1.4, ['#2f4e63', '#4c86a0', '#d8b04a'], 40, 17, 5, '1d10+3', 4, 'orman bataklik', { bacak: 6, kabuk: 1, boynuz: 1 }),
  Y('yengec', 'Kaya Yengeci', 'bocek', 1.3, ['#c4552f', '#e8a06a', '#23262e'], 36, 17, 5, '1d10+2', 4, 'kiyi', { bacak: 8, kiskac: 1.4, kabuk: 1 }),
  // Yılanlar ve solucanlar
  Y('engerek', 'Dev Engerek', 'yilan', .95, ['#6f8f3a', '#d9c25a', '#e13f3f'], 17, 13, 4, '1d6+3', 2, 'orman bataklik col', { oz: 'zehir' }),
  Y('kobra', 'Tapınak Kobrası', 'yilan', 1.15, ['#c79a3a', '#3e5a7a', '#42e0c0'], 26, 14, 5, '1d8+4', 3, 'col harabe', { baslik: 1, oz: 'zehir' }),
  Y('solucan', 'Kum Solucanı', 'yilan', 1.9, ['#b98a68', '#8d5d48', '#f3e6cf'], 66, 14, 7, '2d8+4', 6, 'col', { agiz: 1, kalin: 1.6 }),
  Y('kemiksolucan', 'Kemik Solucan', 'yilan', 1.6, ['#ddd3b8', '#8a7d68', '#9d5cff'], 52, 15, 6, '1d12+5', 5, 'kemik magara', { agiz: 1, kalin: 1.4, diken: 1 }),
  Y('denizejder', 'Kıyı Yılanı', 'yilan', 1.7, ['#2b7a86', '#7fd0c0', '#f6d25a'], 58, 15, 7, '2d6+5', 6, 'kiyi', { yuzgec: 1, kalin: 1.3 }),
  // Uçanlar
  Y('karga', 'Leş Kargası', 'kus', .7, ['#25262f', '#42424f', '#c9a23a'], 7, 13, 3, '1d6', 1, 'kemik harabe ova kul', {}),
  Y('akbaba', 'Dev Akbaba', 'kus', 1.15, ['#4e3e36', '#d9c4a8', '#d06a5a'], 18, 12, 4, '1d8+2', 2, 'col dag kemik', { boyun: 1 }),
  Y('kartal', 'Fırtına Kartalı', 'kus', 1.4, ['#6b4a2e', '#f0e8d8', '#6bc8ff'], 32, 14, 6, '1d10+4', 4, 'dag kar', { isik: 1 }),
  Y('baykusayi', 'Baykuş Ayı', 'dort', 1.5, ['#7a6248', '#c9b088', '#ffb52e'], 46, 13, 6, '1d12+4', 5, 'orman', { kalin: 1.45, gaga: 1, kulak: 1.2, yele: 1 }),
  Y('grifon', 'Grifon', 'dort', 1.5, ['#c08d4c', '#f1e6cf', '#e8a02a'], 50, 14, 7, '1d12+5', 6, 'dag', { gaga: 1, kanat: 1, kuyruk: 'pus' }),
  Y('yarasa', 'Mağara Yarasası', 'kus', .8, ['#4b3340', '#8a4f5c', '#ffd23a'], 9, 14, 3, '1d6+1', 1, 'magara harabe', { zar: 1, kulak: 1 }),
  Y('ejderyavru', 'Genç Ejder', 'ejder', 1.35, ['#a83226', '#e8b25a', '#ff9a2c'], 58, 16, 7, '2d6+5', 6, 'dag lav', { oz: 'yanik' }),
  Y('buzejder', 'Ayaz Ejderi', 'ejder', 1.7, ['#5d94b8', '#e2f1f6', '#8fe8ff'], 86, 17, 8, '2d8+6', 8, 'kar', {}),
  Y('kulejder', 'Kül Ejderi', 'ejder', 1.95, ['#35323b', '#8b4b34', '#ff5a1c'], 110, 18, 9, '2d10+7', 9, 'kul lav', { oz: 'yanik' }),
  Y('kemikejder', 'Kemik Ejder', 'ejder', 1.85, ['#dcd3bb', '#6e6456', '#a45cff'], 98, 17, 9, '2d10+5', 9, 'kemik', {}),
  // Balçık, göz, mantar, bitki
  Y('balcik', 'Yeşil Balçık', 'balcik', .9, ['#6fc24a', '#a8ea6a', '#24501c'], 22, 8, 3, '1d6+2', 1, 'magara bataklik', {}),
  Y('lavbalcik', 'Lav Balçığı', 'balcik', 1.05, ['#d6421c', '#ffb03a', '#3a120c'], 34, 9, 5, '1d10+2', 3, 'lav', { isik: 1, oz: 'yanik' }),
  Y('kup', 'Jöle Küp', 'balcik', 1.5, ['#7ad0c4', '#c8f5ea', '#efe6cf'], 60, 7, 5, '2d6+3', 5, 'magara harabe', { kup: 1 }),
  Y('goz', 'Gezgin Göz', 'goz', 1.15, ['#8a4f86', '#f0e6e0', '#58e0c0'], 40, 15, 6, '1d10+4', 5, 'magara harabe', { dokunac: 1 }),
  Y('kivilcim', 'Kıvılcım Ruhu', 'goz', .7, ['#ff8a2a', '#ffe08a', '#fff3c0'], 10, 15, 4, '1d6+3', 2, 'lav kul', { alev: 1, isik: 1, oz: 'yanik' }),
  Y('buzruhu', 'Ayaz Ruhu', 'goz', .75, ['#7fd8ff', '#e8fbff', '#2a6aa0'], 12, 15, 4, '1d6+3', 2, 'kar', { alev: 1, isik: 1 }),
  Y('hayalet', 'Hayalet', 'hayalet', 1.05, ['#a8c4d0', '#dff2f5', '#4af0ff'], 22, 13, 4, '1d8+2', 3, 'harabe kemik bataklik', {}),
  Y('olumgolge', 'Gölge Efendisi', 'hayalet', 1.55, ['#2b2438', '#5a3f78', '#d05cff'], 70, 16, 8, '2d8+4', 7, 'harabe kemik', { tac: 1, silah: 'tirpan' }),
  Y('mantaradam', 'Mantar Kişi', 'mantar', .85, ['#d8c8a8', '#b8402f', '#fff0d8'], 14, 11, 3, '1d6+2', 1, 'magara bataklik orman', { oz: 'zehir' }),
  Y('mantardev', 'Koca Mantar', 'mantar', 1.6, ['#c9b9a0', '#5e4a9a', '#9af0e0'], 48, 13, 6, '1d12+3', 5, 'magara bataklik', { isik: 1, oz: 'zehir' }),
  Y('agacadam', 'Ağaç Muhafız', 'agac', 1.8, ['#6a4a30', '#5f8a3a', '#ffd84a'], 68, 15, 7, '2d6+5', 6, 'orman', {}),
  Y('kuruagac', 'Kuru Muhafız', 'agac', 1.7, ['#4a4046', '#7a3a2a', '#ff6a2c'], 60, 15, 7, '2d6+4', 6, 'kul bataklik', { kuru: 1 }),
  Y('etcil', 'Et Yiyen Çiçek', 'cicek', 1.2, ['#4f8a3c', '#c23a6a', '#ffe48a'], 28, 12, 5, '1d10+2', 3, 'bataklik orman', { oz: 'zehir' }),
  Y('ahtapot', 'Kıyı Ahtapotu', 'ahtapot', 1.5, ['#a04a62', '#e8a0a8', '#ffd84a'], 52, 13, 6, '2d6+3', 5, 'kiyi', {}),
  // Golemler
  Y('tasgolem', 'Taş Golem', 'golem', 1.6, ['#8a8a86', '#6b7560', '#5ce0ff'], 64, 16, 7, '2d6+5', 6, 'dag harabe', {}),
  Y('buzgolem', 'Buz Golem', 'golem', 1.6, ['#a9d3e6', '#e6f6fb', '#3a90ff'], 60, 15, 7, '2d6+5', 6, 'kar', {}),
  Y('lavgolem', 'Lav Golem', 'golem', 1.7, ['#3b3033', '#5e3a30', '#ff7a1c'], 76, 16, 8, '2d8+5', 7, 'lav kul', { oz: 'yanik' }),
  Y('demirgolem', 'Demir Muhafız', 'golem', 1.75, ['#5b6470', '#a87a3a', '#ffcf4a'], 88, 18, 8, '2d8+6', 8, 'harabe', { zirhli: 1 }),
  Y('mimik', 'Mimik Sandık', 'mimik', .95, ['#8a5a30', '#c9a24a', '#d8425a'], 30, 13, 5, '1d10+3', 3, 'harabe magara', {}),
];

// id | ad | kıyafet | başlık | el | baskın renk | ek
const R = (id, ad, kiyafet, bas, el, renk, ek = {}) => ({ id, ad, kiyafet, bas, el, renk, ek });
export const ROLLER = [
  R('hanci', 'Hancı', 'onluk', '', 'kupa', '#8a4a32', { gobek: 1 }), R('koylu', 'Köylü', 'yelek', 'hasir', 'tirmik', '#7d7a48'),
  R('ciftci', 'Çiftçi', 'yelek', 'hasir', 'cuval', '#9a7a42'), R('muhafiz', 'Muhafız', 'zirh', 'migfer', 'mizrak', '#5a6a80', { kalkan: 1 }),
  R('sovalye', 'Şövalye', 'zirh', 'migfer', 'kilic', '#a8b0b8', { kalkan: 1, pelerin: 1, omuz: 1 }), R('komutan', 'Komutan', 'zirh', '', 'kilic', '#8a2f34', { pelerin: 1, omuz: 1, tuy: 1 }),
  R('demirci', 'Demirci', 'onluk', '', 'cekic', '#5b4a40', { kas: 1 }), R('tuccar', 'Tüccar', 'kaftan', 'sarik', 'kese', '#7a3a78', { gobek: 1 }),
  R('seyyar', 'Seyyar Satıcı', 'yelek', 'sapka', 'sirtcanta', '#4a7a70'), R('sifaci', 'Şifacı', 'cubbe', '', 'sise', '#d8d2c0'),
  R('rahip', 'Rahip', 'cubbe', 'baslik', 'kitap', '#e0d6b8', { kolye: 1 }), R('kesis', 'Keşiş', 'cubbe', '', 'asa', '#a8642e'),
  R('buyucu', 'Büyücü', 'cubbe', 'sivri', 'asa', '#3f4f94', { isik: '#7fd0ff' }), R('cadi', 'Cadı', 'cubbe', 'sivri', 'sise', '#4a3358', { isik: '#9cf07a' }),
  R('kahin', 'Kâhin', 'cubbe', 'kapuson', 'kure', '#5a3a70', { isik: '#d08cff' }), R('avci', 'Avcı', 'yelek', 'kapuson', 'yay', '#4f6b3a', { pelerin: 1 }),
  R('iz', 'İz Sürücü', 'yelek', 'kapuson', 'mizrak', '#6a5a3c', { pelerin: 1 }), R('hirsiz', 'Hırsız', 'yelek', 'kapuson', 'bicak', '#33363f', { pelerin: 1 }),
  R('dilenci', 'Dilenci', 'pacavra', '', 'kase', '#6f665a', { kambur: 1 }), R('soylu', 'Soylu', 'kaftan', 'sapka', '', '#6a2440', { kolye: 1, pelerin: 1 }),
  R('kral', 'Hükümdar', 'kaftan', 'tac', 'asa', '#8a1f2c', { pelerin: 1, kolye: 1 }), R('kadi', 'Kadı', 'kaftan', 'sarik', 'kitap', '#2f4a3e'),
  R('katip', 'Kâtip', 'kaftan', '', 'kitap', '#4a5a78'), R('tahsildar', 'Tahsildar', 'kaftan', 'sapka', 'kese', '#30333a', { kolye: 1 }),
  R('ozan', 'Ozan', 'yelek', 'sapka', 'lavta', '#b0502e', { pelerin: 1 }), R('dansci', 'Dansçı', 'elbise', '', '', '#c84a6a', { kolye: 1 }),
  R('denizci', 'Denizci', 'yelek', 'bandana', 'kanca', '#3a6a88'), R('kaptan', 'Kaptan', 'kaftan', 'sapka', 'kilic', '#22405e', { pelerin: 1 }),
  R('balikci', 'Balıkçı', 'yelek', 'hasir', 'olta', '#5a8a8a'), R('madenci', 'Madenci', 'yelek', 'migfer', 'kazma', '#6a6258', { kas: 1 }),
  R('oduncu', 'Oduncu', 'yelek', 'bandana', 'balta', '#8a3a2c', { kas: 1 }), R('coban', 'Çoban', 'kepenek', 'hasir', 'asa', '#cfc3a4'),
  R('asci', 'Aşçı', 'onluk', 'asci', 'kepce', '#e6e0d2', { gobek: 1 }), R('cocuk', 'Çocuk', 'yelek', '', '', '#c08a3a', { boy: .62 }),
  R('nine', 'Yaşlı Kadın', 'elbise', 'esarp', 'asa', '#6a4a5a', { kambur: 1, yasli: 1 }), R('dede', 'Yaşlı Adam', 'cubbe', '', 'asa', '#6a705a', { kambur: 1, yasli: 1 }),
  R('parali', 'Paralı Asker', 'zirh', 'bandana', 'balta', '#5c4a3a', { omuz: 1 }), R('sakaci', 'Soytarı', 'yelek', 'soytari', 'top', '#c83a4a'),
  R('mezarci', 'Mezarcı', 'pacavra', 'sapka', 'kurek', '#3f3f45', { kambur: 1 }), R('simyaci', 'Simyacı', 'onluk', 'gozluk', 'sise', '#7a6a3a', { isik: '#ffb04a' }),
  R('haritaci', 'Haritacı', 'yelek', 'gozluk', 'kagit', '#7a5c3a'), R('gocebe', 'Göçebe', 'kepenek', 'sarik', 'mizrak', '#b87a42'),
  R('kole', 'Zincirli', 'pacavra', '', '', '#77705f', { zincir: 1 }), R('casus', 'Yabancı', 'kepenek', 'kapuson', '', '#2c3338'),
  R('elci', 'Elçi', 'kaftan', 'sapka', 'kagit', '#2f6a6a', { pelerin: 1 }), R('tarikat', 'Tarikat Üyesi', 'cubbe', 'kapuson', 'bicak', '#5a2030'),
];

export const IRKLAR = [
  { id: 'insan', ad: 'İnsan', bonus: { kar: 1, day: 1 }, soz: 'Her yerde yaşar, her şeye alışır.' },
  { id: 'elf', ad: 'Elf', bonus: { cev: 2 }, soz: 'Uzun ömürlü, keskin gözlü.' },
  { id: 'cuce', ad: 'Cüce', bonus: { day: 2 }, soz: 'Kısa, inatçı, yıkılmaz.' },
  { id: 'yariork', ad: 'Yarı Ork', bonus: { guc: 2 }, soz: 'Güçlü, girdiği odada sesler kesilir.' },
  { id: 'bucukluk', ad: 'Buçukluk', bonus: { cev: 1, kar: 1 }, soz: 'Ufak tefek, eli çabuk.' },
  { id: 'kozlu', ad: 'Közlü', bonus: { zek: 1, day: 1 }, soz: 'Kül tenli, damarında kor gezer.' },
  { id: 'boynuzlu', ad: 'Boynuzlu', bonus: { kar: 2 }, soz: 'Adı kötüye çıkmış eski bir soy.' },
  { id: 'tastenli', ad: 'Taş Tenli', bonus: { guc: 1, day: 1 }, soz: 'Derisi kaya, sözü az.' },
];
export const NITELIKLER = [['guc', 'Güç'], ['cev', 'Çeviklik'], ['day', 'Dayanıklılık'], ['zek', 'Zekâ'], ['bil', 'Bilgelik'], ['kar', 'Karizma']];

export const BUYULER = {
  alevoku: { ad: 'Alev Oku', tur: 'hasar', zar: '1d10', bedel: 0, renk: '#ff8a2c', soz: 'Bedelsiz' },
  yildirim: { ad: 'Yıldırım', tur: 'hasar', zar: '3d8', bedel: 1, renk: '#8fd8ff', soz: 'Tek hedefe ağır hasar' },
  patlama: { ad: 'Kor Patlaması', tur: 'alan', zar: '2d6', bedel: 1, renk: '#ff6a1c', soz: 'Bütün düşmanlara' },
  kutsal: { ad: 'Kutsal Işık', tur: 'hasar', zar: '1d8', bedel: 0, renk: '#ffe9a0', soz: 'Bedelsiz' },
  sifa: { ad: 'Şifa', tur: 'sifa', zar: '2d8', bedel: 1, renk: '#8df0a0', soz: 'Bir yoldaşı iyileştirir, yerdekini kaldırır' },
  igneleyici: { ad: 'İğneleyici Söz', tur: 'hasar', zar: '1d6', bedel: 0, renk: '#e08cff', soz: 'Bedelsiz, laf sokarak' },
  sarki: { ad: 'Cesaret Şarkısı', tur: 'sifa', zar: '1d8', bedel: 1, renk: '#ffd06a', soz: 'Bir yoldaşa can' },
  avci: { ad: 'Avcı Nişanı', tur: 'hasar', zar: '2d8', bedel: 1, renk: '#a8e06a', soz: 'Şaşmaz atış' },
};
export const SINIFLAR = [
  { id: 'savasci', ad: 'Savaşçı', can: 12, zirh: 16, ana: 'guc', silah: ['Uzun kılıç', '1d8'], mana: 0, buyu: [], esya: ['Uzun kılıç', 'Kalkan', 'Şifa iksiri'], gorunus: { kiyafet: 'zirh', bas: 'migfer', el: 'kilic', renk: '#5f7690', ek: { kalkan: 1, omuz: 1, pelerin: 1 } }, soz: 'Önde durur, dayağı yer, daha fazlasını atar.' },
  { id: 'duzenbaz', ad: 'Düzenbaz', can: 9, zirh: 14, ana: 'cev', silah: ['Çifte hançer', '1d8'], mana: 0, buyu: [], esya: ['Çifte hançer', 'Maymuncuk takımı', 'Şifa iksiri'], gorunus: { kiyafet: 'yelek', bas: 'kapuson', el: 'cifte', renk: '#3d4a44', ek: { pelerin: 1 } }, soz: 'Kilitli kapı onun için öneridir.' },
  { id: 'buyucu', ad: 'Büyücü', can: 7, zirh: 12, ana: 'zek', silah: ['Asa', '1d6'], mana: 3, buyu: ['alevoku', 'yildirim', 'patlama'], esya: ['Asa', 'Büyü defteri', 'Şifa iksiri'], gorunus: { kiyafet: 'cubbe', bas: 'sivri', el: 'asa', renk: '#4657a8', ek: { isik: '#7fd0ff' } }, soz: 'Kırılgan ama odanın yarısını yakabilir.' },
  { id: 'sifaci', ad: 'Şifacı', can: 9, zirh: 15, ana: 'bil', silah: ['Topuz', '1d6'], mana: 3, buyu: ['kutsal', 'sifa'], esya: ['Topuz', 'Tılsım', 'Şifa iksiri', 'Şifa iksiri'], gorunus: { kiyafet: 'cubbe', bas: 'baslik', el: 'topuz', renk: '#e2d8bc', ek: { kalkan: 1, kolye: 1 } }, soz: 'Ekibi ayakta tutan kişi, nazını çekin.' },
  { id: 'korucu', ad: 'Korucu', can: 10, zirh: 14, ana: 'cev', silah: ['Uzun yay', '1d8'], mana: 2, buyu: ['avci'], esya: ['Uzun yay', 'İp', 'Şifa iksiri'], gorunus: { kiyafet: 'yelek', bas: 'kapuson', el: 'yay', renk: '#4f7a48', ek: { pelerin: 1 } }, soz: 'İz bulur, uzaktan vurur.' },
  { id: 'ozan', ad: 'Ozan', can: 9, zirh: 13, ana: 'kar', silah: ['İnce kılıç', '1d8'], mana: 3, buyu: ['igneleyici', 'sarki'], esya: ['İnce kılıç', 'Lavta', 'Şifa iksiri'], gorunus: { kiyafet: 'yelek', bas: 'sapka', el: 'lavta', renk: '#b0482e', ek: { pelerin: 1 } }, soz: 'Dövüşten konuşarak çıkar, konuşarak girer.' },
];

export const BIYOMLAR = {
  ova: { ad: 'Ova', agac: ['mese', 'cali', 'cicekli'], kaya: ['kaya'] }, orman: { ad: 'Orman', agac: ['mese', 'cam', 'hus', 'kutuk'], kaya: ['kaya', 'mantarlar'] },
  dag: { ad: 'Dağ', agac: ['cam'], kaya: ['kaya', 'kayalik', 'sivri'] }, kar: { ad: 'Kar', agac: ['karlicam'], kaya: ['buz', 'kaya'] },
  col: { ad: 'Çöl', agac: ['kaktus', 'palmiye'], kaya: ['kumtasi', 'kafatasi'] }, bataklik: { ad: 'Bataklık', agac: ['sogut', 'olu', 'kamis'], kaya: ['mantarlar', 'kaya'] },
  kul: { ad: 'Kül Diyarı', agac: ['olu', 'komuragac'], kaya: ['korkaya', 'kaya'] }, lav: { ad: 'Lav Tarlası', agac: ['komuragac'], kaya: ['korkaya', 'sivri'] },
  kiyi: { ad: 'Kıyı', agac: ['palmiye', 'kamis'], kaya: ['kaya', 'mercan'] }, kemik: { ad: 'Kemik Ovası', agac: ['olu'], kaya: ['kaburga', 'kafatasi'] },
  magara: { ad: 'Mağara', agac: ['devmantar'], kaya: ['kristal', 'sivri', 'mantarlar'] }, harabe: { ad: 'Harabe', agac: ['olu', 'cali'], kaya: ['sutun', 'kaya'] },
};
export const DOGA = ['mese', 'cam', 'hus', 'karlicam', 'olu', 'komuragac', 'palmiye', 'kaktus', 'sogut', 'cicekli', 'devmantar', 'cali', 'kamis', 'kutuk', 'kaya', 'kayalik', 'sivri', 'buz', 'kumtasi', 'korkaya', 'kristal', 'mantarlar', 'mercan', 'kaburga', 'kafatasi', 'sutun'];
export const YAPILAR = ['ev', 'buyukev', 'han', 'kule', 'kale', 'tapinak', 'kubbe', 'demirhane', 'tezgah', 'degirmen', 'kuyu', 'ahir', 'gozetleme', 'cadir', 'otag', 'iskele', 'madenagzi', 'magaraagzi', 'harabekemer', 'harabeduvar', 'dikilitas', 'heykel', 'sunak', 'mezar', 'turbe', 'araba', 'kopru', 'kayik', 'fener'];
export const PARCALAR = ['ates', 'sandik', 'fici', 'masa', 'cit', 'tabela', 'kazan', 'bayrak', 'cuvallar', 'direkfener', 'kafes', 'portal'];
export const NESNELER = [...DOGA, ...YAPILAR, ...PARCALAR];

export const YER_TURLERI = {
  koy: { ad: 'Köy', yapi: ['ev', 'ev', 'ahir', 'kuyu', 'degirmen'], rol: ['koylu', 'ciftci', 'nine', 'dede', 'cocuk', 'coban', 'demirci', 'sifaci'], n: [3, 5] },
  kasaba: { ad: 'Kasaba', yapi: ['buyukev', 'ev', 'han', 'tezgah', 'demirhane', 'tapinak'], rol: ['tuccar', 'muhafiz', 'demirci', 'hanci', 'ozan', 'katip', 'hirsiz', 'rahip', 'cocuk', 'simyaci'], n: [4, 6] },
  sehir: { ad: 'Şehir', yapi: ['kale', 'kubbe', 'buyukev', 'kule', 'tezgah', 'heykel'], rol: ['soylu', 'muhafiz', 'tuccar', 'kadi', 'tahsildar', 'elci', 'dansci', 'casus', 'komutan', 'dilenci', 'buyucu', 'sakaci'], n: [5, 6] },
  han: { ad: 'Han', yapi: ['han', 'ahir', 'araba'], rol: ['hanci', 'ozan', 'parali', 'seyyar', 'casus', 'asci', 'haritaci'], n: [3, 5] },
  kale: { ad: 'Kale', yapi: ['kale', 'kule', 'gozetleme'], rol: ['komutan', 'muhafiz', 'sovalye', 'demirci', 'kole'], n: [3, 5] },
  tapinak: { ad: 'Tapınak', yapi: ['tapinak', 'sunak', 'heykel'], rol: ['rahip', 'kesis', 'kahin', 'tarikat'], n: [2, 4] },
  kule: { ad: 'Kule', yapi: ['kule'], rol: ['buyucu', 'cadi', 'simyaci', 'kahin'], n: [1, 2] },
  kamp: { ad: 'Kamp', yapi: ['otag', 'cadir', 'cadir', 'araba'], rol: ['gocebe', 'avci', 'iz', 'seyyar', 'parali'], n: [2, 4] },
  liman: { ad: 'Liman', yapi: ['iskele', 'fener', 'kayik', 'buyukev'], rol: ['denizci', 'kaptan', 'balikci', 'tuccar', 'hirsiz'], n: [3, 5] },
  maden: { ad: 'Maden', yapi: ['madenagzi', 'gozetleme', 'araba'], rol: ['madenci', 'muhafiz', 'tahsildar', 'kole'], n: [2, 4] },
  mezarlik: { ad: 'Mezarlık', yapi: ['turbe', 'mezar', 'mezar', 'mezar'], rol: ['mezarci'], n: [0, 1], vahsi: .6 },
  harabe: { ad: 'Harabe', yapi: ['harabekemer', 'harabeduvar', 'heykel'], rol: ['kahin', 'hirsiz', 'haritaci'], n: [0, 1], vahsi: .7 },
  magara: { ad: 'Mağara', yapi: ['magaraagzi'], rol: ['kesis'], n: [0, 1], vahsi: .8 },
  taslar: { ad: 'Dikili Taşlar', yapi: ['dikilitas', 'dikilitas', 'sunak'], rol: ['cadi', 'tarikat', 'kahin'], n: [0, 2], vahsi: .4 },
  yaban: { ad: 'Yaban', yapi: [], rol: ['avci', 'iz', 'gocebe', 'seyyar', 'dilenci', 'oduncu'], n: [0, 1], vahsi: .55 },
};

const _y = new Map(YARATIKLAR.map((y) => [y.id, y])), _r = new Map(ROLLER.map((r) => [r.id, r]));
export const yaratik = (id) => _y.get(id), rol = (id) => _r.get(id);
export const sinif = (id) => SINIFLAR.find((s) => s.id === id), irk = (id) => IRKLAR.find((s) => s.id === id);
export const mod = (n) => Math.floor((n - 10) / 2);
