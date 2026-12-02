# Libro de recetas de PandarIA

Recetas típicas por país con su preparación casera, variantes según la cocina que tenga cada persona y macros calculados.

## Qué hay
- `paises/*.py`: la fuente. Una receta = ingredientes (id de la base de alimentos de la app : gramos), raciones, tipo de comida, pasos y variantes por método.
- `recetario.json`: el libro generado, listo para que lo use PandarIA (recetas, ingredientes por país y pendientes).
- `recetario.tsv`: una fila por receta, para la hoja de revisión.
- `alim_rec_nuevas.txt`: las recetas nuevas en el formato de `ALIM_REC_RAW`, para pasarlas a la app cuando se apruebe.

Para regenerar: `python3 scripts/recetario_build.py` (si un ingrediente no existe en la base, el script falla y no publica nada).

## Países (primera tanda)
Uruguay, Cuba, México, Brasil, Estados Unidos, España y Venezuela (algunas recetas también se marcan como de Argentina).

## Métodos de cocción
`cocina_gas` (hornalla o fogón a gas), `anafe` (eléctrico, vitrocerámica o inducción), `horno_electrico`, `horno_gas`, `parrilla`, `fogon` (leña), `freidora_aire`, `olla_presion`, `microondas`, `sin_coccion`.

## Reglas de los macros
- Se suman los ingredientes de la base de la app: USDA (dominio público) y TACO para los alimentos de Brasil. Ningún valor se inventa.
- Los gramos van en el estado que dice el nombre del ingrediente (crudo si no dice cocido).
- La ración es exacta para la receta escrita; los valores por 100 g son orientativos, porque al cocinar se pierde o se gana agua.
- Si una variante usa menos aceite o grasa (horno, freidora de aire), su texto lo avisa.
- Los platos que necesitan un ingrediente que aún no está en la base quedan en `pendientes` en lugar de aproximarse.

Textos de preparación: originales de PandarIA.
