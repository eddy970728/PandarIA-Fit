# Lote 15 · Estir-inferior — fichas para añadir a PandarIA Fit

Preparado el 9 dic 2026 a partir de «Catalogo ejercicios PandarIA.xlsx» (hoja «Lote 15 · Estir-inferior»). Plan general: `claude/catalogo-ejercicios-nuevos.md`.

**Para el chat de Claude Code:** añadir estos ejercicios en una rama nueva, sin modificar ningún ejercicio que ya exista en la app (regla de Eddy). Correr las pruebas y la simulación de rutinas antes de pedir aprobación; revisar que las rutinas guardadas de las pruebas no cambien de forma rara por los nuevos ejercicios.

## 1. Biblioteca (`www/index.html`, formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`)
```
est_isquios_9090|Estiramiento de isquios 90/90 tumbado|estiramiento|est|isquios|gemelos|a|1|t|Tumbado boca arriba, sujeta el muslo en vertical con la rodilla a 90° y estírala despacio hasta notar el estiramiento.
est_mariposa|Estiramiento de mariposa|estiramiento|est|aductores||a|1|t|Sentado con las plantas de los pies juntas, espalda recta; deja caer las rodillas y, si quieres, inclínate un poco hacia delante.
est_rana|Estiramiento de rana|estiramiento|est|aductores|gluteos|a|1|t|En cuadrupedia, separa las rodillas a los lados con los tobillos en línea con ellas y lleva la cadera atrás despacio.
est_piernas_abiertas|Estiramiento con piernas abiertas|estiramiento|est|aductores|isquios,lumbar|a|1|t|Sentado con las piernas estiradas y abiertas, inclínate desde la cadera con la espalda recta.
mejor_estiramiento|El mejor estiramiento del mundo|movilidad|pc|cuadriceps|isquios,gluteos,trapecio|a|1|t|Zancada larga, mano en el suelo por dentro del pie; baja el codo hacia el tobillo, gira el tronco abriendo el brazo al techo y estira la pierna de delante.
est_thomas|Estiramiento de Thomas|estiramiento|ban|cuadriceps|gluteos|a|1|t|Al borde de un banco, abraza una rodilla al pecho y deja colgar la otra pierna para estirar el flexor de cadera y el cuádriceps.
est_rodilla_pecho|Rodilla al pecho|estiramiento|est|lumbar|gluteos|a|1|t|Tumbado boca arriba, abraza una rodilla o las dos hacia el pecho y relaja la zona lumbar.
est_iliotibial|Estiramiento de banda iliotibial de pie|estiramiento|pc|abductores|oblicuos|a|1|t|Cruza una pierna por detrás de la otra e inclina el tronco hacia el lado de la pierna de delante.
circulos_cadera|Círculos de cadera|movilidad|pc|gluteos|abductores,aductores|a|1|t|De pie y apoyado si hace falta, levanta la rodilla y dibuja círculos amplios con la cadera hacia fuera y hacia dentro.
balanceos_pierna|Balanceos de pierna|movilidad|pc|isquios|cuadriceps,aductores,abductores|a|1|t|Apoyado en una pared, balancea una pierna adelante y atrás, y luego de lado a lado, aumentando poco a poco la amplitud.
patadas_soldado|Patadas de soldado|movilidad|pc|isquios||a|1|t|Caminando, lanza la pierna estirada hacia delante e intenta tocar la punta del pie con la mano contraria.
patada_escorpion|Patada de escorpión|movilidad|est|lumbar|gluteos,cuadriceps,oblicuos|a|1|t|Boca abajo con los brazos en cruz, lleva un pie hacia la mano contraria girando la cadera, sin despegar el pecho; alterna despacio.
est_soleo|Estiramiento de sóleo y Aquiles|estiramiento|pc|gemelos||a|1|t|Como el estiramiento de gemelos pero doblando la rodilla de atrás, con el talón en el suelo.
est_gemelos_sentado|Estiramiento de gemelos sentado con toalla|estiramiento|est|gemelos|isquios|a|1|t|Sentado con la pierna estirada, pasa una toalla o banda por la planta y tira hacia ti.
circulos_tobillo|Círculos de tobillo|movilidad|pc|gemelos||a|1|t|Con el pie en el aire, dibuja círculos lentos con el tobillo en ambos sentidos.
movilidad_tobillo|Movilidad de tobillo en rodilla|movilidad|est|gemelos||a|1|t|En semi-rodillas frente a la pared, lleva la rodilla de delante hacia la pared sin levantar el talón; vuelve y repite.
rodillo_cuadriceps|Rodillo de espuma en cuádriceps|estiramiento|rod|cuadriceps||a|1|t|Boca abajo apoyado en los antebrazos, rueda el muslo de la cadera a encima de la rodilla.
rodillo_isquios|Rodillo de espuma en isquios|estiramiento|rod|isquios||a|1|t|Sentado con el rodillo bajo los muslos y las manos atrás, rueda de la rodilla al glúteo.
rodillo_gemelos|Rodillo de espuma en gemelos|estiramiento|rod|gemelos||a|1|t|Sentado con el rodillo bajo las pantorrillas, levanta la cadera y rueda del tobillo a la rodilla.
rodillo_muslo_lateral|Rodillo de espuma en lateral del muslo|estiramiento|rod|abductores||a|1|t|De lado sobre el rodillo, apoya la pierna de arriba delante para controlar la presión y rueda de la cadera a encima de la rodilla.
rodillo_gluteo|Rodillo de espuma en glúteo|estiramiento|rod|gluteos||a|1|t|Sentado sobre el rodillo, cruza un tobillo sobre la rodilla contraria e inclínate hacia ese glúteo mientras ruedas.
rodillo_aductores|Rodillo de espuma en aductores|estiramiento|rod|aductores||a|1|t|Boca abajo, apoya la cara interna del muslo sobre el rodillo con la rodilla doblada y rueda hacia la ingle.
pelota_planta_pie|Pelota bajo la planta del pie|estiramiento|pc|gemelos||a|1|t|De pie o sentado, rueda una pelota pequeña bajo la planta del pie de los dedos al talón.
esfinge|Esfinge|estiramiento|est|lumbar|abdomen|a|1|t|Boca abajo apoyado en los antebrazos con los codos bajo los hombros; relaja la zona lumbar y abre el pecho. Más suave que la cobra.
enrollar_columna|Enrollar la columna de pie (roll down)|movilidad|pc|lumbar|isquios|a|1|t|De pie, baja la barbilla y ve enrollando la espalda vértebra a vértebra hacia el suelo; sube igual, despacio.
basculacion_pelvica|Basculación pélvica|movilidad|pc|lumbar|abdomen,gluteos|a|1|t|De pie o tumbado con las rodillas dobladas, alterna aplanar la zona lumbar y arquearla suavemente moviendo solo la pelvis.
gusano|Gusano (inchworm)|movilidad|pc|isquios|hombros,abdomen|a|1|r|De pie, apoya las manos en el suelo y camina con ellas hasta la plancha; vuelve caminando con los pies hacia las manos.
```
## 2. Inglés: nombres (`id|Name`)
```
est_isquios_9090|90/90 hamstring stretch
est_mariposa|Butterfly stretch
est_rana|Frog stretch
est_piernas_abiertas|Straddle stretch (pancake)
mejor_estiramiento|World's greatest stretch
est_thomas|Thomas stretch
est_rodilla_pecho|Knee-to-chest stretch
est_iliotibial|Standing IT band stretch
circulos_cadera|Hip circles
balanceos_pierna|Leg swings
patadas_soldado|Soldier kicks (walking toe touches)
patada_escorpion|Scorpion kick
est_soleo|Soleus and Achilles stretch
est_gemelos_sentado|Seated towel calf stretch
circulos_tobillo|Ankle circles
movilidad_tobillo|Knee-to-wall ankle mobility
rodillo_cuadriceps|Quad foam rolling
rodillo_isquios|Hamstring foam rolling
rodillo_gemelos|Calf foam rolling
rodillo_muslo_lateral|IT band foam rolling
rodillo_gluteo|Glute foam rolling
rodillo_aductores|Adductor foam rolling
pelota_planta_pie|Foot ball roll
esfinge|Sphinx pose
enrollar_columna|Standing roll down
basculacion_pelvica|Pelvic tilts
gusano|Inchworm
```
## 3. Inglés: consejos (`id|Tip`)
```
est_isquios_9090|Lying on your back, hold your thigh vertical with the knee at 90° and slowly straighten it until you feel the stretch.
est_mariposa|Sit with the soles of your feet together and a straight back; let your knees drop and, if you like, lean forward a little.
est_rana|On all fours, spread your knees out to the sides with ankles in line and slowly push your hips back.
est_piernas_abiertas|Sit with legs straight and wide apart, then hinge forward from your hips with a straight back.
mejor_estiramiento|Long lunge, hand on the floor inside your foot; drop the elbow to the ankle, rotate opening your arm to the ceiling, then straighten the front leg.
est_thomas|At the end of a bench, hug one knee to your chest and let the other leg hang to stretch the hip flexor and quad.
est_rodilla_pecho|Lying on your back, hug one or both knees to your chest and relax your lower back.
est_iliotibial|Cross one leg behind the other and lean your trunk toward the side of the front leg.
circulos_cadera|Standing, with support if needed, lift your knee and draw big circles with your hip, outward and inward.
balanceos_pierna|Holding a wall, swing one leg forward and back, then side to side, gradually increasing the range.
patadas_soldado|As you walk, kick your straight leg forward and try to touch your toes with the opposite hand.
patada_escorpion|Face down with arms out, bring one foot toward the opposite hand by rotating your hips, keeping your chest down; alternate slowly.
est_soleo|Like the calf stretch but bending the back knee, with the heel on the floor.
est_gemelos_sentado|Sit with your leg straight, loop a towel or band around the sole and pull toward you.
circulos_tobillo|With your foot off the floor, draw slow circles with your ankle in both directions.
movilidad_tobillo|Half-kneeling facing a wall, drive the front knee toward the wall without lifting the heel; return and repeat.
rodillo_cuadriceps|Face down on your forearms, roll your thigh from the hip to just above the knee.
rodillo_isquios|Sit with the roller under your thighs and hands behind you, roll from the knee to the glute.
rodillo_gemelos|Sit with the roller under your calves, lift your hips and roll from ankle to knee.
rodillo_muslo_lateral|On your side on the roller, place the top leg in front to control pressure and roll from hip to above the knee.
rodillo_gluteo|Sit on the roller, cross one ankle over the opposite knee and lean toward that glute as you roll.
rodillo_aductores|Face down, rest your inner thigh on the roller with the knee bent and roll toward the groin.
pelota_planta_pie|Standing or seated, roll a small ball under the sole of your foot from toes to heel.
esfinge|Face down propped on your forearms with elbows under shoulders; relax your lower back and open your chest. Gentler than cobra.
enrollar_columna|Standing, tuck your chin and roll your spine down toward the floor one vertebra at a time; roll back up the same way, slowly.
basculacion_pelvica|Standing or lying with knees bent, alternate flattening and gently arching your lower back by moving only your pelvis.
gusano|From standing, place your hands on the floor and walk them out to a plank; then walk your feet up to your hands.
```
## 4. Portugués (Brasil): nombre y consejo (añadir con los scripts de `i18n/pt`)
```
est_isquios_9090|Alongamento de posteriores 90/90 deitado|Deitado de barriga para cima, segure a coxa na vertical com o joelho a 90° e estique-o devagar até sentir o alongamento.
est_mariposa|Alongamento borboleta|Sentado com as plantas dos pés juntas e as costas retas; deixe os joelhos caírem e, se quiser, incline um pouco para a frente.
est_rana|Alongamento de sapo|De quatro apoios, afaste os joelhos para os lados com os tornozelos alinhados e leve o quadril para trás devagar.
est_piernas_abiertas|Alongamento com pernas afastadas|Sentado com as pernas estendidas e afastadas, incline a partir do quadril com as costas retas.
mejor_estiramiento|O melhor alongamento do mundo|Afundo longo, mão no chão por dentro do pé; desça o cotovelo ao tornozelo, gire abrindo o braço para o teto e estique a perna da frente.
est_thomas|Alongamento de Thomas|Na ponta de um banco, abrace um joelho ao peito e deixe a outra perna pendurada para alongar o flexor do quadril e o quadríceps.
est_rodilla_pecho|Joelho ao peito|Deitado de barriga para cima, abrace um ou os dois joelhos ao peito e relaxe a lombar.
est_iliotibial|Alongamento da banda iliotibial em pé|Cruze uma perna por trás da outra e incline o tronco para o lado da perna da frente.
circulos_cadera|Círculos de quadril|Em pé, com apoio se precisar, levante o joelho e desenhe círculos amplos com o quadril para fora e para dentro.
balanceos_pierna|Balanços de perna|Apoiado na parede, balance uma perna para a frente e para trás, depois de lado a lado, aumentando a amplitude aos poucos.
patadas_soldado|Chutes de soldado|Caminhando, lance a perna esticada para a frente e tente tocar a ponta do pé com a mão oposta.
patada_escorpion|Chute de escorpião|De barriga para baixo com os braços abertos, leve um pé em direção à mão oposta girando o quadril, sem tirar o peito do chão; alterne devagar.
est_soleo|Alongamento de sóleo e Aquiles|Como o alongamento de panturrilha, mas dobrando o joelho de trás, com o calcanhar no chão.
est_gemelos_sentado|Alongamento de panturrilha sentado com toalha|Sentado com a perna estendida, passe uma toalha ou faixa pela planta e puxe em sua direção.
circulos_tobillo|Círculos de tornozelo|Com o pé no ar, desenhe círculos lentos com o tornozelo nos dois sentidos.
movilidad_tobillo|Mobilidade de tornozelo com joelho|Semiajoelhado de frente para a parede, leve o joelho da frente em direção à parede sem tirar o calcanhar; volte e repita.
rodillo_cuadriceps|Rolo de espuma no quadríceps|De barriga para baixo apoiado nos antebraços, role a coxa do quadril até acima do joelho.
rodillo_isquios|Rolo de espuma nos posteriores|Sentado com o rolo sob as coxas e as mãos atrás, role do joelho ao glúteo.
rodillo_gemelos|Rolo de espuma nas panturrilhas|Sentado com o rolo sob as panturrilhas, levante o quadril e role do tornozelo ao joelho.
rodillo_muslo_lateral|Rolo de espuma na lateral da coxa|De lado sobre o rolo, apoie a perna de cima à frente para controlar a pressão e role do quadril até acima do joelho.
rodillo_gluteo|Rolo de espuma no glúteo|Sentado sobre o rolo, cruze um tornozelo sobre o joelho oposto e incline para esse glúteo enquanto rola.
rodillo_aductores|Rolo de espuma nos adutores|De barriga para baixo, apoie a parte interna da coxa no rolo com o joelho dobrado e role em direção à virilha.
pelota_planta_pie|Bolinha na planta do pé|Em pé ou sentado, role uma bolinha sob a planta do pé dos dedos ao calcanhar.
esfinge|Esfinge|De barriga para baixo apoiado nos antebraços com os cotovelos sob os ombros; relaxe a lombar e abra o peito. Mais suave que a cobra.
enrollar_columna|Enrolar a coluna em pé (roll down)|Em pé, abaixe o queixo e enrole a coluna vértebra por vértebra em direção ao chão; suba igual, devagar.
basculacion_pelvica|Báscula pélvica|Em pé ou deitado com os joelhos dobrados, alterne achatar e arquear suavemente a lombar movendo só a pelve.
gusano|Minhoca (inchworm)|Em pé, apoie as mãos no chão e caminhe com elas até a prancha; depois caminhe com os pés até as mãos.
```
## 5. Animación (`EXANIM`, plantillas que ya existen)
```
est_isquios_9090:'st_ham', est_mariposa:'yoga_pinza', est_rana:'yoga_nino', est_piernas_abiertas:'yoga_pinza', mejor_estiramiento:'lunge', est_thomas:'st_hipflex', est_rodilla_pecho:'yoga_nino', est_iliotibial:'st_glute', circulos_cadera:'leg_raise', balanceos_pierna:'leg_raise', patadas_soldado:'leg_raise', patada_escorpion:'cat_cow', est_soleo:'st_calf', est_gemelos_sentado:'yoga_pinza', circulos_tobillo:'st_calf', movilidad_tobillo:'lunge', rodillo_cuadriceps:'st_roller', rodillo_isquios:'st_roller', rodillo_gemelos:'st_roller', rodillo_muslo_lateral:'st_roller', rodillo_gluteo:'st_roller', rodillo_aductores:'st_roller', pelota_planta_pie:'st_calf', esfinge:'yoga_cobra', enrollar_columna:'yoga_pinza', basculacion_pelvica:'cat_cow', gusano:'yoga_perro'
```
Animación propia recomendable más adelante: est_mariposa, est_rana, est_thomas, est_rodilla_pecho, est_iliotibial, circulos_cadera, balanceos_pierna, patadas_soldado, patada_escorpion, est_gemelos_sentado, pelota_planta_pie.

