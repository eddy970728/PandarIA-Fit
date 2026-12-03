# Libro de recetas de PandarIA · Uruguay (tanda 3). Fuentes:
#  · «Meriendas saludables», Ministerio de Salud Pública (MSP), Área Programática Nutrición.
#  · «Recetas que cuidan tus riñones», Dpto. de Nutrición y Dietoterapia (folleto).
#  · «Recetario Sauce» (folleto con 3 recetas).
# Solo se toman datos (ingredientes, cantidades, método); los pasos están redactados por PandarIA.
# Cuando el folleto no da una cantidad, se indica en la receta qué se supuso.
from _r import R

HORNO = 'horno_electrico=180 °C, tiempo de la receta.|horno_gas=180 °C (fuego medio), unos minutos más.'

FUENTE = 'MSP «Meriendas saludables», «Recetas que cuidan tus riñones» o «Recetario Sauce»'

RECETAS = [
# ── MSP: meriendas saludables ──
R('UY77', 'Torta cítrica', 'torta de naranja y pomelo', 'preparado', 8, 'UY', 'merienda,postre',
  '20081:300,18369:10,19335:150,01123:150,01085:100,04060:27,09128:60,09206:60',
  'Cierne la harina con el polvo de hornear.|Bate los huevos con el azúcar hasta que estén espumosos y agrega la leche, el aceite y los jugos.|Une con los secos con movimientos envolventes y suma las ralladuras de naranja y limón.|Vierte en una tortera de 24 cm aceitada y enharinada y hornea 40 minutos; enfría y desmolda.',
  'horno_electrico=180 °C, 40 minutos.|horno_gas=180 °C, 40 a 45 minutos.|freidora_aire=Molde chico a 160 °C, 30 minutos.'),
R('UY78', 'Granola casera de pan', 'granola sin horno con frutos secos', 'preparado', 6, 'UY', 'merienda,snack,desayuno',
  '12155:50,16090:80,09298:50,18079:80,+linaza:15,12023:15',
  'Seca pan francés en el horno y tritúralo grueso.|Mezcla con las nueces, el maní sin sal, las pasas y las semillas de lino y sésamo.|Guarda en frasco de vidrio tapado en lugar seco; porción de media taza.',
  'horno_electrico=Pan a 150 °C, 15 a 20 minutos hasta secar.|sin_coccion=Con pan ya seco no lleva cocción.'),
R('UY79', 'Bizcochitos de zanahoria', 'galletitas blandas de zanahoria', 'preparado', 10, 'UY', 'merienda,snack',
  '11124:300,20081:200,18369:10,19335:150,04060:92,01123:50',
  'Ralla fino las zanahorias lavadas y mézclalas con el azúcar.|Mezcla la harina con el polvo de hornear, pon en el centro el aceite, el huevo, la ralladura de limón y la zanahoria y forma una masa.|Coloca por cucharadas en una asadera aceitada y enharinada.|Hornea 15 minutos (porción: 3 bizcochitos).',
  'horno_electrico=180 °C, 15 minutos.|freidora_aire=170 °C, 10 minutos por tanda.'),
R('UY80', 'Pan de zapallo', 'budín de calabaza', 'preparado', 10, 'UY', 'merienda,desayuno',
  '11482:100,20081:180,04060:41,19335:150,18369:5,02010:3',
  'Mezcla el puré de zapallo con el aceite y el azúcar.|Agrega la harina, el polvo de hornear y la canela cernidos.|Vierte en un molde de budín aceitado (11 x 27 cm) y hornea a horno moderado.',
  'horno_electrico=180 °C, 35 a 40 minutos.|horno_gas=180 °C, 40 minutos.'),
R('UY81', 'Galletitas crocantes de avena y manzana', 'galletitas de avena', 'preparado', 15, 'UY', 'merienda,snack',
  '01123:100,04060:92,+esencia de vainilla:15,19335:150,20081:150,20038:150,09003:300,18369:6,02047:2',
  'Bate ligeramente los huevos y agrega el aceite, la vainilla, la ralladura de limón y el azúcar.|Mezcla la harina, el polvo de hornear, la avena, la manzana rallada y la sal.|Une las dos mezclas de a poco y pon cucharaditas sobre una chapa aceitada.|Hornea 20 minutos y guarda en frasco (porción: 2 galletitas).',
  'horno_electrico=180 °C, 20 minutos.|freidora_aire=170 °C, 12 minutos por tanda.'),
R('UY82', 'Mix crocante', 'mezcla de copos, maní y pasas', 'preparado', 10, 'UY', 'merienda,snack',
  '09298:100,08506:200,16090:150',
  'Mezcla las pasas, los copos de maíz y el maní tostado sin sal.|Guarda en frasco de vidrio tapado; porción de media taza.',
  'sin_coccion=Sin cocción.'),
R('UY83', 'Scones de hierbas', 'scones salados con aceite', 'preparado', 20, 'UY', 'merienda,snack',
  '20081:240,04060:64,18369:10,02047:2,+hierbas aromáticas frescas:15,01123:50,01077:100',
  'Mezcla el aceite, el huevo y la leche y agrega las hierbas picadas (romero, tomillo, orégano o albahaca).|Incorpora los secos cernidos y forma una masa tierna.|Estírala a 2 cm y corta círculos de 4 cm.|Hornea sobre chapa aceitada a horno fuerte 12 minutos (porción: 3 scones).',
  'horno_electrico=230 °C, 12 minutos.|horno_gas=Fuego fuerte, 12 a 15 minutos.'),
R('UY84', 'Torta de mandarina', 'torta licuada de mandarina entera', 'preparado', 12, 'UY', 'merienda,postre',
  '20081:360,18369:10,19335:150,01123:100,09218:300,04060:46',
  'Licúa los huevos, el azúcar, el aceite, las mandarinas peladas sin semillas y la cáscara de una mandarina.|Mézclalo con la harina y el polvo de hornear cernidos.|Vierte en una tortera de 35 x 25 cm aceitada y enharinada y hornea 30 minutos.',
  'horno_electrico=180 °C, 30 minutos.|horno_gas=180 °C, 35 minutos.'),
R('UY85', 'Magdalenas de la Abu con fruta', 'muffins dulces con fruta', 'preparado', 20, 'UY', 'merienda,desayuno',
  '20081:240,18369:6,19335:150,04060:46,01077:100,01123:150,+esencia de vainilla:10,02047:1,09040:100',
  'Bate ligeramente los huevos con el aceite, la leche y la vainilla.|Mezcla la fruta picada (banana, pera, manzana, durazno o frutilla) con los secos cernidos para que se cubra de harina.|Une ambas mezclas y llena pirotines hasta la mitad.|Hornea 15 a 20 minutos, hasta que al presionar vuelvan a su forma.',
  'horno_electrico=190 °C, 15 a 20 minutos.|freidora_aire=170 °C, 12 minutos en pirotines.'),
R('UY86', 'Scones de vainilla', 'scones dulces con aceite', 'preparado', 20, 'UY', 'merienda',
  '20081:200,19335:100,04060:64,18369:10,02047:2,01085:150,+esencia de vainilla:10',
  'Cierne los secos.|Mezcla la leche, el aceite y la vainilla y únelos a los secos hasta tener una masa muy tierna.|Estira a 2 cm, corta círculos de 4 cm y hornea sobre chapa aceitada 12 minutos (porción: 3 scones).',
  'horno_electrico=230 °C, 12 minutos.|horno_gas=Fuego fuerte, 12 a 15 minutos.'),
R('UY87', 'Muffins salados de jamón y queso', 'muffins salados', 'preparado', 20, 'UY', 'merienda,snack',
  '20081:300,18369:5,04060:92,01085:200,01123:100,02047:1,07028:100,01032:45,11529:25',
  'Bate ligeramente los huevos y agrega el aceite y la leche.|Cierne la harina con el polvo de hornear, la sal y la pimienta y suma el jamón y el queso.|Agrega los líquidos de a poco, llena los moldes hasta 2/3 y hornea unos 15 minutos.|Variantes del folleto: espinaca cruda (150 g) con 90 g de parmesano y rodaja de tomate, o 150 g de zanahoria, calabaza o brócoli con 90 g de queso.',
  'horno_electrico=190 °C, 15 minutos.|freidora_aire=170 °C, 12 minutos en pirotines.'),
# ── Recetas que cuidan tus riñones ──
R('UY88', 'Salsa de zanahoria y manzana', 'salsa baja en sodio para riñones', 'preparado', 4, 'UY', 'salsa',
  '11124:180,11282:110,11821:60,09003:150,11215:6,02025:1,02028:1,02004:1,04060:14',
  'Hierve las zanahorias en cubos con una taza de agua hasta que estén tiernas.|Agrega la cebolla y el morrón picados, la manzana rallada, el ajo, el laurel, la nuez moscada y el pimentón y cocina 4 minutos a fuego lento.|Escurre, agrega el aceite y licúa.|Sirve caliente sobre carnes, pastas o verduras con albahaca o perejil.',
  'cocina_gas=Olla a fuego bajo.|microondas=Zanahoria tapada con agua 6 minutos, luego el resto 3 minutos.'),
R('UY89', 'Fainá de vegetales', 'fainá de garbanzo con zapallito', 'preparado', 6, 'UY', 'almuerzo,cena,merienda',
  '16157:200,11477:150,11282:55,11821:60,04053:14,04060:54,02030:1',
  'Corta el zapallito, la cebolla y el morrón en bastones y saltéalos a fuego alto en el aceite de oliva hasta dorar.|Calienta el aceite restante en una asadera en el horno al máximo.|Mezcla la harina de garbanzo con 400 ml de agua sin grumos y suma los vegetales.|Vierte en la asadera caliente, integra con el aceite y hornea 25 a 30 minutos hasta dorar. (No lleva sal: la receta es para cuidar los riñones.)',
  'horno_electrico=Temperatura máxima (250 °C), 25 a 30 minutos.|horno_gas=Fuego máximo, 30 minutos.'),
R('UY90', 'Panqueques de harina de arroz', 'panqueques sin gluten', 'preparado', 4, 'UY', 'desayuno,merienda,cena',
  '01123:50,20061:100,01077:100,04060:18',
  'Bate el huevo, la harina de arroz, la leche, 200 ml de agua y el aceite hasta que no queden grumos.|Deja reposar 15 minutos.|Cocina en sartén chica apenas aceitada (salen 12; ración de 3).|Se pueden congelar ya cocidos y descongelar en microondas.',
  'cocina_gas=Sartén antiadherente a fuego medio.|anafe=Potencia media.'),
# ── Recetario Sauce ──
R('UY91', 'Hamburguesas de cerdo con ensalada de lentejas', 'hamburguesas al horno con lentejas', 'preparado', 4, 'UY', 'almuerzo,cena',
  '10220:500,11124:60,11291:40,02028:2,01123:50,02042:1,02047:3,20033:15,04060:5,16069:290,11282:110,11529:120,11304:75,11297:4,04053:14,02069:15',
  'Saltea la cebolla de verdeo en una cucharadita de aceite.|Mezcla la carne picada con la zanahoria rallada, el verdeo, los condimentos, el salvado de avena y el huevo y forma las hamburguesas.|Hornéalas en asadera aceitada a horno moderado.|Cocina las lentejas, enfríalas y mézclalas con cebolla colorada, tomate, arvejas, perejil, aceite de oliva y aceto. (El folleto no da la cantidad de salvado ni de aceite de oliva: se supuso 3 cucharadas y 1 cucharada.)',
  'horno_electrico=180 °C, 20 a 25 minutos, dando vuelta a mitad.|parrilla=Hamburguesas a la brasa media.|olla_presion=Lentejas 8 a 10 minutos.'),
R('UY92', 'Croquetas de carne y espinaca con cuscús', 'croquetas al horno con cuscús de vegetales', 'preparado', 4, 'UY', 'almuerzo,cena',
  '23562:500,11458:300,20033:15,01123:100,11291:40,02027:1,02028:2,02047:3,18079:120,04060:15,20029:600,11124:60,11529:240,11205:200,09152:30,11165:4,04053:27',
  'Saltea la cebolla de verdeo con una cucharadita de aceite.|Mezcla la carne con la espinaca cocida bien escurrida, el salvado, el verdeo, los condimentos y un huevo; forma bolitas.|Pásalas por pan rallado, huevo batido y otra vez pan rallado y hornéalas en asadera aceitada hasta dorar.|Hidrata el cuscús con 1 taza y media de agua hirviendo y mézclalo con zanahoria rallada, tomate, pepino, limón, cilantro y aceite de oliva. (Se cuenta la mitad de las 2 tazas de pan rallado, lo que queda pegado.)',
  'horno_electrico=190 °C, 25 minutos.|freidora_aire=190 °C, 12 a 15 minutos.'),
R('UY93', 'Copa de frutos rojos con crema de limón', 'postre de limón, frutillas y merengue', 'preparado', 4, 'UY', 'postre',
  '09152:480,20027:24,19334:74,09316:150,09050:145,+merengue seco:60',
  'Mezcla las frutillas cortadas y los arándanos con 2 cucharadas de azúcar y deja reposar.|Disuelve el almidón con el resto del azúcar en media taza de jugo de limón frío.|Calienta el resto del jugo, agrega la mezcla y cocina removiendo hasta espesar; enfría.|Arma en vasos: crema de limón, frutas y merengue roto; repite si quieres.',
  'cocina_gas=Olla a fuego medio, removiendo.|microondas=De a 1 minuto, removiendo entre tandas.'),
]
