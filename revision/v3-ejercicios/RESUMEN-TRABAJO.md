# Resumen del trabajo · catálogo de ejercicios nuevos (9–10 dic 2026)

Lo hizo Claude en el chat «catálogo de ejercicios» del proyecto PandarIA Fit, a pedido de Eddy. Es para que el chat principal tenga todo el contexto.

## 1. El encargo
Eddy pidió:
- Investigar todos los ejercicios que existen: calistenia, peso corporal y gimnasio. Más de 1000, con nombre en inglés, cómo se hacen y la fuente de cada uno.
- Pasarlos a un Excel.
- Filtrarlos por fases hasta quedarse solo con **ejercicios nuevos, verificados y con la ficha completa en el formato de la app**, para ir añadiéndolos poco a poco.
- Conservar la fuente y todos los datos, para que el motor de PandarIA los use.

Su regla, desde el principio: **no tocar los ejercicios que ya tiene la app.**

Gemini y ChatGPT entregaron 5 y 49 ejercicios. Aportaban poco, así que el contraste se hizo con fuentes independientes y no con otros asistentes.

## 2. Fuentes
| Fuente | Qué aportó | Licencia y uso |
|---|---|---|
| free-exercise-db (yuhonas) | 880 ejercicios con grupo, equipo, músculos, nivel, mecánica y fuerza | Unlicense, pero el origen de sus textos e imágenes es dudoso: **no se copió ningún texto ni imagen** |
| ExRx, ACE, Strength Level y Wikipedia | 147 ejercicios (nombre, grupo y fuente) | Propietarias: solo como fuente |
| wger (fixtures oficiales del repo wger-project/wger en GitHub) | 872 ejercicios, 270 con nombre en español | CC BY-SA, con el autor por ejercicio. wger.de estaba bloqueado en el entorno |
| Búsqueda web (lote 16) | Verificar los dudosos: StrengthLog, Sweat, Fitbod, Fitwill, Rehab Hero y otras | Solo como fuente |

**Todos los textos de las fichas (consejos, pasos, errores y advertencias) son propios**, en español, inglés y portugués de Brasil.

## 3. Fases y resultados
**Fase 1 · duplicados.** De 1899 entradas se marcaron 542 duplicados, en tres pasadas:
- 187 por nombre;
- 87 revisados a mano;
- 267 en una segunda pasada zona por zona;
- 1 más en la fase 3.

Quedaron 1357 únicas. Se mantuvieron separadas las variantes que cambian la técnica o el equipo.

**Fase 2 · ya en la app.** La biblioteca se sacó de `www/index.html`: 396 ejercicios. 359 entradas resultaron estar ya en la app, y en la fase 4 aparecieron más. Hay 71 ejercicios de la app que no tienen equivalente en las fuentes.

**Fase 3 · verificación.** Cada ejercicio se marcó con uno de tres resultados:
- **Sí:** está en 2 fuentes o más, en una fuente con ficha técnica, o es un ejercicio reconocido.
- **Dudoso:** solo está en wger y está poco documentado.
- **No:** no es un ejercicio, o es genérico, una superserie o un método.

Resultado: 889 Sí, 59 Dudosos y 50 No.

**Fase 4 · fichas por lotes.** Del 9 al 10 dic, de noche y de forma automática (un lote cada 30 minutos, como pidió Eddy):

| Lote | Nuevos | Notas |
|---|---|---|
| 1 Pecho | 31 | |
| 2 Espalda | 17 | Equipo nuevo `trp` (cuerda para trepar) |
| 3 Hombros | 12 | |
| 4 Deltoide posterior, manguito y trapecio | 14 | |
| 5 Bíceps y antebrazos | 6 | La app ya cubría casi todo |
| 6 Tríceps | 5 | |
| 7 Core | 20 | 9 van a `EMB_EVITA` |
| 8 Cuádriceps y piernas | 11 | |
| 9 Isquios, glúteos, aductores y lumbar | 11 | |
| 10 Pantorrillas y cuello | 7 | |
| 11 Halterofilia, powerlifting y strongman | 23 | Nota «aprender con entrenador» |
| 12 Pliometría, saltos y cardio | 16 | 12 van a `HIGH_IMPACT` |
| 13 Calistenia avanzada | 16 | Planche, levers, bandera humana, pino libre… |
| 14 Estiramientos del tren superior | 18 | Equipo nuevo `rod` (rodillo de espuma) |
| 15 Estiramientos del tren inferior y columna | 27 | 9 van a `EMB_EVITA` |
| 16 Dudosos (con búsqueda web) | 2 | Frog pump y elevación Y-W boca abajo. 11 no verificados |
| 17 Con advertencia | 20 | Los 21 ⚠. Regla `RIESGO`. Equipos `stm` y `arc` |
| **Total** | **256** | |

