# Lote 1 · Pecho — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 1 · Pecho»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
press_suelo_kb_alterno|Press en el suelo alterno con kettlebells|empuje_h|kb|pecho|triceps,hombros,abdomen|c|2|p|Tumbado en el suelo con una kettlebell en cada mano; baja una mientras la otra se queda arriba.
alrededor_mundo|Alrededor del mundo con mancuernas|apertura|man+ban|pecho|hombros|a|2|p|Brazos casi rectos; lleva las mancuernas en arco desde los muslos hasta encima de la cabeza y vuelve.
pullover_man_flex|Pullover con mancuerna y codos flexionados|apertura|man+ban|pecho|dorsales,triceps|a|2|p|Codos flexionados y fijos; baja la mancuerna detrás de la cabeza y súbela hasta encima del pecho.
flexiones_reloj|Flexiones de reloj|empuje_h|pc|pecho|triceps,hombros,abdomen|c|2|r|Tras cada flexión, mueve las manos un paso en círculo alrededor de los pies, como las agujas del reloj.
aperturas_banda|Aperturas con banda|apertura|bnd|pecho|hombros|a|1|r|Banda anclada detrás a la altura del pecho; junta las manos al frente con los codos un poco flexionados.
press_declinado_man|Press declinado con mancuernas|empuje_h|man+ban|pecho|triceps,hombros|c|2|p|Banco declinado con los pies sujetos; baja las mancuernas hacia la parte baja del pecho.
aperturas_declinadas|Aperturas declinadas con mancuernas|apertura|man+ban|pecho||a|2|p|Banco declinado; abre los brazos en arco con los codos un poco flexionados hasta notar el estiramiento.
smith_declinado|Press declinado en máquina Smith|empuje_h|smi+ban|pecho|triceps,hombros|c|1|p|Coloca el banco declinado para que la barra baje a la parte baja del pecho y ajusta los topes de seguridad.
flexiones_caida|Flexiones con caída desde cajones|empuje_h|pc+caj|pecho|triceps,hombros|c|3|r|Manos sobre dos cajones bajos; déjate caer al suelo, amortigua con una flexión y vuelve a subir de un empuje.
press_banca_man_neutro|Press de banca con mancuernas y agarre neutro|empuje_h|man+ban|pecho|triceps,hombros|c|1|p|Palmas enfrentadas y codos cerca del cuerpo; suele ser más cómodo para los hombros.
press_inclinado_man_neutro|Press inclinado con mancuernas y agarre neutro|empuje_h|man+ban|pecho|hombros,triceps|c|1|p|Banco a 30° y palmas enfrentadas; empuja hacia arriba sin chocar las mancuernas.
press_inclinado_polea|Press inclinado en polea|empuje_h|pol+ban|pecho|hombros,triceps|c|2|p|Banco inclinado entre dos poleas bajas; empuja hacia arriba y adelante hasta juntar las manos.
aperturas_inclinadas_polea|Aperturas inclinadas en polea|apertura|pol+ban|pecho|hombros|a|2|p|Banco a 30° entre dos poleas bajas; junta las manos en arco sobre la parte alta del pecho.
presion_palmas|Presión isométrica de palmas|apertura|pc|pecho|hombros,triceps|a|1|t|Junta las palmas delante del pecho con los codos a la altura de los hombros y aprieta fuerte sin dejar de respirar.
flexiones_limpiaparabrisas|Limpiaparabrisas en flexión|empuje_h|pc|pecho|triceps,hombros,abdomen|c|2|r|Manos muy abiertas; baja el pecho hacia una mano, desplázate abajo hacia la otra y sube.
pase_pecho_balon|Pase de pecho con balón medicinal|empuje_h|bal|pecho|triceps,hombros|c|1|r|De frente a una pared, lanza el balón desde el pecho con fuerza y recógelo con los brazos blandos.
press_banca_man_unilateral|Press de banca con una mancuerna|empuje_h|man+ban|pecho|triceps,hombros,abdomen|c|2|p|Una sola mancuerna; aprieta el abdomen para que el cuerpo no gire hacia el lado de la carga.
press_suelo_kb_unilateral|Press en el suelo con una kettlebell|empuje_h|kb|pecho|triceps,hombros|c|2|p|Tumbado en el suelo con la kettlebell apoyada en el antebrazo; baja hasta tocar el suelo con el codo y empuja.
flexion_rotacion|Flexión con rotación a plancha lateral|empuje_h|pc|pecho|oblicuos,hombros,triceps|c|2|r|Tras cada flexión, gira el cuerpo y lleva un brazo al techo; vuelve y cambia de lado.
flexiones_abiertas|Flexiones con agarre abierto|empuje_h|pc|pecho|hombros,triceps,abdomen|c|1|r|Manos algo más abiertas que los hombros; baja hasta que el pecho casi toque el suelo.
flexiones_fitball|Flexiones con los pies en fitball|empuje_h|fit|pecho|triceps,hombros,abdomen|c|2|r|Empeines sobre la pelota y abdomen muy firme para que no ruede hacia los lados.
cruce_poleas_unilateral|Cruce de poleas a una mano|apertura|pol|pecho|hombros|a|2|p|Un brazo cada vez; lleva la mano en arco hasta cruzar un poco la línea media del cuerpo.
flexiones_una_mano|Flexiones a una mano|empuje_h|pc|pecho|triceps,hombros,abdomen|c|3|r|Pies bien separados y la otra mano a la espalda; baja controlando que la cadera no gire.
press_banca_abierto|Press de banca con agarre abierto|empuje_h|bar+ban|pecho|hombros,triceps|c|2|p|Manos algo más abiertas que en el press normal, sin pasar de 1,5 veces el ancho de los hombros; baja controlado.
aperturas_trx|Aperturas en TRX|apertura|trx|pecho|hombros,abdomen|a|2|r|Inclinado hacia delante con las asas en las manos; abre los brazos en arco y vuelve apretando el pecho. Cuanto más inclinado, más difícil.
flexion_atomica_trx|Flexión atómica en TRX|empuje_h|trx|pecho|abdomen,triceps,hombros|c|3|r|Pies en las cunas del TRX; haz una flexión y luego lleva las rodillas al pecho sin hundir la cadera.
press_rodeo_polea|Press de rodeo en polea|apertura|pol|pecho|hombros,triceps|a|2|p|De espaldas a la polea y con un brazo cada vez; empuja la mano en arco hasta cruzar delante del cuerpo.
press_banca_man_supino|Press de banca con mancuernas y agarre supino|empuje_h|man+ban|pecho|triceps,hombros|c|2|p|Palmas hacia tu cara y codos pegados; baja las mancuernas hacia la parte baja del pecho.
flexiones_deficit|Flexiones con déficit|empuje_h|pc|pecho|triceps,hombros,abdomen|c|2|r|Manos sobre dos discos o bloques para que el pecho baje más que las manos; baja solo hasta donde el hombro esté cómodo.
press_hex_man|Press con mancuernas juntas|empuje_h|man+ban|pecho|triceps|c|1|p|Junta las mancuernas sobre el pecho y apriétalas una contra otra durante toda la subida y la bajada.
flexiones_mancuernas|Flexiones sobre mancuernas|empuje_h|man|pecho|triceps,hombros,abdomen|c|1|r|Agarra dos mancuernas hexagonales apoyadas en el suelo: la muñeca queda recta y puedes bajar un poco más.
```
## 2. Inglés: nombres (`id|Name`)
```
press_suelo_kb_alterno|Alternating kettlebell floor press
alrededor_mundo|Dumbbell around the world
pullover_man_flex|Bent-arm dumbbell pullover
flexiones_reloj|Clock push-ups
aperturas_banda|Band chest fly
press_declinado_man|Decline dumbbell press
aperturas_declinadas|Decline dumbbell flyes
smith_declinado|Smith machine decline press
flexiones_caida|Drop push-ups
press_banca_man_neutro|Neutral-grip dumbbell bench press
press_inclinado_man_neutro|Neutral-grip incline dumbbell press
press_inclinado_polea|Incline cable chest press
aperturas_inclinadas_polea|Incline cable fly
presion_palmas|Isometric palm press
flexiones_limpiaparabrisas|Push-up wipers
pase_pecho_balon|Medicine ball chest pass
press_banca_man_unilateral|Single-arm dumbbell bench press
press_suelo_kb_unilateral|Single-arm kettlebell floor press
flexion_rotacion|Push-up to side plank
flexiones_abiertas|Wide push-ups
flexiones_fitball|Stability ball push-ups
cruce_poleas_unilateral|Single-arm cable crossover
flexiones_una_mano|One-arm push-ups
press_banca_abierto|Wide-grip bench press
aperturas_trx|Suspension trainer chest fly
flexion_atomica_trx|TRX atomic push-up
press_rodeo_polea|Cable press-around
press_banca_man_supino|Reverse-grip dumbbell bench press
flexiones_deficit|Deficit push-ups
press_hex_man|Dumbbell squeeze press (hex press)
flexiones_mancuernas|Push-ups on dumbbells
```
## 3. Inglés: consejos (`id|Tip`)
```
press_suelo_kb_alterno|Lying on the floor with a kettlebell in each hand; lower one while the other stays up.
alrededor_mundo|Arms nearly straight; sweep the dumbbells in an arc from your thighs to overhead and back.
pullover_man_flex|Elbows bent and fixed; lower the dumbbell behind your head and bring it back over your chest.
flexiones_reloj|After each push-up, walk your hands one step around your feet, like the hands of a clock.
aperturas_banda|Band anchored behind you at chest height; bring your hands together in front with elbows slightly bent.
press_declinado_man|Decline bench with your feet secured; lower the dumbbells toward your lower chest.
aperturas_declinadas|Decline bench; open your arms in an arc, elbows slightly bent, until you feel the stretch.
smith_declinado|Set the decline bench so the bar lowers to your lower chest, and set the safety stops.
flexiones_caida|Hands on two low boxes; drop to the floor, absorb into a push-up and push back up onto the boxes.
press_banca_man_neutro|Palms facing each other and elbows close to your body; usually easier on the shoulders.
press_inclinado_man_neutro|Bench at 30° and palms facing each other; press up without clashing the dumbbells.
press_inclinado_polea|Incline bench between two low pulleys; press up and forward until your hands meet.
aperturas_inclinadas_polea|Bench at 30° between two low pulleys; bring your hands together in an arc over your upper chest.
presion_palmas|Press your palms together in front of your chest, elbows at shoulder height, squeezing hard while you keep breathing.
flexiones_limpiaparabrisas|Hands very wide; lower your chest toward one hand, shift low to the other and push up.
pase_pecho_balon|Facing a wall, throw the ball hard from your chest and catch it with soft arms.
press_banca_man_unilateral|One dumbbell only; brace your core so your body doesn't rotate toward the weight.
press_suelo_kb_unilateral|Lying on the floor with the kettlebell resting on your forearm; lower until your elbow touches the floor, then press.
flexion_rotacion|After each push-up, rotate and reach one arm to the ceiling; return and switch sides.
flexiones_abiertas|Hands a bit wider than your shoulders; lower until your chest almost touches the floor.
flexiones_fitball|Tops of your feet on the ball and core tight so it doesn't roll sideways.
cruce_poleas_unilateral|One arm at a time; sweep your hand in an arc until it just crosses your body's midline.
flexiones_una_mano|Feet wide and your other hand behind your back; lower under control without letting your hips twist.
press_banca_abierto|Hands a little wider than a normal bench press, no more than 1.5 times shoulder width; lower under control.
aperturas_trx|Leaning forward holding the handles; open your arms in an arc and squeeze your chest to come back. The more you lean, the harder it gets.
flexion_atomica_trx|Feet in the TRX cradles; do a push-up, then pull your knees to your chest without dropping your hips.
press_rodeo_polea|Back to the pulley, one arm at a time; press your hand in an arc until it crosses in front of your body.
press_banca_man_supino|Palms facing your face and elbows tucked; lower the dumbbells to your lower chest.
flexiones_deficit|Hands on two plates or blocks so your chest can go below hand level; only go as low as your shoulders feel comfortable.
press_hex_man|Hold the dumbbells together over your chest and squeeze them into each other the whole way up and down.
flexiones_mancuernas|Grip two hex dumbbells resting on the floor: your wrists stay straight and you can go a little deeper.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
press_suelo_kb_alterno|Supino no chão alternado com kettlebells|Deitado no chão com uma kettlebell em cada mão; desça uma enquanto a outra fica em cima.
alrededor_mundo|Volta ao mundo com halteres|Braços quase retos; leve os halteres em arco das coxas até acima da cabeça e volte.
pullover_man_flex|Pullover com halter e cotovelos flexionados|Cotovelos flexionados e fixos; desça o halter atrás da cabeça e volte até acima do peito.
flexiones_reloj|Flexões relógio|Depois de cada flexão, mova as mãos um passo em círculo ao redor dos pés, como os ponteiros do relógio.
aperturas_banda|Crucifixo com elástico|Elástico preso atrás na altura do peito; junte as mãos à frente com os cotovelos levemente flexionados.
press_declinado_man|Supino declinado com halteres|Banco declinado com os pés presos; desça os halteres em direção à parte baixa do peito.
aperturas_declinadas|Crucifixo declinado com halteres|Banco declinado; abra os braços em arco, cotovelos levemente flexionados, até sentir o alongamento.
smith_declinado|Supino declinado no Smith|Posicione o banco declinado para a barra descer até a parte baixa do peito e ajuste as travas de segurança.
flexiones_caida|Flexões com queda|Mãos sobre dois caixotes baixos; caia até o chão, amorteça com uma flexão e volte a subir com um impulso.
press_banca_man_neutro|Supino com halteres e pegada neutra|Palmas voltadas uma para a outra e cotovelos perto do corpo; costuma ser mais confortável para os ombros.
press_inclinado_man_neutro|Supino inclinado com halteres e pegada neutra|Banco a 30° e palmas voltadas uma para a outra; empurre para cima sem bater os halteres.
press_inclinado_polea|Supino inclinado na polia|Banco inclinado entre duas polias baixas; empurre para cima e à frente até as mãos se encontrarem.
aperturas_inclinadas_polea|Crucifixo inclinado na polia|Banco a 30° entre duas polias baixas; junte as mãos em arco sobre a parte alta do peito.
presion_palmas|Pressão isométrica das palmas|Junte as palmas à frente do peito, cotovelos na altura dos ombros, e aperte forte sem prender a respiração.
flexiones_limpiaparabrisas|Limpador de para-brisa em flexão|Mãos bem afastadas; desça o peito em direção a uma mão, desloque-se embaixo até a outra e suba.
pase_pecho_balon|Passe de peito com bola medicinal|De frente para uma parede, lance a bola do peito com força e receba com os braços macios.
press_banca_man_unilateral|Supino unilateral com halter|Apenas um halter; contraia o abdômen para o corpo não girar para o lado da carga.
press_suelo_kb_unilateral|Supino no chão unilateral com kettlebell|Deitado no chão com a kettlebell apoiada no antebraço; desça até o cotovelo tocar o chão e empurre.
flexion_rotacion|Flexão com rotação para prancha lateral|Depois de cada flexão, gire o corpo e leve um braço ao teto; volte e troque de lado.
flexiones_abiertas|Flexões com pegada aberta|Mãos um pouco mais afastadas que os ombros; desça até o peito quase tocar o chão.
flexiones_fitball|Flexões com os pés na bola suíça|Peito dos pés sobre a bola e abdômen firme para ela não rolar para os lados.
cruce_poleas_unilateral|Crossover unilateral na polia|Um braço de cada vez; leve a mão em arco até cruzar um pouco a linha média do corpo.
flexiones_una_mano|Flexões com um braço|Pés bem afastados e a outra mão nas costas; desça controlando para o quadril não girar.
press_banca_abierto|Supino com pegada aberta|Mãos um pouco mais afastadas que no supino normal, no máximo 1,5 vez a largura dos ombros; desça controlado.
aperturas_trx|Crucifixo no TRX|Inclinado para a frente segurando as alças; abra os braços em arco e volte contraindo o peito. Quanto mais inclinado, mais difícil.
flexion_atomica_trx|Flexão atômica no TRX|Pés nos apoios do TRX; faça uma flexão e depois leve os joelhos ao peito sem afundar o quadril.
press_rodeo_polea|Press em volta na polia|De costas para a polia, um braço de cada vez; empurre a mão em arco até cruzar à frente do corpo.
press_banca_man_supino|Supino com halteres e pegada supinada|Palmas voltadas para o rosto e cotovelos junto ao corpo; desça os halteres até a parte baixa do peito.
flexiones_deficit|Flexões com déficit|Mãos sobre duas anilhas ou blocos para o peito descer abaixo das mãos; desça só até onde o ombro ficar confortável.
press_hex_man|Supino com halteres unidos|Junte os halteres sobre o peito e aperte um contra o outro durante toda a subida e a descida.
flexiones_mancuernas|Flexões sobre halteres|Segure dois halteres sextavados apoiados no chão: o punho fica reto e você pode descer um pouco mais.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
press_suelo_kb_alterno:'floor_press', alrededor_mundo:'fly', pullover_man_flex:'pullover', flexiones_reloj:'pushup', aperturas_banda:'cable_cross', press_declinado_man:'decline', aperturas_declinadas:'fly', smith_declinado:'decline', flexiones_caida:'pushup_plyo', press_banca_man_neutro:'bench_db', press_inclinado_man_neutro:'incline', press_inclinado_polea:'incline', aperturas_inclinadas_polea:'fly', presion_palmas:'front_raise', flexiones_limpiaparabrisas:'pushup', pase_pecho_balon:'band_press', press_banca_man_unilateral:'bench_db', press_suelo_kb_unilateral:'floor_press', flexion_rotacion:'pushup', flexiones_abiertas:'pushup', flexiones_fitball:'pushup_decl', cruce_poleas_unilateral:'cable_cross', flexiones_una_mano:'pushup', press_banca_abierto:'bench', aperturas_trx:'fly', flexion_atomica_trx:'pushup', press_rodeo_polea:'cable_cross', press_banca_man_supino:'bench_db', flexiones_deficit:'pushup', press_hex_man:'bench_db', flexiones_mancuernas:'pushup'
```
Animación propia recomendable más adelante: alrededor_mundo, pase_pecho_balon, flexion_rotacion, aperturas_trx.

## 6. Técnica

`TEC_EX_ID`: pullover_man_flex:'pullover'

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **alrededor_mundo** — pasos: 1) Tumbado en el banco con una mancuerna ligera en cada mano junto a los muslos, palmas arriba. 2) Con los codos casi rectos, lleva las mancuernas en arco hacia los lados y por encima de la cabeza. 3) Vuelve por el mismo camino hasta los muslos. 4) Mantén la espalda apoyada y el abdomen firme. · errores: Usar demasiado peso. Arquear la zona lumbar al llegar arriba. Bloquear del todo los codos.
- **flexiones_reloj** — pasos: 1) Empieza en posición de flexión con el cuerpo recto. 2) Haz una flexión completa. 3) Arriba, mueve las manos un paso hacia un lado; los pies giran en su sitio. 4) Repite hasta dar la vuelta y vuelve en sentido contrario. · errores: Hundir la cadera al desplazar las manos. Recortar el recorrido de la flexión. Dar pasos tan largos que pierdes la línea del cuerpo.
- **flexiones_caida** — pasos: 1) Ponte en posición de flexión con cada mano sobre un cajón bajo (10 a 15 cm). 2) Quita las manos de los cajones y déjate caer al suelo entre ellos. 3) Amortigua bajando en flexión con el cuerpo recto. 4) Empuja con fuerza para volver a subir las manos a los cajones. · errores: Caer con los codos bloqueados. Hundir la cadera al aterrizar. Usar cajones demasiado altos al empezar.
- **presion_palmas** — pasos: 1) De pie o sentado, con la espalda recta. 2) Junta las palmas delante del pecho con los codos a la altura de los hombros. 3) Empuja una mano contra la otra con fuerza durante el tiempo marcado. 4) Respira con normalidad y suelta despacio. · errores: Aguantar la respiración. Subir los hombros hacia las orejas. Dejar caer los codos.
- **flexiones_limpiaparabrisas** — pasos: 1) Ponte en posición de flexión con las manos bastante más abiertas que los hombros. 2) Baja llevando el pecho hacia la mano derecha. 3) Sin subir, desplázate hacia la mano izquierda. 4) Empuja hasta arriba y repite empezando por el otro lado. · errores: Hundir la cadera al desplazarte. Subir el trasero. Ir demasiado rápido.
- **pase_pecho_balon** — pasos: 1) De pie a 1 o 2 m de una pared, con el balón a la altura del pecho. 2) Pies al ancho de los hombros y rodillas un poco flexionadas. 3) Extiende los brazos con fuerza y lanza el balón recto contra la pared. 4) Recógelo con los brazos flexionados y repite. · errores: Lanzar solo con los brazos, sin ayudarte de las piernas. Usar un balón que rebota demasiado. Recogerlo con los brazos rígidos.
- **flexion_rotacion** — pasos: 1) Haz una flexión con el cuerpo recto. 2) Arriba, gira el cuerpo hacia un lado apoyado en una mano. 3) Lleva el otro brazo hacia el techo y mantén la cadera alta un segundo. 4) Vuelve a la flexión y repite hacia el otro lado. · errores: Dejar caer la cadera en la plancha lateral. Apoyar la mano por delante del hombro. Girar solo los hombros sin mover la cadera.
- **flexiones_una_mano** — pasos: 1) Ponte en posición de flexión con los pies más abiertos que los hombros. 2) Apoya una mano bajo el pecho y lleva la otra a la espalda. 3) Baja despacio con los hombros y la cadera paralelos al suelo. 4) Empuja hasta arriba sin girar el cuerpo. · errores: Girar el tronco hacia el lado libre. Abrir mucho el codo. Intentarlo sin dominar antes las flexiones archer.
- **flexion_atomica_trx** — pasos: 1) Coloca los pies en las cunas del TRX y ponte en posición de flexión. 2) Haz una flexión con el cuerpo recto. 3) Arriba, lleva las rodillas hacia el pecho. 4) Estira las piernas y repite. · errores: Hundir la cadera. Balancear los pies. Encoger los hombros hacia las orejas.
- **press_rodeo_polea** — pasos: 1) De pie de espaldas a la polea, con el agarre a la altura del pecho en una mano. 2) Codo un poco flexionado y abierto hacia el lado. 3) Empuja la mano en arco hacia delante hasta cruzar la línea media. 4) Vuelve despacio hasta notar el estiramiento. · errores: Girar el tronco para ayudarte. Estirar del todo el codo al empezar. Usar tanto peso que pierdes el arco.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.hombro.ex` += 'alrededor_mundo', 'pullover_man_flex', 'flexiones_caida', 'flexiones_limpiaparabrisas', 'flexion_rotacion', 'flexiones_una_mano', 'press_banca_abierto', 'aperturas_trx', 'flexion_atomica_trx', 'flexiones_deficit'
- `INJURIES.muneca.ex` += 'flexiones_reloj', 'flexiones_caida', 'flexiones_limpiaparabrisas', 'flexion_rotacion', 'flexiones_abiertas', 'flexiones_fitball', 'flexiones_una_mano', 'flexion_atomica_trx', 'flexiones_deficit'
- `INJURIES.codo.ex` += 'flexiones_caida', 'flexiones_una_mano'
- `HIGH_IMPACT` += 'flexiones_caida' (ya quedan fuera en embarazo por esta lista)
- `EMB_EVITA` += 'press_suelo_kb_alterno', 'alrededor_mundo', 'pullover_man_flex', 'press_declinado_man', 'aperturas_declinadas', 'smith_declinado', 'press_banca_man_neutro', 'press_banca_man_unilateral', 'press_suelo_kb_unilateral', 'press_banca_abierto', 'flexion_atomica_trx', 'press_banca_man_supino', 'press_hex_man' (press tumbado en banco o en el suelo, o abdominal intenso: regla ACOG 2020 de la app)

