// Elde tutulan her şey. H: el merkezi (figür uzayı), s: sağ el -1, sol el 1, y: elin ayaktan yüksekliği.
const DEMIR = '#b9c2cb', KOYUDEMIR = '#59626e', AHSAP = '#7b5231', ACIKAHSAP = '#a87c4c', ALTIN = '#d9a83c', DERI = '#6b432b';
export { DEMIR, KOYUDEMIR, AHSAP, ACIKAHSAP, ALTIN, DERI };

// Hangi eşya nasıl tutulur: sağ ve sol el hedefi (omuz genişliği dışına doğru x)
export const TUTUS = {
  bos: { g: [.36, .68, .06], s: [.36, .68, .06] },
  dik: { g: [.4, .84, .3], s: [.36, .68, .06] },
  asa: { g: [.42, .94, .24], s: [.36, .68, .06] },
  onde: { g: [.36, .9, .32], s: [.36, .68, .06] },
  ikili: { g: [.4, .82, .3], s: [.4, .82, .3] },
  yay: { g: [.34, .72, .1], s: [.4, .98, .34] },
  kitap: { g: [.3, .8, .26], s: [.2, .92, .36] },
  lavta: { g: [.14, .82, .3], s: [.4, .98, .26] },
};
export const TUT = { kupa: 'onde', cuval: 'bos', kese: 'onde', sirtcanta: 'bos', sise: 'onde', kitap: 'kitap', asa: 'asa', kure: 'onde', yay: 'yay', kase: 'onde', lavta: 'lavta', olta: 'dik', kagit: 'kitap', cifte: 'ikili', top: 'ikili', mizrak: 'asa', tirmik: 'asa', kurek: 'asa', tirpan: 'asa', tomruk: 'dik', '': 'bos' };

// Eğik saplı silahlar elden öne ve yukarı uzanır
const egik = (k, H, d, fn) => k.ic({ p: H, d }, fn);

