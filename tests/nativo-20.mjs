// 2.0 · Ronda 8: widgets y avisos programados en iPhone (con Liquid Glass y reloj) y Android. Uso: node tests/nativo-20.mjs
import { spawnSync } from 'node:child_process';
let mal = 0, total = 0;
for (const f of ['widgets-20.mjs', 'avisos-20.mjs', 'reloj-vivo-20.mjs']) for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
  const r = spawnSync(process.execPath, [new URL('./' + f, import.meta.url).pathname], { env: { ...process.env, ...env }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
  const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
  if (r.status !== 0 || !m) { mal++; console.log(`[${f} · ${nombre}]`, (r.stdout || '').slice(-1500), (r.stderr || '').slice(-500)); }
}
console.log(`\nTotal: ${total} pruebas`);
console.log(mal ? `\n✗ ${mal} con fallos` : '\n✓ Todo correcto · widgets y avisos 2.0');
process.exit(mal ? 1 : 0);
