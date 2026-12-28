// DnD Masası sunucusu. `npm start` yalnız bu bilgisayara, `npm run davet` aynı ağdakilere de açılır.
import { createServer } from 'node:http';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { brotliCompress, constants, gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { readFile, writeFile, rename, mkdir, readdir, stat } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Masa } from './oyun/masa.mjs';
import { ustalariBul } from './oyun/yz.mjs';

const KOK = dirname(fileURLToPath(import.meta.url));
const AG = process.argv.includes('--ag'), PORT = Number(process.env.PORT) || 4870;
const KAYIT = process.env.DND_KAYIT || join(KOK, 'kayit'), HIZ = Number(process.env.DND_HIZ ?? 1);
await mkdir(KAYIT, { recursive: true });
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };
// Tarayıcıya açılan klasörler yalnız bunlar; kayit/ ve oyun/ dışarıdan görünmez.
const YOLLAR = [['/m/three/', 'node_modules/three/'], ['/m/font/', 'node_modules/@fontsource/'], ['/', 'web/']];

// ---- masalar ----
const masalar = new Map(), baglilar = new Map();
const KOD = /^[a-f0-9]{10}$/;
const kuyruk = new Map(), silinen = new Set();
function kaydet(k) {
  if (silinen.has(k.kod)) return;      // arkada konuşan usta silinen masayı geri yazmasın
  const veri = JSON.stringify(k), yol = join(KAYIT, k.kod + '.json');
  const s = (kuyruk.get(k.kod)?.is ?? Promise.resolve()).then(async () => { if (kuyruk.get(k.kod)?.veri !== veri) return; await writeFile(yol + '.yeni', veri); await rename(yol + '.yeni', yol); }).catch((e) => console.error('kayıt yazılamadı:', e.message));
  kuyruk.set(k.kod, { veri, is: s });
}
const kisiler = (kod) => baglilar.get(kod) ?? new Set();
function kur(kayit) {
  const m = new Masa(kayit, { kaydet, hiz: HIZ, yay: (o) => yay(kayit.kod, o), uzakVar: () => [...kisiler(kayit.kod)].some((s) => !s.yerel) });
  masalar.set(kayit.kod, m);
  return m;
}
async function masaBul(kod) {
  if (!KOD.test(kod ?? '') || silinen.has(kod)) return null;
  if (masalar.has(kod)) return masalar.get(kod);
  try { const k = JSON.parse(await readFile(join(KAYIT, kod + '.json'), 'utf8')); return masalar.get(kod) ?? kur(k); } catch { return null; }
}
// Kayıt yok edilmez, kayit/silinen klasörüne taşınır; dosyayı geri koyan masasını geri alır.
async function masaSil(kod) {
  if (!KOD.test(kod) || silinen.has(kod)) return false;
  silinen.add(kod); await kuyruk.get(kod)?.is;
  try { await mkdir(join(KAYIT, 'silinen'), { recursive: true }); await rename(join(KAYIT, kod + '.json'), join(KAYIT, 'silinen', kod + '.json')); }
  catch (e) { silinen.delete(kod); if (e.code === 'ENOENT') return false; throw e; }
  for (const s of [...kisiler(kod)]) { at(s, { t: 'yokmasa' }); s.close(); }
  masalar.delete(kod); kuyruk.delete(kod); return true;
}
const at = (s, o) => { if (s.readyState === 1) s.send(JSON.stringify(o)); };
function yay(kod, o) { for (const s of kisiler(kod)) at(s, o.t === 'durum' ? durum(s) : o); }
function durum(s) {
  const m = s.masa, k = m.kayit, hazir = new Set([...kisiler(k.kod)].map((q) => q.sahip));
  return { t: 'durum', d: m.gorunum(), benim: k.oyuncular.filter((p) => p.sahip === s.sahip).map((p) => p.id), yok: k.oyuncular.filter((p) => !hazir.has(p.sahip)).map((p) => p.id), ev: s.ev, yerel: s.yerel };
}

