// Yirmi yüzlü zar: numaralı yüzler, atış zamanın saf fonksiyonu, istenen yüz üste gelir.
import * as THREE from 'three';
export const ZAR_R = .74;
const yuzler = [];               // [normal, yukarı yön]
let geo = null;
const karsi = [];                // karşı yüzlerin toplamı 21

function kur() {
  const g = new THREE.IcosahedronGeometry(ZAR_R, 0), p = g.attributes.position, uv = new Float32Array(120), v = [0, 1, 2].map(() => new THREE.Vector3());
  for (let i = 0; i < 20; i++) {
    v.forEach((q, j) => q.fromBufferAttribute(p, i * 3 + j));
    const m = v[0].clone().add(v[1]).add(v[2]).divideScalar(3); yuzler.push([m.clone().normalize(), v[0].clone().sub(m).normalize()]);
  }
  const sayi = Array(20).fill(0); let n = 1;
  for (let i = 0; i < 20; i++) if (!sayi[i]) { const k = yuzler.findIndex(([y]) => y.dot(yuzler[i][0]) < -.99), a = n % 2 ? n : 21 - n; sayi[i] = a; sayi[k] = 21 - a; n++; }
  karsi.push(...sayi);
  for (let i = 0; i < 20; i++) {
    const s = sayi[i] - 1, x = (s % 5) / 5, y = 1 - (Math.floor(s / 5) + 1) / 4;
    // köşe 0 yukarıda, diğerleri saat yönünün tersine
    [[.5, .98], [.5 - .4157, .26], [.5 + .4157, .26]].forEach(([a, b], j) => { uv[(i * 3 + j) * 2] = x + a / 5; uv[(i * 3 + j) * 2 + 1] = y + b / 4; });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
function doku(zemin, yazi) {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = zemin; x.fillRect(0, 0, 1280, 1024); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let n = 1; n <= 20; n++) {
    const a = ((n - 1) % 5) * 256 + 128, b = Math.floor((n - 1) / 5) * 256 + 128;
    x.strokeStyle = yazi; x.globalAlpha = .4; x.lineWidth = 5; x.beginPath(); x.moveTo(a, b - 104); x.lineTo(a - 92, b + 54); x.lineTo(a + 92, b + 54); x.closePath(); x.stroke(); x.globalAlpha = 1;
    x.fillStyle = yazi; x.font = '700 92px Alegreya, serif'; x.fillText(n, a, b + 8); if (n === 6 || n === 9) x.fillRect(a - 20, b + 42, 40, 6);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function zarYap(zemin = '#8f2f2a', yazi = '#f6e6c4') {
  geo ??= kur();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: doku(zemin, yazi), flatShading: true, roughness: .38, metalness: .05 }));
  m.castShadow = m.receiveShadow = true; return m;
}
const YUK = new THREE.Vector3(0, 1, 0);
// Sayı üstte ve kameraya (+z) okunur dururken dönüş
export function yuzDonusu(n, sapma = 0) {
  geo ??= kur();
  const [y, u] = yuzler[karsi.indexOf(n)], sag = new THREE.Vector3().crossVectors(u, y);
  // yerel (sag,u,y) → dünya (x, -z, y)
  const yerel = new THREE.Matrix4().makeBasis(sag, u, y), dunya = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), YUK);
  return new THREE.Quaternion().setFromAxisAngle(YUK, sapma).multiply(new THREE.Quaternion().setFromRotationMatrix(dunya.multiply(yerel.transpose())));
}
export const ZAR_SURE = 1.55;
// q: {n, x, z, yon, zemin, r}. t: atıştan beri saniye. Zar yandan girer, üç kez seker, yuvarlanıp durur.
const _eks = new THREE.Vector3(), _d = new THREE.Quaternion();
export function zarKonum(m, q, t) {
  const u = Math.min(1, Math.max(0, t / ZAR_SURE)), e = 1 - (1 - u) ** 2.2, kalan = 1 - e, oturma = q.zemin + ZAR_R * .795;
  const dur = [0, .34, .62, .82, .94, 1], h = [2.4, 1.15, .42, .13, .03]; let y = 0;
  for (let i = 0; i < 5; i++) if (u >= dur[i] && u < dur[i + 1]) { const k = (u - dur[i]) / (dur[i + 1] - dur[i]); y = i ? 4 * k * (1 - k) * h[i] : h[0] * (1 - k * k); }
  m.position.set(q.x + q.yon * kalan * 6.2, oturma + y + Math.min(.16, kalan * .5), q.z + kalan * 1.5);
  _eks.set(q.r[0] * .5, q.r[1] * .35, q.yon).normalize(); _d.setFromAxisAngle(_eks, -kalan * 15);
  m.quaternion.copy(_d).multiply(q.son ??= yuzDonusu(q.n, q.r[2] * .35));
}
