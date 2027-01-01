# Rondas de pruebas intensivas 2.0 (rama v2.0)

Una ronda por ejecución de la tarea programada (cada 2 h, 19–23 dic 2026). Orden de áreas: Mi PandarIA y misiones → Rutinas, editor y entreno en curso → Nutrición › Hoy y diario → Agua y mascotas → Ayuno → Historial → Ajustes, copia, importar/exportar, nube e idiomas → widgets, notificaciones, actividad en vivo, Liquid Glass y reloj → vuelta a empezar.

## Ronda 1 · 20 dic 02:15 UTC · Mi PandarIA y misiones
- Test nuevo: `tests/mipandaria-20.mjs` (251 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: desbloqueo (3 entrenos ≥10 min o 7 días; lo escrito a mano y <10 min no cuenta), puntos por día (entreno, agua en meta, 2 comidas, ayuno el día que termina), 30 estados al azar (total = suma de días, ≤150, racha ≤ mejor, retos ≤ meta, rango que no baja), entreno de las 23:50 en su día, agua y bebidas del diario iguales a la sección Agua, pausa, es/en/pt sin NaN ni español en en/pt, todos los botones de la pantalla.
- Resultado: sin errores de la app. 4 fallos iniciales eran de la prueba (falso positivo): el tope de 150 no se alcanza solo con la base (máx. 120 + bonos), la racha se mide hasta hoy, el desbloqueo cuenta `waterLog` (A.water lo escribe junto a `water`).
- Observación (sin cambio): `mpProgreso` no cuenta días con agua solo en `water` sin `waterLog`; con la app real no ocurre.
- Siguiente ronda: Rutinas, editor y entreno en curso.

## Ronda 2 · 20 dic 04:10 UTC · Rutinas, editor y entreno en curso
- Test nuevo: `tests/rutinas-20.mjs` (44 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: empezar (con otra en curso, la misma, rutina vacía), marcar series (sin reps, negativos, 1000 kg con confirmación), descanso (se abre, saltar guarda el real, desmarcar lo cierra), récords (calentamiento no cuenta, igualar no cuenta, superar sí), añadir/borrar serie, terminar dos veces = un entreno, volumen y récords del resumen, descartar, entreno abierto 5 h (pregunta la hora), superseries sin descanso entre pares, borrar rutina, pantallas y botones del entreno en es/en/pt.
- Resultado: sin errores de la app. Los fallos iniciales eran de la prueba (aviso de «¿Cómo llegas hoy?» al empezar, avisos nativos que se contestan tras una espera, «Terminar» es también portugués).
- Pendiente de esta área: editor de rutina (A.newRoutine, métodos especiales) — próxima vez que toque Rutinas.
- Siguiente ronda: Nutrición › Hoy y diario.

## Ronda 3 · 20 dic 06:10 UTC · Nutrición › Hoy y diario (+ revisión de la tanda del bloque 15, semilla 48, 1095 días)
- Test nuevo: `tests/nutricion-20.mjs` (38 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: totales del día = suma de sus entradas (lo de ayer y de hace 5 días no entra), cuatro anillos con sus gramos, cinco cuadros de comida que suman el total, g/% (se guarda, enteros 0–100, vuelve a g), copiar ayer (ids nuevos, ayer intacto, hora en HOY, sin nada no crea), guardar comida (sin registros no abre nada; solo ofrece las comidas con datos), cambiar de día sin mezclar, datos raros (`k:'abc'`, `null`, comida inventada) sin NaN, sin Premium, ni agua ni ayuno dentro de Hoy, todos los botones en es/en/pt.
- ERROR REAL 1 (arreglado): `A.startWorkout` con una rutina que ya no existe (widget, atajo o aviso viejo, o un botón de ventanita que quedó abierto) lanzaba `TypeError … reading 'items'`. Reproducido con `A.startWorkout("fantasma")`. Ahora avisa «Esa rutina ya no existe» y no empieza nada. Prueba en `rutinas-20.mjs`.
- ERROR REAL 2 (arreglado): en Nutrición › Hoy los botones «+» de cada comida (30×30 px) y el interruptor g/% (62×24 px) quedaban por debajo de los 32 px de zona táctil. Reproducido con `capturas.mjs` (TAP=1). Se agranda la zona táctil con `::before` sin cambiar el dibujo; ya sale 0 hallazgos en esa pantalla.
- Falsos positivos de la tanda (arreglada la prueba, no la app): «come muy poco / pierde peso rápido y Nutrición no lo avisa» (la persona se había quedado en la subpestaña Recetas/Despensa; el aviso sale en Hoy, reproducido con 7 días de 600 kcal; `oraculo.mjs` ahora entra en Hoy como la barra de abajo). «Cortado · Carbohidratos» ya no sale (en la pantalla se lee «Carbos»; 0 hallazgos con texto grande).
- Sin resolver: «clase guiada sin ninguna postura guardada» (usuario Q091, días 405–417). Una clase de yoga completa, con pausas o con saltos, sí guarda las posturas; probablemente es la cuenta de la prueba (da 0 si ya no hay entreno abierto). El mensaje ahora dice si había entreno abierto, cuántos ejercicios y cuánta voz, para ver la causa en la próxima tanda.
- Aceptados: `jsdom: Not implemented: navigation` (ya en aceptados.txt).
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.
- Estado: commit 9bc1764 en v2.0 con `pruebas.mjs` «✓ Todo correcto»; SIN subir a las tiendas (la última subida fue a las 04:33 UTC; la próxima, a partir de las 10:33 UTC). Tanda lanzada: bloque 18, semilla 49, 365 días (run 50593387748).

## Ronda 4 · 20 dic 08:10 UTC · Agua y mascotas
- Test nuevo: `tests/agua-20.mjs` (54 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: sumar, deshacer (solo el último registro, nunca negativo), borrar, añadir con otra hora (ordenado, en su día), bebidas del diario que cuentan como agua y no mezclan días, capas y colores de la mascota (suman el total; agua azul, bebidas con su color), pantalla de Agua sin datos de ayuno ni comidas, reparto de mascotas (2 gratis, 10 Premium, 9 por reto, 1 legendario) y su acceso con y sin Premium, retos de 70 días, legendario (cuenta registros vivos; no suma lo de otro día, lo de otras apps ni lo importado; lo ganado no se pierde), meta de cada día, datos raros, es/en/pt y todos los botones.
- ERROR REAL 1 (arreglado): «Añadir con otra hora» (`wAdd`) borraba el detalle de agua de hace más de 60 días; el reto Botella (250 días con meta) cuenta días con ese detalle, así que su progreso bajaba (reproducido: 70 → 60 días). Ahora el detalle se queda un año (lo recorta `compactarDatos`, ya existente).
- ERROR REAL 2 (arreglado): una copia con el agua del día escrita como texto («250») o un registro nulo en `waterLog` daba NaN o texto pegado («2500») en Agua. `sanearDatos` ahora convierte a número y quita registros vacíos.
- Falsos positivos: 2 casos de la prueba (un registro con la hora de hace 2 días sí es «vivo» y cuenta para el legendario).
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.

## Ronda 5 · 20 dic 10:10 UTC · Ayuno (+ revisión de la tanda del bloque 18, semilla 49, 365 días)
- Test nuevo: `tests/ayuno-20.mjs` (114 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: empezar (meta del plan, sin reiniciar uno en marcha), etapas (límites de 0/4/8/12/16/18/24 h y «siguiente»), terminar (<1 h no se guarda, meta cumplida, dos veces = uno, reanudar, descartar «Reanudar», 80 h pregunta), empezar en el pasado (no pisa el ayuno anterior ni el futuro), añadir/corregir/borrar en el historial (cruces, final antes del inicio, más de 72 h, futuro, cruce con el activo), duplicados y registros rotos (null, NaN, texto) sin NaN, rachas, «¿Cómo te sentiste?» en su ayuno, vetos (menor de 18, IMC bajo, bloqueado, «desde el horario»), datos desordenados (Ayuno sin agua ni comidas, Agua y Nutrición sin ayuno, terminar no toca el agua ni el diario), los 8 planes (20:4 y 23:1 avisan antes), es/en/pt sin NaN ni español y todos los botones.
- ERROR REAL 1 (arreglado): `A.fastStart()` con un ayuno ya en marcha (segundo toque tras la ventana de riesgo, aviso o widget) lo reiniciaba y se perdían las horas. Reproducido con 3 h de ayuno (inicio 3 h antes → inicio nuevo). Ahora no hace nada si ya hay uno activo.
- ERROR REAL 2 (arreglado, tanda 18): `intFinish` con la sesión de cardio/intervalos ya terminada (la ventana «¿Terminar?» quedó abierta y la sesión acabó sola) daba `TypeError … reading 'cfg'`. Reproducido. Ahora no hace nada. Prueba en `rutinas-20.mjs`.
- Endurecido: `fastHistAdd(null)` ya no lanza error.
- ERROR REAL 3 (arreglado, tanda 18): el interruptor «Día de calor o de mucho sudor» (Agua y Nutrición) medía 50×30 px; todos los `.toggle` ganan una zona táctil de 38 px sin cambiar el dibujo.
- Falsos positivos de la tanda (aceptados.txt): «Mate» (mascota, y la infusión se llama igual en inglés) y la pantalla interna «Revisión de animaciones» (apagada con ANIM_FEEDBACK=false, ningún botón la abre). «faltan N entrenos por rutina eliminada (con aviso)» ya estaba conocido.
- Siguiente ronda: Historial (calendario, progreso, cuerpo, logros, retos).

## Ronda 6 · 20 dic 12:10 UTC · Historial (calendario, progreso, récords, cuerpo, logros, retos)
- Test nuevo: `tests/historial-20.mjs` (114 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: calendario (días marcados, hoy, hueco del primer día, un entreno abre su detalle y dos preguntan cuál, meses y cambio de año), lista por meses («Ver todos», «Ver meses anteriores», orden, borrar), Progreso (12 barras, peso máximo por ejercicio), Récords (solo series hechas, sin calentamiento ni estiramientos), Cuerpo (últimas medidas, variaciones, libras, vacío, registros raros), Logros y Retos (del mes, con amigos, no se premian dos veces, el agua no se mezcla con los entrenos), datos desordenados (Historial sin comidas, agua ni ayunos), todas las subpestañas y botones en es/en/pt.
- ERROR REAL 1 (arreglado): medidas fuera de orden (copia unida de dos teléfonos, importada o de la nube) hacían que «Peso» actual, «Últimas medidas», el peso para cálculos y el IMC tomaran la más vieja (79 kg en vez de 78,4). Reproducido. `sanearDatos` (carga, importar y nube) ahora ordena las medidas por fecha.
- ERROR REAL 2 (arreglado): un entreno al que le falta la hora de inicio o la de fin (copia vieja o editada) enseñaba «NaN min» y «undefined NaN» en Historial. Reproducido. `sanearDatos` lo completa con la otra hora.
- ERROR REAL 3 (arreglado): Historial › Récords enseñaba «0 reps» para un ejercicio sin ninguna serie hecha. Ahora no sale.
- Falsos positivos de mi prueba (arreglada la prueba): «Registrar medidas» y «Peso corporal» son portugués correcto, febrero (no marzo) a tres meses de noviembre, y el estado de «Ver todos» se conserva entre casos.
- Siguiente ronda: Ajustes, copia de seguridad, importar/exportar, nube e idiomas.

## Ronda 7 · 20 dic 14:15 UTC · Ajustes, copia de seguridad, importar/exportar, borrar todo, nube e idiomas
- Test nuevo: `tests/ajustes-20.mjs` (41 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: exportar → importar devuelve entrenos, medidas, agua, comida y ayunos iguales; textos inválidos (vacío, «hola», `null`, número, lista, sin entrenos, cortado) no abren nada ni cambian datos; objeto con basura dentro no lanza errores; borrar todo (vacía todo, conserva idioma, unidad y tema, vuelve a la bienvenida, quita la cuenta de Drive); cada grupo de Ajustes (8) y cada botón dentro de ellos sin error ni NaN en es/en/pt; cambiar de idioma tres veces deja los datos iguales; CSV con datos rotos.
- ERROR REAL 1 (arreglado): importar una copia (archivo o texto) de otro teléfono cambiaba la cuenta de Google Drive con la que estabas por la de la copia (`importText` reemplazaba `settings.cloud`). Reproducido. Ahora se queda la de este teléfono (como ya hacía recuperar de Drive).
- ERROR REAL 2 (arreglado): el archivo/portapapeles de «Exportar copia» llevaba el correo, nombre e id de Google (`settings.cloud`) y se manda por mensaje o se guarda en cualquier sitio. Ahora se quita al exportar (`datosParaExportar`); la copia interna de la app instalada la conserva para recuperarse.
- ERROR REAL 3 (arreglado): CSV (Excel) con un nombre de rutina o de ejercicio propio que empieza por `=`, `+`, `-` o `@` se ejecutaba como fórmula al abrirlo. Ahora lleva `'` delante (solo en textos; los pesos negativos no se tocan).
- Falso positivo de mi prueba: Ajustes ahora son 8 grupos (`ajGrupo`), no una lista plana; la prueba abre cada grupo.
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono de la app.

## Ronda 8 · 20 dic 16:10 UTC · Widgets y avisos programados (parte 1 de «widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono»)
- Test nuevo: `tests/nativo-20.mjs` (widgets-20 + avisos-20, 92 pruebas en iPhone con Glass y reloj, y Android; enganchado en `pruebas.mjs`).
- Cubre: datos de los widgets en es/en/pt (sin NaN, agua y calorías iguales a las de la app, ayuno con sus etapas, textos traducidos) y los avisos programados (entreno, agua, fases del ayuno, racha, informe, copia): sin NaN, sin ids repetidos, en el idioma elegido, fase de 4 h a las 4 h.
- Errores reales de la app: ninguno. Falsos positivos de mi prueba: palabras iguales en portugués y español («Terminar», «semana», «Alta»…), el aviso de agua del arranque en el idioma inicial, y un simulador de avisos sin lista de pendientes.
- Tanda en curso (bloque 201+, run 50615617999); no se lanza otra.
- Pendiente de esta área: actividad en vivo, Liquid Glass, reloj e icono (el icono ya lo cubre estetica-20). Siguiente ronda: continuar con actividad en vivo y reloj, luego Mi PandarIA y misiones.

## Ronda 9 · 20 dic 18:10 UTC · Reloj (contexto) y actividad en vivo (parte 2 de «widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono»)
- Test nuevo: `tests/reloj-vivo-20.mjs` (57 pruebas en iPhone con Glass y reloj; en Android no hay reloj; enganchado en `nativo-20.mjs`).
- Cubre: lo que el iPhone manda al reloj (`PF_watchDebug`) en es/en/pt con la app vacía, con datos y con un entreno en curso: sin NaN/undefined, idioma correcto, agua igual a la de la app, ids de rutinas y de últimos entrenos sin repetir, secciones sin repetir, duración ≥ 1 min.
- Errores reales de la app: ninguno. Falso positivo de mi prueba: insertaba las mismas sesiones dos veces (ids repetidos).
- Tanda en curso (run 50615617999, ya con más de 7 h); no se lanza otra.
- Siguiente ronda: Mi PandarIA y misiones (vuelta a empezar), con ojo en datos desordenados.

## Ronda 10 · 20 dic 20:10 UTC · Mi PandarIA y misiones (vuelta a empezar)
- Corrida de `tests/mipandaria-20.mjs` sobre v2.0 con la batería 3 ya dentro (c98f718): 753 pruebas (251 × 3 plataformas), todo correcto.
- Sonda con datos desordenados (sesiones con mismo id, una en el futuro, una con `items:null`, volumen como texto) en es/en/pt: tras `sanearDatos` Mi PandarIA y Historial salen sin NaN ni errores. Sin `sanearDatos` (empujando a `S.sessions` a mano) Historial lanza `TypeError` con `items:null`: no es un camino real (carga, importar y nube pasan por `sanearDatos`), falso positivo de mi sonda.
- Observación (sin cambio): `sanearDatos` no quita sesiones con el mismo id; solo ocurriría con un archivo editado a mano y el tope de 150 pt/día limita el efecto. Se deja anotado por si aparece en la tanda.
- Errores reales de la app: ninguno. Tanda 50615617999 sigue en curso (más de 9 h); no se lanza otra.
- Entorno: para correr los tests en local hace falta `npm i --no-save --ignore-scripts jsdom@26.1.0` (jsdom 31 rompe `tests/sim/app.mjs`).
- Siguiente ronda: Rutinas, editor y entreno en curso (con las ventanas y vibración nuevas de la batería 3).

## Ronda 11 · 20 dic 22:10 UTC · Revisión de la tanda 50615617999 (bloque 21) y Rutinas con datos desordenados
- Tanda 50615617999 (commit 8232707, semilla 50, 730 días): 301 personas, 0 nuevos, 5 conocidos, 42 aceptados. Los 15 «errores» son `jsdom: Not implemented: navigation` (aceptado) y los 39 «datos» son rutinas eliminadas con aviso (decisión de Eddy, aceptado). Revisión de animaciones, «Mate» y las claves del widget: ya aceptados.
- Personas que no terminaron: u228 (U2228, embarazo) y u229 (U2229, 19 m, ·entrena·) con iPhone+Glass: `timeout 6000 s` (rc=124); u230 terminó en 4772 s, así que la prueba va al límite del tiempo (cada persona de iPhone tarda ~80-100 min en el runner). Reproduciendo en local con el mismo entorno (BLOQUE=21 SEMILLA=50 USUARIOS=1): u229 crece en memoria (1,6 → 2,4 GB en 90 s); pendiente saber si es historial grande o fuga. Se sigue en la próxima ronda.
- Prueba arreglada (falso positivo): `auditoria/cambio-idioma-seguido.mjs` buscaba los botones de idioma en Ajustes › Pantalla, ahora están en el grupo «Idioma» y la bienvenida del primer arranque se abría encima tras un temporizador; por eso salía «marca en «»» y una palabra suelta («Continue»). Ahora abre el grupo correcto y la marca coincide en las 5 secuencias.
- ERROR REAL (arreglado): una rutina con un ejercicio o una serie nulos (copia dañada, editada a mano o unida de dos teléfonos) hacía que la lista de Rutinas lanzara `TypeError … reading 'warm'` y se quedara sin pintar (sección inaccesible). Dos rutinas con el mismo id (copia unida) también se pisaban. `sanearDatos` ahora quita los huecos de items y series (rutinas y entrenos) y da id nuevo a la repetida, sin perder ninguna. Reproducido antes y después con `tests/rutinas-datos-20.mjs` (139 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Siguiente ronda: Nutrición › Hoy y diario con datos desordenados (comidas nulas, alimentos borrados, días repetidos).

## Ronda 12 · 20 dic 00:10 UTC (21:10 Montevideo) · Nutrición › Hoy y diario con datos desordenados
- Test nuevo: `tests/nutricion-datos-20.mjs` (142 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: un diario de copia dañada, editada a mano o unida (comidas nulas, días que no son lista, números como texto, ids repetidos, entradas sin calorías ni gramos, comidas guardadas/alimentos propios/recetas con huecos, favoritos raros, ayuno en curso sin hora) pasa por `sanearDatos`; después se abren Nutrición, Agua, Ayuno, Historial, Mi PandarIA y Rutinas, cada día con datos y cada botón de Hoy en es/en/pt sin NaN ni errores.
- ERROR REAL 1 (arreglado): una comida nula o un día que no era lista en el diario hacía que `dayTotals` lanzara `TypeError … reading 'k'` y Nutrición no se pintara (sección inaccesible). Reproducido. `sanearDatos` ahora quita los huecos, pasa los números de texto a número (sin negativos) y da id nuevo a la entrada repetida, sin perder ninguna; también limpia comidas guardadas, alimentos propios, recetas y favoritos.
- ERROR REAL 2 (arreglado): un ayuno en curso sin hora de inicio válida (copia dañada) dejaba «NaN h» en Ayuno. `nut()` lo descarta.
- ERROR REAL 3 (arreglado): `fmtK`/`fmtG` mostraban «NaN kcal»/«NaN g» con una entrada sin calorías o sin gramos; ahora 0.
- Falso positivo de mi prueba: tocaba botones sin su `data-v` («mealWin undefined»); ahora toca cada par acción+valor.
- Notas de tienda y CHANGELOG 2.0: ya traían «correcciones de errores menores» (es/en/pt), sin cambios.
- Tanda en curso (run 50697380780, en cola desde las 23:54 UTC, otra sesión); no se lanza otra. Subidas android/iOS en cola de las 00:05 UTC (otra sesión); no subo.
- Siguiente ronda: Agua y mascotas con datos desordenados.

## Ronda 13 · 21 dic 02:10 UTC (20 dic 23:10 Montevideo) · Agua y mascotas con datos desordenados
- ERROR REAL (arreglado): un recipiente nulo en `nutri.vasos` (copia dañada o editada a mano) hacía que Agua lanzara TypeError y no se pintara.
- ERROR REAL (arreglado): el «día de calor» guardado como texto («500») subía la meta de agua a 20 000 L.
- ERROR REAL (arreglado): un vaso sin hora válida enseñaba «Invalid Date» en el registro de hoy (ahora «—»); `S.masc` dañado tumbaba la ventana de mascotas.
- Todo en `sanearDatos`; pruebas añadidas a `tests/agua-20.mjs` (99 × 3 plataformas).
- Las subidas android/iOS de las 00:14 UTC (otra sesión) seguían en curso; la tanda 50697380780 fue cancelada por otra sesión.
- Siguiente ronda: Ayuno (datos desordenados en `fast` e historial).

## Ronda 14 · 21 dic 04:10 UTC (01:10 Montevideo) · Ayuno con datos desordenados
- Test nuevo: `tests/ayuno-datos-20.mjs` (134 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- ERRORES REALES (arreglados, solo con copias dañadas o editadas a mano): horas del ayuno como texto → «Invalid Date»; horas vacías o al revés → «-499429:00 h», «-19 h»; «cómo te sentiste» fuera de rango → «undefined»; horario fijo sin hora → «undefined» / «Invalid Date»; motivos que no son lista → Ayuno sin pintar (TypeError); reloj atrasado → «-50 h». Todo en `sanearAyuno` (lo usan `nut()` y `sanearDatos`).
- Tanda en curso (run 50713472579, commit 79eb113); no se lanza otra.
- Siguiente ronda: Historial (datos desordenados en Día a día).

## Ronda 15 · 21 dic 07:00 UTC (04:00 Montevideo) · Historial con datos desordenados y fechas
- Test nuevo: `tests/historial-datos-20.mjs` (217 pruebas × 3 plataformas, en hora de Madrid, enganchado en `pruebas.mjs`).
- ERROR REAL 1 (arreglado, uso normal): Historial › Día a día contaba horas y no días del calendario: de madrugada no salía el primer día registrado (ni el botón para verlo), y en la primera hora tras el cambio de hora se saltaba un día entero. Ahora usa `diaMenos` y días del calendario; las etiquetas de la gráfica de agua de 7 días, igual.
- ERRORES REALES (arreglados, solo con copias dañadas o editadas a mano): metas nulas o `nutri` como texto dejaban apartados de Historial sin pintar; logros nulos tumbaban Logros y Retos; volumen o medidas que no son números → «NaN»; entreno sin ninguna hora → «undefined NaN»; plan de ayuno que no es texto → «[object Object]».
- Tanda de 1000 en curso (run 50713472579, commit 79eb113, muchos trabajos en cola); no se lanza otra.
- Siguiente ronda: Ajustes, copia de seguridad, idiomas.

## Ronda 16 · 21 dic 09:20 UTC (06:20 Montevideo) · Ajustes, copia de seguridad e idiomas
- `ajustes-20` (copias, importar/exportar, CSV) e `idiomas-recorrido` pasan; además, recorrido a toques en en/pt con el aviso de texto sin traducir y un barrido de textos sueltos del código.
- ERROR REAL (arreglado, uso normal; también está en la 1.15): en inglés y portugués salían en español la búsqueda de alimentos sin resultados, «Mis alimentos» vacío, la tarjeta del ayuno 5:2 en día normal, el texto de los recordatorios con notificaciones (web) y, en portugués, «(sin descanso)»; además el lector de pantalla leía en español el nombre de cada comida en Nutrición. Pruebas añadidas a `ajustes-20`.
- Falsos positivos: nombres propios (canciones, «Dulce de leche», «pão de queijo»).
- Subida: nada antes de las 13:01 UTC (última, 07:01).
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono de la app.
- Revisión de la tanda completa 50713472579 (commit 79eb113): 1003 personas; 32 «errores» jsdom navigation y 35 «datos» de rutinas eliminadas (aceptados); «contenido» del widget es una clave, «Invalid Date» de usuario-vacio sale de abrir estadísticas sin mes (no pasa en la app). Sin errores reales nuevos.
- Ya había otra tanda en curso (run 50777224607, lanzada a las 10:09 UTC); no se lanza otra.


## Ronda 17 · 21 dic 11:05 UTC (08:05 Montevideo) · Widgets, avisos, actividad en vivo, Liquid Glass, reloj e icono
- Pasan `nativo-20`, `widgets-114`, `liquid-glass`, `acciones-nativas`, `reloj-fases`, `reloj-idiomas`, `reloj-iphone`.
- ERROR REAL (arreglado, uso normal; también está en la 1.15): sin abrir la app, al día siguiente el widget seguía diciendo «¡Hecho por hoy!» (sin botón Empezar), «Hoy ya cumpliste» y los puntos de ayer. Ahora la app deja preparados los 7 días siguientes (`today.luego`) y iPhone (`PFDatos.para`) y Android (`alDia`) enseñan el de la fecha; en iPhone cada entrada de la línea de tiempo usa su fecha (antes la de medianoche se dibujaba con los datos de la víspera). El reloj ya miraba la fecha. Pruebas añadidas a `widgets-20`.
- Tanda lanzada: bloque 24, semilla 51, 1095 días (run 50777224607).
- Pendiente: subir a las tiendas desde las 13:01 UTC y comprobar que `ios-widgets-check` compila.
- Siguiente ronda: Mi PandarIA y misiones (vuelta a empezar).

## Ronda 18 · 21 dic 12:10 UTC (09:10 Montevideo) · Mi PandarIA y misiones con zona horaria y cambio de hora
- `mipandaria-20` con `TZ=Europe/Madrid`: 753 pruebas correctas. Sondeo de todos los bucles que suman 24 h.
- ERROR REAL (arreglado, uso normal; también está en la 1.15 y 1.15.1): el reto de agua del mes (y los retos de agua entre amigos) contaba dos veces el día del cambio de hora de octubre (32 de 31). Ahora recorre días del calendario hasta hoy. Prueba en `historial-datos-20`.
- Tanda 50777224607 aún en curso; no se lanza otra. `ios-widgets-check` compiló (run 50786442401).
- Siguiente ronda: Rutinas, editor y entreno en curso.


## Ronda 19 · 21 dic 14:55 UTC (11:55 Montevideo) · Rutinas, editor y entreno en curso
- ERROR REAL (arreglado, uso normal; también en la 1.15): eliminar la rutina que se está entrenando y tocar «Deshacer» devolvía la rutina y el historial, pero el entreno en curso se perdía.
- ERROR REAL (arreglado, uso normal; también en la 1.15): al borrar o alejar la pareja de una superserie en el editor, el ejercicio solo seguía diciendo «SUPERSERIE» y así se guardaba.
- ERROR REAL (arreglado, uso normal; también en la 1.15): en inglés y portugués, duplicar una rutina la llamaba «… (copia)».
- Sin fallos: entreno tras reabrir la app y unidades en libras. Pruebas en `rutinas-20` (54 × 3); `pruebas.mjs` completo correcto.
- Sin subir aún (última subida 13:01 UTC; siguiente a partir de las 19:01). Tanda 50777224607 aún en curso.
- Siguiente ronda: Nutrición › Hoy y diario.

## Ronda 20 · 21 dic · Nutrición › Hoy y diario
- ERROR REAL (arreglado, uso normal; también en la 1.15): con muchos vasos de agua, «El día por horas» (tope de 14) escondía el desayuno.
- ERROR REAL (arreglado, uso normal; también en la 1.15): «Deshacer» tras quitar un alimento borraba lo anotado después de quitarlo.
- ERROR REAL (arreglado, uso normal; los avisos de fibra y sodio también en la 1.15): al mirar un día anterior, la ficha de los anillos y la calidad decían «hoy», «súmalo hoy» y «mañana».
- Pruebas en `nutricion-20` (41 × 3); `pruebas.mjs` completo correcto.
- Sin subir aún (última subida 15:42 UTC, otra sesión; siguiente a partir de las 21:42). Tanda 50777224607 aún en curso.
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.

## Ronda 21 · 21 dic 19:10 UTC (16:10 Montevideo) · Agua y mascotas
- ERROR REAL (arreglado, uso normal; también en la 1.15): la racha actual y la mejor racha de agua tenían un tope de 120 días (con 200 salía 120).
- ERROR REAL (arreglado, uso normal; también en la 1.15): con onzas, la gráfica de 14 días seguía en litros y el aviso al sumar desde el widget o el atajo decía «ml».
- ERROR REAL (arreglado, uso normal; también en la 1.15): entre las 00:00 y la 01:00, «Añadir con otra hora» proponía las 23:xx y decía «La hora no puede ser futura».
- Pruebas en `agua-20` (104 × 3); `pruebas.mjs` completo correcto (tarda unos 45 min en esta máquina).
- Sin subir aún (última subida 15:42 UTC; siguiente a partir de las 21:42). Tanda 50777224607 aún en curso.
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.

## Ronda 22 · 21 dic 19:50 UTC · Revisión de la tanda 50777224607 (bloque 24, semilla 51, 1095 días)
- ERROR REAL (arreglado, poco frecuente; también en la 1.15): con el check-in de la mañana ya hecho, si el entreno no podía empezar (modo viaje sin material, rutina vacía o borrada) el aviso «Check-in aplicado» tapaba la explicación.
- Falsos positivos (arreglada la prueba): «atrás no cerró» del emulador y «fuera» en horizontal eran la ventana Temporada 1 encima (capturas y emulador ya marcan `t1Visto`).
- Simulador de iPhone: llevaba varias tandas sin probar nada («la app se cerró sola» = no enlazaba, por lo que parece ML Kit sin versión arm64 de simulador); ahora compila sin el escáner y deja el error del enlazador en el registro. Comprobar en la próxima tanda.
- Sin cambios: 18 «navigation» de jsdom, rutinas eliminadas con aviso, «0 workout» (puntos por apartado), «contacto» de usuario-vacio (abre la capa sin datos), un usuario al 60 % de espacio tras 2 años.
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.

## Ronda 23 · 21 dic 20:15 UTC (17:15 Montevideo) · Ayuno
- `ayuno-20` y `ayuno-datos-20` pasan (también en hora de Madrid).
- ERROR REAL (arreglado, uso normal; también en la 1.15.1): el recordatorio diario «Hora de empezar tu ayuno» llegaba aunque el ayuno no se recomiende por el perfil (menor de 18, IMC bajo, embarazo, TCA) o con el plan 5:2; y el widget ofrecía «Empezar» a quien tiene el ayuno vetado.
- ERROR REAL (arreglado, solo los dos días del cambio de hora; también en la 1.15.1): el horario fijo «20:00» proponía las 19:00 o las 21:00, y «Ayer 20:00» podía ser hoy.
- ERROR REAL (arreglado; también en la 1.15.1): a mano se podía añadir un ayuno de 5 minutos, que cortaba la racha.
- ERROR REAL (arreglado, poco frecuente; también en la 1.15.1): «Deshacer» al borrar un ayuno quitaba uno guardado después.
- Test nuevo: `tests/ayuno-23.mjs` (enganchado en `pruebas.mjs`).
- Siguiente ronda: Historial.

## Ronda 24 · 21 dic 22:15 UTC (19:15 Montevideo) · Historial
- ERROR REAL (arreglado, poco frecuente; también en la 1.15): «Deshacer» al borrar un entreno, una medida o una fecha del ciclo devolvía la lista guardada antes de borrar y quitaba lo guardado durante los 6 segundos (p. ej. un entreno terminado). Ahora solo se devuelve lo borrado, en su sitio.
- Test nuevo: `tests/historial-23.mjs` (enganchado en `pruebas.mjs`; falla sin el arreglo, 4 de 5).
- La tanda 50884686540 sigue en cola desde las 19:49 UTC; no se lanza otra.
- Siguiente ronda: Ajustes, copia de seguridad, importar/exportar, nube e idiomas.

## Ronda 25 · 22 dic 00:10 UTC (21:10 Montevideo) · Revisión de la tanda 50884686540 (bloque 27, semilla 52) y Ajustes, copias e importar/exportar (con Mi despensa y Recetario de la batería 4)
- Tanda 50884686540 limpia: 0 nuevos reales, 18 «navigation» de jsdom, rutinas eliminadas con aviso, «Mate», «Revisión de animaciones» y citas en inglés (aceptados). Un «nuevo»: `AppIntentsLiveEntityService-….ips`, que no es de la app sino un servicio del sistema del runner (el filtro del simulador de iPhone cogía cualquier «App…»). FALSO POSITIVO: arreglado el filtro en `auditoria.yml` (solo `App-…` y «pandaria»).
- ERROR REAL (arreglado, solo con copia dañada o editada a mano; 2.0 nada más): en Mi despensa, una lista «Lo que falta» con elementos que no son texto (nulos, objetos) se pintaba como «[object Object]». Ahora `dsS()` los descarta y quita repetidos.
- Test nuevo: `tests/despensa-datos-23.mjs` (19 copias dañadas × gratis/Premium × Hoy, Recetas y Despensa; enganchado en `pruebas.mjs`). Falló 2 de 38 antes del arreglo.
- `ajustes-20`, `recetario-20`, `despensa-paridad` y `nutricion-20` pasan.
- Tanda lanzada: bloque 30, semilla 53, 730 días (commit 2f832d2).
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono de la app.


## Ronda 26 · 22 dic 02:35 UTC (23:35 Montevideo) · Widgets, avisos, actividad en vivo, Liquid Glass, reloj e icono de la app
- Subidas en curso desde las 01:41 UTC (Android y TestFlight, con los arreglos de las rondas 20-25); no se sube otra. Fallo de TestFlight de las 23:52: era la prueba de idiomas («con» de «chili con carne»), ya arreglada en 307d210; la siguiente subida (00:34) salió bien. La tanda de auditoría 50933138684 sigue en cola.
- Pasan: widgets-20 (iPhone y Android, 58), widgets-114, nativo-20 (215), liquid-glass, reloj-vivo-20 (57), reloj-idiomas, reloj-fases (115), acciones-nativas (1134 combinaciones). Nota: en un entorno nuevo hace falta `npm install --no-save --ignore-scripts jsdom@26.1.0`.
- Test nuevo: `tests/widgets-datos-23.mjs` (12 casos de datos desordenados × es/en/pt × iPhone con reloj y Android: datos del widget, del reloj y de la actividad en vivo sin NaN ni errores; enganchado en `pruebas.mjs`). Sin errores reales en la app. Falsos positivos propios (primer borrador de la prueba inyectaba sin pasar por `sanearDatos`): corregido en la prueba.
- Iconos de la app: la lógica de selección es de la batería 3 (no se toca).
- Siguiente ronda: Mi PandarIA y misiones (vuelta a empezar).

## Ronda 27 · 22 dic 04:15 UTC (01:15 Montevideo) · Mi PandarIA y misiones (vuelta a empezar)
- Cola de GitHub: 7 tandas de auditoría en cola desde las 00:15 UTC (nadie las ejecuta); no se lanza otra.
- ERROR REAL (arreglado, solo con copia dañada o editada a mano; 2.0 nada más): un plan semanal sin lista de días (`plan.days` nulo o texto), un historial del plan de Mi PandarIA con huecos o que no es lista, o una rutina de un entreno con número en vez de texto lanzaban un TypeError al abrir cualquier pestaña (Mi PandarIA calcula en cada render). `sanearDatos` ahora normaliza `plan`, `diaLog`, `mp` (vis, ck, unl, plan, pausa, maxTot) y `mp` de cada entreno; `mpCalc` tolera `routineId` numérico.
- Test nuevo: `tests/mipandaria-datos-23.mjs` (16 copias dañadas × es/en/pt × 5 pestañas, en 3 plataformas; 252 fallos sin el arreglo, 0 con él; enganchado en `pruebas.mjs`).
- Siguiente ronda: Rutinas, editor y entreno en curso.

## Ronda 28 · 22 dic 05:30 UTC (02:30 Montevideo) · Rutinas, editor y entreno en curso
- Cola de GitHub: 4 tandas de auditoría y la subida de TestFlight siguen en cola desde las 04:37 UTC; no se lanza otra tanda ni otra subida.
- Pasan: rutinas-20, rutinas-datos-20, rutina-archivar, nombres-rutinas, salud-entrenos.
- ERROR REAL (arreglado, solo con copia dañada, editada a mano o bajada de la nube; 2.0 nada más): un entreno EN CURSO con ejercicios nulos o sin series, hora de inicio de texto o descanso raro (`S.active`) no pasaba por `sanearDatos`: TypeError al abrir el entreno y en el temporizador de música (`tipoRutina`). Ahora `sanearDatos` normaliza `active` (series y números, descanso) y lo descarta si no tiene hora de inicio ni ejercicios (no hay nada guardado que perder).
- Test nuevo: `tests/entreno-curso-23.mjs` (11 casos × es/en/pt × 3 plataformas; 84 fallos sin el arreglo, 0 con él; enganchado en `pruebas.mjs`).
- Siguiente ronda: Nutrición › Hoy y diario.


## Ronda 29 · 22 dic 10:10 UTC (07:10 Montevideo) · Nutrición › Hoy y diario
- Cola de GitHub: las 3 tandas de auditoría (89-91) y la subida de TestFlight siguen en cola desde las 06:18 UTC; no se lanza otra tanda ni otra subida (las 3000 las lleva la sesión principal).
- Nutrición › Hoy con los cuatro apartados abiertos (Mis alimentos, Comido frente a gastado, El día por horas, Tendencias) en es/en/pt: los totales cuadran entre anillos, cuadros de comida, el día por horas (420/400/500 kcal, agua 500+250 = 750 ml) y las barras de 7 días (1320 kcal, 37 % de agua). Sin NaN ni español en en/pt. Nada que corregir. Observación (no es error): una comida sin hora guardada sale la primera en «El día por horas», con «—»; solo ocurre con copias dañadas.
- ERROR REAL (arreglado, poco frecuente; también en la 1.15): «Deshacer» al eliminar una rutina (con sus entrenos), al eliminar una rutina archivada o al limpiar entrenos y ayunos de prueba devolvía la lista vieja entera y quitaba lo guardado después (un entreno terminado, una rutina creada) en los 6 s del aviso; además, al eliminar una rutina, «Deshacer» devolvía el plan semanal viejo y borraba cambios hechos después. Ahora reinserta solo lo borrado, en su sitio (`reponerItems`), y no toca el plan. Misma clase de fallo que las rondas 23 y 24.
- Test nuevo: `tests/borrar-23.mjs` (10 comprobaciones × 3 plataformas; 19 fallos sin el arreglo, 0 con él; enganchado en `pruebas.mjs`). Nota: con iPhone + Liquid Glass las preguntas de confirmar son avisos nativos (el simulador no las dibuja), por eso la prueba acepta la pregunta sin dibujarla.
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.

## Ronda 30 · 22 dic 10:30 UTC (07:30 Montevideo) · Agua y mascotas
- Cola de GitHub: tanda 51013889461 en curso y otras 2 en cola, más la subida de TestFlight; no se lanza otra tanda ni otra subida (Android compiló bien a las 08:44 UTC).
- Pasa `agua-20` (312 comprobaciones en 3 plataformas).
- ERROR REAL (arreglado, solo con copia dañada o editada a mano; 2.0 nada más): un `nutri.waterLog` o `nutri.water` que no son un objeto (texto, número o lista) rompía con TypeError (`forEach is not a function`) el recuento de mascotas / Bao el Pionero, Ajustes y al sumar agua (Android e iPhone). Ahora `sanearDatos` descarta ese dato si no es un objeto.
- Test nuevo: `tests/agua-datos-23.mjs` (23 casos × gratis/Premium × es/en/pt × 6 pantallas, incluida la ventanita de mascotas; 14 fallos por plataforma sin el arreglo, 0 con él; enganchado en `pruebas.mjs`).
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.

## Ronda 31 · 22 dic 12:10 UTC (09:10 Montevideo) · Ayuno
- Cola de GitHub: 3 tandas de auditoría en cola y la subida de TestFlight en marcha desde las 10:39 UTC; no se lanza otra tanda ni otra subida.
- Pasan `ayuno-20`, `ayuno-23` y `ayuno-datos-20`.
- Prueba nueva `tests/ayuno-24.mjs`: 60 ayunos en 90 días, etapas con el ayuno a 0,2 · 3 · 9 · 13 · 17 · 19 · 25 · 40 · 100 h, «Tus ayunos» (ayunos de 30 días = historial, tope de 60 filas) en es/en/pt y 3 plataformas (110 comprobaciones por plataforma): sin NaN/undefined, sin «…» ni español en en/pt. SIN ERRORES REALES. (Dos falsos positivos de mi propia prueba corregidos: jsdom no tiene `innerText` y «Etapas» es también portugués.)
- Siguiente ronda: Historial.

## Ronda 32 · 22 dic 16:10 UTC (13:10 Montevideo) · Historial
- Cola de GitHub: 3 tandas de auditoría y la subida de TestFlight siguen en cola desde las 12:11 UTC; no se lanza otra tanda ni otra subida. Android compiló bien (12:11).
- Prueba nueva `tests/historial-24.mjs`: 300 entrenos en ~2,5 años y 40 medidas; las 8 subpestañas (Resumen, Récords, Progreso, Cuerpo, Metas, Informes, Retos, Día a día), el detalle de un entreno y «Ver todos» en es/en/pt y 3 plataformas (123 comprobaciones por plataforma): sin NaN/undefined, sin «…», sin errores de consola, sin español en en/pt y totales que cuadran. SIN ERRORES REALES. (Falsos positivos de mi propia prueba corregidos: había que llamar `applyLang()` tras cambiar el idioma; «Peso», «Cintura» y «semana» son también portugués; la capa de bienvenida impedía refrescar «Ver todos».)
- Siguiente ronda: Ajustes, copia de seguridad, importar/exportar, nube e idiomas.

## Ronda 33 · 22 dic 16:30 UTC (13:30 Montevideo) · Revisión de tandas y Ajustes, copias, nube e idiomas
- Revisadas las tandas 51056252454 (semilla 3) y 51056271669 (semilla 2): 0 errores, 0 raros, 0 numéricos; solo los «datos» ya aceptados (Liga con media semanal muy baja y «faltan N entrenos por rutina eliminada (con aviso)»). Una tercera tanda sigue en cola; no se lanza otra ni otra subida.
- Prueba nueva `tests/ajustes-idiomas-24.mjs`: cada botón de los 8 grupos de Ajustes en inglés y portugués × 3 plataformas (~640 comprobaciones por plataforma): lo que se abre no trae español, «…» (salvo listas de los textos largos), NaN ni errores de consola. SIN ERRORES REALES. Falsos positivos de mi propia prueba corregidos en la prueba: el selector de idioma lleva «Español», las pistas de música son nombres propios, «Ajustes», «Cancelar» y «está» también son portugués, y `\b` no entiende letras con tilde («sinônimos»).
- Exportar → importar, textos inválidos, nube, borrar todo y CSV ya los cubre `ajustes-20` (siguen pasando).
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono de la app.

## Ronda 34 · 22 dic 18:30 UTC (15:30 Montevideo) · Icono de la app (parte de widgets, avisos, Liquid Glass, reloj e icono)
- Cola de GitHub: no hay tandas de auditoría en curso (las 3 de semillas 1-3 terminaron); la API de GitHub devolvió 502 al pedir el job «informe» de la tercera (51056233123), todos sus jobs de pruebas salieron en verde; se revisa en la próxima ejecución. No se lanza otra tanda todavía.
- Prueba nueva `tests/iconos-datos-24.mjs`: `iconoSel`, `iconoRes` e `iconoApp` desordenados (texto, número, lista, categoría o idioma inventados, mensaje largo) × gratis/Premium × es/en/pt: Ajustes › Pantalla, el selector, el cambio de idioma y `iconoRevisar` sin errores, sin NaN (504 comprobaciones por plataforma). SIN ERRORES REALES.
- Siguiente ronda: vuelta a empezar con Mi PandarIA y misiones.

## Ronda 35 · 22 dic 20:10 UTC (17:10 Montevideo) · Mi PandarIA y misiones
- Cola de GitHub: no hay tandas de auditoría en curso (la última terminó a las 16:28 UTC; sigue sin leerse el informe de 51056233123 porque la API devuelve 502). Android compilando (otra sesión); la subida de TestFlight de las 19:47 UTC salió «failure» con el job cancelado (no es de la app). No se lanza otra tanda ni subida.
- Pasan `mipandaria-20` (753) y `mipandaria-datos-23` (864).
- ERROR REAL (arreglado, 2.0): la memoria de cuentas de Mi PandarIA (`MP_MEMO`) solo miraba el día de hoy, cuántos entrenos hay y alguna cosa más. Si cambiabas comidas o agua de un día pasado, la duración de un entreno o editabas un ayuno, el total, los puntos y el rango no se actualizaban hasta cambiar de día o el número de entrenos. Ahora `save()` borra la memoria en cada cambio de datos.
- Test nuevo: `tests/mipandaria-memo-24.mjs` (6 casos; 5 fallan sin el arreglo; enganchado en `pruebas.mjs`).
- Siguiente ronda: Rutinas, editor y entreno en curso.


## Ronda 36 · 22 dic 22:10 UTC (19:10 Montevideo) · Rutinas, editor y entreno en curso
- Cola de GitHub: no había tandas en curso; lanzada la tanda bloque 33, semilla 54, 1095 días (run 51182675586). La subida de TestFlight de las 20:49 UTC salió «failure» por «The job was not acquired by Runner … even after multiple attempts» (el runner de GitHub no arrancó, no es de la app). El informe de 51056233123 sigue dando 502 en la API; sus jobs de pruebas habían salido en verde. Sin subida nueva (no hay arreglos pendientes).
- Prueba nueva `tests/editor-24.mjs` (195 comprobaciones en 3 plataformas): el editor de rutinas (el que menos cubrían los tests: casi no se tocaba `A.ed*`) en es/en/pt: abrir, tocar cada botón, añadir/mover/quitar series y ejercicios, tipos de serie, superseries tras mover, guardar con y sin nombre y sin ejercicios, buscador desde el editor y la lista de Rutinas después. SIN ERRORES REALES. Falsos positivos de mi propia prueba corregidos en la prueba: «Descanso», «Máquinas» y «Peso corporal» son portugués correcto.
- Siguiente ronda: Nutrición › Hoy y diario.

## Ronda 37 · 22 dic 23:15 UTC (20:15 Montevideo) · Nutrición › Hoy y diario (con apartados)
- Cola de GitHub: la tanda bloque 33, semilla 54 (run 51182675586) sigue en marcha (la plataforma la mantiene «queued» con jobs en curso); no se lanza otra. Android y TestFlight del 22 dic 22:42 UTC compilaron bien.
- Prueba nueva `tests/nutricion-24.mjs` (396 comprobaciones en 3 plataformas): Nutrición › Hoy con los cuatro apartados abiertos (Mis alimentos, Comido frente a gastado, El día por horas, Tendencias) y 14 días de diario, agua y entrenos × gratis/Premium/menor de edad × es/en/pt: totales de los cuadros = anillo, día por horas ordenado y con el agua junta, balance con etiqueta que coincide con el signo, un entreno no baja el gasto, cada botón sin NaN ni errores. SIN ERRORES REALES. Falsos positivos de mi prueba corregidos en la prueba: «Preparando las recetas…» es un aviso de carga (no un texto cortado) y las horas de en son de 12 h (había que compararlas como minutos).
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.

## Ronda 38 · 23 dic 02:10 UTC (23:10 Montevideo del 22) · Agua y mascotas
- Cola de GitHub: dos tandas de auditoría (51216123600 y 51216127873, lanzadas por otra sesión) siguen «queued»; no se lanza otra. TestFlight 123 falló en la máquina Mac (lo lleva la sesión principal con la rama diag-mac); Android 2.0.300 compiló bien.
- Prueba nueva `tests/agua-24.mjs` (1068 comprobaciones por plataforma): Agua con 60 días de datos en es/en/pt × ml/oz × gratis/Premium × perfil normal, corazón, riñón, embarazo y lactancia: pantalla, Estadísticas (media 7 días y días de meta del calendario = cálculo aparte, rachas), ventanas de otra hora, recipientes y mascotas (bloqueadas según Premium), un vaso, deshacer, día de calor, y Nutrición y Mi PandarIA después. SIN ERRORES REALES. Falsos positivos de mi propia prueba corregidos en la prueba: «Azul: meta cumprida» (portugués) coincidía con mi expresión del español, y «botella del gimnasio…» (ejemplo del texto de recipientes) y «Preparando las recetas…» (aviso de carga) no son textos cortados.
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.

## Ronda 39 · 23 dic 04:30 UTC (01:30 Montevideo) · Ayuno como flujo de uso
- Cola de GitHub: las tandas 51216123600, 51216127873 y 51243312689 siguen en marcha o en cola; no se lanza otra. TestFlight b5-e1 compiló bien (02:13 UTC); la de 01:08 UTC falló (máquina Mac, la lleva la sesión principal).
- Prueba nueva `tests/ayuno-flujo-24.mjs` (72 comprobaciones por plataforma): empezar sin reiniciar el que está en marcha, terminar a 17 h (se guarda y cumple), reanudar desde el mismo inicio, ayuno de 20 min que no se guarda, añadir un ayuno olvidado (válido y que se cruza), corregirlo, rechazo de más de 72 h y de fin futuro, borrar y deshacer, empezar «en el pasado» recortado al fin del anterior, y estadísticas (ayunos y horas en 30 días, metas cumplidas) iguales a un cálculo aparte; es/en/pt × 3 plataformas. SIN ERRORES REALES. Falsos positivos de mi prueba (corregidos en la prueba): faltaba abrir la pestaña Ayuno y, en iPhone con Liquid Glass, el aviso de «Borrar» es nativo (promesa) y hay que dejar correr las promesas.
- Siguiente ronda: Historial (con datos de ayuno, agua y entrenos mezclados) y después Ajustes, copia y nube.


## Ronda 40 · 23 dic 06:30 UTC (03:30 Montevideo) · Historial › Día a día
- Cola de GitHub: las tandas 51216123600, 51216127873 y 51243312689 siguen «queued»; no se lanza otra ni subida (no hay arreglos pendientes).
- Prueba nueva `tests/historial-dias-24.mjs` (272 comprobaciones por plataforma, zona Montevideo): 21 días con comida, agua, entrenos de madrugada (0:10) y de noche (23:20), ayunos, peso y check-in mezclados; cada día de Día a día trae exactamente sus kcal, alimentos, agua, minutos, ayuno y peso, sin días repetidos, sin NaN, «…» ni español en en/pt, y «Ver días anteriores» no repite. SIN ERRORES REALES. Falso positivo de mi prueba (corregido en la prueba): el nombre de la rutina llevaba el número del día y se leía pegado a los minutos.
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono (parte que falte), luego vuelta a Mi PandarIA.


## Ronda 41 · 23 dic 2026 · Avisos programados (parte de widgets, avisos, actividad en vivo, Liquid Glass, reloj e icono)
- Cola de GitHub: las tandas 51216123600, 51216127873 y 51243312689 siguen «queued»/en marcha; no se lanza otra. TestFlight b5-e1 compiló bien; la de 01:08 UTC falló (máquina Mac, la lleva la sesión principal).
- Prueba nueva `tests/avisos-datos-24.mjs` (25 casos de `S.settings.notif` desordenado × es/en/pt × Android e iPhone, 432 comprobaciones por plataforma; enganchada en `pruebas.mjs`): la programación no se cuelga ni lanza errores, sin ids repetidos, todo en el futuro, sin NaN, el agua no avisa en las horas de silencio.
- ERROR REAL (arreglado, 2.0; no es de la batería 3): `waterEvery` en 0, negativo o `null` dejaba `buildList` en un bucle sin fin (app colgada); `waterDays` nulo u horas/días rotos lanzaban un error tras cancelar los avisos pendientes (sin ninguno programado). `NS()` ahora valida frecuencia, días, horas y antelaciones. Solo con copias dañadas o editadas a mano (los chips dan 30–180 min). El código es anterior a la 2.0 (también en la 1.15), pero no se da en uso normal: sin parche.
- Siguiente ronda: Mi PandarIA y misiones (vuelta a empezar).

## Ronda 42 · 23 dic 2026 · Mi PandarIA y misiones (vuelta a empezar)
- Cola de GitHub: la tanda 51243312689 sigue en marcha y hay otra en cola (51296745292); no se lanza otra. Android compiló (09:11 UTC); TestFlight de las 09:11 UTC falló con «The job was not acquired by Runner» (el runner de GitHub no arrancó, no es de la app). El clon de trabajo estaba a medias en un rebase viejo: abortado y puesto en `origin/v2.0`.
- Prueba nueva `tests/mipandaria-calculo-24.mjs` (208 comprobaciones por plataforma): 26 días con entrenos largos/cortos/escritos a mano, actividades, agua, comidas, ayunos y contenido, gratis y Premium, es/en/pt: puntos por día, día cumplido, racha y comodines, total = suma de días y rango que no baja = cálculo aparte; pantalla, detalle de días, calendario y Liga sin NaN ni español en en/pt.
- ERROR REAL (arreglado, 2.0; no es de la batería 3): el «Resumen» de Mi PandarIA (hoy y detalle de cada día) leía `f.kcal`, pero las comidas guardan las kcal en `k`: siempre decía «Comida 0 kcal · N g de proteína». Ahora `+f.k||+f.kcal`. Sin el arreglo la prueba da 18 fallos. También está en la 1.15 publicada (aviso a Eddy).
- Falsos positivos de mi prueba (corregidos en la prueba): `\b` no separa una letra de un número pegados («hoy50 / 150», «27105 puntos»).
- Siguiente ronda: Rutinas, editor y entreno en curso.

## Ronda 43 · 23 dic 2026 · Rutinas, editor y entreno en curso (entreno terminado → resumen, lista y detalle)
- Cola de GitHub: las tandas 51243312689 y 51296745292 siguen «queued» (más de 8 h); no se lanza otra. Android 2.0 compiló a las 09:11 UTC (antes del arreglo de la ronda 42); TestFlight de esa hora no arrancó (runner de GitHub).
- Prueba nueva `tests/entrenos-detalle-24.mjs` (22 comprobaciones por plataforma): un entreno real (empezar, marcar series con calentamiento, al fallo y drop set, terminar) en es/en/pt; resumen, lista de Entrenos y detalle deben contar y numerar igual las series.
- ERRORES REALES (arreglados, 2.0; no son de la batería 3), reproducidos a mano antes de corregir: (1) en el detalle de un entreno la primera serie de trabajo tras el calentamiento salía como «Serie 2» (el entreno en curso y el resumen no cuentan el calentamiento); (2) la lista de Entrenos decía «4 × Press» contando el calentamiento mientras el resumen decía 3 series; con volumen 0 el detalle también contaba el calentamiento como serie; (3) «· descanso 1:15» salía en español en inglés (en el detalle). Sin el arreglo la prueba da 24 fallos entre las 3 plataformas. Solo texto/recuentos; no toca datos guardados. Está igual en la 1.15 (cosmético, sin parche).
- Siguiente ronda: Nutrición › Hoy y diario.

## Ronda 44 · 23 dic 2026 · Informe de la tanda semilla 24 y Pregúntale a PandarIA con perfil incompleto
- Cola de GitHub: la tanda 51296745292 terminó en verde; se revisó su informe. TestFlight del 23 dic 13:18 UTC falló otra vez con «The job was not acquired by Runner» (runner de GitHub, no es de la app) y Android de las 13:06 UTC quedó cancelado: las correcciones de las rondas 42-44 siguen sin subir (la última subida buena fue a las 09:11 UTC); se sube en la próxima ejecución (≥ 6 h).
- Prueba nueva `tests/consultas-perfil-24.mjs` (4680 comprobaciones por plataforma): todas las preguntas de «Pregúntale a PandarIA» con 6 perfiles (sin altura, sin edad, sin sexo, sin peso, vacío, completo) × es/en/pt × Android e iPhone.
- ERROR REAL (arreglado, 2.0; no es de la batería 3), visto en el informe (3 personas) y reproducido a mano: `comerProteina`, `semanaComida` y `comoPoco` usaban `calcNutrition()` sin comprobar null (perfil sin altura, edad, sexo o peso) y lanzaban «Cannot read properties of null». Ahora devuelven el aviso «Completa tu perfil». Sin el arreglo la prueba da 15 fallos por plataforma. Está igual en la 1.15 (solo con perfil incompleto; sin parche).
- Sin reproducir (pendientes, no se ha tocado la app): «entrenos de otras apps: null.has» (persona 248, iPhone+reloj+vidrio+Salud) y «localStorage borrado: native.js no recuperó de los archivos» (Android, 4 personas de las tandas 57-59, 141-143, 171-173, 297-299). Mi persona local 297 (otro entorno, sin `BLOQUE`/`USUARIOS`) salió con 0 errores. Hace falta repetir con el mismo bloque de usuarios. `tests/sim/app.mjs` ahora admite `DBGSTACK=1` para añadir la pila a los errores de la app.
- Siguiente ronda: Nutrición › Hoy y diario; y repetir con el bloque exacto las dos pendientes.
- Lanzada la tanda bloque 36, semilla 55, 365 días (23 dic, tras la ronda 44).

## Ronda 45 · 23 dic 2026 · Nutrición › diario de comidas como flujo de uso (y persona 248 de la semilla 24)
- Cola de GitHub: la tanda 51365008826 sigue «queued» con jobs en curso (no se lanza otra). Android 2.0 del 23 dic 09:11 UTC fue la última subida buena de v2.0; los arreglos de las rondas 42-44 y el del guardado (2adcea1) siguen sin compilar. TestFlight 2.0 de las 15:42 UTC falló con «The job was not acquired by Runner» (runner de GitHub, no es de la app).
- Prueba nueva `tests/diario-flujo-24.mjs` (146 comprobaciones por plataforma, es/en/pt × navegador, Android e iPhone+Glass+reloj; enganchada en `pruebas.mjs`): buscar «arroz/rice», elegir alimento, ración y comida, añadir, corregir la cantidad (conserva la hora, no duplica), copiar el día anterior (ids nuevos, ayer intacto), comida guardada, quitar y deshacer; en cada paso total del día = suma de entradas, avisos (toasts) y pantallas sin NaN, sin «…» y sin español en en/pt.
- SIN ERRORES REALES. Datos desordenados del diario (entradas con `k` texto/NaN/negativo, comida desconocida, hora rota, 1e12 kcal) en Hoy, Historial, Mi PandarIA y Agua: sin excepciones ni NaN. Una entrada `null` dentro de un día solo entra si se salta `sanearDatos` (ronda 12 ya la quita al cargar o importar), así que no es un error.
- Falso positivo de mi prueba (corregido en la prueba): el aviso con «Deshacer» es un `.toast`, no sale en `a.texto()`.
- Persona 248 de la semilla 24 (iPhone+reloj+vidrio+Salud, 730 días desde 2026-12-07, mismos parámetros que la tanda 51296745292): repetida en local con `DBGSTACK=1`: 0 errores, 0 raros, 0 reglas; solo el «dato» ya aceptado (10 de 30 entrenos que faltan por rutina eliminada, con aviso). El «entrenos de otras apps: null.has» NO se reproduce con el código actual; sin cambios en la app.
- Siguiente ronda: Agua y mascotas (vuelta a empezar) o, si hay informe nuevo, revisarlo.

## Ronda 46 · 23 dic 2026 · Informe de la tanda semilla 55 y Agua y mascotas como flujo de uso
- Cola de GitHub: la tanda 51365008826 terminó (solo canceló «iphone-simulador»); se revisó su informe. TestFlight de las 16:52, 17:31 y 17:46 UTC fallaron y hay una en marcha desde las 18:01 UTC (la lanzó otra sesión); Android 2.0 compiló a las 16:36 UTC. No se sube nada en esta ejecución (la última subida fue hace menos de 6 h).
- Informe de la tanda: la persona U3685 (Q184) perdía todo al reabrir («al reabrir cambió … → 0», «localStorage borrado: native.js no recuperó» y «sin metas de nutrición» desde el día 90 son la misma causa): es el error del guardado ya arreglado en 2adcea1 (PF_RECARGANDO), posterior al commit de la tanda (7204f0a). Repetida en local con el código actual (BLOQUE=36 USUARIOS=1 SEMILLA=55, LISTA=184, 365 días): 0 errores, 0 ciencia, solo el «dato» ya aceptado (rutinas eliminadas con aviso).
- «Consejos sin tarjetas ni aviso» (U3572 Q071, día 39, 1 de 300): no se reproduce con el mismo bloque y semilla (persona 71 entera, 0 errores); ya lleva el diagnóstico añadido (qué capas había encima) para la próxima vez que salga.
- Los 6 «jsdom: Not implemented: navigation» (pfMail, cbm, dismiss) son el mailto/enlace que jsdom no navega: ruido de la prueba, no de la app.
- Prueba nueva `tests/agua-flujo-24.mjs` (305 comprobaciones por plataforma, es/en/pt × gratis/Premium × navegador, Android e iPhone+Glass+reloj; enganchada en `pruebas.mjs`): anotar agua, deshacer (sin bajar de 0), meta cumplida (un solo aviso), Otra bebida, mascotas (2 gratis, 10 Premium, 9 por reto, Pioneer solo con fundador), ventanitas sin apilar, elegir y conservar; agua anotada = suma del registro, sin NaN, sin «…», sin español en inglés.
- SIN ERRORES REALES. Datos desordenados de agua (texto, negativos, 1e12, null, NaN, claves basura, mascota inexistente, `pio` nulo) pasados por `sanearDatos`: Agua, Mi PandarIA, Historial, Nutrición y Rutinas y la ventana de mascotas sin excepciones ni NaN en es/en/pt gratis y Premium. Falso positivo de mi prueba (corregido): la cuadrícula de mascotas tiene 3 `.mascgrid` (uno por grupo).
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.
- Lanzada la tanda bloque 39, semilla 56, 730 días (23 dic, tras la ronda 46).

## Ronda 47 · 23 dic 2026 · Ayuno (lo que recibe el reloj)
- Cola de GitHub: la tanda 51417263296 (bloque 39) sigue en cola; no se lanza otra. Android 2.0 compiló a las 19:06 UTC (hace menos de 6 h); TestFlight volvió a fallar con «The job was not acquired by Runner» (runner de GitHub, no es de la app). No se sube nada en esta ejecución.
- Ayuno ya tenía 5 pruebas (flujo, datos, año de ayunos…); se probó lo que faltaba: el resumen que el iPhone manda al reloj y a la complicación.
- Prueba nueva `tests/ayuno-reloj-24.mjs` (63 comprobaciones, es/en/pt; enganchada en `pruebas.mjs`): ayuno libre (meta null y 0) y con plan (16:8, 14:10, 18:6): `resumen.ayunoHoras`, `ayuno.metaH` e inicio coinciden.
- ERROR REAL (arreglado, 2.0; no es de la batería 3), reproducido a mano antes de corregir: con un ayuno libre (sin meta) `watch.js` mandaba `ayunoHoras = goalH || 16` y el reloj podía mostrar «/ 16 h» y una barra con meta inventada, mientras el apartado Ayuno y el widget decían «sin meta». Ahora manda 0. Sin el arreglo la prueba da 6 fallos. Está igual en la 1.15 (cosmético; sin parche).
- Siguiente ronda: Historial (con datos de ayuno, agua y entrenos mezclados) y después Ajustes, copia y nube.

## Ronda 48 · 23 dic 2026 · Historial / totales cruzados (agua anotada + bebidas del diario)
- Cola de GitHub: la tanda 51417263296 (bloque 39) sigue con jobs en curso; no se lanza otra. TestFlight de las 20:56 UTC salió bien; Android 2.0 compiló a las 19:06 UTC. No se sube nada en esta ejecución salvo lo que cuadre con la regla de 6 h.
- Historial › Día a día, Resumen, Entrenos, Nutrición › Hoy, Agua y Mi PandarIA con los mismos datos (comidas, agua, bebida del diario, entreno y ayuno): totales iguales en todas (kcal 1000 = 400 + 600, agua 1250 ml, 1 entreno, ayuno 16 h). `waterToday()` es la única fuente de agua en pantallas, widgets, reloj y avisos.
- Prueba nueva `tests/agua-celebra-24.mjs` (21 comprobaciones por plataforma; enganchada en `pruebas.mjs`).
- ERROR REAL (arreglado, 2.0; no es de la batería 3), reproducido a mano antes de corregir: `A.water` decidía el sonido y el confeti de «meta cumplida» con el agua anotada sola, y el aviso «💧 ¡Meta de agua cumplida!» con agua anotada + bebidas del diario. Con bebidas en el diario salía el sonido y el confeti sin aviso (la meta ya estaba cumplida) o el aviso sin celebración (la meta se cruzaba gracias al diario). Ahora los dos usan `waterToday()`. Sin el arreglo la prueba da 4 fallos por plataforma. Está igual en la 1.15 (cosmético, sin parche).
- Siguiente ronda: Ajustes, copia de seguridad, importar/exportar, nube e idiomas.

## Ronda 49 · 23 dic 2026 · Ajustes: importar copia y volver a datos anteriores
- Cola de GitHub: no hay tanda de auditoria.yml en curso (la última, bloque 39, ya revisada en la ronda 48); en marcha solo la prueba de guardado por push y un TestFlight lanzado por otra sesión. No se lanza tanda desde aquí en esta ejecución; no se sube nada (regla de 6 h).
- Prueba nueva `tests/importar-ajustes-24.mjs` (12 comprobaciones por plataforma; enganchada en `pruebas.mjs`): importar una copia con otro idioma, texto grande y contraste.
- ERROR REAL (arreglado, 2.0; no es de la batería 3), reproducido a mano antes de corregir: al importar una copia (Ajustes › Importar), al restaurar la copia de la nube en otro teléfono y al «Volver a los datos de antes de actualizar», la app no aplicaba el idioma de la página (`html lang`), el tamaño de texto ni el contraste de la copia hasta reabrir; solo se aplicaba el tema. Ahora las tres vías llaman a `applyA11y()` y `applyLang()` como ya hacía restaurar de Drive. Sin el arreglo la prueba da 5 fallos por plataforma. Está igual en la 1.15 (cosmético, sin parche).
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono de la app.
- Lanzada la tanda bloque 42, semilla 57, 1095 días (23 dic, tras la ronda 49). Subida a Play/TestFlight pendiente (regla de 6 h).

## Ronda 50 · 23 dic 2026 · Iconos de la app, widgets y reloj (revisión de textos y de la regla del «…»)
- Cola de GitHub: hay una tanda de auditoria.yml en cola (51479083316), no se lanza otra. No se sube nada (regla de 6 h).
- Tanda de guardado 51467254254 (push de 27a512c): falló solo «guardado-tokio» («120 guardados con escrituras que fallan al azar … al final queda todo»). Era el falso positivo ya arreglado en d907997; con el código actual `SOLO=4 TZ=Asia/Tokyo` pasa 3 de 3.
- Regla «ningún texto se corta»: el único `line-clamp` es `.rcard .exs`, CSS muerto (ninguna tarjeta .rcard lleva .exs); la prueba 1.6 lo exime a propósito. Sin cambio.
- Iconos de la app: 10 .webp, 9 .png de iPhone y 9 mipmap de Android coinciden con la lista de `android-extra.mjs`.
- HALLAZGO REAL, NO CORREGIDO (cosmético): títulos y descripciones de los atajos (AppIntents de iPhone y reloj) solo en español, sin Localizable. Hay que tocar 3 destinos de Xcode y no se puede compilar iOS aquí.
- Siguiente ronda: Mi PandarIA y misiones (vuelta a empezar).

## Ronda 51 · 24 dic 2026 · Mi PandarIA y misiones (vuelta a empezar) + paso de la medianoche
- Cola de GitHub: auditoria.yml (51479083316) y una tanda de guardado siguen en cola; no se lanza otra. No se sube nada a las tiendas en esta ejecución.
- Mi PandarIA: mipandaria-20 (816), calculo-24 (624), datos-23 (864) y memo-24 (6) pasan en las 3 plataformas, sin hallazgos.
- Prueba nueva `tests/medianoche-24.mjs` (enganchada en `pruebas.mjs`): la app abierta al pasar de las 23:58 a las 00:03.
- ERROR REAL (corregido en v2.0; no es de la batería 3), reproducido a mano antes de corregir: con la app abierta (o en el navegador en segundo plano) al cambiar de día, Agua seguía mostrando «1,5 L · 75 %» del día anterior hasta tocar algo; Nutrición y Mi PandarIA igual. En Android/iPhone la reanudación ya repintaba, pero con la app abierta de noche no. Ahora un temporizador de 15 s y el regreso a la pestaña repintan al cambiar `dayKey()` (sin tocar con un campo de texto activo). Sin el arreglo la prueba da 2 fallos.
- Siguiente ronda: Rutinas, editor y entreno en curso.

## Ronda 52 · 24 dic 2026 · Rutinas: informe de la tanda bloque 42 y métodos Bilbo/pirámide tras una pausa
- Cola de GitHub: no hay tanda de auditoria.yml en curso (la 51479083316, bloque 42, terminó a las 06:05 UTC y la revisé aquí). Hay un Android y un iPhone de 2.0 lanzados por otra sesión (commit dada33c); no se lanza subida desde aquí.
- Informe bloque 42 (303 personas): «Nuevos» 9, todos del mismo origen: «salto de peso: zancadas de 6 a 9,07 / 10 kg · Pasaste de 15 repeticiones: +2,5 kg» y «vuelve tras 62…272 días sin zancadas y le sugiere más peso que la última vez». «datos 55» son entrenos de rutinas eliminadas (con aviso) y datos al 60–64 % del límite tras 2 años: sin cambio. «errores 13» son todos «jsdom: Not implemented: navigation» (del simulador).
- ERROR REAL (corregido en v2.0; no es de la batería 3), reproducido a mano antes de corregir con `tests/bilbo-pausa-24.mjs`: la serie del método Bilbo y la pirámide devolvían antes de llegar a la regla «Volver tras una pausa» y a la de los saltos grandes. Con 6,8 kg × 15 en zancadas, tras 28 a 272 días sin hacerlo se sugerían 10 kg (+47 %); con 40 kg tras 70 días, 42,5 kg; la pirámide tras 60 y 100 días subía de 20 a 22,5 kg. Ahora tras una pausa (28/56/84 días, 14/42/70 desde los 65 años) el peso baja 10/20/30 % y nunca supera el de la última vez, y sin pausa el +2,5 kg de Bilbo no pasa del 10 % o de un disco (en pesos ligeros).
- Siguiente ronda: Nutrición › Hoy y diario.
- Lanzada la tanda bloque 45, semilla 58, 365 días (24 dic, tras la ronda 52). Subida a Play/TestFlight pendiente: el arreglo de Bilbo (f0fd9fc) sube con la próxima tanda de subidas (regla de 6 h; la última fue a las 05:24 UTC).

## Ronda 53 · 24 dic 2026 · Nutrición › Hoy y diario: alimentos propios
- Cola de GitHub: hay una tanda de auditoria.yml en cola (51531067888, bloque 45); no se lanza otra. No se sube nada a las tiendas desde esta ejecución (regla de 6 h: Android y TestFlight del commit dada33c salieron a las 05:24 UTC).
- Diario, buscador, copiar ayer, comidas guardadas y deshacer ya los cubrían diario-flujo-24 y nutricion-24; se probó lo que faltaba: los alimentos propios.
- ERROR REAL (corregido en v2.0; no es de la batería 3), reproducido a mano: «Crear alimento» existía pero no había forma de borrar un alimento propio. En gratis el tope es de 10 (propios + recetas), así que al llegar a 10 no se podía crear otro nunca más, ni quitar uno equivocado. Ahora cada fila de «Mis alimentos» lleva un botón de borrar con confirmación («Tu diario no cambia») y «Deshacer» (devuelve el alimento, su favorito y su código de barras). Las entradas del diario conservan sus números; al tocar una entrada de un alimento borrado se ofrece «Quitar del diario» como ya hacía. Prueba nueva `tests/alimentos-propios-24.mjs` (74 comprobaciones; es/en/pt × gratis/Premium × 3 plataformas; enganchada en `pruebas.mjs`). Está igual en la 1.15 (no es un fallo de datos; sin parche).
- Falsos positivos de mi prueba (corregidos en la prueba): en iPhone+Glass el aviso de confirmar y el menú son nativos (no hay `data-a=cbm`), y capas de una vuelta anterior quedaban abiertas.
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.

## Ronda 54 · 24 dic 2026 · Agua y mascotas (al azar) + informe de la tanda bloque 45
- Informe bloque 45 (303 personas, 3 años, commit f0fd9fc): `correcciones-t3` («2 mal») y `nutricion-casos` («1 con cifras distintas») eran FALSOS POSITIVOS ya corregidos en 65171cd (posterior a ese commit); con el código actual dan 31 bien · 0 mal y 66 casos · 0 distintas. `correcciones-b3` (#35 singular con 1) es de la batería 3. «errores 10» = jsdom «Not implemented: navigation»; «datos 20» = entrenos de rutinas eliminadas con aviso. El «nuevo» (`claro`, readFile/NativePurchases) ya estaba aceptado.
- Lanzada la tanda bloque 48, semilla 59, 730 días (run 51562621125). No se sube nada a las tiendas desde aquí (sin arreglos nuevos).
- Agua y mascotas: prueba nueva `tests/agua-azar-24.mjs` (1806 comprobaciones por plataforma; 300 operaciones mezcladas: anotar, otra bebida del diario, deshacer, borrar la bebida, cambiar de mascota, Premium sí/no, es/en/pt, ml/oz): waterToday = anotada + diario, el registro nunca suma más que la anotada, las capas de la mascota suman lo mismo (±15 ml) y la mascota activa siempre es utilizable. SIN HALLAZGOS.
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.

## Ronda 55 · 24 dic 2026 · Ayuno al azar
- Cola de GitHub: la tanda de auditoria.yml 51562621125 (bloque 48) sigue en cola desde las 10:09 UTC y hay una subida de Android y TestFlight lanzada por la sesión principal; no se lanza otra tanda ni se toca nada.
- Prueba nueva `tests/ayuno-azar-24.mjs` (2481 comprobaciones por plataforma; enganchada en `pruebas.mjs`): 120 operaciones mezcladas por idioma (empezar, empezar en el pasado, terminar, reanudar, añadir uno olvidado por la ventana, pasar horas, cambiar de plan, Premium sí/no). Tras cada una: historial ordenado y sin cruces, cada ayuno ≥ 1 h, «cumplido» coherente con su meta, ningún fin en el futuro, el activo no cruza el historial ni convive con «Reanudar», rachas y estadísticas (30 d) iguales a un cálculo aparte, sin NaN ni errores de consola. SIN HALLAZGOS.
- Falso positivo de mi prueba (corregido en la prueba): mis primeras operaciones metían ayunos saltándose la ventana (`fastHistAdd` directo y un inicio sin `ayunoInicioLibre`), cosa que la app no permite por la interfaz.
- Siguiente ronda: Historial.

## Ronda 56 · 24 dic 2026 · Historial al azar
- Cola de GitHub: la tanda de auditoria.yml 51562621125 (bloque 48) sigue en curso y hay un Android de v2.0 de la sesión principal; no se lanza otra tanda ni se toca nada. Regla nueva de Eddy (08:45): nada de cambios en la app; los errores van a «Correcciones».
- Prueba nueva `tests/historial-azar-24.mjs` (783 comprobaciones por plataforma; enganchada en `pruebas.mjs`): 80 operaciones mezcladas (añadir entreno, borrar y deshacer, medida nueva y borrada) por idioma; tras cada una, sin ids repetidos y en orden, y cada 4 pasos Resumen (entrenos, semanas seguidas, este mes) y Récords (mejor peso y repeticiones por ejercicio) iguales a un cálculo aparte, sin NaN ni errores. SIN HALLAZGOS.
- Falso positivo de mi prueba (corregido en la prueba): el texto de la fecha («Dec 17») se pegaba a «81.5 kg»; ahora leo la celda de cada récord.
- Siguiente ronda: Ajustes, copia de seguridad, importar y exportar, nube, música e idiomas.

## Ronda 57 · 24 dic 2026 · Ajustes, copia de seguridad, importar y exportar, idiomas
- Cola de GitHub: informe de la tanda bloque 48 (303 personas, 730 días) revisado: «Nuevos» = «clase guiada sin ninguna postura guardada» (ya anotado en la ronda 3, es la cuenta de la prueba) y «Consejos sin tarjetas ni aviso» (diagnóstico `capas: []`: la capa ya estaba cerrada; la prueba ahora la reabre una vez); «Liga 1000 %» ya aceptado; «errores 19» = jsdom «Not implemented: navigation»; «datos» = entrenos de rutinas eliminadas con aviso. Lanzada la tanda bloque 51, semilla 60, 1095 días (run 51621678909).
- ERROR REAL (NO corregido, va a «Correcciones»; la regla de Eddy de las 08:45 manda): en inglés y portugués, estas pantallas de Ajustes salen en español: hoja «Exportar copia de seguridad» (título, «Descargar archivo», «Copiar al portapapeles»; las descripciones sí), confirmación «¿Importar copia?» («Contiene N rutinas…», «Reemplazará los datos actuales», «Importar/Cancelar»), «El texto no es una copia válida», «Descanso por defecto», «Disco más pequeño disponible» (en kg) y la confirmación «¿Borrar todo?». Reproducido a mano en el simulador con `A.exportData()`, `importText(...)`, `A.setRestDef()`, `A.setPlate()` y `A.wipeData()` con `S.settings.lang='en'|'pt'`. Causa: `sheet()`/`confirmBox()`/`toast()` con texto fijo en español en `www/index.html` (≈ líneas 7877–7940), sin `tx()`. No pierde datos (el botón de borrar sigue pidiendo confirmación), pero quien lee inglés o portugués no entiende qué confirma.
- Falso positivo de mi prueba (corregido en `tests/sim/b4.mjs`): «Consejos sin tarjetas ni aviso».
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono.

## Ronda 58 · 24 dic 2026 · Widgets, avisos, actividad en vivo, Liquid Glass, reloj e icono
- Cola de GitHub: la tanda de auditoria.yml 51621678909 (bloque 51, 1095 días) sigue en curso (jobs `simulacion300` en cola); no se lanza otra. Su informe queda para la próxima ronda. No se toca la app ni se sube nada a las tiendas (regla de Eddy, 08:45).
- Repasadas en verde: widgets-datos-23, widgets-114, liquid-glass, reloj-fases, reloj-idiomas, iconos-datos-24, avisos-datos-24, nativo-20, acciones-nativas.
- Prueba nueva `tests/widgets-azar-24.mjs` (4806 comprobaciones; Android e iPhone con Glass y reloj; enganchada en `pruebas.mjs`): 100 operaciones mezcladas por idioma (agua, deshacer, comida, ayuno, entreno, pasar horas y días, Premium sí/no, idioma); tras cada una, lo que reciben los widgets (agua y meta, calorías, ayuno, racha, «hoy toca» con 7 días seguidos, bloqueo sin Premium) cuadra con la app y no trae NaN. SIN HALLAZGOS.
- Nota: el simulador descarta lo que se manda al reloj, así que ese contenido solo lo cubren reloj-fases, reloj-idiomas y ayuno-reloj-24.
- Siguiente ronda: vuelta a empezar: Mi PandarIA y misiones.

## Ronda 59 · 24 dic 2026 · Mi PandarIA y misiones al azar
- Cola de GitHub: la tanda de auditoria.yml 51621678909 (bloque 51, 1095 días) sigue en curso; no se lanza otra ni se revisa su informe todavía. No se toca la app ni se sube nada a las tiendas (regla de Eddy, 08:45).
- Repasadas en verde: mipandaria-20, mipandaria-datos-23, mipandaria-memo-24.
- Prueba nueva `tests/mipandaria-misiones-24.mjs` (2336 comprobaciones por plataforma; Android e iPhone con Glass y reloj; enganchada en `pruebas.mjs`): 100 operaciones mezcladas (agua, comida, ayuno, entreno, pasar horas y días, Premium sí/no, idioma); tras cada una, las misiones de hoy (2 a 4, «X de N» de la cabecera, ticks, Moverte y Agua frente a mpCalc), sin NaN, sin «…» y sin español en inglés o portugués. SIN HALLAZGOS.
- Falsos positivos de mi prueba (corregidos en la prueba): usaba el idioma del inicio del bucle en vez del actual, y los días que pasaban de la temporada cierran la pantalla.
- Siguiente ronda: Rutinas, editor y entreno en curso.

## Ronda 60 · 24 dic 2026 · Rutinas, editor y entreno en curso al azar + informe de la tanda bloque 51
- Informe bloque 51 (303 personas, 1095 días, commit 8117401) revisado: «errores 23» = jsdom «Not implemented: navigation»; «datos 38» = entrenos de rutinas eliminadas con aviso; «oscuro/grande: Filesystem readFile/mkdir» = del simulador de iPhone en GitHub (carpeta del simulador), sin relación con la app; «mi pandaria observador: Cannot read properties of null (reading 'has')» es de la v1.14 «antes de actualizar» (versión vieja), ya no sale en la actual. «correcciones-b3 #35 singular con 1» es de la batería 3.
- EN ESTUDIO («vuelve tras 62 a 104 días sin remo_man / remo_kroc y le sugiere más peso que la última vez (2 → 2,268 kg)», una sola persona, U5074, mancuerna de 2 kg con la unidad en libras, 5 lb = 2,268 kg): con el mismo caso a mano (2 kg, 3 a 100 días, kg y lb, con y sin RIR, kg guardado en la rutina de 2 o 2,268) la app sugiere 2 kg: no se reproduce. Repetida la persona exacta en segundo plano (`LISTA=73 BLOQUE=51 1095 días`); si sale, se apunta en «Correcciones».
- Prueba nueva `tests/rutinas-azar-24.mjs` (213 comprobaciones por plataforma; Android e iPhone con Glass y reloj; enganchada en `pruebas.mjs`): 80 operaciones mezcladas por idioma (empezar, marcar series con números buenos y malos, añadir, desmarcar, descartar, terminar guardando o cambiando la rutina, pasar tiempo, cambiar idioma y Premium). Tras cada entreno terminado: una sesión nueva, solo series hechas, volumen igual a `sessionVolume`, ids únicos, ningún número negativo guardado, resumen sin NaN ni «…» ni español en en/pt. SIN HALLAZGOS.
- Falso positivo de mi prueba (corregido en la prueba): una serie marcada sin números usa lo sugerido («Lo de la última vez»), que es lo correcto.
- Siguiente ronda: Nutrición › Hoy, Recetas, Despensa y diario.

## Ronda 61 · 24 dic 2026 · Nutrición › Hoy y diario al azar
- Cola de GitHub: la tanda de auditoria.yml 51676145055 (bloque 51+, lanzada a las 22:11 UTC) sigue en curso, igual que «Pruebas del guardado»; no se lanza otra ni se revisa su informe todavía. No se toca la app ni se sube nada a las tiendas (regla de Eddy, 08:45).
- Prueba nueva `tests/nutricion-azar-24.mjs` (1803 comprobaciones por plataforma; navegador, Android e iPhone con Glass y reloj; enganchada en `pruebas.mjs`): 90 operaciones mezcladas por idioma (añadir alimentos por la ventana de cantidad con ración y comida al azar, quitar, deshacer, copiar ayer, receta propia al diario); tras cada una, total del día = suma de entradas, ids únicos, comidas válidas, «Te quedan / por encima de tu objetivo» = objetivo − comido (es/en/pt), sin NaN, sin «…» y sin español en en/pt. SIN HALLAZGOS.
- Falsos positivos de mi prueba (corregidos en la prueba): los textos de «quedan / por encima» en inglés y portugués («over your 2.110 kcal goal», «Faltam … de …», «acima da sua meta de»).
- Nota de entorno: el clon estaba atascado en un rebase viejo; lo abandoné y lo alineé con origin/v2.0.
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.

## Ronda 62 · 24 dic 2026 · Agua y mascotas (cantidades raras y unidades) + informe de la tanda bloque 54
- Informe bloque 54 (303 personas, 365 días, commit 04a6de9) revisado: «errores 78» = jsdom «Not implemented: navigation» (valorarApp, pfMail, abrir rutina); «datos 13» = entrenos de rutinas eliminadas con aviso; «Consejos sin tarjetas ni aviso» = falso positivo ya corregido en la prueba en la ronda 57 (el commit de la tanda es anterior). El job «iphone-simulador» salió cancelado (no es de la app). SIN ERRORES NUEVOS.
- Cola de GitHub: lanzada la tanda bloque 57, semilla 62, 730 días (run 51707042014). Android e iPhone de v2.0 de la sesión principal en curso; no se tocan.
- Agua y mascotas en es/en/pt con kg y lb: cantidades de 1 oz, 8 oz, 12 oz, 16 oz, 0,5 ml y decimales, borrar con deshacer, y valores basura llamando directo a `A.water`: totales cuadran, sin NaN ni errores. Los recipientes solo se guardan entre 20 y 3000 ml (`A.wVasos`), así que los valores basura no se pueden alcanzar desde la pantalla. SIN HALLAZGOS.
- Nota de entorno: el clon volvía a estar atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. Para correr pruebas hace falta `jsdom@26.1.0` (lo instalé fuera del repo y enlacé `node_modules`, ignorado).
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.

## Ronda 63 · 25 dic 2026 · Ayuno: quién no debe ayunar
- Cola de GitHub: la tanda de auditoria.yml 51707042014 (bloque 57, 730 días) sigue en cola; no se lanza otra. El «Bloque B en el emulador» (51713466334) salió en fallo: lo lanzó la sesión principal, solo se anota en el registro. No se toca la app ni se sube nada a las tiendas (regla de Eddy, 08:45).
- Repasadas en verde: ayuno-20, ayuno-23, ayuno-24, ayuno-azar-24, ayuno-datos-20, ayuno-flujo-24, ayuno-reloj-24. La pestaña de Ayuno bloquea bien (menor, embarazo, TCA, IMC bajo; es/en/pt) y el reloj, Siri y los avisos usan `ayunoVetado()`.
- ERROR REAL (NO corregido, va a «Correcciones»; salud): con Premium, plan de 16 h o más, 12 ayunos cumplidos y el ayuno ya aprobado en el cuestionario, si después se marca embarazo, TCA, edad < 18 o IMC bajo, el consejo de Inicio «Mejor hora para entrenar con tu ayuno» (`ayunoEntreno()` → `v3Novedades()`) sigue saliendo. Causa: `ayunoEntreno()` mira solo `f.screened && !f.blocked`, no `ayunoVetado()`. Mismo patrón (sin reproducir aún) en `v3Propuestas` «Probar el plan 14:10» y en la nota «Ayunas y entrenas fuerza» de `calcNutrition`.
- Prueba nueva `tests/ayuno-veto-24.mjs` (5 casos): hoy FALLA a propósito en 4; NO está enganchada en `pruebas.mjs` hasta que Eddy mande corregir.
- Siguiente ronda: Historial.

## Ronda 64 · 25 dic 2026 · Historial
- Cola de GitHub: la tanda de auditoria.yml 51707042014 (bloque 57, 730 días) sigue en curso (más de 4 h); no se lanza otra ni se revisa su informe todavía. El «Compilar APK y AAB» en fallo (51726809107) lo lanzó la sesión principal: solo se anota. No se toca la app ni se sube nada a las tiendas (regla de Eddy, 08:45).
- Repasadas en verde: historial-20 (342), historial-23, historial-24 (123), historial-azar-24 (2349), historial-datos-20 (657), historial-dias-24 (272), nube-historial-24 y nube-historial-azar-24 (dos teléfonos). SIN HALLAZGOS.
- Nota de entorno: el clon volvió a quedar atascado en un rebase; lo abandoné y lo alineé con origin/v2.0.
- Siguiente ronda: Ajustes, copia de seguridad, importar y exportar, nube, música e idiomas.

## Ronda 65 · 25 dic 2026 · Ajustes, copia de seguridad, importar y exportar, idiomas + informe de la tanda bloque 57
- Informe bloque 57 (303 personas, 730 días, commit d31890b) revisado: «errores 114» = jsdom «Not implemented: navigation» (valorarApp, pfMail, entrenos de otras apps, abrir rutina); «datos 28» = entrenos de rutinas eliminadas con aviso; «Filesystem readFile/mkdir» = del simulador de iPhone en GitHub (aceptado). Dos avisos del oráculo con persona:
  - REAL, menor (va a «Correcciones»): «vuelve tras 134 días sin crunch_polea y le sugiere más peso (2,268 → 2,5 kg)», U5876. Es el mismo caso de la ronda 60 (U5074, 2 → 2,268). Reproducido a mano: tras una pausa de más de ~60 días, si la PRIMERA serie de la última sesión quedó con kg 0, `suggestSet0` no aplica el tope «nunca más que la última vez» (`+ref.kg>0` falso) y `roundTo(0·f, paso)` devuelve el paso mínimo (2,5 kg; con press de banca de 60 kg: 2,5 en la serie 1 y 42,5 en las otras). Cierra el caso «en estudio» de la ronda 60.
  - EN ESTUDIO: «salto de peso: sentadilla de 20 a 25 kg» con «Semana de descarga del bloque: más liviano» (U5622, 8 sesiones 4×20×11, inc 2,5). No reproducido a mano (sentadilla, con y sin RIR, 3 intensidades, con y sin fase de descarga). Persona exacta repetida en segundo plano (`LISTA=275 USUARIOS=1 BLOQUE=57 SEMILLA=62`, 730 días); si sale se apunta.
- Repasadas en verde: ajustes-20 (153), ajustes-idiomas-24 (610/618), importar-ajustes-24 (12), musica-24 (73).
- Prueba nueva `tests/ajustes-azar-25.mjs` (900 comprobaciones por plataforma; navegador, Android e iPhone con Glass y reloj; enganchada en `pruebas.mjs`): 60 rondas por idioma de 2 a 5 operaciones mezcladas (agua, comida, entreno, medida, ayuno guardado, kg/lb, tema, idioma, cambio de pestaña) → copia → vaciar → importar: entrenos, medidas, rutinas, agua, diario, ayunos, unidad, tema e idioma vuelven iguales; Ajustes sin NaN, sin «…» cortando y sin errores. SIN HALLAZGOS.
- Falso positivo de mi prueba (corregido en la prueba): la app ordena medidas y entrenos por fecha al importar; se comparan sin orden.
- Nota de entorno: el clon estaba otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0.
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono.
- Cola de GitHub: lanzada la tanda bloque 60, semilla 63, 1095 días.

## Ronda 66 · 25 dic 2026 · Widgets, notificaciones, reloj, Liquid Glass e icono
- Cola de GitHub: la tanda de auditoria.yml 51756806883 (lanzada a las 08:39) sigue en cola; no se lanza otra ni se revisa informe. Los «Compilar APK y AAB» en fallo/cancelados los lanzó la sesión principal: solo se anotan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde: widgets-114, widgets-azar-24 (4806), widgets-datos-23, widgets-mascota-24 (223/217), avisos-datos-24 (432), liquid-glass, reloj-fases, reloj-idiomas, reloj-iphone, reloj-ordenes-24, nativo-20 (215), acciones-nativas (1134 combinaciones).
- widgets-20.mjs y avisos-20.mjs fallan al arrancar (`pfWidgetData` y `Capacitor.Plugins` no existen sin NATIVO/PLAT): son pruebas viejas que no están en `pruebas.mjs`, sustituidas por nativo-20 y widgets-*. No son error de la app.
- Prueba nueva `tests/widgets-texto-25.mjs` (enganchada en `pruebas.mjs`): textos de pfWidgetData, pfWatchData y pfLiveData en es/en/pt con perfil normal, embarazo, menor e IMC bajo: sin «…», sin emojis y `fast.canStart` falso (sin ayuno en curso) para quien no debe ayunar. SIN HALLAZGOS. (Un primer fallo fue falso positivo mío: miraba las fases fijas del ayuno en vez de `canStart`; corregido en la prueba.)
- Nota de entorno: el clon volvió a quedar atascado en un rebase; lo abandoné y lo alineé con origin/v2.0.
- Siguiente ronda: vuelta a empezar, Mi PandarIA y misiones.

## Ronda 67 · 25 dic 2026 · Mi PandarIA y misiones, textos sin traducir
- Cola de GitHub: la tanda de auditoria.yml 51756806883 (lanzada a las 08:39) sigue en cola; no se lanza otra ni se revisa informe. El «Bloque B en el emulador» en curso lo lanzó la sesión principal: no se toca. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde en Android e iPhone con reloj: mipandaria-20, mipandaria-calculo-24, mipandaria-datos-23, mipandaria-memo-24, mipandaria-misiones-24, misiones-iguales-24 (el reloj solo existe en iPhone; en Android falla por `PF_watchDebug`, es lo esperado), idiomas-recorrido.
- idiomas-auditoria en es→en y es→pt, Android e iPhone: lo marcado «en pantalla» son falsos positivos conocidos (citas científicas en inglés, la palabra «mate», la marca WhatsApp, el panel de diagnóstico). «Más opciones» sin traducir en inglés solo aparece fuera de pantalla (sitio vacío) y el texto sí tiene traducción en la app: sin efecto visible. SIN HALLAZGOS.
- Nota de entorno: el clon estaba otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 instalado fuera del repo y enlazado.
- Siguiente ronda: Rutinas, editor y entreno en curso.

## Ronda 68 · 25 dic 2026 · Rutinas, editor y entreno en curso + informe de la tanda bloque 60
- Informe de la tanda 51756806883 (bloque 60, semilla 63, 1095 días) revisado. «errores 127» = jsdom «Not implemented: navigation»; «datos 48» = entrenos de rutinas eliminadas con aviso y «datos al 61–81 % del límite tras 2 años» (aviso, no fallo); Filesystem readFile/mkdir = simulador de iPhone (aceptado).
- ERROR REAL, menor (va a «Correcciones»): si la primera serie de un ejercicio es «mini», «bajada» o «segunda mitad» (se pueden borrar las normales en el editor: `edDelSet` solo exige dejar una serie), `suggestSet0` usa el kg escrito en la rutina y no el historial (`main=k>=0?…:{kg:set.kg}`). Reproducido a mano: historial 6,8 kg, rutina con mini de 46 kg → sugiere 46. Explica los avisos «salto de peso: sentadilla_goblet… Mini serie tras la pausa», «vuelve tras N días… sugiere más peso» y «dolor en rojo… sugiere» (U6113).
- Prueba nueva `tests/series-metodo-25.mjs`: FALLA a propósito, NO enganchada en `pruebas.mjs` hasta que Eddy mande corregir.
- EN ESTUDIO: «serie con 610–857 kg» (U6033, YOGA, +5 % por sesión: probable bucle de la simulación que nunca falla) y «modo viaje: no empezó el entreno ni avisó» (1 persona; el texto capturado es la ventana «Subiste a Explorador II»: probable falso positivo). Repetidas en segundo plano (`LISTA=132` y `LISTA=212`, bloque 60, semilla 63).
- Repasadas en verde en navegador, Android e iPhone con reloj: rutinas-20, rutinas-datos-20, rutinas-azar-24, editor-24, entreno-curso-23, entrenos-detalle-24, nombres-rutinas, rutina-archivar.
- Nota de entorno: el clon estaba en un rebase atascado; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 instalado fuera del repo y enlazado.
- Cola de GitHub: no hay tanda en curso y la última ya está revisada → lanzada la siguiente (bloque 63, semilla 64, 365 días). Los «Compilar APK y AAB» los lanza la sesión principal.
- Siguiente ronda: Nutrición › Hoy, Recetas, Despensa y diario.

## Ronda 69 · 25 dic 2026 · Nutrición › Hoy, Recetas, Despensa y diario
- Cola de GitHub: la tanda de auditoria.yml 51798064984 (lanzada a las 14:14) sigue en curso; no se lanza otra ni se revisa informe. Los «Compilar APK y AAB» y «TestFlight» en curso los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android e iPhone con reloj): nutricion-24 (396), nutricion-azar-24 (5409), nutricion-datos-20 (417), diario-flujo-24 (438), recetario-20, despensa-paridad (13 casos), despensa-datos-23.
- Prueba nueva `tests/nutricion-pestanas-25.mjs` (96 comprobaciones por plataforma, enganchada en `pruebas.mjs`): Hoy, Recetas y Despensa en es/en/pt, gratis y Premium, con diario desordenado (id repetido, ayer mezclado): sin NaN, sin «…», sin emojis (el candado de Premium se permite), sin español en en/pt, total de Hoy = suma de entradas. SIN HALLAZGOS.
- Falsos positivos míos (corregidos en la prueba): el candado 🔒 de Premium es el único emoji permitido; hay que llamar a `applyLang()` tras cambiar el idioma en el navegador; la comida del diario se llama `snack` (no `snacks`).
- Observación, no se apunta (solo con copia editada a mano): una entrada con una comida que no existe (p. ej. «brunch») sí suma en el total de Hoy (720 kcal) pero no sale en ninguna de las 5 tarjetas de comida (600 kcal). La app siempre guarda `desayuno/almuerzo/merienda/cena/snack` y no hay rastro en el historial de otro valor. Los ids repetidos sí los arregla la importación (`dup` → `dup-1b6u`).
- Nota de entorno: el clon estaba otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 instalado fuera del repo y enlazado (`node_modules` sin subir).
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.

## Ronda 70 · 25 dic 2026 · Agua y mascotas + informe de la tanda bloque 63
- Informe de la tanda 51798064984 (bloque 63, semilla 64, 365 días) revisado: «errores 84» = jsdom «Not implemented: navigation»; «datos 16» = entrenos de rutinas eliminadas con aviso; Filesystem readFile/mkdir = simulador (aceptado). Nuevo en el emulador de Android: «el botón atrás no cerró la pantalla abierta» (capas 1 → 1, profile → profile). Es el fallo intermitente ya visto el 24 dic (2 de 6 tandas, pasó en otra); el código de `onBack` cierra la capa con `goBack()` y no hay forma de reproducirlo sin el emulador. EN ESTUDIO, no se apunta en Correcciones.
- Repasadas en verde (navegador, Android e iPhone con reloj): agua-20 (324), agua-24 (3204), agua-azar-24 (5418), agua-celebra-24 (21), agua-datos-23 (3312), agua-flujo-24 (915), widgets-mascota-24 (223/217).
- Prueba nueva `tests/agua-borrar-25.mjs` (489 por plataforma, enganchada en `pruebas.mjs`): anotar, añadir con otra hora, borrar un vaso y deshacer, al azar en es/en/pt: el total del día es siempre la suma del registro, sin NaN. SIN HALLAZGOS. Falso positivo mío (corregido): `textContent` del body incluye los scripts y la palabra «undefined».
- Nota de entorno: el clon estaba otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 instalado fuera del repo.
- Cola de GitHub: no había tanda en curso y la última ya estaba revisada → lanzada la siguiente (bloque 66, semilla 65, 730 días).
- Siguiente ronda: Ayuno.

## Ronda 71 · 25 dic 2026 · Ayuno
- Cola de GitHub: la tanda de auditoria.yml 51827576620 (lanzada a las 18:14) sigue en cola; no se lanza otra ni se revisa informe. Los «Compilar APK y AAB» y «TestFlight» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android e iPhone con reloj): ayuno-20 (342), ayuno-23, ayuno-24 (110), ayuno-azar-24 (7443), ayuno-datos-20 (402), ayuno-flujo-24 (72), ayuno-veto-24, ayuno-reloj-24 (63), widgets-texto-25. SIN HALLAZGOS.
- Nota de entorno: jsdom 26.1.0 instalado fuera del repo y enlazado (`node_modules` sin subir).
- Siguiente ronda: Historial.

## Ronda 72 · 25 dic 2026 · Historial
- Cola de GitHub: la tanda de auditoria.yml 51827576620 (lanzada a las 18:14) sigue en curso; no se lanza otra ni se revisa informe. Los «Tiendas», «widgets de iPhone» y «Apple Watch» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android e iPhone con reloj): historial-20 (342), historial-23, historial-24 (123), historial-azar-24 (2349), historial-datos-20 (657), historial-dias-24 (272). SIN HALLAZGOS.
- Nota de entorno: el clon estaba otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 instalado fuera del repo y enlazado.
- Siguiente ronda: Ajustes, copia de seguridad, importar y exportar, nube, música e idiomas.

## Auditoría (sesión principal) · 25 dic 2026, 19:52
- Informe de 51827576620 (bloque 66, semilla 65, 730 días, sobre f49a8aa) leído: 303 personas sin datos perdidos ni reglas de salud rotas; «errores 120» = navegación de jsdom; «datos 32» = rutinas eliminadas con aviso; emulador de Android y capturas, 0 hallazgos nuevos. El único fallo (2 textos en español en lo que recibe el reloj) ya está corregido en v2.0 (reloj-idiomas pasa).
- Lanzada la siguiente: 51860050979 (bloque 69, semilla 66, 1.095 días), con la ronda 2 dentro. No lanzar otra hasta que termine.

## Ronda 73 · 25 dic 2026 · Ajustes, copia de seguridad, importar y exportar, nube, música e idiomas
- Cola de GitHub: la tanda de auditoria.yml 51860050979 (bloque 69, semilla 66, 1.095 días) sigue en cola; no se lanza otra ni se revisa informe. Los «widgets de iPhone» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android e iPhone con reloj, sobre ec4287a): ajustes-20, ajustes-azar-25, ajustes-idiomas-24, importar-ajustes-24, musica-24, nube-historial-24, nube-salud-25 (la copia de iCloud sin datos de Salud), reloj-idiomas. SIN HALLAZGOS.
- Nota de entorno: el clon estaba otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 instalado fuera del repo y enlazado (`node_modules` sin subir).
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono de la app.

## Ronda 74 · 25 dic 2026 · Widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono
- Cola de GitHub: la tanda de auditoria.yml 51860050979 (bloque 69, semilla 66, 1.095 días) sigue en cola; no se lanza otra ni se revisa informe. Los «widgets de iPhone» (51866754552 y 51863725047, verdes) los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android e iPhone con reloj): widgets-114, widgets-azar-24, widgets-datos-23, widgets-mascota-24, widgets-texto-25, nativo-20 (215), liquid-glass, reloj-fases, reloj-idiomas, reloj-iphone, reloj-ordenes-24, ayuno-reloj-24, iconos-datos-24, avisos-datos-24. (widgets-20 y avisos-20 sueltos fallan al arrancar sin PLAT/NATIVO: ya sabido, no es error.)
- Prueba nueva `tests/widgets-zonas-25.mjs` (600 comprobaciones; 6 zonas × Android/iPhone × 10 fechas alrededor de los cambios de hora): hoy = fecha local y los 7 días de «luego» son fechas seguidas, distintas y empiezan mañana. SIN HALLAZGOS. Enganchada en `pruebas.mjs`.
- Nota de entorno: el clon tenía un rebase a medias con commits viejos de main; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Mi PandarIA y misiones.

## Ronda 75 · 26 dic 2026 · Mi PandarIA y misiones
- Cola de GitHub: la tanda de auditoria.yml 51860050979 (bloque 69, semilla 66, 1.095 días) sigue en curso (solo faltan 2 grupos de simulacion300 y el informe); no se lanza otra ni se revisa informe. Los «Compilar APK y AAB» y «TestFlight» (uno fallido 03:18, otro verde 03:34) los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android e iPhone con reloj): mipandaria-20, mipandaria-calculo-24, mipandaria-datos-23, mipandaria-memo-24, mipandaria-misiones-24, misiones-iguales-24 (solo iPhone: sin reloj en Android da error de arranque, ya sabido), consultas-perfil-24, perfil-fuerza. SIN HALLAZGOS.
- Nota de entorno: el clon estaba otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Rutinas, editor y entreno en curso.

## Ronda 76 · 26 dic 2026 · Rutinas, editor y entreno en curso
- Cola de GitHub: la tanda de auditoria.yml 51897151863 sigue en cola; no se lanza otra. La anterior (51860050979, bloque 69) terminó: leído su informe (17 alertas). «Atrás con la sugerencia de Premium» y «clase guiada con todas las posturas saltadas» ya los trató la sesión principal en a92f9c6; «Connect to the internet…» es ruido del detector (el texto tiene es/en/pt y la palabra «internet» es igual en los tres); los errores de Filesystem son del simulador de iOS en CI. Los «Compilar APK y AAB» y «TestFlight» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android e iPhone con reloj): rutinas-20 (165), editor-24 (195), entreno-curso-23 (441), entrenos-detalle-24 (22), nombres-rutinas, rutina-archivar, rutinas-azar-24 (426), rutinas-datos-20 (417), salud-entrenos. SIN HALLAZGOS.
- Nota de entorno: el clon estaba otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Nutrición › Hoy, Recetas, Despensa y diario.

## Ronda 77 · 26 dic 2026 · Nutrición › Hoy, Recetas, Despensa y diario
- Cola de GitHub: la tanda 51897151863 (bloque 72) salió cancelada tras 2 h 22 min (sin informe que revisar); no había otra en curso. Los «Compilar APK y AAB» y «TestFlight» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android e iPhone con reloj): nutricion-20 (123), nutricion-24 (396), nutricion-azar-24 (5409), nutricion-datos-20 (444), nutricion-pestanas-25 (288), despensa-datos-23, despensa-paridad, diario-flujo-24 (438), misrecetas-25 (84). SIN HALLAZGOS REALES.
- Falso positivo arreglado en `misrecetas-25.mjs`: con Liquid Glass el aviso «¿Hacer este cambio?» / «borrar» es una alerta nativa (no hay botón en pantalla) y la prueba pulsaba un botón que no existe; ahora pulsa solo si existe y espera a que la alerta responda. Pasa en navegador, Android e iPhone (con y sin Glass).
- recetario-20 solo vale sin PLAT/NATIVO (ya sabido).
- Nota de entorno: clon otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 en /home/claude/deps.
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.
- Tanda lanzada: auditoria.yml (bloque 72, semilla 67, 365 días). No lanzar otra hasta que termine.

## Ronda 78 · 26 dic 2026 · Agua y mascotas
- Cola de GitHub: la tanda de auditoria.yml 51920238472 (bloque 72, 8:13) sigue en curso; no se lanza otra ni se revisa informe. El «Compilar APK y AAB» 51931216773 lo lanzó la sesión principal: no se toca. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android; las pruebas recorren navegador, Android e iPhone con Glass y reloj): agua-20 (324), agua-24 (3204), agua-azar-24 (5418), agua-borrar-25 (489), agua-celebra-24 (21), agua-datos-23 (3312), agua-flujo-24 (915), widgets-mascota-24 (217). SIN HALLAZGOS.
- Nota de entorno: clon otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Ayuno.

## Ronda 79 · 26 dic 2026 · Ayuno
- Cola de GitHub: la tanda de auditoria.yml 51920238472 (bloque 72, semilla 67, 365 días) terminó y se revisó su informe (13 alertas). Los «Compilar APK y AAB» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android e iPhone con reloj y Glass): ayuno-20 (342), ayuno-23 (14), ayuno-24 (110), ayuno-azar-24 (7443), ayuno-datos-20 (402), ayuno-flujo-24 (72), ayuno-reloj-24 (63), ayuno-veto-24 (5). SIN HALLAZGOS.
- Informe de la tanda, 3 avisos nuevos analizados a mano y vueltos a correr con la misma persona y semilla (U7360 Q259 y U7117 Q016, 365 días): NO se reproducen (0 avisos de ciencia en Q259; en Q016 sin «salto de peso»). También probé 400 historiales al azar en libras con semana de descarga (sentadilla, 8 sesiones): ninguna sugerencia sube más de un 10 % + un disco. Y `A.intSkip()` en intervalos, repetido hasta terminar, en navegador y Android: sin error (el código ya comprueba que INT exista). Quedan como observación, no se apuntan en Correcciones: «meta de 1.460 kcal con objetivo bajar bajo el suelo de 1.500» (hombre de 64 años; el cálculo da `max(suelo, mantenimiento − déficit)` y no baja del suelo), «salto de peso en libras con descarga» y «intSkip con INT nulo (1 persona de 303)». Los 17 «faltan N entrenos por rutina eliminada (con aviso)» y los «Not implemented: navigation» son ruido ya conocido.
- Aparte, en la corrida local de Q016 salió 28 veces «grasa 63 g ≠ 52 g (peso de referencia 65)» (solo en esa corrida, no en el informe de la tanda). No lo analicé más: queda para la ronda de Nutrición › Hoy.
- Nota de entorno: clon atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Historial.
- Tanda lanzada: auditoria.yml 51947676055 (bloque 75, semilla 68, 730 días). No lanzar otra hasta que termine.

## Ronda 80 · 26 dic 2026 · Historial
- Cola de GitHub: la tanda de auditoria.yml 51947676055 (bloque 75, semilla 68, 730 días) sigue en cola (más de 1 h 40 min sin arrancar); no se lanza otra ni hay informe que revisar. Los «Compilar APK y AAB» y «TestFlight» (v1.15.5) los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android con reloj e iPhone con Glass y reloj): historial-20, historial-23, historial-24, historial-azar-24, historial-datos-20, historial-dias-24, nube-historial-azar-24. SIN HALLAZGOS REALES.
- Falso positivo arreglado en `nube-historial-24.mjs`: con Liquid Glass el aviso de «Borrar mi copia» es una alerta nativa (no hay botón en pantalla) y la prueba pulsaba un botón que no existe; ahora pulsa solo si existe y espera a que la alerta responda. Pasa en navegador, Android e iPhone (con y sin Glass).
- Nota de entorno: clon otra vez atascado en un rebase; lo abandoné y lo alineé con origin/v2.0. jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Ajustes, copia de seguridad, importar y exportar, nube, música e idiomas.

