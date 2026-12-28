// Oyun ekranı: bağlantı, günlük, eylem, bilgi kartı, davet.
import { sahneKur, RENKLER } from './sahne.js';
import { karakterFormu } from './karakter.js';
import { haritaAc, haritaYenile, haritaAcikMi } from './harita.js';
import { $, el, koy, uyar, api, kimlik, sakla, kutuAc, isaretli } from './arac.js';
import { IRKLAR, SINIFLAR, NITELIKLER, BUYULER, ROLLER, YARATIKLAR, mod } from './ortak/katalog.mjs';
import { sesKur } from './ses.js';

const bul = (l, id) => l.find((q) => q.id === id), kucuk = (s) => s.toLocaleLowerCase('tr');
const SAAT = (s) => (s < 5 ? 'gece yarısı' : s < 8 ? 'şafak' : s < 12 ? 'sabah' : s < 17 ? 'öğleden sonra' : s < 20 ? 'gün batımı' : 'gece');
let d = null, benim = [], yok = [], ev = false, ws = null, kod = null, secili = null, hedef = null, kartId = null, form = null, sonN = -1, dostSec = null, tekrar = 0, baglanti = true, kurulan = null;
const perde = $('#perde'), oynanan = () => [...benim, ...(ev ? yok.filter((id) => !benim.includes(id)) : [])], yolla = (o) => { if (ws?.readyState === 1) { ws.send(JSON.stringify(o)); if (['yaz', 'hamle', 'zar', 'pas', 'vazgec', 'onsuz', 'git', 'dinlen', 'yuru'].includes(o.t)) $('#eylem').classList.add('bekle'); } else uyar('Masayla bağlantı koptu, yeniden bağlanıyor.'); };

const S = await sahneKur($('#sahne'), { tiklandi: figureTikla });
// ---- ayarlar: bu tarayıcıda hatırlanır ----
const ses = sesKur(), ayar = { ses: sakla('ses') !== '0', duzey: Number(sakla('sesduzey') ?? .7), goruntu: sakla('goruntu') === 'dusuk' ? 'dusuk' : 'yuksek', oku: sakla('sesoku') === '1' };
ses.ac(ayar.ses); ses.duzey(ayar.duzey); ses.oku(ayar.oku); S.goruntu?.(ayar.goruntu);
function ayarAc() {
  const anahtar = (ad, acik, degis) => el('label.anahtar', {}, el('input', { type: 'checkbox', checked: acik, onchange: (e) => degis(e.target.checked) }), ad);
  kutuAc('Ayarlar', el('.secenek', {},
    anahtar('Ses açık', ayar.ses, (v) => { ayar.ses = v; sakla('ses', v ? '1' : '0'); ses.ac(v); }),
    el('label', {}, el('span', {}, 'Ses düzeyi'), el('input', { type: 'range', min: 0, max: 100, value: Math.round(ayar.duzey * 100), oninput: (e) => { ayar.duzey = e.target.value / 100; sakla('sesduzey', String(ayar.duzey)); ses.duzey(ayar.duzey); } })),
    anahtar('Ustayı sesli oku', ayar.oku, (v) => { ayar.oku = v; sakla('sesoku', v ? '1' : '0'); ses.oku(v); }),
    el('label', {}, el('span', {}, 'Görüntü'), el('select', { onchange: (e) => { ayar.goruntu = e.target.value; sakla('goruntu', ayar.goruntu); S.goruntu?.(ayar.goruntu); } }, [['yuksek', 'Yüksek'], ['dusuk', 'Düşük, zayıf cihazlar için']].map(([v, ad]) => el('option', { value: v, selected: ayar.goruntu === v }, ad))))));
}
// ---- kare döngüsü, etiketler, akıcılık ----
const etiketler = new Map(), sayilar = []; let zarBilgi = null;
{
  let on = performance.now(), n = 0, sure = 0; const taban = 1;
  requestAnimationFrame(function kare(t) {
    requestAnimationFrame(kare); const dt = Math.min(.1, (t - on) / 1000); on = t; if (!haritaAcikMi()) { S.kare(t, dt); etiketKoy(t); }
    if (dt < .1) { n++; sure += dt; } if (sure > 3) { const fps = n / sure, k = S.kalite(); if (fps < 48 && k > .75) S.kalite(Math.max(.75, k - .125)); n = sure = 0; } window.__fps = n / (sure || 1);
  });
}
const yerler = [];
// Üst üste binen adları yukarı iter
function kaydir(id, k) { const w = (etiketler.get(id).firstChild.textContent.length * 7.2 + 8) / 2; let y = k.y; if (k.hazir) { for (let n = 0; n < 4; n++) { const c = yerler.find((q) => Math.abs(q.x - k.x) < q.w + w && Math.abs(q.y - y) < 17); if (!c) break; y = c.y - 18; } yerler.push({ x: k.x, y, w }); } return k.y - y; }
function etiketKoy(t) {
  yerler.length = 0;
  for (const [id, e] of etiketler) { const bolge = id.startsWith('bolge:'), k = S.ekran?.(id); e.style.display = k && (bolge || k.hazir) ? '' : 'none'; if (k) e.style.transform = `translate(${k.x.toFixed(1)}px, ${(k.y - (bolge ? 0 : kaydir(id, k))).toFixed(1)}px) translate(-50%, -100%)`; }
  for (let i = sayilar.length - 1; i >= 0; i--) { const s = sayilar[i], u = (t - s.t0) / 1300, k = S.ekran(s.id, .1); if (u >= 1 || (!k && u > .1)) { s.e.remove(); sayilar.splice(i, 1); continue; } if (k && u >= 0) { s.e.style.opacity = u < .7 ? 1 : (1 - u) / .3; s.e.style.transform = `translate(${k.x}px, ${k.y - 30 - u * 46}px) translate(-50%, -100%)`; } }
  const z = $('#zarsonuc'); if (zarBilgi) { const k = S.zarEkran(); if (k?.durdu) { const yari = z.offsetWidth / 2 + 6, x = Math.min(Math.max(k.x, yari), z.parentNode.clientWidth - yari), y = Math.max(k.y - 66, z.offsetHeight + 6); z.style.opacity = 1; z.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; } else if (!k && t - zarBilgi > 700) { z.style.opacity = 0; zarBilgi = null; } }
}
function etiketGuncelle() {
  const var_ = new Set(), yap = (id, ad, sinif, oran) => { var_.add(id); let e = etiketler.get(id); if (e && !!e.querySelector('b') !== (oran !== null)) { e.remove(); e = null; } if (!e) { e = el('div', {}, el('span'), oran !== null && el('i', {}, el('b'))); etiketler.set(id, e); $('#etiketler').append(e); } e.className = 'etiket ' + sinif; e.firstChild.textContent = ad; const b = e.querySelector('b'); if (b && oran !== null) b.style.width = Math.max(0, oran * 100) + '%'; };
  d.oyuncular.forEach((p, i) => { yap(p.id, p.ad, 'o' + (yok.includes(p.id) ? ' yok' : ''), p.can / p.azami); etiketler.get(p.id).firstChild.style.color = RENKLER[i % 6]; });
  for (const q of d.yer.kisiler) yap(q.id, q.ad, 'k', null); for (const q of d.yer.oluler) yap(q.id, `${q.ad}, ölü`, 'c', null); for (const q of d.yer.dusmanlar) yap(q.id, q.ad, 'd' + (d.savas && hedef === q.id ? ' hedef' : ''), q.can / q.azami);
  if (d.savas) for (const b of d.yer.bolgeler ?? []) yap('bolge:' + b.id, b.ad, 'b', null);
  for (const [id, e] of etiketler) if (!var_.has(id)) { e.remove(); etiketler.delete(id); }
}
const bolgeAdi = (id) => { const b = d.savas?.bolge?.[id]; return (b && d.yer.bolgeler?.find((q) => q.id === b)?.ad) || ''; };
const SONUC = { kusursuz: 'Kusursuz', basari: 'Başardın', bedelli: 'Başardın ama bedeli var', basarisiz: 'Olmadı', felaket: 'Felaket' };
const SANS = { felaket: 'Ufak bir aksilik', kusursuz: 'Hoş bir tesadüf' };
const sayiAt = (id, metin, renk) => { const e = el('.sayi', { stil: { color: renk, opacity: 0 } }, metin); $('#etiketler').append(e); sayilar.push({ id, e, t0: performance.now() + sayilar.filter((q) => q.id === id).length * 260 }); };
function olay(o) {
  S.olay(o); ses.olay(o);
  if (o.tur === 'zar') {
    const z = $('#zarsonuc'), sans = o.yuz === 10, n = o.zarlar[0]; z.style.opacity = 0; z.className = (o.basari ? 'oldu' : 'olmadi') + (SONUC[o.sonuc] ? ' ' + o.sonuc : '');
    const hesap = o.ekler?.length ? [`Zar ${n}`, ...o.ekler.map((e) => `${e.ad} ${isaretli(e.deger)}`)].join(', ') : `${n} ${isaretli(o.ek ?? 0)}`;
    koy(z, el('b', {}, sans ? SANS[o.sonuc] ?? 'Sorunsuz' : SONUC[o.sonuc] ?? (o.basari ? 'Oldu' : 'Olmadı')), el('div', {}, sans ? `Şans zarı: ${n}` : `${hesap} = ${o.toplam}`), !sans && el('div', {}, `Gereken ${o.hedef}`)); zarBilgi = performance.now();
  }
  if (o.tur === 'hasar') sayiAt(o.kime, '−' + o.miktar, '#ff9d85'); if (o.tur === 'sifa') sayiAt(o.kime, '+' + o.miktar, '#b5e39a'); if (o.tur === 'vurus' && !o.tuttu) sayiAt(o.kime, 'Iska', '#e6d8c0'); if (o.tur === 'seviye') sayiAt(o.kim, 'Seviye atladı', '#ffd98a');
}

