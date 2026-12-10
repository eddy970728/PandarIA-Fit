# Lote 3 · Hombros — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 3 · Hombros»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
press_hombro_polea|Press de hombros en polea|empuje_v|pol|hombros|triceps|c|1|p|Entre dos poleas bajas, sentado o de pie; empuja los agarres hacia arriba sin arquear la zona lumbar.
kb_press_doble|Press con dos kettlebells|empuje_v|kb|hombros|triceps,abdomen|c|2|p|Una kettlebell en cada mano apoyada en el antebrazo; empuja las dos a la vez con glúteos y abdomen apretados.
protraccion_inclinada|Protracción escapular en banco inclinado|elevacion|man+ban|hombros|pecho|a|1|p|Brazos estirados hacia el techo; sin doblar los codos, separa los hombros del banco empujando las mancuernas un poco más arriba.
press_militar_sentado|Press militar sentado con barra|empuje_v|bar+ban|hombros|triceps|c|2|p|Banco con respaldo vertical; baja la barra por delante de la cara hasta la clavícula y súbela en línea recta.
volante_disco|Volante con disco|elevacion|bar|hombros|antebrazos|a|1|r|Disco al frente a la altura de los hombros con los brazos casi estirados; gíralo a un lado y al otro como un volante.
press_hombro_man_unilateral|Press de hombro con una mancuerna|empuje_v|man|hombros|triceps,abdomen|c|2|p|Un brazo cada vez y el otro relajado; aprieta el abdomen para no inclinarte hacia el lado contrario.
elevacion_scaption|Elevación en plano escapular (scaption)|elevacion|man|hombros|trapecio|a|1|p|Pulgares hacia arriba y brazos a medio camino entre el frente y el lado; sube hasta la altura de los hombros.
elev_lateral_unilateral|Elevación lateral a una mano|elevacion|man|hombros||a|1|p|Agárrate a un soporte con la mano libre y sube la mancuerna hacia el lado hasta la altura del hombro.
press_hombro_banda|Press de hombros con banda|empuje_v|bnd|hombros|triceps|c|1|r|Pisa la banda con los dos pies y empuja las manos hacia arriba desde los hombros sin arquear la espalda.
press_hombro_neutro|Press de hombros con mancuernas y agarre neutro|empuje_v|man|hombros|triceps|c|1|p|Palmas enfrentadas y codos por delante del cuerpo; suele ser más cómodo para los hombros.
kb_clean_press|Cargada y press con kettlebell|empuje_v|kb|hombros|gluteos,triceps,abdomen|c|2|p|Lleva la kettlebell al hombro con una cargada suave y, sin impulso de piernas, empújala hasta estirar el brazo.
pike_pushup_elevado|Flexiones en pica con pies elevados|empuje_v|pc+caj|hombros|triceps,trapecio|c|3|r|Pies sobre un cajón y cadera alta; baja la cabeza hacia el suelo entre las manos. Es el paso previo a las flexiones de pino.
```
## 2. Inglés: nombres (`id|Name`)
```
press_hombro_polea|Cable shoulder press
kb_press_doble|Double kettlebell press
protraccion_inclinada|Incline scapular protraction
press_militar_sentado|Seated barbell overhead press
volante_disco|Plate car drivers
press_hombro_man_unilateral|Single-arm dumbbell shoulder press
elevacion_scaption|Dumbbell scaption
elev_lateral_unilateral|Single-arm lateral raise
press_hombro_banda|Band shoulder press
press_hombro_neutro|Neutral-grip dumbbell shoulder press
kb_clean_press|Kettlebell clean and press
pike_pushup_elevado|Elevated pike push-ups
```
## 3. Inglés: consejos (`id|Tip`)
```
press_hombro_polea|Between two low pulleys, seated or standing; press the handles up without arching your lower back.
kb_press_doble|A kettlebell in each hand resting on your forearm; press both at once with glutes and core tight.
protraccion_inclinada|Arms straight up; without bending your elbows, lift your shoulders off the bench by pushing the dumbbells a little higher.
press_militar_sentado|Bench with an upright backrest; lower the bar in front of your face to your collarbone and press it straight up.
volante_disco|Plate in front at shoulder height with arms nearly straight; turn it side to side like a steering wheel.
press_hombro_man_unilateral|One arm at a time with the other relaxed; brace your core so you don't lean to the opposite side.
elevacion_scaption|Thumbs up and arms halfway between the front and the side; raise them to shoulder height.
elev_lateral_unilateral|Hold a support with your free hand and raise the dumbbell out to the side up to shoulder height.
press_hombro_banda|Stand on the band with both feet and press your hands up from your shoulders without arching your back.
press_hombro_neutro|Palms facing each other and elbows in front of your body; usually easier on the shoulders.
kb_clean_press|Bring the kettlebell to your shoulder with a smooth clean, then press it overhead without using your legs.
pike_pushup_elevado|Feet on a box and hips high; lower your head toward the floor between your hands. It's the step before handstand push-ups.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
press_hombro_polea|Desenvolvimento na polia|Entre duas polias baixas, sentado ou em pé; empurre as pegadas para cima sem arquear a lombar.
kb_press_doble|Desenvolvimento com duas kettlebells|Uma kettlebell em cada mão apoiada no antebraço; empurre as duas ao mesmo tempo com glúteos e abdômen contraídos.
protraccion_inclinada|Protração escapular no banco inclinado|Braços estendidos para o teto; sem dobrar os cotovelos, afaste os ombros do banco empurrando os halteres um pouco mais para cima.
press_militar_sentado|Desenvolvimento sentado com barra|Banco com encosto vertical; desça a barra pela frente do rosto até a clavícula e suba em linha reta.
volante_disco|Volante com anilha|Anilha à frente na altura dos ombros com os braços quase estendidos; gire para um lado e para o outro como um volante.
press_hombro_man_unilateral|Desenvolvimento unilateral com halter|Um braço de cada vez e o outro relaxado; contraia o abdômen para não inclinar para o lado oposto.
elevacion_scaption|Elevação no plano escapular (scaption)|Polegares para cima e braços entre a frente e o lado; suba até a altura dos ombros.
elev_lateral_unilateral|Elevação lateral unilateral|Segure um apoio com a mão livre e suba o halter para o lado até a altura do ombro.
press_hombro_banda|Desenvolvimento com elástico|Pise no elástico com os dois pés e empurre as mãos para cima a partir dos ombros sem arquear as costas.
press_hombro_neutro|Desenvolvimento com halteres e pegada neutra|Palmas voltadas uma para a outra e cotovelos à frente do corpo; costuma ser mais confortável para os ombros.
kb_clean_press|Arremesso e desenvolvimento com kettlebell|Leve a kettlebell ao ombro com um arremesso suave e, sem impulso das pernas, empurre até esticar o braço.
pike_pushup_elevado|Flexões em pique com pés elevados|Pés sobre um caixote e quadril alto; desça a cabeça em direção ao chão entre as mãos. É o passo antes da flexão de parada de mão.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
press_hombro_polea:'ohp', kb_press_doble:'ohp', protraccion_inclinada:'bench_db', press_militar_sentado:'ohp', volante_disco:'front_raise', press_hombro_man_unilateral:'ohp_one', elevacion_scaption:'lat_raise', elev_lateral_unilateral:'lat_raise', press_hombro_banda:'ohp', press_hombro_neutro:'ohp', kb_clean_press:'kb_clean', pike_pushup_elevado:'pike'
```
Animación propia recomendable más adelante: protraccion_inclinada.

## 6. Técnica

`TEC_EX_ID`: pike_pushup_elevado:'pica'

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **protraccion_inclinada** — pasos: 1) Túmbate en un banco inclinado con una mancuerna en cada mano y los brazos estirados hacia el techo. 2) Sin doblar los codos, empuja las mancuernas hacia arriba separando los hombros del banco. 3) Aguanta un segundo arriba. 4) Baja los hombros despacio hasta apoyarlos otra vez. · errores: Doblar los codos y convertirlo en un press. Usar demasiado peso. Encoger los hombros hacia las orejas.
- **volante_disco** — pasos: 1) De pie, sujeta un disco por los lados con las dos manos. 2) Súbelo al frente hasta la altura de los hombros con los brazos casi estirados. 3) Gíralo hacia un lado y hacia el otro como si condujeras. 4) Mantén el disco a la misma altura durante toda la serie. · errores: Dejar caer los brazos. Girar el tronco en vez del disco. Usar un disco tan pesado que no puedes mantenerlo arriba.
- **elevacion_scaption** — pasos: 1) De pie con una mancuerna ligera en cada mano y los pulgares hacia arriba. 2) Coloca los brazos unos 30° por delante del costado, en forma de V. 3) Sube hasta la altura de los hombros con los codos casi rectos. 4) Baja despacio. · errores: Encoger los hombros. Subir por encima de los hombros con peso. Balancear el cuerpo.
- **kb_clean_press** — pasos: 1) Kettlebell entre los pies; bisagra de cadera con la espalda recta. 2) Haz una cargada: la pesa sube pegada al cuerpo y rueda hasta apoyarse en el antebrazo. 3) Desde el hombro, empújala hacia arriba hasta estirar el brazo, sin flexionar las rodillas. 4) Bájala al hombro y luego entre las piernas con control. · errores: Golpearte el antebrazo en la cargada. Arquear la zona lumbar al empujar. Usar las piernas en el press.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.hombro.ex` += 'kb_press_doble', 'press_militar_sentado', 'kb_clean_press', 'pike_pushup_elevado'
- `INJURIES.muneca.ex` += 'pike_pushup_elevado'