## Ronda 81 · 26 dic 2026 · Ajustes, copia de seguridad, importar y exportar, nube, música e idiomas
- Cola de GitHub: la tanda de auditoria.yml 51947676055 (bloque 75, semilla 68, 730 días) sigue en cola (más de 3 h sin arrancar); no se lanza otra ni hay informe que revisar. Los «Compilar APK y AAB» y «Tiendas · prueba de conexión» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android con reloj, iPhone con Glass y reloj): ajustes-20 (153), ajustes-idiomas-24 (626/634), importar-ajustes-24 (12), musica-24 (73), nube-salud-25 (36), idiomas-auditoria (0 sin traducción en es/en/pt), tono-24 (18 657), ajustes-azar-25 (2 700). SIN HALLAZGOS REALES.
- Dos falsos positivos arreglados con Liquid Glass (el aviso es una alerta nativa y no hay ventana ni botón que leer): `musica-24.mjs` («borrar todas pide confirmar») y `nube-salud-25.mjs` (pulsaba «Conectar Salud» que no existe en pantalla). Ahora comprueban que la alerta salió. Pasan con y sin Glass.
- Nota de entorno: clon atascado en un rebase y sin node_modules; lo alineé con origin/v2.0 y reinstalé jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono de la app.

## Ronda 82 · 26 dic 2026 · Widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono
- Cola de GitHub: la tanda de auditoria.yml 51947676055 (bloque 75, 730 días) salió cancelada tras 5 h 5 min (sin informe que revisar); no había otra en curso. Los «Compilar APK y AAB», «TestFlight» y «GPS: vídeo» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (Android con reloj; iPhone con Glass y reloj): widgets-20 (58), widgets-114, widgets-azar-24, widgets-datos-23 (180), widgets-texto-25 (48), widgets-zonas-25, liquid-glass, reloj-fases (115), reloj-idiomas, reloj-iphone, reloj-salida-26 (22), reloj-vivo-20 (57, solo iPhone), iconos-datos-24. SIN HALLAZGOS REALES.
- Falso positivo arreglado en `reloj-ordenes-24.mjs`: con Liquid Glass la pregunta «¿Ayunar ahora?» es una alerta nativa (no hay botón «igualmente» en pantalla) y la prueba lo buscaba y fallaba. Ahora acepta el aviso nativo y pulsa solo si el botón existe. Pasa en navegador, Android e iPhone (con y sin Glass).
- Nota de entorno: clon atascado en un rebase y sin node_modules; lo alineé con origin/v2.0 y reinstalé jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: vuelta a empezar, Mi PandarIA y misiones.
- Tanda lanzada: auditoria.yml (bloque 78, semilla 69, 1095 días). No lanzar otra hasta que termine.

