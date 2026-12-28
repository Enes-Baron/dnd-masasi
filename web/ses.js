// Bütün sesler Web Audio ile burada üretilir, dosya yok. İlk tıklama ya da tuşa kadar hiçbir şey çalmaz.
const depo = new WeakMap();
// Bir kez üretilen gürültü: beyaz ve kahverengi (yumuşak, boğuk)
function gurultu(c, kahve) {
  let g = depo.get(c);
  if (!g) {
    g = [0, 1].map((k) => { const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), v = b.getChannelData(0); let son = 0; for (let i = 0; i < v.length; i++) { const r = Math.random() * 2 - 1; son = (son + .02 * r) / 1.02; v[i] = k ? son * 3.2 : r * .6; } return b; });
    depo.set(c, g);
  }
  return g[kahve ? 1 : 0];
}
const bagla = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[0]; };
const kazanc = (c, v) => { const g = c.createGain(); g.gain.value = v; return g; };
const suzgec = (c, type, f, Q = .7) => { const s = c.createBiquadFilter(); s.type = type; s.frequency.value = f; s.Q.value = Q; return s; };
function zarf(c, t, tepe, sure, atak = .006) { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(tepe, t + atak); g.gain.exponentialRampToValueAtTime(.0001, t + sure); return g; }
// Tek vuruşluk gürültü parçası
function pat(c, cikis, t, { f, Q = 1, tur = 'bandpass', tepe, sure, kahve = false, atak, son }) {
  const k = c.createBufferSource(), s = suzgec(c, tur, f, Q); k.buffer = gurultu(c, kahve); if (son) { s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(son, t + sure); }
  bagla(k, s, zarf(c, t, tepe, sure, atak), cikis); k.start(t, Math.random() * 3); k.stop(t + sure + .05);
}
function ton(c, cikis, t, { f, son = f, tepe, sure, atak, type = 'sine' }) {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(son, t + sure);
  bagla(o, zarf(c, t, tepe, sure, atak), cikis); o.start(t); o.stop(t + sure + .05);
}
// Sürekli gürültü yatağı; dalga verilirse sesi ve rengi yavaşça kabarıp iner
function yatak(c, cikis, { f, Q = .7, tur = 'lowpass', ses, kahve = true, dalga }) {
  const k = c.createBufferSource(), s = suzgec(c, tur, f, Q), g = kazanc(c, ses); k.buffer = gurultu(c, kahve); k.loop = true; bagla(k, s, g, cikis); k.start(0, Math.random() * 3);
  const l = [k];
  if (dalga) { const o = c.createOscillator(); o.frequency.value = dalga.hiz; bagla(o, kazanc(c, ses * dalga.oran), g.gain); bagla(o, kazanc(c, f * dalga.oran * .5), s.frequency); o.start(); l.push(o); }
  return l;
}
const rast = (a, b) => a + Math.random() * (b - a);

