// İnsansı olmayan bütün canavarlar; gövde planı + katalogdaki ekler. Yüzleri +z'ye bakar, yere y=0'da basar.
import { Figur, SAYDAM, HAYAL, karis, koyu, acik, TAU } from './kalip.js';
import { tohumlu } from '../ortak/tohum.mjs';
import { yaratik } from '../ortak/katalog.mjs';
import { DEMIR, KOYUDEMIR, AHSAP, ALTIN } from './esya.js';
const KEMIK = '#f0e8d4', KARA = '#17121a', S = [-1, 1], sin = Math.sin, cos = Math.cos;

// Zarlı ya da tüylü kanat: kolu, parmakları ve aradaki zarı çizer
function kanat(f, ad, s, mil, { ac = 1.5, boy = 1, renk, zar, tuylu, ust = 'govde', yirtik }) {
  const k = f.parca(ad, mil, ust), [X, Y, Z] = mil, N = (x, y, z) => [X + s * x * ac, Y + y * boy, Z + z];
  if (tuylu) {
    const dir = N(.42, .34, -.04), uc = N(.8, .42, -.1);
    k.uzuv(mil, dir, .09 * ac, .07 * ac, renk).uzuv(dir, uc, .07 * ac, .03 * ac, renk);
    for (let kat = 0; kat < 2; kat++) for (let i = 0; i < 8; i++) {
      const t = i / 7, a = t < .5 ? [0, 1, 2].map((j) => mil[j] + (dir[j] - mil[j]) * t * 2) : [0, 1, 2].map((j) => dir[j] + (uc[j] - dir[j]) * (t - .5) * 2);
      const L = (kat ? .3 : .52) * boy * (.75 + t * .5), ya = .1 + t * 1.15, g = .075 * ac, q = [a[0] + s * sin(ya) * L, a[1] - cos(ya) * L, a[2] - .06 + kat * .05], n = [cos(ya) * g * s, sin(ya) * g, 0];
      const c = kat ? acik(renk, .06 + (i % 2) * .08) : i % 2 ? zar : karis(zar, renk, .3);
      k.yuzey([[a[0] - n[0], a[1] - n[1], a[2]], [a[0] + n[0], a[1] + n[1], a[2]], [q[0] + n[0] * .8, q[1] + n[1] * .8, q[2]], [q[0] + s * sin(ya) * .07, q[1] - cos(ya) * .07, q[2]], [q[0] - n[0] * .8, q[1] - n[1] * .8, q[2]]], c);
    }
    return;
  }
  const bilek = N(.42, .56, -.06), P = [N(1.02, .52, -.22), N(.96, .02, -.28), N(.66, -.26, -.28), N(.3, -.28, -.2)], dip = N(.02, -.3, -.12);
  k.uzuv(mil, bilek, .07 * boy, .05 * boy, renk).koni([bilek[0], bilek[1], bilek[2]], .035, .13, KEMIK, { seg: 4 });
  P.forEach((p, i) => k.uzuv(bilek, p, .035 * boy, .008, renk, { seg: 4 }));
  const uclar = [...P, dip];
  for (let i = 0; i < uclar.length - 1; i++) {
    const a = uclar[i], b = uclar[i + 1], o = [0, 1, 2].map((j) => (a[j] + b[j]) / 2 * .8 + bilek[j] * .2);
    if (yirtik && i % 2) { const u = [0, 1, 2].map((j) => o[j] * .5 + bilek[j] * .5); k.yuzey([bilek, a, u], zar).yuzey([bilek, u, b], koyu(zar, .1)); } else k.yuzey([bilek, a, o], zar).yuzey([bilek, o, b], koyu(zar, .08));
  }
  k.yuzey([bilek, dip, mil], koyu(zar, .1));
}
const goz2 = (k, y, z, a, renk, b = .05, isi = .35) => { for (const s of S) k.kutu([s * a, y, z], [b * .7, b, b * 1.2], koyu(renk, .9), { don: [0, s * .5, 0] }).kutu([s * a * 1.06, y, z + b * .32], [b * .62, b * .68, b * .9], renk, { isi, don: [0, s * .5, 0] }); };
const dis = (k, y, z, w, n, boy, asagi = 1) => { for (let i = 0; i < n; i++) k.koni([(i / (n - 1) - .5) * w, y, z - Math.abs(i / (n - 1) - .5) * .05], boy * .32, -boy * asagi, KEMIK, { seg: 4 }); };

