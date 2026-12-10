# Lote 6 · Triceps — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 6 · Triceps»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
ext_triceps_man_unilateral|Extensión de tríceps por encima de la cabeza a una mano|extension|man|triceps||a|1|p|Codo apuntando al techo y cerca de la cabeza; baja la mancuerna detrás de la nuca y estira el brazo sin mover el codo.
flexiones_cerradas_inclinadas|Flexiones inclinadas con agarre cerrado|empuje_h|pc|triceps|pecho,hombros|c|1|r|Manos juntas sobre un banco o mesa y codos rozando el cuerpo al bajar; es el paso previo a las flexiones diamante.
ext_triceps_toalla|Extensión de tríceps isométrica con toalla|extension|pc|triceps||a|1|t|Toalla detrás de la espalda: una mano arriba la estira hacia el techo y la otra abajo resiste. Cambia de lado.
ext_triceps_trx|Extensión de tríceps en TRX|extension|trx|triceps|abdomen|a|2|r|De espaldas al anclaje, inclinado hacia delante con los brazos estirados; dobla solo los codos para llevar las manos a la frente y vuelve.
fondos_suelo|Fondos en el suelo|extension|pc|triceps|hombros|c|1|r|Sentado con las manos detrás y los dedos hacia ti; levanta la cadera y dobla los codos hacia atrás para bajar y subir.
```
## 2. Inglés: nombres (`id|Name`)
```
ext_triceps_man_unilateral|Single-arm overhead dumbbell extension
flexiones_cerradas_inclinadas|Close-grip incline push-ups
ext_triceps_toalla|Isometric towel triceps extension
ext_triceps_trx|TRX triceps extension
fondos_suelo|Floor dips
```
## 3. Inglés: consejos (`id|Tip`)
```
ext_triceps_man_unilateral|Elbow pointing at the ceiling and close to your head; lower the dumbbell behind your neck and straighten your arm without moving the elbow.
flexiones_cerradas_inclinadas|Hands close together on a bench or table and elbows brushing your sides as you lower; it's the step before diamond push-ups.
ext_triceps_toalla|Towel behind your back: the top hand pulls it toward the ceiling while the bottom hand resists. Switch sides.
ext_triceps_trx|Facing away from the anchor, leaning forward with arms straight; bend only your elbows to bring your hands to your forehead, then press back.
fondos_suelo|Seated with hands behind you, fingers pointing toward you; lift your hips and bend your elbows back to lower and rise.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
ext_triceps_man_unilateral|Extensão de tríceps acima da cabeça com um braço|Cotovelo apontando para o teto e perto da cabeça; desça o halter atrás da nuca e estenda o braço sem mover o cotovelo.
flexiones_cerradas_inclinadas|Flexões inclinadas com pegada fechada|Mãos juntas sobre um banco ou mesa e cotovelos rente ao corpo ao descer; é o passo antes da flexão diamante.
ext_triceps_toalla|Extensão de tríceps isométrica com toalha|Toalha atrás das costas: a mão de cima puxa para o teto e a de baixo resiste. Troque de lado.
ext_triceps_trx|Extensão de tríceps no TRX|De costas para a ancoragem, inclinado para a frente com os braços estendidos; dobre só os cotovelos levando as mãos à testa e volte.
fondos_suelo|Mergulho no chão|Sentado com as mãos atrás e os dedos voltados para você; levante o quadril e dobre os cotovelos para trás para descer e subir.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
ext_triceps_man_unilateral:'oh_ext', flexiones_cerradas_inclinadas:'pushup_incl', ext_triceps_toalla:'oh_ext', ext_triceps_trx:'pushup_incl', fondos_suelo:'bench_dips'
```
Animación propia recomendable más adelante: ext_triceps_toalla.

## 6. Técnica

`TEC_EX_ID`: flexiones_cerradas_inclinadas:'cerrado', fondos_suelo:'fondos_banco'

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **ext_triceps_toalla** — pasos: 1) Sujeta una toalla detrás de la espalda: una mano por encima del hombro y la otra a la altura de la cintura. 2) Con el codo de arriba apuntando al techo, intenta estirar ese brazo. 3) La mano de abajo tira en sentido contrario para que no se mueva. 4) Aguanta el tiempo marcado respirando con normalidad y cambia de lado. · errores: Aguantar la respiración. Dejar que el codo de arriba se abra hacia el lado. Arquear la espalda.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.codo.ex` += 'ext_triceps_man_unilateral', 'flexiones_cerradas_inclinadas', 'ext_triceps_trx', 'fondos_suelo'
- `INJURIES.hombro.ex` += 'fondos_suelo'
- `INJURIES.muneca.ex` += 'fondos_suelo'

## 8. Fuentes por ejercicio

