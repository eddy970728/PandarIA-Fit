# Lote 7 · Core — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 7 · Core»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
abdominal_completo|Abdominal completo (sit-up)|core|est|abdomen||a|1|r|Pies apoyados y manos junto a las sienes sin tirar del cuello; sube el tronco entero hasta quedar sentado y baja despacio.
toques_talon|Toques de talón|core|est|oblicuos|abdomen|a|1|r|Boca arriba con las rodillas flexionadas y los hombros un poco despegados; inclínate a cada lado para tocar el talón.
crunch_oblicuo|Crunch oblicuo|core|est|oblicuos|abdomen|a|1|r|Boca arriba con un tobillo sobre la rodilla contraria; sube el hombro hacia esa rodilla girando el tronco, sin tirar del cuello.
kb_molino|Molino con kettlebell|core|kb|oblicuos|hombros,gluteos|c|2|p|Kettlebell arriba con el brazo estirado y la mirada en ella; inclínate llevando la cadera atrás hasta tocar el pie con la otra mano.
fitball_recogimiento|Recogimiento de rodillas en fitball|core|fit|abdomen|hombros|a|2|r|En plancha alta con las espinillas sobre la pelota; lleva las rodillas al pecho rodándola y vuelve a estirar sin hundir la cadera.
recogimiento_sentado|Recogimiento de piernas sentado|core|ban|abdomen||a|1|r|Sentado en el borde del banco y algo echado atrás; lleva las rodillas al pecho y estíralas sin tocar el suelo.
kb_figura_8|Figura 8 con kettlebell|core|kb|oblicuos|abdomen,gluteos|c|2|r|En semisentadilla con la espalda recta, pasa la kettlebell entre las piernas de una mano a la otra dibujando un ocho.
navaja_lateral|Navaja lateral|core|est|oblicuos|abductores|a|1|r|Tumbado de lado con la mano detrás de la cabeza; sube a la vez el tronco y la pierna de arriba para juntarlos.
caminata_arana|Gateo de araña|cardio|pc|abdomen|hombros,cuadriceps|c|2|r|En posición de flexión, avanza llevando cada rodilla hacia el codo del mismo lado con el cuerpo bajo.
vacio_abdominal|Vacío abdominal|core|est|abdomen||a|1|t|Suelta todo el aire y mete el ombligo hacia la columna; aguanta unos segundos y luego respira con normalidad.
caida_trx|Caída en TRX (rollout)|core|trx|abdomen|hombros,dorsales|a|2|r|De pie e inclinado hacia delante con los brazos estirados; llévalos por encima de la cabeza dejando caer el cuerpo recto y vuelve.
rodillas_pecho_trx|Rodillas al pecho en TRX|core|trx|abdomen|hombros|a|2|r|Pies en las cunas y en plancha alta; lleva las rodillas al pecho sin subir la cadera y vuelve a estirar.
pica_trx|Pica en TRX|core|trx|abdomen|hombros|a|3|r|Pies en las cunas y piernas estiradas; sube la cadera hacia el techo formando una V invertida y baja despacio.
arrastre_plancha|Arrastre de mancuerna en plancha|core|man|abdomen|oblicuos,hombros|c|2|r|En plancha alta con una mancuerna al lado; arrástrala por debajo del cuerpo con la mano contraria sin girar la cadera.
plancha_alta|Plancha alta|core|pc|abdomen|hombros,pecho|a|1|t|Como arriba de una flexión: manos bajo los hombros y el cuerpo recto de la cabeza a los talones.
plancha_lateral_dinamica|Plancha lateral con bajadas de cadera|core|est|oblicuos|abdomen|a|2|r|En plancha lateral sobre el antebrazo, baja la cadera casi hasta el suelo y súbela por encima de la línea del cuerpo.
plancha_jacks|Plancha con saltos (plank jacks)|cardio|pc|abdomen|hombros,cardio|c|1|r|En plancha alta, abre y cierra los pies de un pequeño salto sin que la cadera suba ni baje.
plancha_arriba_abajo|Plancha arriba y abajo|core|pc|abdomen|triceps,hombros|c|2|r|De plancha sobre antebrazos a plancha alta subiendo un brazo y luego el otro; baja igual, alternando el brazo que empieza.
plancha_inversa|Plancha inversa|core|est|gluteos|isquios,hombros,abdomen|a|1|t|Sentado con las manos detrás y los dedos hacia los pies; sube la cadera hasta que el cuerpo quede recto y aguanta.
crunch_lateral_pie|Crunch lateral de pie|core|pc|oblicuos||a|1|r|De pie con las manos tras la cabeza; sube una rodilla hacia el codo del mismo lado inclinando el tronco. Cambia de lado.
```
## 2. Inglés: nombres (`id|Name`)
```
abdominal_completo|Sit-up
toques_talon|Alternating heel touches
crunch_oblicuo|Oblique crunch
kb_molino|Kettlebell windmill
fitball_recogimiento|Stability ball knee tuck
recogimiento_sentado|Seated knee tucks
kb_figura_8|Kettlebell figure 8
navaja_lateral|Side jackknife
caminata_arana|Spider crawl
vacio_abdominal|Stomach vacuum
caida_trx|TRX fallout
rodillas_pecho_trx|TRX knee tuck
pica_trx|TRX pike
arrastre_plancha|Plank pull-through
plancha_alta|High plank
plancha_lateral_dinamica|Side plank hip dips
plancha_jacks|Plank jacks
plancha_arriba_abajo|Plank up-downs
plancha_inversa|Reverse plank
crunch_lateral_pie|Standing side crunch
```
## 3. Inglés: consejos (`id|Tip`)
```
abdominal_completo|Feet flat and hands by your temples without pulling your neck; sit all the way up and lower slowly.
toques_talon|On your back with knees bent and shoulders slightly lifted; side-bend to touch each heel.
crunch_oblicuo|On your back with one ankle over the opposite knee; bring your shoulder toward that knee by twisting, without pulling your neck.
kb_molino|Kettlebell overhead with your arm locked and eyes on it; hinge to the side, pushing your hip back, until your other hand reaches your foot.
fitball_recogimiento|In a high plank with your shins on the ball; roll it in by pulling your knees to your chest, then extend without dropping your hips.
recogimiento_sentado|Sitting on the edge of the bench, leaning back slightly; pull your knees to your chest and extend them without touching the floor.
kb_figura_8|In a half squat with a flat back, pass the kettlebell between your legs from hand to hand in a figure eight.
navaja_lateral|Lying on your side with your hand behind your head; lift your torso and top leg at the same time to bring them together.
caminata_arana|From a push-up position, crawl forward bringing each knee to the elbow on the same side, staying low.
vacio_abdominal|Breathe all the air out and pull your belly button toward your spine; hold a few seconds, then breathe normally.
caida_trx|Standing and leaning forward with arms straight; take them overhead as your straight body falls forward, then pull back.
rodillas_pecho_trx|Feet in the cradles in a high plank; pull your knees to your chest without lifting your hips, then extend.
pica_trx|Feet in the cradles with legs straight; lift your hips to the ceiling into an inverted V, then lower slowly.
arrastre_plancha|In a high plank with a dumbbell beside you; drag it under your body with the opposite hand without rotating your hips.
plancha_alta|Like the top of a push-up: hands under your shoulders and your body straight from head to heels.
plancha_lateral_dinamica|In a forearm side plank, lower your hip almost to the floor and lift it above your body line.
plancha_jacks|In a high plank, jump your feet apart and together without letting your hips rise or sag.
plancha_arriba_abajo|Go from forearm plank to high plank one arm at a time, then back down, alternating the leading arm.
plancha_inversa|Seated with hands behind you, fingers toward your feet; lift your hips until your body is straight and hold.
crunch_lateral_pie|Standing with hands behind your head; lift one knee toward the elbow on the same side by bending sideways. Switch sides.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
abdominal_completo|Abdominal completo|Pés apoiados e mãos junto às têmporas sem puxar o pescoço; suba o tronco inteiro até sentar e desça devagar.
toques_talon|Toques no calcanhar|Deitado com os joelhos flexionados e os ombros levemente elevados; incline para cada lado para tocar o calcanhar.
crunch_oblicuo|Abdominal oblíquo|Deitado com um tornozelo sobre o joelho oposto; leve o ombro em direção a esse joelho girando o tronco, sem puxar o pescoço.
kb_molino|Moinho com kettlebell|Kettlebell acima com o braço estendido e o olhar nela; incline levando o quadril para trás até a outra mão tocar o pé.
fitball_recogimiento|Recolhimento de joelhos na bola suíça|Em prancha alta com as canelas na bola; role-a trazendo os joelhos ao peito e volte a estender sem afundar o quadril.
recogimiento_sentado|Recolhimento de pernas sentado|Sentado na beira do banco e levemente inclinado para trás; leve os joelhos ao peito e estenda sem tocar o chão.
kb_figura_8|Figura 8 com kettlebell|Em meio agachamento com as costas retas, passe a kettlebell entre as pernas de uma mão para a outra desenhando um oito.
navaja_lateral|Canivete lateral|Deitado de lado com a mão atrás da cabeça; suba ao mesmo tempo o tronco e a perna de cima para juntá-los.
caminata_arana|Engatinhar de aranha|Na posição de flexão, avance levando cada joelho em direção ao cotovelo do mesmo lado com o corpo baixo.
vacio_abdominal|Vácuo abdominal|Solte todo o ar e puxe o umbigo em direção à coluna; segure alguns segundos e depois respire normalmente.
caida_trx|Rollout no TRX|Em pé e inclinado para a frente com os braços estendidos; leve-os acima da cabeça deixando o corpo reto cair e volte.
rodillas_pecho_trx|Joelhos ao peito no TRX|Pés nos apoios e em prancha alta; leve os joelhos ao peito sem subir o quadril e volte a estender.
pica_trx|Canivete no TRX|Pés nos apoios e pernas estendidas; suba o quadril em direção ao teto formando um V invertido e desça devagar.
arrastre_plancha|Arrasto de halter na prancha|Em prancha alta com um halter ao lado; arraste-o por baixo do corpo com a mão oposta sem girar o quadril.
plancha_alta|Prancha alta|Como no alto de uma flexão: mãos sob os ombros e o corpo reto da cabeça aos calcanhares.
plancha_lateral_dinamica|Prancha lateral com descida do quadril|Em prancha lateral no antebraço, desça o quadril quase até o chão e suba acima da linha do corpo.
plancha_jacks|Prancha com saltos (plank jacks)|Em prancha alta, abra e feche os pés com um pequeno salto sem deixar o quadril subir ou descer.
plancha_arriba_abajo|Prancha sobe e desce|Passe da prancha no antebraço para a prancha alta subindo um braço e depois o outro; desça igual, alternando o braço.
plancha_inversa|Prancha invertida|Sentado com as mãos atrás e os dedos para os pés; suba o quadril até o corpo ficar reto e segure.
crunch_lateral_pie|Abdominal lateral em pé|Em pé com as mãos atrás da cabeça; suba um joelho em direção ao cotovelo do mesmo lado inclinando o tronco. Troque de lado.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
abdominal_completo:'crunch', toques_talon:'crunch', crunch_oblicuo:'crunch_bike', kb_molino:'kb_turkish', fitball_recogimiento:'climbers', recogimiento_sentado:'vup', kb_figura_8:'kb_swing', navaja_lateral:'side_leg', caminata_arana:'bear', vacio_abdominal:'mobility', caida_trx:'ab_wheel', rodillas_pecho_trx:'climbers', pica_trx:'pike', arrastre_plancha:'plank_tap', plancha_alta:'plank', plancha_lateral_dinamica:'side_plank', plancha_jacks:'plank', plancha_arriba_abajo:'plank_tap', plancha_inversa:'bridge', crunch_lateral_pie:'march'
```
Animación propia recomendable más adelante: kb_molino, kb_figura_8, vacio_abdominal.

## 6. Técnica

`TEC_EX_ID`: caminata_arana:'oso', arrastre_plancha:'renegado'

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **kb_molino** — pasos: 1) Kettlebell arriba con el brazo estirado; pies algo más abiertos que la cadera y girados hacia el lado contrario. 2) Mira la kettlebell todo el tiempo. 3) Empuja la cadera hacia el lado de la pesa y baja el tronco hasta tocar el pie con la mano libre. 4) Sube despacio manteniendo el brazo vertical. · errores: Doblar el codo de arriba. Girar el tronco en lugar de llevar la cadera atrás. Bajar más de lo que permite la cadera.
- **kb_figura_8** — pasos: 1) Pies algo más abiertos que los hombros, rodillas flexionadas y espalda recta. 2) Pasa la kettlebell por detrás de una pierna a la otra mano. 3) Llévala por delante y pásala por detrás de la otra pierna. 4) Sigue dibujando un ocho sin redondear la espalda. · errores: Redondear la zona lumbar. Ir tan rápido que la pesa balancea. Estirar las piernas.
- **vacio_abdominal** — pasos: 1) De pie, a cuatro patas o tumbado, con la espalda neutra. 2) Suelta todo el aire. 3) Mete el ombligo hacia la columna todo lo que puedas. 4) Aguanta unos segundos sin forzar y vuelve a respirar con calma. · errores: Aguantar demasiado tiempo. Encorvar la espalda. Hacerlo con el estómago lleno.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.lumbar.ex` += 'abdominal_completo', 'kb_molino', 'kb_figura_8', 'caida_trx'
- `INJURIES.cuello.ex` += 'abdominal_completo', 'crunch_oblicuo'
- `INJURIES.hombro.ex` += 'kb_molino', 'caida_trx', 'pica_trx', 'plancha_inversa'
- `INJURIES.muneca.ex` += 'fitball_recogimiento', 'caminata_arana', 'rodillas_pecho_trx', 'pica_trx', 'arrastre_plancha', 'plancha_alta', 'plancha_jacks', 'plancha_arriba_abajo', 'plancha_inversa'
- `INJURIES.codo.ex` += 'plancha_arriba_abajo'
- `HIGH_IMPACT` += 'plancha_jacks' (ya quedan fuera en embarazo por esta lista)
- `EMB_EVITA` += 'abdominal_completo', 'toques_talon', 'crunch_oblicuo', 'fitball_recogimiento', 'recogimiento_sentado', 'vacio_abdominal', 'caida_trx', 'rodillas_pecho_trx', 'pica_trx' (press tumbado en banco o en el suelo, o abdominal intenso: regla ACOG 2020 de la app)

