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
- Estado: commit 9bc1764 en v2.0 con `pruebas.mjs` «✓ Todo correcto»; SIN subir a las tiendas (la última subida fue a las 04:33 UTC; la próxima, a partir de las 10:33 UTC). Tanda lanzada: bloque 18, semilla 49, 365 días (run 50593387748).
