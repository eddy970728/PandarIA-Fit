# Rondas de pruebas intensivas 2.0 (rama v2.0)

Una ronda por ejecución de la tarea programada (cada 2 h, 19–23 dic 2026). Orden de áreas: Mi PandarIA y misiones → Rutinas, editor y entreno en curso → Nutrición › Hoy y diario → Agua y mascotas → Ayuno → Historial → Ajustes, copia, importar/exportar, nube e idiomas → widgets, notificaciones, actividad en vivo, Liquid Glass y reloj → vuelta a empezar.

## Ronda 1 · 20 dic 02:15 UTC · Mi PandarIA y misiones
- Test nuevo: `tests/mipandaria-20.mjs` (251 pruebas × 3 plataformas, enganchado en `pruebas.mjs`).
- Cubre: desbloqueo (3 entrenos ≥10 min o 7 días; lo escrito a mano y <10 min no cuenta), puntos por día (entreno, agua en meta, 2 comidas, ayuno el día que termina), 30 estados al azar (total = suma de días, ≤150, racha ≤ mejor, retos ≤ meta, rango que no baja), entreno de las 23:50 en su día, agua y bebidas del diario iguales a la sección Agua, pausa, es/en/pt sin NaN ni español en en/pt, todos los botones de la pantalla.
- Resultado: sin errores de la app. 4 fallos iniciales eran de la prueba (falso positivo): el tope de 150 no se alcanza solo con la base (máx. 120 + bonos), la racha se mide hasta hoy, el desbloqueo cuenta `waterLog` (A.water lo escribe junto a `water`).
- Observación (sin cambio): `mpProgreso` no cuenta días con agua solo en `water` sin `waterLog`; con la app real no ocurre.
- Siguiente ronda: Rutinas, editor y entreno en curso.
