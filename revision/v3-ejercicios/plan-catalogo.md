# Catálogo de ejercicios nuevos · plan de filtrado (9 dic 2026)

Objetivo de Eddy: juntar fuentes de ejercicios en un Excel, filtrarlas con calma y quedarnos solo con ejercicios nuevos, verificados y con la ficha completa, para añadirlos poco a poco a la app (hoy tiene 396). **Regla de Eddy: los ejercicios que ya están en la app no se tocan; ya están bien.**

## Estado
- Excel «Catalogo ejercicios PandarIA.xlsx» (en /home/claude de la sesión) con 1899 entradas:
  - C0001–C0880: free-exercise-db (nombre, grupo, equipo, músculos, nivel, mecánica).
  - C0881–C1027: ExRx, ACE, Strength Level y Wikipedia (solo nombre, grupo y fuente).
  - C1028–C1899: wger (872 ejercicios, 270 con nombre en español; licencia CC y autor por ejercicio). wger.de está bloqueado en el entorno; los datos salen del repo oficial wger-project/wger en GitHub (fixtures).
- ChatGPT entregó 5 ejercicios y Gemini 49: aportan poco. El contraste se hace con fuentes independientes, no con otros asistentes.
- Tras las fases 1, 2 y 3 quedaban 889 ejercicios nuevos y verificados (hoja «Nuevos verificados»), más 59 dudosos.
- **Fase 4 en curso.** Hechos: los 15 lotes y el lote final de dudosos, 10 dic 2026 (documentos `claude/lote-NN-*.md`).
- **9–10 dic 2026: Eddy pidió que el resto se haga solo, un lote cada 30 minutos hasta la mañana.** Programados en esta misma conversación: lote 3 a las 23:48 (hora de Uruguay) y luego cada 30 min hasta el lote 15 (05:48) El lote final de los 59 dudosos se adelantó a las 06:01 a pedido de Eddy. Serie terminada.

## Fase 1 · duplicados (hecha, 9 dic 2026)
- 542 duplicados marcados (columna «Duplicado de»); 1357 únicos.
  - 1ª pasada: 187 por nombre normalizado y 87 revisados a mano entre 560 pares parecidos.
  - 2ª pasada: 267 más, revisando wger zona por zona contra las demás fuentes.
  - Fase 3: 1 más (High Knee Jumps = Knee Tuck Jump).
- Criterio: se queda la entrada de free-exercise-db cuando existe; hereda el nombre en español de wger; en «Notas» quedan los duplicados absorbidos, las fuentes y si hay texto CC en wger.
- Se mantuvieron separadas las variantes que cambian técnica o equipo.

## Fase 2 · ya en la app (hecha, 9 dic 2026)
- Biblioteca sacada de `www/index.html` del repo eddy970728/pandaria-fit. Copiada en la hoja «App (396)».
- 359 entradas del catálogo marcadas «Ya existe en app», con el id de la app en «Notas» (más algunas detectadas en la fase 4). 71 ejercicios de la app no tienen equivalente en las fuentes.

## Fase 3 · verificación (hecha, 9 dic 2026)
- **Sí** si está en 2 o más fuentes, o en una fuente con ficha técnica (free-exercise-db, ExRx, ACE, Wikipedia/StrengthLog), o si es un ejercicio reconocido aunque solo esté en wger. **Dudoso** si solo está en wger y está poco documentado. **No** si es basura, no es un ejercicio, es genérico, una superserie, una técnica o un método.
- Resultado: 889 Sí, 59 Dudoso, 50 No.

## Fase 4 · fichas por lotes
Lotes: 1 Pecho · 2 Espalda dorsales y media · 3 Hombros press y elevaciones · 4 Deltoide posterior, manguito y trapecio · 5 Bíceps y antebrazos · 6 Tríceps · 7 Core · 8 Cuádriceps y piernas · 9 Isquios, glúteos, aductores, abductores y lumbar de fuerza · 10 Pantorrillas y cuello · 11 Halterofilia, powerlifting y strongman · 12 Pliometría, saltos y cardio · 13 Calistenia avanzada · 14 Estiramientos y movilidad tren superior · 15 Estiramientos y movilidad tren inferior y columna · final: los 59 dudosos (con búsqueda web) y resumen.

