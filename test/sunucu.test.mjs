import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';

const PORT = 20000 + (process.pid % 20000), kls = mkdtempSync(join(tmpdir(), 'dnd-test-')), kok = `http://localhost:${PORT}`;
let c; const S = (n) => String(n).repeat(32);
const iste = (yol, { basliklar = {}, metod = 'GET', govde } = {}) => new Promise((t, h) => { const r = request({ host: '127.0.0.1', port: PORT, path: yol, method: metod, headers: { host: `localhost:${PORT}`, ...basliklar } }, (y) => { let s = ''; y.on('data', (b) => (s += b)); y.on('end', () => t({ kod: y.statusCode, s })); }); r.on('error', h); r.end(govde); });
const gir = (kod, sahip, ev, basliklar = {}) => new Promise((t, h) => { const w = new WebSocket(`ws://localhost:${PORT}/`, { headers: { origin: kok, ...basliklar } }); w.gelen = []; w.on('message', (m) => { const o = JSON.parse(m); w.gelen.push(o); if (o.t === 'durum') w.son = o; }); w.on('open', () => { w.send(JSON.stringify({ t: 'gir', kod, sahip, ev })); t(w); }); w.on('error', h); });
const ol = async (f, ms = 4000) => { const b = Date.now(); while (!f()) { if (Date.now() - b > ms) throw new Error('beklenen olmadı: ' + f); await new Promise((r) => setTimeout(r, 15)); } };
const gon = (w, o) => w.send(JSON.stringify(o));
const form = (ad) => ({ ad, irk: 'elf', sinif: 'buyucu', nitelik: { guc: 8, cev: 14, day: 13, zek: 15, bil: 12, kar: 10 } });

