// 2.0 (Eddy, 24 dic) · Frases de Siri en es, en y pt-BR para el iPhone y el Apple Watch, desde una sola tabla.
// Escribe las frases de PFAtajos.swift e IntentsReloj.swift (entre «// @frases» y «// @fin») y los AppShortcuts.strings. Uso: node scripts/frases-siri.mjs
// Cada frase lleva el nombre de la app; {x} es el dato que se elige (la comida o qué consultar). La clave es la frase en español.
import { readFileSync, writeFileSync } from 'node:fs';
const F = [
  ['comida', 'fork.knife', ['Añadir comida', 'Add meal', 'Adicionar refeição'], [
    ['Añade {x} en @', 'Add {x} in @', 'Adicionar {x} no @'], ['Añadir {x} en @', 'Add {x} to @', 'Adiciona {x} no @'], ['Apunta {x} en @', 'Log {x} in @', 'Anotar {x} no @'],
    ['Registra {x} en @', 'Log {x} with @', 'Registrar {x} no @'], ['Suma {x} en @', 'Track {x} in @', 'Anota {x} no @'], ['Añade mi comida en @', 'Add my meal in @', 'Adicionar minha refeição no @']]],
  ['agua', 'drop.fill', ['Añadir agua', 'Add water', 'Adicionar água'], [
    ['Añadir agua en @', 'Add water in @', 'Adicionar água no @'], ['Añade agua en @', 'Add water to @', 'Adiciona água no @'], ['Sumar un vaso de agua en @', 'Add a glass of water in @', 'Somar um copo de água no @'],
    ['Apunta un vaso de agua en @', 'Log a glass of water in @', 'Anotar um copo de água no @'], ['Bebí agua en @', 'I drank water in @', 'Bebi água no @'], ['Registra agua en @', 'Log water in @', 'Registrar água no @'],
    ['Añade {x} en @', 'Add {x} in @', 'Adicionar {x} no @'], ['Apunta {x} en @', 'Log {x} in @', 'Anotar {x} no @'], ['Tomé {x} en @', 'I had {x} in @', 'Tomei {x} no @'], ['Bebí {x} en @', 'I drank {x} in @', 'Bebi {x} no @']]],
  ['cuantaAgua', 'drop', ['Cuánta agua llevo', 'Water so far', 'Quanta água bebi'], [
    ['Cuánta agua llevo en @', 'How much water have I had in @', 'Quanta água bebi no @'], ['Cuánta agua llevo hoy en @', 'How much water today in @', 'Quanta água bebi hoje no @'], ['Cuánta agua he bebido en @', 'How much water did I drink in @', 'Quanto de água eu bebi no @'],
    ['Cuánta agua me falta en @', 'How much water do I have left in @', 'Quanta água falta no @'], ['Dime mi agua de hoy en @', 'Tell me my water in @', 'Me diz minha água de hoje no @']]],
  ['ayunoEmpezar', 'moon.fill', ['Empezar ayuno', 'Start fast', 'Começar jejum'], [
    ['Empezar ayuno en @', 'Start fast in @', 'Começar jejum no @'], ['Empieza mi ayuno en @', 'Start my fast in @', 'Começar meu jejum no @'], ['Iniciar ayuno en @', 'Begin fast in @', 'Iniciar jejum no @'],
    ['Empezar a ayunar con @', 'Start fasting with @', 'Começar a jejuar com @'], ['Inicia mi ayuno en @', 'Begin my fast in @', 'Inicia meu jejum no @']]],
  ['ayunoTerminar', 'stop.fill', ['Terminar ayuno', 'End fast', 'Terminar jejum'], [
    ['Terminar ayuno en @', 'End fast in @', 'Terminar jejum no @'], ['Termina mi ayuno en @', 'End my fast in @', 'Terminar meu jejum no @'], ['Acabar ayuno en @', 'Stop fast in @', 'Encerrar jejum no @'],
    ['Dejar de ayunar con @', 'Stop fasting with @', 'Parar de jejuar com @'], ['Finalizar ayuno en @', 'Finish my fast in @', 'Finalizar jejum no @']]],
  ['ayunoCuanto', 'timer', ['Cuánto llevo de ayuno', 'Fast so far', 'Quanto tempo de jejum'], [
    ['Cuánto llevo de ayuno en @', 'How long have I fasted in @', 'Quanto tempo de jejum no @'], ['Cuánto llevo ayunando en @', 'How long have I been fasting in @', 'Há quanto tempo estou em jejum no @'], ['Cuánto me falta de ayuno en @', 'How much fasting is left in @', 'Quanto falta do meu jejum no @'],
    ['Cuándo termina mi ayuno en @', 'When does my fast end in @', 'Quando termina meu jejum no @'], ['Cuántas horas llevo de ayuno en @', 'How many hours have I fasted in @', 'Quantas horas de jejum no @']]],
  ['entreno', 'dumbbell.fill', ['Empezar entreno', 'Start workout', 'Começar treino'], [
    ['Empezar entreno en @', 'Start workout in @', 'Começar treino no @'], ['Empieza mi entreno en @', 'Start my workout in @', 'Começar meu treino no @'], ['Empezar a entrenar con @', 'Start training with @', 'Começar a treinar com @'],
    ['Vamos a entrenar con @', 'Work out with @', 'Vamos treinar com @'], ['Iniciar entreno en @', 'Begin workout in @', 'Iniciar treino no @']]],
  ['toca', 'calendar', ['Qué me toca hoy', 'Today’s workout', 'Treino de hoje'], [
    ['Qué me toca hoy en @', 'What is my workout today in @', 'Qual é meu treino de hoje no @'], ['Qué entreno me toca en @', 'What workout is next in @', 'Que treino é hoje no @'], ['Qué toca entrenar hoy en @', 'What do I train today in @', 'O que treino hoje no @'],
    ['Cuál es mi rutina de hoy en @', 'What is my routine today in @', 'Qual é minha rotina de hoje no @'], ['Dime mi entreno de hoy en @', 'Tell me my workout in @', 'Me diz meu treino de hoje no @']]],
  ['comer', 'leaf.fill', ['Qué comer', 'What to eat', 'O que comer'], [
    ['Qué me recomiendas comer en @', 'What should I eat in @', 'O que devo comer no @'], ['Qué tengo recomendado de comer en @', 'What do you recommend I eat in @', 'O que você recomenda comer no @'], ['Qué como hoy con @', 'What can I eat today with @', 'O que como hoje com @'],
    ['Qué puedo comer en @', 'What can I eat in @', 'O que posso comer no @'], ['Recomiéndame una comida en @', 'Recommend a meal in @', 'Recomenda uma refeição no @'], ['Qué ceno hoy con @', 'What should I have for dinner with @', 'O que janto hoje com @']]],
  ['consulta', 'chart.bar.fill', ['Cómo voy', 'How am I doing', 'Como estou indo'], [
    ['Cómo va {x} en @', 'How is {x} in @', 'Como vai {x} no @'], ['Muéstrame cómo va {x} en @', 'Show me how {x} is going in @', 'Me mostra como vai {x} no @'], ['Dime cómo va {x} en @', 'Tell me about {x} in @', 'Me diz como vai {x} no @'],
    ['Cómo llevo {x} en @', 'Check {x} in @', 'Como está {x} no @'], ['Cómo voy en @', 'How am I doing in @', 'Como estou indo no @'],
    ['Dime {x} en @', 'Tell me {x} in @', 'Me diz {x} no @'], ['Cuál fue {x} en @', 'What was {x} in @', 'Qual foi {x} no @'], ['Cuánto me falta de {x} en @', 'How much is left of {x} in @', 'Quanto falta de {x} no @']]]];
