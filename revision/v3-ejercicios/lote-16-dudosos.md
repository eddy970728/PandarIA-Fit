# Lote 16 · Dudosos — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 16 · Dudosos»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
frog_pump|Puente de rana (frog pump)|gluteo|est|gluteos|isquios,abductores|a|1|r|Tumbado boca arriba con las plantas de los pies juntas y las rodillas abiertas; sube la cadera apretando los glúteos. Puedes poner una mancuerna en la cadera.
elevacion_yw_prono|Elevación Y-W boca abajo|elevacion|est|trapecio|hombros|a|1|r|Boca abajo, sube los brazos en Y con los pulgares arriba; bájalos doblando los codos hasta formar una W juntando las escápulas. Sin peso o muy ligero.
```
## 2. Inglés: nombres (`id|Name`)
```
frog_pump|Frog pump
elevacion_yw_prono|Prone Y-W raise
```
## 3. Inglés: consejos (`id|Tip`)
```
frog_pump|Lie on your back with the soles of your feet together and knees out; lift your hips squeezing your glutes. You can rest a dumbbell on your hips.
elevacion_yw_prono|Face down, raise your arms into a Y with thumbs up; then bend your elbows into a W, squeezing your shoulder blades. No weight or very light.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
frog_pump|Ponte de sapo (frog pump)|Deitado de barriga para cima com as plantas dos pés juntas e os joelhos abertos; suba o quadril apertando os glúteos. Pode apoiar um haltere no quadril.
elevacion_yw_prono|Elevação Y-W de bruços|De bruços, eleve os braços em Y com os polegares para cima; depois dobre os cotovelos formando um W, juntando as escápulas. Sem peso ou bem leve.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
frog_pump:'bridge', elevacion_yw_prono:'prono'
```
## 6. Técnica

`TEC_EX_ID`: frog_pump:'puente_gluteo'

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **elevacion_yw_prono** — pasos: 1) Túmbate boca abajo con la frente apoyada y los brazos estirados por encima de la cabeza en Y. 2) Con los pulgares hacia el techo, despega los brazos del suelo. 3) Dobla los codos y llévalos hacia las costillas formando una W, juntando las escápulas. 4) Vuelve a la Y y baja con control. · errores: Levantar la cabeza o arquear la zona lumbar. Encoger los hombros hacia las orejas. Usar demasiado peso.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.cadera.ex` += 'frog_pump'
- `INJURIES.hombro.ex` += 'elevacion_yw_prono'
- `EMB_EVITA` += 'frog_pump', 'elevacion_yw_prono' (press tumbado en banco o en el suelo, o abdominal intenso: regla ACOG 2020 de la app)

## 8. Fuentes por ejercicio