// ---- bağlantı ----
function baglan() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/`);
  let sahip = sakla('sahip'); if (!/^[a-f0-9]{32}$/.test(sahip ?? '')) { sahip = kurulan ?? kimlik(16); sakla('sahip', sahip); } kurulan = sahip;
  ws.onopen = () => { if (tekrar) uyar('Masaya geri bağlandın.', true); tekrar = 0; ws.send(JSON.stringify({ t: 'gir', kod, sahip, ev: sakla('ev-' + kod) ?? '' })); };
  ws.onmessage = (m) => {
    const o = JSON.parse(m.data); if (o.t === 'durum' || o.t === 'hata') $('#eylem').classList.remove('bekle');
    if (o.t === 'durum') { ({ d, benim, yok, ev } = o); durumGeldi(); haritaYenile(d); } else if (o.t === 'olay') olay(o); else if (o.t === 'hata') { uyar(o.metin); giden = null; if (d && basladi()) { cizilen = ''; eylemCiz(); } } else if (o.t === 'oturdu') { secili = o.id; form?.kapat(); form = null; bekleme(); } else if (o.t === 'yokmasa') { baglanti = false; ws.close(); uyar('Böyle bir masa yok. Bağlantı eksik kopyalanmış olabilir.'); acilis(); }
  };
  ws.onclose = () => { if (!baglanti) return; tekrar++; if (tekrar === 1) uyar('Masayla bağlantı koptu, yeniden bağlanıyor.'); setTimeout(baglan, Math.min(8000, 700 * tekrar)); };
}
const basladi = () => d.gunluk.some((q) => q.tur === 'usta');
let ilkDurum = true, oncekiBek = [];
function durumGeldi() {
  const l = oynanan(), bek = d.tur?.beklenen ?? []; if (!l.includes(secili)) secili = l[0] ?? null;
  // Sıradaki işi biten karakterden, bu bilgisayarda hâlâ bekleyene geç
  if (!d.mesgul) { if (oncekiBek.includes(secili) && !bek.includes(secili)) secili = l.find((id) => bek.includes(id) && bul(d.oyuncular, id)?.can > 0) ?? secili; oncekiBek = bek; }
  kabulBak();
  if (!d.yer.dusmanlar.some((q) => q.id === hedef)) hedef = d.yer.dusmanlar[0]?.id ?? null; if (!d.savas) dostSec = null;
  ses.durum(d);
  S.durum(d, { yukle: (o, y) => { const k = $('#yukleme'); k.classList.add('acik'); koy(k, el('h2', {}, y.ad), el('p', {}, `${y.turAd}, ${y.bolge}`), el('i', {}, el('b', { stil: { width: o * 100 + '%' } }))); }, bitti: () => setTimeout(() => $('#yukleme').classList.remove('acik'), 120) });
  if (!form) { if (basladi()) { perde.className = ''; document.body.classList.remove('acilista'); } else bekleme(); }
  if (ilkDurum) { ilkDurum = false; if (!benim.length && d.oyuncular.length < 6 && !(ev && basladi() && d.oyuncular.length)) formAc(); }
  ustCiz(); etiketGuncelle(); gunlukCiz(); eylemCiz(); if (kartId) kartCiz();
}

// ---- açılış, bekleme, davet ----
async function acilis() {
  document.body.classList.add('acilista'); perde.className = 'acik'; const k = el('.giris', {}, el('h1', {}, 'DnD Masası')); koy(perde, k);
  fetch('acilis.json').then((c) => c.json()).then((a) => S.durum(a)).catch(() => {});
  const { yerel } = await api('kim'); if (!yerel) return k.append(el('p', {}, 'Oturmak için masayı kuran arkadaşından davet bağlantısı iste. Bağlantı doğrudan masaya getirir.'));
  k.append(el('p', {}, 'Ucu bucağı görünmeyen bir dünya, bir zar ve siz. Usta ne yaparsanız ona göre cevap verir.'), el('button.ana', { onclick: async (e) => { e.target.disabled = true; try { ac(await api('masa', { method: 'POST', body: '{}' })); } catch (h) { uyar(h.message); e.target.disabled = false; } } }, 'Yeni masa kur'));
  const l = await api('masalar'); if (l.length) { const baslik = el('h3', {}, 'Yarım kalanlar'), liste = el('.liste', {}, l.map((m) => kayitSatiri(m, () => { if (!liste.children.length) { baslik.remove(); liste.remove(); } }))); k.append(baslik, liste); }
}
// Yarım kalan masa: açma düğmesi, yanında iki adımlı silme
function kayitSatiri(m, silindi) {
  const satir = el('.kayit'), ad = m.kisiler.join(', ');
  const ciz = (odak) => { const sil = el('button.yalin', { onclick: sor, ariaLabel: `${ad} masasını sil` }, 'Sil'); koy(satir, el('button', { onclick: () => ac(m) }, el('b', {}, ad), el('br'), el('small', {}, `${m.yer}, ${m.gun}. gün`)), sil); if (odak) sil.focus(); };
  const sor = () => {
    const vazgec = el('button.yalin', { onclick: () => ciz(true) }, 'Vazgeç');
    koy(satir, el('p', {}, el('b', {}, ad), ' silinsin mi?'), el('button.sil', { onclick: async (e) => { e.target.disabled = true; try { await api('masa/' + m.kod, { method: 'DELETE' }); satir.remove(); silindi(); uyar('Kayıt silindi.', true); } catch (h) { uyar(h.message); ciz(); } } }, 'Sil'), vazgec); vazgec.focus();
  };
  ciz(); return satir;
}
function ac(m) { sakla('ev-' + m.kod, m.ev); location.hash = m.kod; }
function formAc() { document.body.classList.toggle('acilista', !basladi()); form = karakterFormu(perde, { bitti: (f) => yolla({ t: 'karakter', form: f }), vazgec: benim.length || basladi() ? () => { form = null; bekleme(); } : null }); }
function bekleme() {
  if (basladi()) { perde.className = ''; document.body.classList.remove('acilista'); return; }
  document.body.classList.add('acilista'); perde.className = 'acik';
  koy(perde, el('.giris', {}, el('h2', {}, d.oyuncular.length ? 'Masadakiler' : 'Masa boş'), el('.liste', {}, d.oyuncular.map((p, i) => el('div', {}, el('b', { stil: { color: RENKLER[i] } }, p.ad), el('br'), el('small', {}, `${bul(IRKLAR, p.irk).ad} ${kucuk(bul(SINIFLAR, p.sinif).ad)}`)))),
    d.oyuncular.length < 6 && el('button', { onclick: formAc }, benim.length ? 'Bu bilgisayardan biri daha otursun' : 'Karakterini kur'), ev && el('button', { onclick: davetAc }, 'Uzaktaki arkadaşını çağır'), ev && el('button', { onclick: ustaAc }, 'Ustayı seç', el('br'), el('small', { id: 'ustaadi' }, ustaAdi())),
    benim.length ? el('button.ana', { disabled: d.mesgul, onclick: () => yolla({ t: 'basla' }) }, d.mesgul ? 'Usta hazırlanıyor' : 'Oyuna başla') : null));
}
let ustalar = null; const ustaAdi = () => { const u = ustalar && bul(ustalar, d.usta.id); if (!ustalar && ev) api('ustalar').then((l) => { ustalar = l; const e = $('#ustaadi'); if (e) e.textContent = ustaAdi(); }).catch(() => {}); return u ? u.ad : ''; };
async function davetAc() {
  const { adresler, ag } = await api('davet'), l = adresler.map((a) => `${a}/#${kod}`);
  const kimler = (a) => { const [x, y] = new URL(a).hostname.split('.').map(Number); return x === 100 && y >= 64 && y < 128 ? 'Tailscale ağındakiler açar.' : x === 10 || (x === 192 && y === 168) || (x === 172 && y >= 16 && y < 32) ? 'Aynı evdekiler açar.' : 'Bu adrese ulaşabilenler açar.'; };
  const kopyala = async (a) => { try { await navigator.clipboard.writeText(a); uyar('Bağlantı kopyalandı.', true); } catch { uyar('Kopyalanamadı, elle seçip kopyala.'); } };
  const giris = (a, ozellik) => el('input' + ozellik, { readOnly: true, value: a, ariaLabel: 'Davet bağlantısı', onfocus: (e) => e.target.select() });
  kutuAc('Arkadaşını çağır', el('.secenek.davet', {}, l.length ? [el('p', {}, kimler(l[0])), giris(l[0], '.buyuk'), el('button.ana', { onclick: () => kopyala(l[0]) }, 'Bağlantıyı kopyala'),
    l.length > 1 && el('details', {}, el('summary', {}, 'Başka adres'), l.slice(1).map((a) => el('div', {}, el('.satir', {}, giris(a, ''), el('button', { onclick: () => kopyala(a) }, 'Kopyala')), el('small', {}, kimler(a)))))] : el('p', {}, 'Masa şu an yalnız bu bilgisayara açık.'), !ag && el('p', {}, 'Arkadaşların girsin diye oyunu kapatıp “Masayı Aç.bat” dosyasında davetli açılışı seç. Bu masa kaldığı yerden devam eder.')));
}
async function ustaAc() {
  const k = el('.secenek', {}, el('p', {}, 'Bilgisayarda bakılıyor…')); kutuAc('Ustayı kim oynatsın?', k);
  const ciz = async (taze) => {
    ustalar = await api('ustalar' + (taze ? '?tazele' : '')); const uzak = d.oyuncular.length !== benim.length;
    koy(k, el('p', {}, 'Bu bilgisayarda bulduklarım. İstediğin an değiştirebilirsin, dünya aynı kalır.'), ustalar.map((u) => { const s = u.modeller.length > 1 ? el('select', { ariaLabel: u.ad + ' modeli', stil: { width: 'auto', maxWidth: '240px' } }, u.modeller.map((m) => el('option', { value: m, selected: d.usta.id === u.id && d.usta.model === m }, m))) : null; return el('.satir', {}, el('button', { className: d.usta.id === u.id ? 'secili' : '', stil: { flex: 1 }, onclick: () => { yolla({ t: 'usta', id: u.id, model: s?.value ?? u.modeller[0] }); $('#kutu').close(); } }, el('b', {}, u.ad), u.yalnizYerel && [el('br'), el('small', {}, `Yalnız herkes bu bilgisayardayken çalışır${uzak ? ', şu an uzaktan oturan var' : ''}`)], u.id === 'kural' && [el('br'), el('small', {}, 'Hazır cümlelerle oynatır, anlatımı sadedir')]), s); }), el('button.yalin', { onclick: () => { koy(k, el('p', {}, 'Bilgisayarda bakılıyor…')); ciz(true).catch((e) => uyar(e.message)); } }, 'Yeniden ara'));
  }; ciz().catch((e) => uyar(e.message));
}

