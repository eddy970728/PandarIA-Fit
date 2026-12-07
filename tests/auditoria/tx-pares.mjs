// Auditoría nocturna 1.13 · pares tx('español','inglés',{pt:'portugués'}) del código: inglés igual al español, inglés con palabras
// en español, portugués con palabras solo españolas. Revisión estática de www/*.js e index.html.
import fs from 'node:fs';
const files = ['index.html', 'native.js', 'watch.js', 'premium.js', 'glass.js'];
const S = `(['\`])((?:\\\\.|(?!\\1).)*)\\1`;
const rx = new RegExp(`\\b(?:tx|T)\\(\\s*${S}\\s*,\\s*${S}(?:\\s*,\\s*(?:\\{\\s*pt\\s*:\\s*${S}|${S}))?`, 'g');
const ES_EN = /[ñ¿¡]|[áéíóú]|(?<![A-Za-z])(el|los|las|del|para|con|una|que|por|más|sin|tu|tus|hoy|semana|días|entreno|y)(?![A-Za-z])/i;
const ES_PT = /[ñ¿¡]|(?<![A-Za-zÀ-ÿ])(el|los|las|del|y|usted|hoy|ahora|también|aquí|pero|muy|mucho|entreno|entrenos|ejercicio|ejercicios|semana pasada|cuando|donde|tienes|puedes|quieres)(?![A-Za-zÀ-ÿ])/i;
const OK_EN = /PandarIA|Mi PandarIA|Premium|kcal|EMOM|AMRAP|RIR|RPE|HIIT|Tabata|Apple|Google|Health|Salud|TestFlight|DOMS|°|×|·|%|…|\$\{/;
const out = {igual: [], enEs: [], ptEs: []};
for (const f of files){
  const src = fs.readFileSync(new URL('../../www/' + f, import.meta.url), 'utf8'); let m;
  while ((m = rx.exec(src))){
    const es = m[2], en = m[4], pt = m[6] ?? m[8]; const lin = src.slice(0, m.index).split('\n').length;
    if (!es || !en || es.length < 4) continue;
    const enLimpio = en.replace(/\$\{[^}]*\}/g, '').replace(/PandarIA|Mi PandarIA/g, '');
    if (es === en && /[a-z]{3}/.test(es) && es.split(' ').length > 1 && !/^[A-Z0-9 .,:·×%-]+$/.test(es)) out.igual.push(`${f}:${lin} ${es.slice(0, 90)}`);
    else if (ES_EN.test(enLimpio) && !/^\s*$/.test(enLimpio)) out.enEs.push(`${f}:${lin} EN «${en.slice(0, 100)}»`);
    if (pt){ const ptL = pt.replace(/\$\{[^}]*\}/g, ''); if (ES_PT.test(ptL)) out.ptEs.push(`${f}:${lin} PT «${pt.slice(0, 100)}»`); }
  }
}
for (const [k, v] of Object.entries(out)){ console.log(`${k}: ${v.length}`); v.slice(0, 40).forEach(x => console.log('   ' + x)); }