## 6. Técnica

Ejercicios con pasos propios (nuevas entradas de `TEC_EX` con la clave = id, y `TEC_EX_ID` apuntando a ellas):

- **mejor_estiramiento** — pasos: 1) Da una zancada larga y apoya la mano contraria por dentro del pie de delante. 2) Baja el codo hacia el tobillo. 3) Gira el tronco y abre el brazo hacia el techo, siguiéndolo con la mirada. 4) Apoya las manos, estira la pierna de delante y cambia de lado. · errores: Rodilla de delante hacia dentro. Hacerlo con prisa. No girar la espalda alta.

El resto usa los pasos de su patrón (`PATTERNS`). Los pasos y errores propios necesitan también su traducción al inglés y al portugués (los traduce Claude Code con el mismo estilo).

## 7. Seguridad

- `INJURIES.rodilla.ex` += 'est_rana', 'mejor_estiramiento'
- `INJURIES.cadera.ex` += 'est_rana'
- `INJURIES.lumbar.ex` += 'patada_escorpion', 'esfinge', 'enrollar_columna'
- `EMB_EVITA` += 'est_isquios_9090', 'est_rana', 'est_thomas', 'est_rodilla_pecho', 'patada_escorpion', 'rodillo_cuadriceps', 'rodillo_aductores', 'esfinge' (press tumbado en banco o en el suelo, o abdominal intenso: regla ACOG 2020 de la app)