// ---- oyun ekranı ----
const haritayiAc = (hedefYer) => haritaAc(d, { hedef: hedefYer, benimVar: !!secili, git: (yer) => yolla({ t: 'git', pid: secili, yer }), isaretle: secili ? (yer, metin) => yolla({ t: 'isaret', pid: secili, yer, metin }) : null });
function ustCiz() {
  koy($('#ust'), el('h1', {}, d.yer.ad), el('p', {}, `${d.yer.turAd}, ${d.yer.bolge}`), el('p', {}, [`${d.gun}. gün`, SAAT(d.saat), d.hava].filter(Boolean).join(', '))); const l = oynanan(), sakin = !d.savas && !d.mesgul && !Object.values(d.tur?.hamle ?? {}).some((h) => h.durum !== 'pas');
  koy($('#dugmeler'), el('button', { onclick: () => haritayiAc() }, 'Harita'), d.soylentiler?.length > 0 && el('button', { onclick: soylentiAc }, 'Söylentiler'), l.length > 0 && el('button', { disabled: !sakin, onclick: () => yolla({ t: 'dinlen', pid: secili }) }, 'Uyu'), d.oyuncular.length < 6 && el('button', { onclick: formAc }, 'Karakter ekle'), ev && el('button', { onclick: davetAc }, 'Davet'), ev && el('button', { onclick: ustaAc }, 'Usta'), el('button', { onclick: ayarAc }, 'Ayarlar'));
}
// Okuyan yukarı çıkmadıysa kayıt hep son satırda durur; ekran dönse de, boyu değişse de
let dipte = true; { const k = $('#satirlar'); k.addEventListener('scroll', () => { dipte = k.scrollHeight - k.scrollTop - k.clientHeight < 90; }); new ResizeObserver(() => { if (dipte) k.scrollTop = k.scrollHeight; }).observe(k); }
let gunlukGeldi = false;
function gunlukSatiri(q) {
  const renk = RENKLER[d.oyuncular.findIndex((p) => p.ad === q.kim)] ?? '', ad = (son) => el('b', { stil: { color: renk } }, (q.kim ?? '') + son);
  if (q.tur === 'replik') return el('.replik', {}, el('b', {}, `${q.kim ?? ''}:`), ` “${q.metin}”`);
  if (q.tur === 'oyuncu' && q.bicim === 'soz') return el('.oyuncu.soyler', {}, ad(':'), ` “${q.metin}”`);
  if (q.tur === 'oyuncu' && q.bicim === 'eylem') return el('.oyuncu.yapar', {}, ad(''), ` ${q.metin}`);
  return q.tur === 'oyuncu' || (q.tur === 'zar' && q.kim) ? el('.' + q.tur, {}, ad(''), q.metin) : el('.' + q.tur, {}, q.metin);
}
function gunlukCiz() {
  const k = $('#satirlar'), yeni = d.gunluk.filter((q) => q.n > sonN); if (gunlukGeldi) for (const q of yeni) if (q.tur === 'usta') ses.soz(q.metin); gunlukGeldi = true; if (!yeni.length) return; const ilk = sonN < 0; let gun = k.dataset.gun;
  for (const q of yeni) { if (String(q.gun) !== gun) { gun = String(q.gun); k.append(el('.gun', {}, `${gun}. gün`)); } k.append(gunlukSatiri(q)); }
  k.dataset.gun = gun; sonN = yeni.at(-1).n; while (k.childElementCount > 260) k.firstChild.remove(); if (dipte || ilk) k.scrollTop = k.scrollHeight;
}
// ---- tur: sıra çubuğu, hamle, söz ve eylem kutuları ----
const DURUM = { yaziyor: 'yazıyor', zar: 'zar bekliyor', hazir: 'hazır', pas: 'pas', onsuz: 'onsuz', yerde: 'yerde', dusman: 'düşman' };
const taslaklar = new Map(), taslakAl = (id) => taslaklar.get(id) ?? taslaklar.set(id, { soz: '', eylem: '', once: 'soz' }).get(id);
let cizilen = '', giden = null, formKim = null;
// Kutular bir kez kurulur, yeniden çizim yazılanı ve odağı bozmaz
const alan = (ad, baslik, soru, boy) => { const g = el('input', { maxLength: boy, placeholder: soru, ariaLabel: soru, enterKeyHint: 'send', oninput: (e) => { taslakAl(formKim)[ad] = e.target.value; } }); return [el('label.alan.' + ad, {}, el('span', {}, baslik), g), g]; };
const [sozAlan, sozGiris] = alan('soz', 'Söz', 'Ne söylüyorsun?', 300), [eylemAlan, eylemGiris] = alan('eylem', 'Eylem', 'Ne yapıyorsun?', 400);
const gonderDugme = el('button.ana.gonder', { type: 'submit' }, 'Yaz');
const yazForm = el('form', { id: 'yaz', autocomplete: 'off', hidden: true, onsubmit: (e) => {
  e.preventDefault(); if (d.mesgul || !formKim) return; const t = taslakAl(formKim), soz = t.soz.trim(), eylem = t.eylem.trim(); if (!soz && !eylem) return;
  gonder({ t: 'yaz', soz, eylem, once: t.once, hedef: (d.savas ? hedef : kartId) ?? '' }, ['soz', 'eylem']);
} }, sozAlan, el('button.degis', { type: 'button', ariaLabel: 'Söz ile eylemin sırasını değiştir', title: 'Hangisi önce olsun', onclick: () => { const t = taslakAl(formKim); t.once = t.once === 'soz' ? 'eylem' : 'soz'; yazForm.classList.toggle('once-eylem', t.once === 'eylem'); } }, '⇄'), eylemAlan, gonderDugme);
const ustk = el('.ustk'); $('#eylem').append(ustk, yazForm);
// Telefonda düğmeler iki sıraya inerse yer adı altında kalır
new ResizeObserver(() => $('#orta').style.setProperty('--dugme-boyu', $('#dugmeler').offsetHeight + 'px')).observe($('#dugmeler'));
// Bilgi kartı panelin üstünde bitsin
new ResizeObserver(() => $('#orta').style.setProperty('--panel-boyu', $('#eylem').offsetHeight + 'px')).observe($('#eylem'));
// Yazılanlar ancak sunucu hamleyi kabul edince silinir
function gonder(o, alanlar) { giden = { pid: formKim, n: d.gunluk.at(-1)?.n ?? -1, alanlar: alanlar.map((a) => [a, taslakAl(formKim)[a]]) }; yolla({ ...o, pid: formKim }); }
function kabulBak() {
  if (!giden) return; const p = bul(d.oyuncular, giden.pid), h = d.tur?.hamle[giden.pid];
  if (!(h && h.durum !== 'pas') && !d.gunluk.some((q) => q.n > giden.n && q.tur === 'oyuncu' && q.kim === p?.ad)) return;
  const t = taslakAl(giden.pid); for (const [a, v] of giden.alanlar) if (t[a] === v) t[a] = '';
  if (formKim === giden.pid) { sozGiris.value = t.soz; eylemGiris.value = t.eylem; } giden = null;
}

