// Dünya haritası: masanın üstünde altıgen maket. Yalnız bir şey değişince çizilir, boşta ekran kartını yormaz.
import * as THREE from 'three';
import { el, koy, kutuAc, $ } from './arac.js';
import { nesneModel, oyuncuModel } from './modeller/index.js';
import { YER_TURLERI, BIYOMLAR } from './ortak/katalog.mjs';
import { altigenUzak, komsuKareler, yolKareleri } from './ortak/altigen.mjs';
import { tohumlu } from './ortak/tohum.mjs';

const RENK = { ova: '#86a552', orman: '#4c7a43', dag: '#85827c', kar: '#dfe8ee', col: '#d9b46a', bataklik: '#5d7050', kul: '#6b625c', lav: '#8a3a22', kiyi: '#4d9bb5', kemik: '#c9ba98' };
const BOY = { ova: .3, orman: .38, dag: .85, kar: .6, col: .3, bataklik: .2, kul: .34, lav: .4, kiyi: .1, kemik: .4 };
const AGAC = { ova: ['mese', 'cali'], orman: ['cam', 'mese', 'cam'], dag: ['kayalik', 'sivri', 'kaya'], kar: ['karlicam', 'karlicam'], col: ['kaktus', 'kaya'], bataklik: ['sogut', 'kamis', 'olu'], kul: ['komuragac', 'olu'], lav: ['sivri', 'kaya'], kiyi: [], kemik: ['kaya', 'olu'] };
const YAPI = { koy: ['ev', 'ev'], kasaba: ['buyukev', 'ev', 'ev'], sehir: ['kale', 'buyukev', 'ev', 'kule'], han: ['han'], kale: ['kale'], tapinak: ['tapinak'], kule: ['kule'], kamp: ['cadir', 'cadir'], liman: ['iskele', 'ev'], maden: ['madenagzi'], mezarlik: ['olu'], harabe: ['harabekemer'], magara: ['magaraagzi'], taslar: ['sivri', 'sivri'] };
const YAPIBOY = { kale: 1, kule: .95, tapinak: .95, han: .95, buyukev: .95 };
const ONEM = { sehir: 6, kale: 5, kasaba: 5, liman: 4, han: 4, koy: 3, tapinak: 2, kule: 2, maden: 2, kamp: 2, harabe: 1, magara: 1, mezarlik: 1, taslar: 1 };
const TEHLIKE = ['Sakin', 'Tekin sayılır', 'Tehlikeli', 'Çok tehlikeli', 'Ölümcül', 'Dönen olmamış'];
const H = Math.sqrt(3) * .92, Z = 1.5 * .92, konum = (x, y) => [(x + (y & 1 ? .5 : 0)) * H, y * Z], sis = new THREE.Color('#8b8078');
const kucuk = (s) => s.toLocaleLowerCase('tr');
if (!document.querySelector('link[href="harita.css"]')) document.head.append(el('link', { rel: 'stylesheet', href: 'harita.css' }));

// Modelin parçaları tek kez üretilir, boyu 1 birime göre ölçülür
const depo = new Map();
function kalip(ad, yap) {
  if (!depo.has(ad)) {
    const m = yap(); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()), parca = [];
    m.traverse((n) => { if (n.isMesh) parca.push({ g: n.geometry, mat: n.material, m: n.matrixWorld.clone() }); }); depo.set(ad, { parca, boy: Math.max(b.y, b.x * .75) });
  }
  return depo.get(ad);
}

