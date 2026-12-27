// Bilinen dünya haritası ve dünyada olan bitenler.
import { el, svg, koy, kutuAc } from './arac.js';
import { YER_TURLERI, BIYOMLAR } from './ortak/katalog.mjs';
const RENK = { ova: '#6f8f4e', orman: '#456b3c', dag: '#74736e', kar: '#c3ced8', col: '#cba660', bataklik: '#50603f', kul: '#5c5550', lav: '#8a3a22', kiyi: '#4d8ba0', kemik: '#b5a684' };
const YERLESIM = { koy: 5, kasaba: 6.5, sehir: 8.5, kale: 7.5, liman: 6.5, han: 5.5, kamp: 4.5, tapinak: 6, maden: 5 };
const TEHLIKE = ['Sakin', 'Tekin sayılır', 'Tehlikeli', 'Çok tehlikeli', 'Ölümcül', 'Dönen olmamış'];
export function haritaAc(d, { git, benimVar }) {
  let sekme = 'harita', mx = d.yer.x, my = d.yer.y, sec = null; const govde = el('div'), B = 44, G = 9;
  const ciz = () => {
    if (sekme === 'dunya') return koy(govde, el('.saatler', {}, d.gruplar.map((g) => el('div', {}, el('h3', {}, g.ad), el('small', {}, `${g.amac}. Size karşı: ${g.tavir}.`), el('.kademe', { title: `${g.saat} / ${g.boy}` }, Array.from({ length: g.boy }, (_, i) => el('i', { stil: i < g.saat ? { background: g.renk } : {} })))))), el('h3', { stil: { margin: '18px 0 6px' } }, 'Kulağa gelenler'), d.haberler.length ? el('ul.duz', { stil: { maxWidth: '760px' } }, d.haberler.map((h) => el('li', {}, el('small', {}, `${h.gun}. gün  `), h.metin))) : el('p', {}, 'Buraya henüz bir haber ulaşmadı.'));
    const y0 = (G - 1) / 2, s = svg('svg', { viewBox: `0 0 ${G * B} ${G * B}`, role: 'img', 'aria-label': 'Bilinen dünyanın haritası' }), yazi = [];
    for (const q of d.harita) {
      const cx = q.x - mx + y0, cy = q.y - my + y0; if (cx < 0 || cy < 0 || cx >= G || cy >= G) continue; const x = cx * B + B / 2, y = cy * B + B / 2, burada = q.id === d.yer.id, r = YERLESIM[q.tur];
      s.append(svg('g', { class: 'yer', onclick: () => { if (!surdu) { sec = q; ciz(); } } }, svg('rect', { x: cx * B + 1, y: cy * B + 1, width: B - 2, height: B - 2, rx: 3, fill: RENK[q.biyom] ?? '#555', opacity: q.gidildi ? 1 : .5, stroke: sec?.id === q.id ? '#d2a55a' : 'none', 'stroke-width': 3 }), r ? svg('rect', { x: x - r, y: y - r, width: r * 2, height: r * 2, fill: '#f2e4c8', stroke: '#241a14', 'stroke-width': 1.5, transform: `rotate(45 ${x} ${y})` }) : svg('circle', { cx: x, cy: y, r: 2.6, fill: '#241a14' }), burada && svg('circle', { cx: x, cy: y, r: 14, fill: 'none', stroke: '#fff3d6', 'stroke-width': 3 })));
      if (r || burada || sec?.id === q.id) { const t = svg('text', { x: Math.min(G * B - 34, Math.max(34, x)), y: (q.x & 1) ? y - B / 2 + 9 : y + B / 2 - 2 }); t.textContent = q.ad.length > 14 ? q.ad.slice(0, 13) + '…' : q.ad; yazi.push(t); }
    }
    s.append(...yazi); let bas = null, surdu = false;
    s.onpointerdown = (e) => { bas = [e.clientX, e.clientY, mx, my]; surdu = false; }; s.onpointermove = (e) => { if (!bas) return; const o = G * B / s.getBoundingClientRect().width / B, dx = Math.round((bas[0] - e.clientX) * o), dy = Math.round((bas[1] - e.clientY) * o); if ((dx || dy) && (mx !== bas[2] + dx || my !== bas[3] + dy)) { const b = bas; mx = b[2] + dx; my = b[3] + dy; ciz(); const y = govde.querySelector('svg'); y._bas?.(b); } }; s._bas = (b) => { bas = b; surdu = true; }; s.onpointerup = s.onpointerleave = () => { bas = null; setTimeout(() => { surdu = false; }); };
    const uz = sec && Math.max(Math.abs(sec.x - d.yer.x), Math.abs(sec.y - d.yer.y));
    koy(govde, el('.harita', {}, s, el('div', {}, sec ? [el('h3', {}, sec.ad), el('p', {}, `${YER_TURLERI[sec.tur]?.ad ?? 'Yer'}, ${(BIYOMLAR[sec.biyom]?.ad ?? 'bilinmeyen diyar').toLocaleLowerCase('tr')}. ${sec.bolge}.`), el('p', {}, `${TEHLIKE[Math.min(5, sec.tehdit)]}. ${sec.gidildi ? 'Buraya gittiniz.' : 'Henüz gitmediniz.'}`), uz ? [el('p', { stil: { margin: '10px 0' } }, `Yol ${uz * 4} saat.`), el('button.ana', { disabled: !benimVar || d.mesgul || !!d.savas || !!d.bekleyen, onclick: () => { git(sec.id); document.querySelector('#kutu').close(); } }, 'Yola çık')] : el('p', {}, 'Şu an buradasınız.')] : [el('p', {}, 'Gitmek istediğin yere tıkla. Haritayı sürükleyebilirsin.'), el('p', { stil: { marginTop: '10px' } }, el('small', {}, 'Karanlık yerleri kimse bilmiyor. Yaklaştıkça ya da birinden duydukça açılır.'))], (mx !== d.yer.x || my !== d.yer.y) && el('button', { stil: { marginTop: '14px' }, onclick: () => { mx = d.yer.x; my = d.yer.y; ciz(); } }, 'Bulunduğumuz yere dön'))));
  };
  const sekmeler = el('.sekme', { stil: { marginBottom: '14px' } }), sekmeCiz = () => koy(sekmeler, [['harita', 'Harita'], ['dunya', 'Dünyada olanlar']].map(([id, ad]) => el('button', { className: sekme === id ? 'secili' : '', onclick: () => { sekme = id; sekmeCiz(); ciz(); } }, ad)));
  sekmeCiz(); ciz(); kutuAc('Bilinen dünya', sekmeler, govde);
}
