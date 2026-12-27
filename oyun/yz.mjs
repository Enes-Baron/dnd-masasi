// Bilgisayardaki yapay zekâlar. Oyuncu metni güvenilmez sayılır: her program boş bir klasörde,
// dosya, komut ve ağ araçları kapalı çalışır. Kilidi olmayan program listeye girmez.
import { spawn, execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { delimiter, join } from 'node:path';

const WIN = process.platform === 'win32';
function bul(ad) {
  const ev = homedir();
  const ek = [join(ev, '.local/bin'), join(ev, 'AppData/Roaming/npm/node_modules/opencode-ai/bin'), join(ev, 'AppData/Local/agy/bin'), join(ev, 'AppData/Local/Programs/OpenAI/Codex/bin'), '/usr/local/bin', '/opt/homebrew/bin'];
  for (const k of [...(process.env.PATH ?? '').split(delimiter), ...ek]) for (const u of WIN ? ['.exe'] : ['']) {
    const y = k && join(k, ad + u); if (y && existsSync(y)) return y;
  }
  return null;
}
const calisan = new Set();
process.on('exit', () => { for (const c of calisan) c.kill(); });

function kos(prog, arg, { girdi = '', sure, cwd, env = {} }) {
  return new Promise((tamam, hata) => {
    const c = spawn(prog, arg, { cwd, env: { ...process.env, ...env }, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    calisan.add(c); let o = '', e = '', bitti = false;
    const oldur = () => { if (WIN && c.pid) execFile('taskkill', ['/pid', String(c.pid), '/T', '/F'], { windowsHide: true }, () => {}); else c.kill('SIGKILL'); };
    const son = (f, v) => { if (bitti) return; bitti = true; clearTimeout(z); calisan.delete(c); f(v); };
    const z = setTimeout(() => { oldur(); son(hata, new Error('süre doldu')); }, sure);
    c.stdout.on('data', (b) => { o += b; if (o.length > 4e5) oldur(); }); c.stderr.on('data', (b) => { e = (e + b).slice(-4000); });
    c.on('error', (x) => son(hata, x)); c.stdin.on('error', () => {});
    c.on('close', (kod) => (kod === 0 ? son(tamam, o) : son(hata, new Error(sadeHata(e + '\n' + o)))));
    c.stdin.end(girdi);
  });
}
function sadeHata(s) {
  if (/weekly limit|usage limit|rate.?limit|quota|limit reached|resource.?exhausted/i.test(s)) return 'kullanım hakkı dolmuş';
  if (/log ?in|sign ?in|unauthor|401/i.test(s)) return 'hesaba giriş yapılmamış';
  return 'program hata verdi';
}
async function klasorde(f) {
  const k = await mkdtemp(join(tmpdir(), 'dnd-usta-'));
  try { return await f(k); } finally { rm(k, { recursive: true, force: true, maxRetries: 3 }).catch(() => {}); }
}
const j = async (u, s = {}, ms = 1500) => { const r = await fetch(u, { ...s, signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error('yanıt ' + r.status); return r.json(); };

const CODEX_KAPALI = ['shell_tool', 'unified_exec', 'apps', 'plugins', 'hooks', 'multi_agent', 'browser_use', 'computer_use', 'image_generation', 'view_image', 'in_app_browser', 'code_mode_host', 'goals'];
const SAGLAYICILAR = {
  codex: {
    ad: 'Codex (ChatGPT hesabın)', prog: 'codex', modeller: ['varsayılan'],
    sor: (p, ist, m, sure) => klasorde(async (k) => {
      const son = join(k, 'son.txt');
      await kos(p, ['exec', '--ephemeral', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '-s', 'read-only', ...CODEX_KAPALI.flatMap((x) => ['--disable', x]), '-c', 'web_search="disabled"', '-c', 'approval_policy="never"', '-c', 'model_reasoning_effort="low"', ...(m === 'varsayılan' ? [] : ['-m', m]), '-o', son, '-'], { girdi: ist, sure, cwd: k });
      return readFile(son, 'utf8');
    }),
  },
  agy: {
    ad: 'Antigravity (Google hesabın)', prog: 'agy', modeller: ['gemini-4-hydrogen-low', 'gemini-4-hydrogen-medium', 'gemini-4-hydrogen-high', 'gemini-helium-low', 'gemini-helium-high'],
    sor: (p, ist, m, sure) => klasorde((k) => kos(p, ['--no-server', '--disable-slash-commands', '--sandbox', '--model', m, '--settings', JSON.stringify({ permissions: { deny: ['read_file(*)', 'write_file(*)', 'command(*)', 'read_url(*)', 'mcp(*)', 'browser(*)'] } }), '-p', ist.slice(0, 28000)], { sure, cwd: k })),
  },
  claude: {
    // Abonelik kişisel kullanım içindir; başka oyuncu bağlıyken kullanılmaz (masa.mjs denetler).
    ad: 'Claude (yalnız tek bilgisayarda)', prog: 'claude', modeller: ['haiku', 'sonnet', 'opus'], yalnizYerel: true,
    sor: (p, ist, m, sure) => klasorde((k) => kos(p, ['-p', '--model', m, '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'Masa oyunu ustasısın. Yalnız istenen JSON nesnesini yaz.'], { girdi: ist, sure, cwd: k })),
  },
  opencode: {
    ad: 'OpenCode (ücretsiz modeller)', prog: 'opencode', modeller: ['opencode/big-pickle'],
    listele: async (p) => (await kos(p, ['models'], { sure: 15000, cwd: tmpdir() })).split(/\r?\n/).filter((s) => /^[\w.-]+\/[\w./:-]+$/.test(s)).slice(0, 40),
    sor: (p, ist, m, sure) => klasorde((k) => kos(p, ['run', '--pure', '-m', m], { girdi: ist, sure, cwd: k, env: { OPENCODE_CONFIG_CONTENT: '{"permission":{"*":"deny"},"share":"disabled"}' } })),
  },
};
const YEREL = {
  ollama: { ad: 'Ollama (bu bilgisayarda, internetsiz)', kok: 'http://127.0.0.1:11434' },
  lmstudio: { ad: 'LM Studio (bu bilgisayarda, internetsiz)', kok: 'http://127.0.0.1:1234' },
};
export const KURALLI = { id: 'kural', ad: 'Yapay zekâsız usta', modeller: ['kurallı'] };
let onbellek = null;

export async function ustalariBul(tazele = false) {
  if (onbellek && !tazele) return onbellek;
  const isler = Object.entries(SAGLAYICILAR).map(async ([id, s]) => {
    const p = bul(s.prog); if (!p) return null;
    let modeller = s.modeller; if (s.listele) modeller = await s.listele(p).catch(() => s.modeller);
    return { id, ad: s.ad, modeller: modeller.length ? modeller : s.modeller, yalnizYerel: !!s.yalnizYerel };
  });
  for (const [id, s] of Object.entries(YEREL)) isler.push(j(s.kok + '/v1/models').then((v) => { const m = (v.data ?? []).map((x) => x.id); return m.length ? { id, ad: s.ad, modeller: m } : null; }).catch(() => null));
  onbellek = [...(await Promise.all(isler)).filter(Boolean), KURALLI];
  return onbellek;
}
export async function sor(id, model, istek, sure = 60000) {
  if (YEREL[id]) {
    const v = await j(YEREL[id].kok + '/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model, messages: [{ role: 'user', content: istek }], temperature: .8, max_tokens: 1200, stream: false }) }, sure * 2);
    return v.choices?.[0]?.message?.content ?? '';
  }
  const s = SAGLAYICILAR[id], p = s && bul(s.prog);
  if (!p) throw new Error('program bulunamadı');
  return s.sor(p, istek, model, sure);
}
// Metnin içindeki ilk tam JSON nesnesi
export function jsonAyikla(s) {
  s = String(s).replace(/<think>[\s\S]*?<\/think>/g, '');
  for (let b = s.indexOf('{'); b >= 0; b = s.indexOf('{', b + 1)) {
    let der = 0, tir = false;
    for (let i = b; i < s.length; i++) {
      const c = s[i];
      if (tir) { if (c === '\\') i++; else if (c === '"') tir = false; continue; }
      if (c === '"') tir = true; else if (c === '{') der++; else if (c === '}' && --der === 0) { try { const v = JSON.parse(s.slice(b, i + 1)); if (v && typeof v === 'object') return v; } catch {} break; }
    }
  }
  return null;
}