const PLAN = {
  dort(f, c, r) {
    const [A, B, G] = c.renk, e = c.ek, K = e.kalin ?? 1, bc = e.bacak ?? 1, alcak = bc < .7, L = .58 * bc, W = .22 * K, by = L + .16 * K, ZA = -.45, ZO = .4, isi = e.isik ? 1.6 : .3, ic = e.isik ? G : null;
    const a = f.parca('alt');
    for (const s of S) for (const [z, on] of [[ZO, 1], [ZA, 0]]) {
      const X = s * (alcak ? W * 1.35 : W * .72), kl = .085 * (.5 + .5 * K) * (alcak ? 1.05 : 1), ust = [s * W * .62, by - .02, z], dz = [X * 1.05, L * .5, z + (on ? .03 : -.1)], al = [X, .05, z + (on ? .02 : .02)];
      a.uzuv(ust, dz, kl * (on ? 1.35 : 1.7), kl * .85, A).uzuv(dz, [al[0], .07, al[2]], kl * .82, kl * .6, K > 1.2 ? A : koyu(A, .1)).top(dz, kl * .84, A, { det: 0 });
      if (e.boynuz && !e.boynuz.startsWith('burun')) a.kutu([al[0], .045, al[2] + .02], [kl * 1.5, .09, kl * 1.8], koyu(G, .6), { tep: [.75, .75] });
      else { a.kutu([al[0], .04, al[2] + .05], [kl * 2.1, .08, kl * 2.9], koyu(A, .16), { tep: [.75, .7], kay: [0, -.1] }); for (const i of [-1, 0, 1]) a.uzuv([al[0] + i * kl * .6, .035, al[2] + .05 + kl * 1.2], [al[0] + i * kl * .65, .01, al[2] + .05 + kl * 1.75], .015, .003, K > 1.2 ? KEMIK : KARA, { seg: 4 }); }
      if (ic) a.uzuv([X * 1.2, .1, al[2] + .055], [X * 1.2, L * .4, z + .05], .012, .004, ic, { seg: 3, isi });
    }
    const g = f.parca('govde', [0, by, 0]);
    g.top([0, by + .05 * K, ZO - .06], [W * 1.2, W * 1.32, .33], A, { det: 1, puruz: .06, bic: (v) => { if (v.y < -.5) v.y *= .92; } });
    g.top([0, by + .02 * K, ZA + .08], [W * 1.12, W * 1.16, .3], A, { det: 1, puruz: .06 }).sil([0, by + .02 * K, 0], [W * 1.02, W * 1.1, .55], A, { seg: 8, don: [Math.PI / 2, 0, 0] });
    g.top([0, by - W * .6, .02], [W * .74, W * .62, .5], B, { det: 1 });
    const hy = by + (alcak ? .12 : .32) * (.6 + .4 * bc) + (K > 1.3 ? .02 : 0), hz = ZO + (alcak ? .34 : .36) + (K - 1) * .16;
    if (ic) for (const s of S) for (let i = 0; i < 4; i++) g.uzuv([s * W * 1.12, by + .12 * K, .28 - i * .2], [s * W * 1.18, by - .06, .22 - i * .2], .015, .004, ic, { seg: 3, isi });
    if (e.diken) for (let i = 0; i < 7; i++) { const t = i / 6; g.koni([0, by + W * 1.12 - Math.abs(t - .4) * .05, ZO - .02 - t * .84], .055, .15 + (.5 - Math.abs(t - .4)) * .16, ic ?? (c.id === 'buzayisi' ? '#a9e2f7' : B), { seg: 4, don: [-.5, 0, 0], isi: ic ? .9 : 0 }); }
    if (e.kanat) for (const s of S) kanat(f, s < 0 ? 'kanatG' : 'kanatS', s, [s * W * .9, by + W * .95, .18], { ac: 1.25, boy: 1.35, renk: A, zar: B, tuylu: 1 });
    const bas = (hx, don) => {
      const h = f.parca(hx ? 'kafa' + (hx < 0 ? 'G' : 'S') : 'kafa', [hx * .6, by + .12 * K, ZO + .05], 'govde'), kc = .92 + (K - 1) * .5;
      h.uzuv([hx * .5, by + .1 * K, ZO + .02], [hx, hy, hz - .02], W * .95, .15 * kc, A, { seg: 7 });
      if (e.yele) { const Q = e.yele > 1, yr = ic ? karis(B, G, .25) : B; if (Q) { for (let i = 0; i < 13; i++) { const u = i / 13 * TAU; h.ic({ p: [sin(u) * .17, hy + .0 + cos(u) * .18, hz - .06], d: [0, 0, -u] }, () => h.koni([0, 0, 0], .13, .24, i % 2 ? yr : koyu(yr, .15), { seg: 4 })); } h.top([0, hy - .06, hz - .15], [.28, .32, .2], yr, { det: 1, puruz: .16 }); }
        else for (let i = 0; i < 6; i++) { const t = i / 5; h.ic({ p: [0, hy + .17 * kc - t * .1 + (t > .6 ? .03 : 0), hz - .06 - t * .42], d: [-.75, 0, 0] }, () => h.koni([0, 0, 0], .075, .19, i % 2 ? yr : ic ?? koyu(yr, .15), { seg: 4, isi: ic && !(i % 2) ? .7 : 0 })); } }
      h.ic({ p: [hx, hy, hz], d: [0, don, 0], o: kc }, () => {
        if (e.gaga) {
          h.top([0, 0, 0], [.21, .21, .2], c.id === 'grifon' ? B : A, { det: 1 });
          if (c.id === 'baykusayi') { for (const s of S) h.top([s * .09, .02, .15], [.1, .1, .04], B, { det: 1 }).kutu([s * .085, .025, .19], [.075, .085, .03], G, { isi: .5 }).kutu([s * .08, .025, .206], [.035, .05, .02], KARA).ic({ p: [s * .14, .15, .02], d: [0, 0, s * -.4] }, () => h.koni([0, 0, 0], .06, .2, A, { seg: 4 })); h.uzuv([0, -.02, .18], [0, -.13, .27], .05, .006, '#3b3234', { seg: 4 }); }
          else { h.uzuv([0, -.01, .14], [0, .0, .27], .1, .075, G, { seg: 6 }).uzuv([0, .005, .26], [0, -.13, .35], .075, .008, G, { seg: 6 }); goz2(h, .06, .12, .14, '#ffdf5a', .055); for (const s of S) h.kutu([s * .13, .1, .13], [.09, .02, .1], koyu(A, .2), { don: [.2, s * .4, s * .3] }).ic({ p: [s * .13, .16, -.05], d: [-.4, 0, s * -.3] }, () => h.koni([0, 0, 0], .05, .18, A, { seg: 4 })); }
          return;
        }
        const bur = e.burun ?? (alcak ? 1.15 : e.boynuz ? 1.15 : 1), gen = e.boynuz === 'burun' ? 1.15 : 1;
        h.top([0, 0, 0], [.165 * gen, .165, .185], A, { det: 1 });
        h.kutu([0, -.045, .16 + .1 * bur], [.17 * gen, .125, .24 * bur], karis(A, B, .25), { tep: [.72, .85], kay: [0, -.05] }).kutu([0, -.12, .14 + .09 * bur], [.135 * gen, .05, .22 * bur], B, { tep: [1.1, 1.05] });
        if (!alcak) h.kutu([0, .0, .275 + .2 * bur], [.075 * gen, .05, .04], KARA); else for (const s of S) h.kutu([s * .04, .015, .27 + .2 * bur], [.025, .025, .03], KARA);
        goz2(h, .062, .115, .1 * gen, e.boynuz && !e.isik ? '#2a1a14' : G, .055, isi);
        for (const s of S) {
          h.kutu([s * .1 * gen, .105, .12], [.08, .024, .1], koyu(A, .25), { don: [.25, s * .4, s * .3] });
          if (e.dis) h.koni([s * .055, -.085, .2 + .16 * bur], .017, -.075, KEMIK, { seg: 4 });
          if (e.dis && bur > 1.3) for (let i = 0; i < 4; i++) h.koni([s * .07, -.09, .16 + i * .08], .013, -.05, KEMIK, { seg: 4 });
          if (e.fildis) h.boru([[s * .075, -.1, .24], [s * .13, -.06, .3], [s * .13, .05, .31]], (t) => .026 - t * .02, G);
          const kb = e.kulak ?? (e.yele || e.boynuz ? .7 : 0);
          if (kb) { const yuv = K > 1.35 || kb > 1.25 || e.yele > 1; h.ic({ p: [s * .115, .12, -.04], d: [0, s * .3, s * (e.boynuz ? -1.1 : -.28)] }, () => yuv ? h.top([0, .04, 0], [.075 * kb, .08 * kb, .03], A, { det: 1 }).top([0, .04, .015], [.048 * kb, .05 * kb, .026], B, { det: 0 }) : h.koni([0, -.02, 0], .068, .19 * kb, A, { seg: 4 }).koni([0, -.01, .02], .04, .13 * kb, B, { seg: 4 })); }
          if (e.boynuz === 'geyik') { const q = (n, r0) => h.boru(n.map((x) => [s * x[0], x[1], x[2]]), (t) => r0 * (1 - t * .8), G, { seg: 5 }); q([[.07, .13, -.03], [.18, .32, -.1], [.33, .5, -.12], [.34, .74, -.04]], .034); q([[.18, .32, -.1], [.15, .5, .04]], .022); q([[.3, .46, -.12], [.48, .6, -.1]], .022); q([[.335, .6, -.09], [.46, .78, -.12]], .018); }
          if (e.boynuz === 'koc') h.boru([[s * .07, .12, -.03], [s * .17, .2, -.12], [s * .25, .1, -.2], [s * .27, -.05, -.12], [s * .27, -.06, .03], [s * .3, .03, .07]], (t) => .062 * (1 - t) + .012, G);
        }
        if (e.boynuz === 'burun') h.koni([0, .02, .3], .075, .36, G, { seg: 6, don: [.3, 0, 0] }).koni([0, .06, .16], .05, .15, G, { seg: 5, don: [.2, 0, 0] });
        if (c.id === 'keci') h.koni([0, -.14, .22], .045, -.16, B, { seg: 4 });
      });
    };
    if (e.bas === 2) { bas(-.2, -.32); bas(.2, .32); } else bas(0, 0);
    const kt = e.kuyruk ?? 'kisa', kz = ZA - .16, q = f.parca('kuyruk', [0, by + .1 * K, kz], 'govde'), ky = by + .1 * K;
    if (kt === 'pof') q.uzuv([0, ky, kz], [0, ky - .1, kz - .2], .06, .1, A).uzuv([0, ky - .1, kz - .2], [0, ky - .26, kz - .42], .1, .012, ic ? G : B, { isi: ic ? .8 : 0 });
    else if (kt === 'ince') q.boru([[0, ky, kz], [0, ky - .12, kz - .2], [.05, ky - .08, kz - .4], [.1, ky + .08, kz - .52]], (t) => .042 * (1 - t) + .01, c.id === 'sican' ? B : A);
    else if (kt === 'pus') q.boru([[0, ky, kz], [0, ky - .16, kz - .16], [0, ky - .2, kz - .34], [0, ky - .06, kz - .46]], () => .03, A).top([0, ky - .0, kz - .5], [.075, .1, .08], B, { det: 1, puruz: .15 });
    else if (kt === 'uzun') { q.boru([[0, ky - .05, kz + .06], [0, ky - .14, kz - .22], [.06, ky * .45, kz - .5], [.18, ky * .22, kz - .72], [.34, .05, kz - .86]], (t) => .15 * K * (1 - t) + .015, A); if (e.diken) for (let i = 0; i < 4; i++) q.koni([i * .03, ky - .02 - i * .1, kz - .12 - i * .14], .04, .11, B, { seg: 4 }); }
    else q.uzuv([0, ky, kz + .02], [0, ky + .02, kz - .12], .065, .02, B);
  },

  bocek(f, c) {
    const [A, B, G] = c.renk, e = c.ek, n = e.bacak / 2, ky = .38, a = f.parca('alt'), g = f.parca('govde', [0, ky, 0]), isi = e.isik ? 1.5 : .3, yen = c.id === 'yengec', kab = !!e.kabuk, akrep = !!e.igne;
    for (const s of S) for (let i = 0; i < n; i++) {
      const u = (i / (n - 1) - .5) * (yen ? 1.1 : 1.9), z0 = -u * .28 + (akrep ? .02 : .08), dx = cos(u), dz = -sin(u), G1 = [s * (yen ? .38 : .15), ky, z0], D = [s * (.3 + .28 * dx) + (yen ? s * .16 : 0), ky + (kab ? .16 : .34), z0 + dz * .36], U = [s * (.42 + .52 * dx) + (yen ? s * .1 : 0), .01, z0 + dz * .78];
      a.uzuv(G1, D, .05, .042, A).top(D, .046, B, { det: 0 }).uzuv(D, U, .042, .007, e.isik ? karis(A, G, .25) : koyu(A, .1));
      if (e.diken) a.koni([D[0], D[1], D[2]], .03, .12, B, { seg: 4 });
    }
    if (kab && !yen) { g.top([0, ky + .1, -.1], [.36, .32, .5], A, { det: 1 }).kutu([0, ky + .37, -.16], [.02, .1, .72], koyu(A, .4)); for (const s of S) g.top([s * .06, ky + .14, -.16], [.33, .32, .47], s < 0 ? A : B === A ? A : karis(A, B, .22), { det: 1, kes: (v) => v.x * s < .02 }); g.top([0, ky + .08, .36], [.27, .22, .18], B, { det: 1 }); }
    else if (yen) { g.top([0, ky + .08, 0], [.52, .24, .38], A, { det: 1, puruz: .1 }).top([0, ky - .02, .02], [.48, .16, .35], B, { det: 1 }); for (let i = 0; i < 6; i++) g.koni([(i - 2.5) * .13, ky + .22 - Math.abs(i - 2.5) * .03, -.04 - (i % 2) * .1], .045, .1, B, { seg: 4 }); }
    else { g.top([0, ky + .02, .1], [.22, .17, .26], A, { det: 1 }); if (!akrep) { const kr = .3 * (e.karin ?? 1); g.top([0, ky + .16, -.24 - kr * .75], [kr, kr * .88, kr * 1.12], A, { det: 1, puruz: .08 }); for (let i = 0; i < 3; i++) g.top([0, ky + .16 + kr * .74 - i * .05, -.2 - kr * .6 - i * .13], [.07 - i * .012, .05, .06], i === 1 ? G : B, { det: 0, isi: i === 1 ? .6 : 0 }); if (e.diken) for (let i = 0; i < 8; i++) { const u = i / 8 * TAU; g.ic({ p: [sin(u) * kr * .6, ky + .16 + kr * .55, -.24 - kr * .75 + cos(u) * kr * .6], d: [cos(u) * .7, 0, -sin(u) * .7] }, () => g.koni([0, 0, 0], .05, .2, B, { seg: 4 })); } }
      else { for (let i = 0; i < 4; i++) g.top([0, ky + .04, -.12 - i * .15], [.24 - i * .025, .15, .13], i % 2 ? B : A, { det: 1 });
        const q = f.parca('kuyruk', [0, ky + .05, -.62], 'govde'), N = [[0, ky + .05, -.62], [0, ky + .22, -.86], [0, ky + .52, -.92], [0, ky + .8, -.78], [0, ky + .92, -.52]]; for (let i = 0; i < 4; i++) q.uzuv(N[i], N[i + 1], .09 - i * .008, .075 - i * .008, i % 2 ? B : A).top(N[i + 1], .088 - i * .006, i % 2 ? A : B, { det: 0 });
        q.top([0, ky + .92, -.48], [.09, .1, .1], A, { det: 1 }).boru([[0, ky + .92, -.42], [0, ky + .9, -.3], [0, ky + .78, -.24]], (t) => .04 * (1 - t) + .004, e.isik ? G : KARA, { isi: e.isik ? 1.6 : 0 }); if (e.isik) for (let i = 0; i < 4; i++) g.kutu([0, ky + .19, -.05 - i * .15], [.2, .015, .035], G, { isi: 1.6 }); } }
    const h = f.parca('kafa', [0, ky + .04, kab ? .46 : .3], 'govde'), hz = yen ? .34 : kab ? .54 : .4, hy = ky + (yen ? .1 : .05);
    if (!yen) h.top([0, hy, hz], [.15, .13, .14], karis(A, B, .15), { det: 1 });
    if (yen) for (const s of S) h.uzuv([s * .12, hy + .06, hz - .02], [s * .14, hy + .24, hz + .06], .025, .02, B).top([s * .14, hy + .27, hz + .06], .05, G, { det: 1 });
    else { for (const s of S) { h.top([s * .062, hy + .045, hz + .105], .042, G, { det: 0, isi: Math.max(isi, .7) }); if (n === 4 && !akrep) h.top([s * .11, hy + .075, hz + .06], .028, G, { det: 0, isi: .7 }).top([s * .035, hy + .1, hz + .08], .024, G, { det: 0, isi: .7 }); h.boru([[s * .06, hy - .06, hz + .1], [s * .08, hy - .1, hz + .2], [s * .03, hy - .17, hz + .24]], (t) => .032 * (1 - t) + .005, KARA); if (n === 3) h.boru([[s * .06, hy + .1, hz + .08], [s * .16, hy + .28, hz + .16], [s * .22, hy + .26, hz + .36]], () => .014, KARA); } }
    if (e.boynuz) h.boru([[0, hy + .06, hz + .08], [0, hy + .16, hz + .28], [0, hy + .4, hz + .42], [0, hy + .62, hz + .4]], (t) => .085 * (1 - t) + .014, G);
    if (e.kiskac) for (const s of S) {
      const k = f.parca(s < 0 ? 'kolG' : 'kolS', [s * (yen ? .4 : .16), ky, .2], 'govde'), o = e.kiskac, D = [s * (yen ? .72 : .48), ky + .12, .38], H = [s * (yen ? .56 : .38), ky + (yen ? .24 : .1), .72];
      if (o < .8) { h.boru([[s * .05, hy - .05, hz + .1], [s * .15, hy - .06, hz + .26], [s * .03, hy - .06, hz + .4]], (t) => .04 * (1 - t) + .008, B); continue; }
      k.uzuv([s * (yen ? .4 : .16), ky, .2], D, .06, .055, A).top(D, .065, B, { det: 0 }).uzuv(D, H, .055, .05, A).top([H[0], H[1], H[2] + .06], [.13 * o, .1 * o, .15 * o], A, { det: 1 });
      k.uzuv([H[0] + s * .05, H[1], H[2] + .14], [H[0] + s * .04, H[1] + .02, H[2] + .42 * o], .065 * o, .008, B, { seg: 5 }).uzuv([H[0] - s * .07, H[1], H[2] + .13], [H[0] - s * .02, H[1] + .02, H[2] + .36 * o], .045 * o, .008, A, { seg: 5 });
    }
  },

  yilan(f, c) {
    const [A, B, G] = c.renk, e = c.ek, K = e.kalin ?? 1, a = f.parca('alt'), g = f.parca('govde', [0, .12, 0]);
    if (e.agiz) { // yerden fışkıran solucan
      const N = [[0, -.1, -.1], [0, .35, -.16], [.03, .72, -.1], [.0, 1.02, .08], [-.02, 1.16, .34]];
      for (let i = 0; i < 9; i++) { const u = i / 9 * TAU; a.top([sin(u) * .36, .03, cos(u) * .34 - .1], [.14, .09, .13], koyu(karis(A, '#8a7458', .5), .1), { det: 0, puruz: .2 }); }
      const nk = []; for (let i = 0; i < 12; i++) { const t = i / 11 * 4, j = Math.min(3, Math.floor(t)), u = t - j; nk.push([0, 1, 2].map((d) => N[j][d] + (N[j + 1][d] - N[j][d]) * (u * u * (3 - 2 * u) * .4 + u * .6))); }
      for (let i = 0; i < 11; i++) g.uzuv(nk[i], nk[i + 1], .2 * K * (1 - i * .012), .18 * K * (1 - i * .012), i % 2 ? A : B, { seg: 8 });
      if (e.diken) for (let i = 2; i < 10; i++) for (const s of S) g.uzuv([nk[i][0] + s * .13 * K, nk[i][1], nk[i][2] - .1], [nk[i][0] + s * .28 * K, nk[i][1] + .06, nk[i][2] - .24], .045, .004, A, { seg: 4 });
      const h = f.parca('kafa', nk[10], 'govde'), M = nk[11]; h.ic({ p: M, d: [1.15, 0, 0] }, () => { h.sil([0, .06, 0], [.22 * K, .17 * K, .16], A, { seg: 9, acik: 1 }).sil([0, .06, 0], [.17 * K, .05, .12], '#7d2434', { seg: 9 }).halka([0, .13, 0], .2 * K, .035 * K, B, { seg: 9 }); if (c.id === 'kemiksolucan') h.top([0, .1, 0], .07, G, { det: 0, isi: 1.8 });
        for (let kat = 0; kat < 2; kat++) for (let i = 0; i < 9; i++) { const u = (i + kat * .5) / 9 * TAU, q = (kat ? .13 : .185) * K; h.uzuv([sin(u) * q, .13, cos(u) * q], [sin(u) * q * .45, .24 - kat * .05, cos(u) * q * .45], .035, .003, KEMIK, { seg: 4 }); } }); return;
    }
    const deniz = !!e.yuzgec, R = .13 * K;
    // yerde halka, sonra dikilen boyun
    const N = []; for (let i = 0; i <= 14; i++) { const t = i / 14, u = -t * TAU * 1.15 + .6, q = .56 - t * .2; N.push([sin(u) * q, R * .9 + t * .05, cos(u) * q * .85 - .12]); }
    for (let i = 0; i < 14; i++) { const t = i / 14; a.uzuv(N[i], N[i + 1], R * (.12 + Math.min(1, t * 2) * .88), R * (.12 + Math.min(1, (t + .07) * 2) * .88), i % 3 === 1 ? B : A, { seg: 7 }); if (deniz && i > 3 && i % 2) a.koni([N[i][0], N[i][1] + R * .7, N[i][2]], .06, .15, B, { seg: 4 }); }
    const s0 = N[14], B1 = [s0, [s0[0] * .4, .34, -.3], [0, .62, -.24], [0, .92, -.06], [0, 1.08, .12]];
    for (let i = 0; i < 4; i++) { g.uzuv(B1[i], B1[i + 1], R * (1 - i * .06), R * (.94 - i * .06), A, { seg: 7 }).top(B1[i + 1], R * (.93 - i * .06), A, { det: 1 }); if (i) g.uzuv([B1[i][0], B1[i][1], B1[i][2] + R * .5], [B1[i + 1][0], B1[i + 1][1], B1[i + 1][2] + R * .45], R * .7, R * .62, B, { seg: 6 }); if (deniz) g.levha([B1[i + 1][0], B1[i + 1][1], B1[i + 1][2] - R * .8], [[0, -.1], [.2, .02], [0, .1]], .015, B, { don: [0, Math.PI / 2, 0] }); }
    const h = f.parca('kafa', B1[4], 'govde'), y = 1.12, z = .24;
    if (e.baslik) { h.levha([0, .9, -.02], [[-.09, -.3], [.09, -.3], [.26, -.02], [.2, .22], [0, .3], [-.2, .22], [-.26, -.02]], .06, A, { don: [.18, 0, 0] }).levha([0, .92, .035], [[-.05, -.24], [.05, -.24], [.13, -.02], [0, .16], [-.13, -.02]], .02, B, { don: [.18, 0, 0] }); for (const s of S) h.kutu([s * .15, .99, .035], [.05, .06, .02], G, { isi: .6, don: [.18, 0, 0] }); }
    h.top([0, y, z - .04], [.13 * (deniz ? 1.3 : 1.1), .1 * (deniz ? 1.2 : 1), .19], A, { det: 1 }).kutu([0, y - .005, z + .15], [.17, .09, .2], A, { tep: [.7, .8] }).kutu([0, y - .08, z + .08], [.14, .04, .3], B, { don: [.18, 0, 0] });
    goz2(h, y + .05, z + .05, .1, G, .05, .9); for (const s of S) { h.koni([s * .045, y - .04, z + .2], .015, -.09, KEMIK, { seg: 4 }); h.kutu([s * .1, y + .085, z + .04], [.06, .02, .12], koyu(A, .3), { don: [.2, 0, s * .3] }); if (deniz) h.levha([s * .15, y + .02, z - .1], [[0, -.1], [s * .24, -.02], [s * .2, .12], [s * .08, .18], [0, .1]], .02, B, { don: [0, s * .4, 0] }).boru([[s * .06, y + .1, z - .05], [s * .1, y + .24, z - .14], [s * .09, y + .32, z - .3]], (t) => .03 * (1 - t) + .004, G); }
    if (!deniz) h.uzuv([0, y - .06, z + .24], [0, y - .07, z + .38], .009, .008, '#e23a4a', { seg: 3 }).uzuv([0, y - .07, z + .38], [.03, y - .06, z + .43], .008, .002, '#e23a4a', { seg: 3 }).uzuv([0, y - .07, z + .38], [-.03, y - .06, z + .43], .008, .002, '#e23a4a', { seg: 3 });
  },

  kus(f, c) {
    const [A, B, G] = c.renk, e = c.ek, uc = .62, g = f.parca('govde', [0, uc + .2, 0]), y = uc + .2;
    f.parca('alt').uzuv([0, 0, -.05], [0, y, -.05], .012, .012, '#d9dde2', { seg: 4 });
    g.top([0, y, 0], [.2, .22, .28], A, { det: 1, bic: (v) => { if (v.z < -.4) { v.x *= .7; v.y *= .7; } } }).top([0, y - .04, .1], [.16, .17, .18], B, { det: 1 });
    if (!e.zar) { const q = f.parca('kuyruk', [0, y, -.24], 'govde'); for (const i of [-1, 0, 1]) q.ic({ p: [0, y, -.22], d: [0, i * .3, 0] }, () => q.kutu([0, -.01, -.16], [.12, .025, .34], i ? A : B, { don: [.12, 0, 0] })); }
    for (const s of S) { g.uzuv([s * .08, y - .16, .02], [s * .09, y - .3, .06], .035, .02, e.zar ? A : '#c99a3a', { seg: 5 }); for (const i of [-1, 0, 1]) g.uzuv([s * .09, y - .3, .06], [s * .09 + i * .035, y - .35, .12], .014, .003, KARA, { seg: 4 }); kanat(f, s < 0 ? 'kanatG' : 'kanatS', s, [s * .13, y + .08, .04], e.zar ? { ac: 1, boy: .8, renk: A, zar: B } : { ac: 1.05, boy: .9, renk: A, zar: karis(A, B, e.isik ? .5 : .12), tuylu: 1 }); }
    const hb = e.boyun ? [0, y + .32, .3] : [0, y + .2, .24], h = f.parca('kafa', [0, y + .1, .14], 'govde');
    if (e.boyun) h.boru([[0, y + .08, .16], [0, y + .18, .3], [0, y + .3, .28]], (t) => .075 - t * .02, G).halka([0, y + .12, .18], .11, .05, B, { seg: 8, don: [1, 0, 0] }); else h.uzuv([0, y + .06, .12], hb, .13, .11, A);
    h.top(hb, e.zar ? [.14, .13, .13] : [.12, .115, .13], e.isik ? B : e.boyun ? G : A, { det: 1 });
    if (e.zar) { for (const s of S) h.koni([hb[0] + s * .08, hb[1] + .07, hb[2] - .02], .055, .2, A, { seg: 4, don: [0, 0, s * -.25] }).koni([s * .03, hb[1] - .06, hb[2] + .11], .012, -.06, KEMIK, { seg: 4 }); h.kutu([0, hb[1] - .02, hb[2] + .13], [.06, .045, .04], B); }
    else h.uzuv([0, hb[1] - .01, hb[2] + .09], [0, hb[1] - .01, hb[2] + .21], .06, .04, e.isik ? '#e8a83a' : e.boyun ? '#3a3230' : G, { seg: 5 }).uzuv([0, hb[1] - .005, hb[2] + .2], [0, hb[1] - .09, hb[2] + .27], .042, .004, e.isik ? '#e8a83a' : e.boyun ? '#3a3230' : G, { seg: 5 });
    goz2(h, hb[1] + .035, hb[2] + .075, .085, e.isik ? G : e.zar ? G : '#ffcf4a', .04, e.isik ? 1.6 : .6);
    if (e.isik) for (let i = 0; i < 5; i++) h.kutu([(i - 2) * .03, hb[1] + .13, hb[2] - .06], [.025, .14, .02], i % 2 ? G : B, { don: [-.8, 0, (2 - i) * .15], isi: i % 2 ? .8 : 0 });
  },

  ejder(f, c) {
    const [A, B, G] = c.renk, kem = c.id === 'kemikejder', a = f.parca('alt'), by = .78, g = f.parca('govde', [0, by, 0]), pul = kem ? B : koyu(A, .25);
    for (const s of S) for (const on of [1, 0]) { const z = on ? .3 : -.34, k = kem ? .55 : 1, U = [s * .2, by, z], D = [s * .34, on ? .42 : .46, z + (on ? -.1 : .16)], C = [s * .32, .16, z + (on ? .02 : -.14)], P = [s * .33, .05, z + .06]; a.uzuv(U, D, (on ? .13 : .18) * k, .09 * k, A).top(D, .092 * k, A, { det: 0 }).uzuv(D, C, .085 * k, .06 * k, A).uzuv(C, P, .062 * k, .075 * k, A).kutu([s * .33, .04, z + .13], [.17, .08, .24], pul, { tep: [.7, .6], kay: [0, -.05] }); for (const i of [-1, 0, 1]) a.uzuv([s * .33 + i * .055, .04, z + .23], [s * .33 + i * .06, .01, z + .33], .024, .003, KEMIK, { seg: 4 }); }
    if (kem) { g.boru([[0, by + .12, -.5], [0, by + .2, -.2], [0, by + .22, .1], [0, by + .18, .42]], () => .06, A); for (let i = 0; i < 6; i++) g.halka([0, by + .02, .4 - i * .15], .23 - Math.abs(i - 2) * .02, .026, A, { seg: 9, don: [.15, 0, 0] }); g.top([0, by, .06], [.1, .12, .2], G, { det: 0, isi: 1.6 }); }
    else { g.top([0, by + .02, .2], [.29, .31, .36], A, { det: 1, puruz: .06 }).top([0, by - .02, -.22], [.25, .26, .36], A, { det: 1, puruz: .06 }); for (let i = 0; i < 6; i++) g.kutu([0, by - .2 + (i === 0 ? .1 : 0) + (i > 3 ? (i - 3) * .03 : 0), .46 - i * .17], [.27 - i * .015, .09, .19], i % 2 ? B : karis(B, A, .15), { don: [i === 0 ? -.8 : 0, 0, 0], tep: [1.1, 1] }); }
    const Q = [[0, by + .1, .42], [0, by + .34, .62], [0, by + .66, .66], [0, by + .92, .74]], h = f.parca('kafa', [0, by + .12, .4], 'govde'), kk = kem ? .5 : 1;
    for (let i = 0; i < 3; i++) { h.uzuv(Q[i], Q[i + 1], (.19 - i * .03) * kk, (.165 - i * .03) * kk, A, { seg: 7 }).top(Q[i + 1], (.165 - i * .03) * kk, A, { det: 1 }); if (!kem) h.uzuv([0, Q[i][1] - .02, Q[i][2] + .07], [0, Q[i + 1][1] - .02, Q[i + 1][2] + .07], .12 - i * .02, .1 - i * .02, B, { seg: 6 }); }
    for (let i = 0; i < 6; i++) { const t = i / 5; h.koni([0, by + .34 + t * .62, .5 + t * .1], .05, .15, kem ? A : pul, { seg: 4, don: [-1.1, 0, 0] }); }
    const y = by + 1, z = .84; h.top([0, y, z], [.16, .14, .18], A, { det: 1 }).kutu([0, y - .01, z + .23], [.2, .12, .32], A, { tep: [.72, .85], kay: [0, -.05] }).kutu([0, y - .14, z + .17], [.17, .05, .34], kem ? A : pul, { don: [.28, 0, 0] }).kutu([0, y - .085, z + .14], [.12, .05, .2], kem ? G : '#8a2630', { isi: kem || c.ek.oz ? .9 : .1 });
    goz2(h, y + .055, z + .1, .115, G, .06, 1.7); for (const s of S) { h.boru([[s * .09, y + .1, z - .06], [s * .16, y + .22, z - .22], [s * .17, y + .27, z - .42]], (t) => .05 * (1 - t) + .006, kem ? KEMIK : B).kutu([s * .11, y + .1, z + .1], [.075, .035, .16], pul, { don: [.25, 0, s * .3] }).kutu([s * .05, y + .05, z + .36], [.03, .03, .03], KARA).ic({ p: [s * .14, y - .03, z - .04], d: [-.6, 0, s * -1] }, () => h.koni([0, 0, 0], .035, .15, pul, { seg: 4 })); for (let i = 0; i < 4; i++) h.koni([s * .075, y - .06, z + .16 + i * .06], .014, -.055, KEMIK, { seg: 4 }); }
    for (const s of S) kanat(f, s < 0 ? 'kanatG' : 'kanatS', s, [s * .19, by + .24, .14], { ac: 1.35, boy: 1.45, renk: A, zar: kem ? B : karis(B, A, .25), yirtik: kem });
    const kq = f.parca('kuyruk', [0, by, -.48], 'govde'), KN = [[0, by, -.44], [0, by - .16, -.74], [.08, .36, -1.02], [.24, .2, -1.24], [.46, .16, -1.36], [.66, .26, -1.36]];
    kq.boru(KN, (t) => (.18 * (1 - t) + .02) * (kem ? .6 : 1), A); for (let i = 0; i < 5; i++) kq.koni([KN[i][0], KN[i][1] + .13 - i * .02, KN[i][2] - .06], .045, .14, kem ? A : pul, { seg: 4, don: [-.6, 0, 0] }); kq.levha([.7, .29, -1.36], [[-.02, -.1], [.2, 0], [-.02, .12], [.03, 0]], .03, kem ? KEMIK : pul, { don: [0, .2, .3] });
    for (let i = 0; i < 6; i++) g.koni([0, by + .29 - Math.abs(i - 1.5) * .015, .34 - i * .15], .055, .16, kem ? A : pul, { seg: 4, don: [-.5, 0, 0] });
    if (c.id === 'kulejder') for (const s of S) for (let i = 0; i < 4; i++) g.uzuv([s * .27, by + .12, .34 - i * .17], [s * .28, by - .1, .27 - i * .17], .018, .004, G, { seg: 3, isi: 1.8 });
  },

  balcik(f, c, r) {
    const [A, B, D] = c.renk, e = c.ek, g = f.parca('govde', [0, 0, 0], null, e.kup ? SAYDAM : null), k = f.parca('ic', [0, 0, 0], 'govde');
    if (e.kup) {
      g.kutu([0, .56, 0], [1.05, 1.08, 1.05], A, { tep: [.93, .93], puruz: .03 }); for (const [x, z] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) g.top([x * .52, .05, z * .52], [.13, .08, .13], A, { det: 0 });
      k.top([-.14, .7, .12], .13, KEMIK, { det: 1 }).kutu([-.14, .59, .17], [.13, .08, .1], KEMIK).kutu([-.19, .71, .235], [.05, .05, .02], KARA).kutu([-.09, .71, .235], [.05, .05, .02], KARA).uzuv([.12, .25, .1], [.34, .62, -.1], .03, .03, KEMIK).uzuv([-.3, .3, -.1], [.02, .2, .22], .03, .03, KEMIK).kutu([.22, .8, .15], [.05, .4, .02], DEMIR, { don: [.3, 0, .7] }).kutu([.13, .7, .13], [.18, .03, .04], ALTIN, { don: [.3, 0, .7] }).top([.2, .3, .28], .05, ALTIN, { det: 0 }).top([-.24, .42, .24], .04, ALTIN, { det: 0 }).kutu([0, .56, .56], [.34, .07, .02], D); return;
    }
    k.top([0, .36, 0], [.5, .44, .48], A, { det: 2, bic: (v) => { const t = Math.max(0, -v.y); v.x *= 1 + t * .35; v.z *= 1 + t * .35; if (v.y < -.8) v.y = -.8; }, puruz: .03 });
    for (let i = 0; i < 7; i++) { const u = i / 7 * TAU + r() * .5; k.top([sin(u) * .58, .04, cos(u) * .56], [.17, .07, .15], koyu(A, .1), { det: 1 }); }
    k.top([-.16, .62, .2], [.12, .06, .08], B, { det: 1, don: [.7, 0, .4], isi: e.isik ? 1.2 : .1 }).top([.2, .12, .46], .055, B, { det: 0, isi: e.isik ? 1.2 : 0 }).top([-.4, .2, .28], .045, B, { det: 0 });
    for (const s of S) k.top([s * .15, .42, .42], [.085, .1, .05], '#fbf6e8', { det: 1, isi: .15 }).top([s * .14, .415, .465], [.04, .055, .025], D, { det: 0 }); k.kutu([0, .25, .49], [.24, .07, .04], D, { tep: [1.15, 1] }); for (const s of S) k.koni([s * .07, .285, .505], .022, -.05, KEMIK, { seg: 4 });
    if (e.isik) for (let i = 0; i < 6; i++) { const u = r() * TAU; k.top([sin(u) * .36, .3 + r() * .35, cos(u) * .34], [.16, .07, .14], D, { det: 0, puruz: .2 }); }
  },

  goz(f, c) {
    const [A, B, G] = c.renk, e = c.ek, y = .92, g = f.parca('govde', [0, y, 0]); f.parca('alt').uzuv([0, 0, -.05], [0, y, -.05], .013, .013, '#d9dde2', { seg: 4 });
    if (e.alev) {
      g.top([0, y - .1, 0], [.3, .32, .28], A, { det: 1, isi: .9 }).top([0, y - .13, .1], [.2, .22, .2], B, { det: 1, isi: 1.1 });
      for (let i = 0; i < 9; i++) { const u = i / 9 * TAU, q = .17; g.uzuv([sin(u) * q, y + .02, cos(u) * q], [sin(u + .5) * .13, y + .42 + (i % 3) * .1, cos(u + .5) * .1 - .05], .12, .004, i % 2 ? B : A, { seg: 5, isi: .9 }); }
      for (const s of S) { g.kutu([s * .09, y - .07, .28], [.07, .1, .03], G === '#fff3c0' ? '#5a1a10' : G, { don: [0, 0, s * .25] }); const k = f.parca(s < 0 ? 'kolG' : 'kolS', [s * .26, y - .12, .04], 'govde'); k.boru([[s * .26, y - .12, .04], [s * .44, y - .2, .1], [s * .52, y - .04, .2]], (t) => .07 - t * .035, A, { isi: .9 }).top([s * .53, y + .02, .22], .065, B, { det: 0, isi: 1.1 }); }
      g.kutu([0, y - .22, .28], [.13, .045, .03], G === '#fff3c0' ? '#5a1a10' : G).uzuv([0, y - .32, 0], [.05, y - .68, -.06], .18, .01, A, { isi: .9 }); return;
    }
    g.top([0, y, 0], .42, A, { det: 2, puruz: .05 }).top([0, y, .16], [.31, .31, .3], B, { det: 2 }).top([0, y, .33], [.17, .17, .145], G, { det: 1, isi: .7 }).top([0, y, .43], [.055, .1, .06], KARA, { det: 1 }).top([-.06, y + .08, .455], .025, '#ffffff', { det: 0, isi: .8 });
    g.top([0, y + .1, .06], [.42, .36, .42], koyu(A, .15), { det: 2, kes: (v) => v.y < .3 }); for (let i = -3; i < 4; i++) g.ic({ p: [i * .1, y + .24 - Math.abs(i) * .025, .4 - Math.abs(i) * .05], d: [.9, 0, i * -.15] }, () => g.koni([0, 0, 0], .025, .12, KARA, { seg: 4 }));
    for (let i = 0; i < 8; i++) { const u = (i / 7 - .5) * 2.7, k = f.parca('dal' + i, [sin(u) * .3, y + cos(u) * .3, -.1], 'govde'), P = (q, w = 0) => [sin(u + w) * q, y + cos(u + w) * q, -.12 + w * .2]; k.boru([P(.32), P(.5, .12), P(.66, -.08), P(.78, .06)], (t) => .05 - t * .022, A).top(P(.82, .06), .085, B, { det: 1 }).top([P(.82, .06)[0], P(.82, .06)[1], P(.82, .06)[2] + .06], .048, G, { det: 0, isi: .8 }); }
    for (let i = 0; i < 5; i++) { const u = (i - 2) * .28; g.boru([[sin(u) * .25, y - .34, 0], [sin(u) * .34, y - .55, .04], [sin(u) * .3, y - .72, -.04]], (t) => .05 * (1 - t) + .008, koyu(A, .12)); }
  },

  hayalet(f, c, r) {
    const [A, B, G] = c.renk, e = c.ek, m = e.silah ? null : HAYAL, y = .32, g = f.parca('govde', [0, .9, 0], null, m), K = [[1.18, .2], [.98, .27], [.62, .3], [.32, .4], [.06, .46]], seg = 10;
    for (let i = 0; i < seg; i++) for (let j = 0; j < 4; j++) { const u0 = i / seg * TAU, u1 = u0 + TAU / seg, P = (u, q, son) => [sin(u) * K[q][1] * (1 + (Math.round(u / TAU * seg) % 2) * .08 * q), K[q][0] + (son ? (Math.round(u / TAU * seg) % 2) * .2 : 0) + .06, cos(u) * K[q][1] * .82 - q * .035]; g.yuzey([P(u0, j), P(u1, j), P(u1, j + 1, j === 3), P(u0, j + 1, j === 3)], j === 3 ? karis(A, B, .5) : A); }
    if (!e.silah) f.parca('alt').uzuv([0, 0, -.05], [0, .5, -.05], .013, .013, '#d9dde2', { seg: 4 });
    const h = f.parca('kafa', [0, 1.2, 0], 'govde', m), kf = (v) => v.z > .4 && v.y < .5 && Math.abs(v.x) < .72; h.top([0, 1.42, 0], [.27, .29, .26], e.tac ? A : B, { det: 1, kes: kf }).uzuv([0, 1.55, -.13], [0, 1.4, -.36], .15, .015, e.tac ? A : B).sil([0, 1.2, 0], [.18, .28, .16], e.tac ? A : B, { seg: 9 }).top([0, 1.41, .02], [.21, .23, .19], KARA, { det: 1 });
    for (const s of S) { h.kutu([s * .08, 1.44, .2], [.075, .055, .03], G, { isi: 2, don: [0, 0, s * .25] }); const k = f.parca(s < 0 ? 'kolG' : 'kolS', [s * .22, 1.14, 0], 'govde', m), D = [s * .4, .92, .06], H = [s * .4, .96, .34]; k.top([s * .22, 1.14, 0], .1, A, { det: 1 }).uzuv([s * .22, 1.14, 0], D, .09, .09, A).uzuv(D, [H[0], H[1], H[2] - .04], .09, .15, B, { seg: 7 }); k.top(H, .055, e.tac ? KEMIK : B, { det: 1 }); for (const i of [-1, 0, 1]) k.uzuv(H, [H[0] + i * .045, H[1] - .05, H[2] + .12], .018, .004, e.tac ? KEMIK : B, { seg: 4 });
      if (s < 0 && e.silah) k.uzuv([H[0], .06, H[2]], [H[0], 1.98, H[2] - .05], .026, .022, AHSAP, { seg: 5 }).levha([H[0], 1.94, H[2] - .04], [[0, 0], [.24, .08], [.5, .03], [.76, -.22], [.48, -.08], [.24, -.05], [0, -.08]], .024, G, { don: [0, -.5, 0], isi: .35 }); }
    if (!e.tac) h.kutu([0, 1.31, .2], [.07, .1, .03], G, { isi: .8 });
    if (e.tac) { h.sil([0, 1.63, 0], [.2, .19, .06], ALTIN, { seg: 9, acik: 1 }); for (let i = 0; i < 7; i++) { const u = i / 7 * TAU; h.koni([sin(u) * .19, 1.64, cos(u) * .19], .035, .17, ALTIN, { seg: 4 }); } g.top([0, 1.02, .22], .055, G, { det: 0, isi: 1.8 }).halka([0, 1.1, .1], .17, .014, ALTIN, { don: [1.1, 0, 0] }); }
  },

  mantar(f, c, r) {
    const [A, B, G] = c.renk, e = c.ek, a = f.parca('alt'), g = f.parca('govde', [0, .15, 0]), b = e.isik ? 1.6 : .4;
    for (const s of S) a.uzuv([s * .12, .24, 0], [s * .15, .05, .03], .1, .08, A).kutu([s * .16, .045, .08], [.17, .09, .26], koyu(A, .2), { tep: [.75, .7] });
    g.sil([0, .5, 0], [.2, .29, .66], A, { seg: 9, kat: 3, puruz: .04 }).halka([0, .72, 0], .21, .05, acik(A, .35), { seg: 9, puruz: .05 });
    const h = f.parca('kafa', [0, .84, 0], 'govde'); h.top([0, .86, 0], [.55, .42, .55], B, { det: 2, puruz: .03, kes: (v) => v.y < -.02 }).sil([0, .85, 0], [.545, .2, .07], acik(A, .3), { seg: 14 });
    for (let i = 0; i < 9; i++) { const u = i * 2.4, q = .2 + (i % 3) * .3, v = [sin(u) * sin(q + .25), cos(q + .25), cos(u) * sin(q + .25)]; h.top([v[0] * .54, .86 + v[1] * .41, v[2] * .54], [.075 - (i % 2) * .02, .055, .075 - (i % 2) * .02], G, { det: 0, isi: b * .6 }); }
    for (const s of S) { g.kutu([s * .09, .6, .215], [.065, .095, .04], KARA).kutu([s * .085, .62, .238], [.025, .03, .015], e.isik ? G : '#ffffff', { isi: b }); const k = f.parca(s < 0 ? 'kolG' : 'kolS', [s * .22, .56, 0], 'govde'), D = [s * .42, .4, .06], H = [s * .4, .32, .26]; k.uzuv([s * .2, .56, 0], D, .075, .065, A).uzuv(D, H, .065, .075, A).top(H, .09, acik(A, .15), { det: 1 }); }
    g.kutu([0, .47, .245], [.13, .035, .03], KARA); for (let i = 0; i < 3; i++) { const x = [-.36, .34, .18][i], z = [-.12, -.2, .3][i]; a.sil([x, .07, z], [.022, .03, .14], A, { seg: 5 }).top([x, .13, z], [.075, .06, .075], B, { det: 1, kes: (v) => v.y < -.1 }); }
  },

  agac(f, c, r) {
    const [A, B, G] = c.renk, kuru = c.ek.kuru, a = f.parca('alt'), g = f.parca('govde', [0, .5, 0]);
    for (const s of S) { a.uzuv([s * .14, .55, 0], [s * .2, .12, .02], .14, .11, A, { puruz: .1 }); for (let i = 0; i < 4; i++) { const u = (i - 1.2) * .8; a.uzuv([s * .2, .12, .02], [s * .2 + sin(u) * .24, .015, .02 + cos(u) * .26], .08, .012, koyu(A, .12), { seg: 5 }); } }
    g.sil([0, .85, 0], [.22, .27, .75], A, { seg: 8, kat: 4, puruz: .14 }).kutu([0, .95, .235], [.045, .16, .08], koyu(A, .1), { tep: [.6, .6] });
    for (const s of S) { g.kutu([s * .095, 1.04, .225], [.1, .09, .05], KARA, { don: [0, 0, s * .35] }).kutu([s * .095, 1.035, .245], [.055, .045, .03], G, { isi: 2 }).kutu([s * .1, 1.12, .235], [.16, .05, .08], koyu(A, .2), { don: [0, 0, s * .35] });
      const k = f.parca(s < 0 ? 'kolG' : 'kolS', [s * .22, 1.08, 0], 'govde'), D = [s * .54, .84, .06], H = [s * .56, .42, .26]; k.uzuv([s * .18, 1.1, 0], D, .11, .085, A, { puruz: .08 }).top(D, .1, A, { det: 0 }).uzuv(D, H, .085, .1, A, { puruz: .08 }); for (const i of [-1, 0, 1]) k.uzuv(H, [H[0] + i * .1, H[1] - .22, H[2] + .06], .045, .008, koyu(A, .15), { seg: 5 }); if (!kuru) k.top([s * .4, 1.02, -.02], [.17, .11, .15], B, { det: 1, puruz: .16 }); else k.uzuv(D, [s * .78, 1.04, -.04], .045, .005, A, { seg: 5 }); }
    g.kutu([0, .77, .25], [.2, .06, .05], KARA, { tep: [.8, 1] }); for (const s of S) g.koni([s * .05, .745, .275], .022, .05, acik(A, .4), { seg: 4 });
    const h = f.parca('kafa', [0, 1.2, 0], 'govde');
    if (kuru) for (let i = 0; i < 7; i++) { const u = i / 7 * TAU, m = [sin(u) * .24, 1.5 + (i % 2) * .08, cos(u) * .18 - .04], q = [sin(u + .3) * .42, 1.75 + (i % 3) * .12, cos(u + .3) * .3 - .06]; h.uzuv([sin(u) * .1, 1.18, cos(u) * .1], m, .07, .045, A, { seg: 5 }).uzuv(m, q, .045, .005, A, { seg: 5 }).uzuv(m, [m[0] * 1.6, m[1] + .1, m[2] - .1], .03, .004, A, { seg: 4 }); if (i % 2) h.top(q, [.07, .05, .07], B, { det: 0, puruz: .3 }); }
    else { h.uzuv([0, 1.15, 0], [0, 1.42, -.02], .17, .12, A); for (const [x, y, z, q] of [[0, 1.62, -.04, .36], [-.3, 1.45, .02, .27], [.32, 1.47, -.02, .28], [.05, 1.42, -.26, .28], [-.08, 1.42, .16, .2]]) h.top([x, y, z], [q, q * .82, q], karis(B, r.sans(.5) ? '#a8c04a' : '#3d6e34', r() * .4), { det: 1, puruz: .16 }); g.top([.14, .62, .22], [.1, .06, .06], '#7fa048', { det: 0 }).top([-.18, .9, .16], [.08, .1, .05], '#7fa048', { det: 0 }); }
  },

  cicek(f, c) {
    const [A, B, G] = c.renk, a = f.parca('alt'), g = f.parca('govde', [0, .08, 0]);
    for (let i = 0; i < 7; i++) { const u = i / 7 * TAU + .2, d = [sin(u), cos(u)]; a.yuzey([[0, .08, 0], [d[0] * .3 - d[1] * .13, .2, d[1] * .3 + d[0] * .13], [d[0] * .66, .06, d[1] * .66], [d[0] * .3 + d[1] * .13, .2, d[1] * .3 - d[0] * .13]], i % 2 ? A : acik(A, .12)); }
    const N = [[0, .05, 0], [.1, .38, -.12], [.03, .72, -.16], [0, .98, .0]]; g.boru(N, (t) => .1 - t * .025, A); for (let i = 0; i < 4; i++) g.koni([N[1][0] + (i % 2 ? .08 : -.09), .25 + i * .15, -.1], .025, .08, KEMIK, { seg: 4, don: [0, 0, i % 2 ? -1.2 : 1.2] });
    for (const s of S) { const k = f.parca(s < 0 ? 'kolG' : 'kolS', [s * .05, .35, -.05], 'govde'); k.boru([[s * .05, .35, -.05], [s * .38, .55, .02], [s * .56, .42, .16]], (t) => .055 - t * .02, A); k.ic({ p: [s * .58, .4, .2], d: [0, s * .5, 0] }, () => k.top([0, .05, .06], [.13, .07, .17], A, { det: 1, don: [-.4, 0, 0] }).top([0, -.04, .06], [.12, .05, .16], acik(A, .15), { det: 1, don: [.25, 0, 0] })); }
    const h = f.parca('kafa', [0, .98, 0], 'govde'); for (let i = 0; i < 9; i++) { const u = i / 9 * TAU, d = [sin(u), cos(u)], P = (q, y, w) => [d[0] * q - d[1] * w, 1.18 + d[1] * q + d[0] * w, y]; h.yuzey([P(.14, .04, 0), P(.36, .06, .13), P(.58, .0 - (i % 2) * .08, 0), P(.36, .06, -.13)], i % 2 ? B : acik(B, .16)); }
    h.top([0, 1.18, .05], [.27, .27, .16], koyu(B, .15), { det: 1 }).top([0, 1.27, .2], [.23, .12, .2], B, { det: 1, don: [-.35, 0, 0] }).top([0, 1.07, .19], [.21, .1, .19], B, { det: 1, don: [.45, 0, 0] }).top([0, 1.17, .16], [.17, .08, .13], '#5a1024', { det: 1 }); for (let i = -2; i < 3; i++) h.koni([i * .07, 1.21, .36 - Math.abs(i) * .03], .024, -.085, KEMIK, { seg: 4 }).koni([i * .065 + .02, 1.1, .34 - Math.abs(i) * .03], .02, .07, KEMIK, { seg: 4 }); for (let i = 0; i < 5; i++) h.top([(i - 2) * .08, 1.38 - Math.abs(i - 2) * .02, .16], .035, G, { det: 0, isi: .4 });
  },

  ahtapot(f, c) {
    const [A, B, G] = c.renk, a = f.parca('alt'), g = f.parca('govde', [0, .3, 0]);
    for (let i = 0; i < 8; i++) { const u = i / 8 * TAU + .2, kalk = i === 0 || i === 7, P = (q, y, w = 0) => [sin(u + w) * q, y, cos(u + w) * q], k = kalk ? f.parca(i ? 'kolG' : 'kolS', [sin(u) * .2, .3, cos(u) * .2], 'govde') : a, N = kalk ? [P(.18, .3), P(.48, .22), P(.72, .5, .1), P(.66, .84, .2), P(.48, .92, .25)] : [P(.18, .32), P(.46, .2), P(.72, .06, .12), P(.92, .05, .3), P(.96, .12, .45)]; k.boru(N, (t) => .125 * (1 - t) + .018, A); for (let j = 1; j < 4; j++) k.top([N[j][0] * 1.04, N[j][1] - .04, N[j][2] * 1.04], .035, B, { det: 0 }); }
    const h = f.parca('kafa', [0, .4, 0], 'govde'); h.top([0, .4, 0], [.3, .24, .28], A, { det: 1 }).top([0, .8, -.1], [.36, .44, .38], A, { det: 2, puruz: .05, don: [-.2, 0, 0] }); for (let i = 0; i < 6; i++) h.top([sin(i * 2) * .24, .9 + cos(i * 3) * .17, -.02 + (i % 3) * .05], [.06, .05, .05], B, { det: 0 });
    for (const s of S) h.top([s * .2, .52, .17], [.1, .1, .09], B, { det: 1 }).kutu([s * .22, .52, .255], [.09, .06, .03], G, { isi: .8, don: [0, s * .4, 0] }).kutu([s * .225, .52, .27], [.03, .05, .02], KARA, { don: [0, s * .4, 0] }).kutu([s * .2, .605, .2], [.17, .04, .12], koyu(A, .2), { don: [0, s * .3, s * .3] });
  },

  golem(f, c, r) {
    const [A, B, G] = c.renk, e = c.ek, buz = c.id === 'buzgolem', a = f.parca('alt'), g = f.parca('govde', [0, .5, 0]), P = e.zirhli ? 0 : .16, tas = (k, p, b, renk = A, don = [0, 0, 0]) => e.zirhli ? k.kutu(p, b, renk, { don, tep: [.88, .88] }) : k.top(p, [b[0] * .62, b[1] * .6, b[2] * .62], renk, { det: 1, puruz: P, don, bic: (v) => { for (const q of ['x', 'y', 'z']) v[q] = Math.max(-.82, Math.min(.82, v[q] * 1.15)); } });
    for (const s of S) { tas(a, [s * .19, .4, 0], [.24, .3, .26]); tas(a, [s * .21, .13, .03], [.3, .26, .38], koyu(A, .12)); if (e.zirhli) a.kutu([s * .2, .28, .1], [.18, .08, .16], B); a.top([s * .2, .27, 0], .1, koyu(A, .4), { det: 0 }); }
    tas(g, [0, .62, 0], [.46, .28, .36], koyu(A, .12)); tas(g, [0, .98, -.01], [.82, .56, .54]); g.top([0, .98, .27], [.12, .13, .07], G, { det: 0, isi: 1.8 });
    if (e.zirhli) { g.halka([0, .98, .27], .15, .03, B, { don: [0, 0, 0], seg: 8 }); for (const s of S) g.kutu([s * .3, .98, .255], [.07, .42, .05], B).top([s * .3, 1.12, .29], .03, DEMIR, { det: 0 }).top([s * .3, .84, .29], .03, DEMIR, { det: 0 }); g.sil([.16, 1.36, -.2], [.06, .07, .3], KOYUDEMIR, { seg: 7 }).sil([-.16, 1.32, -.2], [.06, .07, .22], KOYUDEMIR, { seg: 7 }); }
    else for (const [x, y, x2, y2] of [[.08, 1.04, .26, 1.16], [-.08, .92, -.24, .78], [-.07, 1.05, -.25, 1.12], [.06, .9, .16, .74]]) g.uzuv([x, y, .285], [x2, y2, .255], .018, .005, G, { seg: 3, isi: 1.8 });
    if (buz) for (let i = 0; i < 7; i++) g.ic({ p: [(i - 3) * .12, 1.18, -.12 - (i % 2) * .06], d: [-.5, 0, (3 - i) * .22] }, () => g.koni([0, 0, 0], .075, .3 + (i % 2) * .16, B, { seg: 5 })); else if (!e.zirhli) { g.top([-.26, 1.22, -.04], [.2, .06, .2], B, { det: 1, puruz: .2 }).top([.2, .7, .2], [.1, .06, .05], B, { det: 0 }); if (c.id === 'tasgolem') g.sil([-.3, 1.32, -.04], [.012, .015, .16], '#6b4a2e', { seg: 4 }).top([-.3, 1.44, -.04], [.09, .08, .09], '#7fa048', { det: 1, puruz: .2 }); }
    const h = f.parca('kafa', [0, 1.22, .06], 'govde'); tas(h, [0, 1.36, .1], [.32, .28, .3]); for (const s of S) h.kutu([s * .075, 1.38, .265], [.085, .045, .05], G, { isi: 2.2 }); h.kutu([0, 1.44, .22], [.3, .06, .14], koyu(A, .2)); if (e.zirhli) h.kutu([0, 1.29, .25], [.18, .08, .05], B).kutu([0, 1.52, .08], [.05, .12, .3], B, { tep: [.6, .7] });
    for (const s of S) { const k = f.parca(s < 0 ? 'kolG' : 'kolS', [s * .46, 1.12, 0], 'govde'); tas(k, [s * .5, 1.12, 0], [.36, .34, .36], koyu(A, .06)); k.uzuv([s * .5, 1.05, 0], [s * .6, .66, .06], .1, .1, koyu(A, .35)); tas(k, [s * .57, .82, .03], [.24, .28, .25]); tas(k, [s * .6, .45, .1], [.34, .42, .36], koyu(A, .05)); tas(k, [s * .6, .22, .14], [.32, .2, .32], e.zirhli ? B : koyu(A, .15)); if (!e.zirhli) k.uzuv([s * .64, .58, .28], [s * .6, .36, .3], .018, .006, G, { seg: 3, isi: 1.8 }); if (buz) k.ic({ p: [s * .54, 1.26, 0], d: [0, 0, s * -.5] }, () => k.koni([0, 0, 0], .09, .32, B, { seg: 5 })); }
  },

  mimik(f, c) {
    const [A, B, D] = c.renk, a = f.parca('alt'), g = f.parca('govde', [0, .3, 0]), W = .92, H = .42, Z = .6;
    for (const s of S) for (const z of [-.2, .22]) a.uzuv([s * .32, .2, z], [s * .46, .16, z + .05], .06, .05, D).uzuv([s * .46, .16, z + .05], [s * .48, .02, z + .1], .05, .012, D);
    g.kutu([0, .34, 0], [W, H, Z], A, { tep: [1.06, 1.06] }); for (const y of [.24, .42]) g.kutu([0, y, 0], [W + .03 + (y - .24) * .1, .015, Z + .04], koyu(A, .4)); for (const s of S) g.kutu([s * .34, .34, 0], [.09, H + .03, Z + .06], B, { tep: [1, 1.05] }); g.kutu([0, .555, 0], [W * 1.02, .02, Z * 1.02], '#5a1428');
    const h = f.parca('kafa', [0, .56, -.3], 'govde'); h.ic({ p: [0, .56, -.3], d: [-.72, 0, 0] }, () => { h.kutu([0, .07, .31], [W * 1.05, .14, Z * 1.05], A); h.sil([0, .14, .31], [.31, .31, W * 1.05], A, { seg: 10, don: [0, 0, Math.PI / 2], olc: [.6, 1], kes: (v) => false }); for (const s of S) h.sil([s * .34, .14, .31], [.33, .33, .1], B, { seg: 10, don: [0, 0, Math.PI / 2], olc: [.62, 1] }); h.kutu([0, -.02, .31], [W * .94, .05, Z * .94], '#5a1428'); for (let i = 0; i < 8; i++) h.koni([(i - 3.5) * .118, -.03, .59], .05, -.16 - (i % 2) * .05, KEMIK, { seg: 4 }); for (const s of S) h.top([s * .2, .32, .52], [.1, .1, .08], '#fbf3dc', { det: 1, isi: .2 }).top([s * .19, .32, .595], [.045, .06, .025], KARA, { det: 0 }).kutu([s * .2, .42, .54], [.2, .045, .12], koyu(A, .3), { don: [0, 0, s * .3] }); });
    for (let i = 0; i < 7; i++) g.koni([(i - 3) * .125, .55, .27], .045, .13 + (i % 2) * .05, KEMIK, { seg: 4 }); g.boru([[0, .56, -.1], [.02, .64, .22], [.05, .5, .46], [.1, .22, .56], [.2, .1, .72]], (t) => .13 * (1 - t * .6), D, { bic: undefined }).kutu([0, .4, .33], [.14, .17, .05], B).kutu([0, .39, .36], [.03, .07, .02], KARA);
  },
};

export function digerYaratik(id, tohum) {
  const c = yaratik(id), r = tohumlu(`${id}|${tohum}`), f = new Figur(`${id}|${tohum}`), t = r.ara(-.1, .1);
  // Aynı türden iki canavar biraz farklı tonda
  PLAN[c.govde](f, { ...c, renk: [t > 0 ? acik(c.renk[0], t) : koyu(c.renk[0], -t), c.renk[1], c.renk[2]] }, r);
  return f.bitir(c.boy * r.ara(.95, 1.05));
}
