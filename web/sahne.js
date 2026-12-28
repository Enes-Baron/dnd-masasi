// Masa ve üstündeki dünya. Durumu alır, çizer, olayları oynatır; kurala karışmaz.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Kalip, MAT, karis, koyu, acik, TAU } from './modeller/kalip.js';
import { rolModel, oyuncuModel, yaratikModel, nesneModel } from './modeller/index.js';
import { zarYap, zarKonum, ZAR_SURE, yuzDonusu, ZAR_R } from './modeller/zar.js';
import { tohumlu, gurultu } from './ortak/tohum.mjs';
import { bolgeler } from './ortak/bolge.mjs';

export const RENKLER = ['#d9a441', '#5fa8c4', '#c9604a', '#7fb069', '#a784c9', '#d98cab'];
const AX = 9.7, AZ = 6.75;       // arazinin yarı eksenleri
const ZEMIN = {                  // üst renkler, toprak kesiti, su
  ova: [['#7fa556', '#8fb35f', '#6f9850'], '#7a5a3e'], orman: [['#587f45', '#4d7440', '#6a8c4c'], '#5e4632'], dag: [['#8b8d86', '#7d8078', '#93a07c'], '#5d5a58'],
  kar: [['#e6edf2', '#d6e2ec', '#f2f5f7'], '#7f8894'], col: [['#dcb676', '#d2a864', '#e6c58a'], '#a9764a'], bataklik: [['#5f6c43', '#54613f', '#6d7549'], '#463c2e'],
  kul: [['#6d6660', '#7a7169', '#5f5955'], '#3d3431'], lav: [['#4a4044', '#554a4c', '#3f363b'], '#2c2325'], kiyi: [['#e2cd97', '#d8c088', '#a9b96c'], '#b08f5c'],
  kemik: [['#cdbf9f', '#bfae8c', '#d8ccb0'], '#8a7657'], magara: [['#57546a', '#4c4a5e', '#625f74'], '#35323f'], harabe: [['#8d9470', '#7f8767', '#a39f84'], '#645a47'],
};
const SU = { kiyi: '#3f93ad', liman: '#3f86a6', bataklik: '#4c6a52', lav: '#ff6a1c' };
const yumusak = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cik = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

// Saate göre ışık: [güneş rengi, güç, dolgu rengi, güç]
const ISIKLAR = [[0, '#9db2ea', 2.1, '#8492c4', 1.5], [5, '#b4b2dc', 2.2, '#8f96bc', 1.45], [7, '#ffc79a', 2.7, '#a9a4b8', 1.15], [11, '#fff0da', 3.4, '#bcc6d6', 1.25], [16, '#ffe9c4', 3.4, '#b9bfcc', 1.2], [19, '#ffa566', 2.9, '#a08cae', 1.1], [21, '#a3b2e6', 2.2, '#8a90c0', 1.5], [24, '#9db2ea', 2.1, '#8492c4', 1.5]];

