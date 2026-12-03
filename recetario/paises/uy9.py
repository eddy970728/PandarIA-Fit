# Libro de recetas de PandarIA · Uruguay (tanda 9). Fuente:
#  · «Uruguay Cocina. Aromas y sabores de nuestro país», demostración gastronómica Expo Prado 2012
#    (Ministerio de Turismo y Deporte, «Un paseo por los sentidos»; una receta de chef por departamento).
# El libro está escaneado (se pasó a texto con OCR). Solo se toman datos; los pasos están redactados por PandarIA.
# Solo entran las recetas que se pueden hacer en casa y traen cantidades suficientes. No se incluyen, por faltar
# cantidades o por ser de restaurante: fondue de Colonia (texto ilegible), cordero a la guayreña, conejo en cerveza
# (falta el peso del conejo), salteado de cerdo ahumado, merluza negra confitada, brazuelo de cordero, risotto sanducero,
# picanha de cordero, tiburón ahumado, cordero confitado en 2 litros de aceite y quiche (cortado en el escaneo).
from _r import R

FUENTE = '«Uruguay Cocina. Aromas y sabores de nuestro país», Expo Prado 2012 (Ministerio de Turismo y Deporte)'

RECETAS = [
R('UY168', 'Carbonada criolla en zapallo', 'guiso de carne con durazno servido en zapallo (San José)', 'preparado', 6, 'UY', 'almuerzo,cena',
  '11485:2000,19335:24,01077:245,04060:55,04060:27,23602:500,10860:100,11215:3,11282:110,11246:90,11821:150,11529:240,14096:120,11352:170,11167:300,20044:100,+orejones de durazno:40,02028:2,02047:4',
  'Quita la tapa al zapallo, vacíalo, hazle cortes, úntalo con aceite y rocíalo con la leche y el azúcar; tápalo y hornéalo 1 hora 40 minutos.|Sella la carne en aceite y retírala; dora la panceta, el ajo, la cebolla, el puerro y el morrón.|Suma pimentón, sal, pimienta, la carne, el vino, una taza de caldo, los choclos en ruedas, los orejones y la papa en cubos.|Cuando esté casi listo agrega el arroz, rellena el zapallo y hornea 10 minutos más. (Se cuenta la mitad del zapallo como parte comestible.)',
  'horno_electrico=180 °C, 1 hora 40 minutos el zapallo y 10 minutos relleno.|horno_gas=Fuego medio.|olla_presion=Carne 20 minutos antes de seguir.'),
R('UY169', 'Braseado de carne con porotada y arroz crocante', 'carne a la olla con crema de porotos negros (Cerro Largo)', 'preparado', 8, 'UY', 'almuerzo,cena',
  '04053:14,11282:220,11124:70,11143:40,13420:1500,14096:200,11546:16,02042:1,02004:1,+caraotas negras secas:500,11215:3,04053:54,11529:150,11333:150,04053:27,11957:80,07005:80,20044:200,14096:200,11297:4,01032:10',
  'Saltea cebolla, zanahoria y apio 5 minutos; dora la carne, suma las verduras y el vino y reduce; agrega caldo, extracto de tomate y hierbas y hornea tapado 3 horas a 150 °C.|Remoja los porotos desde la víspera y cocínalos 2 a 3 horas con cebolla, ajo, laurel, aceite de oliva, tomate y pimiento; cuela, procesa y termina con aceto.|Haz un risotto con cebolla, ajo, hinojo, morcilla, arroz, vino y caldo, termina con queso y perejil, enfría y forma tortitas doradas en aceite de oliva.|Sirve la carne en rodajas con su salsa reducida, la porotada y el arroz. (El escaneo dice «1/5 kg» de porotos: se tomó medio kilo.)',
  'horno_electrico=Carne tapada a 150 °C, 3 horas.|olla_presion=Carne 50 minutos; porotos remojados 25 minutos.'),
R('UY170', 'Pamplona de ternero', 'arrollado de ternera con tocino a la parrilla (Florida)', 'preparado', 6, 'UY', 'almuerzo,cena',
  '23602:900,10860:200,02027:1,11215:6,02031:1,02030:1,02047:5',
  'Corta la carne de ternero en trozos de 150 g y 12 cm y marínalos 6 horas en agua con sal, orégano, ajo, ají y pimienta.|Hazles un corte a lo largo y rellénalos con bastones de tocino (opcional: morrón, queso fresco, aceitunas o ciruelas).|Envuélvelos con tela de cerdo o cordero remojada media hora en agua tibia.|Ásalos a fuego medio hasta dorar. (La tela casi se derrite: no se cuenta.)',
  'parrilla=Brasa media, 40 a 50 minutos girando.|horno_electrico=200 °C, 40 minutos.'),
R('UY171', 'Pincho de patí al horno con hierbas', 'brochetas de bagre (Soriano)', 'preparado', 1, 'UY', 'almuerzo,cena',
  '15235:250,09152:15,02046:5,11529:120,11215:15,02047:1',
  'Ensarta trozos parejos de patí en varas de laurel o romero y perfuma con limón, sal y pimienta.|Pon hierbas (tomillo, laurel, salvia) y cáscara de limón en una canoa de papel aluminio, apoya el pincho pintado con mostaza y hornea 25 minutos, girando a mitad.|En la misma placa asa tomate y una cabeza de ajo. Acompaña con papas, morrones y choclo al vapor.',
  'horno_electrico=180-200 °C, 25 minutos.|parrilla=En canoa de aluminio sobre brasa media.'),
R('UY172', 'Bondiola braseada con verduras', 'bondiola mechada al vino (Canelones)', 'preparado', 6, 'UY', 'almuerzo,cena',
  '10071:1000,10860:20,07019:100,11215:6,02044:2,11297:4,11282:110,11821:150,11482:600,11124:140,11547:250,11507:500,14106:250,04060:14,+fariña (harina de mandioca tostada):30,02028:1,02014:1',
  'Mecha la bondiola con una mezcla de panceta, ajo, albahaca, perejil, sal y pimienta y séllala en aceite.|Haz un sofrito con el chorizo en rodajas y las verduras en cubitos.|Suma la carne, el vino y la pulpa de tomate, condimenta con pimentón, tomillo y comino y cocina hasta que esté tierna, con fondo claro si hace falta.|Para servir, pasa la carne por fariña. (Los huesitos de cerdo solo dan sabor y no se cuentan.)',
  'cocina_gas=Cacerola tapada a fuego bajo, 2 horas.|olla_presion=50 minutos.|horno_electrico=Tapada a 160 °C, 2 horas y media.'),
R('UY173', 'Gigot de cordero al vino tannat', 'pierna de cordero a la sartén con crema (Río Negro)', 'preparado', 4, 'UY', 'almuerzo,cena',
  '17014:1000,04053:27,11821:20,11282:110,11215:6,14096:150,01053:50,02042:1,02047:4',
  'Dora la pierna de cordero en 4 porciones con aceite de oliva.|Agrega la cebolla en pluma, el morrón en tiras finas, el ajo con cáscara, tomillo, adobo, sal y pimienta.|Cuando la carne pase de rosada, suma caldo casero y una copa de tannat y deja evaporar.|Retira todo y en el fondo de la sartén cocina un chorrito de crema hasta espesar; sirve con risotto de verduras. (Gigot de 1,5 kg con hueso: se cuenta 1 kg de carne; crema supuesta: 50 ml; el caldo concentrado de marca se cambia por caldo casero.)',
  'cocina_gas=Sartén grande a fuego medio.|horno_electrico=Después de dorar, 180 °C, 40 minutos.|parrilla=Porciones a la brasa media.'),
]