## Ronda 83 · 26 dic 2026 · Mi PandarIA y misiones
- Cola de GitHub: la tanda de auditoria.yml 51989871558 (bloque 78, semilla 69, 1095 días) sigue en cola (más de 1 h 40 min sin arrancar); no se lanza otra ni hay informe que revisar. El «Compilar APK y AAB» 51992372070 lo lanzó la sesión principal: no se toca. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android e iPhone con Glass y reloj): mipandaria-20, mipandaria-calculo-24, mipandaria-datos-23, mipandaria-memo-24, mipandaria-misiones-24, misiones-iguales-24 (814/769), logros-26 (56), consultas-perfil-24, perfil-fuerza. SIN HALLAZGOS REALES.
- Falso positivo arreglado en `misiones-iguales-24.mjs`: en Android no hay reloj de Apple y la prueba llamaba a `PF_watchDebug`, que no existe; ahora compara con el reloj solo si existe. Pasa en navegador, Android e iPhone (con y sin reloj/Glass).
- Nota de entorno: clon otra vez atascado en un rebase (detached HEAD); lo abandoné y lo alineé con origin/v2.0; jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Rutinas, editor y entreno en curso.

## Ronda 84 · 26 dic 2026 · Rutinas, editor y entreno en curso
- Cola de GitHub: la tanda de auditoria.yml 51989871558 (bloque 78, semilla 69, 1095 días) sigue en cola (más de 3 h 40 min sin arrancar); no se lanza otra ni hay informe que revisar. Las pruebas de «En el gym» y el «Compilar APK y AAB» los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android con reloj, iPhone con Glass y reloj): rutinas-20 (165), editor-24 (195), entreno-curso-23 (441), entrenos-detalle-24 (22), nombres-rutinas, rutina-archivar, rutinas-azar-24 (426), rutinas-datos-20 (417). SIN HALLAZGOS.
- Nota de entorno: clon atascado en un rebase; lo abandoné y lo alineé con origin/v2.0; jsdom 26.1.0 reinstalado en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Nutrición › Hoy, Recetas, Despensa y diario (revisar el aviso «grasa 63 g ≠ 52 g» de Q016 pendiente de la ronda 79).

