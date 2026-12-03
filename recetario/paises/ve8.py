# Libro de recetas de PandarIA · Venezuela (tanda 8). Fuente:
#  · «Caminos y fogones de una familia merideña», Julieta Salas de Carbonell (Fundación Empresas Polar, 2009), capítulos 9 a 11.
# Solo se toman datos; los pasos están redactados por PandarIA. No se repiten tequeños, hallacas ni pernil (ya estaban).
# No entran: relleno de pavo (falta el pavo), asopado (sin cantidades), pimentones rellenos (falta el número de pimentones)
# ni la chicha andina fermentada.
from _r import R

FUENTE = '«Caminos y fogones de una familia merideña», Julieta Salas de Carbonell (Fundación Empresas Polar, 2009)'

RECETAS = [
R('VE231', 'Torta de queso criolla', 'torta de queso blanco sin harina', 'preparado', 10, 'VE', 'merienda,postre',
  '+queso blanco duro (llanero):250,19335:200,01123:400,18369:5',
  'Engrasa y enharina un molde redondo de 24 cm y enciende el horno.|Bate las yemas con el azúcar y aparte las claras a punto de nieve.|Une suavemente las yemas con las claras, agrega el queso rallado y el polvo de hornear.|Hornea unos 45 minutos, hasta que el palillo salga limpio. (Queso blanco semiduro: se usa el llanero de la base.)',
  'horno_electrico=200 °C, 45 minutos (baja a 180 °C si dora rápido).|horno_gas=Fuego fuerte y luego moderado.'),
R('VE232', 'Dulce de cabello de ángel', 'hebras de cayote en almíbar', 'preparado', 6, 'VE', 'postre',
  '11482:700,19335:1500,02011:3',
  'Corta el cabello de ángel con concha en trozos y sancóchalo hasta ablandar; escúrrelo y quítale semillas y concha.|Abre las hebras y lávalas varias veces exprimiendo.|Haz un almíbar liviano con 4 ½ tazas de agua y el azúcar, agrega los clavos y las hebras y cocina a fuego muy suave hasta que esté pasado, sumando almíbar si se seca. (La base no tiene cabello de ángel: se calcula como calabaza, 700 g de hebras de 1 kg de fruta.)',
  'cocina_gas=Olla a fuego muy suave.'),
R('VE233', 'Spaghetti a la nonna', 'spaghetti con anchoas, aceitunas y alcaparras', 'preparado', 6, 'VE,IT', 'almuerzo,cena',
  '15002:100,09195:100,02054:20,11215:6,11282:150,11124:70,04060:110,14106:120,11529:360,20120:600,11143:40,01032:30',
  'Machaca el ajo y pica fino la cebolla, el céleri y la zanahoria; sofríelos a fuego lento hasta que marchiten.|Agrega las anchoas picadas, los tomates sin piel ni semillas, las alcaparras y las aceitunas; sofríe unos minutos y suma el vino.|Al evaporar, agrega pimienta roja y cocina 15 minutos a fuego lento.|Sirve con los spaghetti al dente y parmesano rallado. (Parmesano supuesto: 30 g.)',
  'cocina_gas=Sartén grande a fuego lento y olla con agua para la pasta.'),
R('VE234', 'Pappa al pomodoro', 'sopa de tomate y pan de la isla de Elba', 'preparado', 6, 'VE,IT', 'almuerzo,cena',
  '04053:55,11215:12,11529:1000,02044:5,06008:960,18069:200,02047:3',
  'Sofríe el ajo en el aceite de oliva sin quemarlo y suma los tomates en trocitos; hierve muy suave.|Agrega 5 hojas de albahaca deshechas y el consomé y lleva a hervor.|Baja el fuego, suma el pan del día anterior desmenuzado y cocina 5 minutos removiendo hasta que se ablande.|Deja reposar tapada al menos 1 hora; recalienta sin hervir y sirve con albahaca y un chorrito de aceite. (Pan supuesto: 200 g.)',
  'cocina_gas=Olla grande a fuego medio y luego bajo.'),
R('VE235', 'Sopa de ajos gratinada', 'sopa de ajo con pan y huevo', 'preparado', 6, 'VE,IT', 'cena,almuerzo',
  '04053:80,11215:50,18069:300,06194:1440,01123:50,18079:20,01032:40',
  'Dora los ajos pelados en el aceite en una olla de barro y retíralos.|En ese aceite fríe las rebanadas finas de pan hasta dorarlas.|Agrega 6 tazas de caldo de gallina y cocina 5 minutos a fuego lento.|Extiende el huevo batido sobre la sopa, espolvorea pan rallado y parmesano y gratina en el horno hasta que haga costra. (Pan rallado y parmesano «al gusto» supuestos.)',
  'horno_electrico=Gratinar a 200 °C, 10 minutos.|cocina_gas=Olla de barro a fuego lento.'),
R('VE236', 'Torta de maicena', 'bizcocho de fécula de maíz', 'preparado', 8, 'VE', 'merienda,postre',
  '20027:180,18369:6,02047:1,01001:150,19335:150,01123:150,+esencia de vainilla:5',
  'Cierne la maicena con el polvo de hornear y la sal.|Bate la mantequilla con el azúcar hasta que esté blanca y cremosa y agrega los huevos de a uno.|Incorpora los secos con suavidad y llena el molde enmantecado y enharinado solo hasta la mitad (sube mucho).|Hornea 40 a 50 minutos a horno moderado, desmolda sobre rejilla y espolvorea azúcar impalpable. (El libro escribe «¼ de taza (150 g)» de azúcar: se toman los 150 g.)',
  'horno_electrico=175 °C, 40 a 50 minutos.|horno_gas=Fuego moderado, 50 minutos.'),
R('VE237', 'Buñuelos de viento', 'pâte à choux frita', 'preparado', 6, 'VE', 'postre,merienda',
  '20081:150,01125:36,01001:50,02047:1,19335:20,04060:60,19336:20',
  'Hierve medio litro de agua con la sal, el azúcar y la mantequilla.|Echa la harina de una vez y bate fuerte para que no se formen grumos.|Cuando entibie agrega las yemas y sigue batiendo.|Fríe cucharaditas de masa en aceite sin que humee hasta que se inflen y doren; escúrrelas y espolvorea azúcar impalpable o rocía almíbar. (Azúcar supuesta: 20 g; se cuenta el aceite absorbido.)',
  'cocina_gas=Caldero con aceite a fuego medio.|horno_electrico=Versión horneada: 200 °C, 20 minutos.'),
R('VE238', 'Pargo con langostinos al curry', 'filetes de pescado gratinados en crema de curry', 'preparado', 5, 'VE', 'almuerzo,cena',
  '15102:1000,15270:1000,11282:2000,01053:500,14106:240,01001:400,20027:60,02015:4,02047:5',
  'Pela y desvena los langostinos; asa 3 o 4 enteros para decorar.|Pon los filetes salpimentados sobre una cama de ruedas de cebolla en una fuente enmantecada, con puntitos de mantequilla y el vino; tapa y hornea suave 10 minutos; reserva el líquido.|Saltea los langostinos en mantequilla solo hasta que se pongan rojos; en el mismo wok sofríe la cebolla picada hasta transparentar.|Haz la salsa con el líquido, la crema, la maicena y el curry, cubre filetes y langostinos y termina en el horno.',
  'horno_electrico=160 °C, 10 minutos y luego 180 °C, 15 minutos.|cocina_gas=Wok o sartén honda a fuego suave.'),
R('VE239', 'Spaghetti con langosta', 'spaghetti al lupicante (Elba)', 'preparado', 6, 'VE,IT', 'almuerzo,cena',
  '15148:500,11282:110,11215:6,14106:120,04060:110,11547:680,20120:600,11297:8,02047:4',
  'Sofríe a fuego bajo en el aceite la cebolla, el ajo, el perejil y un ají picante.|Agrega el vino, deja evaporar y suma el puré de tomate, sal, pimienta y los medallones de langosta cocida.|Mezcla con los spaghetti al dente cuidando de no deshacer la langosta. (Receta de la nonna Adua, Rio Marina, Elba.)',
  'cocina_gas=Cacerola mediana y olla con agua para la pasta.'),
]