- frog_pump ← C1262 «Dumbbell Frog Press» · wger.de · https://wger.de/en/exercise/1503/view · licencia/uso: CC-BY-SA 4 · autor: JohnPreston (atribución obligatoria)
- elevacion_yw_prono ← C1396 «Hyper Y W Combo» · wger.de · https://wger.de/en/exercise/1487/view · licencia/uso: CC-BY-SA 4 · autor: Moffi (atribución obligatoria)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C1686 «Seated Hip Abduction» → **Ya en app**. abduccion_maq.
- C1687 «Seated Hip Adduction» → **Ya en app**. aduccion_maq.
- C1419 «Inverted Lat Pull Down» → **Ya en app**. jalon_supino.
- C1485 «Leg Press on Hackenschmidt Machine» → **Ya en app**. sentadilla_hack.
- C1537 «Negative Crunches» → **Ya en app**. crunch_declinado.
- C1492 «Leg Raises, Standing» → **Ya en app**. silla_piernas.
- C1852 «TRX Obliques» → **Absorbido**. Rodillas al pecho en TRX (C0914, lote 7).
- C1362 «Hamstring Kicks» → **Absorbido**. Patadas de soldado (C0972, lote 15).
- C1584 «Plantarflexion Stretch with Band» → **Absorbido**. Flexión plantar con banda (C1303, lote 10).
- C1454 «Kreis Press DB» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1241 «Double-Leg Abdominal Press» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1452 «Kong Curl» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1119 «Black Widow Knee Slides» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1387 «Hip Crossover» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1499 «Levitation Crunch» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1776 «Splinter Sit-ups» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1360 «Hamstring Chokes» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1294 «Dynamic side hold» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1873 «Vpushup» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1176 «Cat Plank» → **No verificado**. No aparece con ese nombre en fuentes fiables.
- C1099 «Bent High Pulls» → **No aporta**. Variante de remo al mentón con mancuernas.
- C1143 «Butterfly Superman» → **No aporta**. Variante del superman.
- C1162 «Cable Tri Extension - External Rotation» → **No aporta**. Variante de extensión de tríceps en polea.
- C1163 «Cable Tri Extension - Internal Rotation» → **No aporta**. Variante de extensión de tríceps en polea.
- C1186 «Claps over the head» → **No aporta**. Palmadas por encima de la cabeza: no es un ejercicio de fuerza.
- C1211 «Curl  - With Shoulder Elevated» → **No aporta**. Variante de curl.
- C1233 «Diagonal Shoulder Press» → **No aporta**. Variante de press en máquina.
- C1242 «Drag Pushdown» → **No aporta**. Variante de extensión de tríceps en polea.
- C1288 «Dumbbell Underhand Dead Row» → **No aporta**. Variante de remo con mancuernas.
- C1412 «Incline OHP DB» → **No aporta**. Variante del press de hombros con mancuernas.
- C1413 «Incline Plank With Alternate Floor Touch» → **No aporta**. Variante de plancha con fitball.
- C1415 «Incline Shoulder Press Up» → **No aporta**. Cubierto por la protracción escapular del lote 3.
- C1425 «Jalon caballero unialteral» → **No aporta**. Variante de jalón.
- C1426 «JALON EN BANCO INCLINADO» → **No aporta**. Variante de jalón.
- C1464 «Lat Pull DB» → **No aporta**. Variante de pullover o remo.
- C1472 «Lateral Rows on Cable, One Armed» → **No aporta**. Variante de remo en polea.
- C1494 «Leg Wheel» → **No aporta**. Variante de círculos de piernas.
- C1528 «Medicine ball booklet crunch» → **No aporta**. Variante de crunch.
- C1543 «Omni Cable Cross-over» → **No aporta**. Variante del cruce de poleas.
- C1588 «Preacher Curl - Externally Rotated» → **No aporta**. Variante del curl predicador.
- C1589 «Preacher Curl - Internally Rotated» → **No aporta**. Variante del curl predicador.
- C1620 «Reach ups» → **No aporta**. Variante de crunch.
- C1623 «Recruitment Pulls» → **No aporta**. Necesita multipresa de escalada.
- C1651 «Rocking Triceps Pushdown» → **No aporta**. Variante de extensión de tríceps en polea.
- C1657 «Rope Pullover/row» → **No aporta**. Variante de pullover en polea.
- C1678 «SEATED CABLE MID TRAP SHRUG» → **No aporta**. Variante de encogimientos.
- C1681 «Seated Corkscrew» → **No aporta**. Variante de recogimientos sentado (lote 7).
- C1698 «Seated W Curl» → **No aporta**. Variante de curl inclinado.
- C1713 «Shoulder width three-point push-up» → **No aporta**. Variante de flexiones.
- C1714 «Shoulder Y-pull cable» → **No aporta**. Variante de elevaciones en polea.
- C1747 «Single-leg side glute press» → **No aporta**. Variante de prensa a una pierna.
- C1749 «Sit Up Elbow Thrust» → **No aporta**. Variante de abdominal con giro.
- C1811 «Supine Hip Abduction» → **No aporta**. Variante de abducción tumbado.
- C1812 «Supine press» → **No aporta**. Variante de press cerrado.
- C1820 «Suspended crossess» → **No aporta**. Variante de aperturas en TRX.
- C1833 «Trap press» → **No aporta**. Variante de encogimientos.
- C1876 «walking bridge» → **No aporta**. Variante del gusano y del paso de oso.