## 8. Fuentes por ejercicio

- press_hombro_polea ← C0132 «Cable Shoulder Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Cable_Shoulder_Press) · licencia/uso: Dudosa (no copiar texto)
- kb_press_doble ← C0840 «Two-Arm Kettlebell Military Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Two-Arm_Kettlebell_Military_Press) · licencia/uso: Dudosa (no copiar texto)
- protraccion_inclinada ← C0230 «Dumbbell Incline Shoulder Raise» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Dumbbell_Incline_Shoulder_Raise) · licencia/uso: Dudosa (no copiar texto)
- press_militar_sentado ← C0059 «Barbell Shoulder Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Barbell_Shoulder_Press) · licencia/uso: Dudosa (no copiar texto)
- volante_disco ← C0144 «Car Drivers» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Car_Drivers) · licencia/uso: Dudosa (no copiar texto)
- press_hombro_man_unilateral ← C0236 «Dumbbell One-Arm Shoulder Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Dumbbell_One-Arm_Shoulder_Press) · licencia/uso: Dudosa (no copiar texto)
- elevacion_scaption ← C0242 «Dumbbell Scaption» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Dumbbell_Scaption) · licencia/uso: Dudosa (no copiar texto)
- elev_lateral_unilateral ← C0522 «One-Arm Side Laterals» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One-Arm_Side_Laterals) · licencia/uso: Dudosa (no copiar texto)
- press_hombro_banda ← C0665 «Shoulder Press - With Bands» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Shoulder_Press_-_With_Bands) · licencia/uso: Dudosa (no copiar texto)
- press_hombro_neutro ← C0786 «Standing Palms-In Dumbbell Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Standing_Palms-In_Dumbbell_Press) · licencia/uso: Dudosa (no copiar texto)
- kb_clean_press ← C0889 «Kettlebell Clean and Press» · ExRx.net · https://exrx.net/Lists/KettlebellExercises · licencia/uso: Propietaria (no copiar texto)
- pike_pushup_elevado ← C0938 «Elevated Pike Press» · ExRx.net · https://exrx.net/Lists/ExList/BackWt (y listas ThighWt, WaistWt, ArmWt) · licencia/uso: Propietaria (no copiar texto)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0750 «Standing Barbell Press Behind Neck» → **⚠ No recomendado**. Press tras nuca: lleva el hombro al límite de rotación con carga; el press militar trabaja lo mismo con menos riesgo.
- C0106 «Bradford/Rocky Presses» → **⚠ No recomendado**. Press Bradford: alterna delante y detrás de la nuca; la parte tras nuca tiene el mismo riesgo.
- C0755 «Standing Bradford Press» → **⚠ No recomendado**. Press Bradford de pie: igual que el anterior.
- C0568 «Push Press - Behind the Neck» → **⚠ No recomendado**. Push press tras nuca: mismo riesgo que el press tras nuca, con más carga.
- C0762 «Standing Dumbbell Press» → **Ya en app**. press_hombro_man (sentado o de pie).
- C0748 «Standing Alternating Dumbbell Press» → **Ya en app**. variante alterna de press_hombro_man.
- C0661 «See-Saw Press (Alternating Side Press)» → **Ya en app**. press alterno: variante de press_hombro_man.
- C0014 «Alternating Cable Shoulder Press» → **Absorbido**. Versión alterna del press en polea (press_hombro_polea).
- C0633 «Seated Cable Shoulder Press» → **Absorbido**. Versión sentada del press en polea (press_hombro_polea).
- C0018 «Alternating Kettlebell Press» → **Absorbido**. Versión alterna del press con dos kettlebells.
- C0626 «Seated Barbell Military Press» → **Absorbido**. Igual que C0059 (press_militar_sentado).
- C0785 «Standing Palm-In One-Arm Dumbbell Press» → **Absorbido**. Variante del press a una mano (press_hombro_man_unilateral).
- C0054 «Barbell Incline Shoulder Raise» → **Absorbido**. Igual que la protracción en banco inclinado, con barra.
- C0704 «Smith Incline Shoulder Raise» → **Absorbido**. Igual que la protracción en banco inclinado, en Smith.
- C0031 «Back Flyes - With Bands» → **Lote 4**. Deltoide posterior.
- C0056 «Barbell Rear Delt Row» → **Lote 4**. Deltoide posterior.
- C0078 «Bent Over Dumbbell Rear Delt Raise With Head On Bench» → **Lote 4**. Deltoide posterior.
- C0079 «Bent Over Low-Pulley Side Lateral» → **Lote 4**. Deltoide posterior.
- C0128 «Cable Rope Rear-Delt Rows» → **Lote 4**. Deltoide posterior.
- C0232 «Dumbbell Lying One-Arm Rear Lateral Raise» → **Lote 4**. Deltoide posterior.
- C0234 «Dumbbell Lying Rear Lateral Raise» → **Lote 4**. Deltoide posterior.
- C0264 «External Rotation with Band» → **Lote 4**. Manguito rotador.
- C0356 «Internal Rotation with Band» → **Lote 4**. Manguito rotador.
- C0436 «Low Pulley Row To Neck» → **Lote 4**. Deltoide posterior y trapecio.
- C0458 «Lying Rear Delt Raise» → **Lote 4**. Deltoide posterior.
- C0596 «Reverse Flyes With External Rotation» → **Lote 4**. Deltoide posterior y manguito.
- C0629 «Seated Bent-Over Rear Delt Raise» → **Lote 4**. Deltoide posterior.
- C0701 «Sled Reverse Flye» → **Lote 4**. Deltoide posterior (trineo).
- C1065 «Band pull-apart with external rotation» → **Lote 4**. Manguito y escápulas.
- C1083 «Barbell Silverback Shrug» → **Lote 4**. Trapecio.
- C1161 «Cable Shrug-In» → **Lote 4**. Trapecio.
- C1275 «Dumbbell rear delt row» → **Lote 4**. Deltoide posterior.
- C1568 «Perpendicular Unilateral Landmine Row» → **Lote 4**. Deltoide posterior.
- C1702 «Shoulder Dumbbell Pendular Exercise» → **Lote 4**. Manguito (ejercicio pendular).
- C1735 «Side-laying interior rotation» → **Lote 4**. Manguito rotador.
- C1864 «unilateral cross body cable pull down» → **Lote 4**. Deltoide posterior.
- C1878 «Wall Angels» → **Lote 4**. Escápulas.
- C1896 «YTWL Exercise» → **Lote 4**. Escápulas.
- C0163 «Circus Bell» → **Lote 11**. Strongman.
- C0165 «Clean and Jerk» → **Lote 11**. Halterofilia.
- C0166 «Clean and Press» → **Lote 11**. Halterofilia.
- C0187 «Crucifix» → **Lote 11**. Strongman.
- C0214 «Double Kettlebell Jerk» → **Lote 11**. Kettlebell de competición.
- C0215 «Double Kettlebell Push Press» → **Lote 11**. Kettlebell de competición.
- C0216 «Double Kettlebell Snatch» → **Lote 11**. Kettlebell de competición.
- C0369 «Jerk Balance» → **Lote 11**. Halterofilia.
- C0408 «Landmine Linear Jammer» → **Lote 11**. Landmine atlético.
- C0431 «Log Lift» → **Lote 11**. Strongman.
- C0506 «One-Arm Kettlebell Clean and Jerk» → **Lote 11**. Kettlebell de competición.
- C0508 «One-Arm Kettlebell Jerk» → **Lote 11**. Kettlebell de competición.
- C0511 «One-Arm Kettlebell Push Press» → **Lote 11**. Kettlebell de competición.
- C0514 «One-Arm Kettlebell Split Jerk» → **Lote 11**. Kettlebell de competición.
- C0515 «One-Arm Kettlebell Split Snatch» → **Lote 11**. Kettlebell de competición.
- C0580 «Rack Delivery» → **Lote 11**. Halterofilia.
- C0686 «Single-Arm Linear Jammer» → **Lote 11**. Landmine atlético.
- C0698 «Sled Overhead Backward Walk» → **Lote 11**. Trineo.
- C0838 «Two-Arm Kettlebell Clean» → **Lote 11**. Kettlebell de competición.
- C0839 «Two-Arm Kettlebell Jerk» → **Lote 11**. Kettlebell de competición.
- C1232 «Devil’s Press» → **Lote 11**. Devil's press.
- C1377 «High Pull» → **Lote 11**. Halterofilia.
- C1433 «Jerk OL» → **Lote 11**. Halterofilia.
- C1572 «Pin OHP» → **Lote 11**. Técnica de powerlifting.
- C0033 «Backward Medicine Ball Throw» → **Lote 12**. Pliometría con balón.
- C0398 «Kneeling Arm Drill» → **Lote 12**. Técnica de carrera.
- C0585 «Return Push from Stance» → **Lote 12**. Pliometría con balón.
- C0793 «Standing Two-Arm Overhead Throw» → **Lote 12**. Pliometría con balón.
- C0939 «Handstand Press between benches» → **Lote 13**. Calistenia.
- C0942 «Kipping Handstand Push-up» → **Lote 13**. Calistenia con impulso.
- C1593 «Pseudo Planche Push-up» → **Lote 13**. Calistenia (planche).
- C1858 «Tuck planche» → **Lote 13**. Calistenia (planche).
- C0915 «Suspended Jack-knife Pike» → **Lote 7**. Core en TRX.
- C0389 «Kettlebell Thruster» → **Lote 8**. Thruster.
- C0993 «TRX Assisted Cross-over Lunge with Arm Raise» → **Lote 8**. Zancada en TRX.
- C1369 «Head turns» → **Lote 10**. Cuello.
- C1476 «Left neck stretch» → **Lote 10**. Cuello.
- C0153 «Chair Upper Body Stretch» → **Lote 14**. Estiramiento.
- C0254 «Elbow Circles» → **Lote 14**. Movilidad.
- C0616 «Round The World Shoulder Stretch» → **Lote 14**. Estiramiento.
- C0644 «Seated Front Deltoid» → **Lote 14**. Estiramiento.
- C0664 «Shoulder Circles» → **Lote 14**. Movilidad.
- C0666 «Shoulder Raise» → **Lote 14**. Estiramiento.
- C0679 «Side Wrist Pull» → **Lote 14**. Estiramiento.
- C0848 «Upward Stretch» → **Lote 14**. Estiramiento.
- C1137 «Butchers Block Stretch» → **Lote 14**. Estiramiento.
- C1306 «External Rotation Stretch» → **Lote 14**. Estiramiento.
- C1393 «Horizontal Shoulder Flexion Stretch» → **Lote 14**. Estiramiento.
- C1694 «Seated Shoulder Extension Stretch» → **Lote 14**. Estiramiento.
- C1701 «Shoulder dislocates» → **Lote 14**. Movilidad.
- C1760 «Sleeper Stretch» → **Lote 14**. Estiramiento.
- C1791 «Standing Dowel Shoulder press» → **Lote 14**. Movilidad con palo.
- C0015 «Alternating Deltoid Raise» → **No aporta**. Combinación de elevaciones que ya están en la app.
- C0024 «Anti-Gravity Press» → **No aporta**. Press raro tumbado boca abajo; no aporta frente a la app.
- C0131 «Cable Seated Lateral Raise» → **No aporta**. Variante sentada de las elevaciones laterales en polea de la app.
- C0238 «Dumbbell One-Arm Upright Row» → **No aporta**. Remo al mentón a una mano: variante del de la app y exigente para el hombro.
- C0715 «Smith Machine One-Arm Upright Row» → **No aporta**. Igual que el anterior, en Smith.
- C0240 «Dumbbell Raise» → **No aporta**. Elevación poco definida en la fuente.
- C0681 «Single Dumbbell Raise» → **No aporta**. Cubierto por la elevación frontal con disco de la app.
- C0293 «Front Incline Dumbbell Raise» → **No aporta**. Variante de las elevaciones frontales de la app.
- C0299 «Front Two-Dumbbell Raise» → **No aporta**. Son las elevaciones frontales de la app.
- C0359 «Iron Cross» → **No aporta**. Combinación de elevaciones con sentadilla.
- C0375 «Kettlebell Arnold Press» → **No aporta**. Es el press Arnold de la app con kettlebell.
- C0379 «Kettlebell Halo with Overhead Extension» → **No aporta**. Cubierto por el halo con kettlebell de la app.
- C0384 «Kettlebell Pirate Ships» → **No aporta**. Ejercicio de kettlebell muy raro.
- C0386 «Kettlebell Seated Press» → **No aporta**. Variante sentada del press con kettlebell de la app.
- C0387 «Kettlebell Seesaw Press» → **No aporta**. Press alterno con kettlebells: variante del de la app.
- C0504 «One-Arm Incline Lateral Raise» → **No aporta**. Cubierto por la elevación lateral tumbado de la app.
- C0509 «One-Arm Kettlebell Military Press To The Side» → **No aporta**. Variante rara del press con kettlebell.
- C0510 «One-Arm Kettlebell Para Press» → **No aporta**. Variante rara del press con kettlebell.
- C0556 «Power Partials» → **No aporta**. Repeticiones parciales: técnica, no ejercicio.
- C0658 «Seated Side Lateral Raise» → **No aporta**. Variante sentada de las elevaciones laterales.
- C0672 «Side Laterals to Front Raise» → **No aporta**. Combina elevación lateral y frontal, que ya están.
- C0764 «Standing Dumbbell Straight-Arm Front Delt Raise Above Head» → **No aporta**. Elevación frontal hasta arriba: poco aporte y exigente para el hombro.
- C0768 «Standing Front Barbell Raise Over Head» → **No aporta**. Igual que el anterior, con barra.
- C0802 «Straight Raises on Incline Bench» → **No aporta**. Variante rara de elevación en banco inclinado.
- C1033 «45° lateral raises» → **No aporta**. Variante de las elevaciones laterales.
- C1093 «Behind the Back Cable Lateral Raise» → **No aporta**. Variante de las elevaciones laterales en polea.
- C1250 «Dumbbell Bradford press» → **No aporta**. Press Bradford con mancuernas: variante sin interés frente a la app.
- C1381 «High-Cable Lateral Raise» → **No aporta**. Variante de las elevaciones laterales en polea.
- C1531 «Military Press mit SZ-Bar» → **No aporta**. Es el press militar de la app con barra Z.
- C1803 «Straight Bar Cable Front Raise» → **No aporta**. Es la elevación frontal en polea de la app.
