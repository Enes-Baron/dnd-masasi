const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], sec = a => a[Math.random() * a.length | 0], d20 = () => 1 + Math.floor(Math.random() * 20);
// sahneye tıkla
$$('.nokta').forEach(n => n.onclick = () => { $$('.nokta').forEach(x => x.classList.toggle('secili', x === n)); const g = $('#h-yaz'), son = g.value.replace(/^.* yürüyorum, ?/, ''); g.value = n.dataset.y + ' yürüyorum, ' + son; g.focus({ preventScroll: true }); g.setSelectionRange(g.value.length, g.value.length); });
// tur
let ters = false; const satir = (c, a, m) => { const p = document.createElement('p'), b = document.createElement('b'); p.className = c; b.textContent = a; p.append(b, m); return p; };
$('#t-yer').onclick = () => { ters = !ters; $('.kutular').classList.toggle('ters', ters); };
$('#t-at').onclick = () => { const z = d20(), s = $('#t-soz').value.trim(), e = $('#t-eyl').value.trim(), g = $('#t-gun'), l = [];
  if (s) l.push(satir('s', 'Ferit: ', '“' + s + '”')); if (e) l.push(satir('e', 'Ferit ', e)); if (ters) l.reverse();
  g.replaceChildren(...(l.length ? [...l, satir('z', '', `Zar ${z}. Mira yazınca tur işlenecek.`)] : [satir('z', '', 'İki kutu da boş, bu tur pas geçtin.')])); $('.cubuk .sen').lastChild.textContent = l.length ? 'hazır' : 'pas'; };
$('#t-gun').append(satir('s', 'Ferit: ', '“Bu gece kimse dışarı çıkmıyor.”'), satir('e', 'Ferit ', 'kapının sürgüsünü indiriyor'));
// kritik
const K = { 'Hancıyı ikna': ['“Bu geceki odayı veresiye yazsan?”', 11, 5, 'Oda bedava. Üstüne, kimseye anlatmadığı mahzen kapısını da gösterir.', 'Veresiye yazar, yarın akşama kadar süren var.', 'Başını sallar: “Önce para.”', 'Seni eski bir borçluya benzetir. Bütün han dönüp sana bakar, kapıya biri dikilir.'],
  'Kılıç sallama': ['Boran’ın üstüne atlıyorum.', 12, 5, 'Hançeri elinden uçar, senin olur. Hasar iki katı.', 'Kolunu yararsın.', 'Boran yana kaçar.', 'Kılıcın kapının pervazına saplanır. Çekip almak bir hamle, Boran bir hamle önde.'],
  'Büyü': ['Ateşi avucuma çağırıyorum.', 13, 5, 'Ateş sana itaat eder. Bu sahne boyunca ateş büyün mana yemez.', 'Avucunda bir alev topu.', 'Kıvılcım çıkar, söner. Mana gitti.', 'Ateş seni değil hanı sever. Perdeler tutuşur, sahneye “yangın” girer.'],
  'Demir dövme': ['Kırık kılıcı ocakta onarıyorum.', 12, 3, 'Kılıç eskisinden iyi olur ve bir özellik kazanır.', 'Kılıç sağlam.', 'Tutmadı, malzeme duruyor.', 'Çelik çatlar. Elinde artık iki parça ve yanık bir el var.'] };
let hk = Object.keys(K)[0]; const kc = z => { const [y, h, e, k, o, m, f] = K[hk], t = z + e, i = z === 20 ? 0 : z === 1 ? 3 : t >= h ? 1 : 2, q = $('#k-zar');
  $('#k-hamle').textContent = y; q.textContent = z; q.classList.remove('don'); q.offsetWidth; q.classList.add('don'); $('#k-ad').textContent = ['Kusursuz', 'Oldu', 'Olmadı', 'Felaket'][i] + ` (${z} + ${e} = ${t}, hedef ${h})`; $('#k-ad').style.color = ['var(--pirinc)', 'var(--yesil)', 'var(--soluk)', 'var(--kirmizi)'][i]; $('#k-son').textContent = [k, o, m, f][i]; };