function maketKur(kap, { secildi, cizildi }) {
  const cizer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); cizer.shadowMap.enabled = true; cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); kap.append(cizer.domElement);
  const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(32, 1, .1, 200); sahne.background = new THREE.Color('#120d0b'); sahne.add(new THREE.HemisphereLight('#ffe9cf', '#4a352c', 1.5));
  const isik = new THREE.DirectionalLight('#ffe0b0', 3.2); isik.position.set(-9, 15, 5); isik.castShadow = true; isik.shadow.mapSize.set(2048, 2048); isik.shadow.normalBias = .03; sahne.add(isik);
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true, ...o });
  { const r = tohumlu('masa'); for (let i = 0; i < 20; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(80, .5, 1.94), mat(new THREE.Color('#4b2c1e').multiplyScalar(r.ara(.75, 1.1)))); k.position.set(0, -.27, -21 + i * 2); k.receiveShadow = true; sahne.add(k); } }
  const altigen = new THREE.CylinderGeometry(.97, .97, 1, 6).toNonIndexed(), puf = new THREE.IcosahedronGeometry(1, 1), tas = new THREE.OctahedronGeometry(.13, 0), halka = new THREE.TorusGeometry(.86, .055, 4, 6).rotateX(Math.PI / 2).rotateY(Math.PI / 6);
  const altMat = mat('#fff'), sisMat = mat('#cfc6bd', { roughness: 1 }), pirinc = mat('#f0c06a', { emissive: '#8a5a18' });
  const secHalka = new THREE.Mesh(halka, pirinc), benHalka = new THREE.Mesh(halka, mat('#fff3d6', { emissive: '#6d6248' })); sahne.add(secHalka, benHalka);
  let d = null, yer = new Map(), pus = new Map(), icerik = new Map(), sec = null, mx = 0, mz = 0, uzak = 1, ex = 13, ez = 8, sinir = null, istek = 0, oldu = false, uygun = null;
  const kume = new Map(), _m = new THREE.Matrix4(), _e = new THREE.Matrix4(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
  // Kümeler büyüdükçe yeniden kurulur, her çizimde yalnız matrisler yazılır
  const bas = (ad, g, mt) => { let k = kume.get(ad); if (!k) kume.set(ad, k = { g, mt, n: 0, m: null, renkli: false }); return k; };
  const ekle = (k, m, renk) => {
    if (!k.m || k.n >= k.m.instanceMatrix.count) { const b = new THREE.InstancedMesh(k.g, k.mt, Math.max(16, k.n * 2)); b.castShadow = b.receiveShadow = true; b.frustumCulled = false; if (k.m) { for (let i = 0; i < k.n; i++) { k.m.getMatrixAt(i, _e); b.setMatrixAt(i, _e); if (k.m.instanceColor) { k.m.getColorAt(i, _c); b.setColorAt(i, _c); } } sahne.remove(k.m); k.m.dispose(); } k.m = b; sahne.add(b); }
    k.m.setMatrixAt(k.n, m); if (renk) k.m.setColorAt(k.n, renk); k.n++;
  };
  // Bir karenin değişmeyen içeriği
  function kare(q, burada) {
    const ad = q.id + q.gidildi + burada + (burada ? d.oyuncular.map((p) => p.id).join() : ''); if (icerik.has(ad)) return icerik.get(ad);
    const r = tohumlu('h' + q.x + '|' + q.y), h = (BOY[q.biyom] ?? .3) + r.ara(0, .14), renk = new THREE.Color(RENK[q.biyom] ?? '#777').multiplyScalar(r.ara(.9, 1.08)), l = []; if (!q.gidildi) renk.lerp(sis, .45);
    const kon = (k, boy, x, z, don) => l.push({ k, b: boy / k.boy, x, z, don }), yap = YAPI[q.tur] ?? [], ag = AGAC[q.biyom] ?? [];
    yap.forEach((m, i) => { const a = i / yap.length * 6.28 + .6, u = yap.length > 1 ? .38 : 0, t = 1 + i % 2; kon(kalip(m + t, () => nesneModel(m, t)), YAPIBOY[m] ?? .62, Math.cos(a) * u - (burada ? .22 : 0), Math.sin(a) * u - (burada ? .2 : 0), r.ara(-.5, .5)); });
    const n = !ag.length ? 0 : burada ? 1 : yap.length ? 2 : q.biyom === 'orman' ? 7 : 3;
    for (let i = 0; i < n; i++) { const a = burada ? 3.6 : r() * 6.28, u = yap.length ? .7 : r.ara(.15, .68), m = r.sec(ag), t = r.tam(1, 3); kon(kalip(m + t, () => nesneModel(m, t)), q.biyom === 'dag' ? r.ara(.55, .95) : r.ara(.4, .66), Math.cos(a) * u, Math.sin(a) * u, a); }
    if (burada) d.oyuncular.forEach((p, i, o) => { const s = i - (o.length - 1) / 2; kon(kalip('@' + p.id, () => oyuncuModel(p)), .82, .12 + s * .3, .56 - Math.abs(s) * .1, -s * .15); });
    const c = { h, renk, l }; icerik.set(ad, c); return c;
  }
  const kenar = (x, z) => { const u = Math.hypot(x / ex, z / ez); return u > 1 ? 0 : Math.min(1, (1 - u) * 7); };
  function doldur() {
    for (const k of kume.values()) k.n = 0; secHalka.visible = benHalka.visible = false;
    const y0 = Math.floor((mz - ez) / Z), y1 = Math.ceil((mz + ez) / Z), x0 = Math.floor((mx - ex) / H) - 1, x1 = Math.ceil((mx + ex) / H);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const [kx, kz] = konum(x, y), px = kx - mx, pz = kz - mz, e = kenar(px, pz); if (e < .05) continue; const q = yer.get(x + ',' + y);
      if (!q) {                                            // bilinenin çevresi bulutla çevrili, uzaklaştıkça seyrelir
        const s = pus.get(x + ',' + y); if (!s) continue;
        const r = tohumlu('b' + x + '|' + y), k = bas('sis', puf, sisMat);
        for (let i = 0; i < 5 - s; i++) { const b = e * [0, .95, .72, .42][s]; _p.set(px + r.ara(-.5, .5), .34 * b + r.ara(0, .1), pz + r.ara(-.42, .42)); _s.set(r.ara(.45, .75), r.ara(.2, .36), r.ara(.42, .62)).multiplyScalar(b); ekle(k, _m.compose(_p, _q.setFromAxisAngle(_y, r() * 6), _s)); }
        continue;
      }
      const burada = q.id === d.yer.id, c = kare(q, burada);
      ekle(bas('alt', altigen, altMat), _m.compose(_p.set(px, c.h * e / 2, pz), _q.identity(), _s.set(.92 * e, c.h * e, .92 * e)), c.renk);
      for (const n of c.l) { _e.compose(_p.set(px + n.x * e, c.h * e, pz + n.z * e), _q.setFromAxisAngle(_y, n.don), _s.setScalar(n.b * e)); n.k.parca.forEach((p, i) => ekle(bas(p.g.uuid + i, p.g, p.mat), _m.multiplyMatrices(_e, p.m))); }
      const hal = sec?.id === q.id ? secHalka : burada ? benHalka : null; if (hal) { hal.visible = true; hal.position.set(px, c.h * e + .03, pz); hal.scale.setScalar(e); }
    }
    if (sec && sec.id !== d.yer.id) { const yol = yolKareleri(d.yer, sec); let on = d.yer; for (const n of yol) { for (const t of [.35, .68, 1]) { if (t === 1 && n === yol.at(-1)) continue; const [ax, az] = konum(on.x, on.y), [bx, bz] = konum(n.x, n.y), x = ax + (bx - ax) * t - mx, z = az + (bz - az) * t - mz, e = kenar(x, z), yq = yer.get((t < .5 ? on : n).x + ',' + (t < .5 ? on : n).y); if (e > .05) ekle(bas('iz', tas, pirinc), _m.compose(_p.set(x, (yq ? kare(yq, yq.id === d.yer.id).h : 1) + .2, z), _q.identity(), _s.setScalar(e))); } on = n; } }
    for (const k of kume.values()) if (k.m) { k.m.count = k.n; k.m.visible = k.n > 0; k.m.instanceMatrix.needsUpdate = true; if (k.m.instanceColor) k.m.instanceColor.needsUpdate = true; }
  }
  const iste = () => { if (!istek && !oldu) istek = requestAnimationFrame(() => { istek = 0; ciz(); }); };
  function boyutla() {
    const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; cizer.setSize(w, h, false); kam.aspect = w / h; if (uygun) { uzak = Math.min(1.2, Math.max(.5, uygun[0] / (6 * kam.aspect), uygun[1] / 6.2)); uygun = null; } kam.position.set(0, 19 * uzak, 15.5 * uzak); kam.lookAt(0, 0, .5 * uzak); kam.updateProjectionMatrix();
    ex = Math.min(13.4, 6.9 * kam.aspect) * uzak; ez = 7.4 * uzak; Object.assign(isik.shadow.camera, { left: -ex - 2, right: ex + 2, top: ez + 4, bottom: -ez - 4 }); isik.shadow.camera.updateProjectionMatrix(); iste();
  }
  function ciz() { if (oldu || !d || !kap.clientWidth) return; doldur(); cizer.render(sahne, kam); cizildi(); }
  const ekranda = (x, y, h, on = 0) => { const [kx, kz] = konum(x, y), e = kenar(kx - mx, kz - mz); if (e < .5) return null; const v = new THREE.Vector3(kx - mx, h, kz - mz + on).project(kam); return [(v.x + 1) / 2 * kap.clientWidth, (1 - v.y) / 2 * kap.clientHeight]; };
  // ---- sürükle, yakınlaş, tıkla ----
  const isin = new THREE.Raycaster(), yuzey = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.35), fare = new THREE.Vector2();
  const zemin = (e) => { const b = cizer.domElement.getBoundingClientRect(); fare.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); isin.setFromCamera(fare, kam); return isin.ray.intersectPlane(yuzey, new THREE.Vector3()); };
  const altta = (e) => { const v = zemin(e); if (!v) return null; let en = null, u = 1; const wy = Math.round((v.z + mz) / Z); for (let y = wy - 1; y <= wy + 1; y++) for (let x = Math.floor((v.x + mx) / H) - 1; x <= (v.x + mx) / H + 1; x++) { const [kx, kz] = konum(x, y), k = Math.hypot(kx - mx - v.x, kz - mz - v.z); if (k < u && yer.has(x + ',' + y)) { u = k; en = yer.get(x + ',' + y); } } return en; };
  const git = (x, z) => { mx = Math.min(sinir.x1, Math.max(sinir.x0, x)); mz = Math.min(sinir.z1, Math.max(sinir.z0, z)); iste(); }, yakin = (k) => { uzak = Math.min(1.45, Math.max(.5, uzak * k)); boyutla(); };
  const c = cizer.domElement, parmak = new Map(); let tut = null, aci = 0;
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); parmak.set(e.pointerId, e); tut = { v: zemin(e), x: mx, z: mz, ex: e.clientX, ey: e.clientY, surdu: parmak.size > 1 }; aci = 0; };
  c.onpointermove = (e) => {
    if (!parmak.has(e.pointerId)) { c.style.cursor = altta(e) ? 'pointer' : 'grab'; return; } parmak.set(e.pointerId, e);
    if (parmak.size === 2) { const [a, b] = [...parmak.values()], u = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (aci) yakin(aci / u); aci = u; tut.surdu = true; return; }
    if (!tut.surdu && Math.hypot(e.clientX - tut.ex, e.clientY - tut.ey) < 6) return; tut.surdu = true; c.style.cursor = 'grabbing'; const v = zemin(e); if (v && tut.v) git(tut.x + tut.v.x - v.x, tut.z + tut.v.z - v.z);
  };
  c.onpointerup = (e) => { parmak.delete(e.pointerId); if (tut && !tut.surdu && !parmak.size) { const q = altta(e); if (q) secildi(q); } if (!parmak.size) tut = null; }; c.onpointercancel = (e) => { parmak.delete(e.pointerId); tut = null; };
  c.addEventListener('wheel', (e) => { e.preventDefault(); yakin(e.deltaY > 0 ? 1.12 : 1 / 1.12); }, { passive: false });
  const goz = new ResizeObserver(boyutla); goz.observe(kap);
  return {
    veri(v, ilk) { d = v; yer = new Map(v.harita.map((q) => [q.x + ',' + q.y, q])); const n = v.harita.map((q) => konum(q.x, q.y)); sinir = { x0: Math.min(...n.map((q) => q[0])), x1: Math.max(...n.map((q) => q[0])), z0: Math.min(...n.map((q) => q[1])), z1: Math.max(...n.map((q) => q[1])) }; if (ilk) [mx, mz] = konum(v.yer.x, v.yer.y); 
      pus = new Map(); let uc = v.harita; for (let s = 1; s < 4; s++) { const yeni = []; for (const n of uc) for (const u of komsuKareler(n.x, n.y)) { const k = u.x + ',' + u.y; if (!yer.has(k) && !pus.has(k)) { pus.set(k, s); yeni.push(u); } } uc = yeni; }
      if (ilk) { let gx = 2, gz = 2; for (const q of v.harita) if (altigenUzak(q, v.yer) < 6) { const [x, z] = konum(q.x, q.y); gx = Math.max(gx, Math.abs(x - mx)); gz = Math.max(gz, Math.abs(z - mz)); } uygun = [gx + 2.2, gz + 1.9]; }
      boyutla(); },
    tikla: secildi, sec(q) { sec = q; iste(); }, merkez(q) { git(...konum(q.x, q.y)); }, yakin, uzakta: () => { const [x, z] = konum(d.yer.x, d.yer.y); return Math.hypot(x - mx, z - mz) > 1; },
    kareler: () => [...yer.values()], ekranda, boy: (q) => kare(q, q.id === d.yer.id).h, bilgi: () => ({ cagri: cizer.info.render.calls, ucgen: cizer.info.render.triangles }), ciz,
    kapat() { oldu = true; cancelAnimationFrame(istek); goz.disconnect(); for (const k of kume.values()) k.m?.dispose(); for (const [ad, k] of depo) if (ad[0] === '@') { k.parca.forEach((p) => p.g.dispose()); depo.delete(ad); } cizer.dispose(); cizer.forceContextLoss(); },
  };
}