Criterios de cada lote:
- Ficha en el formato de la app: id, nombre ES/EN/PT, patrón, equipo, primarios, secundarios, tipo, nivel, modo, consejo propio ES/EN/PT, técnica (pasos del patrón o pasos propios con errores), seguridad (`INJURIES`, `HIGH_IMPACT`, `EMB_EVITA` según la regla ACOG 2020 de la app), plantilla de animación de `EXANIM`, fuente y licencia.
- No se añade lo que no aporta frente a la app (variantes mínimas, combinaciones, lo que la app ya genera, como las variantes con lastre). No saturar la app.
- Los candidatos de otro grupo se pasan a su lote (columna «Decisión fase 4»). Si resulta que ya está en la app, se marca «Ya existe en app».
- Los ⚠ son recomendaciones; decide Eddy.
- Scripts en `/home/claude/lotes/`: `loteNN_data.py` (fichas y decisiones), `build_lote.py N Nombre` (Excel), `doc_lote.py N Nombre` (documento para Claude Code), y luego `recalc.py` de la skill xlsx. Copia local de este plan: `/home/claude/lotes/plan.md`.

Resultados:
- Lote 1 · Pecho: 74 candidatos → 31 nuevos, 5 absorbidos, 20 a otros lotes, 18 no aportan, 2 ⚠ (press guillotina y press al cuello).
- Lote 2 · Espalda: 96 candidatos → 17 nuevos (variantes de dominadas, remos, pullover con barra, trepar por la cuerda), 6 absorbidos, 51 a otros lotes, 19 no aportan, 3 ⚠ (jalón y dominada tras nuca, Rocky pull-ups). Equipo nuevo propuesto: `trp` (cuerda para trepar).
- Lote 3 · Hombros: 132 candidatos → 12 nuevos (press en polea, con dos kettlebells, militar sentado, a una mano, con banda, neutro; scaption; elevación lateral a una mano; protracción escapular; volante con disco; cargada y press con kettlebell; pica con pies elevados), 3 ya en la app, 7 absorbidos, 81 a otros lotes, 25 no aportan, 4 ⚠ (press tras nuca, Bradford con barra ×2, push press tras nuca).
- Lote 4 · Deltoide posterior, manguito y trapecio: 49 candidatos → 14 nuevos (pájaros tumbado y en TRX, rotación externa e interna con banda, retracción escapular en banco y en remo invertido, remo con rotación externa, Y en polea, remo de deltoide posterior con mancuerna y en remo invertido, ángel de nieve boca abajo, péndulo de hombro, trap-3, ángeles en la pared), 2 ya en la app, 5 absorbidos, 4 al lote 11, 24 no aportan, sin ⚠.
- Lote 5 · Bíceps y antebrazos: 77 candidatos → 6 nuevos (curl inverso con mancuernas, curl en TRX, curl con kettlebell, pronosupinación, curl de dedos, colgarse a una mano). La app ya cubre casi todo: 9 ya en la app, 5 absorbidos, 18 a otros lotes, 39 no aportan (variantes de agarre y de curl). Sin ⚠. Ejercicios de escalada (multipresa) apartados por necesitar equipo nuevo.
- Lote 6 · Tríceps: 54 candidatos → 5 nuevos (extensión por encima de la cabeza a una mano, flexiones inclinadas cerradas, extensión isométrica con toalla, extensión en TRX, fondos en el suelo). 4 ya en la app, 1 absorbido, 12 a otros lotes (sobre todo powerlifting al 11), 33 no aportan (variantes de press francés, patada y polea). Sin ⚠.
- Lote 7 · Core: 105 candidatos → 20 nuevos (abdominal completo, toques de talón, crunch oblicuo, molino y figura 8 con kettlebell, recogimientos en fitball y sentado, navaja lateral, gateo de araña, vacío abdominal, rollout, rodillas al pecho y pica en TRX, arrastre en plancha, plancha alta, plancha lateral con bajadas, plank jacks, plancha arriba y abajo, plancha inversa, crunch lateral de pie). 7 ya en la app, 9 absorbidos, 15 a otros lotes, 52 no aportan, 1 ⚠ (puente sobre la cabeza). 9 nuevos van a EMB_EVITA (abdominales intensos o vacío abdominal).
- Lote 8 · Cuádriceps y piernas: 106 candidatos → 11 nuevos (sentadilla hack con barra, zancadas caminando sin peso, zancada atrás con mancuernas, sentadilla con mancuernas, frontal con dos kettlebells, flexión de cadera con banda, sentadilla a una pierna sobre cajón, sentadilla split con mancuernas, sentadilla y pistol asistidas en TRX, sentadilla gamba). 2 ya en la app, 1 absorbido, 61 a otros lotes (bisagras al 9, estiramientos al 15, cardio y pliometría al 12), 30 no aportan (variantes de pies y de cajón), 1 ⚠ (sentadilla Jefferson).
- Lote 9 · Isquios, glúteos, aductores, abductores y lumbar: 49 candidatos → 11 nuevos (aducción con banda, patadas de aleteo, patada de glúteo con banda, hiperextensión en fitball, swing a una mano, peso muerto maleta, curl femoral con banda y en TRX, abducción de pie, bisagra con palo, rumano kickstand). 5 ya en la app, 3 absorbidos, 10 cargadas al lote 11, 20 no aportan. Sin ⚠.
- Lote 10 · Pantorrillas y cuello: 39 candidatos → 7 nuevos (retracción cervical, semicírculos y rotación de cuello, isometría de cuello con la mano, gemelos sentado con mancuernas, dorsiflexión y flexión plantar con banda). 3 ya en la app, 4 absorbidos, 17 a estiramientos (14 y 15), 5 no aportan, 3 ⚠ (cuello con disco ×2 y arnés de cuello).
- Lote 11 · Halterofilia, powerlifting y strongman: 133 candidatos → 23 nuevos (cargada de potencia, cargada, cargada colgada, arrancada, arrancada de potencia, arrancada colgada, dos tiempos, envión, sentadilla overhead, cargada y press con barra, thruster con barra, peso muerto sumo con tirón alto, devil press, cargada con mancuernas, cargada con dos kettlebells, cargada boca abajo, envión y push press con kettlebell, peso muerto con déficit, press en el suelo con barra, puente de glúteo con barra, buenos días con banda, arrastre de trineo con arnés). 3 ya en la app, 29 absorbidos, 2 al lote 15, 71 no aportan (técnicos de halterofilia, bandas, cadenas, pins y velocidad de powerlifting, strongman con equipo especial), 5 ⚠ (coche, circus bell, rueda de Conan, barril, bent press). Criterio: halterofilia con nota de aprender con entrenador; strongman con equipo especial apartado por si la app añade ese equipo.
- Lote 12 · Pliometría, saltos y cardio: 70 candidatos → 16 nuevos (salto de longitud, salto con rodillas al pecho, salto de estrella, salto en profundidad, saltos de vallas, laterales y a una pierna, saltos alternos, talones al glúteo, carioca, lanzamientos de balón hacia atrás y por encima de la cabeza, comba doble, subir escaleras corriendo, burpee sin flexión, squat thrust). 12 marcados HIGH_IMPACT. 2 ya en la app, 16 absorbidos, 36 no aportan (técnica de carrera y agilidad muy específica, variantes de comba; correr al aire libre se deja para PandarIA Run; ciclismo, natación y patinaje mejor como actividad registrada; saco de boxeo por equipo). Sin ⚠.
- Corrección (10 dic): en los lotes 7–12 los absorbidos no quedaban vinculados a su ejercicio principal; ya están enlazados (columna «Duplicado de»).
- Lote 13 · Calistenia avanzada y skills: 35 candidatos → 16 nuevos (planche agrupada y planche, flexión pseudo planche, front lever agrupado y completo, back lever, bandera humana, pino libre, V-sit, L-sit agrupado y abierto, palanca de codos, muscle-up en anillas, sentadilla hindú, dominadas en L, soporte en paralelas). 4 absorbidos, 4 pasan a los lotes 14–15 (estiramientos), 9 no aportan (variantes con impulso o kipping de CrossFit, variantes de élite, sentadilla dragón). ⚠ 2: flexión de pino con impulso y cruz de hierro.
- Lote 14 · Estiramientos y movilidad del tren superior: 45 candidatos → 18 nuevos (pecho con manos atrás, aperturas dinámicas, bíceps en pared, deltoide anterior sentado, oración en banco, espalda alta, libro abierto, lateral de pie, círculos de hombros, pasadas de hombro con palo o banda, durmiente, antebrazos de rodillas, círculos de muñecas, rodillo de espuma en espalda alta y dorsal, cuello lateral, elevador de la escápula, nuca). 3 ya en la app, 13 absorbidos, 11 no aportan (variantes mínimas; rodillo en cuello y braquial). Sin ⚠. Equipo nuevo propuesto: `rod` (rodillo de espuma).
- Lote 15 · Estiramientos y movilidad del tren inferior y la columna: 104 candidatos → 27 nuevos (isquios 90/90, mariposa, rana, piernas abiertas, el mejor estiramiento del mundo, Thomas, rodilla al pecho, banda iliotibial, círculos de cadera, balanceos de pierna, patadas de soldado, patada de escorpión, sóleo, gemelos sentado con toalla, círculos y movilidad de tobillo, rodillo de espuma en cuádriceps, isquios, gemelos, lateral del muslo, glúteo y aductores, pelota bajo el pie, esfinge, enrollar la columna, basculación pélvica, gusano). 14 ya en la app, 25 absorbidos, 38 no aportan (variantes mínimas, fitball, rodillo en lumbar y zonas muy específicas). Sin ⚠. 9 nuevos van a EMB_EVITA (boca arriba o boca abajo).
- Revisión tras el lote 15: ningún ejercicio verificado queda sin decisión ni pendiente de pasar a otro lote. Totales: 234 nuevos listos, 21 ⚠, 449 no aportan, 416 ya en la app, 670 duplicados o absorbidos, 50 no verificados y 59 dudosos para el lote final.
- Lote 16 · Dudosos (59, con búsqueda web): 2 nuevos verificados (puente de rana o frog pump; elevación Y-W boca abajo). 6 ya en la app, 3 absorbidos por fichas de otros lotes, 11 no verificados (no aparecen con ese nombre en fuentes fiables, por ejemplo Kreis press, Kong curl o Black Widow knee slides) y 37 no aportan (variantes de polea, curl, crunch y jalón).

