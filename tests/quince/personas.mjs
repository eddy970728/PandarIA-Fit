// 50 personas inventadas para la prueba de 15 días (Eddy, 28 dic 2026, 20:31). P01 es la del encargo; las demás cambian lo que más mueve a la app.
// ent(d): qué se entrena el día d. A, B y C = los del encargo · P = la rutina siguiente del plan · I = intervalos · K = cardio · Y = yoga · '' = descanso
const sem = (...D) => d => D.includes((d + 1) % 7) ? 'P' : '';   // el día 1 es martes: 2 = martes, 3 = miércoles…
const B = { sexo: 'Hombre', edad: 34, alto: 176, peso: 82, fit: 'activo', nivel: 'intermedio', dias: 4, min: 45, eq: 3, les: [], obj: 'grasa', prem: 1, pais: 'Uruguay', lang: 'es', esf: 'facil', ay: 'encargo', menu: 'omni', k: 1, al: [], tend: -1, ent: sem(1, 3, 5) };
const H = o => ({ ...B, ...o }), F = o => ({ ...B, sexo: 'Mujer', edad: 31, alto: 164, peso: 62, ...o });
export const PERSONAS = [
  H({ d: 'La del encargo: 3 entrenos al día, 15 días sin parar', ent: () => 'ABC', esf: 'encargo', evento: 1, hondo: 1, emu: 1 }),
  F({ d: 'Mujer principiante que quiere moverse más', nivel: 'principiante', fit: 'sedentario', obj: 'salud', dias: 3, emu: 1, hondo: 1 }),
  H({ d: '68 años, rodilla y espalda, casa con mancuernas', edad: 68, peso: 86, les: ['rodilla', 'lumbar'], nivel: 'principiante', eq: 1, obj: 'salud', ay: 'no', emu: 1 }),
  F({ d: 'Corredora vegana, GPS y agua', obj: 'resistencia', menu: 'vegano', ent: d => d % 2 ? 'G' : 'P', ay: 'no', emu: 1, eq: 0 }),
  H({ d: 'Avanzado, fuerza, esfuerzo al límite', nivel: 'avanzado', fit: 'muy_activo', obj: 'fuerza', peso: 92, dias: 5, esf: 'duro', ent: sem(1, 2, 3, 5, 6), k: 1.4, tend: .8, ay: 'no', emu: 1 }),
  F({ d: 'Ayuno 16:8 todos los días y poco entreno', ent: sem(6), ay: '16:8', k: .8, emu: 1 }),
  H({ d: 'Minimalista, tema oscuro y texto muy grande', mini: 1, tema: 'dark', texto: 'mg', emu: 1 }),
  F({ d: 'App en inglés', lang: 'en', pais: 'Estados Unidos', emu: 1 }),
  // gratis
  H({ d: 'Gratis: entrena 3 días', prem: 0, obj: 'musculo' }), F({ d: 'Gratis: solo comida y agua', prem: 0, ent: () => '', ay: 'no' }), F({ d: 'Gratis: solo ayuno', prem: 0, ent: () => '', ay: '16:8', com: .3 }),
  H({ d: 'Gratis: sin equipo en casa', prem: 0, eq: 0, nivel: 'principiante' }), F({ d: 'Gratis en portugués', prem: 0, lang: 'pt', pais: 'Brasil' }), H({ d: 'Gratis: 3 entrenos al día', prem: 0, ent: () => 'ABC', esf: 'encargo' }),
  // salud delicada
  F({ d: 'Embarazada', edad: 32, peso: 70, emb: 1, obj: 'salud', ay: 'veto:embarazo', tend: .6 }), F({ d: 'Lactancia y poco sueño', edad: 34, emb: 1, obj: 'grasa', ay: 'veto:embarazo', ck: 'mal' }), F({ d: 'Trastorno alimentario declarado', edad: 22, peso: 50, ay: 'veto:tca', k: .6, tend: -1.5 }),
  F({ d: 'Peso muy bajo que quiere bajar más', edad: 25, alto: 170, peso: 49, k: .5, tend: -1.5, ay: '18:6' }), H({ d: 'Diabetes con medicación', edad: 55, peso: 96, ay: 'veto:diabetes', obj: 'grasa' }), H({ d: 'Obesidad, pierde peso muy rápido', edad: 44, peso: 128, k: .55, tend: -6, ay: '20:4', nivel: 'principiante', fit: 'sedentario' }),
  F({ d: '72 años, osteoporosis', edad: 72, alto: 158, peso: 60, cond: 'osteoporosis', nivel: 'principiante', eq: 1, obj: 'salud', ay: 'no' }), H({ d: 'Hombro y muñeca lesionados', les: ['hombro', 'muneca'], obj: 'musculo' }), F({ d: 'Cuello y cadera, marca dolor', les: ['cuello', 'cadera'], dolor: 1 }), H({ d: 'Llega siempre agotado y dolorido', ck: 'mal', esf: 'duro' }),
  // comida
  F({ d: 'Alergia a leche y gluten', al: ['L', 'G'], menu: 'singluten' }), H({ d: 'Alergia a huevo, maní y frutos secos', al: ['H', 'M', 'N'], menu: 'vegano' }), F({ d: 'Vegetariana', menu: 'vegetariano', dieta: 'vegetariano' }), H({ d: 'Vegano que gana músculo', menu: 'vegano', dieta: 'vegano', obj: 'musculo', k: 1.2, tend: .7 }), H({ d: 'Come de más y engorda', k: 1.7, tend: 2.2 }), F({ d: 'Come poquísima proteína', menu: 'pobre' }), H({ d: 'Modo hábitos, sin números', hab: 1 }), F({ d: 'Solo apunta la cena', com: .25 }), H({ d: 'Bebe alcohol y café cada día', beb: 'cerveza' }),
  // constancia
  H({ d: 'Falta la mitad de los días', falta: d => d % 2 === 0 }), F({ d: 'Desaparece del día 5 al 11 y vuelve', falta: d => d >= 5 && d <= 11 }), H({ d: 'Empieza fuerte y afloja', ent: d => d < 5 ? 'AC' : d < 9 ? 'P' : '' }), F({ d: 'Deja los entrenos a medias', medias: 1 }), H({ d: 'Corta casi todos los ayunos', ay: 'corta' }),
  // objetivos y material
  H({ d: 'Ganar músculo 6 días', obj: 'musculo', dias: 6, ent: sem(1, 2, 3, 4, 5, 6), k: 1.2, tend: .6 }), F({ d: 'Glúteos y pierna, gimnasio', obj: 'musculo', grupo: ['gluteos', 'cuadriceps'] }), H({ d: 'Solo pecho y brazos: desequilibrio', obj: 'musculo', grupo: ['pecho', 'biceps', 'triceps'], ent: sem(1, 2, 3, 4, 5) }), F({ d: 'Solo intervalos y cardio', obj: 'grasa', ent: d => ['I', 'K', ''][d % 3] }), F({ d: 'Solo yoga', obj: 'salud', ent: d => d % 2 ? 'Y' : '' }), H({ d: 'Casa equipada, resistencia', eq: 2, obj: 'resistencia' }), H({ d: 'Siempre muy fácil: ¿sube el peso?', esf: 'muyfacil', obj: 'fuerza' }), H({ d: 'Siempre falla repeticiones: ¿baja el peso?', esf: 'falla', obj: 'fuerza' }),
  // idioma, región y ritmo de vida
  H({ d: 'Inglés, libras y onzas', lang: 'en', imp: 1, pais: 'Estados Unidos' }), F({ d: 'Portugués de Brasil', lang: 'pt', pais: 'Brasil' }), H({ d: 'Cuba: comida cubana, entrena de noche', pais: 'Cuba', noche: 1 }), F({ d: 'España, 5 días de 90 minutos', pais: 'España', dias: 5, min: 90, ent: sem(1, 2, 3, 4, 5) })
].map((p, i) => ({ id: 'P' + String(i + 1).padStart(2, '0'), n: i + 1, ...p }));