export function esyaKoy(k, el, H, s, o = {}) {
  const [x, y, z] = H, isik = o.isik, R = o.renk ?? '#7d4a3a';
  switch (el) {
    case 'kilic': egik(k, H, [.35, 0, s * .12], () => {
      k.sil([0, -.02, 0], [.022, .022, .16], DERI, { seg: 5 }).top([0, -.115, 0], .034, ALTIN, { det: 0 });
      k.kutu([0, .075, 0], [.2, .035, .05], ALTIN, { tep: [.9, .8] }).kutu([0, .4, 0], [.07, .62, .022], DEMIR, { tep: [.75, .8] });
      k.kutu([0, .4, .0], [.018, .6, .03], '#8d98a5').koni([0, .71, 0], .027, .09, DEMIR, { seg: 4 });
    }); break;
    case 'bicak': case 'cifte': egik(k, H, [.7, 0, s * .15], () => {
      k.sil([0, 0, 0], [.02, .02, .13], DERI, { seg: 5 }).kutu([0, .075, 0], [.1, .025, .035], KOYUDEMIR).kutu([0, .19, 0], [.05, .22, .018], DEMIR, { tep: [.1, .6] });
    }); break;
    case 'balta': egik(k, H, [.3, 0, s * .1], () => {
      k.sil([0, .16, 0], [.022, .026, .72], AHSAP, { seg: 5 });
      k.levha([0, .42, 0], [[.02, -.06], [.14, -.15], [.21, -.02], [.2, .1], [.12, .17], [.02, .07]], .035, DEMIR, { don: [0, -Math.PI / 2, 0], yan: KOYUDEMIR });
      k.kutu([0, .43, -.04], [.05, .1, .07], KOYUDEMIR);
    }); break;
    case 'cekic': egik(k, H, [.3, 0, s * .1], () => {
      k.sil([0, .13, 0], [.022, .024, .6], AHSAP, { seg: 5 }).kutu([0, .43, 0], [.12, .13, .26], KOYUDEMIR).kutu([0, .43, .14], [.14, .15, .03], DEMIR);
    }); break;
    case 'topuz': egik(k, H, [.35, 0, s * .12], () => {
      k.sil([0, .11, 0], [.02, .024, .5], AHSAP, { seg: 5 }).top([0, .38, 0], .075, DEMIR, { det: 0 });
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.kutu([Math.cos(a) * .075, .38, Math.sin(a) * .075], [.03, .12, .02], ALTIN, { don: [0, -a, 0], tep: [.3, 1] }); }
    }); break;
    case 'kazma': egik(k, H, [.3, 0, s * .1], () => {
      k.sil([0, .14, 0], [.022, .024, .68], AHSAP, { seg: 5 });
      k.uzuv([0, .46, 0], [0, .4, .22], .035, .008, KOYUDEMIR, { seg: 4 }).uzuv([0, .46, 0], [0, .4, -.22], .035, .012, KOYUDEMIR, { seg: 4 });
    }); break;
    case 'mizrak': k.sil([x, .98, z], [.02, .022, 1.9], ACIKAHSAP, { seg: 5 }).koni([x, 1.93, z], .05, .22, DEMIR, { seg: 4 }).sil([x, 1.9, z], [.04, .03, .07], R, { seg: 5 }).koni([x, 1.86, z], .055, -.12, R, { seg: 5 }); break;
    case 'tirmik': k.sil([x, .9, z], [.02, .022, 1.7], ACIKAHSAP, { seg: 5 }).kutu([x, 1.74, z], [.24, .035, .035], KOYUDEMIR);
      for (const i of [-.1, 0, .1]) k.koni([x + i, 1.75, z], .017, .2, KOYUDEMIR, { seg: 4 }); break;
    case 'kurek': k.sil([x, .92, z], [.02, .022, 1.5], ACIKAHSAP, { seg: 5 }).kutu([x, .17, z], [.2, .28, .03], KOYUDEMIR, { tep: [1.1, 1] }).kutu([x, 1.68, z], [.16, .035, .035], ACIKAHSAP); break;
    case 'tirpan': k.uzuv([x, .02, z], [x, 1.8, z - .06], .024, .02, AHSAP, { seg: 5 });
      k.levha([x, 1.78, z - .05], [[0, 0], [.2, .06], [.42, .02], [.62, -.16], [.4, -.07], [.2, -.05], [0, -.07]], .02, DEMIR, { don: [0, -Math.PI / 2 - s * -.5, 0] }); break;
    case 'asa': k.uzuv([x, .02, z + .02], [x, 1.62, z - .02], .026, .022, AHSAP, { seg: 5 });
      if (isik) {
        for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4; k.uzuv([x, 1.58, z - .02], [x + Math.cos(a) * .08, 1.7, z + Math.sin(a) * .08], .018, .015, AHSAP, { seg: 4 }).uzuv([x + Math.cos(a) * .08, 1.7, z + Math.sin(a) * .08], [x + Math.cos(a) * .035, 1.84, z + Math.sin(a) * .035], .015, .004, AHSAP, { seg: 4 }); }
        k.top([x, 1.72, z], [.055, .08, .055], isik, { det: 0, isi: 1.6 });
      } else if (o.kral) k.top([x, 1.68, z], .06, ALTIN, { det: 0 }).koni([x, 1.72, z], .03, .1, '#c8344a', { seg: 4 });
      else k.boru([[x, 1.6, z], [x, 1.74, z + .02], [x, 1.78, z + .12], [x, 1.68, z + .17]], () => .022, AHSAP, { seg: 5 });
      break;
    case 'yay': { // sol elde
      const n = []; for (let i = -4; i <= 4; i++) n.push([x, y + i * .135, z + .1 - (i * i) * .0165]);
      k.boru(n, (t) => .024 - Math.abs(t - .5) * .024, ACIKAHSAP, { seg: 5, eklemsiz: 1 }).sil([x, y, z + .09], [.032, .032, .12], DERI, { seg: 5 });
      k.uzuv(n[0], n[8], .004, .004, '#efe6cf', { seg: 3 }); break;
    }
    case 'kupa': k.sil([x, y + .05, z + .02], [.062, .055, .14], ACIKAHSAP, { seg: 7 }).sil([x, y + .05, z + .02], [.065, .065, .022], KOYUDEMIR, { seg: 7 }).top([x, y + .13, z + .02], [.06, .03, .06], '#fff3d6', { det: 0 }).halka([x + s * .08, y + .05, z + .02], .04, .012, ACIKAHSAP, { don: [0, 0, 0], seg: 6 }); break;
    case 'kese': k.top([x, y - .05, z + .02], [.08, .09, .08], '#a4763e', { det: 1, puruz: .1 }).sil([x, y + .04, z + .02], [.055, .025, .05], '#a4763e', { seg: 6 }).top([x, y + .075, z + .03], .03, ALTIN, { det: 0 }); break;
    case 'sise': k.top([x, y + .02, z + .02], [.065, .07, .065], isik ?? '#e0506a', { det: 1, isi: isik ? 1 : .35 }).sil([x, y + .11, z + .02], [.022, .026, .08], '#dff0ea', { seg: 6 }).sil([x, y + .16, z + .02], [.024, .02, .035], ACIKAHSAP, { seg: 5 }); break;
    case 'kase': k.sil([x, y + .04, z + .02], [.095, .045, .07], AHSAP, { seg: 8, acik: 1 }).sil([x, y + .02, z + .02], [.07, .05, .02], AHSAP, { seg: 8 }).top([x, y + .04, z + .02], [.03, .012, .03], ALTIN, { det: 0 }); break;
    case 'kure': k.top([x, y + .1, z + .03], .095, isik ?? '#9ad8ff', { det: 1, isi: 1.1 }).sil([x, y + .015, z + .03], [.05, .035, .03], ALTIN, { seg: 6 }); break;
    case 'kepce': egik(k, H, [.35, 0, s * .1], () => k.sil([0, .12, 0], [.014, .016, .5], KOYUDEMIR, { seg: 5 }).top([0, .37, .05], [.075, .05, .075], DEMIR, { det: 1, kes: (v) => v.y > .4 })); break;
    case 'kanca': k.sil([x, y, z], [.045, .05, .08], DERI, { seg: 6 }).boru([[x, y + .03, z], [x, y + .15, z], [x + .02, y + .24, z + .04], [x + .02, y + .24, z + .12], [x + .02, y + .17, z + .15]], (t) => .022 - t * .014, DEMIR, { seg: 5 }); break;
    case 'olta': k.uzuv([x, y - .25, z - .1], [x, y + 1.05, z + .55], .02, .007, ACIKAHSAP, { seg: 5 }).uzuv([x, y + 1.05, z + .55], [x, y + .35, z + .56], .003, .003, '#efe6cf', { seg: 3 }).top([x, y + .32, z + .56], .03, '#d2402f', { det: 0 }); break;
    case 'top': k.top([x, y + .08, z + .02], .07, s < 0 ? '#e8b63c' : '#3f8f7a', { det: 1 }); break;
    case 'tomruk': k.ic({ p: H, d: [.35, 0, s * .15] }, () => { k.sil([0, .3, 0], [.13, .045, 1], AHSAP, { seg: 7, puruz: .12 }); for (let i = 0; i < 5; i++) k.koni([Math.cos(i * 1.9) * .1, .45 + i * .06, Math.sin(i * 1.9) * .1], .025, .09, DEMIR, { seg: 4 }); }); break;
  }
}
// Sol elde kitap ve kâğıt (gövdenin önünde açık durur)
export function solEsya(k, el, H, R) {
  const [x, y, z] = H;
  if (el === 'kitap') k.ic({ p: [x - .02, y + .06, z + .02], d: [-.75, 0, 0] }, () => {
    for (const i of [-1, 1]) k.kutu([i * .085, 0, 0], [.17, .235, .02], R, { don: [0, i * -.22, 0] }).kutu([i * .083, 0, .016], [.15, .21, .022], '#f2e7cb', { don: [0, i * -.22, 0] });
  });
  if (el === 'kagit') k.ic({ p: [x - .04, y + .08, z + .03], d: [-.6, 0, 0] }, () => k.kutu([0, 0, 0], [.34, .24, .012], '#ead9ae').sil([-.17, 0, 0], [.022, .022, .27], ACIKAHSAP, { seg: 5 }).sil([.17, 0, 0], [.022, .022, .27], ACIKAHSAP, { seg: 5 }).kutu([.02, .03, .01], [.12, .03, .008], '#a8502f').kutu([-.05, -.04, .01], [.07, .05, .008], '#4f7a68'));
}
export function kalkanKoy(k, H, renk, arma, yuvarlak) {
  k.ic({ p: [H[0] + .05, H[1] + .02, H[2] + .07], d: [0, .42, 0] }, () => {
    if (yuvarlak) { k.sil([0, 0, 0], [.25, .27, .05], renk, { seg: 10, don: [Math.PI / 2, 0, 0] }).halka([0, 0, .02], .255, .022, KOYUDEMIR, { don: [0, 0, 0], seg: 10 }).top([0, 0, .03], [.075, .075, .06], DEMIR, { det: 1 }); return; }
    const n = [[-.19, .24], [-.2, -.02], [-.12, -.2], [0, -.31], [.12, -.2], [.2, -.02], [.19, .24], [0, .28]];
    k.levha([0, 0, -.012], n.map(([a, b]) => [a * 1.1, b * 1.1]), .035, KOYUDEMIR).levha([0, 0, .012], n, .035, renk);
    k.kutu([0, 0, .034], [.045, .46, .014], arma).kutu([0, .06, .034], [.34, .045, .014], arma).top([0, .06, .045], .045, ALTIN, { det: 0 });
  });
}
