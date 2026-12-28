// Ufak arayüz yardımcıları. Metinler hep textContent ile basılır.
export const $ = (s) => document.querySelector(s);
export function el(ad, oz = {}, ...cocuk) {
  const [et, ...sinif] = ad.split('.'), e = document.createElement(et || 'div'); if (sinif.length) e.className = sinif.join(' ');
  for (const [k, v] of Object.entries(oz)) { if (v === undefined || v === null || v === false) continue; if (k === 'stil') Object.assign(e.style, v); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  e.append(...cocuk.flat(4).filter((c) => c !== null && c !== undefined && c !== false)); return e;
}
export const svg = (ad, oz = {}, ...c) => { const e = document.createElementNS('http://www.w3.org/2000/svg', ad); for (const [k, v] of Object.entries(oz)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); e.append(...c.filter(Boolean)); return e; };
export const koy = (k, ...c) => k.replaceChildren(...c.flat(4).filter(Boolean));
export const isaretli = (n) => (n < 0 ? '−' : '+') + Math.abs(n);
let sayac; export function uyar(metin, iyi) { const u = $('#uyari'); u.textContent = metin; u.className = 'acik' + (iyi ? ' iyi' : ''); clearTimeout(sayac); sayac = setTimeout(() => { u.className = iyi ? 'iyi' : ''; }, 4200); }
export async function api(yol, secenek) { const c = await fetch('/api/' + yol, secenek), v = await c.json(); if (!c.ok) throw new Error(v.hata ?? 'Olmadı.'); return v; }
export const kimlik = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');
export const sakla = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
export function kutuAc(baslik, ...ic) { const k = $('#kutu'); if (k.classList.contains('genis')) k.dispatchEvent(new Event('close')); koy(k, el('.bas', {}, el('h2', {}, baslik), el('button.yalin', { onclick: () => k.close(), ariaLabel: 'Kapat' }, 'Kapat')), ...ic); if (!k.open) k.showModal(); return k; }
