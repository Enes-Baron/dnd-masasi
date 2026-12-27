// Geliştirici tablası: /galeri/?grup=oyuncu|halk|dort|…&aci=on|yan|arka|ceyrek&tek=kurt
import * as THREE from 'three';
import * as M from '../modeller/index.js';
import { YARATIKLAR, ROLLER, IRKLAR, SINIFLAR, DOGA, YAPILAR, PARCALAR } from '../ortak/katalog.mjs';
const s = new URLSearchParams(location.search), grup = s.get('grup') ?? 'oyuncu', aci = { on: 0, yan: Math.PI / 2, arka: Math.PI, ceyrek: -.55 }[s.get('aci') ?? 'ceyrek'], toh = s.get('tohum') ?? 1;
const W = innerWidth, H = innerHeight, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H); R.shadowMap.enabled = true; R.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(R.domElement);
const sahne = new THREE.Scene(); sahne.background = new THREE.Color('#8d8f94'); sahne.add(new THREE.HemisphereLight('#dfe8ff', '#6b5a50', 1.5)); const g = new THREE.DirectionalLight('#fff1dc', 3); g.position.set(-4, 9, 7); sahne.add(g); g.castShadow = true; g.shadow.camera.left = g.shadow.camera.bottom = -14; g.shadow.camera.right = g.shadow.camera.top = 14; g.shadow.mapSize.set(2048, 2048); g.shadow.normalBias = .03;
let liste;
if (grup === 'oyuncu') liste = IRKLAR.map((k, i) => [k.ad + ' ' + SINIFLAR[i % 6].ad, () => M.oyuncuModel({ id: 'p' + i + toh, ad: 'A' + i, irk: k.id, sinif: SINIFLAR[i % 6].id, gorunus: '' })]);
else if (grup === 'halk') liste = ROLLER.map((q) => [q.ad, () => M.rolModel(q.id, toh)]);
else if (grup === 'doga') liste = DOGA.map((q) => [q, () => M.nesneModel(q, toh)]);
else if (grup === 'yapi') liste = YAPILAR.map((q) => [q, () => M.nesneModel(q, toh)]);
else if (grup === 'parca') liste = PARCALAR.map((q) => [q, () => M.nesneModel(q, toh)]);
else liste = YARATIKLAR.filter((y) => grup === 'yaratik' || (grup === 'diger' ? !['dort', 'iki', 'bocek', 'yilan', 'kus'].includes(y.govde) : grup.split(',').includes(y.govde))).map((q) => [q.ad, () => M.yaratikModel(q.id, toh)]);
if (s.get('tek')) liste = liste.filter((l) => l[0].toLowerCase().includes(s.get('tek')));
if (s.get('bas')) liste = liste.slice(+s.get('bas'), +s.get('son'));
const n = liste.length, sut = +(s.get('sutun') ?? Math.ceil(Math.sqrt(n * W / H * .8))), sat = Math.ceil(n / sut), cw = W / sut, ch = H / sat, k = new THREE.PerspectiveCamera(24, cw / ch, .1, 200);
R.setScissorTest(true); let ucgen = 0;
liste.forEach(([ad, yap], i) => {
  let m; try { m = yap(); } catch (e) { console.error(ad, e.stack); return; }
  m.rotation.y = aci; sahne.add(m); const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), q = b.getSize(new THREE.Vector3()), u = Math.max(q.y, Math.max(q.x, q.z * .7) / (cw / ch)) * .5 / Math.tan(.21) * 1.22 + q.z / 2;
  k.position.set(c.x, c.y + u * .22, c.z + u); k.lookAt(c); const x = (i % sut) * cw, y = H - (Math.floor(i / sut) + 1) * ch; R.setViewport(x, y, cw, ch); R.setScissor(x, y, cw, ch); R.autoClear = false; R.clear(); R.render(sahne, k); ucgen += R.info.render.triangles; sahne.remove(m);
  const e = document.createElement('div'); e.textContent = ad; e.style.cssText = `position:fixed;left:${x + 5}px;top:${H - y - 17}px;font:11px sans-serif;color:#111`; document.body.append(e);
});
window.__hazir = { n, ucgen };
