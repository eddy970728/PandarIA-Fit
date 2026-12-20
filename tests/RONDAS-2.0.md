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