## Ronda 85 · 26 dic 2026 · Nutrición › Hoy, Recetas, Despensa y diario
- Cola de GitHub: la tanda de auditoria.yml 51989871558 (bloque 78, 1095 días) salió cancelada tras 5 h 27 min (sin informe que revisar); no había otra en curso. «Compilar APK y AAB», «TestFlight» y «Play · subir un paquete» (2.0.350) los lanzó la sesión principal: no se tocan (el de Play falló en 45 s; solo se apunta aquí). No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android con reloj, iPhone con Glass y reloj): nutricion-20 (123), nutricion-24 (396), nutricion-azar-24 (5 409), nutricion-datos-20 (453), nutricion-pestanas-25 (288), misrecetas-25 (84), despensa-datos-23, despensa-paridad, diario-flujo-24 (438); recetario-20 en navegador y con PLAT sin NATIVO. SIN HALLAZGOS REALES.
- Aviso pendiente de la ronda 79 «grasa 63 g ≠ 52 g (peso de referencia 65)»: FALSO POSITIVO del oráculo. Reproducido: en Premium con «grasa mínima» activa (es lo normal al empezar) la app sube la grasa al 20 % de las calorías a propósito (175–195 cm, 65 kg, ganar: 57 g en vez de 52 g). El oráculo (`tests/sim/oraculo.mjs`) no lo contemplaba; ahora lo acepta cuando `grasaMinOn()` y la grasa es el 20 % de las calorías.
- Nota de entorno: clon atascado en un rebase; lo abandoné y lo alineé con origin/v2.0; jsdom 26.1.0 reinstalado en /home/claude/deps (enlazado, sin subir). `recetario-20` solo vale sin NATIVO (ya sabido).
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml (bloque 81, semilla 70, 365 días). No lanzar otra hasta que termine.