export async function sahneKur(kap, { tiklandi = () => {}, uzerinde = () => {} } = {}) {
  const sorgu = new URLSearchParams(location.search), tuval = document.createElement('canvas'); kap.append(tuval);
  const cizer = new THREE.WebGLRenderer({ canvas: tuval, antialias: false, powerPreference: 'high-performance' });
  cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFShadowMap; cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.toneMappingExposure = 1.02;
  const sahne = new THREE.Scene(); sahne.background = new THREE.Color('#1a1413'); sahne.fog = new THREE.Fog('#1a1413', 19, 40);
  const kamera = new THREE.PerspectiveCamera(36, 1, .5, 80);
  const gunes = new THREE.DirectionalLight('#fff', 3); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -.0004; gunes.shadow.normalBias = .035; gunes.shadow.radius = 3;
  Object.assign(gunes.shadow.camera, { left: -12.5, right: 12.5, top: 9.5, bottom: -9.5, near: 2, far: 34 }); gunes.position.set(-8, 14, 7);
  const dolgu = new THREE.HemisphereLight('#fff', '#5c524c', 1); sahne.add(gunes, gunes.target, dolgu);
  const mumIsik = new THREE.PointLight('#ff9a4a', 0, 9, 2); mumIsik.position.set(-10.6, 1.9, 3.2); sahne.add(mumIsik);
  const yerIsik = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffa04c', 0, 7, 2); sahne.add(l); return l; });

  // ---- post ----
  const hedef = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: +(sorgu.get('ms') ?? 4) }), kompoz = new EffectComposer(cizer, hedef);
  const parlama = new UnrealBloomPass(new THREE.Vector2(4, 4), .32, .35, 1); kompoz.addPass(new RenderPass(sahne, kamera)); kompoz.addPass(parlama); kompoz.addPass(new OutputPass());
  const postsuz = sorgu.has('nopost');
  cizer.info.autoReset = false; gunes.shadow.autoUpdate = false;   // gölge yalnız kımıldayan varken her karede, dururken dört karede bir
  let goruntu = 'yuksek', kareNo = 0, hareket = true;

  odaKur(sahne);

  // ---- arazi ----
  let arazi = null, yukseklik = () => 0;
  function araziKur(yer) {
    if (arazi) { sahne.remove(arazi); arazi.traverse((m) => m.geometry?.dispose()); }
    arazi = new THREE.Group(); const toh = 'a' + yer.id + yer.ad, [renk, kesit] = ZEMIN[yer.biyom] ?? ZEMIN.ova, su = yer.tur === 'liman' ? SU.liman : SU[yer.biyom], r = tohumlu(toh);
    const halka = su && yer.biyom !== 'bataklik', golcuk = yer.biyom === 'bataklik' || yer.biyom === 'lav', sehirli = ['kasaba', 'sehir', 'kale', 'tapinak'].includes(yer.tur), yol = ['koy', 'han', 'kamp', 'liman', 'maden', 'yaban'].includes(yer.tur);
    const yolEgim = r.ara(-.35, .35);
    yukseklik = (x, z) => {
      const ro = Math.hypot(x / AX, z / AZ), ic = yumusak(.42, .8, ro); let y = (gurultu(toh, x * .42 + 40, z * .42 + 40) - .42) * .62 * ic;
      if (yer.biyom === 'dag' || yer.biyom === 'magara') y += ic * .16;
      if (halka || golcuk) y = Math.max(-.07, y);
      if (halka) y -= yumusak(.88, 1, ro + (gurultu(toh + 's', x * .5, z * .5) - .5) * .14) * .85;
      if (golcuk) y -= yumusak(.6, .74, gurultu(toh + 'g', x * .38, z * .38)) * yumusak(.5, .72, ro) * .6;
      return y;
    };
    const N = 24, nok = [[0, 0]], bas = [0];
    for (let i = 1; i <= N; i++) { bas.push(nok.length); for (let j = 0; j < i * 6; j++) { const a = j / (i * 6) * TAU + (i % 2) * .02, q = i === N ? 1 : i / N + (r() - .5) * .018, b = a + (i === N ? 0 : (r() - .5) * .35 / i); nok.push([Math.cos(b) * q * AX, Math.sin(b) * q * AZ]); } }
    const u = [], ekle = (a, b, c) => u.push(a, b, c);
    for (let i = 1; i <= N; i++) for (let s = 0; s < 6; s++) for (let j = 0; j < i; j++) {
      const d = (q) => bas[i] + (s * i + q) % (i * 6), m = (q) => (i === 1 ? 0 : bas[i - 1] + (s * (i - 1) + q) % ((i - 1) * 6));
      ekle(d(j), m(j), d(j + 1)); if (j < i - 1) ekle(m(j), m(j + 1), d(j + 1));
    }
    const P = [], C = [], I = [], c = new THREE.Color(), yaz = (x, y, z, h, isi = 0) => { P.push(x, y, z); c.set(h); C.push(c.r, c.g, c.b); I.push(isi); };
    for (let i = 0; i < u.length; i += 3) {
      const t = [0, 1, 2].map((j) => nok[u[i + j]]), x = (t[0][0] + t[1][0] + t[2][0]) / 3, z = (t[0][1] + t[1][1] + t[2][1]) / 3, g = gurultu(toh + 'r', x * .3 + 9, z * .3 + 9);
      let h = karis(karis(renk[1], renk[0], yumusak(.25, .5, g)), renk[2], yumusak(.5, .75, g) * .9); h = karis(h, '#000000', r() * .06); let isi = 0;  const y = yukseklik(x, z);
      if (sehirli && Math.hypot(x / 6.4, (z + .4) / 4.3) < 1 + (g - .5) * .35) h = karis(yer.biyom === 'kar' ? '#c3cad2' : '#a99c89', r.sans(.5) ? '#8d8375' : '#b9ac97', r() * .8);
      else if (yol) h = karis(h, yer.biyom === 'kar' ? '#b7b9bd' : acik(kesit, .12), .62 * (1 - yumusak(.55, 1.55, Math.abs(x - Math.sin(z * .45 + yolEgim * 5) - z * yolEgim) + (g - .5) * .9 + (r() - .5) * .3)));
      if (halka && y < -.1) h = yer.biyom === 'lav' ? '#241a1c' : karis('#cdb98a', '#7d8f7a', Math.min(1, -y));
      if (golcuk && y < -.12) h = yer.biyom === 'lav' ? '#241a1c' : '#39402c';
      for (const [a, b] of t) yaz(a, yukseklik(a, b), b, h, isi);
    }
    const K = N * 6, dip = -.62;                       // kesit: üstte toprak, altta taş
    for (let j = 0; j < K; j++) {
      const [ax, az] = nok[bas[N] + j], [bx, bz] = nok[bas[N] + (j + 1) % K], ay = yukseklik(ax, az), by = yukseklik(bx, bz), o = -.34 + (j % 3) * .03;
      for (const [y0a, y0b, y1, h] of [[ay, by, o, kesit], [o, o, dip, koyu(kesit, .35)]]) { const q = karis(h, '#000000', r() * .1); for (const [x, y, z] of [[ax, y0a, az], [bx, y0b, bz], [bx, y1, bz], [ax, y0a, az], [bx, y1, bz], [ax, y1, az]]) yaz(x, y, z, q); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('isi', new THREE.Float32BufferAttribute(I, 1)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, MAT); m.receiveShadow = true; arazi.add(m);
    if (su) {
      const w = new THREE.RingGeometry(.02, 1, 60, 16).toNonIndexed(), wp = w.attributes.position, wc = new Float32Array(wp.count * 3), lav = yer.biyom === 'lav'; w.rotateX(-Math.PI / 2); w.scale(AX * .994, 1, AZ * .994);
      for (let i = 0; i < wp.count; i += 3) { const x = (wp.getX(i) + wp.getX(i + 1) + wp.getX(i + 2)) / 3, z = (wp.getZ(i) + wp.getZ(i + 1) + wp.getZ(i + 2)) / 3, q = gurultu(toh + 'w', x * .8, z * .8) + (r() - .5) * .18; c.set(lav ? (q < .5 ? karis('#b5270c', '#ff5a14', Math.max(0, q * 2)) : karis('#ff5a14', '#ffb347', Math.min(1, (q - .5) * 2.2))) : karis(koyu(su, .16), acik(su, .14), Math.min(1, Math.max(0, q)))); for (let j = 0; j < 3; j++) wc.set([c.r, c.g, c.b], (i + j) * 3); }
      w.setAttribute('color', new THREE.BufferAttribute(wc, 3));
      const sm = new THREE.Mesh(w, lav ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .1, transparent: true, opacity: .84 })); sm.position.y = golcuk && !halka ? -.17 : -.2; sm.receiveShadow = true; arazi.add(sm);
    }
    sahne.add(arazi);
  }

  // ---- hava: kar, kül, kor, ateş böceği ----
  const HAVA = { kar: ['#ffffff', 120, -1, .05], kul: ['#a59a92', 70, -1, .04], lav: ['#ff8a3a', 60, 1, .035], orman: ['#e6f08a', 26, 0, .035], bataklik: ['#b8f07a', 30, 0, .035], magara: ['#8fd8ff', 34, 0, .035], kemik: ['#d9cdb0', 40, -1, .035] };
  let hava = null; const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
  function havaKur(yer) {
    if (hava) { sahne.remove(hava.m); hava.m.geometry.dispose(); hava.m.material.dispose(); hava = null; }
    const a = HAVA[yer.biyom]; if (!a) return; const r = tohumlu('h' + yer.id), n = a[1];
    const parlak = ['lav', 'orman', 'bataklik', 'magara'].includes(yer.biyom), m = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(a[3], 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(a[0]).multiplyScalar(parlak ? 1.7 : .9) }), n); m.frustumCulled = false;
    hava = { m, yon: a[2], d: Array.from({ length: n }, () => { const u = r() * TAU, q = Math.sqrt(r()) * .95; return [Math.cos(u) * q * AX, Math.sin(u) * q * AZ, r() * 5, r.ara(.25, .6), r() * 9]; }) }; sahne.add(m);
  }
  function havaOynat(T) {
    if (!hava) return;
    hava.d.forEach(([x, z, y, h, f], i) => {
      const Y = hava.yon ? ((((y + hava.yon * T * h) % 5) + 5) % 5) : .5 + y * .3 + Math.sin(T * h + f) * .3; _p.set(x + Math.sin(T * h * .8 + f) * .35, Y + .05, z + Math.cos(T * h * .6 + f) * .3);
      const s = hava.yon ? Math.min(1, Y * 2, (5 - Y) * 2) : .35 + .65 * Math.max(0, Math.sin(T * h * 2 + f * 3)); hava.m.setMatrixAt(i, _m.compose(_p, _q.setFromEuler(_e.set(T * h + f, f, T * h)), _s.setScalar(Math.max(.001, s))));
    }); hava.m.instanceMatrix.needsUpdate = true;
  }

  // ---- alevler ----
  const alevGeo = new THREE.ConeGeometry(1, 1, 5).translate(0, .5, 0), alevler = [];
  const alevMat = ['#ff6a1c', '#ffa03a', '#ffe08a'].map((c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.25 + i * .25) }));
  function alevYap(x, y, z, o, ust = sahne) { const g = new THREE.Group(); g.position.set(x, y, z); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(alevGeo, alevMat[i % 3]); m.userData.s = i; g.add(m); } g.scale.setScalar(o); ust.add(g); return g; }
  function alevOynat(g, T, f) { g.children.forEach((m, i) => { const a = i / 6 * TAU + f, d = i === 2 ? 0 : .13, n = .5 + .5 * Math.sin(T * (7 + i * 1.3) + i * 2.1 + f); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.scale.set(.13 + n * .03, .36 + n * .3 + (i === 2 ? .25 : 0), .13 + n * .03); m.rotation.set(Math.sin(T * 5 + i) * .14, a, Math.cos(T * 4 + i) * .14); }); }
  const mumAlev = alevYap(-10.6, 1.42, 3.2, .42);

  // ---- nesneler ----
  const nesneler = new Map();
  function nesneKoy(n, t0) {
    const m = nesneModel(n.model, n.tohum, n.renk ?? null); m.castShadow = m.receiveShadow = true;
    const g = new THREE.Group(); g.add(m); g.position.set(n.x, yukseklik(n.x, n.z) - .03, n.z); g.rotation.y = n.don; g.scale.setScalar(n.olcek); sahne.add(g);
    const o = { g, n, t0, alev: null }; if (n.model === 'ates') o.alev = alevYap(0, .1, 0, 1, g); nesneler.set(n.id, o);
  }
  function nesneSil(id) { const o = nesneler.get(id); sahne.remove(o.g); o.g.traverse((m) => m.geometry && m.geometry !== alevGeo && m.geometry.dispose()); nesneler.delete(id); }

  // ---- figürler ----
  const figurler = new Map(), taban = new THREE.CylinderGeometry(.5, .56, .1, 10), kenar = new THREE.TorusGeometry(.52, .035, 5, 24).rotateX(Math.PI / 2), tabanMat = new THREE.MeshStandardMaterial({ color: '#2c211d', roughness: .6, flatShading: true });
  const secHalka = new THREE.Mesh(new THREE.TorusGeometry(1, .04, 4, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(1.3) })); secHalka.visible = false; sahne.add(secHalka);
  function figurKoy(id, tip, veri, yap, renk, t0) {
    const m = yap(), en = Math.min(1.7, Math.max(.44, m.userData.en * .82)), g = new THREE.Group(), ic = new THREE.Group();
    m.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); m.position.y = .09;
    const t = new THREE.Mesh(taban, tabanMat), k = new THREE.Mesh(kenar, new THREE.MeshStandardMaterial({ color: renk, roughness: .45 })); t.scale.set(en * 2, 1, en * 2); t.position.y = .05; k.scale.set(en * 2, 1, en * 2); k.position.y = .07; t.receiveShadow = t.castShadow = true;
    ic.add(m, t, k); g.add(ic); sahne.add(g);
    const f = { id, tip, veri, g, ic, m, parca: m.userData.parca, boy: m.userData.boy, en, f: tohumlu(id)() * 20, t0, k: { x: 0, z: 0 }, eski: null, tk: -9, efekt: [], don: tip === 'o' ? Math.PI : 0, can: veri.can, yer: Math.min(.55, en * .55) }; g.traverse((q) => { q.userData.fid = id; }); figurler.set(id, f); return f;
  }
  function figurSil(id) { const f = figurler.get(id); sahne.remove(f.g); f.g.traverse((q) => { if (q.isMesh && q.geometry !== taban && q.geometry !== kenar) q.geometry.dispose(); }); figurler.delete(id); }
  function yerlestir(f, x, z, don, y = 0) { if (f.k.x === x && f.k.z === z && f.don === don && (f.k.y ?? 0) === y) return; f.eski = f.k.ilk === undefined && f.k.x === 0 && f.k.z === 0 ? null : { ...f.k, don: f.don }; f.k = { x, z, y, ilk: 1 }; f.don = don; f.tk = T; }

  // Dövüş bölgeleri: maketteki merkez ve yarı eksenler
  const BOLGE = { orta: [0, .9, 2.5, 1.7], sol: [-5.5, .6, 2, 1.8], sag: [5.5, .6, 2, 1.8], arka: [0, -3.1, 3, 1.35] }, PLATFORM = .45;
  let dovus = null;
  const tabanY = (n) => {                             // nesnenin yere yakın kısmının yarıçapı
    const m = nesneler.get(n.id)?.g.children[0]; if (!m) return .6 * n.olcek;
    const p = m.geometry.attributes.position; let q = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) < .9) q = Math.max(q, Math.hypot(p.getX(i), p.getZ(i))); return q * n.olcek * .85;
  };
  function dovusSil() { if (!dovus) return; sahne.remove(dovus.g); dovus.g.traverse((m) => { m.geometry?.dispose(); if (m.material && m.material !== MAT) m.material.dispose(); }); dovus = null; }
  function dovusKur(yer) {
    const anahtar = yer.id; if (dovus?.anahtar === anahtar) return; dovusSil();
    const g = new THREE.Group(), r = tohumlu('b' + yer.id), ahsap = ['han', 'koy', 'kasaba', 'sehir', 'liman', 'kale'].includes(yer.tur), [renk, kesit] = ZEMIN[yer.biyom] ?? ZEMIN.ova, tas = karis(kesit, renk[1], .45), engel = [];
    for (const b of bolgeler(yer)) {                  // tabanda silik sınır izi
      const [cx, cz, rx, rz] = BOLGE[b.id], n = Array.from({ length: 65 }, (_, i) => { const a = i / 64 * TAU; return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz, cx + Math.cos(a) * (rx - .07), cz + Math.sin(a) * (rz - .07)]; }), P = [], h = b.id === 'arka' ? PLATFORM : 0;
      const v = (x, z) => P.push(x, yukseklik(x, z) + h + .03, z);
      for (let i = 0; i < 64; i++) { const [a, b0, c, e] = n[i], [a1, b1, c1, e1] = n[i + 1]; v(a, b0); v(c, e); v(a1, b1); v(a1, b1); v(c, e); v(c1, e1); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#f3dfb4', transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })));
    }
    const [ax, az, arx, arz] = BOLGE.arka, taban = Math.min(0, yukseklik(ax, az)), k = new Kalip('bolge' + yer.id, .03);
    k.sil([0, (PLATFORM + taban) / 2 - .05, 0], [1, 1.09, PLATFORM - taban + .1], ahsap ? '#6e4a31' : tas, { seg: 14 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r() * .2; k.kutu([Math.cos(a) * 1.04, .1 + r() * .1, Math.sin(a) * 1.04], [.1, .2 + r() * .2, .2], karis(ahsap ? '#8a6040' : tas, '#000000', r() * .25), { don: [0, -a, 0] }); }
    const pl = k.bitir(); pl.position.set(ax, 0, az); pl.scale.set(arx, 1, arz); pl.castShadow = pl.receiveShadow = true; g.add(pl);
    const [sx, sz] = BOLGE.sag, sk = new Kalip('siper' + yer.id, .03);
    for (let i = 0; i < 4; i++) {                     // siper: ortaya bakan yanda alçak sıra
      const x = sx - 1.75 + Math.abs(i - 1.5) * .12, z = sz - 1.05 + i * .7, y = yukseklik(x, z), h = .42 + r() * .14, c = karis(ahsap ? '#8a6040' : tas, '#000000', r() * .2);
      if (ahsap) sk.kutu([x, y + h / 2, z], [.5, h, .62], c, { don: [0, r() * .3 - .15, 0] }).kutu([x, y + h + .03, z], [.56, .07, .68], '#5a3a29');
      else sk.sil([x, y + h / 2, z], [.22, .42, h], c, { seg: 6 });
      engel.push({ x, z, r: .4 });
    }
    const si = sk.bitir(); si.castShadow = si.receiveShadow = true; g.add(si);
    sahne.add(g); dovus = { g, anahtar, engel };
  }
  function bolgeDiz(d) {
    const engel = [...d.yer.nesneler.map((n) => ({ x: n.x, z: n.z, r: tabanY(n) })), ...dovus.engel], konan = [];
    const taraf = [[d.oyuncular, .65], [d.yer.dusmanlar, -.65]];
    for (const [liste, yon] of taraf) for (const n of liste) {
      const f = figurler.get(n.id); if (!f) continue;
      const id = BOLGE[d.savas.bolge?.[n.id]] ? d.savas.bolge[n.id] : 'orta', [cx, cz, rx, rz] = BOLGE[id], rf = f.en * .56;
      let iyi = null, puan = Infinity;
      for (let x = -rx; x <= rx + .01; x += .25) for (let z = -rz; z <= rz + .01; z += .25) {
        const ic = Math.hypot(x / rx, z / rz); if (ic > 1) continue; const px = cx + x, pz = cz + z;
        let q = Math.hypot(x - yon * rx * .6, z - yon * rz * .6) * .1;
        for (const o of konan) q += Math.max(0, rf + o.r - Math.hypot(px - o.x, pz - o.z)) * 20;
        for (const o of engel) q += Math.max(0, rf + o.r - Math.hypot(px - o.x, pz - o.z)) * 8;
        if (q < puan) { puan = q; iyi = [px, pz]; }
      }
      konan.push({ f, x: iyi[0], z: iyi[1], r: rf, yon, y: id === 'arka' ? PLATFORM : 0 });
    }
    for (const a of konan) {                          // yüzünü karşı tarafa döner
      const k = konan.filter((b) => b.yon !== a.yon), tx = k.length ? k.reduce((s, b) => s + b.x, 0) / k.length : a.x, tz = k.length ? k.reduce((s, b) => s + b.z, 0) / k.length : a.z - a.yon;
      yerlestir(a.f, +a.x.toFixed(3), +a.z.toFixed(3), +Math.atan2(tx - a.x, tz - a.z || .001).toFixed(3), a.y);
    }
  }

  function dizilim(d) {
    if (d.savas) { dovusKur(d.yer); bolgeDiz(d); d.yer.kisiler.forEach((n, i) => { const f = figurler.get(n.id), s = i % 2 ? 1 : -1; if (f) yerlestir(f, s * (7.6 - Math.floor(i / 2) * .9), 2.6 + Math.floor(i / 2) * .5, -s * 1.1); }); return; }
    dovusSil();
    const o = d.oyuncular.length, ara = Math.min(2.35, 9 / Math.max(1, o - 1));
    d.oyuncular.forEach((p, i) => { const f = figurler.get(p.id); if (!f) return; const x = (i - (o - 1) / 2) * ara, z = 3.95 + Math.abs(i - (o - 1) / 2) * -.1; yerlestir(f, x, z, Math.PI - x * .05); });
    const diz = (l, z0, yay) => {                       // genişliğe göre yan yana, sığmazsa ikinci sıra
      const satir = [[]]; let en = 0; for (const f of l) { const w = f.en * 2 + .55; if (en + w > yay && satir.at(-1).length) { satir.push([]); en = 0; } satir.at(-1).push(f); en += w; }
      satir.forEach((s, j) => { const top = s.reduce((a, f) => a + f.en * 2 + .55, 0); let x = -top / 2 + (j ? .5 : 0); for (const f of s) { const w = f.en * 2 + .55, px = x + w / 2; yerlestir(f, +px.toFixed(3), +(z0 - j * 1.75 + Math.abs(px) * .1).toFixed(3), -px * .11); x += w; } });
    };
    const dus = d.yer.dusmanlar.map((n) => figurler.get(n.id)).filter(Boolean), kis = d.yer.kisiler.map((n) => figurler.get(n.id)).filter(Boolean);
    if (dus.length) { diz(dus, -1.35, 8.4); kis.forEach((f, i) => { const s = i % 2 ? 1 : -1, j = Math.floor(i / 2); yerlestir(f, s * (5.1 + j * .55), .9 - j * 1.35, -s * .75); }); } else diz(kis, -1.5, 8.6);
  }

  // ---- zar ----
  const zar = zarYap(); zar.visible = false; sahne.add(zar); let atis = null, atisNo = 0;
  { const s = zarYap('#2f4858', '#f0e2c0'); s.scale.setScalar(.6); s.quaternion.copy(yuzDonusu(20, .5)); s.position.set(-8.6, .02 + ZAR_R * .795 * .6, 6.35); sahne.add(s); }

  // ---- büyü ----
  const buyuler = [], topGeo = new THREE.IcosahedronGeometry(.2, 0), kirik = new THREE.TetrahedronGeometry(.09, 0);
  function buyuAt(kimden, kime, renk, t0, sifa) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(renk).multiplyScalar(1.6) }), g = new THREE.Group(), top = new THREE.Mesh(topGeo, mat), par = Array.from({ length: 12 }, () => new THREE.Mesh(kirik, mat)); g.add(top, ...par); g.visible = false; sahne.add(g);
    buyuler.push({ g, top, par, mat, kimden, kime, t0, sifa });
  }
  const orta = (f, o = .6) => new THREE.Vector3(f.g.position.x, f.g.position.y + f.boy * o, f.g.position.z);
  function buyuOynat() {
    for (let i = buyuler.length - 1; i >= 0; i--) {
      const b = buyuler[i], t = T - b.t0, a = figurler.get(b.kimden), h = figurler.get(b.kime); if (t > 1.4 || !h) { sahne.remove(b.g); b.mat.dispose(); buyuler.splice(i, 1); continue; } if (t < 0) continue; b.g.visible = true;
      const u = Math.min(1, t / .45), son = orta(h); if (a && a !== h) { b.top.position.lerpVectors(orta(a, .75), son, u); b.top.position.y += Math.sin(u * Math.PI) * .9; } else b.top.position.copy(son); b.top.rotation.set(T * 9, T * 7, 0); b.top.scale.setScalar(u < 1 ? 1 + Math.sin(T * 30) * .15 : .001);
      const p = Math.max(0, (t - .45) / .9); b.par.forEach((m, j) => { const c = j / 12 * TAU, q = cik(p) * (b.sifa ? .7 : 1.25); m.visible = t > .45; m.position.set(son.x + Math.cos(c) * q, son.y + (b.sifa ? p * 1.6 - .5 + (j % 3) * .2 : (j % 4) * .3 * q - p * p * .9), son.z + Math.sin(c) * q); m.scale.setScalar(Math.max(.001, 1.5 * (1 - p))); m.rotation.set(T * 6 + j, j, T * 4); });
    }
  }

  // ---- kamera ----
  let surX = 0, surY = 0, gX = 0, gY = 0, yakin = 0;
  function kameraKoy(dt) {
    const y = 1 - Math.exp(-dt * 6); gX += (surX - gX) * y; gY += (surY - gY) * y; const hz = atis && T - atis.t0 < ZAR_SURE + 1.2 ? 1 : 0; yakin += (hz - yakin) * (1 - Math.exp(-dt * 2.2));
    const oran = kamera.aspect, geri = Math.max(1, 1.62 / oran), yaw = gX, ro = 16.6 * geri - yakin * 1.5, eg = .64 + gY + yakin * .24;
    kamera.position.set(Math.sin(yaw) * Math.cos(eg) * ro, Math.sin(eg) * ro, Math.cos(yaw) * Math.cos(eg) * ro + .35); kamera.lookAt(0, .35, .12 - yakin * .1);
  }
  let kalite = 1;
  function boyut() { const w = kap.clientWidth, h = kap.clientHeight, o = Math.min(devicePixelRatio, goruntu === 'dusuk' ? 1 : 1.5) * kalite; cizer.setPixelRatio(o); cizer.setSize(w, h, false); kompoz.setPixelRatio(o); kompoz.setSize(w, h); parlama.setSize(w * o / 2, h * o / 2); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
  new ResizeObserver(boyut).observe(kap); boyut();

  // ---- fare ----
  const isin = new THREE.Raycaster(), fare = new THREE.Vector2(); let bas = null, uzeri = null;
  const bul = (e) => { const b = tuval.getBoundingClientRect(); fare.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); isin.setFromCamera(fare, kamera); return isin.intersectObjects([...figurler.values()].map((f) => f.g), true)[0]?.object.userData.fid ?? null; };
  tuval.addEventListener('pointerdown', (e) => { bas = { x: e.clientX, y: e.clientY, sx: surX, sy: surY, oynadi: false }; tuval.setPointerCapture(e.pointerId); });
  tuval.addEventListener('pointermove', (e) => {
    if (bas) { const dx = e.clientX - bas.x, dy = e.clientY - bas.y; if (Math.hypot(dx, dy) > 6) bas.oynadi = true; if (bas.oynadi) { surX = Math.max(-.6, Math.min(.6, bas.sx - dx * .003)); surY = Math.max(-.2, Math.min(.42, bas.sy + dy * .0025)); } return; }
    const id = bul(e); if (id !== uzeri) { uzeri = id; tuval.style.cursor = id ? 'pointer' : ''; uzerinde(id); }
  });
  tuval.addEventListener('pointerup', (e) => { if (bas && !bas.oynadi) { const id = bul(e); if (id) tiklandi(id); } bas = null; });
  tuval.addEventListener('pointercancel', () => { bas = null; });
  tuval.addEventListener('pointerleave', () => { if (uzeri) { uzeri = null; uzerinde(null); } });
  tuval.addEventListener('dblclick', (e) => { if (!bul(e)) surX = surY = 0; });

  // ---- kare ----
  let T = 0, son = null, yerId = null, siradaki = null; const donuk = sorgu.has('t') ? +sorgu.get('t') : null;
  function isik(saat) {
    const s = ((saat % 24) + 24) % 24, i = ISIKLAR.findIndex((q) => q[0] > s), a = ISIKLAR[i - 1], b = ISIKLAR[i], u = (s - a[0]) / (b[0] - a[0]);
    gunes.color.set(a[1]).lerp(new THREE.Color(b[1]), u); gunes.intensity = a[2] + (b[2] - a[2]) * u; dolgu.color.set(a[3]).lerp(new THREE.Color(b[3]), u); dolgu.intensity = a[4] + (b[4] - a[4]) * u;
    const ug = (s - 6) / 13; gunes.position.set(-9 + (s > 6 && s < 19 ? ug * 7 : 1), 13, s > 6 && s < 19 ? 4 + ug * 4 : 6); karanlik = 1 - yumusak(2.2, 3.2, gunes.intensity); temel = [gunes.intensity, dolgu.intensity, gunes.color.clone()]; gunes.shadow.needsUpdate = true;
  }
  let karanlik = 0, temel = null; const _zr = new THREE.Color();
  function figurOynat(f) {
    const t = T + f.f, p = f.parca, dog = T - f.t0; let yatik = false, y = 0, x = f.k.x, z = f.k.z, egil = 0, yan = 0, don = f.don, kol = 0, olcek = 1;
    const u = f.eski ? Math.min(1, (T - f.tk) / .7) : 1;
    y += f.k.y ?? 0;
    if (u < 1 || dog < .9 || f.efekt.length) hareket = true;
    if (f.eski && u < 1) y += ((f.eski.y ?? 0) - (f.k.y ?? 0)) * (1 - u * u * (3 - 2 * u));
    if (f.eski && u < 1) { const e = u * u * (3 - 2 * u); x = f.eski.x + (f.k.x - f.eski.x) * e; z = f.eski.z + (f.k.z - f.eski.z) * e; don = f.eski.don + (f.don - f.eski.don) * e; y += Math.abs(Math.sin(u * Math.PI * 2)) * .32; }
    if (dog < .75) { const q = Math.max(0, dog / .75), d = q < .6 ? 1 - (q / .6) ** 2 : 0; y += d * 3.2 + (q > .6 ? Math.sin((q - .6) / .4 * Math.PI) * .16 : 0); olcek = Math.min(1, q * 5) || .001; }
    f.efekt = f.efekt.filter((e) => T - e.t0 < e.s);
    for (const e of f.efekt) {
      const v = (T - e.t0) / e.s; if (v < 0) continue;
      if (e.ad === 'vur') { const h = figurler.get(e.kime), ko = h ? Math.max(.4, 1 - (h.en + f.en + .35) / Math.max(.1, Math.hypot(h.k.x - f.k.x, h.k.z - f.k.z))) : .3, it = e.uzak ? Math.sin(v * Math.PI) * .07 : v < .38 ? cik(v / .38) : 1 - cik((v - .38) / .62); if (h) { x += (h.k.x - f.k.x) * ko * it; z += (h.k.z - f.k.z) * ko * it; } y += Math.sin(Math.min(1, v / .38) * Math.PI) * (e.uzak ? .1 : .55); kol = Math.sin(Math.min(1, v * 1.7) * Math.PI) * 1.7; egil += Math.sin(v * Math.PI) * .22; }
      if (e.ad === 'yara') { const s = Math.sin(v * Math.PI) * (1 - v); egil -= s * .55; y += s * .25; yan += Math.sin(v * 16) * .07 * (1 - v); }
      if (e.ad === 'kacin') { x += Math.sin(v * Math.PI) * .55; yan -= Math.sin(v * Math.PI) * .2; }
      if (e.ad === 'sevin') { y += Math.abs(Math.sin(v * Math.PI * 3)) * .5 * (1 - v * .5); don += v * TAU; }
      if (e.ad === 'buyu') { kol = Math.sin(v * Math.PI) * 2.1; y += Math.sin(v * Math.PI) * .16; }
      if (e.ad === 'ol') { const q = Math.min(1, v * 2.4); yan += q * q * 1.42; if (f.tip === 'c') { y += q * f.yer; yatik = true; } else y -= Math.max(0, v - .55) * 2.4; }
    }
    if (f.tip === 'o' && f.can <= 0) { yan += 1.42; y += .32; }
    if (f.tip === 'c' && !yatik) { yan += 1.42; y += f.yer; }
    const uyanik = f.can > 0 || f.can == null, nef = uyanik ? Math.sin(t * 1.9) : 0;
    f.g.position.set(x, yukseklik(x, z) + y, z); f.g.rotation.y = don; f.ic.rotation.set(egil, 0, yan); f.g.scale.setScalar(olcek); f.g.visible = dog >= 0;
    for (const [ad, g] of Object.entries(p)) {
      const { r, p: q } = g.userData.ilk; g.rotation.copy(r); g.position.copy(q); if (!uyanik) continue;
      if (ad === 'govde') { g.scale.set(1 + nef * .008, 1 + nef * .018, 1 + nef * .012); g.rotation.z += Math.sin(t * .8) * .018; }
      else if (ad === 'kafa') { const b = Math.sin(t * .37) + Math.sin(t * .83 + 2); g.rotation.y += b * .16; g.rotation.x += nef * .025 + Math.sin(t * .6) * .03; }
      else if (ad === 'kolG') g.rotation.x += Math.sin(t * 1.9 - .5) * .05 - kol; else if (ad === 'kolS') g.rotation.x += Math.sin(t * 1.9 + .8) * .05 - kol * .25;
      else if (ad === 'pelerin') { g.rotation.x += .03 + Math.sin(t * 1.4) * .04; } else if (ad === 'kuyruk') { g.rotation.y += Math.sin(t * 1.7) * .22; }
      else if (ad === 'kanatS' || ad === 'kanatG') g.rotation.z += (ad === 'kanatS' ? 1 : -1) * (Math.sin(t * 3.1) * .2 + kol * .2);
      else if (ad.startsWith('dal')) { const i = +ad.slice(3) || 0; g.rotation.x += Math.sin(t * 1.2 + i * 1.3) * .11; g.rotation.z += Math.cos(t * .9 + i * 1.7) * .11; }
      else if (ad === 'ic') { g.position.y += Math.sin(t * 1.3) * .05; g.rotation.y += t * .5; }
    }
  }
  function ciz(dt) {
    hareket = false; for (const f of figurler.values()) figurOynat(f);
    let li = 0; for (const o of nesneler.values()) {
      const q = Math.min(1, Math.max(0, (T - o.t0) / .55)); o.g.visible = q > 0; if (T - o.t0 < .7) hareket = true; o.g.scale.setScalar(Math.max(.001, o.n.olcek * (q < 1 ? 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2 : 1)));
      if (o.alev) alevOynat(o.alev, T, 1);
      if (li < 3 && ['ates', 'direkfener', 'kazan', 'portal', 'kristal', 'devmantar', 'korkaya'].includes(o.n.model)) { const l = yerIsik[li++], at = o.n.model === 'ates', c = Math.cos(o.g.rotation.y), s = Math.sin(o.g.rotation.y), k = o.n.model === 'direkfener' ? .35 : 0; l.color.set({ kazan: '#9ae07a', portal: '#a98aff', kristal: '#7fd0ff', devmantar: '#8ad0c0', korkaya: '#ff7a3a' }[o.n.model] ?? '#ffa04c'); l.position.set(o.g.position.x + c * k, o.g.position.y + (at ? 1 : 1.35), o.g.position.z - s * k); l.intensity = (at ? 7 + 10 * karanlik : 2 + 7 * karanlik) * (1 + Math.sin(T * 9 + li) * .05 + Math.sin(T * 14.3) * .04) * q; }
    } for (; li < 3; li++) yerIsik[li].intensity = 0;
    alevOynat(mumAlev, T, 3); mumIsik.intensity = (6 + 9 * karanlik) * (1 + Math.sin(T * 8) * .05);
    if (atis) { const t = T - atis.t0; zar.visible = t >= 0 && t < atis.s; if (zar.visible) { zarKonum(zar, atis, t); const c = t > atis.s - .3 ? (atis.s - t) / .3 : 1; zar.scale.setScalar(Math.max(.001, c)); } if (t > atis.s) atis = null; }
    const sf = figurler.get(siradaki); secHalka.visible = !!sf; if (sf) { secHalka.position.copy(sf.g.position); secHalka.position.y = yukseklik(sf.g.position.x, sf.g.position.z) + (sf.k.y ?? 0) + .06; const s = sf.en * 1.28 + Math.sin(T * 3) * .03; secHalka.scale.set(s, 1, s); }
    // zarda kusursuz: ışık ısınıp hafif açılır; felaket: kısılır
    const zt = atis?.sonuc ? T - atis.t0 - ZAR_SURE * .8 : -1, za = zt > 0 ? Math.sin(Math.min(1, zt / (atis.s - ZAR_SURE * .8)) * Math.PI) : 0, iyi = atis?.sonuc === 'kusursuz';
    if (temel) { gunes.intensity = temel[0] * (1 + za * (iyi ? .18 : -.4)); dolgu.intensity = temel[1] * (1 + za * (iyi ? .12 : -.3)); gunes.color.copy(temel[2]); if (za) gunes.color.lerp(_zr.set(iyi ? '#ffc863' : '#7d6fb0'), za * .5); }
    havaOynat(T); buyuOynat(); kameraKoy(dt);
    if (hareket || (atis && zar.visible) || kareNo++ % 4 === 0) gunes.shadow.needsUpdate = true;
    cizer.info.reset(); if (postsuz || goruntu === 'dusuk') cizer.render(sahne, kamera); else kompoz.render();
  }
  const bekle = () => new Promise((r) => setTimeout(r));
  async function yeniYer(d, ilerleme) {
    for (const id of [...nesneler.keys()]) nesneSil(id); for (const [id, f] of figurler) if (f.tip !== 'o') figurSil(id);
    araziKur(d.yer); havaKur(d.yer); await bekle();
    let i = 0; for (const n of d.yer.nesneler) { nesneKoy(n, Infinity); if (++i % 5 === 0) { ilerleme(i / d.yer.nesneler.length); await bekle(); } }
  }
  function kisiler(d, t0) {
    const var_ = new Set(); let i = 0;
    d.oyuncular.forEach((p, j) => { var_.add(p.id); const f = figurler.get(p.id) ?? figurKoy(p.id, 'o', p, () => oyuncuModel(p), RENKLER[j % 6], t0 + i++ * .12); f.veri = p; f.can = p.can; });
    for (const n of d.yer.kisiler) { var_.add(n.id); const f = figurler.get(n.id); if (f && f.tip !== 'k') figurSil(n.id); if (!figurler.has(n.id)) figurKoy(n.id, 'k', n, () => rolModel(n.rol, n.tohum), '#8d8578', t0 + i++ * .12); figurler.get(n.id).veri = n; }
    for (const n of d.yer.dusmanlar) { var_.add(n.id); let f = figurler.get(n.id); if (f && f.tip !== 'd') { const e = f; figurSil(n.id); f = figurKoy(n.id, 'd', n, () => rolModel(n.rol, n.tohum), '#a8322c', T - 5); f.k = e.k; f.don = e.don; } f ??= figurKoy(n.id, 'd', n, () => (n.yaratik ? yaratikModel(n.yaratik, n.tohum) : rolModel(n.rol, n.tohum)), '#a8322c', t0 + i++ * .15); f.veri = n; }
    (d.yer.oluler ?? []).forEach((n, j) => {                 // ceset düştüğü yerin kenarında kalır
      var_.add(n.id); const f = figurler.get(n.id) ?? figurKoy(n.id, 'c', n, () => (n.yaratik ? yaratikModel(n.yaratik, n.tohum) : rolModel(n.rol, n.tohum)), '#4a4340', t0 + i++ * .1); if (f.yatti) return;
      const s = n.id.charCodeAt(n.id.length - 1) % 2 ? 1 : -1; f.yatti = true; f.tip = 'c'; f.can = 0; f.veri = n; f.gidiyor = false; yerlestir(f, s * (2.9 + (j % 3) * 1.15), .75 + (j % 2) * .75, s * (.5 + j * .7));
    });
    for (const [id, f] of figurler) if (!var_.has(id)) { if (f.tip === 'd' && f.efekt.some((e) => e.ad === 'ol')) f.gidiyor = true; else figurSil(id); }
  }
  let kuyruk = Promise.resolve();
  return {
    // Yeni durum. Yer değiştiyse yükleme geri çağrısı döner.
    durum(d, { yukle = () => {}, bitti = () => {} } = {}) {
      son = d; return (kuyruk = kuyruk.then(async () => {
        if (son !== d && son.yer.id !== d.yer.id) return;
        const yeni = d.yer.id !== yerId; if (yeni) { yukle(0, d.yer); yerId = d.yer.id; await yeniYer(d, (q) => yukle(q, d.yer)); }
        else { const v = new Set(d.yer.nesneler.map((n) => n.id)); for (const id of [...nesneler.keys()]) if (!v.has(id)) nesneSil(id); for (const n of d.yer.nesneler) if (!nesneler.has(n.id)) nesneKoy(n, T); }
        kisiler(d, yeni ? Infinity : T); isik(d.saat); siradaki = d.savas ? d.savas.sira[d.savas.i]?.id ?? null : null; dizilim(d);
        if (yeni) {
          await cizer.compileAsync(sahne, kamera); for (const f of figurler.values()) f.eski = null;
          let i = 0; for (const o of nesneler.values()) o.t0 = T + .1 + (o.n.z + 6) * .045 + (i++ % 5) * .03; i = 0; for (const f of figurler.values()) f.t0 = T + .7 + i++ * .13; bitti(d.yer);
        }
      }).catch((e) => console.error(e)));
    },
    olay(o) {
      const f = (id) => figurler.get(id), ef = (id, ad, s, ek = {}) => f(id)?.efekt.push({ ad, s, t0: T, ...ek });
      if (o.tur === 'zar') { const r = tohumlu('z' + ++atisNo), ates = [...nesneler.values()].some((n) => n.n.model === 'ates'), yon = r.sans(.5) ? 1 : -1; const x = ates ? yon * 1.9 : r.ara(-.8, .8), z = 1.15; atis = { n: o.zarlar[0], x, z, yon, zemin: yukseklik(x, z), r: [r.ara(-1, 1), r.ara(-1, 1), r.ara(-1, 1)], t0: T, s: 3.4, sonuc: ['kusursuz', 'felaket'].includes(o.sonuc) ? o.sonuc : null }; }
      else if (o.tur === 'vurus') { const uz = o.renk || ['korucu', 'buyucu'].includes(f(o.kimden)?.veri.sinif); ef(o.kimden, uz ? 'buyu' : 'vur', .8, { kime: o.kime, uzak: uz }); if (uz) buyuAt(o.kimden, o.kime, o.renk ?? '#e8d8b0', T, false); if (!o.tuttu) f(o.kime)?.efekt.push({ ad: 'kacin', s: .6, t0: T + .25 }); }
      else if (o.tur === 'hasar') { ef(o.kime, 'yara', .7); if (o.oldu && f(o.kime)?.tip === 'd') ef(o.kime, 'ol', 1.1); }
      else if (o.tur === 'buyu') { ef(o.kim, 'buyu', .9); for (const k of o.kime) buyuAt(o.kim, k, o.renk, T, o.kime.length === 1 && f(k)?.tip === 'o'); }
      else if (o.tur === 'seviye') ef(o.kim, 'sevin', 1.2);
    },
    kare(ms, dt) { T = donuk ?? ms / 1000; for (const [id, f] of figurler) if (f.gidiyor && !f.efekt.some((e) => e.ad === 'ol' && T - e.t0 < e.s)) figurSil(id); ciz(dt); },
    // Etiketler için ekran konumu
    ekran(id, ust = .28) {
      if (id.startsWith('bolge:')) { const b = BOLGE[id.slice(6)]; if (!dovus || !b) return null; const v = new THREE.Vector3(b[0], yukseklik(b[0], b[1]) + (id === 'bolge:arka' ? PLATFORM : 0) + .1, b[1]).project(kamera); return { x: (v.x + 1) / 2 * kap.clientWidth, y: (1 - v.y) / 2 * kap.clientHeight, hazir: true }; }
      const f = figurler.get(id); if (!f || !f.g.visible) return null; const v = new THREE.Vector3(f.g.position.x, f.g.position.y + (f.tip === 'c' ? f.en : f.boy) + ust, f.g.position.z).project(kamera); return { x: (v.x + 1) / 2 * kap.clientWidth, y: (1 - v.y) / 2 * kap.clientHeight, hazir: T - f.t0 > .7 }; },
    zarEkran() { if (!atis || !zar.visible) return null; const v = zar.position.clone().project(kamera); return { x: (v.x + 1) / 2 * kap.clientWidth, y: (1 - v.y) / 2 * kap.clientHeight, durdu: T - atis.t0 > ZAR_SURE }; },
    bilgi: () => ({ cagri: cizer.info.render.calls, ucgen: cizer.info.render.triangles, figur: figurler.size, nesne: nesneler.size }),
    // Akıcılık düşerse çözünürlüğü indirir
    // 'dusuk': gölgesiz, post'suz, piksel oranı 1; sahne yeniden kurulmaz
    goruntu(g) { if (g === undefined) return goruntu; goruntu = g === 'dusuk' ? 'dusuk' : 'yuksek'; gunes.castShadow = goruntu === 'yuksek'; gunes.shadow.needsUpdate = true; boyut(); },
    kalite(k) { if (k === undefined) return kalite; kalite = k; boyut(); },
    don(x, y) { surX = gX = x; surY = gY = y; },
  };
}