// Her ortam: sürekli yataklar ve arada bir gelen sesler [ortalama saniye, ses]
export const ORTAMLAR = {
  han: { surekli: (c, o) => [...yatak(c, o, { f: 260, ses: .2 }), ...yatak(c, o, { f: 480, tur: 'bandpass', Q: 1.2, ses: .09, dalga: { hiz: .23, oran: .4 } })], ara: [[.16, (c, o, t) => pat(c, o, t, { f: rast(900, 2000), Q: 2.5, tepe: rast(.04, .16), sure: rast(.015, .05), atak: .002 })]] },
  orman: { surekli: (c, o) => yatak(c, o, { f: 420, tur: 'bandpass', Q: .6, ses: .2, dalga: { hiz: .11, oran: .5 } }), ara: [[3.5, (c, o, t) => { const f = rast(1400, 2100); for (let i = 0; i < 3; i++) ton(c, o, t + i * .14, { f, son: f * rast(1.1, 1.3), tepe: .045, sure: .11, atak: .02 }); }]] },
  gece: { surekli: (c, o) => yatak(c, o, { f: 320, ses: .14, dalga: { hiz: .08, oran: .4 } }), ara: [[1.1, (c, o, t) => { for (let i = 0; i < 5; i++) ton(c, o, t + i * .055, { f: 2500, tepe: .018, sure: .035, atak: .008 }); }]] },
  deniz: { surekli: (c, o) => [...yatak(c, o, { f: 520, ses: .24, dalga: { hiz: .13, oran: .85 } }), ...yatak(c, o, { f: 900, ses: .05, kahve: false, dalga: { hiz: .13, oran: .9 } })], ara: [] },
  kar: { surekli: (c, o) => [...yatak(c, o, { f: 520, tur: 'bandpass', Q: 2.5, ses: .3, dalga: { hiz: .09, oran: .7 } }), ...yatak(c, o, { f: 240, ses: .14 })], ara: [] },
  magara: { surekli: (c, o) => yatak(c, o, { f: 140, ses: .16 }), ara: [[2.2, (c, o, t) => { const f = rast(700, 1100); for (let i = 0; i < 3; i++) ton(c, o, t + i * .23, { f, son: f * .6, tepe: .12 * .35 ** i, sure: .13, atak: .004 }); }]] },
  sehir: { surekli: (c, o) => [...yatak(c, o, { f: 450, tur: 'bandpass', Q: .9, ses: .2, dalga: { hiz: .31, oran: .35 } }), ...yatak(c, o, { f: 230, ses: .12 })], ara: [[.35, (c, o, t) => pat(c, o, t, { f: rast(300, 750), Q: 7, tepe: rast(.05, .14), sure: rast(.12, .35), atak: .05 })]] },
  ova: { surekli: (c, o) => yatak(c, o, { f: 380, ses: .17, dalga: { hiz: .1, oran: .55 } }), ara: [] },
  savas: { surekli: () => [], ara: [[1.15, (c, o, t) => { ton(c, o, t, { f: 85, son: 48, tepe: .32, sure: .38 }); ton(c, o, t + .26, { f: 75, son: 45, tepe: .2, sure: .32 }); }]] },
};
export function ortamSec(d) {
  const { tur, zemin, biyom } = d?.yer ?? {}, z = zemin ?? biyom, gece = d?.saat < 6 || d?.saat >= 20;
  if (tur === 'han') return 'han'; if (tur === 'magara' || tur === 'maden') return 'magara'; if (tur === 'sehir' || tur === 'kasaba') return 'sehir';
  if (tur === 'liman' || z === 'kiyi') return 'deniz'; if (z === 'kar') return 'kar'; if (gece) return 'gece'; if (z === 'orman' || z === 'bataklik') return 'orman'; return 'ova';
}

const tahta = (c, o, t, tepe) => { pat(c, o, t, { f: rast(380, 620), Q: 4, tepe, sure: .07, atak: .002 }); ton(c, o, t, { f: rast(150, 210), son: 110, tepe: tepe * .4, sure: .07, atak: .002 }); };
const notalar = (c, o, t, l, tepe, ara, sure) => l.forEach((f, i) => ton(c, o, t + i * ara, { f, tepe, sure, atak: .02, type: 'triangle' }));
export const OLAYLAR = {
  // Masaya tahta tıkırtısı, oturunca vuruş (ekrandaki zar yaklaşık 2 saniyede durur), sonra sonuca göre kısa ton
  zar(c, o, t, q = {}) {
    [0, .17, .36, .52, .71, .86, 1.04, 1.25, 1.45].forEach((s, i) => tahta(c, o, t + s, .45 - i * .025)); tahta(c, o, t + 1.75, .7);
    const s = q.sonuc ?? (q.basari ? 'basari' : 'basarisiz');
    notalar(c, o, t + 1.95, { kusursuz: [392, 494, 587, 784], basari: [392, 587], bedelli: [392, 370], basarisiz: [294, 220], felaket: [220, 175, 131] }[s] ?? [392], .16, .13, .45);
  },
  vurus(c, o, t, q = {}) {
    pat(c, o, t, { f: 500, son: 1300, Q: 1.4, tepe: .25, sure: .16, atak: .05 });
    if (q.tuttu) { ton(c, o, t + .14, { f: 160, son: 55, tepe: .5, sure: .22 }); pat(c, o, t + .14, { f: 700, tur: 'lowpass', tepe: .4, sure: .12 }); }
  },
  buyu(c, o, t) { [262, 330, 392].forEach((f, i) => ton(c, o, t + i * .08, { f, son: f * 1.5, tepe: .14, sure: .9, atak: .2 })); pat(c, o, t, { f: 400, son: 1600, Q: 3, tepe: .12, sure: .9, atak: .4 }); },
  hasar(c, o, t) { ton(c, o, t, { f: 120, son: 50, tepe: .45, sure: .25 }); pat(c, o, t, { f: 350, tur: 'lowpass', tepe: .3, sure: .15, kahve: true }); },
  sifa(c, o, t) { notalar(c, o, t, [392, 494, 587, 740], .11, .09, .7); },
  savas(c, o, t) { [0, .24, .48].forEach((s, i) => ton(c, o, t + s, { f: 95, son: 45, tepe: .35 + i * .1, sure: .4 })); ton(c, o, t + .48, { f: 110, son: 104, tepe: .12, sure: 1.1, atak: .15, type: 'triangle' }); },
};