## Ronda 86 · 26 dic 2026 · Agua y mascotas
- Cola de GitHub: la tanda de auditoria.yml 52029960324 (bloque 81, semilla 70, 365 días) sigue en curso (casi 2 h); no se lanza otra ni hay informe que revisar. «Compilar APK y AAB», «TestFlight» y «Play · subir un paquete» (2.0.350, falló en 45 s) los lanzó la sesión principal: no se tocan. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android con reloj, iPhone con Glass y reloj): agua-20 (108), agua-24 (1 068), agua-azar-24 (1 806), agua-borrar-25 (489), agua-celebra-24 (21), agua-datos-23 (1 104), agua-flujo-24 (305), pandas-25 (67), bilbo-pausa-24 (16), widgets-mascota-24 (223/217), tono-24 (18 243–18 676), musica-24 (73). SIN HALLAZGOS.
- Nota de entorno: clon atascado en un rebase; lo abandoné y lo alineé con origin/v2.0; jsdom 26.1.0 reinstalado en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Ayuno.

## Ronda 87 · 27 dic 2026 · Ayuno + informe de la tanda del bloque 81
- Tanda auditoria.yml 52029960324 (bloque 81, semilla 70, 365 días, commit a071a9c) terminó bien tras 2 h 22 min; informe revisado (16 alertas). «Play · subir un paquete» (2.0.350) falló en 45 s: lo lanzó la sesión principal, solo se apunta aquí. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde: ayuno-20, ayuno-23, ayuno-24 (110, navegador/Android/iPhone con Glass y reloj), ayuno-azar-24, ayuno-datos-20, ayuno-flujo-24 (72), ayuno-veto-24, ayuno-reloj-24 (63), avisos-20 y tono-24 (Android). SIN HALLAZGOS REALES en Ayuno.
- Informe de la tanda, revisado a mano (reproducido con la misma persona, semilla y bloque):
  - `wgGo` «Cannot read properties of undefined (reading 'toLowerCase')» (4 personas): FALSO POSITIVO de la prueba. El camino de `rutas-acciones.json` y `acciones.mjs` abría «Rutina por grupo muscular» con el músculo `'espalda'`, que no existe (la clave real es `'dorsales'`); la pantalla real no puede producir esa clave. Reproducido con `'espalda'` (falla) y `'dorsales'` (ok). Corregido en las dos pruebas.
  - «vuelve tras N días y sugiere más peso (4 → 4,536 kg)» (2 personas): FALSO POSITIVO del oráculo. Reproducido con U8051 Q050: la última sesión real (en la ventana de descarga) fue con 4,536 kg (10 lb) y la app sugiere como mucho ese peso (la pausa se cuenta desde la última sesión); el oráculo comparaba con la última sesión «normal» (4 kg). Ahora compara con lo más pesado de la última sesión real.
  - «salto de peso» peso_muerto 35 → 47,5 kg (U8203 Q202) y peso_muerto_rumano 25 → 31,75 kg (U8025 Q024), y «dolor en rojo en prensa_unilateral, sugiere 30 kg (la última vez 25)»: NO se reproducen con la misma persona y semilla (0 números). En observación; no se apuntan en Correcciones.
  - Resto: «navigation not implemented» de jsdom (valorarApp, pfMail…), «faltan N entrenos por rutina eliminada (con aviso)» y errores de Filesystem de iOS simulador: ya aceptados.
