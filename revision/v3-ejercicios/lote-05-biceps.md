# Lote 5 · Biceps — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 5 · Biceps»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
curl_inverso_man|Curl inverso con mancuernas|curl|man|antebrazos|biceps|a|1|p|Palmas hacia abajo todo el recorrido y codos quietos a los lados; sube sin balancear el cuerpo.
curl_trx|Curl de bíceps en TRX|curl|trx|biceps|antebrazos|a|1|r|Inclinado hacia atrás con los brazos al frente y las palmas arriba; dobla los codos y lleva las manos hacia la frente sin bajar los codos.
kb_curl|Curl con kettlebell|curl|kb|biceps|antebrazos|a|1|p|Sujeta la kettlebell por el asa (a una o dos manos) y sube con los codos pegados; el peso cuelga y exige más al agarre.
pronosupinacion_man|Pronosupinación con mancuerna|curl|man+ban|antebrazos||a|1|r|Antebrazo apoyado y mancuerna sujeta por un extremo; gira la palma hacia arriba y hacia abajo despacio.
curl_dedos|Curl de dedos con barra|curl|bar+ban|antebrazos||a|1|p|Deja rodar la barra hasta la punta de los dedos y ciérralos para volver a subirla.
colgarse_una_mano|Colgarse a una mano|cargar|dom|antebrazos|dorsales,hombros|a|3|t|Cuélgate de una mano con el hombro activo, sin dejarlo caer del todo; empieza con pocos segundos.
```
## 2. Inglés: nombres (`id|Name`)
```
curl_inverso_man|Dumbbell reverse curl
curl_trx|TRX biceps curl
kb_curl|Kettlebell curl
pronosupinacion_man|Dumbbell forearm rotation
curl_dedos|Barbell finger curls
colgarse_una_mano|One-arm dead hang
```
## 3. Inglés: consejos (`id|Tip`)
```
curl_inverso_man|Palms down the whole way and elbows still at your sides; curl up without swinging your body.
curl_trx|Leaning back with arms in front, palms up; bend your elbows and bring your hands toward your forehead without dropping your elbows.
kb_curl|Hold the kettlebell by the handle (one or two hands) and curl with elbows tucked; the hanging weight challenges your grip more.
pronosupinacion_man|Forearm supported and dumbbell held at one end; slowly turn your palm up and then down.
curl_dedos|Let the bar roll down to your fingertips, then close your fingers to roll it back up.
colgarse_una_mano|Hang from one hand with your shoulder engaged, not fully dropped; start with just a few seconds.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
curl_inverso_man|Rosca inversa com halteres|Palmas para baixo o tempo todo e cotovelos parados ao lado do corpo; suba sem balançar.
curl_trx|Rosca bíceps no TRX|Inclinado para trás com os braços à frente e palmas para cima; dobre os cotovelos e leve as mãos à testa sem baixar os cotovelos.
kb_curl|Rosca com kettlebell|Segure a kettlebell pela alça (com uma ou duas mãos) e suba com os cotovelos colados; o peso pendurado exige mais da pegada.
pronosupinacion_man|Pronossupinação com halter|Antebraço apoiado e halter segurado por uma ponta; gire a palma para cima e para baixo devagar.
curl_dedos|Rosca de dedos com barra|Deixe a barra rolar até a ponta dos dedos e feche-os para subi-la de novo.
colgarse_una_mano|Suspensão com um braço|Pendure-se em uma mão com o ombro ativo, sem deixá-lo cair totalmente; comece com poucos segundos.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
curl_inverso_man:'curl', curl_trx:'row_trx', kb_curl:'curl', pronosupinacion_man:'wrist', curl_dedos:'wrist', colgarse_una_mano:'hang'
```
## 6. Técnica

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **pronosupinacion_man** — pasos: 1) Apoya el antebrazo en un banco o en el muslo con la muñeca por fuera. 2) Sujeta una mancuerna ligera por un extremo, en vertical. 3) Gira despacio la palma hacia arriba y luego hacia abajo. 4) Haz el mismo número de repeticiones con cada brazo. · errores: Usar demasiado peso. Mover el codo en lugar de girar el antebrazo. Ir rápido.
- **curl_dedos** — pasos: 1) Sentado, antebrazos sobre los muslos o un banco, palmas arriba y barra en las manos. 2) Abre los dedos y deja que la barra ruede hasta las puntas. 3) Cierra los dedos con fuerza para enrollar la barra de vuelta. 4) Termina con un pequeño curl de muñeca. · errores: Usar tanto peso que la barra se cae. Levantar los antebrazos. Hacerlo con prisa.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.codo.ex` += 'curl_inverso_man'
- `INJURIES.hombro.ex` += 'colgarse_una_mano'