// ---- güvenlik ----
function yerelMi(req) {
  const a = req.socket.remoteAddress ?? '', h = (req.headers.host ?? '').replace(/:\d+$/, '');
  const aracili = Object.keys(req.headers).some((b) => /^(x-forwarded|forwarded$|cf-|tailscale-|x-real-ip|via$)/.test(b));
  return /^(::1|127\.|::ffff:127\.)/.test(a) && ['localhost', '127.0.0.1', '[::1]'].includes(h) && !aracili;
}
const kokenTamam = (req) => { try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; } };
const esit = (a, b) => typeof a === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
// En iyi adres başta: DAVET_ADRESI, Tailscale (100.64/10), ev ağı, ötekiler, en sonda sanal adaptörler.
const davetler = () => {
  const l = [];
  if (AG) for (const [ad, d] of Object.entries(networkInterfaces())) for (const n of d) {
    if (n.family !== 'IPv4' || n.internal || n.address.startsWith('169.254')) continue;
    const [a, b] = n.address.split('.').map(Number), sanal = /vEthernet|WSL|VirtualBox|VMware|Docker|Hyper-V/i.test(ad) || n.address.startsWith('192.168.56.');
    const sira = sanal ? 4 : a === 100 && b >= 64 && b < 128 ? 1 : a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b < 32) ? 2 : 3;
    l.push([sira, `http://${n.address}:${PORT}`]);
  }
  const sirali = l.sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  return process.env.DAVET_ADRESI ? [process.env.DAVET_ADRESI.replace(/\/+$/, ''), ...sirali] : sirali;
};
async function govde(req) { let s = ''; for await (const p of req) { s += p; if (s.length > 4000) throw new Error('uzun'); } return s ? JSON.parse(s) : {}; }

// Dosyalar bir kez sıkıştırılıp bellekte tutulur; dosya değişirse yenilenir.
const br = promisify(brotliCompress), gz = promisify(gzip), dosyalar = new Map();
async function dosyaAl(yol) {
  const b = await stat(yol), im = b.mtimeMs + '-' + b.size, eski = dosyalar.get(yol); if (eski?.im === im) return eski.is;
  const is = (async () => { const ham = await readFile(yol), kucuk = ham.length > 800 && extname(yol) !== '.woff2'; const [b1, g1] = kucuk ? await Promise.all([br(ham, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }), gz(ham)]) : []; return { ham, br: b1, gzip: g1, etiket: '"' + createHash('sha1').update(ham).digest('base64url') + '"' }; })();
  dosyalar.set(yol, { im, is }); is.catch(() => dosyalar.delete(yol)); return is;
}

