# Lote 11 · Halterofilia — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 11 · Halterofilia»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
cargada_potencia|Cargada de potencia|bisagra|bar|gluteos|isquios,cuadriceps,trapecio|c|3|p|Barra pegada al cuerpo; extiende cadera y rodillas con fuerza y recíbela sobre los hombros con una sentadilla corta y los codos altos.
cargada|Cargada (clean)|bisagra|bar|gluteos|cuadriceps,isquios,trapecio|c|3|p|Como la cargada de potencia, pero recibe la barra en sentadilla frontal completa y levántate desde ahí.
cargada_colgada|Cargada colgada|bisagra|bar|gluteos|isquios,trapecio|c|3|p|Empieza de pie con la barra a medio muslo; baja un poco con bisagra de cadera y explota hacia arriba para recibirla en los hombros.
arrancada|Arrancada (snatch)|bisagra|bar|gluteos|cuadriceps,isquios,hombros,trapecio|c|3|p|Agarre muy ancho; lleva la barra del suelo a encima de la cabeza en un solo movimiento y recíbela en sentadilla con los brazos estirados.
arrancada_potencia|Arrancada de potencia|bisagra|bar|gluteos|isquios,hombros,trapecio|c|3|p|Como la arrancada, pero recíbela arriba en una sentadilla corta; exige menos movilidad.
arrancada_colgada|Arrancada colgada|bisagra|bar|gluteos|isquios,hombros,trapecio|c|3|p|Desde medio muslo, baja un poco con bisagra de cadera y explota para llevar la barra encima de la cabeza.
dos_tiempos|Dos tiempos (cargada y envión)|empuje_v|bar|hombros|gluteos,cuadriceps,triceps,trapecio|c|3|p|Haz una cargada hasta los hombros, recupera el aire y empuja la barra arriba con un impulso de piernas, recibiéndola en tijera.
envion|Envión en tijera (split jerk)|empuje_v|bar|hombros|cuadriceps,triceps|c|3|p|Barra en los hombros; flexiona un poco las rodillas, impulsa con las piernas y métete debajo con un pie adelante y otro atrás.
sentadilla_overhead|Sentadilla con barra por encima de la cabeza|sentadilla|bar|cuadriceps|gluteos,hombros,abdomen|c|3|p|Barra arriba con agarre ancho y brazos bloqueados; baja en sentadilla manteniendo la barra sobre el mediopié. Empieza con un palo.
cargada_press_barra|Cargada y press con barra|empuje_v|bar|hombros|gluteos,triceps,trapecio|c|2|p|Lleva la barra del suelo a los hombros con una cargada y empújala arriba sin impulso de piernas.
thruster_barra|Thruster con barra|sentadilla|bar|cuadriceps|hombros,gluteos,triceps|c|2|p|Sentadilla frontal con la barra en los hombros y, al subir, aprovecha el impulso para empujarla por encima de la cabeza.
pm_sumo_tiron_alto|Peso muerto sumo con tirón alto|bisagra|bar|gluteos|trapecio,hombros,isquios|c|2|p|Postura sumo con agarre cerrado; sube la barra y, al extender la cadera, tira de ella hasta el pecho con los codos altos (no más que los hombros).
devil_press|Devil press|cardio|man|hombros|gluteos,pecho,cardio|c|3|r|Burpee con las manos sobre dos mancuernas y, al levantarte, llévalas del suelo a encima de la cabeza en un solo movimiento.
cargada_man|Cargada con mancuernas|bisagra|man|gluteos|isquios,trapecio|c|2|p|Mancuernas junto a las piernas; con una bisagra de cadera explota hacia arriba y recíbelas sobre los hombros.
kb_clean_doble|Cargada con dos kettlebells|bisagra|kb|gluteos|isquios,hombros|c|2|p|Como la cargada con kettlebell de la app, pero con una en cada mano: guíalas pegadas al cuerpo para que no golpeen los antebrazos.
kb_clean_invertida|Cargada con kettlebell boca abajo|bisagra|kb|antebrazos|hombros,gluteos|c|2|p|Desde colgado, carga la kettlebell y recíbela con la base hacia arriba, apretando fuerte el asa para que no se caiga.
kb_jerk|Envión con kettlebell|empuje_v|kb|hombros|cuadriceps,triceps|c|2|p|Kettlebell en el hombro; dos pequeñas flexiones de rodillas: la primera la impulsa y en la segunda te metes debajo con el brazo estirado.
kb_push_press|Push press con kettlebell|empuje_v|kb|hombros|cuadriceps,triceps|c|2|p|Kettlebell en el hombro; flexiona un poco las rodillas y usa el impulso de las piernas para llevarla arriba.
pm_deficit|Peso muerto con déficit|bisagra|bar|gluteos|isquios,lumbar,cuadriceps|c|3|p|De pie sobre un disco o plataforma de 3 a 5 cm; la barra parte más abajo, así que mantén la espalda neutra desde el inicio.
press_suelo_barra|Press en el suelo con barra|empuje_h|bar|pecho|triceps,hombros|c|2|p|Tumbado en el suelo dentro del rack; baja la barra hasta que los codos toquen el suelo, pausa y empuja.
puente_gluteo_barra|Puente de glúteo con barra|gluteo|bar|gluteos|isquios|a|2|p|Tumbado en el suelo con la barra sobre la cadera (con almohadilla); empuja con los talones y sube la cadera hasta alinear muslos y tronco.
buenos_dias_banda|Buenos días con banda|bisagra|bnd|isquios|gluteos,lumbar|c|1|r|Pisa la banda y pásala por detrás del cuello sobre los hombros; inclínate con la cadera atrás y la espalda recta, y sube apretando los glúteos.
arrastre_trineo_arnes|Arrastre de trineo con arnés|cargar|trn|cuadriceps|gluteos,gemelos,cardio|c|2|r|Con el arnés puesto y el trineo detrás, camina hacia delante con pasos firmes y el tronco algo inclinado.
```
## 2. Inglés: nombres (`id|Name`)
```
cargada_potencia|Power clean
cargada|Squat clean
cargada_colgada|Hang clean
arrancada|Snatch
arrancada_potencia|Power snatch
arrancada_colgada|Hang snatch
dos_tiempos|Clean and jerk
envion|Split jerk
sentadilla_overhead|Overhead squat
cargada_press_barra|Barbell clean and press
thruster_barra|Barbell thruster
pm_sumo_tiron_alto|Sumo deadlift high pull
devil_press|Devil's press
cargada_man|Dumbbell clean
kb_clean_doble|Double kettlebell clean
kb_clean_invertida|Bottoms-up kettlebell clean
kb_jerk|Kettlebell jerk
kb_push_press|Kettlebell push press
pm_deficit|Deficit deadlift
press_suelo_barra|Barbell floor press
puente_gluteo_barra|Barbell glute bridge
buenos_dias_banda|Band good morning
arrastre_trineo_arnes|Sled drag with harness
```
## 3. Inglés: consejos (`id|Tip`)
```
cargada_potencia|Keep the bar close; drive hips and knees open explosively and catch it on your shoulders in a quarter squat with high elbows.
cargada|Like the power clean, but catch the bar in a full front squat and stand up from there.
cargada_colgada|Start standing with the bar at mid-thigh; dip with a hip hinge and explode up to catch it on your shoulders.
arrancada|Very wide grip; take the bar from the floor to overhead in one movement and catch it in a squat with arms locked.
arrancada_potencia|Like the snatch, but catch it overhead in a quarter squat; needs less mobility.
arrancada_colgada|From mid-thigh, dip with a hip hinge and explode to take the bar overhead.
dos_tiempos|Clean the bar to your shoulders, reset, then drive it overhead with a leg dip and catch it in a split.
envion|Bar on your shoulders; dip slightly, drive with your legs and drop under it with one foot forward and one back.
sentadilla_overhead|Bar overhead with a wide grip and locked arms; squat down keeping the bar over your midfoot. Start with a dowel.
cargada_press_barra|Clean the bar from the floor to your shoulders, then press it overhead without using your legs.
thruster_barra|Front squat with the bar on your shoulders and, as you stand, use the momentum to press it overhead.
pm_sumo_tiron_alto|Sumo stance with a close grip; lift the bar and, as your hips extend, pull it to your chest with high elbows (no higher than your shoulders).
devil_press|A burpee with your hands on two dumbbells, then swing them from the floor to overhead in one movement as you stand.
cargada_man|Dumbbells by your legs; hinge and explode up to catch them on your shoulders.
kb_clean_doble|Like the app's kettlebell clean, but with one in each hand: guide them close to your body so they don't bang your forearms.
kb_clean_invertida|From the hang, clean the kettlebell and catch it bottom-up, gripping the handle hard so it doesn't tip.
kb_jerk|Kettlebell in the rack; two small knee dips: the first drives it up and on the second you drop under with your arm locked.
kb_push_press|Kettlebell in the rack; dip slightly and use the drive from your legs to press it overhead.
pm_deficit|Stand on a plate or platform 3 to 5 cm high; the bar starts lower, so keep your back neutral from the first pull.
press_suelo_barra|Lying on the floor inside the rack; lower the bar until your elbows touch the floor, pause, and press.
puente_gluteo_barra|Lying on the floor with the bar over your hips (padded); drive through your heels and lift your hips until thighs and torso line up.
buenos_dias_banda|Stand on the band and loop it behind your neck over your shoulders; hinge with your hips back and a flat back, then rise squeezing your glutes.
arrastre_trineo_arnes|With the harness on and the sled behind you, walk forward with strong steps and your torso slightly leaning.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
cargada_potencia|Power clean|Barra junto ao corpo; estenda quadril e joelhos com força e receba-a nos ombros num agachamento curto com os cotovelos altos.
cargada|Clean (arremesso)|Como o power clean, mas receba a barra num agachamento frontal completo e levante-se dali.
cargada_colgada|Hang clean|Comece em pé com a barra no meio da coxa; desça um pouco com dobradiça de quadril e exploda para recebê-la nos ombros.
arrancada|Arranco (snatch)|Pegada bem aberta; leve a barra do chão até acima da cabeça em um só movimento e receba-a agachado com os braços estendidos.
arrancada_potencia|Power snatch|Como o arranco, mas receba-a acima da cabeça num agachamento curto; exige menos mobilidade.
arrancada_colgada|Hang snatch|Do meio da coxa, desça um pouco com dobradiça de quadril e exploda para levar a barra acima da cabeça.
dos_tiempos|Arremesso completo (clean and jerk)|Faça o clean até os ombros, respire e empurre a barra para cima com impulso das pernas, recebendo-a em afundo.
envion|Jerk em afundo (split jerk)|Barra nos ombros; flexione um pouco os joelhos, impulsione com as pernas e entre por baixo com um pé à frente e outro atrás.
sentadilla_overhead|Agachamento com barra acima da cabeça|Barra acima da cabeça com pegada aberta e braços travados; agache mantendo a barra sobre o meio do pé. Comece com um bastão.
cargada_press_barra|Clean e desenvolvimento com barra|Leve a barra do chão aos ombros com um clean e empurre-a para cima sem impulso das pernas.
thruster_barra|Thruster com barra|Agachamento frontal com a barra nos ombros e, ao subir, aproveite o impulso para empurrá-la acima da cabeça.
pm_sumo_tiron_alto|Levantamento terra sumô com puxada alta|Postura sumô com pegada fechada; suba a barra e, ao estender o quadril, puxe-a até o peito com os cotovelos altos (não acima dos ombros).
devil_press|Devil press|Um burpee com as mãos em dois halteres e, ao levantar, leve-os do chão até acima da cabeça em um só movimento.
cargada_man|Clean com halteres|Halteres ao lado das pernas; com uma dobradiça de quadril exploda para cima e receba-os nos ombros.
kb_clean_doble|Clean com duas kettlebells|Como o clean com kettlebell do app, mas com uma em cada mão: guie-as junto ao corpo para não baterem nos antebraços.
kb_clean_invertida|Clean com kettlebell invertida|Da posição pendurada, faça o clean e receba a kettlebell com a base para cima, apertando a alça para não cair.
kb_jerk|Jerk com kettlebell|Kettlebell no ombro; duas pequenas flexões de joelhos: a primeira impulsiona e na segunda você entra por baixo com o braço estendido.
kb_push_press|Push press com kettlebell|Kettlebell no ombro; flexione um pouco os joelhos e use o impulso das pernas para levá-la para cima.
pm_deficit|Levantamento terra com déficit|Em pé sobre uma anilha ou plataforma de 3 a 5 cm; a barra começa mais baixo, então mantenha as costas neutras desde o início.
press_suelo_barra|Supino no chão com barra|Deitado no chão dentro do rack; desça a barra até os cotovelos tocarem o chão, pause e empurre.
puente_gluteo_barra|Ponte de glúteo com barra|Deitado no chão com a barra sobre o quadril (com proteção); empurre com os calcanhares e suba o quadril até alinhar coxas e tronco.
buenos_dias_banda|Good morning com elástico|Pise no elástico e passe-o por trás do pescoço sobre os ombros; incline levando o quadril para trás com as costas retas e suba contraindo os glúteos.
arrastre_trineo_arnes|Arrasto de trenó com colete|Com o colete e o trenó atrás, caminhe para a frente com passos firmes e o tronco levemente inclinado.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
cargada_potencia:'kb_clean', cargada:'kb_clean', cargada_colgada:'kb_clean', arrancada:'kb_snatch', arrancada_potencia:'kb_snatch', arrancada_colgada:'kb_snatch', dos_tiempos:'kb_clean', envion:'ohp', sentadilla_overhead:'squat_front', cargada_press_barra:'kb_clean', thruster_barra:'thruster', pm_sumo_tiron_alto:'sumo_dl', devil_press:'burpee', cargada_man:'kb_clean', kb_clean_doble:'kb_clean', kb_clean_invertida:'kb_clean', kb_jerk:'ohp', kb_push_press:'ohp', pm_deficit:'deadlift', press_suelo_barra:'floor_press', puente_gluteo_barra:'bridge', buenos_dias_banda:'good_morning', arrastre_trineo_arnes:'walk_load'
```
Animación propia recomendable más adelante: cargada_potencia, sentadilla_overhead.

## 6. Técnica

`TEC_EX_ID`: cargada:'cargada_potencia', cargada_colgada:'cargada_potencia', arrancada_potencia:'arrancada', arrancada_colgada:'arrancada', dos_tiempos:'envion', cargada_press_barra:'kb_clean_press', thruster_barra:'thruster', cargada_man:'cargada_potencia', kb_clean_doble:'clean_kb', kb_clean_invertida:'clean_kb', kb_jerk:'envion', arrastre_trineo_arnes:'trineo'

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **cargada_potencia** — pasos: 1) Barra sobre el mediopié, agarre algo más ancho que los hombros y espalda recta. 2) Sube la barra pegada a las piernas hasta medio muslo. 3) Extiende cadera y rodillas con fuerza y tira con los hombros hacia arriba. 4) Mete los codos rápido y recibe la barra sobre los hombros en una sentadilla corta. · errores: Tirar con los brazos antes de extender la cadera. Separar la barra del cuerpo. Recibir con los codos bajos.
- **arrancada** — pasos: 1) Agarre muy ancho y barra sobre el mediopié, con la espalda recta. 2) Sube la barra pegada al cuerpo hasta la cadera. 3) Extiende cadera y rodillas con fuerza y métete debajo de la barra. 4) Recíbela arriba con los brazos estirados en sentadilla y levántate. · errores: Separar la barra del cuerpo. Recibir con los codos flexionados. Usar más peso del que dominas técnicamente.
- **envion** — pasos: 1) Barra apoyada en los hombros con los codos un poco adelantados. 2) Flexiona un poco las rodillas con el tronco recto. 3) Impulsa con las piernas y empuja la barra hacia arriba. 4) Métete debajo con un pie adelante y otro atrás, brazos bloqueados, y junta los pies. · errores: Inclinar el tronco hacia delante en el impulso. Empujar solo con los brazos. Recibir con los codos flexionados.
- **sentadilla_overhead** — pasos: 1) Sujeta la barra encima de la cabeza con agarre ancho y los brazos bloqueados. 2) Empuja la barra hacia arriba y junta un poco las escápulas. 3) Baja en sentadilla con el pecho alto, la barra siempre sobre el mediopié. 4) Sube sin dejar que la barra se vaya hacia delante. · errores: Dejar que la barra caiga hacia delante. Doblar los codos. Bajar más de lo que permite la movilidad de hombros y tobillos.
- **pm_sumo_tiron_alto** — pasos: 1) Pies muy abiertos y agarre cerrado en el centro de la barra. 2) Sube como en un peso muerto sumo con la espalda recta. 3) Al extender la cadera, tira de la barra hasta la altura del pecho con los codos altos. 4) Baja con control: primero los brazos y luego la cadera. · errores: Subir los codos por encima de los hombros. Tirar con los brazos antes de extender la cadera. Redondear la espalda al bajar.
- **devil_press** — pasos: 1) Haz un burpee con las manos sobre dos mancuernas. 2) Vuelve los pies junto a las mancuernas con la espalda recta. 3) Con una bisagra de cadera, balancea las mancuernas entre las piernas. 4) Llévalas encima de la cabeza en un solo movimiento y bájalas con control. · errores: Redondear la espalda al levantar las mancuernas. Usar los brazos en vez de la cadera. Usar demasiado peso.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.lumbar.ex` += 'cargada_potencia', 'cargada', 'cargada_colgada', 'arrancada', 'arrancada_potencia', 'arrancada_colgada', 'dos_tiempos', 'sentadilla_overhead', 'cargada_press_barra', 'pm_sumo_tiron_alto', 'devil_press', 'cargada_man', 'kb_clean_doble', 'pm_deficit', 'buenos_dias_banda'
- `INJURIES.muneca.ex` += 'cargada_potencia', 'cargada', 'cargada_colgada', 'arrancada', 'arrancada_potencia', 'arrancada_colgada', 'dos_tiempos', 'envion', 'devil_press', 'cargada_man', 'kb_clean_invertida'
- `INJURIES.rodilla.ex` += 'cargada', 'arrancada', 'sentadilla_overhead', 'thruster_barra'
- `INJURIES.hombro.ex` += 'arrancada', 'arrancada_potencia', 'arrancada_colgada', 'dos_tiempos', 'envion', 'sentadilla_overhead', 'cargada_press_barra', 'thruster_barra', 'pm_sumo_tiron_alto', 'devil_press', 'kb_jerk', 'kb_push_press'
- `HIGH_IMPACT` += 'devil_press' (ya quedan fuera en embarazo por esta lista)
- `EMB_EVITA` += 'press_suelo_barra', 'puente_gluteo_barra' (press tumbado en banco o en el suelo, o abdominal intenso: regla ACOG 2020 de la app)

