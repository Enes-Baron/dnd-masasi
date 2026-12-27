// Bütün iki ayaklılar: oyuncular, halk ve insansı canavarlar. Yüzü +z'ye bakar, ayakları y=0'da, insan boyu ~1.72.
import { Figur, karis, koyu, acik, TAU } from './kalip.js';
import { tohumlu } from '../ortak/tohum.mjs';
import { yaratik, rol, sinif } from '../ortak/katalog.mjs';
import { esyaKoy, solEsya, kalkanKoy, TUT, TUTUS, DEMIR, KOYUDEMIR, AHSAP, ALTIN, DERI } from './esya.js';

const TENLER = ['#f0c8a4', '#e6b48c', '#d69c72', '#bd8058', '#94603f', '#6c442f'];
const SACLAR = ['#2a2023', '#4a3024', '#6e4427', '#9c5a2c', '#c98f46', '#a83c24', '#8d8a88'];
const KUMASLAR = ['#d9cdb2', '#b8a888', '#8f9a86', '#a67a5a', '#7e8ea0', '#c2b089'];
const IRK = {
  insan: {}, elf: { ten: ['#f3dcc2', '#dfc0a0', '#a8765a'], kulak: 1.25, boy: 1.05, ince: .9, sac: ['#e8d49a', '#dcdcd6', '#5a3a28', '#7a9a8c'] },
  cuce: { ten: ['#e0a880', '#c88a66'], boy: .8, kas: 1.3, sakal: 2, kafa: 1.12 }, yariork: { ten: ['#8ba168', '#74895e', '#a3a57c'], boy: 1.12, kas: 1.3, fildis: 1, kulak: .7 },
  bucukluk: { boy: .72, kafa: 1.22, sacTip: ['kabarik', 'daginik'], kulak: .5 }, kozlu: { ten: ['#5b5154', '#6d5a56'], isikGoz: '#ff9a3c', kor: 1, sac: ['#ff7a2c', '#e8e0d8', '#2b2226'] },
  boynuzlu: { ten: ['#b8564a', '#7d5a94', '#c98a7a', '#4e6a9a'], boynuz: 1, kulak: .8, isikGoz: '#ffe07a' }, tastenli: { ten: ['#96928a', '#7f8a86', '#a8957e'], kas: 1.35, boy: 1.1, tas: 1, sacTip: ['kel'] },
};
const RENKSOZ = [[/k[ıi]z[ıi]l|turuncu/, '#b8421f'], [/sar[ıi]/, '#dcae55'], [/siyah|kara/, '#231d22'], [/kahve|kumral/, '#66412a'], [/beyaz|\bak\b|g[uü]m[uü][sş]/, '#e8e6e0'], [/gri|k[ıi]r/, '#9a9794'], [/mavi/, '#4a7fc0'], [/ye[sş]il/, '#4f9a5a'], [/mor/, '#7d52a8'], [/pembe/, '#d9789a']];

// Oyuncunun yazdığı görünüş modele yansır: "kızıl uzun saçlı, sakallı, tek gözü bantlı"
export function gorunusOku(metin = '') {
  const m = String(metin).toLocaleLowerCase('tr'), o = {};
  const renkBul = (s) => RENKSOZ.find(([d]) => d.test(s))?.[1];
  const sac = m.match(/([^,.;]*)(saç)/); if (sac) { const r = renkBul(sac[1]); if (r) o.sac = r; if (/uzun/.test(sac[1])) o.sacTip = 'uzun'; if (/k[ıi]sa/.test(sac[1])) o.sacTip = 'kisa'; if (/da[gğ][ıi]n[ıi]k/.test(sac[1])) o.sacTip = 'daginik'; }
  if (/\bkel\b|saçs[ıi]z/.test(m)) o.sacTip = 'kel'; if (/topuz/.test(m)) o.sacTip = 'topuz'; if (/örgü/.test(m)) o.sacTip = 'orgu'; if (/at kuyruğu/.test(m)) o.sacTip = 'atkuyrugu'; if (/k[ıi]v[ıi]rc[ıi]k|kabar[ıi]k/.test(m)) o.sacTip = 'kabarik';
  if (/sakals[ıi]z/.test(m)) o.sakal = 0; else if (/sakal/.test(m)) o.sakal = /uzun sakal/.test(m) ? 2 : 1; if (/b[ıi]y[ıi]k/.test(m)) o.biyik = 1;
  if (/esmer/.test(m)) o.ten = '#94603f'; if (/soluk|beyaz ten/.test(m)) o.ten = '#f6dcc6'; if (/yara izi|yaral[ıi]/.test(m)) o.yara = 1; if (/göz band|bantl[ıi]|tek göz/.test(m)) o.bant = 1;
  const goz = m.match(/([^,.;]*)(gözl)/); if (goz) { const r = renkBul(goz[1]); if (r) o.goz = r; }
  if (/iri|kasl[ıi]|dev gibi/.test(m)) o.kas = 1.25; if (/zay[ıi]f|ince|çelimsiz/.test(m)) o.ince = .86; if (/şişman|göbek|tombul/.test(m)) o.gobek = 1;
  return o;
}