Criterios de cada lote:
- **No saturar la app.** No se añade lo que no aporta frente a ella:
  - variantes mínimas de agarre, pie o ángulo;
  - combinaciones;
  - versiones con lastre, que la app ya genera con `LASTRE_COMO`;
  - versiones con impulso (kipping) de CrossFit;
  - equipo muy especial, como la multipresa de escalada o el saco de boxeo.
- **Absorbidos.** Las variantes casi iguales quedan dentro de un ejercicio principal y se nombran en su nota.
- **⚠.** Los ejercicios de riesgo se marcaron como recomendación y decidió Eddy. El 10 dic decidió añadirlos con la regla `RIESGO` (lote 17).

**Fase 5 · integración.** Pendiente: es la **versión 3.0**, después de la 2.0 de nutrición. Ver `README.md`.

## 4. Decisiones de Eddy durante el trabajo
- 9 dic: plan escalonado aprobado (duplicados → ya en la app → verificación → fichas → integración).
- 9 dic: que la IA tenga en cuenta la fuente y todos los datos; los ejercicios nuevos implican actualizar el motor de PandarIA.
- 9 dic: «no tocar los de la app, que esos ya están bien».
- 9–10 dic: lotes automáticos cada 30 minutos durante la noche; el lote final de dudosos se adelantó a las 06:01 a su pedido.
- 10 dic: añadir los 21 ⚠ con la regla `RIESGO`: el algoritmo nunca los recomienda y, al elegirlos, sale una advertencia.
- 10 dic: **la 2.0 es alimentación y recetas; la 3.0, los ejercicios nuevos.**

## 5. Errores encontrados y corregidos durante el trabajo
- Los absorbidos de los lotes 7 a 12 no quedaban vinculados a su ejercicio principal y salían como «Pendiente». Se corrigieron 64 y se arregló el script.
- El lote 11 tenía claves de técnica inventadas. Se cambiaron por claves reales (`cargada_potencia`, `arrancada`, `envion`, `kb_clean_press`).
- Dos recuentos mal en el plan: el lote 6 tenía 54 candidatos (no 55) y el lote 12, 12 de alto impacto (no 14). Corregidos.
- La hoja del lote 14 tenía un nombre de más de 31 caracteres, el máximo de Excel. Se acortó.
- Tras cada lote se comprobó:
  - que no hubiera categorías duplicadas;
  - que ningún id nuevo chocara con la app;
  - que el Excel tuviera 0 errores de fórmula;
  - que no quedara ningún candidato sin decidir.

## 6. Dónde está cada cosa
- **Esta carpeta** (`revision/v3-ejercicios/`, rama `v3-ejercicios`): README con las instrucciones de la 3.0, plan, 17 documentos de lote, Excel y este resumen.
- **Proyecto de Claude «PandarIA Fit»**: `claude/catalogo-ejercicios-nuevos.md` (el plan, siempre al día), `claude/lote-01-…` a `claude/lote-17-…` y `claude/resumen-catalogo-ejercicios.md` (copia de este resumen).
- Los scripts de trabajo (Python con openpyxl, en la sesión del chat del catálogo) no se suben: el Excel y los documentos ya tienen todo el resultado.

## 7. Lo que queda para el chat principal
1. Cuando Eddy lo diga, después de lanzar la 2.0, integrar los 256 ejercicios siguiendo `README.md`.
2. Añadir los equipos `trp`, `rod`, `stm` y `arc`.
3. Crear la lista `RIESGO` con su ventana de advertencia y sus pruebas.
4. Corregir el modo del gusano (repeticiones).
5. Hacer más adelante animaciones propias para las fichas que lo piden.
6. Actualizar la hoja de ruta principal (Claude Docs) con la 2.0 de nutrición y la 3.0 de ejercicios.