## 8. Fuentes por ejercicio

- cargada_potencia ← C0553 «Power Clean» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Power_Clean) · licencia/uso: Dudosa (no copiar texto)
- cargada ← C0164 «Clean» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Clean) · licencia/uso: Dudosa (no copiar texto)
- cargada_colgada ← C0316 «Hang Clean» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Hang_Clean) · licencia/uso: Dudosa (no copiar texto)
- arrancada ← C0723 «Snatch» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Snatch) · licencia/uso: Dudosa (no copiar texto)
- arrancada_potencia ← C0557 «Power Snatch» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Power_Snatch) · licencia/uso: Dudosa (no copiar texto)
- arrancada_colgada ← C0318 «Hang Snatch» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Hang_Snatch) · licencia/uso: Dudosa (no copiar texto)
- dos_tiempos ← C0165 «Clean and Jerk» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Clean_and_Jerk) · licencia/uso: Dudosa (no copiar texto)
- envion ← C0737 «Split Jerk» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Split_Jerk) · licencia/uso: Dudosa (no copiar texto)
- sentadilla_overhead ← C0529 «Overhead Squat» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Overhead_Squat) · licencia/uso: Dudosa (no copiar texto)
- cargada_press_barra ← C0166 «Clean and Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Clean_and_Press) · licencia/uso: Dudosa (no copiar texto)
- thruster_barra ← C0945 «Barbell Thruster» · ExRx.net · https://exrx.net/Lists/ExList/BackWt (y listas ThighWt, WaistWt, ArmWt) · licencia/uso: Propietaria (no copiar texto)
- pm_sumo_tiron_alto ← C0944 «Barbell Sumo Deadlift High Pull» · ExRx.net · https://exrx.net/Lists/ExList/BackWt (y listas ThighWt, WaistWt, ArmWt) · licencia/uso: Propietaria (no copiar texto)
- devil_press ← C1232 «Devil’s Press» · wger.de · https://wger.de/en/exercise/1556/view · licencia/uso: CC-BY-SA 4 · autor: Settebello (atribución obligatoria)
- cargada_man ← C0226 «Dumbbell Clean» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Dumbbell_Clean) · licencia/uso: Dudosa (no copiar texto)
- kb_clean_doble ← C0838 «Two-Arm Kettlebell Clean» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Two-Arm_Kettlebell_Clean) · licencia/uso: Dudosa (no copiar texto)
- kb_clean_invertida ← C0099 «Bottoms-Up Clean From The Hang Position» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Bottoms-Up_Clean_From_The_Hang_Position) · licencia/uso: Dudosa (no copiar texto)
- kb_jerk ← C0508 «One-Arm Kettlebell Jerk» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One-Arm_Kettlebell_Jerk) · licencia/uso: Dudosa (no copiar texto)
- kb_push_press ← C0511 «One-Arm Kettlebell Push Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One-Arm_Kettlebell_Push_Press) · licencia/uso: Dudosa (no copiar texto)
- pm_deficit ← C0207 «Deficit Deadlift» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Deficit_Deadlift) · licencia/uso: Dudosa (no copiar texto)
- press_suelo_barra ← C0278 «Floor Press» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Floor_Press) · licencia/uso: Dudosa (no copiar texto)
- puente_gluteo_barra ← C0049 «Barbell Glute Bridge» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Barbell_Glute_Bridge) · licencia/uso: Dudosa (no copiar texto)
- buenos_dias_banda ← C0037 «Band Good Morning» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Band_Good_Morning) · licencia/uso: Dudosa (no copiar texto)
- arrastre_trineo_arnes ← C0697 «Sled Drag - Harness» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Sled_Drag_-_Harness) · licencia/uso: Dudosa (no copiar texto)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0143 «Car Deadlift» → **⚠ No recomendado**. Levantar un coche: strongman de competición, riesgo alto y equipo inaccesible.
- C0163 «Circus Bell» → **⚠ No recomendado**. Circus bell: strongman de competición, riesgo alto para hombro y espalda.
- C0181 «Conan's Wheel» → **⚠ No recomendado**. Rueda de Conan: strongman de competición, carga extrema sobre la columna.
- C0374 «Keg Load» → **⚠ No recomendado**. Carga de barril: strongman de competición, riesgo lumbar alto.
- C0084 «Bent Press» → **⚠ No recomendado**. Bent press: levantamiento antiguo con mucha torsión de columna y carga sobre un hombro.
- C0554 «Power Clean from Blocks» → **Absorbido**. Cargada de potencia.
- C0711 «Smith Machine Hang Power Clean» → **Absorbido**. Cargada de potencia.
- C0168 «Clean from Blocks» → **Absorbido**. Cargada.
- C0736 «Split Clean» → **Absorbido**. Cargada.
- C0317 «Hang Clean - Below the Knees» → **Absorbido**. Cargada colgada.
- C0726 «Snatch from Blocks» → **Absorbido**. Arrancada.
- C0739 «Split Snatch» → **Absorbido**. Arrancada.
- C0558 «Power Snatch from Blocks» → **Absorbido**. Arrancada de potencia.
- C0319 «Hang Snatch - Below Knees» → **Absorbido**. Arrancada colgada.
- C0555 «Power Jerk» → **Absorbido**. Envión.
- C1433 «Jerk OL» → **Absorbido**. Envión.
- C0742 «Squat Jerk» → **Absorbido**. Envión.
- C0388 «Kettlebell Sumo High Pull» → **Absorbido**. Peso muerto sumo con tirón alto.
- C1377 «High Pull» → **Absorbido**. Peso muerto sumo con tirón alto.
- C1265 «Dumbbell Hang Power Cleans» → **Absorbido**. Cargada con mancuernas.
- C0213 «Double Kettlebell Alternating Hang Clean» → **Absorbido**. Cargada con dos kettlebells.
- C0017 «Alternating Hang Clean» → **Absorbido**. Cargada con dos kettlebells.
- C0514 «One-Arm Kettlebell Split Jerk» → **Absorbido**. Envión con kettlebell.
- C0839 «Two-Arm Kettlebell Jerk» → **Absorbido**. Envión con kettlebell.
- C0214 «Double Kettlebell Jerk» → **Absorbido**. Envión con kettlebell.
- C0506 «One-Arm Kettlebell Clean and Jerk» → **Absorbido**. Envión con kettlebell.
- C0215 «Double Kettlebell Push Press» → **Absorbido**. Push press con kettlebell.
- C0279 «Floor Press with Chains» → **Absorbido**. Press en el suelo con barra.
- C0038 «Band Good Morning (Pull Through)» → **Absorbido**. Buenos días con banda.
- C0073 «Bench Press - Powerlifting» → **Ya en app**. press_banca.
- C0376 «Kettlebell Dead Clean» → **Ya en app**. kb_clean desde el suelo.
- C0380 «Kettlebell Hang Clean» → **Ya en app**. kb_clean colgada.
- C0966 «Lateral Leg Swing» → **Lote 15**. Movilidad de cadera.
- C0967 «Leg Swing» → **Lote 15**. Movilidad de cadera.
- C0167 «Clean Deadlift» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0169 «Clean Pull» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0170 «Clean Shrug» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0283 «Frankenstein Squat» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0323 «Heaving Snatch Balance» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0369 «Jerk Balance» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0370 «Jerk Dip Squat» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0476 «Muscle Snatch» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0486 «Olympic Squat» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0580 «Rack Delivery» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0724 «Snatch Balance» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0725 «Snatch Deadlift» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0727 «Snatch Pull» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0728 «Snatch Shrug» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0611 «Romanian Deadlift from Deficit» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0863 «Wide Stance Stiff Legs» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0404 «Kneeling Jump Squat» → **No aporta**. Ejercicio técnico de halterofilia de competición; no aporta a la app.
- C0074 «Bench Press - With Bands» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0075 «Bench Press with Chains» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0090 «Board Press» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0103 «Box Squat with Bands» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0104 «Box Squat with Chains» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0148 «Chain Handle Extension» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0149 «Chain Press» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0194 «Deadlift with Bands» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0195 «Deadlift with Chains» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0306 «Good Morning off Pins» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0320 «Hanging Bar Good Morning» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0329 «Hip Lift with Band» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0406 «Kneeling Squat» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0543 «Pin Presses» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0581 «Rack Pull with Bands» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0586 «Reverse Band Bench Press» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0587 «Reverse Band Box Squat» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0588 «Reverse Band Deadlift» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0589 «Reverse Band Power Squat» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0590 «Reverse Band Sumo Deadlift» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0646 «Seated Good Mornings» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0730 «Speed Box Squat» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0731 «Speed Squats» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0744 «Squat with Chains» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0807 «Sumo Deadlift with Bands» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0808 «Sumo Deadlift with Chains» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C1463 «Larsen Press» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C1561 «Pause Bench» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C1572 «Pin OHP» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C1573 «Pin Squat» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C1773 «Speed Deadlift» → **No aporta**. Técnica avanzada de powerlifting (bandas, cadenas, pins o velocidad); no aporta a la app.
- C0028 «Atlas Stone Trainer» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0029 «Atlas Stones» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0030 «Axle Deadlift» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0187 «Crucifix» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0431 «Log Lift» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0559 «Power Stairs» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0604 «Rickshaw Carry» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0605 «Rickshaw Deadlift» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0621 «Sandbag Load» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0824 «Tire Flip» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0877 «Yoke Walk» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C1372 «Hercules Pillars» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0703 «Sledgehammer Swings» → **No aporta**. Requiere equipo de strongman (piedras, eje, rickshaw, yugo, neumático, mazo o saco); se puede valorar si la app añade ese equipo.
- C0069 «Bear Crawl Sled Drags» → **No aporta**. Variante de trineo; la app ya tiene empuje y arrastre.
- C0282 «Forward Drag with Press» → **No aporta**. Combinación rara con trineo.
- C0698 «Sled Overhead Backward Walk» → **No aporta**. Variante de trineo poco útil.
- C0699 «Sled Overhead Triceps Extension» → **No aporta**. Variante de trineo poco útil.
- C0701 «Sled Reverse Flye» → **No aporta**. Variante de trineo poco útil.
- C0702 «Sled Row» → **No aporta**. Variante de trineo poco útil.
- C0216 «Double Kettlebell Snatch» → **No aporta**. Cubierto por la arrancada con kettlebell de la app.
- C0515 «One-Arm Kettlebell Split Snatch» → **No aporta**. Cubierto por la arrancada con kettlebell de la app.
- C0885 «Kettlebell Two Arm Swing Catch» → **No aporta**. Variante rara del swing.
- C0886 «Kettlebell Swing Snatch» → **No aporta**. Cubierto por la arrancada con kettlebell de la app.
- C0519 «One-Arm Open Palm Kettlebell Clean» → **No aporta**. Variante rara de la cargada con kettlebell.
- C0524 «Open Palm Kettlebell Clean» → **No aporta**. Variante rara de la cargada con kettlebell.
- C0947 «Dumbbell Low Swing» → **No aporta**. Cubierto por el swing con kettlebell.
- C0408 «Landmine Linear Jammer» → **No aporta**. Cubierto por el press con landmine de la app.
- C0686 «Single-Arm Linear Jammer» → **No aporta**. Cubierto por el press con landmine de la app.