## 8. Fuentes por ejercicio

- abdominal_completo ← C0695 «Sit-Up» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Sit-Up) · licencia/uso: Dudosa (no copiar texto)
- toques_talon ← C0011 «Alternate Heel Touchers» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Alternate_Heel_Touchers) · licencia/uso: Dudosa (no copiar texto)
- crunch_oblicuo ← C0485 «Oblique Crunches - On The Floor» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Oblique_Crunches_-_On_The_Floor) · licencia/uso: Dudosa (no copiar texto)
- kb_molino ← C0392 «Kettlebell Windmill» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Kettlebell_Windmill) · licencia/uso: Dudosa (no copiar texto)
- fitball_recogimiento ← C0261 «Exercise Ball Pull-In» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Exercise_Ball_Pull-In) · licencia/uso: Dudosa (no copiar texto)
- recogimiento_sentado ← C0651 «Seated Leg Tucks» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Seated_Leg_Tucks) · licencia/uso: Dudosa (no copiar texto)
- kb_figura_8 ← C0377 «Kettlebell Figure 8» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Kettlebell_Figure_8) · licencia/uso: Dudosa (no copiar texto)
- navaja_lateral ← C0670 «Side Jackknife» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Side_Jackknife) · licencia/uso: Dudosa (no copiar texto)
- caminata_arana ← C0733 «Spider Crawl» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Spider_Crawl) · licencia/uso: Dudosa (no copiar texto)
- vacio_abdominal ← C0800 «Stomach Vacuum» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Stomach_Vacuum) · licencia/uso: Dudosa (no copiar texto)
- caida_trx ← C0813 «Suspended Fallout» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Suspended_Fallout) · licencia/uso: Dudosa (no copiar texto)
- rodillas_pecho_trx ← C0914 «Suspended Jack-knife» · ExRx.net · https://exrx.net/Kinesiology/ScalingCalisthenics · licencia/uso: Propietaria (no copiar texto)
- pica_trx ← C0915 «Suspended Jack-knife Pike» · ExRx.net · https://exrx.net/Kinesiology/ScalingCalisthenics · licencia/uso: Propietaria (no copiar texto)
- arrastre_plancha ← C1091 «Bear crawl pull through» · wger.de · https://wger.de/en/exercise/1687/view · licencia/uso: CC-BY-SA 4 · autor: meldun (atribución obligatoria)
- plancha_alta ← C1376 «High plank» · wger.de · https://wger.de/en/exercise/1001/view · licencia/uso: CC-BY-SA 4 · autor: s/d (atribución obligatoria)
- plancha_lateral_dinamica ← C1576 «Planche de cote dynamique» · wger.de · https://wger.de/en/exercise/1288/view · licencia/uso: CC-BY-SA 4 · autor: painDpice (atribución obligatoria)
- plancha_jacks ← C1579 «Plank Jacks» · wger.de · https://wger.de/en/exercise/1489/view · licencia/uso: CC-BY-SA 4 · autor: jayninja (atribución obligatoria)
- plancha_arriba_abajo ← C1583 «Plank-to-Elbow Extension» · wger.de · https://wger.de/en/exercise/1406/view · licencia/uso: CC-BY-SA 4 · autor: clafal (atribución obligatoria)
- plancha_inversa ← C1643 «Reverse Plank» · wger.de · https://wger.de/en/exercise/500/view · licencia/uso: CC-BY-SA 4 · autor: spacetowaste (atribución obligatoria)
- crunch_lateral_pie ← C1796 «Standing Side Crunches» · wger.de · https://wger.de/en/exercise/1426/view · licencia/uso: CC-BY-SA 4 · autor: hpmbala@gmail.com (atribución obligatoria)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0934 «Rear Bridge» → **⚠ No recomendado**. Puente sobre la cabeza (de luchador): carga directa sobre el cuello.
- C0001 «3/4 Sit-Up» → **Absorbido**. Variante del abdominal completo.
- C0484 «Oblique Crunches» → **Absorbido**. Crunch oblicuo.
- C0185 «Cross-Body Crunch» → **Absorbido**. Crunch oblicuo.
- C0255 «Elbow to Knee» → **Absorbido**. Crunch oblicuo.
- C0007 «Advanced Kettlebell Windmill» → **Absorbido**. Molino con kettlebell.
- C0217 «Double Kettlebell Windmill» → **Absorbido**. Molino con kettlebell.
- C0642 «Seated Flat Bench Leg Pull-In» → **Absorbido**. Recogimiento sentado.
- C0383 «Kettlebell Pass Between The Legs» → **Absorbido**. Figura 8 con kettlebell.
- C0815 «Suspended Reverse Crunch» → **Absorbido**. Rodillas al pecho en TRX.
- C0087 «Bent-Knee Hip Raise» → **Ya en app**. crunch_inverso.
- C0198 «Decline Crunch» → **Ya en app**. crunch_declinado.
- C0043 «Barbell Ab Rollout - On Knees» → **Ya en app**. rollout_barra de rodillas.
- C0057 «Barbell Rollout from Bench» → **Ya en app**. rollout_barra.
- C0613 «Rope Crunch» → **Ya en app**. crunch_polea.
- C0518 «One-Arm Medicine Ball Slam» → **Ya en app**. balon_suelo a una mano.
- C0623 «Scissor Kick» → **Ya en app**. pil_tijeras.
- C0084 «Bent Press» → **Lote 11**. Levantamiento antiguo de fuerza con kettlebell.
- C0703 «Sledgehammer Swings» → **Lote 11**. Mazo (strongman).
- C0811 «Supine One-Arm Overhead Throw» → **Lote 12**. Lanzamiento de balón.
- C0812 «Supine Two-Arm Overhead Throw» → **Lote 12**. Lanzamiento de balón.
- C1398 «Ice Scream maker» → **Lote 13**. Calistenia.
- C1458 «L-Sit (Foot Supported)» → **Lote 13**. Progresión de L-sit.
- C1801 «Straddle L-Sit» → **Lote 13**. Progresión de L-sit.
- C1857 «Tuck L-sit» → **Lote 13**. Progresión de L-sit.
- C0437 «Lower Back Curl» → **Lote 15**. Movilidad lumbar.
- C1774 «Sphinx» → **Lote 15**. Estiramiento.
- C0530 «Overhead Stretch» → **Lote 14**. Estiramiento.
- C0655 «Seated Overhead Stretch» → **Lote 14**. Estiramiento.
- C0774 «Standing Lateral Stretch» → **Lote 14**. Estiramiento.
- C0826 «Torso Rotation» → **Lote 15**. Movilidad de tronco.
- C0062 «Barbell Side Bend» → **No aporta**. Cubierto por la inclinación lateral de la app.
- C0854 «Weighted Ball Side Bend» → **No aporta**. Cubierto por la inclinación lateral de la app.
- C1719 «Side Bends on Machine» → **No aporta**. Cubierto por la inclinación lateral de la app.
- C0503 «One-Arm High-Pulley Cable Side Bends» → **No aporta**. Cubierto por la inclinación lateral de la app.
- C0097 «Bosu Ball Cable Crunch With Side Bends» → **No aporta**. Combinación rara en bosu.
- C0098 «Bottoms Up» → **No aporta**. Cubierto por el crunch inverso de la app.
- C0109 «Butt-Ups» → **No aporta**. Cubierto por la plancha y la pica en TRX.
- C0121 «Cable Judo Flip» → **No aporta**. Ejercicio de polea raro; cubierto por el leñador y el Pallof.
- C0126 «Cable Reverse Crunch» → **No aporta**. Variante del crunch inverso.
- C0129 «Cable Russian Twists» → **No aporta**. Cubierto por el leñador y el Pallof de la app.
- C0130 «Cable Seated Crunch» → **No aporta**. Variante del crunch en polea.
- C0180 «Cocoons» → **No aporta**. Cubierto por los V-ups y el crunch inverso.
- C0188 «Crunch - Hands Overhead» → **No aporta**. Variante del crunch.
- C0189 «Crunch - Legs On Exercise Ball» → **No aporta**. Variante del crunch.
- C0203 «Decline Oblique Crunch» → **No aporta**. Variante del crunch declinado.
- C0205 «Decline Reverse Crunch» → **No aporta**. Variante del crunch inverso.
- C0274 «Flat Bench Leg Pull-In» → **No aporta**. Cubierto por el crunch inverso.
- C0417 «Leg Pull-In» → **No aporta**. Cubierto por el crunch inverso.
- C0286 «Frog Sit-Ups» → **No aporta**. Variante del abdominal completo.
- C0307 «Gorilla Chin/Crunch» → **No aporta**. Combinación de dominada y crunch.
- C0322 «Hanging Pike» → **No aporta**. Cubierto por toes to bar de la app.
- C0367 «Janda Sit-Up» → **No aporta**. Variante técnica del abdominal completo.
- C0399 «Kneeling Cable Crunch With Alternating Oblique Twists» → **No aporta**. Variante del crunch en polea.
- C0468 «Medicine Ball Full Twist» → **No aporta**. Cubierto por el lanzamiento lateral de la app.
- C0525 «Otis-Up» → **No aporta**. Combinación de abdominal y press.
- C0533 «Pallof Press With Rotation» → **No aporta**. Variante del Pallof de la app.
- C0562 «Press Sit-Up» → **No aporta**. Combinación de abdominal y press.
- C0627 «Seated Barbell Twist» → **No aporta**. Giro con barra: poco aporte.
- C0712 «Smith Machine Hip Raise» → **No aporta**. Ejercicio raro en Smith.
- C0732 «Spell Caster» → **No aporta**. Ejercicio raro con mancuerna.
- C0789 «Standing Rope Crunch» → **No aporta**. Variante del crunch en polea.
- C0825 «Toe Touchers» → **No aporta**. Cubierto por los V-ups.
- C0836 «Tuck Crunch» → **No aporta**. Variante del crunch.
- C0856 «Weighted Crunches» → **No aporta**. La app ya crea sola el crunch con lastre.
- C0860 «Weighted Sit-Ups - With Bands» → **No aporta**. Variante con lastre del abdominal.
- C0871 «Wind Sprints» → **No aporta**. Variante de elevaciones de rodillas.
- C0913 «Suspended Pull Through» → **No aporta**. Ejercicio raro en TRX.
- C0916 «Suspended Twisting Jack-knife» → **No aporta**. Variante de rodillas al pecho en TRX.
- C0917 «Suspended Side Bend» → **No aporta**. Ejercicio raro en TRX.
- C0948 «Cable Push Pull» → **No aporta**. Ejercicio raro en polea.
- C0953 «Broomstick Twist» → **No aporta**. Giro con palo: poco aporte.
- C0954 «Medicine Ball Seated Twist (with partner)» → **No aporta**. Requiere compañero; cubierto por el giro ruso.
- C1141 «Butterfly Sit Up» → **No aporta**. Variante del abdominal completo.
- C1196 «commando pull-ups» → **No aporta**. Variante de dominada.
- C1210 «Crunches With Legs Up» → **No aporta**. Variante del crunch.
- C1225 «Decline Bench Leg Raise» → **No aporta**. Variante de elevación de piernas.
- C1347 «Front Wood Chop» → **No aporta**. Cubierto por el leñador de la app.
- C1646 «Reverse Wood Chops» → **No aporta**. Cubierto por el leñador bajo de la app.
- C1348 «Full Sit Outs» → **No aporta**. Ejercicio de lucha muy específico.
- C1580 «Plank Reach» → **No aporta**. Variante de los toques en plancha.
- C1826 «Toe Taps» → **No aporta**. Ejercicio poco definido en la fuente.
- C1831 «Towel Superman» → **No aporta**. Variante del superman.
- C1848 «Trunk Rotation With Cable» → **No aporta**. Cubierto por el leñador y el Pallof.
- C1874 «W-Raise» → **No aporta**. Cubierto por el Y-T-W de la app.