export function insan(o) {
  const r = tohumlu(`insan|${o.tohum}`), f = new Figur(`i|${o.tohum}`), e = o.ek ?? {};
  const kas = o.kas ?? 1, ince = o.ince ?? 1, G = (.55 + .45 * kas) * ince, ten = o.ten, ana = o.renk, ic = o.ic ?? r.sec(KUMASLAR), kemik = !!e.kemik;
  const pant = o.pant ?? r.sec(['#4a4038', '#5b4c3c', '#3d4450', '#54463f']), bot = o.bot ?? r.sec(['#3a2a22', '#4b3324', '#2e2a2c']), vurgu = o.vurgu ?? ALTIN;
  const uzunEtek = ['cubbe', 'kaftan', 'elbise'].includes(o.kiyafet), OY = 1.08, KY = 1.19, egim = (o.kambur ?? 0) * .42, kol = o.kol ?? 1;
  // Kambur gövde kalçadan öne eğilir
  const E = ([x, y, z]) => { const c = Math.cos(egim), s = Math.sin(egim), Y = y - .6; return [x, .6 + Y * c - z * s, Y * s + z * c]; };

  // ---- bacaklar ----
  const a = f.parca('alt');
  for (const s of [-1, 1]) {
    const X = s * .105 * G;
    if (kemik) { a.uzuv([X, .62, 0], [X * 1.15, .34, .03], .034, .026, ten, { seg: 5 }).top([X * 1.15, .34, .03], .04, ten, { det: 0 }).uzuv([X * 1.15, .34, .03], [X * 1.2, .06, 0], .028, .024, ten, { seg: 5 }).kutu([X * 1.25, .03, .05], [.09, .05, .2], ten, { tep: [.7, .6], kay: [0, -.03] }); continue; }
    if (e.pence) { a.uzuv([X, .64, 0], [X * 1.4, .38, .1], .12 * kas, .08 * kas, ten).uzuv([X * 1.4, .38, .1], [X * 1.35, .16, -.08], .078 * kas, .045, ten).uzuv([X * 1.35, .17, -.08], [X * 1.4, .04, .03], .048, .055, ten).kutu([X * 1.4, .035, .08], [.14, .07, .24], ten, { tep: [.7, .6], kay: [0, -.04] });
      for (const i of [-.045, 0, .045]) a.uzuv([X * 1.4 + i, .035, .18], [X * 1.4 + i * 1.2, .012, .26], .02, .003, '#efe6cf', { seg: 4 }); continue; }
    if (o.kiyafet !== 'cubbe' && o.kiyafet !== 'elbise') a.uzuv([X, .64, 0], [X * 1.15, .34, .015], .112 * G, .085 * G, pant).uzuv([X * 1.15, .35, .015], [X * 1.2, .1, 0], .083 * G, .07 * G, pant);
    a.sil([X * 1.2, .15, 0], [.088 * G, .078 * G, .2], bot, { seg: 6 }).sil([X * 1.2, .25, 0], [.098 * G, .095 * G, .035], koyu(bot, .2), { seg: 6 }).kutu([X * 1.28, .045, .055], [.13 * G, .09, .25], bot, { tep: [.85, .62], kay: [0, -.035] });
    if (o.kiyafet === 'zirh') a.kutu([X * 1.15, .36, .075 * G], [.12 * G, .15, .05], DEMIR, { tep: [.8, .7] }).kutu([X * 1.2, .2, .075 * G], [.1 * G, .17, .04], KOYUDEMIR);
  }
  // Çok yüzlü etek; kademe: [y, yarıçap] dizisi yukarıdan aşağı, ön: önü açık
  const etek = (k, kad, renk, { seg = 9, on = 0, kirik = 0, z = .78 } = {}) => {
    for (let i = 0; i < seg; i++) for (let j = 0; j < kad.length - 1; j++) {
      const a0 = (i / seg) * TAU + TAU / 4 + Math.PI / seg * (on ? 0 : 1), a1 = a0 + TAU / seg, [y0, r0] = kad[j], [y1, r1] = kad[j + 1], son = j === kad.length - 2;
      if (on && (i === 0 || i === seg - 1) && j >= 0) { const kis = i === 0 ? [.45, 1] : [0, .55], u0 = a0 + (a1 - a0) * kis[0], u1 = a0 + (a1 - a0) * kis[1]; k.yuzey([[Math.cos(u0) * r0, y0, Math.sin(u0) * r0 * z], [Math.cos(u1) * r0, y0, Math.sin(u1) * r0 * z], [Math.cos(u1) * r1, y1, Math.sin(u1) * r1 * z], [Math.cos(u0) * r1, y1, Math.sin(u0) * r1 * z]], renk); continue; }
      const q0 = son && kirik ? r() * kirik : 0, q1 = son && kirik ? r() * kirik : 0, kat = 1 + (i % 2 ? .05 : 0), kb = 1 + ((i + 1) % 2 ? .05 : 0);
      k.yuzey([[Math.cos(a0) * r0, y0, Math.sin(a0) * r0 * z], [Math.cos(a1) * r0, y0, Math.sin(a1) * r0 * z], [Math.cos(a1) * r1 * kb, y1 + q1, Math.sin(a1) * r1 * z * kb], [Math.cos(a0) * r1 * kat, y1 + q0, Math.sin(a0) * r1 * z * kat]], renk);
    }
  };
  if (!kemik) {
    if (o.kiyafet === 'cubbe') { etek(a, [[.74, .2 * G], [.36, .265 * G], [.09, .33 * G]], ana, { seg: 10, z: .86 }); etek(a, [[.1, .332 * G], [.03, .34 * G]], koyu(ana, .35), { seg: 10, z: .86 }); a.sil([0, .06, 0], [.29 * G, .29 * G, .01], koyu(ana, .7), { seg: 8 }); }
    if (o.kiyafet === 'elbise') { etek(a, [[.76, .165 * G], [.5, .25 * G], [.07, .37 * G]], ana, { seg: 11, z: .92 }); etek(a, [[.16, .355 * G], [.07, .385 * G]], acik(ana, .4), { seg: 11, z: .92 }); }
    if (o.kiyafet === 'kaftan') { etek(a, [[.74, .2 * G], [.14, .3 * G]], ana, { seg: 9, on: 1, z: .84 }); etek(a, [[.19, .3 * G], [.13, .31 * G]], vurgu, { seg: 9, on: 1, z: .84 }); }
    if (o.kiyafet === 'yelek') etek(a, [[.72, .19 * G], [.47, .225 * G]], ic, { seg: 8 });
    if (o.kiyafet === 'onluk') etek(a, [[.72, .19 * G], [.5, .225 * G]], ic, { seg: 8 });
    if (o.kiyafet === 'pacavra') etek(a, [[.72, .19 * G], [.4, .24 * G]], koyu(ana, .15), { seg: 9, kirik: .16 });
    if (o.kiyafet === 'kurk') { etek(a, [[.74, .2 * G], [.42, .27 * G]], ana, { seg: 9, kirik: .12 }); etek(a, [[.72, .215 * G], [.56, .27 * G]], acik(ana, .2), { seg: 9, kirik: .1 }); }
    if (o.kiyafet === 'kepenek') etek(a, [[.74, .2 * G], [.3, .26 * G]], ic, { seg: 8 });
    if (o.kiyafet === 'zirh') { etek(a, [[.72, .195 * G], [.48, .24 * G]], ana, { seg: 8 }); for (const s of [-1, 1]) a.kutu([s * .16 * G, .6, .06], [.035, .2, .2], DEMIR, { don: [0, 0, s * .18], tep: [1, .8] }); }
    if (o.kiyafet === 'onluk') a.kutu([0, .56, .155 * G], [.27 * G, .36, .025], o.on ?? koyu(ana, .1), { don: [-.12, 0, 0], tep: [.9, 1] });
  }

  // ---- gövde ----
  const g = f.parca('govde', [0, .6, 0]);
  g.ic({ p: [0, .6, 0], d: [egim, 0, 0] }, () => g.ic({ p: [0, -.6, 0] }, () => {
    if (kemik) {
      g.kutu([0, .66, 0], [.24, .1, .13], ten, { tep: [.7, .8] }).uzuv([0, .66, -.02], [0, 1.16, -.03], .035, .03, ten, { seg: 5 });
      for (let i = 0; i < 4; i++) g.halka([0, .84 + i * .075, 0], .15 + (i === 1 || i === 2 ? .02 : 0), .017, ten, { seg: 8, don: [Math.PI / 2 + .12, 0, 0] });
      g.kutu([0, .95, .13], [.04, .26, .025], ten).uzuv([-.24, 1.1, 0], [.24, 1.1, 0], .026, .026, ten, { seg: 5 });
      if (o.kiyafetVar !== 0) { g.kutu([0, .74, .02], [.27, .07, .19], ana); }
      return;
    }
    const gk = { onluk: ic, yelek: ic, pacavra: ana, kepenek: ic, ciplak: ten }[o.kiyafet] ?? ana, W = .225 * G;
    if (o.kiyafet === 'kurk' || e.ciplak) g.sil([0, .92, 0], [W * 1.05, .18 * G, .46], ten, { seg: 8, olc: [1, .7], kat: 2, bic: (v) => { if (Math.abs(v.y) < .1) v.z *= 1.12; } });
    else g.sil([0, .92, 0], [W, .185 * G, .46], gk, { seg: 8, olc: [1, .68], kat: 2, bic: (v) => { if (Math.abs(v.y) < .1) { v.z *= 1.12; v.x *= 1.02; } } });
    g.sil([0, 1.165, 0], [.075 * G, .2 * G, .06], gk === ten || o.kiyafet === 'kurk' ? ten : gk, { seg: 8, olc: [1, .75] }).sil([0, 1.2, 0], [.07, .08, .09], ten, { seg: 6 });
    if (o.gobek) g.top([0, .82, .07], [.21 * G, .2, .17], o.kiyafet === 'onluk' ? (o.on ?? koyu(ana, .1)) : gk, { det: 1 });
    if (o.kiyafet === 'zirh') {
      g.sil([0, .96, .005], [W * 1.09, W * .93, .34], DEMIR, { seg: 8, olc: [1, .74], kat: 2, bic: (v) => { if (Math.abs(v.y) < .1 && v.z > 0) v.z *= 1.18; } });
      g.kutu([0, .97, .17 * G], [.028, .28, .04], vurgu).kutu([0, 1.13, 0], [.32 * G, .045, .27], KOYUDEMIR, { tep: [.8, .8] });
      g.kutu([0, .97, -.168 * G], [.03, .26, .03], KOYUDEMIR);
    }
    if (o.kiyafet === 'yelek') { // önü açık yelek
      g.sil([0, .93, 0], [W * 1.08, W * .97, .45], ana, { seg: 10, olc: [1, .75], acik: 1, kes: (v) => v.z > .8 });
      g.kutu([0, .97, .135 * G], [.01, .28, .02], koyu(ic, .35));
    }
    if (o.kiyafet === 'onluk') { g.kutu([0, .94, .148 * G], [.25 * G, .32, .03], o.on ?? koyu(ana, .1), { tep: [.75, 1] }); for (const s of [-1, 1]) g.uzuv([s * .09 * G, 1.08, .15 * G], [s * .07 * G, 1.17, 0], .018, .018, koyu(ana, .3), { seg: 4 }); }
    if (o.kiyafet === 'kaftan') { g.kutu([0, .93, .15 * G], [.09, .44, .02], ic, { tep: [1.3, 1] }); for (const s of [-1, 1]) g.kutu([s * .062, .93, .155 * G], [.022, .45, .028], vurgu, { don: [0, 0, s * -.05] }); g.halka([0, 1.155, 0], .12 * G, .035, acik(ana, .2), { seg: 8 }); }
    if (o.kiyafet === 'cubbe') { g.kutu([0, .9, .152 * G], [.1, .5, .018], koyu(ana, .28)); g.halka([0, 1.15, .01], .125 * G, .04, koyu(ana, .2), { seg: 8 }); }
    if (o.kiyafet === 'elbise') g.kutu([0, .93, .14 * G], [.13, .24, .03], acik(ana, .35), { tep: [1.25, 1] });
    if (o.kiyafet === 'pacavra') { g.uzuv([-.2 * G, 1.13, .06], [.17 * G, .78, .14 * G], .035, .035, koyu(ana, .3), { seg: 4 }).kutu([.08 * G, .84, .14 * G], [.09, .1, .02], acik(ana, .22), { don: [0, 0, .2] }); }
    if (o.kiyafet === 'kurk') g.halka([0, 1.1, 0], .2 * G, .08, ana, { seg: 9, puruz: .1 }).uzuv([-.2 * G, 1.1, .1], [.17 * G, .76, .15 * G], .04, .04, DERI, { seg: 4 });
    if (o.kiyafet === 'kepenek') { g.sil([0, .87, 0], [.12 * G, .4 * G, .62], ana, { seg: 9, olc: [1, .74], acik: 1, puruz: .03 }).sil([0, 1.17, 0], [.1 * G, .19 * G, .07], koyu(ana, .15), { seg: 8, olc: [1, .8] }); g.sil([0, .6, 0], [.375 * G, .405 * G, .05], koyu(ana, .3), { seg: 9, olc: [1, .74], acik: 1 }); }
    if (!e.kemer0 && o.kiyafet !== 'kepenek') { g.sil([0, .73, 0], [.2 * G, .205 * G, .06], o.kiyafet === 'kaftan' ? vurgu : DERI, { seg: 8, olc: [1, .74] }); g.kutu([0, .73, .155 * G], [.07, .065, .025], o.kiyafet === 'pacavra' ? AHSAP : vurgu); if (['yelek', 'zirh', 'onluk'].includes(o.kiyafet)) g.kutu([.16 * G, .69, .09], [.08, .1, .07], koyu(DERI, .1), { don: [0, .6, 0] }); }
    if (e.kolye) g.halka([0, 1.08, .09 * G], .085, .012, ALTIN, { don: [.35, 0, 0], seg: 8 }).top([0, 1.0, .165 * G], .032, e.isik ?? '#c8344a', { det: 0, isi: e.isik ? 1 : .2 });
    if (e.zincir) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.halka([s * .1, .55 - i * .07, .16], .035, .01, KOYUDEMIR, { don: [0, i % 2 ? 1.57 : 0, 0], seg: 5 });
    if (o.kor) for (const [x, y, x2, y2] of [[-.1, 1.0, .02, .92], [.02, .92, .1, .98], [.02, .92, .0, .8]]) g.uzuv([x, y, .16 * G], [x2, y2, .165 * G], .012, .012, '#ff8a2c', { seg: 3, isi: 2 });
    if (e.sirtlik || o.el === 'sirtcanta') { g.kutu([0, .95, -.25], [.4, .46, .24], DERI, { tep: [.9, .8] }).sil([0, 1.22, -.24], [.07, .07, .46], '#8f9a86', { seg: 7, don: [0, 0, Math.PI / 2] }).kutu([0, .9, -.38], [.24, .18, .05], koyu(DERI, .2)).top([.24, .95, -.24], [.06, .09, .06], DEMIR, { det: 0 }); }
    if (o.el === 'yay') { const zz = e.pelerin ? -.14 : 0; g.ic({ p: [0, 0, zz] }, () => { g.uzuv([-.13, .78, -.2], [.12, 1.22, -.22], .06, .07, DERI, { seg: 6 }); for (const i of [-.03, 0, .03]) g.uzuv([.12 + i, 1.2, -.22 + i], [.18 + i, 1.33, -.225 + i], .008, .008, AHSAP, { seg: 3 }).kutu([.185 + i, 1.33, -.225 + i], [.035, .07, .012], '#e8e0cc', { don: [0, 0, -.5] }); }); }
    if (o.el === 'cuval') g.top([-.16, 1.0, -.24], [.2, .25, .17], '#b89a68', { det: 1, puruz: .12 });
    if (e.kuyruk) { g.boru([[0, .68, -.12], [0, .5, -.32], [.06, .28, -.5], [.18, .12, -.62], [.36, .08, -.62]], (t) => .1 * (1 - t) + .015, ten); }
  }));

  // ---- kafa ----
  const boyun = E([0, KY, .01]), h = f.parca('kafa', boyun, 'govde'), kc = o.kafa ?? 1, K = { bas: o.bas, sac: o.sacTip ?? r.sec(['kisa', 'kisa', 'uzun', 'daginik', 'topuz', 'atkuyrugu', 'orgu', 'kabarik']) };
  h.ic({ p: boyun, o: kc }, () => h.ic({ p: [0, .02, .015] }, () => kafaYap(h, o, e, K, r)));

  // ---- kollar: önce el hedefi, sonra dirsek ----
  const tut = TUTUS[TUT[o.el] ?? 'dik'];
  for (const [ad, s] of [['kolG', -1], ['kolS', 1]]) {
    let H = [...(s < 0 ? tut.g : tut.s)]; if (s > 0 && e.kalkan) H = [.38, .84, .25];
    if (e.uzat) H = [.24, 1.0 + s * .04, .46];
    H[0] = s * (H[0] + (G - 1) * .16); H[1] -= (kol - 1) * .62 + (o.kambur ?? 0) * .16; H[2] += (kol - 1) * .1 + (o.kambur ?? 0) * .16;
    const O = E([s * .235 * G, OY, 0]), ust = .245 * kol * (.9 + .1 * G), kb = f.parca(ad, O, 'govde');
    const D = [H[0] - O[0], H[1] - O[1], H[2] - O[2]]; let L = Math.hypot(...D); const enUzun = ust * 1.96;
    if (L > enUzun) { const q = enUzun / L; for (let i = 0; i < 3; i++) H[i] = O[i] + D[i] * q; L = enUzun; }
    const orta = [(O[0] + H[0]) / 2, (O[1] + H[1]) / 2, (O[2] + H[2]) / 2], bk = Math.sqrt(Math.max(0, ust * ust - L * L / 4)), yon = [s * .62, -.3, -.72], uz = D[0] / L * yon[0] + D[1] / L * yon[1] + D[2] / L * yon[2];
    const dik = yon.map((v, i) => v - D[i] / L * uz), n = Math.hypot(...dik) || 1, dir = orta.map((v, i) => v + dik[i] / n * bk);
    if (kemik) kb.top(O, .05, ten, { det: 0 }).uzuv(O, dir, .028, .024, ten, { seg: 5 }).top(dir, .034, ten, { det: 0 }).uzuv(dir, H, .024, .02, ten, { seg: 5 }).top(H, .045, ten, { det: 0 });
    else {
      const kumas = { onluk: ic, yelek: ic, kepenek: ic, zirh: KOYUDEMIR, pacavra: ana, kurk: ten, ciplak: ten }[o.kiyafet] ?? ana, kr = .072 * (.3 + .7 * kas) * ince, ciplakOn = ['pacavra', 'kurk', 'onluk', 'ciplak'].includes(o.kiyafet);
      kb.top(O, kr * 1.28, o.kiyafet === 'zirh' ? DEMIR : kumas, { det: 1 }).uzuv(O, dir, kr * 1.1, kr * .95, kumas).top(dir, kr * .96, kumas, { det: 0 });
      if (['cubbe', 'kaftan'].includes(o.kiyafet)) { const y = [0, 1, 2].map((i) => dir[i] + (H[i] - dir[i]) * .9); kb.uzuv(dir, y, kr * .98, kr * 1.55, kumas, { seg: 7 }).uzuv([0, 1, 2].map((i) => dir[i] + (H[i] - dir[i]) * .82), y, kr * 1.5, kr * 1.62, o.kiyafet === 'kaftan' ? vurgu : koyu(ana, .35), { seg: 7 }).uzuv(dir, H, kr * .7, kr * .6, ten); }
      else { kb.uzuv(dir, H, kr * .95, kr * .72, ciplakOn ? ten : kumas); const b = [0, 1, 2].map((i) => dir[i] + (H[i] - dir[i]) * .55); if (!ciplakOn || r.sans(.4)) kb.uzuv(b, [0, 1, 2].map((i) => dir[i] + (H[i] - dir[i]) * .9), kr * 1.0, kr * .9, o.kiyafet === 'zirh' ? DEMIR : DERI); }
      kb.top(H, kr * 1.02 + .006, o.kiyafet === 'zirh' ? KOYUDEMIR : ten, { det: 1 });
      const dn = [0, 1, 2].map((i) => (H[i] - dir[i]) / ust); kb.top([H[0] - s * .045, H[1] + dn[1] * .02 + .015, H[2] + .03], [.025, .025, .035], o.kiyafet === 'zirh' ? KOYUDEMIR : ten, { det: 0 });
      if (e.omuz) kb.top([O[0] + s * .02, O[1] + .035, O[2]], [kr * 2, kr * 1.45, kr * 1.9], o.kiyafet === 'zirh' ? DEMIR : ana, { det: 1, kes: (v) => v.y < -.3 }).koni([O[0] + s * .07, O[1] + .09, O[2]], .035, .09, vurgu, { seg: 4, don: [0, 0, s * -.4] });
      if (o.tas) kb.top([O[0] + s * .03, O[1] + .05, 0], [kr * 1.7, kr * 1.1, kr * 1.5], koyu(ten, .15), { det: 0, puruz: .2 });
      if (e.pence) for (let i = -1; i < 2; i++) kb.uzuv([H[0] + i * .03, H[1] - .03, H[2] + .04], [H[0] + i * .045, H[1] - .11, H[2] + .1], .016, .002, '#efe6cf', { seg: 4 });
      if (e.tuy && o.kusBasi) for (let i = 0; i < 5; i++) { const t = i / 5, q = [0, 1, 2].map((j) => O[j] + (H[j] - O[j]) * t); kb.kutu([q[0] + s * .05, q[1] - .1, q[2] - .05], [.02, .24, .07], i % 2 ? ten : acik(ten, .12), { don: [.3, 0, s * .3], tep: [1, .8] }); }
    }
    const isik = e.isik && typeof e.isik === 'string' ? e.isik : null;
    if (s < 0) { if (!['yay', 'kitap', 'kagit', 'lavta'].includes(o.el)) esyaKoy(kb, o.el, H, s, { isik, renk: ana, kral: o.bas === 'tac' }); }
    else {
      if (e.kalkan) kalkanKoy(kb, H, kemik ? AHSAP : ana, vurgu, kemik || o.yuvarlakKalkan);
      if (o.el === 'yay') esyaKoy(kb, 'yay', H, s); if (o.el === 'cifte' || o.el === 'top') esyaKoy(kb, o.el, H, s);
      solEsya(kb, o.el, H, ana);
    }
  }
  if (o.el === 'lavta') g.ic({ p: [-.04, .82, .27], d: [0, 0, -1.15] }, () => {
    g.top([0, 0, 0], [.15, .19, .09], '#b8773a', { det: 1 }).sil([0, .02, .085], [.045, .045, .012], '#3a2418', { seg: 7, don: [Math.PI / 2, 0, 0] }).kutu([0, .34, .04], [.045, .34, .03], AHSAP).kutu([0, .54, .02], [.075, .1, .03], koyu(AHSAP, .2), { don: [-.5, 0, 0] }).kutu([0, .2, .07], [.014, .5, .008], '#efe6cf');
  });

  // ---- pelerin ----
  if (e.pelerin) {
    const p = f.parca('pelerin', E([0, 1.13, -.1]), 'govde'), kenar = vurgu, sut = 7, sat = 4, pr = o.pelerinRenk ?? koyu(ana, .12);
    const N = (i, j) => { const u = i / sut * 2 - 1, t = j / sat, gen = (.2 + t * .15) * G, kat = (i % 2 ? .028 : -.012) * (t + .15); return E([u * gen, 1.14 - t * 1.0, -.215 - Math.pow(t, .8) * .13 + Math.abs(u) ** 2 * (.13 - t * .04) - kat]); };
    for (let i = 0; i < sut; i++) for (let j = 0; j < sat; j++) p.yuzey([N(i, j), N(i + 1, j), N(i + 1, j + 1), N(i, j + 1)], i % 2 ? pr : acik(pr, .05));
    const alt = (i) => { const q = N(i, sat); return [q[0], q[1] - .03, q[2] - .004]; }; for (let i = 0; i < sut; i++) p.yuzey([N(i, sat), N(i + 1, sat), alt(i + 1), alt(i)], kenar);
    p.uzuv(E([-.17 * G, 1.14, -.13]), E([.17 * G, 1.14, -.13]), .085, .085, pr, { seg: 6 }); for (const s of [-1, 1]) p.top(E([s * .16 * G, 1.12, .07]), .036, ALTIN, { det: 0 });
    if (o.arma) armaKoy(p, o.arma, E([0, .74, -.335]), kenar);
  }
  const boy = o.boy ?? 1, m = f.bitir(boy); return m;
}