## 8. Fuentes por ejercicio

- est_isquios_9090 ← C0002 «90/90 Hamstring» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: 90_90_Hamstring) · licencia/uso: Dudosa (no copiar texto)
- est_mariposa ← C1142 «Butterfly Stretch» · wger.de · https://wger.de/en/exercise/1843/view · licencia/uso: CC-BY-SA 4 · autor: Croak6728 (atribución obligatoria)
- est_rana ← C1334 «Frog Stretch» · wger.de · https://wger.de/en/exercise/1844/view · licencia/uso: CC-BY-SA 4 · autor: Croak6728 (atribución obligatoria)
- est_piernas_abiertas ← C0821 «The Straddle» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: The_Straddle) · licencia/uso: Dudosa (no copiar texto)
- mejor_estiramiento ← C0873 «World's Greatest Stretch» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Worlds_Greatest_Stretch) · licencia/uso: Dudosa (no copiar texto)
- est_thomas ← C0983 «Thomas Stretch» · ACE Exercise Library · https://www.acefitness.org/resources/everyone/exercise-library/ · licencia/uso: Propietaria (no copiar texto)
- est_rodilla_pecho ← C0499 «One Knee To Chest» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: One_Knee_To_Chest) · licencia/uso: Dudosa (no copiar texto)
- est_iliotibial ← C1792 «Standing IT Band Stretch» · wger.de · https://wger.de/en/exercise/1875/view · licencia/uso: CC-BY-SA 4 · autor: Davidgj32 (atribución obligatoria)
- circulos_cadera ← C0771 «Standing Hip Circles» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Standing_Hip_Circles) · licencia/uso: Dudosa (no copiar texto)
- balanceos_pierna ← C0967 «Leg Swing» · ExRx.net · https://exrx.net/Lists/ExList/BackWt (y listas ThighWt, WaistWt, ArmWt) · licencia/uso: Propietaria (no copiar texto)
- patadas_soldado ← C0972 «Soldier Kick» · ExRx.net · https://exrx.net/Lists/ExList/BackWt (y listas ThighWt, WaistWt, ArmWt) · licencia/uso: Propietaria (no copiar texto)
- patada_escorpion ← C1675 «Scorpion Kick» · wger.de · https://wger.de/en/exercise/1207/view · licencia/uso: CC-BY-SA 4 · autor: lxmx (atribución obligatoria)
- est_soleo ← C0790 «Standing Soleus And Achilles Stretch» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Standing_Soleus_And_Achilles_Stretch) · licencia/uso: Dudosa (no copiar texto)
- est_gemelos_sentado ← C0635 «Seated Calf Stretch» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Seated_Calf_Stretch) · licencia/uso: Dudosa (no copiar texto)
- circulos_tobillo ← C0021 «Ankle Circles» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Ankle_Circles) · licencia/uso: Dudosa (no copiar texto)
- movilidad_tobillo ← C1045 «ankle dorsiflexion rocks» · wger.de · https://wger.de/en/exercise/1804/view · licencia/uso: CC-BY-SA 4 · autor: Davidgj32 (atribución obligatoria)
- rodillo_cuadriceps ← C0578 «Quadriceps-SMR» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Quadriceps-SMR) · licencia/uso: Dudosa (no copiar texto)
- rodillo_isquios ← C0314 «Hamstring-SMR» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Hamstring-SMR) · licencia/uso: Dudosa (no copiar texto)
- rodillo_gemelos ← C0142 «Calves-SMR» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Calves-SMR) · licencia/uso: Dudosa (no copiar texto)
- rodillo_muslo_lateral ← C0335 «Iliotibial Tract-SMR» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Iliotibial_Tract-SMR) · licencia/uso: Dudosa (no copiar texto)
- rodillo_gluteo ← C0544 «Piriformis-SMR» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Piriformis-SMR) · licencia/uso: Dudosa (no copiar texto)
- rodillo_aductores ← C0005 «Adductor» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Adductor) · licencia/uso: Dudosa (no copiar texto)
- pelota_planta_pie ← C0281 «Foot-SMR» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Foot-SMR) · licencia/uso: Dudosa (no copiar texto)
- esfinge ← C1774 «Sphinx» · wger.de · https://wger.de/en/exercise/1810/view · licencia/uso: CC-BY-SA 4 · autor: Joculari (atribución obligatoria)
- enrollar_columna ← C1652 «Roll Down» · wger.de · https://wger.de/en/exercise/1399/view · licencia/uso: CC-BY-SA 4 · autor: captive0592 (atribución obligatoria)
- basculacion_pelvica ← C0788 «Standing Pelvic Tilt» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Standing_Pelvic_Tilt) · licencia/uso: Dudosa (no copiar texto)
- gusano ← C0336 «Inchworm» · free-exercise-db (yuhonas) · https://github.com/yuhonas/free-exercise-db (id: Inchworm) · licencia/uso: Dudosa (no copiar texto)

