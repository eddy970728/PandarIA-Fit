from _d import D
F = 'Fundación Bengoa y Farmacia SAAS, guía n.º 15 «Recetas de la abuela»'
def B(i, tipo, tema, c, valor='ok', nota=''):
    return D('VB%02d' % i, tipo, tema, c, F, valor, nota, 'VE')
DATOS = [
B(1,'compra','temporada','Cocina con frutas y verduras de temporada: son más baratas y están en su mejor punto.'),
B(2,'nutricion','combinar grupos','Acompaña los granos con tubérculos, verduras y hortalizas en el mismo plato.'),
B(3,'nutricion','pescado azul','Incluye sardina: aporta grasas omega-3.','matizar','La guía dice que son «para el cerebro»; el beneficio mejor demostrado es cardiovascular. Enlatada en agua o aceite, vigilando la sal.'),
B(4,'nutricion','anemia','Vísceras (hígado) y morcilla una vez por semana aportan hierro que se absorbe bien.','matizar','Útil contra la anemia ferropénica, pero el hígado es muy alto en vitamina A: no en embarazo en cantidad, y la morcilla es alta en grasa y sal.'),
B(5,'nutricion','frutas y verduras','Pon frutas o verduras en todas las comidas.'),
B(6,'compra','desperdicio','Aprovecha hojas y cáscaras comestibles en recetas y meriendas para tirar menos comida.','matizar','Lavarlas muy bien; no todas las cáscaras u hojas son comestibles.'),
B(7,'compra','lista de compras','Planifica el menú de la semana y compra solo lo que está en la lista.'),
B(8,'higiene','agua y lavado','Usa agua potable o hervida y lava bien frutas y hortalizas antes de comerlas.'),
B(9,'nutricion','hierro','Combinar lentejas con huevo o con alimentos ricos en vitamina C mejora el aprovechamiento del hierro.','matizar','El efecto claro es con vitamina C (cítricos, pimentón, tomate) y con algo de carne o pescado; el huevo aporta hierro pero no mejora la absorción.'),
B(10,'nutricion','proteína vegetal','Frijoles con arroz o pasta se complementan y dan una proteína de mejor calidad.'),
B(11,'nutricion','más proteína','Sumar queso o huevo a una croqueta o sopa aumenta la proteína del plato.'),
B(12,'nutricion','más fibra','Sumar espinaca, acelga o calabacín aumenta la fibra y el ácido fólico.'),
B(13,'nutricion','calorías en desnutrición','En personas que necesitan subir de peso, un poco de aceite vegetal o tubérculos (yuca, ocumo, ñame, papa) suben las calorías del plato.','matizar','Solo para quien necesita ganar peso (malnutrición, niños con bajo peso). En la población general no es una recomendación.'),
]
