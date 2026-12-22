// 2.0 · Ronda 33 (22 dic 2026): cada botón de Ajustes (8 grupos) en inglés y portugués: lo que se abre (ventanitas, hojas, capas)
// no puede traer español, «…», NaN ni errores de consola. Complementa ajustes-20 (que solo mira NaN y errores).
// Uso: node tests/ajustes-idiomas-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AI24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AI24_HIJO: '1', AI24_NOMBRE: nombre }, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ajustes por idiomas (ronda 33)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AI24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 53 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = lang => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}'; S.settings.betaVisto={en:1,pt:1};
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); applyLang(); render();`);
const GRUPOS = ['entreno', 'nutri', 'avisos', 'musica', 'pantalla', 'salud', 'idioma', 'acerca'];
const SALTAR = /wipe|signOut|cloudSign|logout|cerrarSes|rate|share|openUrl|link|premium|buy|restore|^tab$|^goBack$|cloudBackup|cloudRestore|^back$|setLang|borrar|reset|delete|eliminar|exportar|import/i;
// español que no existe en inglés ni portugués: ñ, ¿, ¡ y palabras solo españolas
const ES = /[ñ¿¡]|(?<![\p{L}-])(Entrenos?|entrenos?|Guardar|Cerrar|Activar|Desactivar|Volver|días|Todavía|Aún|sin|tus|tu|los|las|del|una|también|según|más)(?![\p{L}])/u;
await (async () => {
  for (const L of ['en', 'pt']) {
    base(L); a.avanzar(800); a.errores.splice(0); limpiar();
    let probados = 0;
    for (const g of GRUPOS) {
      limpiar(); ev(`A.tab('ajustes'); A.ajGrupo('${g}')`); a.avanzar(300);
      const t0 = a.texto();
      const chk = (cual, t0) => {
        // El selector de idioma lleva «Español» (nombre del idioma) y las pistas de música son nombres propios; las listas de
        // los textos largos (ciencia, novedades) llevan «…» como puntuación, no como corte.
        const largo = /openCiencia|openChangelog/.test(cual);
        let t = t0.replace(/Español|Calor del Atardecer/g, '');
        if (/musica/.test(cual)) t = t.replace(/[A-Za-z0-9 ]{3,}\d:\d\d/g, '');
        ok(`[${L}] ${cual}: sin «…»`, largo || (!/…/.test(t) && !/\.\.\./.test(t)), (/.{20}(…|\.\.\.).{10}/.exec(t) || [])[0]);
        ok(`[${L}] ${cual}: sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
        const m = ES.exec(t);
        ok(`[${L}] ${cual}: sin español`, !m || (L === 'pt' && /^(sem|tu)$/.test(m[0])), m && ('«' + m[0] + '» ' + t.slice(Math.max(0, m.index - 30), m.index + 30)));
      };
      chk('grupo ' + g, t0);
      const acciones = J(`[...document.querySelectorAll('#layers [data-a]')].map(e=>e.dataset.a+'\u0001'+(e.dataset.v==null?'':e.dataset.v))`);
      for (const ac of [...new Set(acciones)]) {
        const [nom, val] = ac.split('\u0001'); if (SALTAR.test(nom)) continue;
        limpiar(); ev(`A.tab('ajustes'); A.ajGrupo('${g}')`); a.avanzar(150); const e0 = a.errores.length;
        try { a.tocar(nom, val === '' ? null : val); } catch (e) { ok(`[${L}] ${g}/${nom} no lanza`, false, e.message); }
        probados++; a.avanzar(300);
        const t1 = a.texto();
        const nuevos = a.errores.slice(e0).filter(x => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy|navigation/.test(x));
        ok(`[${L}] ${g}/${nom}: sin errores de consola`, !nuevos.length, nuevos[0]);
        chk(`${g}/${nom}${val ? '=' + val : ''}`, t1);
      }
    }
    ok(`[${L}] probados >20 botones`, probados > 20, probados);
    limpiar();
  }
})();
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
