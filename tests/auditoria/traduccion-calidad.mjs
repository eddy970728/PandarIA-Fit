// Auditoría 2 (dic 2026) · Calidad de la traducción (no solo «quedó en español»), sobre todos los textos que se vieron en pantalla
// en los recorridos de idiomas: plurales que no concuerdan con el número, palabras de otro idioma metidas en la frase
// y términos del glosario de PandarIA traducidos de otra forma.
// Exporta revisar(lang, [{t, d}]) → [{t, d, por}] y se usa desde informe-ci.mjs; también: node … <idi-*.json>
import fs from 'node:fs';

// Glosario: en cada idioma, palabras que NO deben aparecer (otra traducción del mismo término, o el término en otro idioma)
const GLOSARIO = {
  en: [
    [/\b(rutina|entreno|entrenos|ayuno|ejercicio|serie|series|semana|agua|comida|treino|treinos|jejum|exercício|série|séries|refeição)\b/i, 'palabra en español o portugués'],
    [/\b(você|não|seu|sua|está|também|então)\b/i, 'palabra en portugués'],
    [/\b(fasting window|eating period)\b/i, 'glosario: «eating window»'],
    [/\b(training session|work-out)\b/i, 'glosario: «workout»'],
  ],
  pt: [
    [/\b(rutina|rutinas|entreno|entrenos|ayuno|ejercicio|ejercicios|hoy|también|puedes|tienes)\b/i, 'palabra en español'],
    [/\b(workout|workouts|fasting|routine|routines|the|and|with|your|today)\b/i, 'palabra en inglés'],
    [/(?<![-\w])sets?(?![-\w])/i, 'glosario: «série/séries»'],
    [/\b(malhação|malhar|academia de ginástica)\b/i, 'glosario: «treino/academia»'],
    [/\b(rotina de treino|rotinas de treino)\b/i, 'glosario: «rotina»'],
  ],
};
// Plurales: número + sustantivo que no concuerda (1 días, 3 día). Se ignoran horas tipo 1:30 y decimales.
const SUST = {
  en: { s: 'set|workout|day|week|exercise|minute|hour|meal|glass|rep|kilo|month|year|time|serving|portion|point|step', p: 'sets|workouts|days|weeks|exercises|minutes|hours|meals|glasses|reps|kilos|months|years|times|servings|portions|points|steps' },
  pt: { s: 'série|treino|dia|semana|exercício|minuto|hora|refeição|copo|repetição|mês|ano|vez|porção|ponto|passo|rotina', p: 'séries|treinos|dias|semanas|exercícios|minutos|horas|refeições|copos|repetições|meses|anos|vezes|porções|pontos|passos|rotinas' },
};
const IGNORAR = /https?:|doi\.org|\(\d{4}\)|et al\.|PandarIA|Health Connect|Apple|Google|WhatsApp|The Hundred/g;

export function revisar(lang, textos) {
  const out = [], G = GLOSARIO[lang] || [], P = SUST[lang];
  for (const { t, d } of textos) {
    if (!t || t.length < 3 || /scr:ciencia|scr:animRev/.test(d || '') || /^\(\d{4}\)\./.test(t)) continue; // citas de estudios: en su idioma
    const x = t.replace(IGNORAR, ' ');
    for (const [re, por] of G) { const m = x.match(re); if (m) { out.push({ t, d, por: `${por} («${m[0]}»)` }); break; } }
    if (P) {
      const uno = new RegExp(`(?<![\\d.,:])\\b1\\s+(${P.p})\\b`, 'i'), varios = new RegExp(`(?<![\\d.,:/–-])\\b([02-9]|[1-9]\\d+)\\s+(${P.s})\\b(?=\\s*($|[.,;:!?)·]|\\s(of|in|a|per|left|ago|and|or|de|por|e|ou|atrás)\\b))`, 'i'); // «8 minute activities» (adjetivo) no cuenta
      const a = x.match(uno), b = x.match(varios);
      if (a) out.push({ t, d, por: `plural con 1 («${a[0]}»)` }); else if (b && !/\b\d+\s+(day|dia|week|semana)\s+(streak|sequência)/i.test(x)) out.push({ t, d, por: `singular con ${b[1]} («${b[0]}»)` });
    }
  }
  const vistos = new Set(); return out.filter(o => !vistos.has(o.t) && vistos.add(o.t));
}

if (process.argv[1] && process.argv[1].endsWith('traduccion-calidad.mjs')) {
  for (const f of process.argv.slice(2)) { const d = JSON.parse(fs.readFileSync(f, 'utf8')), lang = /-pt/.test(f) ? 'pt' : 'en';
    const r = revisar(lang, d.todos || []); console.log(`${f}: ${(d.todos || []).length} textos · ${r.length} para revisar`); r.slice(0, 40).forEach(o => console.log(` - ${o.por}: ${o.t.slice(0, 140)}`)); }
}
