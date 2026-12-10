# Lote 8 · Piernas — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 8 · Piernas»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
sentadilla_hack_barra|Sentadilla hack con barra|sentadilla|bar|cuadriceps|gluteos,isquios|c|2|p|Barra detrás de las piernas con los brazos estirados; baja flexionando las rodillas con el pecho alto y sube empujando con los talones.
zancada_caminando_pc|Zancadas caminando sin peso|zancada|pc|cuadriceps|gluteos|c|1|r|Da pasos largos hacia delante bajando la rodilla de atrás casi al suelo; el tronco recto y la rodilla de delante sobre el pie.
zancada_inversa_man|Zancada atrás con mancuernas|zancada|man|cuadriceps|gluteos|c|1|p|Una mancuerna en cada mano; da un paso atrás y baja hasta que la rodilla casi toque el suelo. Suele ser más amable con la rodilla que la zancada hacia delante.
sentadilla_man|Sentadilla con mancuernas|sentadilla|man|cuadriceps|gluteos|c|1|p|Una mancuerna a cada lado con los brazos colgando; baja con la cadera atrás y el pecho alto hasta que los muslos queden paralelos.
kb_frontal_doble|Sentadilla frontal con dos kettlebells|sentadilla|kb|cuadriceps|gluteos,abdomen|c|2|p|Kettlebells apoyadas en los antebrazos a la altura del pecho y codos cerca; baja recto sin dejar que el tronco caiga hacia delante.
flexion_cadera_banda|Flexión de cadera con banda|ext_pierna|bnd|cuadriceps|abdomen|a|1|r|Banda en el tobillo anclada detrás; sube la rodilla hacia delante sin inclinar el tronco y baja despacio.
sentadilla_cajon_unilateral|Sentadilla a una pierna sobre cajón|sentadilla|caj|cuadriceps|gluteos|c|2|r|De pie sobre un cajón con una pierna colgando; baja con control hasta sentarte detrás en un banco o hasta donde puedas. Prepara para la pistol.
sentadilla_split_man|Sentadilla split con mancuernas|zancada|man|cuadriceps|gluteos|c|1|p|Un pie delante y otro detrás sin moverlos; baja la rodilla de atrás hacia el suelo y sube. Más estable que la zancada.
sentadilla_trx|Sentadilla asistida en TRX|sentadilla|trx|cuadriceps|gluteos|c|1|r|Sujeta las asas con los brazos estirados y baja con la cadera atrás; el TRX te ayuda a mantener el equilibrio y la técnica.
pistol_trx|Sentadilla a una pierna asistida en TRX|sentadilla|trx|cuadriceps|gluteos|c|2|r|Sujeta las asas y baja sobre una pierna con la otra estirada al frente; usa los brazos solo lo justo.
sentadilla_gamba|Sentadilla gamba (shrimp squat)|sentadilla|pc|cuadriceps|gluteos|c|3|r|Sobre una pierna, sujeta el pie de la otra por detrás y baja hasta que esa rodilla toque suavemente el suelo.
```
## 2. Inglés: nombres (`id|Name`)
```
sentadilla_hack_barra|Barbell hack squat
zancada_caminando_pc|Bodyweight walking lunges
zancada_inversa_man|Dumbbell reverse lunge
sentadilla_man|Dumbbell squat
kb_frontal_doble|Double kettlebell front squat
flexion_cadera_banda|Band hip flexion
sentadilla_cajon_unilateral|Single-leg box squat
sentadilla_split_man|Dumbbell split squat
sentadilla_trx|TRX assisted squat
pistol_trx|TRX single-leg squat
sentadilla_gamba|Shrimp squat
```
## 3. Inglés: consejos (`id|Tip`)
```
sentadilla_hack_barra|Bar behind your legs with arms straight; squat down with your chest up and drive up through your heels.
zancada_caminando_pc|Take long steps forward, lowering your back knee almost to the floor; torso upright and front knee over your foot.
zancada_inversa_man|A dumbbell in each hand; step back and lower until your knee almost touches the floor. Usually easier on the knee than a forward lunge.
sentadilla_man|A dumbbell at each side with arms hanging; sit your hips back with your chest up until your thighs are parallel.
kb_frontal_doble|Kettlebells resting on your forearms at chest height, elbows close; squat straight down without letting your torso tip forward.
flexion_cadera_banda|Band around your ankle anchored behind you; drive your knee forward and up without leaning, then lower slowly.
sentadilla_cajon_unilateral|Standing on a box with one leg hanging off; lower under control until you sit back on a bench or as low as you can. It builds toward the pistol squat.
sentadilla_split_man|One foot forward and one back, feet planted; lower your back knee toward the floor and rise. More stable than a lunge.
sentadilla_trx|Hold the handles with arms straight and sit your hips back; the TRX helps you keep your balance and form.
pistol_trx|Hold the handles and lower on one leg with the other straight in front; use your arms only as much as you need.
sentadilla_gamba|On one leg, hold your other foot behind you and lower until that knee lightly touches the floor.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
sentadilla_hack_barra|Agachamento hack com barra|Barra atrás das pernas com os braços estendidos; desça flexionando os joelhos com o peito alto e suba empurrando com os calcanhares.
zancada_caminando_pc|Avanço caminhando sem peso|Dê passos longos para a frente descendo o joelho de trás quase até o chão; tronco reto e joelho da frente sobre o pé.
zancada_inversa_man|Avanço para trás com halteres|Um halter em cada mão; dê um passo para trás e desça até o joelho quase tocar o chão. Costuma ser mais leve para o joelho que o avanço para a frente.
sentadilla_man|Agachamento com halteres|Um halter de cada lado com os braços soltos; desça levando o quadril para trás e o peito alto até as coxas ficarem paralelas.
kb_frontal_doble|Agachamento frontal com duas kettlebells|Kettlebells apoiadas nos antebraços na altura do peito e cotovelos próximos; desça reto sem deixar o tronco cair para a frente.
flexion_cadera_banda|Flexão de quadril com elástico|Elástico no tornozelo preso atrás; suba o joelho à frente sem inclinar o tronco e desça devagar.
sentadilla_cajon_unilateral|Agachamento unilateral no caixote|Em pé sobre um caixote com uma perna para fora; desça com controle até sentar atrás num banco ou até onde conseguir. Prepara para o pistol.
sentadilla_split_man|Agachamento afundo com halteres|Um pé à frente e outro atrás sem movê-los; desça o joelho de trás em direção ao chão e suba. Mais estável que o avanço.
sentadilla_trx|Agachamento assistido no TRX|Segure as alças com os braços estendidos e desça levando o quadril para trás; o TRX ajuda no equilíbrio e na técnica.
pistol_trx|Agachamento unilateral assistido no TRX|Segure as alças e desça sobre uma perna com a outra estendida à frente; use os braços só o necessário.
sentadilla_gamba|Agachamento camarão|Em uma perna, segure o pé da outra por trás e desça até esse joelho tocar levemente o chão.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
sentadilla_hack_barra:'deadlift', zancada_caminando_pc:'lunge', zancada_inversa_man:'lunge', sentadilla_man:'squat_bw', kb_frontal_doble:'squat_front', flexion_cadera_banda:'march', sentadilla_cajon_unilateral:'squat_pistol', sentadilla_split_man:'lunge', sentadilla_trx:'squat_bw', pistol_trx:'squat_pistol', sentadilla_gamba:'squat_pistol'
```
Animación propia recomendable más adelante: sentadilla_hack_barra, sentadilla_gamba.

## 6. Técnica

`TEC_EX_ID`: sentadilla_cajon_unilateral:'pistol', pistol_trx:'pistol'

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **sentadilla_hack_barra** — pasos: 1) De pie delante de una barra apoyada en el suelo, de espaldas a ella. 2) Agáchate y agárrala por detrás con los brazos estirados y la espalda recta. 3) Sube estirando las piernas con el pecho alto; la barra roza la parte de atrás de las piernas. 4) Baja controlando con el mismo recorrido. · errores: Redondear la espalda al empezar. Doblar los brazos. Despegar los talones.
- **flexion_cadera_banda** — pasos: 1) Ata la banda al tobillo y ánclala detrás de ti a ras de suelo. 2) De pie, agárrate a algo para mantener el equilibrio. 3) Sube la rodilla hacia delante hasta la altura de la cadera. 4) Baja despacio y repite; luego cambia de pierna. · errores: Inclinar el tronco hacia atrás. Balancear la pierna. Bajar de golpe.
- **sentadilla_gamba** — pasos: 1) De pie sobre una pierna. 2) Dobla la otra rodilla y sujeta ese pie por detrás con la mano del mismo lado. 3) Baja inclinando un poco el tronco hasta que la rodilla de atrás toque el suelo con suavidad. 4) Sube empujando con la pierna de apoyo. · errores: Caer de golpe sobre la rodilla. Dejar que la rodilla de apoyo se vaya hacia dentro. Intentarla sin dominar antes la sentadilla búlgara.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.lumbar.ex` += 'sentadilla_hack_barra'
- `INJURIES.rodilla.ex` += 'sentadilla_hack_barra', 'zancada_caminando_pc', 'sentadilla_cajon_unilateral', 'sentadilla_split_man', 'pistol_trx', 'sentadilla_gamba'