- Siguiente ronda: Historial.
- Tanda lanzada: auditoria.yml (bloque 84, semilla 71, 730 días). No lanzar otra hasta que termine.

## Ronda 88 · 27 dic 2026 · Historial
- Cola de GitHub: la tanda de auditoria.yml 52058601179 (bloque 84, semilla 71, 730 días) sigue en cola; no se lanza otra ni hay informe que revisar. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android con reloj, iPhone con Glass y reloj): historial-20, historial-23, historial-24, historial-azar-24, historial-datos-20, historial-dias-24. SIN HALLAZGOS.
- Nota de entorno: clon atascado en un rebase; lo abandoné y lo alineé con origin/v2.0; jsdom 26.1.0 reinstalado en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Ajustes, copia de seguridad, importar y exportar, nube, música e idiomas.

## Ronda 89 · 27 dic 2026 · Ajustes, copia de seguridad, importar y exportar, nube, música e idiomas
- Cola de GitHub: la tanda de auditoria.yml 52058601179 (bloque 84, semilla 71, 730 días) sigue en cola; no se lanza otra ni hay informe que revisar. No se toca la app (regla de Eddy, 08:45).
- Repasadas en verde (navegador, Android con reloj, iPhone con Glass y reloj): ajustes-20 (51), ajustes-azar-25 (900), ajustes-idiomas-24 (566–634), importar-ajustes-24, musica-24 (73), nube-historial-24, nube-historial-azar-24, nube-salud-25, nube-salud-azar-25, idiomas-auditoria (es/en/pt, 0 botones sin traducir). SIN HALLAZGOS.
- Nota de entorno: clon atascado en un rebase; lo abandoné y lo alineé con origin/v2.0; jsdom 26.1.0 reinstalado en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: widgets, notificaciones, actividad en vivo, Liquid Glass, reloj e icono de la app.

