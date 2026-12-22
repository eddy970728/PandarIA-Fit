// 2.0 · Ronda 34 (22 dic 2026): icono de la app con datos desordenados (copia dañada o editada a mano) en es/en/pt.
// iconoSel / iconoRes / iconoApp raros no pueden romper Ajustes › Pantalla, el selector, el cambio de idioma ni iconoRevisar.
// Uso: node tests/iconos-datos-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.ID24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, ID24_HIJO: '1', ID24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · icono de la app con datos raros (ronda 34)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.ID24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 54 });
const ev = c => a.ev(c);
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const tick = async () => { for (let k = 0; k < 6; k++) await new Promise(r => setImmediate(r)); };
const RAROS_DATOS = [
  ['iconoSel texto', `'pro'`], ['iconoSel número', `7`], ['iconoSel lista', `['pro']`], ['iconoSel categoría inventada', `{c:'zzz',l:'es'}`],
  ['iconoSel idioma inventado', `{c:'pro',l:'xx'}`], ['iconoSel sin idioma', `{c:'pro'}`], ['iconoSel c nulo', `{c:null,l:'en'}`], ['iconoSel vacío', `{}`],
];
const RES = [['iconoRes texto', `'mal'`], ['iconoRes lista', `[1,2]`], ['iconoRes con m número', `{n:'basico',ok:false,m:12}`], ['iconoRes con m largo', `{n:'basico',ok:false,m:'x'.repeat(500)}`]];
for (const L of ['es', 'en', 'pt']) {
  for (const prem of [false, true]) {
    for (const [nom, v] of [...RAROS_DATOS.map(x => [...x, 'iconoSel']), ...RES.map(x => [...x, 'iconoRes']), ['iconoApp número', `5`, 'iconoApp'], ['iconoApp objeto', `{}`, 'iconoApp']]) {
      const [t, val, campo] = [nom, v, [...RAROS_DATOS, ...RES].find(x => x[0] === nom)?.[0] ? (nom.startsWith('iconoRes') ? 'iconoRes' : 'iconoSel') : 'iconoApp'];
      const e0 = (a.errores || []).length;
      ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.settings.betaVisto={en:1,pt:1};
        S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${prem};
        Object.defineProperty(document,'hidden',{value:false,configurable:true}); window.__ic=[]; window.PF_icono=n=>{ __ic.push(n); return Promise.resolve({ok:true}); };
        S.settings.iconoV3=1; S.settings.${campo}=${val}; save(true); applyLang(); render();`);
      let err = null;
      try {
        ev(`A.tab('ajustes'); A.ajGrupo('pantalla')`); a.avanzar(300);
        const t1 = a.texto(); ok(`[${L} p${+prem}] ${t}: Ajustes › Pantalla sin NaN`, !RAROS.test(t1) && /Icono|icon|Ícone/i.test(t1), (RAROS.exec(t1) || [])[0]);
        ev(`A.iconoAhora()`); a.avanzar(250); const m = ev(`document.getElementById('modals').textContent`);
        ok(`[${L} p${+prem}] ${t}: selector sin NaN y con opciones`, !RAROS.test(m) && (ev(`document.querySelectorAll('[data-a="iconoElegir"]').length`) >= 2), (RAROS.exec(m) || [])[0]);
        ev(`closeModal()`); ev(`try{A.iconoIdioma()}catch(e){throw e}`); await tick();
        ev(`iconoRevisar()`); a.avanzar(70000); ev('iconoRevisar()'); await tick(); a.avanzar(300);
        ev(`A.tab('ajustes'); A.ajGrupo('pantalla')`); a.avanzar(200);
        ok(`[${L} p${+prem}] ${t}: tras revisar sigue sin NaN`, !RAROS.test(a.texto()));
      } catch (e) { err = e; }
      ok(`[${L} p${+prem}] ${t}: no lanza`, !err, err && err.message);
      const nuevos = (a.errores || []).slice(e0).filter(x => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy|navigation/.test(x));
      ok(`[${L} p${+prem}] ${t}: sin errores de consola`, !nuevos.length, nuevos[0]);
      limpiar();
    }
  }
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