const oyuncuAdi = (id) => bul(d.oyuncular, id)?.ad ?? bul(d.yer.dusmanlar, id)?.ad ?? 'Biri';
function siraCiz(l) {
  const cubugu = $('#sira'), kay = cubugu.scrollLeft;
  koy(cubugu, (d.tur?.sira ?? []).map((q) => {
    const i = d.oyuncular.findIndex((p) => p.id === q.id), kopuk = yok.includes(q.id) && ['yaziyor', 'zar'].includes(q.durum), ic = [el('b', { stil: { color: q.tip === 'o' ? RENKLER[i % 6] : '' } }, q.ad), el('small', {}, kopuk ? 'bağlı değil' : DURUM[q.durum] ?? q.durum)];
    return el('li', { className: [q.tip, q.durum, q.id === d.tur.islenen && 'simdi', l.length > 1 && q.id === secili && 'secili'].filter(Boolean).join(' ') },
      l.length > 1 && l.includes(q.id) ? el('button', { ariaPressed: String(q.id === secili), title: `${q.ad} için yaz`, onclick: () => { secili = q.id; dostSec = null; ustCiz(); eylemCiz(); } }, ic) : ic);
  }));
  cubugu.scrollLeft = kay; const s = cubugu.querySelector('.simdi') ?? cubugu.querySelector('.secili'); if (s && (s.offsetLeft < cubugu.scrollLeft || s.offsetLeft + s.offsetWidth > cubugu.scrollLeft + cubugu.clientWidth)) cubugu.scrollLeft = s.offsetLeft - 8;
}
function zarKutusu(p, z, kim) {
  const sans = z.yuz === 10, nt = NITELIKLER.find((q) => q[0] === z.beceri)?.[1];
  return el('.zarkutu', {}, el('p', {}, kim, sans ? 'Şans zarı' : `${z.neden}${nt ? ` (${nt})` : ''}`), sans && el('small', {}, '1 aksilik, 10 hoş tesadüf.'),
    z.ekler?.length > 0 && el('ul', { ariaLabel: 'Zara eklenenler' }, z.ekler.map((e) => el('li', {}, e.ad, el('b', {}, isaretli(e.deger))))),
    !sans && el('p', {}, `Gereken ${z.zorluk}`, typeof z.sans === 'number' && `, tutma ihtimali %${Math.round(z.sans)}`), z.sebep?.length > 0 && el('small', {}, 'Zorluk: ' + [z.sebep].flat().join(', ')),
    el('.satir', {}, el('button.ana.zarat', { onclick: (e) => { e.target.disabled = true; yolla({ t: 'zar', pid: p.id }); } }, 'Zarı at'), el('button', { onclick: () => yolla({ t: 'vazgec', pid: p.id }) }, 'Vazgeç')));
}
// Yazılan hamle: ne dediğin, kimin beklendiği
function hazirKutusu(p, h) {
  const bekleyen = d.tur.beklenen.filter((id) => id !== p.id).map(oyuncuAdi), sozler = [h.soz && `“${h.soz}”`, h.eylem]; if (h.once === 'eylem') sozler.reverse();
  return el('.zarkutu.hazirkutu', {}, el('p', {}, el('b', {}, `${p.ad} hazır. `), bekleyen.length ? `Beklenen: ${bekleyen.join(', ')}` : 'Herkes hazır.'),
    (h.soz || h.eylem) && el('small', {}, sozler.filter(Boolean).join(' · ')), !h.zar?.dogal && el('button', { onclick: () => yolla({ t: 'vazgec', pid: p.id }) }, 'Vazgeç'));
}
function dovusDugmeleri(p) {
  const sn = bul(SINIFLAR, p.sinif), hm = (tip, ek = {}) => () => {
    dostSec = null; cizilen = ''; const t = taslakAl(p.id), soz = t.soz.trim(), o = { tip, hedef: hedef ?? '', ...ek };
    if (soz) gonder({ t: 'yaz', soz, eylem: '', once: t.once, ...o }, ['soz']); else yolla({ t: 'hamle', pid: p.id, ...o });
  };
  if (dostSec) return [el('.dizi', {}, el('.bilgi', {}, `${BUYULER[dostSec].ad} kime?`), d.oyuncular.map((q) => el('button', { onclick: hm('buyu', { buyu: dostSec, hedef: q.id }) }, q.ad, el('small', {}, `${q.can} / ${q.azami} can`))), el('button.yalin', { onclick: () => { dostSec = null; eylemCiz(); } }, 'Vazgeç'))];
  return [el('button', { onclick: hm('saldir') }, sn.silah[0], el('small', {}, `${sn.silah[1]} hasar`)), sn.buyu.map((b) => { const q = BUYULER[b]; return el('button', { disabled: p.mana < q.bedel, onclick: q.tur === 'sifa' && d.oyuncular.length > 1 ? () => { dostSec = b; eylemCiz(); } : hm('buyu', { buyu: b }) }, q.ad, el('small', {}, q.bedel ? `${q.zar}, ${q.bedel} büyü gücü` : q.zar)); }), p.esya.includes('Şifa iksiri') && el('button', { onclick: hm('iksir') }, 'İksir iç', el('small', {}, `${p.esya.filter((q) => q === 'Şifa iksiri').length} tane`)), el('button', { onclick: hm('savun') }, 'Savun', el('small', {}, 'zor vurulursun')), el('button', { onclick: hm('kac') }, 'Kaç', el('small', {}, 'hep birlikte'))];
}
function bolgeDugmeleri(p) {
  const bolgem = d.savas.bolge?.[p.id], burasi = d.yer.bolgeler?.find((q) => q.id === bolgem); if (!burasi) return null;
  return el('.dizi.bolgeler', { role: 'group', ariaLabel: 'Bölgen' }, d.yer.bolgeler.map((b) => { const ben = b.id === bolgem; return el('button', { className: ben ? 'secili' : '', ariaPressed: String(ben), disabled: !ben && (!!d.savas.yurudu?.[p.id] || !burasi.komsu.includes(b.id)), onclick: () => { if (!ben) yolla({ t: 'yuru', pid: p.id, bolge: b.id }); } }, b.ad, el('small', {}, [ben && 'buradasın', { siper: 'uzaktan zor vurulur', yuksek: 'uzaktan iyi vurur' }[b.tur] ?? 'açık alan'].filter(Boolean).join(', '))); }));
}
function eylemCiz() {
  const l = oynanan(), p = bul(d.oyuncular, secili), tur = d.tur ?? { sira: [], hamle: {}, beklenen: [] };
  const imza = JSON.stringify([l, secili, yok, d.mesgul, tur, d.oneriler, hedef, dostSec, p?.can, p?.mana, p?.esya, d.savas?.bolge, d.savas?.yurudu, d.oyuncular.map((q) => [q.ad, q.can]), d.yer.dusmanlar.length, d.yer.bolgeler]); if (imza === cizilen) return; cizilen = imza;
  siraCiz(l);
  const h = p && tur.hamle[p.id], yazdi = !!h && h.durum !== 'pas', ayakta = !!p && p.can > 0, ust = [];
  const kutular = ayakta && (d.mesgul || !yazdi), kim = l.length > 1 ? `${p?.ad}: ` : '';
  if (!p) ust.push(el('.bilgi', {}, 'Masayı izliyorsun.'));
  else if (d.mesgul) ust.push(el('.bilgi.dusun', {}, tur.isleniyor ? (tur.islenen ? `Sıra işleniyor: ${oyuncuAdi(tur.islenen)}` : 'Hamleler işleniyor') : 'Usta düşünüyor'));
  else if (yazdi) ust.push(h.durum === 'zar' ? zarKutusu(p, h.zar, kim) : hazirKutusu(p, h));
  else {
    const gec = !h && el('button.bosgec', { onclick: () => yolla({ t: 'pas', pid: p.id }) }, 'Boş geç');
    if (h) ust.push(el('.bilgi', {}, `${kim}Bu tur boş geçtin, istersen yine yazabilirsin.`));
    if (!ayakta) ust.push(el('.bilgi', {}, `${kim}Yerdesin, bir şey yapamazsın.`), gec && el('.dizi', {}, gec));
    else if (d.savas) {
      ust.push(bolgeDugmeleri(p));
      if (dostSec) ust.push(dovusDugmeleri(p));
      else ust.push(d.yer.dusmanlar.length > 1 && el('.bilgi.hedefi', {}, `Hedef: ${oyuncuAdi(hedef)}${bolgeAdi(hedef) ? ` (${bolgeAdi(hedef)})` : ''}.`, el('span', {}, ' Değiştirmek için düşmana tıkla.')), el('.dizi', {}, gec, dovusDugmeleri(p)));
    } else ust.push(el('.dizi', {}, gec, d.oneriler.slice(0, 4).map((o) => el('button', { onclick: () => { taslakAl(p.id).eylem = eylemGiris.value = o; eylemGiris.focus(); } }, o))));
  }
  // Yerde yatan ya da bağlantısı kopan beklenmeden devam edilebilir
  if (p && !d.mesgul) {
    const kalan = tur.beklenen.filter((id) => bul(d.oyuncular, id)?.can <= 0 || yok.includes(id)).map((id) => [id, id !== p.id ? p.id : l.find((q) => q !== id)]).filter(([, ben]) => ben);
    if (kalan.length) ust.push(el('.dizi.onsuzlar', {}, kalan.map(([id, ben]) => el('button', { onclick: () => yolla({ t: 'onsuz', pid: ben, kim: id }) }, `${oyuncuAdi(id)} olmadan devam`))));
  }
  koy(ustk, ...ust);
  const gizliydi = yazForm.hidden; yazForm.hidden = !kutular; gonderDugme.disabled = !!d.mesgul;
  if (p) {
    const t = taslakAl(p.id); if (formKim !== p.id) { formKim = p.id; sozGiris.value = t.soz; eylemGiris.value = t.eylem; }
    yazForm.classList.toggle('once-eylem', t.once === 'eylem');
    if (kutular && gizliydi && innerWidth > 900 && document.activeElement === document.body && !$('#kutu').open && !form) (t.once === 'eylem' ? eylemGiris : sozGiris).focus({ preventScroll: true });
  }
}

