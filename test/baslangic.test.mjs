import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { Masa } from '../oyun/masa.mjs';
import { yerUret, yerDoldur } from '../oyun/dunya.mjs';
import { DURUMLAR } from '../oyun/baslangic.mjs';
import { istemKur } from '../oyun/usta.mjs';

const form = (ad) => ({ ad, irk: 'insan', sinif: 'savasci', nitelik: { guc: 15, cev: 12, day: 14, zek: 8, bil: 10, kar: 13 } });
const kur = (tohum) => { const m = new Masa(Masa.yeni({ tohum }), { hiz: 0 }); m.karakterEkle(form('Bora'), 's'); return m; };
const YASAK = /Son Ocak|Müzeyyen/;

test('20 tohumda başlangıç çeşitli, sabit han ve hancı yok', async () => {
  const durum = new Set(), tur = new Set();
  for (let i = 0; i < 20; i++) {
    const m = kur('t' + i), d = DURUMLAR.find((q) => q.id === m.kayit.basla.durum); await m.baslat();
    durum.add(d.id); tur.add(m.yer().tur);
    assert.ok(d.turler.includes(m.yer().tur)); if (d.biyomlar) assert.ok(d.biyomlar.includes(m.yer().zemin));
    assert.ok(!/[{}|]/.test(m.kayit.basla.metin)); assert.equal(m.yer().dusmanlar.length, 0);
    assert.doesNotMatch(JSON.stringify(m.gorunum()), YASAK); assert.doesNotMatch(istemKur(m, 'bakıyorum'), YASAK);
  }
  assert.ok(DURUMLAR.length >= 24); assert.ok(durum.size >= 10, `durum ${durum.size}`); assert.ok(tur.size >= 7, `tür ${tur.size}`);
});
test('bayılınca son güvenli yere dönülür', () => {
  const m = kur('t1'), k = m.kayit; k.guvenli = '3,0'; m.yer('3,0').dusmanlar = []; k.konum = '6,0';
  m.yer().dusmanlar = [{ id: 'd1', ad: 'Kurt', can: 5 }]; for (const p of k.oyuncular) p.can = 0;
  assert.ok(m.bittiMi()); assert.equal(k.konum, '3,0'); assert.doesNotMatch(k.gunluk.at(-1).metin, YASAK);
});
test('sürüm 1 ve 2 dünyası değişmedi', () => {
  const beklenen = { 1: '45749775dbda4ca9f9373fbb1d423eb7cea587d1', 2: '2dd9f234109ab848965cbf4e3596ac8051645613' };
  for (const s of [1, 2]) {
    const h = createHash('sha1');
    for (const t of ['deneme', 'dunya', '46236f07', '9899930a']) for (let x = -20; x <= 20; x++) for (let y = -20; y <= 20; y++) { const q = yerUret(t, x, y, s); h.update(JSON.stringify(Math.abs(x) <= 4 && Math.abs(y) <= 4 ? yerDoldur(t, q, 1) : q)); }
    assert.equal(h.digest('hex'), beklenen[s]);
  }
});
test('eski kayıtların kopyası açılır', () => {
  const kok = new URL('../kayit/', import.meta.url);
  for (const f of readdirSync(kok).filter((f) => f.endsWith('.json'))) assert.ok(new Masa(JSON.parse(readFileSync(new URL(f, kok), 'utf8')), { hiz: 0 }).gorunum().yer.ad);
});
