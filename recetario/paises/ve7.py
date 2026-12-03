# Libro de recetas de PandarIA · Venezuela (tanda 7). Fuente:
#  · «Caminos y fogones de una familia merideña», Julieta Salas de Carbonell (Fundación Empresas Polar, 2009), capítulos 6 a 8.
# Solo se toman datos; los pasos están redactados por PandarIA. No se repiten platos que ya estaban
# (polvorosa, sopa de caraotas, torta de plátano, pernil). El hervido de la casa de Monroy no entra (falta el peso de las carnes).
from _r import R

FUENTE = '«Caminos y fogones de una familia merideña», Julieta Salas de Carbonell (Fundación Empresas Polar, 2009)'

RECETAS = [
R('VE222', 'Quesillo de piña', 'fromage à l\'ananas', 'preparado', 10, 'VE', 'postre',
  '09273:980,01123:500,19335:500',
  'Haz un almíbar espeso con el jugo de piña y el azúcar (reserva un poco para acaramelar) y déjalo enfriar. Si la piña es ácida usa 3 tazas de jugo y 1 de agua.|Bate los huevos y únelos al almíbar frío.|Vierte en un molde acaramelado y cocina a baño de María unas 2 horas.|Enfría y desmolda.',
  'horno_electrico=170 °C a baño de María, 1 hora y media a 2 horas.|olla_presion=Molde tapado sobre rejilla con agua, 35 minutos.'),
R('VE223', 'Torta de sulú', 'torta de fécula de papa', 'preparado', 10, 'VE', 'merienda,postre',
  '+fécula de papa:250,20081:50,01145:250,19335:300,01123:275,18369:5,02047:1,+esencia de vainilla:5',
  'Engrasa y enharina un molde de 8 pulgadas de resorte con papel en el fondo y precalienta el horno.|Bate el azúcar con la mantequilla hasta que blanquee.|Agrega en tres partes la fécula alternando con los huevos enteros, y luego el polvo de hornear, la sal, la harina y la vainilla.|Hornea en la rejilla del medio; cuando suba, baja la temperatura y no abras el horno.',
  'horno_electrico=175 °C y luego 160 °C, 40 a 45 minutos.|horno_gas=Fuego moderado y luego bajo.'),
R('VE224', 'Torrejas', 'pan frito en leche y miel', 'preparado', 10, 'VE', 'postre,merienda',
  '18069:500,19296:340,19335:50,01077:245,+vino oporto:50,01123:100,02010:2,04060:80',
  'Corta el pan del día anterior sin corteza en rebanadas de 2 cm, rocíalas con vino dulce y espolvorea canela.|Hierve la leche con el azúcar y la corteza de limón y deja enfriar.|Pasa las rebanadas por la leche y luego por huevo batido y fríelas hasta dorar; escúrrelas en rejilla.|Ponlas en una bandeja y báñalas con miel caliente (o almíbar liviano). Se sirven tibias o frías. (Se cuenta la mitad de la miel y el aceite que absorben.)',
  'cocina_gas=Sartén con aceite caliente.|horno_electrico=Rebanadas rebozadas en bandeja aceitada a 200 °C, 15 minutos.|freidora_aire=190 °C, 8 minutos.'),
R('VE225', 'Cocido de garbanzos', 'cocido caraqueño con chorizo y ahumados', 'preparado', 12, 'VE,ES', 'almuerzo',
  '+garbanzos secos:1000,07019:200,10011:350,10038:700,07029:500,10860:250,04060:27,11282:150,11215:12,11246:60,11529:750,11124:140,11352:680,02004:1,06194:480,02047:4',
  'Remoja los garbanzos la noche anterior y cocínalos en agua hasta que estén casi blandos, sin que se deshagan.|Sofríe el chorizo en rodajas, la rodilla y las chuletas ahumadas, el jamón y el tocino; retíralos.|En parte de esa grasa sofríe la cebolla, el ajo y el ajoporro y luego los tomates hasta que mermen.|Une garbanzos, carnes, sofrito, zanahoria, papas, laurel, el consomé y especias y deja mermar a fuego muy bajo. También se hace con caraotas blancas. (Ahumados contados con sus equivalentes frescos de la base: el sodio real es mayor.)',
  'cocina_gas=Olla grande a fuego muy bajo.|olla_presion=Garbanzos remojados 25 minutos.'),
R('VE226', 'Lazos fritos', 'lacitos de masa con azúcar impalpable', 'preparado', 12, 'VE', 'merienda,postre',
  '20081:480,19335:50,01001:100,18369:10,01123:100,02047:1,04060:60,19336:20',
  'Mezcla la harina, el azúcar, la mantequilla y el polvo de hornear hasta que parezcan hojuelas de avena.|Bate los huevos con media taza de agua bien fría y únelos rápido a la harina, sumando agua de a poco hasta una masa muy suave; reposa 1 hora en frío.|Estira a menos de medio centímetro, corta tiras de 10 cm y forma lazos.|Fríelos sin que el aceite se queme hasta dorar, escúrrelos y espolvorea azúcar impalpable.',
  'cocina_gas=Caldero con aceite a fuego medio.|freidora_aire=Pincelados con mantequilla, 180 °C, 8 minutos.'),
R('VE227', 'Duraznos en almíbar', 'duraznos verdes almibarados', 'preparado', 20, 'VE', 'postre',
  '09236:2000,19335:1500',
  'Pela con cuidado los duraznos bien verdosos sin cortar la pulpa.|Haz un almíbar con el azúcar y 2 litros de agua en olla de cobre o peltre.|Agrega los duraznos, deja que vuelva a hervir, baja el fuego y cocina 1 a 1 hora y media espumando.|Si el almíbar no llegó al punto, saca los duraznos y sigue reduciéndolo.',
  'cocina_gas=Olla a fuego lento.'),
R('VE228', 'Delicada de guayaba', 'crema espesa de guayaba', 'preparado', 15, 'VE', 'postre',
  '09139:1000,19335:1000',
  'Lava y licúa las guayabas con un poco de agua hasta un jugo espeso y cuélalo.|Hiérvelo con el azúcar en olla de acero o peltre a fuego vivo.|Baja el fuego y bate con cuchara de madera sin parar hasta que espese y se vea el fondo.|Enfría y sirve en dulcera.',
  'cocina_gas=Olla de fondo grueso, batiendo.'),
R('VE229', 'Pescado en coco', 'pescado frito en salsa de coco', 'preparado', 4, 'VE', 'almuerzo,cena',
  '15020:1400,11529:1000,11282:500,11215:9,+ají dulce:10,11297:15,04060:150,12118:720,20081:60,02047:5',
  'Hierve la cabeza, piel y espinas del pescado con medio litro de agua, media cebolla y sal 30 minutos y cuela el caldo.|Saca la leche de 2 o 3 cocos rallando la pulpa y exprimiéndola con agua hirviendo en un liencillo (o usa leche de coco).|Enharina las ruedas de pescado y dóralas en aceite; haz un sofrito con cebolla, ajo, ají, tomate y salsa inglesa.|Une pescado, sofrito, caldo y leche de coco y cocina hasta que espese; termina con perejil. (Se cuentan 1,4 kg de pescado limpio y la parte del aceite y la harina que queda en el plato.)',
  'cocina_gas=Sartén honda a fuego moderado.'),
R('VE230', 'Sopa de apio con queso', 'crema de apio criollo', 'preparado', 6, 'VE', 'almuerzo,cena',
  '06008:1500,+apio criollo (arracacha):1000,11165:10,01228:250,02025:1',
  'Raspa y corta los apios y cocínalos en el caldo fuerte de res hasta que ablanden.|Sácalos, hazlos puré y mézclalos con el caldo.|Agrega el queso blanco en cubitos, nuez moscada y cilantro picado fino. (El libro admite 2 cubitos de caldo: aquí se usa caldo casero.)',
  'cocina_gas=Olla a fuego moderado.|olla_presion=Apio 6 minutos.'),
]