## Ronda 90 · 27 dic 2026 · Widgets, avisos, Liquid Glass, reloj e icono + informe de la tanda del bloque 84
- Tanda auditoria.yml 52058601179 (bloque 84, semilla 71, 730 días, commit 22b2e01) terminó bien; informe revisado (17 alertas). No se toca la app (regla de Eddy, 08:45). «Play · subir un paquete» (2.0.350) falló en 45 s: lo lanzó la sesión principal, solo se apunta.
- Repasadas en verde (Android con reloj, iPhone con Glass y reloj): widgets-20 (58), widgets-azar-24, widgets-datos-23 (180), widgets-texto-25 (48), widgets-zonas-25, widgets-114, campanita-26, avisos-20, avisos-datos-24, liquid-glass, reloj-fases (115), reloj-idiomas, reloj-ordenes-24, reloj-salida-26 (22), reloj-vivo-20 (57), iconos-datos-24. SIN HALLAZGOS.
- Informe de la tanda:
  - 24 «salto de peso» (11 personas, todas con 8 sesiones) y 2 reglas («vuelve tras 66 días… 12,5 → 15 kg», «dolor en rojo… 15 kg, la última vez 11,25»): FALSO POSITIVO del oráculo. No se reproducían con la misma persona/semilla (U8454 Q153 y U8306 Q005: 0 números), pero el código lo explica: desde el 26 dic la app elige la referencia con la fase GUARDADA en cada sesión (`faseDe`: `s.fase`) y solo cuenta una sesión de descarga si fue mejor que la anterior (`mejorD`); el oráculo miraba si la FECHA cae hoy en la ventana de descarga (`inDeloadWindow`). Si la fase guardada y la ventana de hoy no coinciden, el oráculo tomaba una sesión de descarga como «última» (p. ej. 11,25 kg) y la app, con razón, partía de la normal anterior (15–20 kg; −25 % de dolor sobre 20 = 15). Corregido en `tests/sim/oraculo.mjs` (mismo criterio que la app); persona Q054 vuelve a correr sin errores.
  - «dos ayunos guardados que se solapan» (U8355 Q054, 8 dic 17:00→23:04 y 20:00→9 dic 12:00): NO se reproduce (730 días, misma persona y semilla: 0 números). La app rechaza solapes al añadir a mano (ayuno-20 §5). En observación; no va a Correcciones.
  - `cbm(c94)` «Cannot read properties of undefined (reading 'goal')» en `encodeRoutine` ← `A.shareRoutine`: el callback del menú de una rutina se disparó con una rutina que ya no existía (`findR(id)` devuelve undefined); la persona la había borrado antes. Con el menú abierto la persona no puede borrarla, así que solo sale con un menú viejo (sincronización/prueba). Menor, en observación; no va a Correcciones.
  - Resto: «navigation not implemented» de jsdom y «faltan N entrenos por rutina eliminada (con aviso)»: ya aceptados.