// ---- söylentiler ----
function soylentiAc() {
  const sira = [...(d.soylentiler ?? [])].sort((a, b) => (a.durum === 'bitti') - (b.durum === 'bitti') || b.gun - a.gun);
  kutuAc('Söylentiler', el('ul.soylentiler', {}, sira.map((s) => el('li', {}, el('button' + (s.durum === 'bitti' ? '.bitti' : ''), { onclick: () => haritayiAc(s.hedef) },
    el('span', {}, s.metin), el('small', {}, [s.hedefAd, `${s.gun}. gün duyuldu`, s.durum === 'bitti' && 'bitti'].filter(Boolean).join(' · ')))))));
}
// ---- dükkân ----
const MESLEK = { terzi: 'Terzi', sarac: 'Saraç', marangoz: 'Marangoz', nalbant: 'Nalbant', kuyumcu: 'Kuyumcu', mumcu: 'Mumcu', kasap: 'Kasap' };
const meslek = (q) => (q.is ? bul(ROLLER, q.is)?.ad ?? MESLEK[q.is] ?? q.is : bul(ROLLER, q.rol)?.ad ?? '');
// Kişi adına ayrılma eki: Topal'dan, Demirci'den, Kurt'tan
function kisiden(ad) {
  const s = kucuk(ad).replace(/[^\p{L}]+$/u, ''), unlu = /(^|\s)(zülal|cemal|kemal|hilal|ikbal|celal|bilal|meral|nihal)$/u.test(s) ? 'e' : [...s].filter((c) => 'aıoueiöü'.includes(c)).at(-1) ?? 'a';
  return `${ad}'${'fstkçşhp'.includes(s.at(-1)) ? 't' : 'd'}${'aıou'.includes(unlu) ? 'an' : 'en'}`;
}
// Cümle yalnız eylem kutusuna yazılır, göndermek oyuncuya kalır. Belirtisiz nesne: her mal adı eksiz doğru okunur.
function malIste(sahip, mal) {
  const p = bul(d.oyuncular, secili); if (!p) return;
  const cumle = `${kisiden(sahip)} ${mal.fiyat} altına ${kucuk(mal.ad)} almak istiyorum`, t = taslakAl(p.id), eski = t.eylem.trim();
  const yeni = eski ? `${eski}${/[.!?…,;]$/.test(eski) ? '' : '.'} ${cumle.charAt(0).toLocaleUpperCase('tr')}${cumle.slice(1)}` : cumle;
  if (yeni.length > eylemGiris.maxLength) return uyar('Eylem kutusu dolu, önce biraz kısalt.');
  t.eylem = yeni; if (formKim === p.id) eylemGiris.value = yeni;
  if (yazForm.hidden) return uyar(`${p.ad} için eylem kutusuna yazıldı, kutu açılınca göreceksin.`, true);
  if (matchMedia('(max-width: 900px)').matches) kartKapa(); else eylemGiris.focus({ preventScroll: true });
}
function dukkanCiz(q) {
  return (d.yer.dukkanlar ?? []).filter((k) => k.sahipAd === q.ad).map((k) => el('section.dukkan', {}, el('h3', {}, k.ad),
    !k.acik ? el('p.kapali', {}, 'Kapalı') : el('ul.duz', {}, (k.mal ?? []).map((m, i) => el('li', {}, el('button', { disabled: !(m.adet > 0) || !secili, 'data-mal': `${k.id}:${i}`, onclick: () => malIste(q.ad, m) },
      el('span', {}, m.ad), el('b', {}, `${m.fiyat} altın`), el('small', {}, m.adet > 0 ? `${m.adet} kaldı` : 'tükendi')))))));
}