const DATO = { comida: 'comida', consulta: 'dato', agua: 'bebida' };
const INT = { ios: { comida: 'PFVozComida', agua: 'PFAtajoAgua', cuantaAgua: 'PFVozAgua', ayunoEmpezar: 'PFAtajoAyuno', ayunoTerminar: 'PFVozAyunoFin', ayunoCuanto: 'PFVozAyuno', entreno: 'PFAtajoEntreno', toca: 'PFVozToca', comer: 'PFVozComer', consulta: 'PFVozConsulta' },
  reloj: { comida: 'RelojVozComida', agua: 'RelojAguaIntent', cuantaAgua: 'RelojVozAgua', ayunoEmpezar: 'RelojAyunoIntent', ayunoTerminar: 'RelojVozAyunoFin', ayunoCuanto: 'RelojVozAyuno', entreno: 'RelojEntrenoIntent', toca: 'RelojVozToca', comer: 'RelojVozComer', consulta: 'RelojVozConsulta' } };
export const FRASES = F;
if (process.argv[1] && process.argv[1].endsWith('frases-siri.mjs')) {
  const sw = p => '        ' + F.map(([k, ic, t, L]) => `AppShortcut(intent: ${INT[p][k]}(), phrases: [\n            ` + L.map(f => '"' + f[0].replace('{x}', `\\(\\.$${DATO[k]})`).replace('@', '\\(.applicationName)') + '"').join(',\n            ') + `\n        ], shortTitle: "${t[0]}", systemImageName: "${ic}")`).join('\n        ') + '\n';
  for (const [f, p] of [['ios-widgets/App/PFAtajos.swift', 'ios'], ['watch/PandarIAWatch/IntentsReloj.swift', 'reloj']]) {
    const s = readFileSync(f, 'utf8'), i = s.indexOf('// @frases'), j = s.indexOf('// @fin'); if (i < 0 || j < i) throw new Error('falta // @frases en ' + f);
    writeFileSync(f, s.slice(0, s.indexOf('\n', i) + 1) + sw(p) + '        ' + s.slice(j));
  }
  ['es', 'en', 'pt-BR'].forEach((l, n) => { let o = '/* Frases de Siri (Oye Siri, …) · 2.0 · las escribe scripts/frases-siri.mjs */\n';
    F.forEach(([k, , , L]) => L.forEach(f => { const v = x => x.replace('{x}', '${' + DATO[k] + '}').replace('@', '${applicationName}'); o += `"${v(f[0])}" = "${v(f[n])}";\n`; }));
    for (const d of ['ios-widgets/App', 'watch/PandarIAWatch']) writeFileSync(`${d}/${l}.lproj/AppShortcuts.strings`, o); });
  console.log(F.length + ' acciones, ' + F.reduce((a, x) => a + x[3].length, 0) + ' frases por idioma');
}
