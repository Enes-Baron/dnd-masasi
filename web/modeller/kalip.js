// Low poly yapıcı: bütün parçalar tek geometride birleşir, renk ve ışıma köşe verisinde taşınır.
import * as THREE from 'three';
import { tohumlu } from '../ortak/tohum.mjs';

const _v = new THREE.Vector3(), _c = new THREE.Color(), _h = {};
const YUKARI = new THREE.Vector3(0, 1, 0);

function isimaliMalzeme(ek = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .82, metalness: 0, side: THREE.DoubleSide, ...ek });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float isi;\nvarying float vIsi;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvIsi = isi;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vIsi;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vIsi;');
  };
  return m;
}
export const MAT = isimaliMalzeme();
export const SAYDAM = isimaliMalzeme({ transparent: true, opacity: .62, roughness: .35, depthWrite: true });
export const HAYAL = isimaliMalzeme({ transparent: true, opacity: .74, depthWrite: true });

// Birim geometriler bir kez üretilir
const depo = new Map();
const birim = (ad, yap) => { if (!depo.has(ad)) { const g = yap(); depo.set(ad, g.index ? g.toNonIndexed() : g); } return depo.get(ad); };

export class Kalip {
  constructor(tohum = 1, oyna = .045) { this.r = tohumlu(tohum); this.p = []; this.c = []; this.i = []; this.oyna = oyna; this.m = new THREE.Matrix4(); }
  // Dönüşümü geçici değiştirir: k.ic({ p, d, o }, () => …)
  ic({ p = [0, 0, 0], d = [0, 0, 0], o = 1 }, fn) {
    const eski = this.m.clone();
    const ol = typeof o === 'number' ? [o, o, o] : o;
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...d)), new THREE.Vector3(...ol)));
    fn(this); this.m = eski; return this;
  }
  _ucgen(a, b, c, renk, isi) {
    _c.set(renk);
    const n = 1 + (this.r() - .5) * 2 * this.oyna, s = (this.r() - .5) * this.oyna * .5;
    const R = Math.max(0, _c.r * n + s * _c.r), G = Math.max(0, _c.g * n), B = Math.max(0, _c.b * n - s * _c.b);
    for (const q of [a, b, c]) { this.p.push(q.x, q.y, q.z); this.c.push(R, G, B); this.i.push(isi); }
  }
  // Geometriyi biçimleyip ekler. bic(v) köşeyi yerinde değiştirir, kes(v) true ise yüz atılır, renk işlev olabilir.
  _geo(g, mat, renk, { isi = 0, puruz = 0, bic, kes } = {}) {
    const pos = g.attributes.position, n = pos.count, u = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], m = this.m.clone().multiply(mat);
    const oynat = new Map(), or = new THREE.Vector3();
    for (let t = 0; t < n; t += 3) {
      or.set(0, 0, 0);
      for (let j = 0; j < 3; j++) { u[j].fromBufferAttribute(pos, t + j); or.addScaledVector(u[j], 1 / 3); }
      if (kes?.(or)) continue;
      for (let j = 0; j < 3; j++) {
        const v = u[j];
        if (puruz) {
          const a = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
          if (!oynat.has(a)) oynat.set(a, [this.r() - .5, this.r() - .5, this.r() - .5]);
          const q = oynat.get(a); v.x += q[0] * puruz; v.y += q[1] * puruz; v.z += q[2] * puruz;
        }
        bic?.(v);
      }
      const rk = typeof renk === 'function' ? renk(or) : renk;
      for (const v of u) v.applyMatrix4(m);
      this._ucgen(u[0], u[1], u[2], rk, isi);
    }
    return this;
  }
  _mat(p, d = [0, 0, 0], o = [1, 1, 1]) { return new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...d)), new THREE.Vector3(...o)); }
  // tep: üst yüzün [x, z] oranı
  kutu(p, b, renk, s = {}) {
    const g = birim('kutu', () => new THREE.BoxGeometry(1, 1, 1)), [tx, tz] = s.tep ?? [1, 1], kay = s.kay ?? [0, 0];
    const eski = s.bic, bic = (v) => { const t = v.y + .5; v.x = v.x * (1 + (tx - 1) * t) + kay[0] * t; v.z = v.z * (1 + (tz - 1) * t) + kay[1] * t; eski?.(v); };
    return this._geo(g, this._mat(p, s.don, b), renk, { ...s, bic });
  }
  top(p, r, renk, s = {}) {
    const det = s.det ?? 1, g = birim('top' + det, () => new THREE.IcosahedronGeometry(1, det)), o = typeof r === 'number' ? [r, r, r] : r;
    return this._geo(g, this._mat(p, s.don, o), renk, s);
  }
  // Dikey: p taban ortası değil merkez. acik: kapaksız.
  sil(p, [ust, alt, boy], renk, s = {}) {
    const seg = s.seg ?? 7, kat = s.kat ?? 1;
    const g = birim(`sil${seg}|${kat}|${s.acik ? 1 : 0}`, () => new THREE.CylinderGeometry(1, 1, 1, seg, kat, !!s.acik));
    const o = s.olc ?? [1, 1], eski = s.bic, bic = (v) => { const t = v.y + .5, k = alt + (ust - alt) * t; v.x *= k; v.z *= k; eski?.(v); };
    return this._geo(g, this._mat(p, s.don, [o[0], boy, o[1]]), renk, { ...s, bic });
  }
  koni(p, r, boy, renk, s = {}) { return this.sil([p[0], p[1] + boy / 2, p[2]], [s.uc ?? .001, r, boy], renk, s); }
  // İki nokta arası uzuv; ra başta, rb sonda
  uzuv(a, b, ra, rb, renk, s = {}) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), y = B.clone().sub(A), boy = y.length() || .001;
    const q = new THREE.Quaternion().setFromUnitVectors(YUKARI, y.divideScalar(boy)), seg = s.seg ?? 6;
    const g = birim(`sil${seg}|1|0`, () => new THREE.CylinderGeometry(1, 1, 1, seg, 1, false)), kr = Math.max(rb, .0008);
    const m = new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(1, boy, 1));
    return this._geo(g, m, renk, { ...s, bic: (v) => { const k = ra + (kr - ra) * (v.y + .5); v.x *= k; v.z *= k; } });
  }
  // Noktalar boyunca kıvrılan boru; r(t) kalınlık
  boru(nok, r, renk, s = {}) {
    for (let i = 0; i < nok.length - 1; i++) {
      const t0 = i / (nok.length - 1), t1 = (i + 1) / (nok.length - 1), a = r(t0), b = r(t1);
      this.uzuv(nok[i], nok[i + 1], a, b, typeof renk === 'function' ? renk(t0) : renk, s);
      if (i && !s.eklemsiz) this.top(nok[i], a * .98, typeof renk === 'function' ? renk(t0) : renk, { det: 0, isi: s.isi });
    }
    return this;
  }
  // Dışbükey ince yüzey (kanat, pelerin, bayrak); iki yüzden görünür
  yuzey(n, renk, s = {}) {
    const q = n.map((x) => new THREE.Vector3(...x).applyMatrix4(this.m));
    for (let i = 1; i < q.length - 1; i++) this._ucgen(q[0], q[i], q[i + 1], typeof renk === 'function' ? renk(i) : renk, s.isi ?? 0);
    return this;
  }
  // Noktaları z yönünde kalınlaştırılmış levha; n: [[x,y]…] saat yönü tersi
  levha(p, n, kal, renk, s = {}) {
    const don = this._mat(p, s.don), eski = this.m; this.m = eski.clone().multiply(don);
    const on = n.map(([x, y]) => [x, y, kal / 2]), ar = n.map(([x, y]) => [x, y, -kal / 2]);
    this.yuzey(on, renk, s); this.yuzey([...ar].reverse(), renk, s);
    for (let i = 0; i < n.length; i++) { const j = (i + 1) % n.length; this.yuzey([ar[i], ar[j], on[j], on[i]], s.yan ?? renk, s); }
    this.m = eski; return this;
  }
  halka(p, R, kal, renk, s = {}) {
    const g = birim(`halka${s.seg ?? 9}|${(kal / R).toFixed(2)}`, () => new THREE.TorusGeometry(1, kal / R, 4, s.seg ?? 9));
    return this._geo(g, this._mat(p, s.don ?? [Math.PI / 2, 0, 0], [R, R, R]), renk, s);
  }
  // Çatı: tabanı p, genişlik x derinlik z yükseklik
  cati(p, [w, d, h], renk, s = {}) {
    const x = w / 2, z = d / 2, c = s.cik ?? 0, [X, Y, Z] = p, a = [X - x, Y, Z - z], b = [X + x, Y, Z - z], e = [X + x, Y, Z + z], f = [X - x, Y, Z + z], t1 = [X, Y + h, Z - z - c * 0 + (s.kir ?? 0)], t2 = [X, Y + h, Z + z - (s.kir ?? 0)];
    this.yuzey([a, f, t2, t1], renk, s).yuzey([b, t1, t2, e], renk, s).yuzey([f, e, t2], s.alin ?? renk, s).yuzey([b, a, t1], s.alin ?? renk, s).yuzey([a, b, e, f], s.alin ?? renk, s);
    return this;
  }
  bos() { return this.p.length === 0; }
  bitir(malzeme = MAT) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('isi', new THREE.Float32BufferAttribute(this.i, 1));
    g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, malzeme); m.castShadow = malzeme !== SAYDAM; m.receiveShadow = true; return m;
  }
}