## 8. Fuentes por ejercicio

- press_suelo_kb_alterno ← C0016 «Alternating Floor Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Alternating_Floor_Press) · licencia/uso: Dudosa (no copiar texto)
- alrededor_mundo ← C0027 «Around The Worlds» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Around_The_Worlds) · licencia/uso: Dudosa (no copiar texto)
- pullover_man_flex ← C0086 «Bent-Arm Dumbbell Pullover» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Bent-Arm_Dumbbell_Pullover) · licencia/uso: Dudosa (no copiar texto)
- flexiones_reloj ← C0171 «Clock Push-Up» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Clock_Push-Up) · licencia/uso: Dudosa (no copiar texto)
- aperturas_banda ← C0184 «Cross Over - With Bands» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Cross_Over_-_With_Bands) · licencia/uso: Dudosa (no copiar texto)
- press_declinado_man ← C0199 «Decline Dumbbell Bench Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Decline_Dumbbell_Bench_Press) · licencia/uso: Dudosa (no copiar texto)
- aperturas_declinadas ← C0200 «Decline Dumbbell Flyes» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Decline_Dumbbell_Flyes) · licencia/uso: Dudosa (no copiar texto)
- smith_declinado ← C0710 «Smith Machine Decline Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Smith_Machine_Decline_Press) · licencia/uso: Dudosa (no copiar texto)
- flexiones_caida ← C0221 «Drop Push» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Drop_Push) · licencia/uso: Dudosa (no copiar texto)
- press_banca_man_neutro ← C0224 «Dumbbell Bench Press with Neutral Grip» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Dumbbell_Bench_Press_with_Neutral_Grip) · licencia/uso: Dudosa (no copiar texto)
- press_inclinado_man_neutro ← C0312 «Hammer Grip Incline DB Bench Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Hammer_Grip_Incline_DB_Bench_Press) · licencia/uso: Dudosa (no copiar texto)
- press_inclinado_polea ← C0339 «Incline Cable Chest Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Incline_Cable_Chest_Press) · licencia/uso: Dudosa (no copiar texto)
- aperturas_inclinadas_polea ← C0340 «Incline Cable Flye» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Incline_Cable_Flye) · licencia/uso: Dudosa (no copiar texto)
- presion_palmas ← C0361 «Isometric Chest Squeezes» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Isometric_Chest_Squeezes) · licencia/uso: Dudosa (no copiar texto)
- flexiones_limpiaparabrisas ← C0364 «Isometric Wipers» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Isometric_Wipers) · licencia/uso: Dudosa (no copiar texto)
- pase_pecho_balon ← C0467 «Medicine Ball Chest Pass» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Medicine_Ball_Chest_Pass) · licencia/uso: Dudosa (no copiar texto)
- press_banca_man_unilateral ← C0491 «One Arm Dumbbell Bench Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One_Arm_Dumbbell_Bench_Press) · licencia/uso: Dudosa (no copiar texto)
- press_suelo_kb_unilateral ← C0507 «One-Arm Kettlebell Floor Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One-Arm_Kettlebell_Floor_Press) · licencia/uso: Dudosa (no copiar texto)
- flexion_rotacion ← C0569 «Push Up to Side Plank» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Push_Up_to_Side_Plank) · licencia/uso: Dudosa (no copiar texto)
- flexiones_abiertas ← C0570 «Push-Up Wide» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Push-Up_Wide) · licencia/uso: Dudosa (no copiar texto)
- flexiones_fitball ← C0573 «Push-Ups With Feet On An Exercise Ball» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Push-Ups_With_Feet_On_An_Exercise_Ball) · licencia/uso: Dudosa (no copiar texto)
- cruce_poleas_unilateral ← C0685 «Single-Arm Cable Crossover» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Single-Arm_Cable_Crossover) · licencia/uso: Dudosa (no copiar texto)
- flexiones_una_mano ← C0687 «Single-Arm Push-Up» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Single-Arm_Push-Up) · licencia/uso: Dudosa (no copiar texto)
- press_banca_abierto ← C0864 «Wide-Grip Barbell Bench Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Wide-Grip_Barbell_Bench_Press) · licencia/uso: Dudosa (no copiar texto)
- aperturas_trx ← C0893 «Suspended Fly» · ExRx.net · https://exrx.net/Kinesiology/ScalingCalisthenics · licencia/uso: Propietaria (no copiar texto)
- flexion_atomica_trx ← C0987 «TRX Atomic Push-up» · ACE Exercise Library · https://www.acefitness.org/resources/everyone/exercise-library/ · licencia/uso: Propietaria (no copiar texto)
- press_rodeo_polea ← C1157 «Cable Press Around» · wger.de · https://wger.de/en/exercise/1457/view · licencia/uso: CC-BY-SA 4 · autor: Expenses7000 (atribución obligatoria)
- press_banca_man_supino ← C1219 «DB Underhand bench press» · wger.de · https://wger.de/en/exercise/1497/view · licencia/uso: CC-BY-SA 4 · autor: JohnPreston (atribución obligatoria)
- flexiones_deficit ← C1230 «Deficit Push ups» · wger.de · https://wger.de/en/exercise/1777/view · licencia/uso: CC-BY-SA 4 · autor: Rottekongen (atribución obligatoria)
- press_hex_man ← C1266 «Dumbbell Hex Press» · wger.de · https://wger.de/en/exercise/1353/view · licencia/uso: CC-BY-SA 4 · autor: Anastasious (atribución obligatoria)
- flexiones_mancuernas ← C1274 «Dumbbell Push-Up» · wger.de · https://wger.de/en/exercise/801/view · licencia/uso: CC-BY-SA 4 · autor: s/d (atribución obligatoria)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0050 «Barbell Guillotine Bench Press» → **⚠ No recomendado**. Press guillotina: la barra baja hacia el cuello. Mucho riesgo y ninguna ventaja frente al press de banca.
- C0482 «Neck Press» → **⚠ No recomendado**. Press al cuello: misma razón que el press guillotina.
- C0093 «Bodyweight Flyes» → **Absorbido**. Igual que las aperturas en TRX (aperturas_trx).
- C0206 «Decline Smith Press» → **Absorbido**. Igual que C0710 (smith_declinado).
- C0262 «Extended Range One-Arm Kettlebell Floor Press» → **Absorbido**. Variante de recorrido del press con una kettlebell (press_suelo_kb_unilateral).
- C0341 «Incline Dumbbell Bench With Palms Facing In» → **Absorbido**. Igual que C0312 (press_inclinado_man_neutro).
- C1613 «Push-Ups | Parallettes» → **Absorbido**. Flexiones en paralelas bajas: mismo gesto que flexiones_mancuernas.
- C0070 «Behind Head Chest Stretch» → **Lote 14**. Estiramiento.
- C0154 «Chest And Front Of Shoulder Stretch» → **Lote 14**. Estiramiento.
- C0159 «Chest Stretch on Stability Ball» → **Lote 14**. Estiramiento.
- C0253 «Dynamic Chest Stretch» → **Lote 14**. Estiramiento.
- C0256 «Elbows Back» → **Lote 14**. Estiramiento.
- C0074 «Bench Press - With Bands» → **Lote 11**. Técnica de powerlifting (barra con bandas).
- C0149 «Chain Press» → **Lote 11**. Técnica de powerlifting (cadenas).
- C0282 «Forward Drag with Press» → **Lote 11**. Strongman (trineo).
- C1463 «Larsen Press» → **Lote 11**. Variante de powerlifting.
- C1561 «Pause Bench» → **Lote 11**. Técnica de powerlifting (pausa).
- C0155 «Chest Push (multiple response)» → **Lote 12**. Pliometría con balón.
- C0156 «Chest Push (single response)» → **Lote 12**. Pliometría con balón.
- C0157 «Chest Push from 3 point stance» → **Lote 12**. Pliometría con balón.
- C0158 «Chest Push with Run Release» → **Lote 12**. Pliometría con balón.
- C0324 «Heavy Bag Thrust» → **Lote 12**. Pliometría con saco.
- C0350 «Incline Push-Up Depth Jump» → **Lote 12**. Pliometría.
- C1541 «No push-up burpees» → **Lote 12**. Cardio.
- C0889 «Kettlebell Clean and Press» → **Lote 3**. Hombros (kettlebell).
- C0938 «Elevated Pike Press» → **Lote 3**. Hombros.
- C0939 «Handstand Press between benches» → **Lote 3**. Hombros.
- C0942 «Kipping Handstand Push-up» → **Lote 3**. Hombros.
- C0919 «Suspended Reverse Fly» → **Lote 4**. Deltoide posterior.
- C0948 «Cable Push Pull» → **Lote 7**. Core (antirrotación).
- C1376 «High plank» → **Lote 7**. Core (plancha).
- C1650 «Ring Support Hold» → **Lote 13**. Calistenia (anillas).
- C0120 «Cable Iron Cross» → **No aporta**. Es el cruce de poleas que ya tiene la app.
- C0296 «Front Raise And Pullover» → **No aporta**. Combinación poco útil; la app ya tiene pullover y elevaciones frontales.
- C0344 «Incline Dumbbell Flyes - With A Twist» → **No aporta**. Variante mínima de las aperturas inclinadas de la app.
- C0352 «Incline Push-Up Reverse Grip» → **No aporta**. Variante de agarre de flexiones inclinadas con poco uso.
- C0353 «Incline Push-Up Wide» → **No aporta**. Variante de flexiones inclinadas; ya entran las flexiones abiertas.
- C0418 «Leg-Over Floor Press» → **No aporta**. Variante rara de press con kettlebell.
- C0502 «One-Arm Flat Bench Dumbbell Flye» → **No aporta**. Aperturas a una mano: aportan poco frente a las de la app.
- C0550 «Plyo Kettlebell Pushups» → **No aporta**. Cubierto por las flexiones pliométricas de la app.
- C0575 «Pushups (Close and Wide Hand Positions)» → **No aporta**. Mezcla dos variantes que ya están.
- C0756 «Standing Cable Chest Press» → **No aporta**. Es el press en polea que ya tiene la app.
- C0865 «Wide-Grip Decline Barbell Bench Press» → **No aporta**. Variante del press declinado de la app.
- C0866 «Wide-Grip Decline Barbell Pullover» → **No aporta**. Pullover declinado con agarre abierto: raro y exigente para el hombro.
- C0895 «Suspended Self-assisted Chest Dip» → **No aporta**. Fondos asistidos en TRX: la app ya tiene fondos asistidos en máquina.
- C1145 «Cable Chest Press - Decline» → **No aporta**. Cubierto por el cruce de alto a bajo de la app.
- C1382 «High-Incline Smith Machine Press» → **No aporta**. Cubierto por el press inclinado en Smith de la app.
- C1677 «Seated Cable chest fly» → **No aporta**. Es el pec deck o el cruce de poleas con otro nombre.
- C1734 «Side to Side Push Ups» → **No aporta**. Cubierto por las flexiones archer de la app.
- C1887 «Weighted push-ups» → **No aporta**. La app ya crea sola las flexiones con lastre.