const sunucu = createServer(async (req, res) => {
  const ver = (kod, v, tur = 'application/json', saklama = 'no-cache') => { res.writeHead(kod, { 'content-type': tur, 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'cache-control': saklama, 'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'" }); res.end(typeof v === 'string' || Buffer.isBuffer(v) ? v : JSON.stringify(v)); };
  try {
    const u = new URL(req.url, 'http://x'), yerel = yerelMi(req);
    if (u.pathname.startsWith('/api/')) {
      if (u.pathname === '/api/kim') return ver(200, { yerel });
      if (!yerel) return ver(403, { hata: 'Bunu yalnız masayı açan bilgisayar yapabilir.' });
      if (req.method !== 'GET' && !kokenTamam(req)) return ver(403, { hata: 'Yabancı sayfa.' });
      if (u.pathname === '/api/masa' && req.method === 'POST') { const m = kur(Masa.yeni(await govde(req))); const l = await ustalariBul(); const ilk = l.find((q) => q.id !== 'kural' && !q.yalnizYerel) ?? l.at(-1); m.kayit.usta = { id: ilk.id, model: ilk.modeller[0] }; kaydet(m.kayit); return ver(200, { kod: m.kayit.kod, ev: m.kayit.ev }); }
      if (u.pathname.startsWith('/api/masa/') && req.method === 'DELETE') {
        try { return await masaSil(u.pathname.slice(10)) ? ver(200, { tamam: true }) : ver(404, { hata: 'Bu kayıt zaten yok.' }); } catch (e) { console.error('kayıt silinemedi:', e.message); return ver(500, { hata: 'Kayıt silinemedi, dosya başka bir programda açık olabilir.' }); }
      }
      if (u.pathname === '/api/masalar') {
        const l = []; for (const f of await readdir(KAYIT)) if (/^[a-f0-9]{10}\.json$/.test(f)) { const m = await masaBul(f.slice(0, 10)); if (m?.kayit.oyuncular.length) l.push({ kod: m.kayit.kod, ev: m.kayit.ev, gun: m.kayit.gun, yer: m.ozet(m.kayit.konum).ad, kisiler: m.kayit.oyuncular.map((p) => p.ad) }); }
        return ver(200, l.slice(0, 30));
      }
      if (u.pathname === '/api/ustalar') return ver(200, await ustalariBul(u.searchParams.has('tazele')));
      if (u.pathname === '/api/davet') return ver(200, { adresler: davetler(), ag: AG });
      return ver(404, { hata: 'Yok.' });
    }
    if (req.method !== 'GET') return ver(405, 'yok', 'text/plain');
    const yol = decodeURIComponent(u.pathname), [on, kls] = YOLLAR.find(([b]) => yol.startsWith(b));
    const kok = join(KOK, kls), dosya = normalize(join(kok, yol.slice(on.length) + (yol.endsWith('/') ? 'index.html' : '')));
    if (!dosya.startsWith(normalize(kok)) || dosya.split(sep).some((p) => p.startsWith('.') && p.length > 1) || !TUR[extname(dosya)]) return ver(404, 'yok', 'text/plain');
    const v = await dosyaAl(dosya); res.setHeader('etag', v.etiket); res.setHeader('vary', 'accept-encoding');
    const saklama = kls === 'web/' ? 'no-cache' : 'public, max-age=86400';   // kütüphane ve yazı tipi bir gün hiç sorulmaz
    if (req.headers['if-none-match'] === v.etiket) { res.writeHead(304, { 'cache-control': saklama }); return res.end(); }
    const kabul = String(req.headers['accept-encoding'] ?? ''), tur = v.br && /\bbr\b/.test(kabul) ? 'br' : v.gzip && /\bgzip\b/.test(kabul) ? 'gzip' : null; if (tur) res.setHeader('content-encoding', tur);
    return ver(200, tur ? v[tur] : v.ham, TUR[extname(dosya)], saklama);
  } catch (e) { return ver(e.code === 'ENOENT' ? 404 : 400, 'yok', 'text/plain'); }
});

const ws = new WebSocketServer({ noServer: true, maxPayload: 8192 });
sunucu.on('upgrade', (req, soket, bas) => { if (!kokenTamam(req) || ws.clients.size > 60) return soket.destroy(); ws.handleUpgrade(req, soket, bas, (s) => bagla(s, req)); });
function bagla(s, req) {
  s.yerel = yerelMi(req); s.canli = true; let sayi = 0, pencere = Date.now();
  s.on('pong', () => { s.canli = true; }); s.on('error', () => {});
  s.on('close', () => { const kod = s.masa?.kayit.kod; if (kod) { kisiler(kod).delete(s); s.masa.duyur(); } });
  s.on('message', async (ham) => {
    if (Date.now() - pencere > 10000) { sayi = 0; pencere = Date.now(); } if (++sayi > 60) return s.close(1008);
    let o; try { o = JSON.parse(ham); } catch { return; } if (!o || typeof o !== 'object') return;
    try { const r = await isle(s, o); if (r?.hata) at(s, { t: 'hata', metin: r.hata }); else if (r?.id) at(s, { t: 'oturdu', id: r.id }); } catch (e) { console.error(e); at(s, { t: 'hata', metin: 'Olmadı, bir daha dene.' }); }
  });
}
async function isle(s, o) {
  if (o.t === 'gir') {
    if (s.masa) return; const m = await masaBul(o.kod); if (!m) { at(s, { t: 'yokmasa' }); return; }
    if (typeof o.sahip !== 'string' || !/^[a-f0-9]{32}$/.test(o.sahip)) return { hata: 'Tarayıcı kimliği bozuk, sayfayı yenile.' };
    s.masa = m; s.sahip = o.sahip; s.ev = s.yerel && esit(o.ev, m.kayit.ev);
    if (!baglilar.has(o.kod)) baglilar.set(o.kod, new Set()); kisiler(o.kod).add(s);
    for (const q of m.kayit.oyuncular) if (q.sahip === s.sahip) m.dondu(q.id);       // dönen oyuncu yeniden beklenir; duyur durumu herkese yeniler
    m.duyur(); return;
  }
  const m = s.masa; if (!m) return;
  const p = m.oyuncu(o.pid), yok = p && ![...kisiler(m.kayit.kod)].some((q) => q.sahip === p.sahip);
  const benim = p && (p.sahip === s.sahip || (s.ev && yok));          // ayrılan arkadaşın yerine ev sahibi oynatır
  if (o.t === 'karakter') return m.karakterEkle(o.form && typeof o.form === 'object' ? o.form : {}, s.sahip);
  if (o.t === 'basla') return m.baslat();
  if (o.t === 'usta') {
    if (!s.ev) return { hata: 'Ustayı yalnız masayı açan seçer.' }; const u = (await ustalariBul()).find((q) => q.id === o.id); if (!u || !u.modeller.includes(o.model)) return { hata: 'Bu usta bu bilgisayarda yok.' };
    m.kayit.usta = { id: u.id, model: o.model }; m.yaz('sistem', `Ustayı artık ${u.ad} oynatıyor.`); m.duyur(); return;
  }
  if (o.t === 'cikar') return s.ev || (p && p.sahip === s.sahip) ? m.cikar(o.pid) : { hata: 'Bunu yapamazsın.' };
  if (!benim) return { hata: 'Bu karakter senin değil.' };
  if (o.t === 'eylem') return m.eylem(o.pid, o.metin, typeof o.hedef === 'string' ? o.hedef : '');
  if (o.t === 'zar') return m.zar(o.pid);
  if (o.t === 'git') return m.git(o.pid, String(o.yer));
  if (o.t === 'yuru') return m.yuru(o.pid, String(o.bolge));
  if (o.t === 'yaz') {
    if ([o.soz, o.eylem, o.hedef, o.tip, o.buyu].some((v) => v !== undefined && typeof v !== 'string') || ![undefined, 'soz', 'eylem'].includes(o.once)) return { hata: 'Bozuk ileti.' };
    return m.turaYaz(o.pid, { soz: o.soz, eylem: o.eylem, once: o.once, hedef: o.hedef, tip: o.tip, buyu: o.buyu });
  }
  if (o.t === 'pas') return m.pas(o.pid);
  if (o.t === 'vazgec') return m.vazgec(o.pid);
  if (o.t === 'onsuz') {
    if (typeof o.kim !== 'string') return { hata: 'Bozuk ileti.' };
    const q = m.oyuncu(o.kim), bagli = !!q && [...kisiler(m.kayit.kod)].some((x) => x.sahip === q.sahip);   // istemciye sorulmaz
    return m.onsuz(o.pid, o.kim, bagli);
  }
  if (o.t === 'isaret') return m.isaretle(o.pid, String(o.yer), o.metin);
  if (o.t === 'dinlen') return m.dinlen(o.pid);
  if (o.t === 'hamle') return m.hamle(o.pid, { tip: String(o.tip), hedef: String(o.hedef), buyu: Object.hasOwn(o, 'buyu') ? String(o.buyu) : '' });
}
setInterval(() => { for (const s of ws.clients) { if (!s.canli) { s.terminate(); continue; } s.canli = false; s.ping(); } }, 30000).unref();

sunucu.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `${PORT} numaralı kapı dolu: masa zaten açık olabilir, http://localhost:${PORT} adresine bak.` : e); process.exit(1); });
sunucu.listen(PORT, AG ? '0.0.0.0' : '127.0.0.1', () => { console.log(`Masa hazır: http://localhost:${PORT}`); for (const a of davetler()) console.log('Arkadaşların için: ' + a); });
