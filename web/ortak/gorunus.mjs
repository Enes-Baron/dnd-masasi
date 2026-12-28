// İnsan görünüşünün zar çekilişleri. three.js içermez: model (insan.js) ve tarif (tanisma.mjs) aynı yerden okur.
import { tohumlu } from './tohum.mjs';
import { rol } from './katalog.mjs';

export const TENLER = ['#f0c8a4', '#e6b48c', '#d69c72', '#bd8058', '#94603f', '#6c442f'];
export const SACLAR = ['#2a2023', '#4a3024', '#6e4427', '#9c5a2c', '#c98f46', '#a83c24', '#8d8a88'];
export const AK_SACLAR = ['#d8d4cc', '#a8a5a2'];
const RENK_EKLERI = ['#a04a3a', '#3f6a8a', '#5f7f4a', '#c09a50', '#6a4a7a'];

// Çekiliş sırası değişirse herkesin yüzü değişir.
export function rolGorunus(id, tohum) {
  const q = rol(id) ?? rol('koylu'), r = tohumlu(`rol|${id}|${tohum}`), e = q.ek;
  const kadin = r.sans(.45) && !['nine', 'dede', 'kesis'].includes(q.id) || q.id === 'nine';
  const ten = r.sec(TENLER), yasli = !!(e.yasli || r.sans(.12));
  const renkEk = r.sec(RENK_EKLERI), renkOran = r.ara(0, .28);
  const sac = r.sec(yasli ? AK_SACLAR : SACLAR);
  const kas = e.kas ? 1.25 : r.ara(.94, 1.08);
  const sacTip = kadin ? r.sec(['uzun', 'topuz', 'orgu', 'atkuyrugu', 'kabarik']) : q.id === 'kesis' ? 'kel' : r.sec(['kisa', 'kisa', 'daginik', 'kabarik', 'kel']);
  const sakal = kadin || q.id === 'cocuk' ? 0 : q.id === 'dede' || q.id === 'buyucu' ? 2 : r.sans(.42) ? 1 : 0;
  const biyik = !kadin && q.id !== 'cocuk' && r.sans(.25);
  const boy = r.ara(.95, 1.05);
  return { kadin, ten, yasli, renkEk, renkOran, sac, kas, sacTip, sakal, biyik, boy };
}