Los textos (nombre, consejo, pasos) son propios: no se copió texto de las fuentes.

## 9. Fuera del lote

- C0419 «Leg-Up Hamstring Stretch» → **Absorbido**. Isquios 90/90.
- C0452 «Lying Hamstring» → **Absorbido**. Isquios 90/90.
- C1514 «Lying Hamstring Stretch with Band» → **Absorbido**. Isquios 90/90.
- C1741 «Single Leg Hamstring Stretch» → **Absorbido**. Isquios 90/90.
- C1106 «Bent-Leg Hamstring Stretch» → **Absorbido**. Isquios 90/90.
- C0441 «Lying Bent Leg Groin» → **Absorbido**. Mariposa.
- C0006 «Adductor/Groin» → **Absorbido**. Mariposa.
- C0308 «Groin and Back Stretch» → **Absorbido**. Rana.
- C1691 «Seated Pancake Good Morning» → **Absorbido**. Piernas abiertas.
- C0354 «Intermediate Groin Stretch» → **Absorbido**. Piernas abiertas.
- C1793 «Standing Pancake» → **Absorbido**. Piernas abiertas.
- C1794 «Standing Pancake Good Morning» → **Absorbido**. Piernas abiertas.
- C1508 «Lunge with Twist Stretch» → **Absorbido**. El mejor estiramiento del mundo.
- C0309 «Groiners» → **Absorbido**. El mejor estiramiento del mundo.
- C0355 «Intermediate Hip Flexor and Quad Stretch» → **Absorbido**. Thomas.
- C0331 «Hug Knees To Chest» → **Absorbido**. Rodilla al pecho.
- C0365 «IT Band and Glute Stretch» → **Absorbido**. Banda iliotibial.
- C0968 «Open Close Gate» → **Absorbido**. Círculos de cadera.
- C0326 «Hip Circles (prone)» → **Absorbido**. Círculos de cadera.
- C0966 «Lateral Leg Swing» → **Absorbido**. Balanceos de pierna.
- C0294 «Front Leg Raises» → **Absorbido**. Patadas de soldado.
- C1753 «Sitting Calf Stretch (Dorsiflexion)» → **Absorbido**. Gemelos sentado.
- C1067 «Banded Ankle Mobility» → **Absorbido**. Movilidad de tobillo.
- C1327 «Foam Roller Gluteus» → **Absorbido**. Rodillo en glúteo.
- C1325 «Foam Roller Adductors» → **Absorbido**. Rodillo en aductores.
- C0647 «Seated Hamstring» → **Ya en app**. yoga_pinza.
- C0648 «Seated Hamstring and Calf Stretch» → **Ya en app**. yoga_pinza.
- C0791 «Standing Toe Touches» → **Ya en app**. est_isquios.
- C0770 «Standing Hamstring and Calf Stretch» → **Ya en app**. est_isquios.
- C0982 «Standing Lunge Stretch» → **Ya en app**. est_flexor_cadera.
- C0772 «Standing Hip Flexors» → **Ya en app**. est_flexor_cadera.
- C0457 «Lying Prone Quadriceps» → **Ya en app**. est_cuadriceps.
- C1685 «seated figure four» → **Ya en app**. est_gluteo (figura 4).
- C0022 «Ankle On The Knee» → **Ya en app**. est_gluteo (figura 4).
- C1699 «Shinbox IR Stretch» → **Ya en app**. cadera_9090.
- C0769 «Standing Gastrocnemius Calf Stretch» → **Ya en app**. est_gemelos.
- C0139 «Calf Stretch Elbows Against Wall» → **Ya en app**. est_gemelos.
- C1819 «Supported Calf Stretch» → **Ya en app**. est_gemelos.
- C0360 «Iron Crosses (stretch)» → **Ya en app**. yoga_torsion.
- C0618 «Runner's Stretch» → **No aporta**. Variante del estiramiento de isquios.
- C0150 «Chair Leg Extended Stretch» → **No aporta**. Variante con silla.
- C0844 «Upper Back-Leg Grab» → **No aporta**. Variante del estiramiento de isquios.
- C1204 «Crossbody Hamstring Stretch» → **No aporta**. Variante del estiramiento de isquios.
- C0674 «Side Lying Groin Stretch» → **No aporta**. Variante de aductores.
- C0009 «All Fours Quad Stretch» → **No aporta**. Variante del estiramiento de cuádriceps.
- C0487 «On Your Side Quad Stretch» → **No aporta**. Variante del estiramiento de cuádriceps.
- C0488 «On-Your-Back Quad Stretch» → **No aporta**. Variante del estiramiento de cuádriceps.
- C0767 «Standing Elevated Quad Stretch» → **No aporta**. Variante del estiramiento de cuádriceps.
- C0971 «Walking Quadriceps Stretch» → **No aporta**. Variante del estiramiento de cuádriceps.
- C0433 «Looking At Ceiling» → **No aporta**. Variante poco clara.
- C0645 «Seated Glute» → **No aporta**. Cubierto por el estiramiento de glúteo.
- C0451 «Lying Glute» → **No aporta**. Cubierto por el estiramiento de glúteo.
- C0394 «Knee Across The Body» → **No aporta**. Cubierto por la torsión supina.
- C1296 «Elephant Walks» → **No aporta**. Variante del estiramiento de isquios.
- C0583 «Rear Leg Raises» → **No aporta**. Poco claro y cubierto por otros.
- C0872 «Windmills» → **No aporta**. Cubierto por el triángulo y los toques de pie.
- C0395 «Knee Circles» → **No aporta**. Círculos de rodilla: poco útiles; cubiertos por la movilidad general.
- C0540 «Peroneals Stretch» → **No aporta**. Muy específico.
- C0552 «Posterior Tibialis Stretch» → **No aporta**. Muy específico.
- C0023 «Anterior Tibialis-SMR» → **No aporta**. Rodillo en tibial: muy específico.
- C0541 «Peroneals-SMR» → **No aporta**. Rodillo en peroneos: muy específico.
- C0438 «Lower Back-SMR» → **No aporta**. Rodillo en la zona lumbar: poco recomendable.
- C0735 «Spinal Stretch» → **No aporta**. Cubierto por las torsiones de la app.
- C1130 «Bretzel stretch» → **No aporta**. Bretzel: avanzado; cubierto por libro abierto y cuádriceps.
- C1056 «Back bridge» → **No aporta**. Puente completo: igual que el puente sobre la cabeza del lote 7 (⚠).
- C0151 «Chair Lower Back Stretch» → **No aporta**. Variante con silla.
- C0437 «Lower Back Curl» → **No aporta**. Cubierto por el superman de la app.
- C0826 «Torso Rotation» → **No aporta**. Cubierto por las rotaciones de la app.
- C0539 «Pelvic Tilt Into Bridge» → **No aporta**. Cubierto por la basculación pélvica y el puente.
- C0330 «Hug A Ball» → **No aporta**. Variante con fitball.
- C0576 «Pyramid» → **No aporta**. Variante con fitball.
- C0192 «Dancer's Stretch» → **No aporta**. Variante poco clara.
- C0497 «One Half Locust» → **No aporta**. Variante del estiramiento de cuádriceps.
- C0186 «Crossover Reverse Lunge» → **No aporta**. Variante de zancada.
- C0285 «Frog Hops» → **No aporta**. Saltos de rana: cubiertos en el lote 12.
- C0694 «Sit Squats» → **No aporta**. Cubierto por la sentadilla de la app.
- C0741 «Split Squats» → **No aporta**. Cubierto por las zancadas de la app.