// ---- bilgi kartı ----
function figureTikla(id) { if (!d) return; if (d.savas && d.yer.dusmanlar.some((q) => q.id === id) && hedef !== id) { hedef = id; etiketGuncelle(); eylemCiz(); } kartId = id; kartCiz(); }
function kartKapa() { kartId = null; $('#kart').className = ''; }
addEventListener('keydown', (e) => { if (e.key === 'Escape' && kartId) kartKapa(); });
const cubuk = (ad, v, t, renk) => el('.cubuk', {}, el('div', {}, el('span', {}, ad), el('span', {}, `${v} / ${t}`)), el('i', {}, el('b', { stil: { width: Math.max(0, v / t * 100) + '%', background: renk } })));
const tanim = (l) => { const v = l.filter(([, q]) => q); return v.length ? el('section', {}, el('dl', {}, v.flatMap(([a, q]) => [el('dt', {}, a), el('dd', {}, q)]))) : null; };
function kartCiz() {
  const k = $('#kart'), p = bul(d.oyuncular, kartId), q = bul(d.yer.kisiler, kartId), x = bul(d.yer.dusmanlar, kartId), c = bul(d.yer.oluler, kartId), kapa = el('button.yalin.kapa', { onclick: kartKapa, ariaLabel: 'Kartı kapat' }, '✕'); if (!p && !q && !x && !c) return kartKapa(); const kay = k.scrollTop, odak = k.contains(document.activeElement) ? document.activeElement.dataset.mal : null; k.className = 'acik';
  if (p) {
    const i = d.oyuncular.indexOf(p), say = p.esya.reduce((m, e) => m.set(e, (m.get(e) ?? 0) + 1), new Map());
    koy(k, kapa, el('h2', { stil: { color: RENKLER[i % 6] } }, p.ad), el('p', {}, `${bul(IRKLAR, p.irk).ad} ${kucuk(bul(SINIFLAR, p.sinif).ad)}, ${p.seviye}. seviye`), d.savas && bolgeAdi(p.id) && el('p', {}, 'Bulunduğu yer: ' + bolgeAdi(p.id)), cubuk('Can', Math.max(0, p.can), p.azami, 'var(--yesil)'), p.azamiMana > 0 && cubuk('Büyü gücü', p.mana, p.azamiMana, 'var(--mavi)'), cubuk('Tecrübe', p.tp, p.esik, 'var(--pirinc)'),
      el('section', {}, el('p', {}, `Zırh ${p.zirh}, ${p.altin} altın`), p.durum.length > 0 && el('p', {}, 'Durumu: ' + p.durum.map((s) => s.ad).join(', '))),
      el('section.nit', {}, NITELIKLER.map(([id, ad]) => el('div', {}, el('small', {}, ad), el('b', {}, String(p.nitelik[id])), el('em', {}, isaretli(mod(p.nitelik[id])))))),
      el('section', {}, el('h3', {}, 'Yanındakiler'), el('ul.duz', {}, [...say].map(([e, n]) => el('li', {}, n > 1 ? `${e} (${n})` : e)))),
      p.etiketler?.length > 0 && el('section', {}, el('h3', {}, 'Onu anlatan sözler'), el('ul.duz', {}, p.etiketler.map((s) => el('li', {}, s)))),
      tanim([['Geçmişi', p.gecmis], ['İstediği', p.amac], ['Korkusu', p.korku], ['Görünüşü', p.gorunus], ['Memleketi', p.memleket], ['Dostu', p.dost], ['Hasmı', p.hasim], ['Bağlı olduğu', p.grup]]), p.hakkinda.length > 0 && el('section', {}, el('h3', {}, 'Dünyadaki yeri'), el('ul.duz', {}, p.hakkinda.map((h) => el('li', {}, h)))), (ev || benim.includes(p.id)) && el('section', {}, el('button.yalin', { onclick: () => kutuAc(`${p.ad} masadan kalksın mı?`, el('.secenek', {}, el('p', {}, 'Karakter ve üstündekiler silinir, geri gelmez.'), el('.satir', {}, el('button', { onclick: () => { yolla({ t: 'cikar', pid: p.id }); $('#kutu').close(); kartKapa(); } }, 'Masadan kaldır'), el('button.ana', { onclick: () => $('#kutu').close() }, 'Kalsın')))) }, 'Masadan kaldır')));
  } else if (q) koy(k, kapa, el('h2', {}, q.ad), el('p', {}, meslek(q)), tanim([['Size karşı', q.tavir], ['Huyu', q.huy ?? 'Henüz tanımıyorsunuz']]), dukkanCiz(q), q.hafiza.length > 0 && el('section', {}, el('h3', {}, 'Aklında kalanlar'), el('ul.duz', {}, q.hafiza.map((h) => el('li', {}, h)))));
  else if (c) koy(k, kapa, el('h2', {}, c.ad), el('p', {}, `${bul(c.yaratik ? YARATIKLAR : ROLLER, c.yaratik ?? c.rol)?.ad ?? ''}, ölü`), tanim([['Öldüğü gün', `${c.gun}. gün`], ['Öldüren', c.kim], ['Nasıl', `"${c.nasil}"`]]));
  else { const y = x.yaratik && bul(YARATIKLAR, x.yaratik); koy(k, kapa, el('h2', {}, x.ad), el('p', {}, y ? `${y.ad}, tehdidi ${y.tehdit}` : bul(ROLLER, x.rol)?.ad ?? ''), cubuk('Can', Math.max(0, x.can), x.azami, 'var(--kirmizi)'), y?.soz && el('section', {}, y.soz)); }
  k.scrollTop = kay; if (odak) k.querySelector(`[data-mal="${CSS.escape(odak)}"]`)?.focus({ preventScroll: true });
}

// ---- başla ----
addEventListener('hashchange', () => location.reload());
kod = location.hash.slice(1); if (/^[a-f0-9]{10}$/.test(kod)) baglan(); else acilis().catch((e) => uyar(e.message));