function armaKoy(k, ad, [x, y, z], renk) {
  const c = renk, D = Math.PI;
  k.ic({ p: [x, y, z], d: [-.17, D, 0] }, () => {
    if (ad === 'savasci') k.levha([0, 0, 0], [[-.09, .09], [-.07, -.04], [0, -.12], [.07, -.04], [.09, .09]], .02, c);
    if (ad === 'duzenbaz') k.levha([0, 0, 0], [[-.022, .02], [0, -.14], [.022, .02]], .02, c).kutu([0, .035, 0], [.12, .025, .02], c).kutu([0, .08, 0], [.025, .07, .02], c);
    if (ad === 'korucu') { k.levha([0, 0, 0], [[-.07, .0], [0, -.12], [.07, .0], [0, .12]], .018, c); k.kutu([0, -.02, .004], [.01, .28, .02], c); }
    if (ad === 'ozan') k.kutu([.035, .02, 0], [.018, .2, .02], c).top([0, -.08, 0], [.05, .036, .014], c, { det: 0 }).kutu([.07, .1, 0], [.08, .04, .02], c, { don: [0, 0, -.5] });
  });
}

function kafaYap(h, o, e, K, r) {
  const ten = o.ten, sac = o.sac, goz = o.goz ?? '#241a1c', P = [.225, .245, .22], C = [0, .235, .01], ie = o.isikGoz, ALIN = C[1] + .02;
  const gozler = (y, z, a, renk, b = [.05, .062, .03], isi = 0) => { for (const s of [-1, 1]) { if (o.bant && s > 0) continue; h.kutu([s * a, y, z], b, renk, { isi, don: [0, s * .3, 0] }); } };
  const kulak = (b) => { for (const s of [-1, 1]) h.ic({ p: [s * .215, C[1] - .01, 0], d: [0, s * -.45, s * -.25] }, () => h.levha([0, 0, 0], s > 0 ? [[-.02, -.055], [.05, -.03], [.06 + .1 * b, .085 * b], [0, .06]] : [[.02, -.055], [0, .06], [-.06 - .1 * b, .085 * b], [-.05, -.03]], .03, ten)); };
  // Hayvan ve canavar başları
  if (e.kemik) {
    h.top(C, [.2, .21, .205], ten, { det: 1 }).kutu([0, .09, .07], [.2, .13, .19], ten, { tep: [1.15, 1.1] });
    for (const s of [-1, 1]) h.kutu([s * .078, C[1] - .01, .175], [.085, .085, .05], '#1c1418', { don: [0, 0, s * .15] }).top([s * .078, C[1] - .01, .205], .02, o.isikGoz ?? '#6cf0ff', { det: 0, isi: 2.2 });
    h.kutu([0, C[1] - .09, .195], [.035, .045, .03], '#1c1418', { tep: [.4, 1] }); for (let i = -2; i < 3; i++) h.kutu([i * .034, .1, .172], [.012, .06, .01], '#2a2022');
  } else if (e.kurt) {
    h.top(C, [.2, .2, .21], ten, { det: 1 }).kutu([0, C[1] - .06, .24], [.15, .13, .24], ten, { don: [Math.PI / 2 * 0, 0, 0], tep: [.8, .85] }).kutu([0, C[1] - .15, .2], [.12, .05, .2], koyu(ten, .2)).kutu([0, C[1] - .0, .36], [.07, .05, .04], '#1c1418');
    for (const s of [-1, 1]) h.koni([s * .12, C[1] + .14, -.02], .07, .2, ten, { seg: 4, don: [0, 0, s * -.2] }).koni([s * .05, C[1] - .135, .33], .016, -.05, '#f2ead6', { seg: 4 }).top([s * .14, C[1] - .06, -.03], [.1, .16, .12], o.renk, { det: 0 });
    gozler(C[1] + .04, .18, .09, o.goz, [.05, .035, .03], 1.4); h.top([0, C[1] - .02, -.12], [.2, .26, .15], o.renk, { det: 1, puruz: .15 }); return;
  } else if (e.gaga) {
    h.top(C, [.19, .21, .2], ten, { det: 1 }).uzuv([0, C[1] - .02, .13], [0, C[1] - .1, .44], .085, .012, o.goz, { seg: 5 }).uzuv([0, C[1] - .07, .13], [0, C[1] - .12, .36], .06, .01, koyu(o.goz, .25), { seg: 4 });
    gozler(C[1] + .045, .155, .1, '#f6e9b8', [.05, .05, .03], .4); for (const s of [-1, 1]) h.kutu([s * .105, C[1] + .045, .178], [.02, .028, .02], '#161014');
    for (let i = 0; i < 6; i++) h.kutu([(i - 2.5) * .035, C[1] + .2, -.06 - Math.abs(i - 2.5) * .015], [.03, .18, .03], i % 2 ? ten : acik(ten, .15), { don: [-.7, 0, (i - 2.5) * -.12], tep: [.3, .5] }); return;
  } else if (e.boynuz === 'boga') {
    h.top([0, C[1], -.01], [.2, .2, .21], ten, { det: 1 }).kutu([0, C[1] - .07, .2], [.2, .2, .22], ten, { tep: [.9, .75] }).kutu([0, C[1] - .12, .31], [.19, .12, .08], koyu(ten, .3), { tep: [.85, .7] }).halka([0, C[1] - .165, .355], .04, .012, ALTIN, { don: [0, 0, 0], seg: 7 });
    for (const s of [-1, 1]) h.boru([[s * .14, C[1] + .12, -.01], [s * .3, C[1] + .15, .02], [s * .37, C[1] + .26, .07], [s * .35, C[1] + .38, .1]], (t) => .055 * (1 - t) + .006, o.goz).kutu([s * .06, C[1] - .105, .355], [.03, .03, .02], '#1c1418').ic({ p: [s * .2, C[1] + .03, -.02], d: [0, 0, s * -1.2] }, () => h.koni([0, 0, 0], .05, .16, ten, { seg: 4 }));
    gozler(C[1] + .045, .185, .1, '#ff6a3a', [.05, .035, .03], .9); h.top([0, C[1] + .1, -.05], [.16, .14, .17], o.renk, { det: 0, puruz: .1 }); return;
  } else if (e.kuyruk) { // pullu
    h.top([0, C[1], -.03], [.18, .17, .2], ten, { det: 1 }).kutu([0, C[1] - .04, .2], [.17, .12, .3], ten, { tep: [.75, .85] }).kutu([0, C[1] - .12, .17], [.15, .05, .28], o.renk);
    for (const s of [-1, 1]) h.top([s * .105, C[1] + .08, .08], .05, ten, { det: 0 }).kutu([s * .13, C[1] + .085, .11], [.03, .035, .03], o.goz, { isi: .9 }).kutu([s * .045, C[1] + .03, .34], [.02, .02, .02], '#1c1418');
    for (let i = 0; i < 4; i++) h.koni([0, C[1] + .13 - i * .035, -.02 - i * .07], .04, .13, o.goz, { seg: 4, don: [-.5 - i * .2, 0, 0] }); return;
  } else if (e.balkabagi) {
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; h.top([Math.sin(a) * .09, C[1], Math.cos(a) * .09], [.13, .2, .13], i % 2 ? '#e07a22' : '#d2691a', { det: 1 }); }
    h.uzuv([0, C[1] + .17, 0], [.04, C[1] + .32, -.02], .035, .025, '#5f7a34'); for (const s of [-1, 1]) h.levha([s * .085, C[1] + .03, .212], [[-.045, -.03], [.045, -.03], [0, .05]], .03, '#ffdf6a', { isi: 1.8 });
    h.levha([0, C[1] - .08, .215], [[-.12, .02], [-.06, -.03], [0, -.01], [.06, -.03], [.12, .02], [.05, .012], [0, .03], [-.05, .012]], .03, '#ffdf6a', { isi: 1.8 });
    h.sil([0, C[1] + .15, 0], [.27, .3, .03], o.renk, { seg: 8 }).sil([.01, C[1] + .24, 0], [.09, .17, .18], koyu(o.renk, .1), { seg: 7 }); return;
  } else {
    h.top(C, P, ten, { det: 1, bic: (v) => { if (v.y < -.2) { v.x *= .9; v.z *= 1.02; } }, puruz: o.tas ? .1 : 0 }).kutu([0, .07, .075], [.2, .09, .15], ten, { tep: [1.3, 1.15] });
    if (e.cene) { h.kutu([0, .05, .11], [.32, .17, .26], koyu(ten, .15), { tep: [1.1, .9] }).kutu([0, .135, .17], [.24, .05, .14], '#ff7a1f', { isi: 2 }); for (let i = -2; i < 3; i++) h.koni([i * .055, .11, .23], .022, .09, '#e8dcc4', { seg: 4 }); }
    const y = C[1] - .005, z = .208;
    if (ie || e.isik === 1) gozler(y, z, .085, ie ?? o.goz, [.06, .045, .03], 1.8);
    else if (o.canavar) { gozler(y, z - .004, .088, '#2a1c1a', [.085, .075, .03]); gozler(y, z + .008, .085, o.goz, [.05, .045, .03], .8); }
    else { gozler(y, z, .085, '#f6efe4', [.066, .062, .028]); gozler(y - .003, z + .009, .08, o.goz && o.goz !== '#241a1c' ? o.goz : '#3a2a26', [.036, .05, .026]); }
    const kasR = o.canavar ? koyu(ten, .4) : K.sac === 'kel' ? koyu(ten, .5) : koyu(sac, .1);
    for (const s of [-1, 1]) h.kutu([s * .087, y + .06, z + .008], [.085, .02, .03], kasR, { don: [0, s * .3, o.canavar ? s * .28 : s * -.06] });
    if (e.burun) h.uzuv([0, C[1] + .0, .19], [0, C[1] - .16, .36], .05, .035, koyu(ten, .08), { seg: 5 }); else h.kutu([0, C[1] - .045, .222], [.05, .075, .07], koyu(ten, .06), { tep: [.7, .35], kay: [0, -.02] });
    if (!e.cene && !o.sakal) h.kutu([0, .1, .172 + (o.canavar ? .01 : 0)], [o.canavar ? .13 : .075, .016, .02], koyu(ten, .5));
    if (e.fildis || o.fildis) for (const s of [-1, 1]) h.koni([s * .06, .095, .178], .02, .08, '#f2ead6', { seg: 4, don: [.15, 0, s * -.12] });
    if (o.yara) h.kutu([-.1, C[1] - .02, .213], [.014, .16, .02], '#c9705f', { don: [0, -.35, .25] });
    if (o.bant) h.kutu([.088, y, z + .005], [.09, .08, .03], '#241c20', { don: [0, .3, 0] }).halka([0, y + .03, 0], .222, .012, '#241c20', { don: [Math.PI / 2 - .1, .18, 0], seg: 10 });
    kulak(e.kulak ?? o.kulak ?? .12);
    if (o.irkBoynuz) for (const s of [-1, 1]) h.boru([[s * .11, C[1] + .17, .07], [s * .17, C[1] + .28, .06], [s * .23, C[1] + .33, -.03], [s * .25, C[1] + .31, -.12]], (t) => .042 * (1 - t) + .006, koyu(ten, .55));
    if (o.kor) h.uzuv([-.13, C[1] + .1, .175], [-.06, C[1] + .02, .222], .01, .01, '#ff8a2c', { seg: 3, isi: 2 }).uzuv([.15, C[1] - .04, .16], [.09, C[1] - .12, .195], .01, .01, '#ff8a2c', { seg: 3, isi: 2 });
  }
  // Sakal
  if (o.sakal && !e.kemik) {
    h.top([0, .1, .055], [.215, .15 + (o.sakal > 1 ? .04 : 0), .185], sac, { det: 1, kes: (v) => v.y > .42 || (v.y > .05 && v.z > .55 && Math.abs(v.x) < .45) || v.z < -.3 });
    if (o.sakal > 1) h.koni([0, .06, .13], .13, -.24, sac, { seg: 6 }).sil([0, -.09, .13], [.05, .05, .03], ALTIN, { seg: 6 });
  }
  if ((o.sakal || o.biyik) && !e.kemik) for (const s of [-1, 1]) h.kutu([s * .045, C[1] - .098, .225], [.09, .035, .04], acik(sac, .05), { don: [0, s * .25, s * -.25], tep: [.8, .8] });
  // Saç; şapka varsa tepesi kısa kalır
  const kapali = ['kapuson', 'esarp', 'baslik'].includes(K.bas), sapkali = K.bas && !['tac', 'gozluk', 'bandana'].includes(K.bas);
  if (K.sac !== 'kel' && !o.canavar && !e.kemik && !kapali) {
    const uz = ['uzun', 'orgu', 'atkuyrugu', 'topuz'].includes(K.sac), b = K.bas === 'migfer' ? 1.01 : K.sac === 'kabarik' ? 1.24 : 1.1;
    h.top([0, C[1] + .015, -.008], [P[0] * b, P[1] * (sapkali ? 1.0 : b), P[2] * b], sac, { det: 1, puruz: K.sac === 'kabarik' || K.sac === 'daginik' ? .13 : .03, kes: (v) => (v.z > .1 && v.y < .42 && Math.abs(v.x) < .78) || v.y < (uz ? -.75 : -.4) || (v.z > .3 && v.y < .3) });
    if (!sapkali && K.bas !== 'bandana') h.kutu([-.06, C[1] + .165, .175], [.17, .075, .08], sac, { don: [-.35, -.2, .25], tep: [.8, .7] }).kutu([.09, C[1] + .165, .165], [.12, .07, .08], koyu(sac, .06), { don: [-.35, .3, -.3], tep: [.8, .7] });
    if (K.sac === 'uzun') h.sil([0, C[1] - .16, -.105], [.17, .2, .36], sac, { seg: 7, olc: [1, .5], puruz: .05 }); 
    if (K.sac === 'topuz' && !sapkali) h.top([0, C[1] + .24, -.11], .095, sac, { det: 1 });
    if (K.sac === 'atkuyrugu') h.boru([[0, C[1] + .1, -.2], [0, C[1] + .06, -.31], [.01, C[1] - .12, -.33], [.02, C[1] - .28, -.29]], (t) => .065 - t * .045, sac);
    if (K.sac === 'orgu') for (let i = 0; i < 5; i++) h.top([.0, C[1] - .1 - i * .075, -.2 - (i < 2 ? .02 : 0)], [.055 - i * .005, .05, .045], i % 2 ? sac : koyu(sac, .12), { det: 0 });
    if (K.sac === 'daginik' && !sapkali) for (let i = 0; i < 7; i++) { const a = r() * TAU, q = r.ara(.05, .15); h.ic({ p: [Math.sin(a) * q, C[1] + .19, Math.cos(a) * q - .03], d: [Math.cos(a) * .7 - .2, 0, -Math.sin(a) * .7] }, () => h.koni([0, 0, 0], .06, .13, sac, { seg: 4 })); }
  }
  // Başlıklar
  const br = o.basRenk ?? o.renk, y = C[1];
  switch (K.bas) {
    case 'hasir': h.sil([0, y + .13, 0], [.3, .38, .045], '#d8b565', { seg: 10, don: [-.08, 0, 0] }).sil([0, y + .2, 0], [.14, .2, .14], '#e2c179', { seg: 8 }).sil([0, y + .155, 0], [.2, .205, .035], '#8a3f2f', { seg: 8 }); break;
    case 'migfer': h.top([0, y + .03, 0], [.255, .27, .25], DEMIR, { det: 1, kes: (v) => v.y < -.1 && v.z > -.2 || v.y < -.55 || (v.z > .45 && v.y < .3) }).halka([0, y + .075, 0], .245, .022, KOYUDEMIR, { seg: 10 }).kutu([0, y + .02, .25], [.032, .15, .03], KOYUDEMIR).kutu([0, y + .26, -.01], [.035, .07, .32], KOYUDEMIR, { tep: [1, .6] });
      for (const s of [-1, 1]) h.kutu([s * .205, y - .06, .06], [.035, .17, .14], DEMIR, { tep: [1, 1.2] }); if (e.boynuz || e.tuy === undefined && o.tugVar) h.kutu([0, y + .33, -.08], [.05, .16, .34], o.renk, { tep: [.6, .8], don: [-.25, 0, 0] }); break;
    case 'sarik': h.halka([0, y + .12, -.005], .195, .075, br === '#f' ? br : '#efe4cc', { seg: 9, don: [Math.PI / 2 + .12, 0, 0] }).halka([0, y + .19, -.01], .15, .07, '#e2d3b2', { seg: 9, don: [Math.PI / 2 - .15, 0, 0] }).top([0, y + .23, 0], [.13, .1, .13], br, { det: 1 }).top([0, y + .16, .25], .035, '#c8344a', { det: 0, isi: .3 }); break;
    case 'sapka': h.ic({ p: [0, y + .14, -.01], d: [-.1, 0, .12] }, () => { h.sil([0, 0, 0], [.34, .33, .035], koyu(br, .1), { seg: 10 }).sil([0, .09, 0], [.17, .21, .17], br, { seg: 8 }).sil([0, .035, 0], [.215, .218, .04], ALTIN, { seg: 8 }); h.boru([[.2, .04, .02], [.28, .18, -.06], [.27, .3, -.2], [.2, .34, -.33]], (t) => .012 + Math.sin(t * 3) * .032, '#f0e6d2', { seg: 4 }); }); break;
    case 'baslik': h.top([0, y + .02, -.01], [.26, .275, .255], br, { det: 1, kes: (v) => v.z > .28 && v.y < .42 && Math.abs(v.x) < .85 || v.y < -.8 }).sil([0, y - .17, -.06], [.21, .27, .2], br, { seg: 8, acik: 1, kes: (v) => v.z > .45 }).halka([0, y + .1, .005], .245, .02, ALTIN, { seg: 10, don: [Math.PI / 2 + .06, 0, 0] }).top([0, y + .115, .255], .03, '#8df0c0', { det: 0, isi: .8 }); break;
    case 'sivri': h.ic({ p: [0, y + .13, -.015], d: [-.12, 0, .06] }, () => { h.sil([0, 0, 0], [.36, .4, .035], br, { seg: 10, puruz: .03 }).sil([0, .12, 0], [.15, .225, .23], br, { seg: 8 }).sil([0, .035, 0], [.228, .232, .05], ALTIN, { seg: 8 }).kutu([0, .035, .225], [.075, .075, .03], '#e8d9a8'); h.uzuv([0, .22, 0], [.03, .4, -.06], .15, .075, br).uzuv([.03, .39, -.055], [.12, .5, -.15], .078, .008, br); }); break;
    case 'kapuson': h.top([0, y + .015, -.02], [.28, .29, .275], br, { det: 1, kes: (v) => v.z > .42 && v.y < .52 && Math.abs(v.x) < .72 || v.y < -.82 }).uzuv([0, y + .12, -.15], [0, y - .03, -.36], .16, .02, br).sil([0, y - .19, -.02], [.21, .285, .16], koyu(br, .08), { seg: 9, acik: 1 });
      if (!o.canavar && !e.kemik && K.sac !== 'kel') h.kutu([-.02, y + .16, .19], [.24, .07, .06], sac, { don: [-.3, 0, .12], tep: [.8, .7] }); break;
    case 'esarp': h.top([0, y + .01, -.01], [.26, .275, .255], br, { det: 1, kes: (v) => v.z > .3 && v.y < .5 && Math.abs(v.x) < .8 || v.y < -.75 }).top([0, .02, .13], [.05, .04, .04], br, { det: 0 }).kutu([0, -.05, .14], [.12, .13, .03], koyu(br, .1), { tep: [.4, 1] }); break;
    case 'tac': h.sil([0, y + .19, 0], [.215, .2, .075], ALTIN, { seg: 10, acik: 1 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; h.koni([Math.sin(a) * .205, y + .21, Math.cos(a) * .205], .035, .12, ALTIN, { seg: 4 }); if (i % 2 === 0) h.top([Math.sin(a) * .21, y + .19, Math.cos(a) * .21], .022, i ? '#3f8fd0' : '#d03a4a', { det: 0, isi: .3 }); } break;
    case 'bandana': h.top([0, y + .03, 0], [.245, .255, .24], br, { det: 1, kes: (v) => v.y < .28 }).halka([0, y + .1, 0], .232, .025, koyu(br, .15), { seg: 10 }).kutu([.03, y + .04, -.26], [.05, .16, .03], br, { don: [.35, 0, .3] }).kutu([-.03, y + .03, -.26], [.05, .18, .03], koyu(br, .1), { don: [.35, 0, -.25] }); break;
    case 'asci': h.sil([0, y + .2, 0], [.19, .205, .13], '#f4efe4', { seg: 9 }).top([0, y + .32, 0], [.24, .12, .24], '#fbf7ee', { det: 1, puruz: .08 }); break;
    case 'soytari': h.top([0, y + .03, -.01], [.25, .26, .245], br, { det: 1, kes: (v) => v.y < -.1 && v.z > -.3 || (v.z > .35 && v.y < .42) }); for (const [s, c] of [[-1, '#e8b63c'], [1, br]]) h.boru([[s * .1, y + .17, 0], [s * .25, y + .33, 0], [s * .39, y + .25, .02], [s * .42, y + .1, .03]], (t) => .1 * (1 - t) + .02, c).top([s * .42, y + .07, .03], .04, ALTIN, { det: 0 }); break;
    case 'gozluk': for (const s of [-1, 1]) h.halka([s * .088, y - .005, .235], .055, .012, ALTIN, { don: [0, s * .15, 0], seg: 8 }).uzuv([s * .14, y, .23], [s * .215, y + .01, .04], .007, .007, ALTIN, { seg: 3 }); h.kutu([0, y, .245], [.05, .012, .012], ALTIN); break;
  }
  if (e.migfer && !K.bas) h.top([0, y + .04, 0], [.235, .25, .235], KOYUDEMIR, { det: 1, kes: (v) => v.y < .05 }).kutu([0, y + .3, -.03], [.03, .16, .3], '#8a2430', { tep: [.7, .7] });
  if (e.maske) { h.top([0, y - .1, .02], [.24, .155, .22], o.goz, { det: 1, kes: (v) => v.y > .55 }).kutu([.02, y - .2, -.2], [.1, .16, .04], o.goz, { don: [.3, 0, .2] }); if (!K.bas) h.top([0, y + .05, -.01], [.245, .24, .24], o.renk, { det: 1, kes: (v) => v.y < .2 }); }
  if (e.tuy && !e.gaga) for (const [i, c] of [[-1, '#c23a2e'], [0, '#e8b63c'], [1, '#3f8f8a']]) h.kutu([i * .05, y + .34, -.09], [.045, .24, .02], c, { don: [-.35, 0, i * -.3], tep: [.35, 1] });
}