let acik = null;
export const haritaYenile = (d) => acik?.(d);
export const haritaAcikMi = () => !!acik;
export function haritaAc(d, { git, benimVar, isaretle, hedef }) {
  let sekme = 'harita', sec = d.harita.find((q) => q.id === hedef) ?? null; const kap = el('.maket'), adlar = el('.adlar', { ariaHidden: 'true' }), bilgi = el('.yerbilgi'), don = el('button.donus', { onclick: () => M.merkez(d.yer) }, 'Bulunduğumuz yere dön'), dunya = el('.dunyada'), etiket = new Map();
  const bayraklar = el('.bayraklar'), bayrak = new Map(); let taslak = null; // taslak: yazılmakta olan not {id, metin}
  const duyulan = new Map(), duyulanlar = (id) => (d.soylentiler ?? []).filter((s) => s.hedef === id && s.durum !== 'bitti');
  // Söylenti hedefi: konuşma balonu. Biçimiyle tanınır, renge bağlı değil
  function duyulanKoy(kutular) {
    const var_ = new Set();
    for (const q of d.harita) {
      const sayi = duyulanlar(q.id).length, n = sayi && M.ekranda(q.x, q.y, M.boy(q)); if (!n) continue; var_.add(q.id);
      let e = duyulan.get(q.id); if (!e) { e = el('span', {}, el('b')); duyulan.set(q.id, e); bayraklar.append(e); }
      e.firstChild.textContent = sayi > 1 ? `… ${sayi}` : '…'; e.className = 'duyulan'; e.style.display = '';
      const x = n[0] - e.offsetWidth - 3, y = n[1] - 34; e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; kutular.push([x, y, x + e.offsetWidth, y + e.offsetHeight]);
    }
    for (const [id, e] of duyulan) if (!var_.has(id)) e.style.display = 'none';
  }
  // Adlar önem sırasıyla konur, öncekinin üstüne binecek olan gizlenir
  function bayraklariKoy() {
    const var_ = new Set(), kutular = [];
    for (const q of d.harita) {
      if (!q.isaret) continue; const n = M.ekranda(q.x, q.y, M.boy(q)); if (!n) continue; var_.add(q.id);
      let e = bayrak.get(q.id); if (!e) { e = el('span', {}, el('b')); bayrak.set(q.id, e); bayraklar.append(e); }
      if (e.firstChild.textContent !== q.isaret) e.firstChild.textContent = q.isaret;
      e.style.transform = `translate(${(n[0] - 1).toFixed(1)}px, ${(n[1] - 24).toFixed(1)}px)`;
      e.style.display = ''; kutular.push([n[0] - 1, n[1] - 24, n[0] - 1 + e.offsetWidth, n[1] - 24 + e.offsetHeight]); // adlar bayrağın üstüne binmesin
    }
    for (const [id, e] of bayrak) e.style.display = var_.has(id) ? '' : 'none';
    duyulanKoy(kutular);
    return kutular;
  }
  function notKutusu() {
    if (!sec) return null; if (!isaretle || !benimVar) return sec.isaret ? el('p', {}, `Not: ${sec.isaret}`) : null;
    const id = sec.id, giris = el('input', { value: taslak?.id === id ? taslak.metin : sec.isaret ?? '', maxLength: 40, placeholder: 'Buraya bir not bırak', ariaLabel: 'Harita notu', oninput: (e) => { taslak = { id, metin: e.target.value }; } });
    const yolla = (m) => { taslak = null; isaretle(id, m); };
    return el('form.not', { autocomplete: 'off', onsubmit: (e) => { e.preventDefault(); yolla(giris.value.trim()); } }, giris, el('button', { type: 'submit' }, sec.isaret ? 'Notu değiştir' : 'Not koy'), sec.isaret && el('button.yalin', { type: 'button', onclick: () => yolla('') }, 'Sil'));
  }
  function adlariKoy() {
    const dolu = bayraklariKoy(), gor = new Set(), w = kap.clientWidth, hh = kap.clientHeight, puan = (q) => (q.id === sec?.id ? 100 : 0) + (duyulanlar(q.id).length ? 20 : 0) + (q.id === d.yer.id ? 50 : 0) + (ONEM[q.tur] ?? 0) + (q.gidildi ? .5 : 0);
    for (const q of d.harita.filter((n) => puan(n) >= 1).sort((a, b) => puan(b) - puan(a) || altigenUzak(a, d.yer) - altigenUzak(b, d.yer))) {
      const oz = q.id === sec?.id || q.id === d.yer.id, [kx, ky] = M.ekranda(q.x, q.y, M.boy(q)) ?? []; if (kx === undefined) continue;
      let e = etiket.get(q.id); if (!e) { e = el('span', {}, q.ad); etiket.set(q.id, e); adlar.append(e); e._w = e.offsetWidth; e._h = e.offsetHeight; }
      const [ax, ay] = M.ekranda(q.x, q.y, 0, .8), y = ay - 6, x = Math.min(w - e._w / 2 - 6, Math.max(e._w / 2 + 6, ax)), k = [x - e._w / 2 - 4, y - 1, x + e._w / 2 + 4, y + e._h + 1];
      if (k[3] > hh || (!oz && dolu.some((n) => k[0] < n[2] && k[2] > n[0] && k[1] < n[3] && k[3] > n[1]))) continue;
      dolu.push(k); gor.add(q.id); e.className = q.id === sec?.id ? 'secili' : q.id === d.yer.id ? 'burada' : q.gidildi ? '' : 'uzak'; e.style.transform = `translate(${(x - e._w / 2).toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    for (const [id, e] of etiket) e.style.visibility = gor.has(id) ? 'visible' : 'hidden'; don.style.visibility = M.uzakta() ? 'visible' : 'hidden';
  }
  function bilgiCiz() {
    const uz = sec && altigenUzak(sec, d.yer), engel = !benimVar ? 'Bu masada karakterin yok.' : d.savas ? 'Dövüş bitmeden yola çıkılmaz.' : Object.values(d.tur?.hamle ?? {}).some((h) => h.durum !== 'pas') ? 'Önce yazılan hamleler işlensin.' : d.mesgul ? 'Usta anlatıyor, birazdan çıkarsınız.' : '';
    const yazi = document.activeElement, odakta = bilgi.contains(yazi) && yazi.tagName === 'INPUT', imlec = odakta ? yazi.selectionStart : 0;
    koy(bilgi, sec ? [el('h3', {}, sec.ad), el('p', {}, `${YER_TURLERI[sec.tur]?.ad ?? 'Yer'}, ${kucuk(BIYOMLAR[sec.biyom]?.ad ?? 'bilinmeyen diyar')}. ${sec.bolge}.`), el('p', {}, `${TEHLIKE[Math.min(5, sec.tehdit)]}. ${sec.gidildi ? 'Buraya gittiniz.' : 'Henüz gitmediniz.'}`), uz ? [el('p', {}, `Yol ${uz * 4} saat.`), el('button.ana', { disabled: !!engel, onclick: () => { git(sec.id); $('#kutu').close(); } }, 'Yola çık'), engel && el('small', {}, engel)] : el('p', {}, 'Şu an buradasınız.'), duyulanlar(sec.id).map((s) => el('p.duyulansoz', {}, `Duyduğunuz: ${s.metin}`)), notKutusu()] : [el('p', {}, 'Gitmek istediğin yere tıkla. Sürükle, tekerlekle yakınlaş.'), el('small', {}, 'Bulutların altını kimse bilmiyor. Yaklaştıkça ya da birinden duydukça açılır.')]);
    const g = odakta && bilgi.querySelector('input'); if (g) { g.focus(); g.setSelectionRange(imlec, imlec); }
  }
  const dunyaCiz = () => koy(dunya, el('.saatler', {}, d.gruplar.map((g) => el('div', {}, el('h3', {}, g.ad), el('small', {}, `${g.amac}. Size karşı: ${g.tavir}.`), g.hedef && el('small', { stil: { display: 'block' } }, `Şu an: ${g.hedef}`), el('.kademe', { title: `${g.saat} / ${g.boy}` }, Array.from({ length: g.boy }, (_, i) => el('i', { stil: i < g.saat ? { background: g.renk } : {} })))))), el('h3', { stil: { margin: '18px 0 6px' } }, 'Kulağa gelenler'), d.haberler.length ? el('ul.duz', { stil: { maxWidth: '760px' } }, d.haberler.map((h) => el('li', {}, el('small', {}, `${h.gun}. gün  `), h.metin))) : el('p', {}, 'Buraya henüz bir haber ulaşmadı.'));
  const harita = el('.harita', {}, kap, adlar, bayraklar, bilgi, don), sekmeler = el('.sekme', { stil: { marginBottom: '12px' } });
  const sekmeCiz = () => { koy(sekmeler, [['harita', 'Harita'], ['dunya', 'Dünyada olanlar']].map(([id, ad]) => el('button', { className: sekme === id ? 'secili' : '', onclick: () => { sekme = id; sekmeCiz(); } }, ad))); harita.hidden = sekme !== 'harita'; dunya.hidden = sekme !== 'dunya'; };
  const k = kutuAc('Bilinen dünya', sekmeler, harita, dunya); k.classList.add('genis');
  const M = maketKur(kap, { cizildi: adlariKoy, secildi: (q) => { sec = q; M.sec(q); bilgiCiz(); } });
  M.veri(d, true); if (sec) { M.sec(sec); M.merkez(sec); } bilgiCiz(); dunyaCiz(); sekmeCiz(); window.__harita = M;
  acik = (v) => { const tasindi = v.yer.id !== d.yer.id; d = v; if (sec) sec = v.harita.find((q) => q.id === sec.id) ?? null; M.veri(v, tasindi); M.sec(sec); bilgiCiz(); dunyaCiz(); };
  k.addEventListener('close', () => { acik = null; M.kapat(); k.classList.remove('genis'); delete window.__harita; }, { once: true });
}
