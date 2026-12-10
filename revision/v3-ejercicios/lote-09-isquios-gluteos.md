# Lote 9 · Isquios-gluteos — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 9 · Isquios-gluteos»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
aduccion_banda|Aducción de cadera con banda|abduccion|bnd|aductores||a|1|r|Banda en el tobillo anclada a un lado; lleva la pierna hacia la de apoyo cruzando un poco por delante, sin inclinar el tronco.
patadas_aleteo|Patadas de aleteo|core|est|abdomen||a|1|r|Boca arriba con la zona lumbar pegada al suelo; mueve las piernas estiradas arriba y abajo en pequeñas patadas alternas.
patada_gluteo_banda|Patada de glúteo con banda|gluteo|bnd|gluteos|isquios|a|1|r|A cuatro patas con la banda en los pies; empuja una pierna hacia atrás y arriba sin arquear la zona lumbar.
hiperextension_fitball|Hiperextensión en fitball|bisagra|fit|lumbar|gluteos,isquios|a|1|r|Cadera sobre la pelota y pies apoyados contra la pared; sube el pecho hasta alinear el cuerpo, sin pasarte hacia atrás.
kb_swing_unilateral|Swing con kettlebell a una mano|bisagra|kb|gluteos|isquios,abdomen,hombros|c|2|p|Como el swing normal pero con una mano: el impulso sale de la cadera y el tronco no gira hacia el lado de la pesa.
pm_maleta|Peso muerto maleta|bisagra|man|gluteos|isquios,oblicuos,antebrazos|c|2|p|Una sola pesa a un lado; levántala como en un peso muerto sin inclinarte hacia ella, con el tronco recto.
curl_femoral_banda|Curl femoral sentado con banda|curl_pierna|bnd|isquios||a|1|r|Sentado con la banda anclada delante en el tobillo; lleva el talón hacia debajo de la silla y vuelve despacio.
curl_femoral_trx|Curl femoral en TRX|curl_pierna|trx|isquios|gluteos|a|2|r|Boca arriba con los talones en las cunas y la cadera elevada; lleva los talones hacia el glúteo sin bajar la cadera.
abduccion_pie|Abducción de cadera de pie|abduccion|pc|abductores|gluteos|a|1|r|De pie y apoyado en una pared; separa la pierna estirada hacia el lado sin inclinar el tronco y baja despacio.
bisagra_palo|Bisagra de cadera con palo|bisagra|pc|isquios|gluteos,lumbar|a|1|r|Palo a lo largo de la espalda tocando cabeza, espalda alta y sacro; inclínate llevando la cadera atrás sin que se separe ningún punto.
pm_rumano_apoyo|Peso muerto rumano con apoyo (kickstand)|bisagra|bar|isquios|gluteos|c|2|p|Casi todo el peso sobre la pierna de delante y la de atrás solo apoyada en la punta; baja con la espalda recta.
```
## 2. Inglés: nombres (`id|Name`)
```
aduccion_banda|Band hip adduction
patadas_aleteo|Flutter kicks
patada_gluteo_banda|Band glute kickback
hiperextension_fitball|Stability ball back extension
kb_swing_unilateral|Single-arm kettlebell swing
pm_maleta|Suitcase deadlift
curl_femoral_banda|Seated band leg curl
curl_femoral_trx|TRX hamstring curl
abduccion_pie|Standing hip abduction
bisagra_palo|Dowel hip hinge
pm_rumano_apoyo|Kickstand Romanian deadlift
```
## 3. Inglés: consejos (`id|Tip`)
```
aduccion_banda|Band on your ankle anchored to one side; bring that leg in toward your standing leg, crossing slightly in front, without leaning.
patadas_aleteo|On your back with your lower back pressed to the floor; move your straight legs up and down in small alternating kicks.
patada_gluteo_banda|On all fours with the band around your feet; push one leg back and up without arching your lower back.
hiperextension_fitball|Hips on the ball with feet braced against a wall; lift your chest until your body is in line, without overarching.
kb_swing_unilateral|Like a regular swing but one-handed: the drive comes from your hips and your torso doesn't twist toward the weight.
pm_maleta|A single weight at one side; lift it like a deadlift without leaning toward it, keeping your torso upright.
curl_femoral_banda|Seated with the band anchored in front around your ankle; pull your heel back under the chair, then return slowly.
curl_femoral_trx|On your back with your heels in the cradles and hips lifted; pull your heels toward your glutes without dropping your hips.
abduccion_pie|Standing and holding a wall; lift your straight leg out to the side without leaning, then lower slowly.
bisagra_palo|Dowel along your back touching your head, upper back and tailbone; hinge by pushing your hips back without losing any contact.
pm_rumano_apoyo|Most of your weight on your front leg with the back one just resting on its toes; hinge down with a flat back.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
aduccion_banda|Adução de quadril com elástico|Elástico no tornozelo preso de um lado; leve a perna em direção à de apoio cruzando um pouco à frente, sem inclinar o tronco.
patadas_aleteo|Batida de pernas|Deitado com a lombar colada ao chão; mova as pernas estendidas para cima e para baixo em pequenas batidas alternadas.
patada_gluteo_banda|Coice de glúteo com elástico|De quatro com o elástico nos pés; empurre uma perna para trás e para cima sem arquear a lombar.
hiperextension_fitball|Hiperextensão na bola suíça|Quadril sobre a bola e pés apoiados na parede; suba o peito até alinhar o corpo, sem passar para trás.
kb_swing_unilateral|Swing com kettlebell com uma mão|Como o swing normal, mas com uma mão: o impulso vem do quadril e o tronco não gira para o lado do peso.
pm_maleta|Levantamento terra mala|Um único peso de um lado; levante como num levantamento terra sem inclinar em direção a ele, com o tronco reto.
curl_femoral_banda|Flexão de pernas sentado com elástico|Sentado com o elástico preso à frente no tornozelo; puxe o calcanhar para baixo da cadeira e volte devagar.
curl_femoral_trx|Flexão de pernas no TRX|Deitado com os calcanhares nos apoios e o quadril elevado; puxe os calcanhares em direção ao glúteo sem baixar o quadril.
abduccion_pie|Abdução de quadril em pé|Em pé e apoiado na parede; afaste a perna estendida para o lado sem inclinar o tronco e desça devagar.
bisagra_palo|Dobradiça de quadril com bastão|Bastão ao longo das costas tocando cabeça, costas altas e sacro; incline levando o quadril para trás sem perder nenhum contato.
pm_rumano_apoyo|Levantamento terra romeno com apoio (kickstand)|Quase todo o peso na perna da frente e a de trás apoiada só na ponta; desça com as costas retas.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
aduccion_banda:'adduct', patadas_aleteo:'p_scissors', patada_gluteo_banda:'kick_quad', hiperextension_fitball:'hyperext', kb_swing_unilateral:'kb_swing', pm_maleta:'deadlift', curl_femoral_banda:'leg_curl_seat', curl_femoral_trx:'slide_curl', abduccion_pie:'kick_cable', bisagra_palo:'rdl', pm_rumano_apoyo:'rdl'
```
## 6. Técnica

`TEC_EX_ID`: kb_swing_unilateral:'swing'

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **pm_maleta** — pasos: 1) Coloca una mancuerna o kettlebell junto a un pie. 2) Bisagra de cadera con la espalda recta y agárrala con la mano de ese lado. 3) Sube empujando el suelo sin dejar que el tronco se incline hacia la pesa. 4) Baja con control y repite; luego cambia de lado. · errores: Inclinarse hacia el lado de la pesa. Redondear la espalda. Girar los hombros.
- **bisagra_palo** — pasos: 1) Sujeta un palo de escoba detrás de la espalda con una mano en la nuca y otra en la zona lumbar. 2) El palo debe tocar la cabeza, la espalda alta y el sacro. 3) Lleva la cadera atrás e inclina el tronco con las rodillas un poco flexionadas. 4) Sube apretando los glúteos sin perder los tres puntos de contacto. · errores: Separar la cabeza o la zona lumbar del palo. Doblar mucho las rodillas. Redondear la espalda.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.cadera.ex` += 'aduccion_banda', 'abduccion_pie'
- `INJURIES.lumbar.ex` += 'hiperextension_fitball', 'kb_swing_unilateral', 'pm_maleta', 'pm_rumano_apoyo'
- `EMB_EVITA` += 'patadas_aleteo', 'hiperextension_fitball', 'curl_femoral_trx' (press tumbado en banco o en el suelo, o abdominal intenso: regla ACOG 2020 de la app)