// ---- kapılar ----
const sadeSac = (r) => r.sec(SACLAR);
export function rolModel(id, tohum) {
  const q = rol(id) ?? rol('koylu'), r = tohumlu(`rol|${id}|${tohum}`), kiz = r.sans(.45) && !['nine', 'dede', 'kesis'].includes(q.id) || q.id === 'nine', e = { ...q.ek };
  const ten = r.sec(TENLER), yas = e.yasli || r.sans(.12), renk = karis(q.renk, r.sec(['#a04a3a', '#3f6a8a', '#5f7f4a', '#c09a50', '#6a4a7a']), r.ara(0, .28));
  return insan({ tohum: `${id}|${tohum}`, ten, sac: yas ? r.sec(['#d8d4cc', '#a8a5a2']) : sadeSac(r), renk, kiyafet: q.kiyafet, bas: q.bas, el: q.el, ek: e, kambur: e.kambur ? .6 : 0, kas: e.kas ? 1.25 : r.ara(.94, 1.08), ince: kiz ? .9 : 1, gobek: e.gobek,
    sacTip: kiz ? r.sec(['uzun', 'topuz', 'orgu', 'atkuyrugu', 'kabarik']) : q.id === 'kesis' ? 'kel' : r.sec(['kisa', 'kisa', 'daginik', 'kabarik', 'kel']), sakal: kiz || q.id === 'cocuk' ? 0 : q.id === 'dede' || q.id === 'buyucu' ? 2 : r.sans(.42) ? 1 : 0, biyik: !kiz && q.id !== 'cocuk' && r.sans(.25),
    on: q.id === 'asci' ? '#f0eadc' : q.id === 'hanci' ? '#cbbd9e' : undefined, basRenk: ['buyucu', 'cadi', 'kahin', 'avci', 'hirsiz', 'casus', 'tarikat'].includes(q.id) ? koyu(renk, .08) : undefined, kafa: q.id === 'cocuk' ? 1.25 : 1, boy: (e.boy ?? 1) * r.ara(.95, 1.05), tugVar: q.id === 'sovalye' });
}
export function oyuncuModel(k) {
  const s = sinif(k.sinif), g = s.gorunus, q = IRK[k.irk] ?? {}, y = gorunusOku(k.gorunus), r = tohumlu(`oyuncu|${k.id}|${k.ad}`), e = { ...g.ek };
  const sakal = y.sakal ?? (q.sakal && r.sans(.75) ? q.sakal : k.irk === 'elf' || k.irk === 'bucukluk' || k.irk === 'tastenli' ? 0 : r.sans(.3) ? 1 : 0);
  // Aynı sınıftan iki oyuncu farklı tonda görünür
  const renk = karis(g.renk, r.sec(['#a8402f', '#2f7a8a', '#c08a2f', '#6a3f8a', '#4a7f45', '#33507a']), r.ara(.05, .42));
  return insan({ tohum: k.id + k.ad, ten: y.ten ?? r.sec(q.ten ?? TENLER), sac: y.sac ?? r.sec(q.sac ?? SACLAR), sacTip: y.sacTip ?? (q.sacTip ? r.sec(q.sacTip) : undefined), sakal, biyik: y.biyik, yara: y.yara, bant: y.bant, goz: y.goz, isikGoz: q.isikGoz,
    renk, kiyafet: g.kiyafet, bas: g.bas, el: g.el, ek: e, kas: (q.kas ?? 1) * (y.kas ?? 1), ince: (q.ince ?? 1) * (y.ince ?? 1), gobek: y.gobek, kafa: (q.kafa ?? 1) * 1.04, kulak: q.kulak, fildis: q.fildis, irkBoynuz: q.boynuz, kor: q.kor, tas: q.tas, boy: q.boy ?? 1, arma: k.sinif, vurgu: '#d9a83c', tugVar: 1, pelerinRenk: k.sinif === 'savasci' ? karis('#8a2c30', renk, .3) : undefined });
}
export function ikiAyakli(id, tohum) {
  const c = yaratik(id), e = { ...c.ek }, [ten, renk, goz] = c.renk;
  if (!e.silah && !e.uzat) e.pence = 1; if (e.kurt || e.boynuz || e.kuyruk) e.pence = 1; if (e.kurt) e.kemer0 = 1; if (e.pence && !e.kiyafet) e.ciplak = 1;
  if (e.gaga || e.boynuz) e.ciplak ??= 0;
  const halk = ['haydut', 'haydutbasi', 'tarikatci'].includes(id), r = tohumlu(`${id}|${tohum}`);
  return insan({ tohum: `${id}|${tohum}`, ten: halk ? r.sec(TENLER) : ten, renk, goz, canavar: !halk, isikGoz: e.isik ? goz : e.kemik ? goz : undefined, kiyafet: e.kiyafet ?? 'ciplak', bas: e.kapuson ? 'kapuson' : '', el: e.silah ?? '', ek: { ...e, isik: id === 'goblinsaman' ? goz : e.isik, kulak: e.kulak }, kas: e.kas, kambur: e.kambur, kol: e.kol, kafa: e.kafa, gobek: e.gobek, sakal: e.sakal ? 2 : 0, sac: e.sakal ? '#eef4f8' : halk ? sadeSac(r) : '#2a2023', sacTip: halk ? r.sec(['kisa', 'daginik', 'uzun']) : 'kel', kor: id === 'kozyiyen', boy: c.boy * (1 + (r() - .5) * .08), kusBasi: e.gaga, yuvarlakKalkan: 1 });
}