test('sunucu', async (t) => {
  c = spawn(process.execPath, ['sunucu.mjs'], { env: { ...process.env, PORT, DND_KAYIT: kls, DND_HIZ: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((r, h) => { c.stdout.once('data', r); c.once('exit', () => h(new Error('sunucu açılmadı'))); });
  let masa;
  await t.test('gizli dosyalar dışarı çıkmaz', async () => {
    for (const y of ['/../package.json', '/%2e%2e/oyun/yz.mjs', '/m/three/../../package.json', '/..%5c..%5cpackage.json', '/kayit/x.json', '/m/three/%2e%2e/%2e%2e/sunucu.mjs']) assert.equal((await iste(y)).kod, 404, y);
    assert.equal((await iste('/ortak/katalog.mjs')).kod, 200);
  });
  await t.test('dosyalar sıkışık gider, değişmeyen baştan inmez', async () => {
    const al = (yol, headers) => fetch(kok + yol, { headers }), asil = await (await al('/sahne.js', { 'accept-encoding': 'identity' })).text();
    for (const k of ['br', 'gzip']) { const r = await al('/sahne.js', { 'accept-encoding': k }); assert.equal(r.headers.get('content-encoding'), k); assert.equal(await r.text(), asil); }
    const r = await al('/m/three/build/three.core.js'); await r.arrayBuffer(); assert.match(r.headers.get('cache-control'), /max-age/); assert.equal((await al('/sahne.js')).headers.get('cache-control'), 'no-cache');
    const y = await al('/m/three/build/three.core.js', { 'if-none-match': r.headers.get('etag') }); assert.equal(y.status, 304); assert.equal((await y.arrayBuffer()).byteLength, 0);
  });
  await t.test('masayı yalnız bu bilgisayar kurar', async () => {
    const g = { metod: 'POST', govde: '{}' };
    assert.equal((await iste('/api/masa', { ...g, basliklar: { origin: kok, 'x-forwarded-for': '1.2.3.4' } })).kod, 403);
    assert.equal((await iste('/api/masa', { ...g, basliklar: { origin: kok, host: 'kotu.example' } })).kod, 403);
    assert.equal((await iste('/api/masa', { ...g, basliklar: { origin: 'http://kotu.example' } })).kod, 403);
    const r = await iste('/api/masa', { ...g, basliklar: { origin: kok } }); assert.equal(r.kod, 200); masa = JSON.parse(r.s); assert.match(masa.kod, /^[a-f0-9]{10}$/);
  });
  await t.test('iki oyuncu aynı masada, başkasının karakterini oynatamaz', async () => {
    const a = await gir(masa.kod, S(1), masa.ev), b = await gir(masa.kod, S(2), masa.ev, { 'x-forwarded-for': '9.9.9.9' });
    await ol(() => a.son && b.son); assert.equal(a.son.ev, true); assert.equal(b.son.ev, false);
    gon(a, { t: 'usta', id: 'kural', model: 'kurallı' }); gon(a, { t: 'karakter', form: form('Ayaz') }); gon(b, { t: 'karakter', form: form('Dora') });
    await ol(() => a.son.d.oyuncular.length === 2 && a.son.d.usta.id === 'kural' && b.son.benim.length === 1);
    gon(b, { t: 'usta', id: 'codex', model: 'x' }); await ol(() => b.gelen.some((o) => o.t === 'hata' && /masayı açan/.test(o.metin)));
    gon(a, { t: 'basla' }); await ol(() => b.son.d.gunluk.some((g) => g.tur === 'usta') && !b.son.d.mesgul);
    const ayaz = a.son.benim[0], dora = b.son.benim[0];
    gon(b, { t: 'eylem', pid: ayaz, metin: 'kendimi bıçaklarım' }); await ol(() => b.gelen.some((o) => o.t === 'hata' && /senin değil/.test(o.metin)));
    gon(a, { t: 'pas', pid: ayaz }); gon(b, { t: 'eylem', pid: dora, metin: 'Etrafı ararım' }); await ol(() => a.son.d.tur.hamle[dora]?.durum === 'zar' && !a.son.d.mesgul);
    gon(b, { t: 'zar', pid: dora }); await ol(() => a.gelen.some((o) => o.t === 'olay' && o.tur === 'zar') && !a.son.d.tur.hamle[dora] && !a.son.d.mesgul);
    assert.ok(!JSON.stringify(b.gelen).includes(masa.ev) && !JSON.stringify(b.gelen).includes(S(1)), 'anahtar sızmaz');
    b.close(); await ol(() => a.son.yok.includes(dora)); gon(a, { t: 'pas', pid: ayaz }); gon(a, { t: 'eylem', pid: dora, metin: 'Biraz dinlenirim' }); await ol(() => a.son.d.tur.hamle[dora]?.durum === 'zar'); gon(a, { t: 'zar', pid: dora }); await ol(() => a.son.d.gunluk.some((g) => g.kim === 'Dora' && /dinlen/.test(g.metin)));
    a.close();
  });
  await t.test('yabancı sayfa bağlanamaz', async () => { await assert.rejects(gir(masa.kod, S(3), '', { origin: 'http://kotu.example' })); });
  await t.test('kaydı yalnız bu bilgisayar siler, silinen masa geri yazılmaz', async () => {
    const yol = '/api/masa/' + masa.kod, sil = (basliklar) => iste(yol, { metod: 'DELETE', basliklar: { origin: kok, ...basliklar } });
    assert.equal((await sil({ 'x-forwarded-for': '1.2.3.4' })).kod, 403); assert.equal((await sil({ origin: 'http://kotu.example' })).kod, 403);
    assert.equal((await iste('/api/masa/..%2fx', { metod: 'DELETE', basliklar: { origin: kok } })).kod, 404); assert.ok(existsSync(join(kls, masa.kod + '.json')));
    const a = await gir(masa.kod, S(1), masa.ev); await ol(() => a.son);
    assert.equal((await sil()).kod, 200); await ol(() => a.gelen.some((o) => o.t === 'yokmasa') && a.readyState === 3);
    await new Promise((r) => setTimeout(r, 150));
    assert.ok(!existsSync(join(kls, masa.kod + '.json')) && existsSync(join(kls, 'silinen', masa.kod + '.json')));
    assert.deepEqual(JSON.parse((await iste('/api/masalar')).s), []); assert.equal((await sil()).kod, 404);
  });
  c.kill(); await new Promise((r) => c.once('exit', r)); rmSync(kls, { recursive: true, force: true });
});
test.after?.(() => c?.kill());