- ext_triceps_man_unilateral ← C0783 «Standing One-Arm Dumbbell Triceps Extension» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Standing_One-Arm_Dumbbell_Triceps_Extension) · licencia/uso: Dudosa (no copiar texto)
- flexiones_cerradas_inclinadas ← C0349 «Incline Push-Up Close-Grip» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Incline_Push-Up_Close-Grip) · licencia/uso: Dudosa (no copiar texto)
- ext_triceps_toalla ← C0792 «Standing Towel Triceps Extension» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Standing_Towel_Triceps_Extension) · licencia/uso: Dudosa (no copiar texto)
- ext_triceps_trx ← C0990 «TRX Overhead Triceps Extension» · ACE Exercise Library · https://www.acefitness.org/resources/everyone/exercise-library/ · licencia/uso: Propietaria (no copiar texto)
- fondos_suelo ← C1317 «Floor dips» · wger.de · https://wger.de/en/exercise/1000/view · licencia/uso: CC-BY-SA 4 · autor: s/d (atribución obligatoria)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0903 «Suspended Triceps Extension» → **Absorbido**. Igual que la extensión en TRX.
- C0092 «Body-Up» → **Ya en app**. ext_triceps_cuerpo.
- C0659 «Seated Triceps Press» → **Ya en app**. ext_triceps_man sentado.
- C0831 «Triceps Overhead Extension with Rope» → **Ya en app**. ext_polea_cabeza.
- C0834 «Triceps Pushdown - V-Bar Attachment» → **Ya en app**. ext_triceps_polea con barra en V.
- C0073 «Bench Press - Powerlifting» → **Lote 11**. Powerlifting.
- C0075 «Bench Press with Chains» → **Lote 11**. Powerlifting.
- C0090 «Board Press» → **Lote 11**. Powerlifting.
- C0148 «Chain Handle Extension» → **Lote 11**. Powerlifting.
- C0278 «Floor Press» → **Lote 11**. Powerlifting.
- C0279 «Floor Press with Chains» → **Lote 11**. Powerlifting.
- C0543 «Pin Presses» → **Lote 11**. Powerlifting.
- C0586 «Reverse Band Bench Press» → **Lote 11**. Powerlifting.
- C0699 «Sled Overhead Triceps Extension» → **Lote 11**. Trineo.
- C0810 «Supine Chest Throw» → **Lote 12**. Pliometría con balón.
- C0531 «Overhead Triceps» → **Lote 14**. Estiramiento.
- C0830 «Tricep Side Stretch» → **Lote 14**. Estiramiento.
- C0041 «Band Skull Crusher» → **No aporta**. Cubierto por la extensión con banda de la app.
- C0118 «Cable Incline Triceps Extension» → **No aporta**. Variante de extensión en polea.
- C0122 «Cable Lying Triceps Extension» → **No aporta**. Variante de extensión en polea.
- C0123 «Cable One Arm Tricep Extension» → **No aporta**. Variante de extensión en polea.
- C0400 «Kneeling Cable Triceps Extension» → **No aporta**. Variante de extensión en polea.
- C0435 «Low Cable Triceps Extension» → **No aporta**. Variante de extensión en polea.
- C0173 «Close-Grip Dumbbell Press» → **No aporta**. Cubierto por el press con mancuernas juntas (lote 1).
- C0176 «Close-Grip EZ-Bar Press» → **No aporta**. Cubierto por el press cerrado de la app.
- C0178 «Close-Grip Push-Up off of a Dumbbell» → **No aporta**. Cubierto por las flexiones diamante de la app.
- C0197 «Decline Close-Grip Bench To Skull Crusher» → **No aporta**. Combinación de press cerrado y press francés.
- C0201 «Decline Dumbbell Triceps Extension» → **No aporta**. Variante del press francés con mancuernas.
- C0202 «Decline EZ Bar Triceps Extension» → **No aporta**. Variante del press francés con barra Z.
- C0237 «Dumbbell One-Arm Triceps Extension» → **No aporta**. Variante del press francés con mancuernas.
- C0251 «Dumbbell Tricep Extension -Pronated Grip» → **No aporta**. Variante del press francés con mancuernas.
- C0495 «One Arm Pronated Dumbbell Triceps Extension» → **No aporta**. Variante del press francés con mancuernas.
- C0496 «One Arm Supinated Dumbbell Triceps Extension» → **No aporta**. Variante del press francés con mancuernas.
- C0337 «Incline Barbell Triceps Extension» → **No aporta**. Variante del press francés.
- C0382 «Kettlebell Overhead Triceps Extension» → **No aporta**. Cubierto por la extensión por encima de la cabeza de la app.
- C0445 «Lying Close-Grip Barbell Triceps Extension Behind The Head» → **No aporta**. Variante del press francés.
- C0446 «Lying Close-Grip Barbell Triceps Press To Chin» → **No aporta**. Variante del press francés.
- C0493 «One Arm Floor Press» → **No aporta**. Press en el suelo a una mano con barra: raro e inestable.
- C0628 «Seated Bent-Over One-Arm Dumbbell Triceps Extension» → **No aporta**. Variante de la patada de tríceps.
- C0630 «Seated Bent-Over Two-Arm Dumbbell Triceps Extension» → **No aporta**. Variante de la patada de tríceps.
- C0751 «Standing Bent-Over One-Arm Dumbbell Triceps Extension» → **No aporta**. Variante de la patada de tríceps.
- C0752 «Standing Bent-Over Two-Arm Dumbbell Triceps Extension» → **No aporta**. Variante de la patada de tríceps.
- C0709 «Smith Machine Close-Grip Bench Press» → **No aporta**. Variante del press cerrado en Smith.
- C0778 «Standing Low-Pulley One-Arm Triceps Extension» → **No aporta**. Variante de la extensión en polea por encima de la cabeza.
- C0784 «Standing Overhead Barbell Triceps Extension» → **No aporta**. Cubierto por las extensiones por encima de la cabeza de la app.
- C0855 «Weighted Bench Dip» → **No aporta**. La app ya crea sola los fondos en banco con lastre.
- C1320 «Floor Skull Crusher» → **No aporta**. Variante del press francés.
- C1405 «Incline Close Grip Barbell Bench Press» → **No aporta**. Variante del press cerrado.
- C1519 «Lying Triceps Kickback» → **No aporta**. Variante de la patada de tríceps.