Object.keys(K).forEach(a => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a; b.onclick = () => { hk = a; isaret(); kc(d20()); }; $('.sekme').append(b); }); const isaret = () => $$('.sekme button').forEach(b => b.setAttribute('aria-pressed', b.textContent === hk)); isaret(); kc(20);
$('#k-at').onclick = () => kc(d20()); $('#k-1').onclick = () => kc(1); $('#k-20').onclick = () => kc(20);
// çanta: [ad, en, boy, yük, renk, not]
const E = [['Uzun kılıç', 1, 3, 2, '#4b5b6b', '1d8 hasar.'], ['Kalkan', 2, 2, 3, '#5a4a6b', 'Zırhı 2 artırır.'], ['Savaş baltası', 2, 3, 4, '#6b3f34', '1d12 hasar, iki el ister.'], ['Kamp takımı', 2, 2, 3, '#4a5d3c', 'Bu olmadan açıkta kötü uyursun.'], ['Erzak', 1, 2, 1, '#6b5a2e', 'İki kamplık yemek.'], ['Boran’ın hançeri', 1, 2, 1, '#70323f', 'Arkadan vurunca bir zar fazla.'], ['İp', 2, 1, 2, '#5f523f', 'Tırmanma ve bağlama işi görür.'], ['Şifa iksiri', 1, 1, 1, '#8a2f3a', '2d4 can.'], ['Kül feneri', 1, 1, 1, '#87642a', 'Görünmeyeni gösterir, seni de gösterir.']].map(([ad, w, h, y, r, n]) => ({ ad, w, h, y, r, n, x: null }));
let el = null; const satirS = () => $('#c-canta').checked ? 5 : 3, de = m => $('#c-not').textContent = m;
const uyar = (e, x, y) => x + e.w <= 4 && y + e.h <= satirS() && !E.some(o => o !== e && o.x !== null && x < o.x + o.w && o.x < x + e.w && y < o.y2 + o.h && o.y2 < y + e.h);
function cz() { const I = $('#c-izgara'), L = $('#c-liste'); I.replaceChildren(); L.replaceChildren();
  for (let y = 0; y < satirS(); y++) for (let x = 0; x < 4; x++) { if (E.some(o => o.x !== null && x >= o.x && x < o.x + o.w && y >= o.y2 && y < o.y2 + o.h)) continue; const b = document.createElement('button'); b.type = 'button'; b.className = 'bos' + (y > 2 ? ' ek' : ''); b.style.gridArea = `${y + 1}/${x + 1}`; b.setAttribute('aria-label', `Boş kare, satır ${y + 1}, sütun ${x + 1}`);
    b.onclick = () => { if (!el) return de('Önce listeden bir eşya seç.'); if (!uyar(el, x, y)) return de(`${el.ad} buraya sığmıyor. Döndür ya da yer aç.`); el.x = x; el.y2 = y; de(`${el.ad}: ${el.n}`); el = null; cz(); }; I.append(b); }
  for (const o of E) { const b = document.createElement('button'); b.type = 'button'; if (o.x !== null) { b.className = 'var'; b.style.cssText = `grid-area:${o.y2 + 1}/${o.x + 1}/span ${o.h}/span ${o.w};--r:${o.r}`; b.textContent = o.ad; b.onclick = () => { o.x = null; el = o; de(`${o.ad} elinde.`); cz(); }; I.append(b); }
    else { b.innerHTML = `${o.ad}<small>${o.w}×${o.h}, yük ${o.y}</small>`; b.setAttribute('aria-pressed', el === o); b.onclick = () => { el = o; de(o.n); cz(); }; L.append(b); } }
  const t = E.reduce((n, o) => n + (o.x !== null ? o.y : 0), 0) + ($('#c-canta').checked ? 2 : 0); $('#c-yuk').textContent = `Güç 10. Yük ${t}: ${t <= 10 ? 'rahat' : t <= 20 ? 'yüklü, gizlilik ve kaçma 2 azalır' : 'ezilmiş'}`; const i = $('.terazi i'); i.style.width = Math.min(100, t * 5) + '%'; i.style.background = t <= 10 ? 'var(--yesil)' : 'var(--kirmizi)'; }
