// Karakteri adım adım kuran form ve yanındaki döner tabla.
import * as THREE from 'three';
import { oyuncuModel } from './modeller/index.js';
import { IRKLAR, SINIFLAR, NITELIKLER, BUYULER, mod } from './ortak/katalog.mjs';
import { el, koy, uyar, isaretli, kimlik } from './arac.js';
const BEDEL = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }, PUAN = 27;
const GRUPLAR = [['', 'Kimseyle bağım yok'], ['kozyiyenler', 'Köz Yiyenler'], ['tahsil', 'Tahsil Dairesi'], ['cancilar', 'Çancılar'], ['haritacilar', 'Kayıp Haritacılar'], ['kizilsancak', 'Kızıl Sancak'], ['gecepazari', 'Gece Pazarı']];
const hazirNitelik = (sn) => { const n = { guc: 10, cev: 12, day: 14, zek: 10, bil: 12, kar: 10 }; n[sn.ana] = 15; let kalan = PUAN - Object.values(n).reduce((a, v) => a + BEDEL[v], 0); for (const k of ['bil', 'cev', 'kar', 'zek', 'guc']) while (k !== sn.ana && kalan < 0 && n[k] > 8) { kalan += BEDEL[n[k]] - BEDEL[n[k] - 1]; n[k]--; } for (const k of ['cev', 'bil', 'kar', 'guc', 'zek']) while (n[k] < 13 && kalan >= BEDEL[n[k] + 1] - BEDEL[n[k]]) { kalan -= BEDEL[n[k] + 1] - BEDEL[n[k]]; n[k]++; } return n; };

function tabla(kap) {
  const c = el('canvas'); kap.append(c); const cizer = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.shadowMap.enabled = true;
  const s = new THREE.Scene(), k = new THREE.PerspectiveCamera(30, 1, .1, 30); k.position.set(0, 1.75, 5); k.lookAt(0, .92, 0);
  const g = new THREE.DirectionalLight('#fff0dc', 3.2); g.position.set(-2.5, 4.5, 4); g.castShadow = true; g.shadow.mapSize.set(1024, 1024); g.shadow.normalBias = .03; g.shadow.bias = -.0006; Object.assign(g.shadow.camera, { left: -1.6, right: 1.6, top: 2.4, bottom: -1.6, near: 1, far: 11 }); s.add(new THREE.HemisphereLight('#cfd8ea', '#5c4a3e', 1.5), g);
  const alt = new THREE.Mesh(new THREE.CylinderGeometry(.85, .95, .12, 14), new THREE.MeshStandardMaterial({ color: '#5a3d2b', flatShading: true })); alt.position.y = -.06; alt.receiveShadow = true; s.add(alt);
  let m = null, calis = true, yon = .35, tut = null; c.style.touchAction = 'none';
  c.onpointerdown = (e) => { tut = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = (e) => { if (tut !== null) { yon += (e.clientX - tut) * .012; tut = e.clientX; } }; c.onpointerup = c.onpointercancel = () => { tut = null; };
  let on = 0; requestAnimationFrame(function f(t) {
    if (!calis) return; requestAnimationFrame(f); const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; const o = Math.min(2, devicePixelRatio); if (c.width !== Math.round(w * o) || c.height !== Math.round(h * o)) { cizer.setPixelRatio(o); cizer.setSize(w, h, false); k.aspect = w / h; k.updateProjectionMatrix(); }
    if (tut === null) yon += Math.min(.05, (t - on) / 1000) * .35; on = t; if (m) { m.rotation.y = yon; const { govde, kafa } = m.userData.parca; if (govde) govde.scale.y = 1 + Math.sin(t / 520) * .014; if (kafa) kafa.rotation.y = kafa.userData.ilk.r.y + Math.sin(t / 1700) * .2; } cizer.render(s, k);
  });
  const sil = () => { if (m) { s.remove(m); m.traverse((q) => q.geometry?.dispose()); } };
  return { goster(p) { sil(); m = oyuncuModel(p); m.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); s.add(m); }, kapat() { calis = false; sil(); cizer.dispose(); } };
}

