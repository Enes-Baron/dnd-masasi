// Masayı açar: eksik dosyayı kurar, nasıl oynanacağını sorar, sunucuyu ve tarayıcıyı başlatır.
import { existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
if (!existsSync('node_modules/three') || !existsSync('node_modules/ws')) {
  console.log('İlk açılış, gerekli dosyalar iniyor…');
  if (spawnSync('npm install --omit=dev --no-audit --no-fund', { shell: true, stdio: 'inherit' }).status) { console.log('İndirilemedi, internetini yokla.'); process.exit(1); }
}
console.log('\n  1  Aynı odada, yalnız bu bilgisayar\n  2  Davetli: aynı Wi-Fi\'deki ya da Tailscale\'deki arkadaşlar bağlantıyla girer\n');
const s = createInterface({ input: process.stdin, output: process.stdout }), c = (await s.question('Seçimin (1 ya da 2): ')).trim(); s.close();
console.log('\nBu pencere açık kaldıkça masa açık. Kapatınca oyun kaydın silinmez.\n');
const adres = 'http://localhost:' + (process.env.PORT || 4870);
if (process.env.TARAYICI !== '0') setTimeout(() => spawn(process.platform === 'win32' ? `start "" ${adres}` : process.platform === 'darwin' ? `open ${adres}` : `xdg-open ${adres}`, { shell: true, stdio: 'ignore' }), 1200);
if (c === '2') process.argv.push('--ag');
await import('./sunucu.mjs');