// ---- masa ve loş oda ----
function odaKur(sahne) {
  const AHSAP = '#6b4530', k = new Kalip('masa', .02), r = tohumlu('oda');
  const elips = (n, a, b) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * a, Math.sin(i / n * TAU) * b]);
  // tabla: uzun kalaslar, elipse kırpılmış
  const P = [], C = [], c = new THREE.Color(), yaz = (l, h) => { c.set(h); for (const v of l) { P.push(...v); C.push(c.r, c.g, c.b); } };
  const DA = 11.9, DB = 8.75, kal = 15;
  for (let i = 0; i < kal; i++) {
    const z0 = -DB + (i / kal) * 2 * DB, z1 = -DB + ((i + 1) / kal) * 2 * DB, h = karis(AHSAP, r.sans(.5) ? '#7d5238' : '#573624', r() * .7), n = 4;
    for (let j = 0; j < n; j++) { const a = z0 + (z1 - z0) * j / n + (j ? 0 : .025), b = z0 + (z1 - z0) * (j + 1) / n - (j === n - 1 ? .025 : 0), xa = DA * Math.sqrt(Math.max(0, 1 - (a / DB) ** 2)), xb = DA * Math.sqrt(Math.max(0, 1 - (b / DB) ** 2)); yaz([[-xa, -.5, a], [-xb, -.5, b], [xb, -.5, b], [-xa, -.5, a], [xb, -.5, b], [xa, -.5, a]], h); }
  }
  const dis = elips(72, 1, 1), kes = [[DA - .55, DB - .55, -.5], [DA - .5, DB - .5, -.2], [DA + .1, DB + .1, -.14], [DA + .3, DB + .3, -.35], [DA + .12, DB + .12, -1.1], [DA - 1, DB - 1, -1.25]];
  for (let i = 0; i < 72; i++) { const [a, b] = dis[i], [d, e] = dis[(i + 1) % 72], ton = karis('#4b2f22', '#5e3b29', r()); for (let j = 0; j < kes.length - 1; j++) { const [x0, z0, y0] = kes[j], [x1, z1, y1] = kes[j + 1], p = [a * x0, y0, b * z0], q = [d * x0, y0, e * z0], s = [d * x1, y1, e * z1], t = [a * x1, y1, b * z1]; yaz([p, q, s, p, s, t], ton); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const masa = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .55, side: THREE.DoubleSide })); masa.receiveShadow = true; sahne.add(masa);
  // zemin, halı, sandalyeler, raf
  for (let i = -14; i < 14; i++) k.kutu([i * 2, -7.6, -4], [1.94, .1, 40], karis('#3a2820', '#2b1d18', r()));
  k.sil([0, -7.5, 0], [15, 15, .06], '#4d2526', { seg: 24 }).sil([0, -7.46, 0], [13.6, 13.6, .06], '#6a3a30', { seg: 24 });
  for (const x of [-1, 1]) k.uzuv([x * 5, -7.5, 0], [x * 5, -1.2, 0], .8, .55, '#4b2f22', { seg: 8 });
  const sandalye = (x, z, d) => k.ic({ p: [x, -7.5, z], d: [0, d, 0] }, () => { k.kutu([0, 3.4, 0], [3, .3, 2.8], '#5a3a29'); for (const a of [-1.3, 1.3]) for (const b of [-1.2, 1.2]) k.kutu([a, b < 0 ? 4 : 1.7, b], [.3, b < 0 ? 8 : 3.4, .3], '#4b2f22'); for (let i = 0; i < 3; i++) k.kutu([0, 5 + i * 1.15, -1.2], [2.5, .6, .18], '#64412d'); });
  sandalye(-6.5, -11.5, .25); sandalye(6.5, -11.5, -.25); sandalye(0, -12.4, 0); sandalye(-14.6, -3, 1.2); sandalye(14.6, -3, -1.2);
  // arka duvar: raflar, kitaplar, pencere; kendi loş ışığı köşe renginde
  k.kutu([0, 0, -19], [60, 22, .3], '#33231c', { isi: .1 });
  for (const x0 of [-15.5, 15.5]) { k.kutu([x0, -.5, -18.4], [11, 15, .9], '#2c1c15', { isi: .1 }); for (let j = 0; j < 4; j++) { k.kutu([x0, -4 + j * 2.9, -17.7], [10.6, .22, 1.2], '#5d3e2a', { isi: .2 }); for (let x = -4.9; x < 4.8;) { const e = r.ara(.26, .6), b = r.ara(1.2, 2.1); if (r.sans(.86)) k.kutu([x0 + x + e / 2, -3.9 + j * 2.9 + b / 2, -17.6], [e, b, .9], r.sec(['#7a3a30', '#3f5a63', '#8a6a3a', '#4f5f42', '#5c4560', '#8d7c60']), { isi: .24 }); x += e + .05; } } }
  for (const x of [-3.2, 3.2]) k.kutu([x, 2.4, -18.6], [5, 6.4, .3], '#4b2f22', { isi: .16 }).kutu([x, 2.4, -18.4], [4.4, 5.8, .1], '#33456b', { isi: .5 }).kutu([x, 2.4, -18.3], [.16, 5.8, .1], '#4b2f22', { isi: .16 }).kutu([x, 2.9, -18.3], [4.4, .16, .1], '#4b2f22', { isi: .16 });
  // masanın üstündeki ufak eşyalar
  k.sil([-10.6, -.3, 3.2], [.5, .62, .16], '#8a6a3a', { seg: 9 }).sil([-10.6, .5, 3.2], [.2, .24, 1.7], '#e6d9b8', { seg: 8 });
  k.ic({ p: [10.55, -.5, 3.3], d: [0, -.5, 0] }, () => { k.kutu([0, .17, 0], [1.3, .3, 1.7], '#7a2f2c').kutu([0, .17, .05], [1.2, .2, 1.72], '#e8dcc0').kutu([.05, .45, 0], [1.15, .24, 1.5], '#2f4a58', { don: [0, .3, 0] }); });
  const m = k.bitir(); m.receiveShadow = true; m.castShadow = false; sahne.add(m);
}
