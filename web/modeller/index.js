// Katalog kimliği → low poly model
import { yaratik } from '../ortak/katalog.mjs';
import { tohumlu } from '../ortak/tohum.mjs';
import { Kalip } from './kalip.js';
import { ikiAyakli, rolModel, oyuncuModel } from './insan.js';
import { digerYaratik } from './yaratik.js';
import { DOGACI } from './doga.js';
import { YAPICI, PARCACI } from './yapi.js';
export { rolModel, oyuncuModel };
export function yaratikModel(id, tohum) { return yaratik(id).govde === 'iki' ? ikiAyakli(id, tohum) : digerYaratik(id, tohum); }
export function nesneModel(model, tohum = 1, renk = null) {
  const grup = [DOGACI, YAPICI, PARCACI].find((g) => Object.hasOwn(g, model)); if (!grup) throw new Error('Bilinmeyen model: ' + model);
  const k = new Kalip(`${model}|${tohum}`); grup[model](k, tohumlu(`${tohum}|${model}`), renk); return k.bitir();
}