// Son durak: sıkıştırıcı, ardından tepeyi 0.85'te tutan yumuşak kırpıcı
export function cikisKur(c) {
  const giris = kazanc(c, 1), s = c.createDynamicsCompressor(), kirp = c.createWaveShaper();
  s.threshold.value = -14; s.ratio.value = 12; s.attack.value = .004; s.release.value = .25;
  kirp.curve = Float32Array.from({ length: 1025 }, (_, i) => .85 * Math.tanh((i / 512 - 1) / .85));
  bagla(giris, s, kirp, c.destination); return giris;
}

export function sesKur() {
  let c = null, ana = null, acik = true, ses = .6, okur = false, d = null;
  const katmanlar = new Map(); // ad -> { g, kaynak, sira }
  const seviye = () => { if (c) ana.gain.setTargetAtTime(acik ? ses : 0, c.currentTime, .05); };
  const sus = () => globalThis.speechSynthesis?.cancel();
  function ortam() {
    if (!c || !d) return;
    const istenen = new Set([ortamSec(d), ...(d.savas ? ['savas'] : [])]), t = c.currentTime;
    for (const [ad, k] of katmanlar) if (!istenen.has(ad)) {
      katmanlar.delete(ad); k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(0, t + 2);
      for (const n of k.kaynak) n.stop(t + 2.1); setTimeout(() => k.g.disconnect(), 2600);
    }
    for (const ad of istenen) if (!katmanlar.has(ad)) {
      const g = kazanc(c, 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2); g.connect(ana);
      katmanlar.set(ad, { g, kaynak: ORTAMLAR[ad].surekli(c, g), sira: ORTAMLAR[ad].ara.map(() => t + .3) });
    }
  }
  function tik() {
    if (c.state !== 'running') return;
    for (const [ad, k] of katmanlar) ORTAMLAR[ad].ara.forEach(([ara, cal], i) => {
      if (k.sira[i] < c.currentTime) k.sira[i] = c.currentTime + .05;
      while (k.sira[i] < c.currentTime + .5) { cal(c, k.g, k.sira[i]); k.sira[i] += ad === 'savas' ? ara : ara * rast(.4, 1.6); }
    });
  }
  function baslat() {
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!AC) return;
    try {
      if (!c) { c = new AC(); const cikis = cikisKur(c); ana = kazanc(c, 0); ana.connect(cikis); seviye(); ortam(); setInterval(tik, 200); }
      if (!document.hidden) c.resume().catch(() => {});
    } catch (e) { console.warn('ses açılamadı', e.message); }
  }
  addEventListener('pointerdown', baslat, { capture: true }); addEventListener('keydown', baslat, { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { c?.suspend(); sus(); } else c?.resume().catch(() => {}); });
  return {
    ac(b) { acik = !!b; if (!acik) sus(); seviye(); },
    duzey(v) { ses = Math.min(1, Math.max(0, Number(v) || 0)); seviye(); },
    oku(b) { okur = !!b; if (!okur) sus(); },
    durum(v) { d = v; ortam(); },
    olay(o) { if (c && c.state === 'running' && acik && Object.hasOwn(OLAYLAR, o?.tur)) OLAYLAR[o.tur](c, ana, c.currentTime + .02, o); },
    soz(metin) {
      const s = globalThis.speechSynthesis; if (!s || !okur || !acik || document.hidden || !metin) return;
      const tr = s.getVoices().find((v) => /^tr([-_]|$)/i.test(v.lang)); if (!tr) return;
      s.cancel(); const u = new SpeechSynthesisUtterance(String(metin)); u.voice = tr; u.lang = 'tr-TR'; u.volume = ses; s.speak(u);
    },
  };
}