$('#c-don').onclick = () => { if (!el) return de('Önce bir eşya seç.'); [el.w, el.h] = [el.h, el.w]; de(`${el.ad} şimdi ${el.w}×${el.h}.`); cz(); };
$('#c-bos').onclick = () => { E.forEach(o => o.x = null); el = null; de(''); cz(); };
$('#c-canta').onchange = () => { const d = E.filter(o => o.x !== null && o.y2 + o.h > satirS()); d.forEach(o => o.x = null); de($('#c-canta').checked ? '8 kare açıldı. Çantanın kendisi 2 yük.' : d.length ? 'Çantada kalanlar yere döküldü.' : ''); cz(); };
E[0].x = 0; E[0].y2 = 0; E[7].x = 1; E[7].y2 = 0; cz();
// başlangıç
const YER = ['Karla kaplı bir geçitte', 'Tuz çölünün ortasında', 'Sisli bir liman kentinde', 'Bataklığa kurulu kazıklı bir köyde', 'Sönmüş bir yanardağın dibinde', 'Dev bir ormanın ağaç kentinde', 'Yer altında, mantar ışığında'], VAKIT = ['şafakta', 'gece yarısı', 'fırtına koparken', 'öğle sıcağında', 'pazar kurulurken'],
  DURUM = ['aynı hücrede uyanıyorsunuz. Suçunuzu gardiyan da bilmiyor.', 'bir düğündesiniz. Damat kayıp, son görülen sizsiniz.', 'devrilmiş bir kervanın yanındasınız. Yük sizin, iz sürenler de.', 'bir cenazeye çağrıldınız. Ölü, davetiyeleri bu sabah yollamış.', 'batan bir gemiden kıyıya vurdunuz. Sandık hâlâ kilitli.', 'dövüş çukurunun kapısındasınız. Adınız listeye yazılmış.', 'bir handasınız. Evet, yine han, ama bu sefer hancı sizi görünce kapıyı kilitledi.'];
let son = ''; const bas = () => { let m; do m = `${sec(YER)}, ${sec(VAKIT)}: ${sec(DURUM)}`; while (m === son); $('#b-yazi').textContent = son = m; }; $('#b-at').onclick = bas; bas();
// seçimler
const depo = 'dnd-oynanis'; let eski = {}; try { eski = JSON.parse(localStorage.getItem(depo)) ?? {}; } catch {}
$$('.karar input').forEach(i => { if (eski[i.name] === i.value) i.checked = true; }); $$('.fikir input').forEach(i => { if (eski.fikir?.includes(i.value)) i.checked = true; });
function ozet() { const o = {}, s = []; let n = 0; const F = $$('.karar'); for (const f of F) { const i = f.querySelector(':checked'); if (i) { n++; o[i.name] = i.value; } s.push(`${f.dataset.soru} ${i ? i.value : '(seçmedim)'}`); }
  o.fikir = $$('.fikir :checked').map(i => i.value); s.push('Beğendiğim fikirler: ' + (o.fikir.join(', ') || '(yok)')); $('#s-met').value = s.join('\n'); $('#s-dur').textContent = `${F.length} sorudan ${n} tanesini seçtin.`; try { localStorage.setItem(depo, JSON.stringify(o)); } catch {} }
document.addEventListener('change', e => e.target.closest('.karar,.fikir') && ozet()); ozet();
$('#s-fav').onclick = () => { $$('.karar').forEach(f => { if (!f.querySelector(':checked')) f.querySelector('input').checked = true; }); ozet(); };
$('#s-kop').onclick = async () => { const t = $('#s-met'); try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); } $('#s-dur').textContent = 'Kopyalandı. Sohbete yapıştır.'; };
