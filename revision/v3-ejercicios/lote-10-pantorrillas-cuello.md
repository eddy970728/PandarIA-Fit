# Lote 10 · Pantorrillas-cuello — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 10 · Pantorrillas-cuello»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
retraccion_cervical|Retracción cervical (chin tuck)|movilidad|pc|trapecio||a|1|r|Mirando al frente, lleva la cabeza hacia atrás como si hicieras papada, sin inclinarla; aguanta un par de segundos.
semicirculos_cuello|Semicírculos de cuello|movilidad|pc|trapecio||a|1|r|Lleva la oreja hacia un hombro, baja la barbilla al pecho y súbela hacia el otro hombro; sin echar la cabeza hacia atrás.
rotacion_cuello|Rotación de cuello|movilidad|pc|trapecio||a|1|r|Gira la cabeza despacio para mirar por encima de un hombro y luego del otro, con la barbilla a la misma altura.
isometria_cuello|Isometría de cuello con la mano|elevacion|pc|trapecio||a|1|t|Apoya la mano en la frente y empuja la cabeza contra ella sin que se mueva; repite atrás y a cada lado. Fuerza suave.
gemelos_sentado_man|Elevación de gemelos sentado con mancuernas|gemelo|man|gemelos||a|1|p|Sentado con las mancuernas sobre las rodillas y la punta de los pies en un escalón; sube los talones todo lo posible y baja despacio.
dorsiflexion_banda|Dorsiflexión de tobillo con banda|gemelo|bnd|gemelos||a|1|r|Sentado con la pierna estirada y la banda anclada delante sobre el empeine; tira de la punta del pie hacia ti y vuelve despacio.
flexion_plantar_banda|Flexión plantar con banda|gemelo|bnd|gemelos||a|1|r|Sentado con la pierna estirada y la banda rodeando la planta del pie; empuja la punta hacia delante como en un pedal y vuelve despacio.
```
## 2. Inglés: nombres (`id|Name`)
```
retraccion_cervical|Chin tuck
semicirculos_cuello|Neck half circles
rotacion_cuello|Head turns
isometria_cuello|Isometric neck hold
gemelos_sentado_man|Seated dumbbell calf raise
dorsiflexion_banda|Band ankle dorsiflexion
flexion_plantar_banda|Band ankle plantarflexion
```
## 3. Inglés: consejos (`id|Tip`)
```
retraccion_cervical|Looking straight ahead, glide your head back as if making a double chin, without tilting it; hold a couple of seconds.
semicirculos_cuello|Tilt your ear to one shoulder, roll your chin down to your chest and up to the other shoulder, without dropping your head back.
rotacion_cuello|Slowly turn your head to look over one shoulder, then the other, keeping your chin level.
isometria_cuello|Place your hand on your forehead and push your head into it without moving; repeat at the back and each side. Gentle pressure.
gemelos_sentado_man|Seated with dumbbells on your knees and the balls of your feet on a step; raise your heels as high as you can and lower slowly.
dorsiflexion_banda|Seated with your leg straight and the band anchored in front over the top of your foot; pull your toes toward you and return slowly.
flexion_plantar_banda|Seated with your leg straight and the band around the sole of your foot; push your toes forward like pressing a pedal, then return slowly.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
retraccion_cervical|Retração cervical (chin tuck)|Olhando para a frente, leve a cabeça para trás como se fizesse papada, sem incliná-la; segure alguns segundos.
semicirculos_cuello|Semicírculos de pescoço|Leve a orelha a um ombro, desça o queixo ao peito e suba até o outro ombro, sem jogar a cabeça para trás.
rotacion_cuello|Rotação de pescoço|Gire a cabeça devagar para olhar por cima de um ombro e depois do outro, com o queixo na mesma altura.
isometria_cuello|Isometria de pescoço com a mão|Apoie a mão na testa e empurre a cabeça contra ela sem que se mova; repita atrás e de cada lado. Força suave.
gemelos_sentado_man|Panturrilha sentado com halteres|Sentado com os halteres sobre os joelhos e a ponta dos pés num degrau; suba os calcanhares o máximo e desça devagar.
dorsiflexion_banda|Dorsiflexão de tornozelo com elástico|Sentado com a perna estendida e o elástico preso à frente sobre o peito do pé; puxe a ponta do pé em sua direção e volte devagar.
flexion_plantar_banda|Flexão plantar com elástico|Sentado com a perna estendida e o elástico na sola do pé; empurre a ponta para a frente como num pedal e volte devagar.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
retraccion_cervical:'mobility', semicirculos_cuello:'mobility', rotacion_cuello:'mobility', isometria_cuello:'cuello', gemelos_sentado_man:'calf_seated', dorsiflexion_banda:'tibial', flexion_plantar_banda:'tibial'
```
## 6. Técnica

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **retraccion_cervical** — pasos: 1) Sentado o de pie con la espalda recta y la mirada al frente. 2) Lleva la cabeza hacia atrás en línea recta, metiendo el mentón. 3) Aguanta un par de segundos sin inclinar la cabeza hacia abajo. 4) Vuelve despacio a la posición inicial. · errores: Bajar la barbilla al pecho en lugar de llevarla atrás. Encoger los hombros. Forzar hasta que moleste.
- **semicirculos_cuello** — pasos: 1) De pie o sentado con los hombros relajados. 2) Inclina la cabeza llevando la oreja hacia un hombro. 3) Baja la barbilla hacia el pecho y sigue hasta el otro hombro. 4) Vuelve por el mismo camino, despacio. · errores: Hacer círculos completos echando la cabeza hacia atrás. Ir rápido. Subir los hombros.
- **isometria_cuello** — pasos: 1) Sentado con la espalda recta y la mirada al frente. 2) Apoya la mano en la frente. 3) Empuja la cabeza contra la mano con fuerza moderada, sin que se mueva, durante unos segundos. 4) Repite con la mano en la nuca y en cada lado de la cabeza. · errores: Empujar con toda la fuerza. Aguantar la respiración. Dejar que la cabeza se mueva.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad


## 8. Fuentes por ejercicio

- retraccion_cervical ← C1181 «Chin tuck» · wger.de · https://wger.de/en/exercise/1006/view · licencia/uso: CC-BY-SA 4 · autor: s/d (atribución obligatoria)
- semicirculos_cuello ← C1536 «Neck half circles» · wger.de · https://wger.de/en/exercise/1017/view · licencia/uso: CC-BY-SA 4 · autor: s/d (atribución obligatoria)
- rotacion_cuello ← C1369 «Head turns» · wger.de · https://wger.de/en/exercise/1007/view · licencia/uso: CC-BY-SA 4 · autor: s/d (atribución obligatoria)
- isometria_cuello ← C0362 «Isometric Neck Exercise - Front And Back» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Isometric_Neck_Exercise_-_Front_And_Back) · licencia/uso: Dudosa (no copiar texto)
- gemelos_sentado_man ← C1682 «Seated Dumbbell Calf Raise» · wger.de · https://wger.de/en/exercise/1620/view · licencia/uso: CC-BY-SA 4 · autor: AlucardEvil40 (atribución obligatoria)
- dorsiflexion_banda ← C1302 «Exercise Band Dorsiflexion» · wger.de · https://wger.de/en/exercise/1241/view · licencia/uso: CC-BY-SA 4 · autor: erikocobra (atribución obligatoria)
- flexion_plantar_banda ← C1303 «Exercise Band Plantarflexion» · wger.de · https://wger.de/en/exercise/1242/view · licencia/uso: CC-BY-SA 4 · autor: erikocobra (atribución obligatoria)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0449 «Lying Face Down Plate Neck Resistance» → **⚠ No recomendado**. Resistencia de cuello con disco boca abajo: carga directa sobre las cervicales.
- C0450 «Lying Face Up Plate Neck Resistance» → **⚠ No recomendado**. Igual que el anterior, boca arriba.
- C0649 «Seated Head Harness Neck Resistance» → **⚠ No recomendado**. Arnés de cuello con carga: mismo riesgo cervical.
- C0363 «Isometric Neck Exercise - Sides» → **Absorbido**. Isometría de cuello (lados).
- C1191 «Clockwise neck circles» → **Absorbido**. Semicírculos de cuello.
- C0244 «Dumbbell Seated One-Leg Calf Raise» → **Absorbido**. Gemelos sentado con mancuernas a una pierna.
- C1478 «Leg curl with elastic» → **Absorbido**. Curl femoral con banda (lote 9).
- C0058 «Barbell Seated Calf Raise» → **Ya en app**. gemelos_sentado con barra.
- C0135 «Calf Press» → **Ya en app**. gemelos_prensa / elev_gemelos_maq.
- C1168 «Calf Raise using Hack Squat Machine» → **Ya en app**. elev_gemelos_maq.
- C0161 «Chin To Chest Stretch» → **Lote 14**. Estiramiento de cuello.
- C0675 «Side Neck Stretch» → **Lote 14**. Estiramiento de cuello.
- C1476 «Left neck stretch» → **Lote 14**. Estiramiento de cuello.
- C0483 «Neck-SMR» → **Lote 14**. Autoliberación de cuello.
- C0021 «Ankle Circles» → **Lote 15**. Movilidad de tobillo.
- C0023 «Anterior Tibialis-SMR» → **Lote 15**. Autoliberación con rodillo.
- C0139 «Calf Stretch Elbows Against Wall» → **Lote 15**. Estiramiento.
- C0142 «Calves-SMR» → **Lote 15**. Autoliberación con rodillo.
- C0281 «Foot-SMR» → **Lote 15**. Autoliberación del pie.
- C0395 «Knee Circles» → **Lote 15**. Movilidad de rodilla.
- C0540 «Peroneals Stretch» → **Lote 15**. Estiramiento.
- C0541 «Peroneals-SMR» → **Lote 15**. Autoliberación con rodillo.
- C0552 «Posterior Tibialis Stretch» → **Lote 15**. Estiramiento.
- C0635 «Seated Calf Stretch» → **Lote 15**. Estiramiento.
- C0769 «Standing Gastrocnemius Calf Stretch» → **Lote 15**. Estiramiento.
- C0790 «Standing Soleus And Achilles Stretch» → **Lote 15**. Estiramiento.
- C1819 «Supported Calf Stretch» → **Lote 15**. Estiramiento.
- C0034 «Balance Board» → **No aporta**. Requiere tabla de equilibrio; la app ya tiene equilibrio a una pierna.
- C0137 «Calf Raise On A Dumbbell» → **No aporta**. Variante de la elevación de gemelos.
- C0138 «Calf Raises - With Bands» → **No aporta**. Variante de la elevación de gemelos.
- C0608 «Rocking Standing Calf Raise» → **No aporta**. Combina gemelos y tibial, que ya están.
- C0718 «Smith Machine Reverse Calf Raises» → **No aporta**. Cubierto por la elevación de tibial de la app.