## 8. Fuentes por ejercicio

- curl_inverso_man ← C0763 «Standing Dumbbell Reverse Curl» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Standing_Dumbbell_Reverse_Curl) · licencia/uso: Dudosa (no copiar texto)
- curl_trx ← C0989 «TRX Biceps Curl» · ACE Exercise Library · https://www.acefitness.org/resources/everyone/exercise-library/ · licencia/uso: Propietaria (no copiar texto)
- kb_curl ← C1549 «one-handed kettlebell curls» · wger.de · https://wger.de/en/exercise/975/view · licencia/uso: CC-BY-SA 4 · autor: clafal (atribución obligatoria)
- pronosupinacion_man ← C0235 «Dumbbell Lying Supination» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Dumbbell_Lying_Supination) · licencia/uso: Dudosa (no copiar texto)
- curl_dedos ← C0272 «Finger Curls» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Finger_Curls) · licencia/uso: Dudosa (no copiar texto)
- colgarse_una_mano ← C0498 «One Handed Hang» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One_Handed_Hang) · licencia/uso: Dudosa (no copiar texto)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0904 «Suspended Arm Curl» → **Absorbido**. Curl en TRX (curl_trx).
- C1851 «TRX hammer curl» → **Absorbido**. Variante martillo del curl en TRX.
- C1855 «Trx Single Arm Bicep Curl» → **Absorbido**. Variante a un brazo del curl en TRX.
- C1213 «Curl with kettlebell two hands» → **Absorbido**. Variante a dos manos del curl con kettlebell.
- C0233 «Dumbbell Lying Pronation» → **Absorbido**. Junto con la supinación en pronosupinacion_man.
- C0239 «Dumbbell Prone Incline Curl» → **Ya en app**. curl_arana (pecho apoyado en banco inclinado).
- C0526 «Overhead Cable Curl» → **Ya en app**. curl_polea_alta.
- C0637 «Seated Dumbbell Curl» → **Ya en app**. curl_man sentado.
- C0012 «Alternate Incline Dumbbell Curl» → **Ya en app**. curl_inclinado alterno.
- C1258 «Dumbbell drag curls» → **Ya en app**. curl_arrastre con mancuernas.
- C0535 «Palms-Down Wrist Curl Over A Bench» → **Ya en app**. ext_muneca con barra.
- C0657 «Seated Palms-Down Barbell Wrist Curl» → **Ya en app**. ext_muneca con barra, sentado.
- C0654 «Seated One-Arm Dumbbell Palms-Up Wrist Curl» → **Ya en app**. curl_muneca a un brazo.
- C0653 «Seated One-Arm Dumbbell Palms-Down Wrist Curl» → **Ya en app**. ext_muneca a un brazo.
- C0099 «Bottoms-Up Clean From The Hang Position» → **Lote 11**. Kettlebell atlético.
- C0604 «Rickshaw Carry» → **Lote 11**. Strongman.
- C1372 «Hercules Pillars» → **Lote 11**. Strongman (agarre).
- C0105 «Brachialis-SMR» → **Lote 14**. Autoliberación con rodillo.
- C0401 «Kneeling Forearm Stretch» → **Lote 14**. Estiramiento.
- C0631 «Seated Biceps» → **Lote 14**. Estiramiento.
- C0754 «Standing Biceps Stretch» → **Lote 14**. Estiramiento.
- C0874 «Wrist Circles» → **Lote 14**. Movilidad.
- C1317 «Floor dips» → **Lote 6**. Tríceps.
- C1320 «Floor Skull Crusher» → **Lote 6**. Tríceps.
- C1405 «Incline Close Grip Barbell Bench Press» → **Lote 6**. Tríceps.
- C1519 «Lying Triceps Kickback» → **Lote 6**. Tríceps.
- C1558 «Parallel Bar Hold» → **Lote 13**. Calistenia.
- C1459 «L-Sit Pull-ups» → **Lote 13**. Calistenia.
- C0991 «TRX Hamstrings Curl» → **Lote 9**. Isquiotibiales.
- C0046 «Barbell Curls Lying Against An Incline» → **No aporta**. Variante del curl con barra.
- C0124 «Cable Preacher Curl» → **No aporta**. La app ya tiene cuatro curls de predicador.
- C0134 «Cable Wrist Curl» → **No aporta**. Variante del curl de muñeca.
- C0174 «Close-Grip EZ Bar Curl» → **No aporta**. Variante de agarre del curl con barra Z.
- C0175 «Close-Grip EZ-Bar Curl with Band» → **No aporta**. Curl con barra Z y banda: técnica avanzada sin interés para la app.
- C0179 «Close-Grip Standing Barbell Curl» → **No aporta**. Variante de agarre del curl con barra.
- C0276 «Flexor Incline Dumbbell Curls» → **No aporta**. Variante del curl inclinado.
- C0346 «Incline Hammer Curls» → **No aporta**. Variante del curl martillo.
- C0347 «Incline Inner Biceps Curl» → **No aporta**. Variante del curl inclinado.
- C0442 «Lying Cable Curl» → **No aporta**. Variante del curl en polea.
- C0444 «Lying Close-Grip Bar Curl On High Pulley» → **No aporta**. Variante del curl en polea.
- C0453 «Lying High Bench Barbell Curl» → **No aporta**. Cubierto por el curl araña de la app.
- C0459 «Lying Supine Dumbbell Curl» → **No aporta**. Cubierto por el curl inclinado de la app.
- C0561 «Preacher Hammer Dumbbell Curl» → **No aporta**. Variante del curl de predicador.
- C0592 «Reverse Barbell Preacher Curls» → **No aporta**. Variante del curl inverso.
- C0593 «Reverse Cable Curl» → **No aporta**. Variante del curl inverso.
- C0601 «Reverse Plate Curls» → **No aporta**. Variante del curl inverso.
- C0636 «Seated Close-Grip Concentration Barbell Curl» → **No aporta**. Variante del curl concentrado.
- C0638 «Seated Dumbbell Inner Biceps Curl» → **No aporta**. Variante del curl con mancuernas.
- C0660 «Seated Two-Arm Palms-Up Low-Pulley Wrist Curl» → **No aporta**. Variante del curl de muñeca.
- C0760 «Standing Concentration Curl» → **No aporta**. Variante del curl concentrado.
- C0773 «Standing Inner-Biceps Curl» → **No aporta**. Variante del curl con mancuernas.
- C0780 «Standing Olympic Plate Hand Squeeze» → **No aporta**. Cubierto por el gripper y la pinza con discos de la app.
- C0781 «Standing One-Arm Cable Curl» → **No aporta**. Variante del curl en polea.
- C0782 «Standing One-Arm Dumbbell Curl Over Incline Bench» → **No aporta**. Cubierto por el curl de predicador con mancuerna.
- C0787 «Standing Palms-Up Barbell Behind The Back Wrist Curl» → **No aporta**. Variante del curl de muñeca.
- C0870 «Wide-Grip Standing Barbell Curl» → **No aporta**. Variante de agarre del curl con barra.
- C0876 «Wrist Rotations with Straight Bar» → **No aporta**. Cubierto por el rodillo de muñeca de la app.
- C0880 «Zottman Preacher Curl» → **No aporta**. Variante del curl Zottman de la app.
- C1055 «Axe Hold» → **No aporta**. Ejercicio de agarre muy raro.
- C1109 «Biceps Close Grip Pull Down» → **No aporta**. Cubierto por el jalón supino de la app.
- C1147 «Cable Concentration Curl» → **No aporta**. Variante del curl concentrado.
- C1238 «Double Kettlebell Clean and Press» → **No aporta**. Cubierto por la cargada y press con kettlebell (lote 3).
- C1249 «Dumbbell bicep curl to press» → **No aporta**. Combinación de curl y press, que ya están.
- C1251 «Dumbbell Cheat Curl» → **No aporta**. Técnica de trampa, no ejercicio.
- C1290 «Dumbbell wide bicep curls» → **No aporta**. Variante de agarre del curl con mancuernas.
- C1313 «Finger Pushup» → **No aporta**. Flexiones sobre las puntas de los dedos: mucho riesgo para los dedos y poco aporte.
- C1314 «Fingerboard 20 mm edge» → **No aporta**. Requiere tabla de escalada (multipresa); se puede valorar si la app añade escalada.
- C1604 «Pullup on fingerboard» → **No aporta**. Requiere tabla de escalada.
- C1762 «Sloper hanging» → **No aporta**. Requiere tabla de escalada.
- C1350 «Glute Bridge Single-Arm Press» → **No aporta**. Combinación rara de puente y press.
- C1850 «TRX gorilla biceps curl» → **No aporta**. Variante del curl en TRX.