## 8. Fuentes por ejercicio

- aduccion_banda ← C0039 «Band Hip Adductions» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Band_Hip_Adductions) · licencia/uso: Dudosa (no copiar texto)
- patadas_aleteo ← C0280 «Flutter Kicks» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Flutter_Kicks) · licencia/uso: Dudosa (no copiar texto)
- patada_gluteo_banda ← C1665 «rubber band glute kickback» · wger.de · https://wger.de/en/exercise/1613/view · licencia/uso: CC-BY-SA 4 · autor: Tierrasverdes (atribución obligatoria)
- hiperextension_fitball ← C0853 «Weighted Ball Hyperextension» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Weighted_Ball_Hyperextension) · licencia/uso: Dudosa (no copiar texto)
- kb_swing_unilateral ← C0516 «One-Arm Kettlebell Swings» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One-Arm_Kettlebell_Swings) · licencia/uso: Dudosa (no copiar texto)
- pm_maleta ← C0521 «One-Arm Side Deadlift» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One-Arm_Side_Deadlift) · licencia/uso: Dudosa (no copiar texto)
- curl_femoral_banda ← C0625 «Seated Band Hamstring Curl» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Seated_Band_Hamstring_Curl) · licencia/uso: Dudosa (no copiar texto)
- curl_femoral_trx ← C0991 «TRX Hamstrings Curl» · ACE Exercise Library · https://www.acefitness.org/resources/everyone/exercise-library/ · licencia/uso: Propietaria (no copiar texto)
- abduccion_pie ← C1038 «Abduction while standing» · wger.de · https://wger.de/en/exercise/1096/view · licencia/uso: CC-BY-SA 4 · autor: tregga (atribución obligatoria)
- bisagra_palo ← C1389 «Hip hinge» · wger.de · https://wger.de/en/exercise/1578/view · licencia/uso: CC-BY-SA 4 · autor: mountain.potato (atribución obligatoria)
- pm_rumano_apoyo ← C1446 «Kickstand RDL» · wger.de · https://wger.de/en/exercise/1688/view · licencia/uso: CC-BY-SA 4 · autor: eriktrinkle (atribución obligatoria)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0327 «Hip Extension with Bands» → **Absorbido**. Patada de glúteo con banda.
- C0905 «Suspended Leg Curl» → **Absorbido**. Curl femoral en TRX.
- C0906 «Suspended Straight Hip Leg Curl» → **Absorbido**. Curl femoral en TRX.
- C0277 «Floor Glute-Ham Raise» → **Ya en app**. curl_nordico / glute_ham.
- C0481 «Natural Glute Ham Raise» → **Ya en app**. glute_ham sin máquina (curl nórdico).
- C0929 «Inverse Leg Curl» → **Ya en app**. curl_nordico.
- C1285 «Dumbbell sumo deadlift» → **Ya en app**. kb_pm con mancuerna.
- C1443 «kettlebell sumo deadlift» → **Ya en app**. kb_pm.
- C0017 «Alternating Hang Clean» → **Lote 11**. Cargada.
- C0213 «Double Kettlebell Alternating Hang Clean» → **Lote 11**. Cargada.
- C0226 «Dumbbell Clean» → **Lote 11**. Cargada.
- C0376 «Kettlebell Dead Clean» → **Lote 11**. Cargada.
- C0380 «Kettlebell Hang Clean» → **Lote 11**. Cargada.
- C0519 «One-Arm Open Palm Kettlebell Clean» → **Lote 11**. Cargada.
- C0524 «Open Palm Kettlebell Clean» → **Lote 11**. Cargada.
- C0553 «Power Clean» → **Lote 11**. Halterofilia.
- C0711 «Smith Machine Hang Power Clean» → **Lote 11**. Halterofilia.
- C0727 «Snatch Pull» → **Lote 11**. Halterofilia.
- C0114 «Cable Deadlifts» → **No aporta**. Peso muerto en polea: raro y cubierto por la app.
- C0219 «Downward Facing Balance» → **No aporta**. Ejercicio raro con fitball.
- C0334 «Hyperextensions With No Hyperextension Bench» → **No aporta**. Requiere compañero; cubierto por las hiperextensiones.
- C0415 «Leg Lift» → **No aporta**. Cubierto por la patada de glúteo de la app.
- C0421 «Leverage Deadlift» → **No aporta**. Peso muerto en máquina: cubierto por la app.
- C0439 «Lunge Pass Through» → **No aporta**. Combinación rara de zancada y pase de kettlebell.
- C0542 «Physioball Hip Bridge» → **No aporta**. Cubierto por el hip thrust de la app.
- C0563 «Prone Manual Hamstring» → **No aporta**. Requiere compañero.
- C0796 «Step-up with Knee Raise» → **No aporta**. Cubierto por el step-up de la app.
- C0797 «Stiff Leg Barbell Good Morning» → **No aporta**. Cubierto por los buenos días de la app.
- C0799 «Stiff-Legged Dumbbell Deadlift» → **No aporta**. Cubierto por el peso muerto con piernas rígidas y el rumano con mancuernas.
- C0907 «Suspended Single Leg Curl» → **No aporta**. Variante del curl femoral en TRX.
- C0908 «Suspended Hanging Leg Curl» → **No aporta**. Ejercicio raro en TRX.
- C0912 «Suspended Hyperextension» → **No aporta**. Cubierto por las hiperextensiones.
- C0931 «Single Leg Hyperextension (45°)» → **No aporta**. Cubierto por la hiperextensión de glúteo de la app.
- C1047 «Arabesque» → **No aporta**. Cubierto por la patada de glúteo.
- C1257 «Dumbbell Deadlift» → **No aporta**. Cubierto por el rumano con mancuernas.
- C1559 «Patada de burro con mancuerna» → **No aporta**. Cubierto por la patada de glúteo.
- C1582 «Plank with Alternating Leg Lift» → **No aporta**. Variante de plancha.
- C1742 «Single Leg RDL» → **No aporta**. Cubierto por el peso muerto a una pierna de la app.
