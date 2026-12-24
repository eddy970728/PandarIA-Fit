// 2.0 (Eddy, 24 dic) · «Tu punto de partida» sin Premium: calorías y proteína con candado; quien ya tenía la app ve su meta congelada
// sin recalcular; los avisos de seguridad siguen para todos; en modo hábitos no hay cifras ni con Premium. es/en/pt, Android e iPhone.
const { abrirApp } = await import('./sim/app.mjs');
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 300)}`); if (!c) mal++; };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 18), storage: {} });
const ver = (l, prem, cod = '', nueva = false) => a.ev(`(()=>{ window.isPremium=()=>${prem}; S.settings.onboarded=true; S.profile={name:'P',age:30,height:178,weight:80,sex:'h'}; S.measures=[]; const n=nut(); n.habitos=false; n.goal='bajar'; S.settings.ia20={t:Date.now(),previo:0}; ${cod}; A.setLang('${l}');
  MODALS.length=0; LAYERS.length=0; ${nueva ? `const d=document.createElement('div'); d.innerHTML=partidaHtml(true); return d.textContent;` : `A.verPartida(); return document.getElementById('layers').textContent;`} })()`).replace(/\s+/g, ' ');
const CIF = /\d[\d.,]*\s*kcal|\d+\s*g (de|of) prot/i, CAND = { es: /Con Premium: tus calorías y tu proteína/, en: /With Premium: your daily calories and protein/, pt: /Com (o )?Premium: suas calorias e sua proteína/ };
const EMB = `S.profile.sex='m'; S.profile.embarazo=true`, NOEMB = '';
for (const l of ['es', 'en', 'pt']) {
  for (const nv of [false, true]) { const t = ver(l, false, NOEMB, nv); ok(`${l} · gratis${nv ? ' · bienvenida' : ''}: sin cifras y con candado`, !CIF.test(t) && CAND[l].test(t), t); }
  let t = ver(l, true, NOEMB); ok(`${l} · Premium: con cifras`, (t.match(/kcal/g) || []).length === 2 && CIF.test(t) && !CAND[l].test(t), t);
  const cong = `S.settings.ia20={t:Date.now(),previo:1,dia:'2026-12-20',nut:{kcal:2345,prot:151,carbs:250,fat:70,goal:'bajar'}}; S.profile.weight=95`;
  t = ver(l, false, cong); ok(`${l} · gratis que ya tenía la app: su meta congelada, sin recalcular`, /2[.,]?345/.test(t) && /151 g/.test(t) && (t.match(/kcal/g) || []).length === 1, t);
  t = ver(l, false, 'S.profile.weight=48'); ok(`${l} · gratis con peso bajo: aviso, sin cifras`, !CIF.test(t) && /por debajo de lo saludable|below a healthy range|abaixo do saudável/.test(t), t);
  for (const p of [false, true]) { t = ver(l, p, 'nut().habitos=true'); ok(`${l} · modo hábitos (Premium ${p}): ninguna cifra de comida`, !CIF.test(t) && /modo hábitos|habits mode/.test(t), t); }
  t = ver(l, false, EMB); ok(`${l} · gratis y embarazo: aviso, sin cifras`, !CIF.test(t) && /embarazo y la lactancia|pregnancy and breastfeeding|gravidez e na amamentação/.test(t), t);
}
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto · tu punto de partida'); process.exit(mal ? 1 : 0);
