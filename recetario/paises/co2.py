# Libro de recetas de PandarIA · Colombia, tanda 2: arepas rellenas. Fuente: «P.A.N. para la arepa», Alimentos Polar Colombia.
# Cada receta incluye la arepa base (8 arepas: 260 g de harina precocida y 1 cucharada de aceite) y su relleno.
# Solo se toman datos; los pasos están redactados por PandarIA. Pechuga de pollo: 250 g cada una sin hueso.
from _r import R

H = '+harina de maíz precocida'
BASE = H + ':260,04060:14,'
AREPA = 'Prepara 8 arepas para rellenar (harina precocida, 2 ½ tazas de agua, aceite y sal) y ásalas en la plancha.|'
PL = 'cocina_gas=Plancha para las arepas y sartén para el relleno.|anafe=Potencia media.|freidora_aire=Arepas a 190 °C, 12 minutos.'

FUENTE = '«P.A.N. para la arepa», Alimentos Polar Colombia (chef Ana Teresa Sanz Gómez)'

RECETAS = [
R('CO13', 'Arepa con guiso de pollo y queso costeño', 'arepa rellena de pollo guisado', 'preparado', 8, 'CO', 'almuerzo,cena,desayuno',
  BASE + '05062:500,04060:110,01001:14,11282:160,11821:150,11529:270,02014:2,11215:3,11546:32,11165:8,+queso blanco duro (llanero):250,02047:4',
  AREPA + 'Cocina las pechugas en olla a presión con ramas verdes y 1 litro de agua 30 minutos y desméchalas fino.|Haz un sofrito con el aceite, la mantequilla, la cebolla, el pimentón y el tomate; suma el pollo, salsa inglesa, comino, ajo y pasta de tomate y cocina 15 minutos.|Agrega cilantro, abre las arepas por arriba y rellénalas con el guiso y queso costeño rallado.',
  PL + '|olla_presion=Pollo 15 minutos.'),
R('CO14', 'Arepa con atún y pico de gallo', 'arepa rellena de atún', 'preparado', 8, 'CO', 'almuerzo,cena,merienda',
  BASE + '15121:500,11529:270,11282:160,11165:15,09152:30,04053:27,02047:3',
  AREPA + 'Desmenuza el atún bien escurrido.|Mezcla el tomate sin semillas, la cebolla, el cilantro, el limón y el aceite de oliva; ajusta sal y pimienta.|Une con el atún y rellena las arepas, en frío o calentando el relleno en sartén.',
  PL + '|sin_coccion=El relleno se puede servir frío.'),
R('CO15', 'Arepa con pollo y champiñones', 'arepa rellena de pollo a la crema', 'preparado', 8, 'CO', 'almuerzo,cena',
  BASE + '05062:500,04060:55,01001:28,11282:80,11291:50,11246:45,11215:9,14106:120,11260:300,01053:120,02047:3',
  AREPA + 'Cocina las pechugas con ramas verdes y desméchalas.|Sofríe en aceite y mantequilla la cebolla cabezona, la cebolla larga, el puerro y el ajo 5 minutos y agrega el vino.|Suma los champiñones 5 minutos a fuego alto hasta secar, luego la crema; mezcla con el pollo.|Rellena las arepas y sirve enseguida. (Más espeso con queso crema.)',
  PL),
R('CO16', 'Arepa con calentado', 'arepa rellena de carne, huevo, plátano y arroz', 'preparado', 8, 'CO', 'desayuno,almuerzo',
  BASE + '04060:27,11291:50,11529:90,11215:3,02014:2,23562:150,01123:150,09277:250,04060:30,20045:160,02047:3',
  AREPA + 'Sofríe la cebolla larga, el tomate y el ajo con comino 5 minutos, agrega la carne molida desgranándola y cocina 15 minutos.|Pica los huevos duros y súmalos.|Fríe el plátano maduro en tajadas, pícalo y mézclalo con la carne y el arroz del día anterior; calienta.|Rellena las arepas. Admite frijoles del día anterior. (Se cuenta el aceite que absorbe el plátano.)',
  PL),
R('CO17', 'Arepa con chicharrón y salsa criolla', 'arepa rellena de chicharrón casero', 'preparado', 8, 'CO', 'almuerzo,cena,snack',
  BASE + '10860:1000,11282:80,11529:90,11165:15,11215:3,04060:27,02053:15,02047:6',
  AREPA + 'Corta el tocino carnudo en cubos y déjalo 15 minutos en un litro de agua con sal y bicarbonato; escúrrelo, sécalo y sálalo.|Cocínalo en una taza de agua caliente a fuego medio: el agua se seca, suelta la grasa y se tuesta en ella; escúrrelo.|Mezcla cebolla, tomate, cilantro, ajo, aceite, vinagre y ají para la salsa criolla.|Rellena las arepas con el chicharrón y sirve con la salsa. (El tocino pierde buena parte de la grasa al tostarse: la ficha la cuenta toda, es un máximo.)',
  PL),
R('CO18', 'Arepa con frijoles y carne molida', 'arepa rellena de frijoles rojos', 'preparado', 8, 'CO', 'almuerzo,cena',
  BASE + '04060:110,11282:160,11821:150,11529:180,11291:50,11215:12,02014:4,+frijol bayo seco:250,04060:41,11546:32,02004:1,02042:1,23562:500,02047:5',
  AREPA + 'En olla a presión sofríe en aceite cebolla, pimentón, tomate, cebolla larga y ajo; suma comino, sal y pimienta.|Agrega los frijoles remojados desde la víspera (con bicarbonato) escurridos y 1 litro de agua y cocina 30 a 40 minutos.|Aparte sofríe las mismas verduras, agrega pasta de tomate, laurel, tomillo y comino y la carne molida 20 minutos.|Rellena las arepas con frijoles y carne. (Frijol rojo calculado como frijol pinto.)',
  PL + '|olla_presion=Frijoles 30 a 40 minutos.'),
R('CO19', 'Arepa con huevos, mazorca y hogao', 'arepa de huevos pericos con maíz', 'preparado', 8, 'CO', 'desayuno,cena',
  BASE + '01001:14,01123:400,11168:150,04060:27,11291:100,11529:180,01228:250,02047:3',
  AREPA + 'Revuelve los huevos batidos con la mazorca cocida en mantequilla y sala.|Haz un hogao con la cebolla larga y el tomate en aceite, que quede jugoso.|Rellena las arepas con los huevos, el hogao y queso campesino rallado.',
  PL),
R('CO20', 'Arepa con chorizo y maíz', 'arepa rellena de chorizo, hogao y queso', 'preparado', 8, 'CO', 'almuerzo,cena,desayuno',
  BASE + '01001:14,07019:600,04060:27,11291:100,11529:180,11168:250,01026:250,02047:2',
  AREPA + 'Cocina las salchichas o chorizos en mantequilla hasta que estén bien hechos.|Haz un hogao con cebolla larga y tomate en aceite y suma los chorizos y el maíz cocido.|Rellena las arepas y agrega queso doble crema rallado. (12 chorizos de unos 50 g.)',
  PL + '|parrilla=Chorizos a la brasa.'),
R('CO21', 'Arepa marinera', 'arepa rellena de calamar y camarón', 'preparado', 8, 'CO', 'almuerzo,cena',
  BASE + '04053:27,01001:28,11282:80,11215:6,11821:75,11529:180,14106:120,02027:1,11297:4,11165:4,15175:200,15270:200,02047:3',
  AREPA + 'Sofríe en aceite de oliva y mantequilla la cebolla, el ajo y el pimentón 5 minutos y luego el tomate 5 más.|Agrega el vino, el orégano, el perejil y el cilantro.|Suma los calamares en ruedas 8 minutos y los camarones 3 minutos; ajusta sal y pimienta.|Rellena las arepas y sirve enseguida.',
  PL),
R('CO22', 'Arepa llanera de carne, aguacate y queso', 'relleno llanero', 'preparado', 8, 'CO,VE', 'almuerzo,cena',
  BASE + '11529:480,09037:340,09152:15,01228:350,23611:500,16123:15,04060:55,02047:3',
  AREPA + 'Corta los tomates en rebanadas finas y sálalos; corta el aguacate y báñalo con limón y sal.|Corta el queso blanco en rebanadas gruesas o rállalo grueso.|Sazona la carne en tiras con salsa para carnes, salsa inglesa, sal y pimienta y saltéala en el aceite.|Rellena con tomate, aguacate, queso y carne. (Las salsas de carne se calculan como salsa de soja.)',
  PL),
R('VE240', 'Caraotas negras con chorizo para arepas', 'relleno de caraotas', 'preparado', 8, 'VE,CO', 'desayuno,almuerzo,cena',
  '04060:110,11282:80,11821:75,+ají dulce:60,11215:6,02014:2,11165:4,+caraotas negras secas:250,04053:14,07019:150,02047:3',
  'En olla a presión sofríe en aceite la cebolla, el pimentón, el ají y el ajo 5 minutos; agrega comino y cilantro.|Suma las caraotas remojadas desde la víspera, escurridas, y 1 litro de agua; cocina 30 a 40 minutos.|Saltea el chorizo en aceite de oliva, agrégalo y cocina destapado 10 minutos.|Úsalas para rellenar arepas. (Ficha solo del relleno.)',
  'olla_presion=30 a 40 minutos.|cocina_gas=Olla común, 1 hora y media con caraotas remojadas.'),
]