- Nota de entorno: clon atascado en un rebase; lo abandoné y lo alineé con origin/v2.0; jsdom 26.1.0 en /home/claude/deps (enlazado, sin subir).
- Siguiente ronda: Mi PandarIA y misiones.
- Tanda lanzada: auditoria.yml (bloque 87, semilla 72, 1095 días). No lanzar otra hasta que termine.

## Ronda 91 · 29 dic 2026 · Mi PandarIA y misiones + informe de la tanda del bloque 87
- Repasadas en verde (navegador, Android con reloj, iPhone con Glass y reloj): mipandaria-20, mipandaria-calculo-24, mipandaria-datos-23, mipandaria-memo-24, mipandaria-misiones-24, misiones-iguales-24 (814), logros-26 (56), consultas-perfil-24, perfil-fuerza. SIN HALLAZGOS en Mi PandarIA.
- Tanda 52096080670 (bloque 87, semilla 72, 1095 días) figura «cancelled» solo porque el job «bateria» pasó de sus 60 min; el job «informe» sí salió. Revisar el informe aunque la tanda diga cancelada.
  - `correcciones-b1` #62: REAL. Con lesión de rodilla, Explorar («Reto sin pesas», «Potencia y cambio de dirección») deja `zancada_lateral` (sin alternativa). Anotado en «Correcciones».
  - `correcciones-t2` y `-t3` (aviso de pérdida rápida): el aviso ahora va en «N novedades hoy» (`novLista`), no en la vista. Pruebas desactualizadas, no es error.
  - «serie con 621,42 kg guardada» (U8729 Q128): NO se reproduce (mismos bloque, semilla y días). En observación.
  - «navigation not implemented», «faltan N entrenos por rutina eliminada (con aviso)» y avisos de Filesystem de iOS simulador: ya aceptados.
- Siguiente ronda: Rutinas, editor y entreno en curso.
- Tanda lanzada: auditoria.yml 52466400970 (bloque 90, semilla 73, 365 días). No lanzar otra hasta que termine.

## Ronda 92 · 31 dic 2026 · Rutinas, editor y entreno en curso + informe de la tanda del bloque 90
- Repasadas en Android e iPhone con reloj (20): bilbo-pausa-24, checkin-entreno-30, clima-25, dolor-zona-30, editor-24, entreno-curso-23, entrenos-detalle-24, gps-26, gym-nucleo-26, gym-pantallas-26, hiit-clase-24, lesiones-variantes-30, nombres-rutinas, pesos-29, plan-sustitutos-30, punto-partida-24, rutina-archivar, rutinas-20, rutinas-azar-24, rutinas-datos-20. SIN HALLAZGOS en la app.
- Falsos positivos corregidos en 5 pruebas: como app instalada la simulación arranca en inglés (checkin-entreno, dolor-zona, lesiones-variantes leían español); con GLASS=1 los avisos son del sistema (pesos, dolor-zona, gym-pantallas); dolor-zona cambiaba de idioma sin `applyLang()`; gym-pantallas arma su propio Capacitor.
- Tanda 52466400970 (bloque 90, semilla 73, 365 días): «bateria» falló solo por ETIMEDOUT en la prueba de la copia de iCloud (tiempo del servidor); emulador-b sin el módulo playwright (entorno del flujo); correcciones-b1 #62 (ya corregido en 2.0.361), correcciones-t2/t3 (pruebas desactualizadas), 92 «navigation not implemented» y 25 «por rutina eliminada»: ya aceptados. nutricion-casos: 48 cifras distintas a las guardadas, 0 reglas incumplidas. SIN HALLAZGOS nuevos.
- Siguiente ronda: Nutrición › Hoy, Recetas, Despensa y diario.
- Tanda lanzada: auditoria.yml (bloque 93, semilla 74, 730 días). No lanzar otra hasta que termine.

## Ronda 93 · 1 ene 2027 · Nutrición › Hoy, Recetas, Despensa y diario + informe de la tanda del bloque 93
- Repasadas en Android e iPhone con reloj y Glass (15): alimentos-propios-24, despensa-datos-23, despensa-paridad, diario-flujo-24, mayores-deficit, medianoche-24, misrecetas-25, numeros-region, nutricion-20, nutricion-24, nutricion-azar-24, nutricion-datos-20, nutricion-pestanas-25, quecomo-25, recetario-20. SIN HALLAZGOS en Nutrición. `recetario-20` corregida (con la app instalada arrancaba en inglés).
- Tanda 52915037329 (bloque 93, semilla 74, 730 días): «salto de peso» 9 → 63,5 kg → REAL, apuntado en «Correcciones» (por debajo de 10 kg no se detecta una cifra de más). Resto: «navigation not implemented», «por rutina eliminada» y pruebas ya conocidas. En observación: «el botón atrás no cerró la pantalla abierta» (emulador) y panda sobre «g de grasas» en Nutrición (captura).
- Siguiente ronda: Agua y mascotas.
- Tanda lanzada: auditoria.yml 53098759807 (bloque 96, semilla 75, 1095 días). No lanzar otra hasta que termine.