// bitti(form) sunucuya yollar; vazgec verilirse geri dönüş düğmesi çıkar.
export function karakterFormu(perde, { bitti, vazgec }) {
  const f = { ad: '', irk: 'insan', sinif: SINIFLAR[0].id, nitelik: hazirNitelik(SINIFLAR[0]), gorunus: '', gecmis: '', amac: '', korku: '', memleket: '', dost: '', hasim: '', grup: '', etiketler: ['', '', ''], tohum: kimlik(4) };
  const tab = el('.tabla'), yazi = el('div'), adim = el('.adim'), bas = el('.bas'), alt = el('.alt'), form = el('form', { autocomplete: 'off' }, bas, adim, alt); tab.append(yazi); perde.className = 'acik'; koy(perde, el('.yap', {}, tab, form)); const T = tabla(tab); let n = 0;
  const goster = () => { T.goster(f); isim(); }, isim = () => koy(yazi, el('h2', {}, f.ad || 'Adsız'), el('small', {}, `${IRKLAR.find((q) => q.id === f.irk).ad} ${SINIFLAR.find((q) => q.id === f.sinif).ad.toLocaleLowerCase('tr')}`));
  const alan = (ad, k, max, ipucu, uzun) => el('label', {}, el('span', {}, ad), el(uzun ? 'textarea' : 'input', { value: f[k], maxLength: max, placeholder: ipucu, rows: uzun ? 3 : undefined, oninput: (e) => { f[k] = e.target.value; if (k === 'ad') isim(); } }));
  const secim = (l, k, yaz, degis) => el('.izgara', {}, l.map((q) => el('button', { type: 'button', className: f[k] === q.id ? 'secili' : '', ariaPressed: String(f[k] === q.id), onclick: (e) => { f[k] = q.id; degis?.(q); for (const b of e.currentTarget.parentNode.children) { b.className = ''; b.ariaPressed = 'false'; } e.currentTarget.className = 'secili'; e.currentTarget.ariaPressed = 'true'; goster(); } }, el('b', {}, q.ad), ...yaz(q))));
  const nitAd = (k) => NITELIKLER.find((q) => q[0] === k)[1];
  const ADIM = [
    ['Adın ne, hangi soydansın?', () => [alan('Ad', 'ad', 24, 'Masadakiler sana ne diyecek?'), secim(IRKLAR, 'irk', (q) => [el('small', {}, q.soz), el('small', {}, Object.entries(q.bonus).map(([k, v]) => `${nitAd(k)} +${v}`).join(', '))])]],
    ['Neyle geçiniyorsun?', () => [secim(SINIFLAR, 'sinif', (q) => [el('small', {}, q.soz), el('small', {}, `${q.silah[0]}, zırh ${q.zirh}${q.buyu.length ? ', ' + q.buyu.map((b) => BUYULER[b].ad).join(', ') : ''}`)], (q) => { f.nitelik = hazirNitelik(q); })]],
    ['Nerede iyisin?', () => {
      const ir = IRKLAR.find((q) => q.id === f.irk), sn = SINIFLAR.find((q) => q.id === f.sinif), k = el('div', { stil: { display: 'grid', gap: '9px' } }), ciz = () => {
        const kalan = PUAN - Object.values(f.nitelik).reduce((a, v) => a + BEDEL[v], 0);
        koy(k, el('p', {}, `Kalan puan: ${kalan}. ${sn.ad} en çok ${nitAd(sn.ana)} kullanır, senin için dağıttım; istersen değiştir.`), NITELIKLER.map(([id, ad]) => { const v = f.nitelik[id], t = v + (ir.bonus[id] ?? 0); return el('.puan', {}, el('span', {}, ad), el('button', { type: 'button', disabled: v <= 8, ariaLabel: `${ad} azalt`, onclick: () => { f.nitelik[id]--; ciz(); } }, '−'), el('output', {}, String(t)), el('button', { type: 'button', disabled: v >= 15 || BEDEL[v + 1] - BEDEL[v] > kalan, ariaLabel: `${ad} artır`, onclick: () => { f.nitelik[id]++; ciz(); } }, '+'), el('small', {}, `zara ${isaretli(mod(t))}`)); }));
      }; ciz(); return [k];
    }],
    ['Bu dünyada kimin var?', () => [el('p', {}, 'Yazdıkların dünyaya yerleşir: köyün haritaya konur, dostun da hasmın da orada yaşar. Boş bırakabilirsin.'), alan('Memleketin', 'memleket', 28, 'Doğduğun yerin adı'), alan('Eski bir dostun', 'dost', 28, 'Seni görünce sevinecek biri'), alan('Hesabı kapanmamış biri', 'hasim', 28, 'Seni görünce sevinmeyecek biri'), el('label', {}, el('span', {}, 'Bir toplulukla bağın'), el('select', { onchange: (e) => { f.grup = e.target.value; } }, GRUPLAR.map(([v, ad]) => el('option', { value: v, selected: f.grup === v }, ad))))]],
    ['Seni yola çıkaran ne?', () => [el('fieldset.uc', {}, el('legend', {}, 'Seni anlatan üç söz'), ['eski korsan', 'borçlu', 'yılandan korkar'].map((ornek, i) => el('input', { value: f.etiketler[i], maxLength: 24, placeholder: ornek, ariaLabel: `${i + 1}. söz`, oninput: (e) => { f.etiketler[i] = e.target.value; } }))), alan('Geçmişin', 'gecmis', 400, 'Buraya kadar nasıl geldin?', true), alan('Ne istiyorsun?', 'amac', 160, 'Uğruna her şeyi yapacağın şey'), alan('Neden korkarsın?', 'korku', 120, 'Usta bunu bilecek'), alan('Dışarıdan nasıl görünürsün?', 'gorunus', 160, 'Yara izi, ses, yürüyüş')]],
  ];
  const ciz = () => {
    koy(bas, el('div', {}, el('small', {}, `${n + 1} / ${ADIM.length}`), el('h2', {}, ADIM[n][0])), n < 2 && el('button', { type: 'button', onclick: () => { f.tohum = kimlik(4); goster(); } }, 'Tipini değiştir')); koy(adim, ...ADIM[n][1]()); adim.scrollTop = 0;
    koy(alt, n || vazgec ? el('button.yalin', { type: 'button', onclick: () => { if (n) { n--; ciz(); } else { T.kapat(); vazgec(); } } }, 'Geri') : el('span'), el('button.ana', { type: 'submit' }, n === ADIM.length - 1 ? 'Masaya otur' : 'Devam')); if (n !== 1 && n !== 2 && innerWidth > 900) adim.querySelector('input')?.focus();
  };
  form.onsubmit = (e) => { e.preventDefault(); if (n === 0 && f.ad.trim().length < 2) return uyar('Önce bir ad yaz, en az iki harf.'); if (n < ADIM.length - 1) { n++; ciz(); } else bitti({ ...structuredClone(f), etiketler: f.etiketler.map((s) => s.trim()).filter(Boolean) }); };
  goster(); ciz(); return { kapat() { T.kapat(); } };
}
