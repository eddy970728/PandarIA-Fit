# PandarIA Fit 3.0 · Catálogo de ejercicios nuevos

**Para el chat principal (Claude Code).** Preparado el 10 dic 2026 a pedido de Eddy.

## Orden de versiones (decisión de Eddy, 10 dic 2026)
- **2.0: alimentación y recetas.** Agrupa todo lo de nutrición: recetario, «¿Qué como hoy?», plan de comidas, lista de la compra, base de alimentos grande y recetas propias.
- **3.0: ejercicios nuevos.** Integra los **256 ejercicios** de esta carpeta en la app y en el motor de PandarIA.

**No empezar la 3.0 hasta que Eddy lo diga** y hasta que la 2.0 esté lanzada. Esta rama (`v3-ejercicios`) solo guarda la documentación. No tiene cambios de código. No se fusiona en `main` ni en `apple-watch` tal cual: cuando arranque la 3.0, se crea la rama de trabajo desde la rama de desarrollo de ese momento y se copia esta carpeta.

## Regla fija de Eddy
**Los 396 ejercicios que ya tiene la app no se tocan**, porque ya están revisados y bien. Solo se añaden ejercicios nuevos. Nada de esta carpeta cambia un id, un nombre o una ficha existente.

## Qué hay en esta carpeta
| Archivo | Qué es |
|---|---|
| `plan-catalogo.md` | Plan y resultados de las fases 1 a 4 (copia del documento del proyecto `claude/catalogo-ejercicios-nuevos.md`). |
| `lote-01-pecho.md` … `lote-16-dudosos.md` | 236 fichas listas para pegar, por grupo muscular. |
| `lote-17-con-advertencia.md` | 20 fichas de ejercicios peligrosos con la regla `RIESGO` (ver abajo). |
| `catalogo-ejercicios-pandaria.xlsx` | El catálogo completo, con 1899 entradas y la decisión de cada una. La hoja «Catalogo» tiene la columna «Estado final»; hay una hoja por lote. |
| `RESUMEN-TRABAJO.md` | Todo lo que se hizo, cómo y por qué. Para tener el contexto completo. |

Cada documento de lote tiene las mismas secciones:
1. Líneas de la biblioteca de `www/index.html`, con el formato `id|nombre|patrón|equipo|primarios|secundarios|tipo|nivel|modo|consejo`.
2. Nombres en inglés.
3. Consejos en inglés.
4. Portugués (Brasil), que se aplica con los scripts de `i18n/pt`.
5. Plantilla de animación en `EXANIM`.
6. Técnica, en `TEC_EX` o con los pasos del patrón.
7. Seguridad, en `INJURIES`, `HIGH_IMPACT` y `EMB_EVITA`.
8. Fuentes por ejercicio.
9. Lo que quedó fuera del lote y el motivo.

## Cómo integrarlos (fase 5)
1. **Por lotes, en una rama de trabajo**, empezando por los grupos grandes (pecho, espalda, core, piernas). Después de cada lote se corren la batería de pruebas y una simulación corta de rutinas.
2. **Comprobar ids**: ningún id nuevo puede coincidir con uno de la app. Se comprobó al preparar las fichas, pero hay que volver a mirarlo contra el código de ese momento.
3. **Equipos nuevos** que hay que añadir a `EQUIP` y a la pantalla de equipo, con traducciones:
   - `trp`: cuerda para trepar (lote 2).
   - `rod`: rodillo de espuma (lotes 14 y 15).
   - `stm`: equipo de strongman (lote 17).
   - `arc`: arnés de cuello (lote 17).

   Sin el equipo marcado, el ejercicio no aparece.
4. **No hacen falta patrones nuevos**: todos usan los de la app (`empuje_h`, `tiron_v`, `estiramiento`, `movilidad`, `cargar`, etc.).
5. **Seguridad**:
   - Respetar `INJURIES`, `HIGH_IMPACT` y `EMB_EVITA` (regla ACOG 2020 de la app, ver `claude/reglas-embarazo-lactancia.md`).
   - En las fichas, «se cambia en embarazo» significa que el ejercicio va a `EMB_EVITA`.
   - La halterofilia del lote 11 lleva la nota «aprender con entrenador».
6. **Animaciones**: cada ficha usa una plantilla que ya existe. Las que dicen «Animación propia recomendable» funcionan con la plantilla, pero conviene hacerles una propia más adelante.
7. **Motor de PandarIA**: los ejercicios nuevos entran en el generador de rutinas, los reemplazos y «Pregunta a PandarIA», según su patrón, equipo, nivel y modo. La excepción son los del lote 17.
8. **Pendiente detectado**: el «gusano» (`gusano`, lote 15) debe ir en modo repeticiones (`r`), no por tiempo.
9. **Licencias**:
   - Los textos de las fichas son propios.
   - De free-exercise-db, ExRx, ACE y Strength Level no se copió texto: se usaron solo como fuente.
   - Lo que viene de wger es CC BY-SA. Las fichas no copian su texto, pero cada documento lista las fuentes.
10. **Pruebas**:
    - Ampliar la batería para que cada id nuevo tenga nombre en es, en y pt, consejo en los tres idiomas, animación válida y técnica.
    - Comprobar que el buscador los encuentra en los tres idiomas.
    - Revisarlos en las capturas de la auditoría.

## Lote 17 · regla `RIESGO` (decisión de Eddy, 10 dic 2026)
Hay 20 ejercicios peligrosos: tras nuca, press guillotina y press al cuello, cuello con carga, strongman, sentadilla Jefferson, puente de luchador, flexión de pino con impulso y cruz de hierro. **Se añaden, pero el algoritmo nunca los recomienda.** Las instrucciones completas y el objeto `RIESGO` con las advertencias en es, en y pt están en `lote-17-con-advertencia.md`:
- No aparecen en el generador de rutinas, los reemplazos, las sugerencias de la IA, los planes ni los retos.
- Solo se pueden añadir a mano y llevan el icono ⚠ en la biblioteca.
- Al elegirlos sale una ventana con el riesgo y la alternativa más segura. Tiene dos botones: «Cancelar», que es el que viene marcado, y «Entiendo el riesgo, añadir».
- Lesiones, embarazo y lactancia los bloquean.
- La auditoría lleva dos pruebas:
  - una que compruebe que, en miles de rutinas generadas, no aparece ningún id de `RIESGO`;
  - otra que compruebe que la ventana sale al añadirlos a mano.

## Cifras finales del catálogo
| | Entradas |
|---|---|
| Nuevas para añadir (lotes 1–16) | 236 |
| Nuevas con advertencia (lote 17) | 20 (21 entradas: el press Bradford de pie va dentro del press Bradford) |
| Ya en la app | 422 |
| Duplicadas o absorbidas | 674 |
| No aportan | 486 |
| No verificadas | 61 |
| **Total** | **1899** |