// Oynayan parçalı figür: f.parca('kafa', [x,y,z]) o noktadan dönen bir Kalip verir, koordinatlar figürün kendi uzayındadır.
export class Figur {
  constructor(tohum, malzeme = MAT) { this.tohum = tohum; this.malzeme = malzeme; this.kok = new THREE.Group(); this.liste = {}; }
  parca(ad, mil = [0, 0, 0], ust = null, malzeme = this.malzeme) {
    if (this.liste[ad]) return this.liste[ad].k;
    malzeme ??= this.malzeme; const g = new THREE.Group(), k = new Kalip(`${this.tohum}|${ad}`), um = ust ? this.liste[ust].mil : [0, 0, 0];
    g.position.set(mil[0] - um[0], mil[1] - um[1], mil[2] - um[2]);
    k.m.makeTranslation(-mil[0], -mil[1], -mil[2]);
    (ust ? this.liste[ust].g : this.kok).add(g);
    this.liste[ad] = { g, k, mil, malzeme }; return k;
  }
  bitir(olcek = 1) {
    const oynar = {};
    for (const [ad, { g, k, malzeme }] of Object.entries(this.liste)) { if (!k.bos()) g.add(k.bitir(malzeme)); g.userData.ilk = { r: g.rotation.clone(), p: g.position.clone() }; oynar[ad] = g; }
    this.kok.scale.setScalar(olcek);
    const g = new THREE.Group(); g.add(this.kok);
    g.userData.parca = oynar; g.userData.ic = this.kok;
    const b = new THREE.Box3().setFromObject(g); g.userData.boy = b.max.y; g.userData.en = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z);
    return g;
  }
}
export const TAU = Math.PI * 2;
export function karis(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); }
export function koyu(a, t = .25) { return karis(a, '#120c14', t); }
export function acik(a, t = .25) { return karis(a, '#fff6e2', t); }