### Resumen final de la fase 4 (10 dic 2026)
- 1899 entradas: **236 nuevas listas para añadir**, 21 ⚠, 486 no aportan, 422 ya en la app, 673 duplicadas o absorbidas, 61 no verificadas. Ninguna pendiente.
- Nuevos por lote: 1 Pecho 31 · 2 Espalda 17 · 3 Hombros 12 · 4 Hombro posterior 14 · 5 Bíceps 6 · 6 Tríceps 5 · 7 Core 20 · 8 Piernas 11 · 9 Isquios y glúteos 11 · 10 Pantorrillas y cuello 7 · 11 Halterofilia 23 · 12 Pliometría y cardio 16 · 13 Calistenia 16 · 14 Estiramientos superior 18 · 15 Estiramientos inferior 27 · 16 Dudosos 2.
- ⚠ (21): **10 dic 2026, Eddy decidió añadirlos todos** con advertencia (lote 17, `claude/lote-17-con-advertencia.md`): lista nueva `RIESGO`, el algoritmo nunca los recomienda y, al elegirlos a mano, sale una ventana de advertencia. Quedan 256 nuevos en total (236 + 20 fichas; el press Bradford de pie va dentro del press Bradford). Grupos:
  - Tras nuca (5): jalón tras nuca, dominada tras nuca, press tras nuca, push press tras nuca y Rocky pull-ups.
  - Press de riesgo para el hombro o el cuello (4): press guillotina, press al cuello y press Bradford (2 entradas).
  - Cuello con carga (3): con disco boca abajo y boca arriba, y con arnés.
  - Strongman con equipo especial (5): peso muerto con coche, circus bell, rueda de Conan, barril y bent press.
  - Otros (4): sentadilla Jefferson, puente sobre la cabeza, flexión de pino con impulso y cruz de hierro en anillas.
- Equipos nuevos propuestos: `trp` (cuerda para trepar), `rod` (rodillo de espuma), y para el lote 17 `stm` (equipo de strongman) y `arc` (arnés de cuello). Sin patrones nuevos: todo usa los patrones de la app.
- Pendiente de revisar al integrar: el gusano debe ir en modo repeticiones; muchas fichas piden animación propia (anotado en cada documento de lote).

## Fase 5
Integración en el motor (Claude Code, en rama): asignar patrón; crear patrones o equipos nuevos solo si hace falta; pruebas y simulación de rutinas; animaciones.

## Avisos
- free-exercise-db: el origen de sus textos e imágenes es dudoso. No copiar instrucciones ni imágenes; redactar textos propios.
- ExRx, ACE y Strength Level son propietarias: se usan como fuente, no se copia el texto.
- wger: textos CC BY-SA, adaptables con atribución (autor y licencia).