## 8. Fuentes por ejercicio

- sentadilla_hack_barra ← C0051 «Barbell Hack Squat» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Barbell_Hack_Squat) · licencia/uso: Dudosa (no copiar texto)
- zancada_caminando_pc ← C0096 «Bodyweight Walking Lunge» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Bodyweight_Walking_Lunge) · licencia/uso: Dudosa (no copiar texto)
- zancada_inversa_man ← C0241 «Dumbbell Rear Lunge» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Dumbbell_Rear_Lunge) · licencia/uso: Dudosa (no copiar texto)
- sentadilla_man ← C0248 «Dumbbell Squat» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Dumbbell_Squat) · licencia/uso: Dudosa (no copiar texto)
- kb_frontal_doble ← C0298 «Front Squats With Two Kettlebells» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Front_Squats_With_Two_Kettlebells) · licencia/uso: Dudosa (no copiar texto)
- flexion_cadera_banda ← C0328 «Hip Flexion with Band» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Hip_Flexion_with_Band) · licencia/uso: Dudosa (no copiar texto)
- sentadilla_cajon_unilateral ← C0689 «Single-Leg High Box Squat» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Single-Leg_High_Box_Squat) · licencia/uso: Dudosa (no copiar texto)
- sentadilla_split_man ← C0740 «Split Squat with Dumbbells» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Split_Squat_with_Dumbbells) · licencia/uso: Dudosa (no copiar texto)
- sentadilla_trx ← C0909 «Suspended Squat» · ExRx.net · https://exrx.net/Kinesiology/ScalingCalisthenics · licencia/uso: Propietaria (no copiar texto)
- pistol_trx ← C0910 «Suspended Single Leg Squat» · ExRx.net · https://exrx.net/Kinesiology/ScalingCalisthenics · licencia/uso: Propietaria (no copiar texto)
- sentadilla_gamba ← C1715 «Shrimp Squad» · wger.de · https://wger.de/en/exercise/1739/view · licencia/uso: CC-BY-SA 4 · autor: Happy (atribución obligatoria)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0368 «Jefferson Squats» → **⚠ No recomendado**. Sentadilla Jefferson: barra entre las piernas con el tronco girado; carga asimétrica sobre la columna sin ventaja clara.
- C0890 «Kettlebell Front Squat» → **Absorbido**. Sentadilla frontal con kettlebell (kb_frontal_doble).
- C0549 «Plie Dumbbell Squat» → **Ya en app**. sentadilla_sumo con mancuerna.
- C0861 «Weighted Squat» → **Ya en app**. belt_squat.
- C0104 «Box Squat with Chains» → **Lote 11**. Powerlifting.
- C0731 «Speed Squats» → **Lote 11**. Powerlifting.
- C0742 «Squat Jerk» → **Lote 11**. Halterofilia.
- C0885 «Kettlebell Two Arm Swing Catch» → **Lote 11**. Kettlebell atlético.
- C0886 «Kettlebell Swing Snatch» → **Lote 11**. Kettlebell atlético.
- C1573 «Pin Squat» → **Lote 11**. Powerlifting.
- C1773 «Speed Deadlift» → **Lote 11**. Powerlifting.
- C0088 «Bicycling» → **Lote 12**. Cardio.
- C0696 «Skating» → **Lote 12**. Cardio.
- C0827 «Trail Running/Walking» → **Lote 12**. Cardio.
- C0440 «Lunge Sprint» → **Lote 12**. Pliometría.
- C0857 «Weighted Jump Squat» → **Lote 12**. Pliometría.
- C0959 «Jump Rope Boxer Step» → **Lote 12**. Comba.
- C0962 «Jump Rope Keltic Step» → **Lote 12**. Comba.
- C1470 «Lateral Push Off» → **Lote 12**. Pliometría.
- C1770 «Snap Down» → **Lote 12**. Pliometría.
- C1780 «Squat Thrust» → **Lote 12**. Cardio.
- C0114 «Cable Deadlifts» → **Lote 9**. Bisagra.
- C0421 «Leverage Deadlift» → **Lote 9**. Bisagra.
- C0521 «One-Arm Side Deadlift» → **Lote 9**. Bisagra.
- C1038 «Abduction while standing» → **Lote 9**. Abductores.
- C1047 «Arabesque» → **Lote 9**. Glúteos.
- C1257 «Dumbbell Deadlift» → **Lote 9**. Bisagra.
- C1285 «Dumbbell sumo deadlift» → **Lote 9**. Bisagra.
- C1443 «kettlebell sumo deadlift» → **Lote 9**. Bisagra.
- C1389 «Hip hinge» → **Lote 9**. Bisagra.
- C1446 «Kickstand RDL» → **Lote 9**. Bisagra.
- C1559 «Patada de burro con mancuerna» → **Lote 9**. Glúteos.
- C1582 «Plank with Alternating Leg Lift» → **Lote 9**. Glúteos.
- C1665 «rubber band glute kickback» → **Lote 9**. Glúteos.
- C1742 «Single Leg RDL» → **Lote 9**. Bisagra.
- C1168 «Calf Raise using Hack Squat Machine» → **Lote 10**. Pantorrillas.
- C1302 «Exercise Band Dorsiflexion» → **Lote 10**. Tobillo.
- C1303 «Exercise Band Plantarflexion» → **Lote 10**. Pantorrillas.
- C1243 «Dragon squat» → **Lote 13**. Calistenia avanzada.
- C0982 «Standing Lunge Stretch» → **Lote 15**. Estiramiento.
- C1045 «ankle dorsiflexion rocks» → **Lote 15**. Movilidad de tobillo.
- C1067 «Banded Ankle Mobility» → **Lote 15**. Movilidad de tobillo.
- C1106 «Bent-Leg Hamstring Stretch» → **Lote 15**. Estiramiento.
- C1142 «Butterfly Stretch» → **Lote 15**. Estiramiento.
- C1204 «Crossbody Hamstring Stretch» → **Lote 15**. Estiramiento.
- C1296 «Elephant Walks» → **Lote 15**. Movilidad.
- C1325 «Foam Roller Adductors» → **Lote 15**. Autoliberación con rodillo.
- C1327 «Foam Roller Gluteus» → **Lote 15**. Autoliberación con rodillo.
- C1334 «Frog Stretch» → **Lote 15**. Estiramiento.
- C1508 «Lunge with Twist Stretch» → **Lote 15**. Estiramiento.
- C1514 «Lying Hamstring Stretch with Band» → **Lote 15**. Estiramiento.
- C1685 «seated figure four» → **Lote 15**. Estiramiento.
- C1691 «Seated Pancake Good Morning» → **Lote 15**. Movilidad.
- C1699 «Shinbox IR Stretch» → **Lote 15**. Estiramiento.
- C1741 «Single Leg Hamstring Stretch» → **Lote 15**. Estiramiento.
- C1753 «Sitting Calf Stretch (Dorsiflexion)» → **Lote 15**. Estiramiento.
- C1792 «Standing IT Band Stretch» → **Lote 15**. Estiramiento.
- C1793 «Standing Pancake» → **Lote 15**. Estiramiento.
- C1794 «Standing Pancake Good Morning» → **Lote 15**. Movilidad.
- C0055 «Barbell Lunge» → **No aporta**. Cubierto por las zancadas con barra de la app.
- C0063 «Barbell Side Split Squat» → **No aporta**. Cubierto por la zancada lateral de la app.
- C0065 «Barbell Squat To A Bench» → **No aporta**. Cubierto por la sentadilla al cajón de la app.
- C0288 «Front Barbell Squat To A Bench» → **No aporta**. Cubierto por la sentadilla al cajón y la frontal.
- C0249 «Dumbbell Squat To A Bench» → **No aporta**. Cubierto por la sentadilla al cajón.
- C0066 «Barbell Step Ups» → **No aporta**. Cubierto por los step-ups de la app.
- C0257 «Elevated Back Lunge» → **No aporta**. Variante de la zancada atrás.
- C0385 «Kettlebell Pistol Squat» → **No aporta**. La app ya crea sola la pistol con lastre.
- C0389 «Kettlebell Thruster» → **No aporta**. Cubierto por los thrusters de la app.
- C0455 «Lying Machine Squat» → **No aporta**. Cubierto por las máquinas de sentadilla de la app.
- C0478 «Narrow Stance Hack Squats» → **No aporta**. Variante de pies de la sentadilla hack.
- C0479 «Narrow Stance Leg Press» → **No aporta**. Variante de pies de la prensa.
- C0480 «Narrow Stance Squats» → **No aporta**. Variante de pies de la sentadilla.
- C0862 «Wide Stance Barbell Squat» → **No aporta**. Variante de pies de la sentadilla.
- C1488 «Leg Presses (wide)» → **No aporta**. Variante de pies de la prensa.
- C1502 «Low Box Squat - Wide Stance» → **No aporta**. Variante de la sentadilla al cajón.
- C0500 «One Leg Barbell Squat» → **No aporta**. Sentadilla a una pierna con barra: inestable y con poco aporte.
- C0520 «One-Arm Overhead Kettlebell Squats» → **No aporta**. Muy exigente en movilidad; poco aporte.
- C0714 «Smith Machine Leg Press» → **No aporta**. Cubierto por las prensas de la app.
- C0717 «Smith Machine Pistol Squat» → **No aporta**. Cubierto por la pistol y la sentadilla a una pierna en TRX.
- C0745 «Squat with Plate Movers» → **No aporta**. Ejercicio raro.
- C0817 «Suspended Split Squat» → **No aporta**. Cubierto por la sentadilla búlgara de la app.
- C0911 «Suspended Single Leg Split Squat» → **No aporta**. Cubierto por la sentadilla búlgara de la app.
- C0970 «Walking Side Lunge» → **No aporta**. Cubierto por la zancada lateral de la app.
- C0979 «Sumo Rotational Squats» → **No aporta**. Variante de la sentadilla sumo.
- C0993 «TRX Assisted Cross-over Lunge with Arm Raise» → **No aporta**. Combinación de zancada y elevación de brazo.
- C1129 «Braced Squat» → **No aporta**. Cubierto por la sentadilla goblet.
- C1263 «Dumbbell Front Squat» → **No aporta**. Cubierto por la sentadilla goblet y la frontal.
- C1282 «Dumbbell Side Squat» → **No aporta**. Cubierto por la zancada lateral de la app.
- C1395 «Horse Stance (Side Splits)» → **No aporta**. Cubierto por la sentadilla isométrica en pared.
- C1462 «Landmine Squat to Press» → **No aporta**. Combinación de sentadilla y press con landmine, que ya están.
- C1562 «Pause Hack Squats» → **No aporta**. Técnica de pausa en la sentadilla hack.
- C1591 «Prisoner Squat» → **No aporta**. Es la sentadilla sin peso de la app.
- C1761 «Sliding Lateral Lunge» → **No aporta**. Variante de la zancada lateral.
- C1832 «Trap Bar Squat» → **No aporta**. Cubierto por el peso muerto con barra hexagonal.
