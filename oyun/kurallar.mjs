// Zar, hasar, karakter: sonucu hep burası belirler, usta yalnız anlatır.
import { randomInt } from 'node:crypto';
import { SINIFLAR, IRKLAR, NITELIKLER, sinif, irk, mod } from '../web/ortak/katalog.mjs';

let zarcik = (n) => randomInt(1, n + 1);
export const zarKaynagi = (f) => { zarcik = f ?? ((n) => randomInt(1, n + 1)); }; // testler sabit zar verir
export const d = (n) => zarcik(n);
export function zarAt(yazi) {
  const m = /^(\d{1,2})d(\d{1,3})([+-]\d{1,2})?$/.exec(String(yazi).replace(/\s/g, ''));
  if (!m) return null;
  const n = Math.min(10, +m[1]), yuz = Math.max(2, Math.min(100, +m[2])), zarlar = Array.from({ length: n }, () => d(yuz));
  return { yuz, zarlar, ek: +(m[3] ?? 0), toplam: Math.max(0, zarlar.reduce((a, b) => a + b, 0) + +(m[3] ?? 0)) };
}
export const ustalik = (sv) => 2 + Math.floor((sv - 1) / 4);
export const esik = (sv) => 60 * sv;

const metin = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const PUAN = 27, BEDEL = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

// Formdan karakter; hatada {hata}
export function karakterKur(f, id) {
  const ad = metin(f.ad, 24), sn = sinif(f.sinif), ir = irk(f.irk);
  if (ad.length < 2) return { hata: 'Karakterin adı en az iki harf olsun.' };
  if (!sn || !ir) return { hata: 'Irk ve sınıf seç.' };
  const nitelik = {}; let harcanan = 0;
  for (const [k, isim] of NITELIKLER) {
    const v = Math.round(+f.nitelik?.[k]);
    if (!(v in BEDEL)) return { hata: `${isim} 8 ile 15 arasında olmalı.` };
    harcanan += BEDEL[v]; nitelik[k] = v + (ir.bonus[k] ?? 0);
  }
  if (harcanan > PUAN) return { hata: `Puanı aştın: ${harcanan}/${PUAN}.` };
  const can = sn.can + mod(nitelik.day) + 3;
  return {
    id, ad, irk: ir.id, sinif: sn.id, nitelik, seviye: 1, tp: 0, can, azami: can, zirh: sn.zirh + (sn.ana === 'cev' ? Math.max(0, mod(nitelik.cev) - 1) : 0),
    mana: sn.mana, azamiMana: sn.mana, altin: 15, esya: [...sn.esya], durum: [], tohum: metin(f.tohum, 20) || id,
    gorunus: metin(f.gorunus, 160), gecmis: metin(f.gecmis, 400), amac: metin(f.amac, 160), korku: metin(f.korku, 120),
    memleket: metin(f.memleket, 28), dost: metin(f.dost, 28), hasim: metin(f.hasim, 28), grup: metin(f.grup, 20), hakkinda: [],
    etiketler: [...new Set((Array.isArray(f.etiketler) ? f.etiketler : []).slice(0, 3).map((e) => metin(e, 24)).filter((e) => e.length > 1))],
  };
}
export function seviyeKontrol(k) {
  let atladi = false;
  while (k.seviye < 10 && k.tp >= esik(k.seviye)) {
    k.tp -= esik(k.seviye); k.seviye++; atladi = true;
    const sn = sinif(k.sinif), art = Math.max(3, Math.ceil(sn.can / 2) + 1 + mod(k.nitelik.day));
    k.azami += art; k.can = Math.min(k.azami, Math.max(1, k.can) + art);
    if (sn.mana && k.seviye % 2 === 1) k.azamiMana++;
    if (sn.mana) k.mana = k.azamiMana;
    if (k.seviye % 4 === 0) k.nitelik[sn.ana] = Math.min(20, k.nitelik[sn.ana] + 2);
  }
  return atladi;
}
