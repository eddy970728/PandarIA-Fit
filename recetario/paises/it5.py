# Libro de recetas de PandarIA · Italia (cocina italiana en Uruguay), tanda 5: pollo, tartas y verduras.
# Fuente: «La cocina italiana en Uruguay», Embajada de Italia (2023). Solo datos; pasos redactados por PandarIA.
# Atado de puerros 600 g; atado de espinaca 300 g; atado de acelga 400 g. Cuando el libro dice «a gusto» o «c/n»
# en aceite o manteca, se indica lo supuesto.
from _r import R

TARTA = 'horno_electrico=180 °C, el tiempo de la receta.|horno_gas=Fuego moderado, unos minutos más.'

FUENTE = '«La cocina italiana en Uruguay», Embajada de Italia en Uruguay, cur. Cristina Dalla Vecchia (2023)'

RECETAS = [
R('IT38', 'Pollo al horno con verduras y vino blanco', 'pollo a la cazuela al horno', 'preparado', 4, 'IT,UY', 'almuerzo,cena',
  '05062:400,05094:300,11529:270,11282:220,11821:75,11124:70,14106:240,04053:27,02004:1,02047:3',
  'Salpimienta el pollo y ponlo en una fuente honda con un poco de aceite de oliva.|Agrega los tomates y las cebollas en gajos gruesos, el morrón en cubos, la zanahoria en bastones, el vino, una taza de caldo, romero, tomillo y laurel.|Rocía con más aceite y hornea hasta dorar, unos 35 minutos.|Sirve en plato hondo con el jugo. (Aceite supuesto: 2 cucharadas.)',
  'horno_electrico=180 °C, 35 a 40 minutos.|horno_gas=Fuego medio, 40 minutos.'),
R('IT39', 'Torta de puerros ligur', 'torta di porri con papa', 'preparado', 6, 'IT', 'almuerzo,cena',
  '20081:250,01123:50,04053:10,11246:600,11352:170,01032:20,04053:27,02047:4',
  'Rebana fino los puerros (parte blanca y verde), sálalos con sal gruesa, estrújalos y déjalos escurrir toda la noche; estrújalos otra vez.|Mézclalos con la papa en cubitos o láminas muy finas, el queso, el aceite y pimienta.|Haz una masa con la harina, el huevo, un chorrito de aceite y sal; estira 2 discos finos.|Forra una asadera de 30 x 24 cm enmantecada, rellena, tapa, dobla el borde sobrante hacia arriba, pincha, humedece y hornea unos 45 minutos.',
  'horno_electrico=180 °C, 45 minutos.|horno_gas=Fuego moderado, 45 a 50 minutos.'),
R('IT40', 'Tarta de puerros y panceta', 'tarta cremosa de puerro', 'preparado', 8, 'IT,UY', 'almuerzo,cena',
  '20081:240,02047:3,01001:110,01123:50,11246:450,10860:100,01001:75,20081:30,01123:100,01077:490,01032:45,01123:25',
  'Une la harina, la sal, la manteca, el huevo y el agua sin amasar mucho y refrigera 30 minutos.|Hierve 5 a 8 minutos los blancos de puerro en rodajas y dóralos con la panceta y la manteca.|Espolvorea la harina, agrega de a poco los huevos, el queso, la leche y pimienta y cocina a fuego bajo hasta espesar.|Forra una tortera de 25 cm, rellena, tapa, pinta con huevo y hornea hasta dorar. (El libro dice «½³ taza» de manteca para el relleno: se tomó 1/3 de taza.)',
  'horno_electrico=180 °C, 35 a 40 minutos.|horno_gas=Fuego moderado, 40 minutos.'),
R('IT41', 'Torta pascualina ligur', 'torta pasqualina de acelga y quesillo con huevos enteros', 'preparado', 10, 'IT', 'almuerzo,cena',
  '20081:1000,04053:54,11147:1000,11282:55,01036:500,01032:100,01123:200,04053:27,02047:6',
  'Une la harina con 4 cucharadas de aceite, sal y agua; divide en 10 bollitos y deja reposar.|Blanquea la acelga, escúrrela, pícala y saltéala con la cebolla; mezcla con mejorana, los quesos y sal.|Estira las masas muy finas, forra la asadera aceitada y vierte el relleno.|Haz 4 huecos y rompe un huevo entero en cada uno; cubre con las láminas restantes, sella y hornea unos 45 minutos. (La prescinsêua ligur se reemplaza por ricota; aceite «a gusto» supuesto: 2 cucharadas.)',
  'horno_electrico=180 °C, 45 minutos.|horno_gas=Fuego moderado, 50 minutos.'),
R('IT42', 'Pascualina de espinaca y acelga', 'pascualina uruguaya con huevos', 'preparado', 8, 'UY,IT', 'almuerzo,cena',
  '20081:270,02047:5,04060:92,11457:600,11147:400,11282:200,01032:45,01123:300',
  'Mezcla la harina con la sal, agrega 100 ml de agua y 100 ml de aceite y forma una masa lisa; refrigera 30 minutos.|Blanquea la espinaca y la acelga sin tallos, escúrrelas bien y pícalas; saltea la cebolla y suma las verduras.|Fuera del fuego agrega el queso, sal, pimienta o nuez moscada y 2 huevos.|Forra la asadera, rellena, haz huecos y pon huevos enteros, tapa, haz un cordón en el borde y hornea 30 minutos. Puedes sumar arroz, ricota u hojas de remolacha. (Se supusieron 4 huevos enteros.)',
  TARTA),
R('IT43', 'Peperonata sencilla', 'morrones guisados con tomate', 'preparado', 4, 'IT,UY', 'guarnicion,salsa',
  '11821:150,11333:150,11282:110,11529:240,11215:3,04053:41,02027:1,02047:2',
  'Corta los morrones y los tomates en cubitos y la cebolla en rodajas finas.|Pon aceite de oliva en una cacerola, agrega el ajo, el tomate y el resto de las verduras con un poco de agua, sal, orégano y pimienta.|Cocina hasta que estén tiernas con su propio líquido, sin dejar que se seque. (Aceite supuesto: 3 cucharadas.)',
  'cocina_gas=Cacerola a fuego bajo.'),
R('IT44', 'Peperonata de verduras', 'peperonata con berenjena y zucchini', 'preparado', 6, 'IT,UY', 'guarnicion,salsa',
  '11821:300,11333:150,11209:250,11529:120,11124:70,11282:110,11477:200,04053:41,02047:3',
  'Pela los morrones (así son más digeribles) y quítales nervios y semillas.|Corta todas las verduras en cubos o tiras y tritura el tomate.|Cocínalas despacio en una olla con un poco de aceite y poca agua, con sal y orégano, vigilando el líquido.|Que predomine el sabor del morrón. (Aceite supuesto: 3 cucharadas; el cubito de caldo opcional no se usa.)',
  'cocina_gas=Olla a fuego bajo.'),
R('IT45', 'Papas nuevas salteadas con romero', 'patate al rosmarino', 'preparado', 3, 'IT,UY', 'guarnicion',
  '11352:500,11215:6,01001:15,04053:14,02047:3',
  'Hierve las papas nuevas lavadas en agua con sal hasta que estén tiernas pero firmes.|Escúrrelas y saltéalas con manteca, ajo, aceite de oliva y romero hasta dorar. (Manteca y aceite supuestos.)',
  'cocina_gas=Olla y sartén.|freidora_aire=Papas hervidas con aceite y romero, 200 °C, 12 minutos.'),
R('IT46', 'Papas gratinadas al parmesano', 'gratin de papa con crema y huevo', 'preparado', 6, 'IT,UY', 'guarnicion,almuerzo,cena',
  '11352:600,01032:100,01053:100,01001:100,01123:100,02047:2',
  'Corta las papas peladas lo más finas posible.|Ponlas en capas en una fuente con el parmesano y trocitos de manteca.|Cubre con los huevos batidos con la crema, salpimienta y espolvorea más queso.|Hornea a horno moderado unos 30 minutos hasta dorar. En Uruguay se hace con queso tipo parmesano o sbrinz.',
  'horno_electrico=180 °C, 30 a 40 minutos.|horno_gas=Fuego moderado, 40 minutos.'),
R('IT47', 'Papas rösti al horno', 'tortitas de papa rallada', 'preparado', 3, 'IT,UY', 'guarnicion',
  '11352:500,20081:16,04053:14,02047:2',
  'Mezcla las papas peladas y ralladas con la harina, sal y pimienta.|Forma tortitas de 1 cm con una cuchara sobre una fuente untada con aceite de oliva y caliente.|Hornea unos 30 minutos hasta dorar, o hazlas en plancha de hierro. (Aceite supuesto: 1 cucharada.)',
  'horno_electrico=180 °C, 30 minutos.|cocina_gas=Plancha de hierro a fuego medio.|freidora_aire=200 °C, 15 minutos.'),
R('IT48', 'Giardiniera', 'escabeche de verduras en vinagre', 'preparado', 20, 'IT,UY', 'guarnicion,snack',
  '02053:200,19335:50,04060:100,11135:600,11291:300,11205:600,11124:300,11564:300,11821:150,11333:150,11821:150,02047:10',
  'Corta las verduras y sepáralas según su tiempo de cocción.|Hierve 1 litro de vinagre con un vaso de aceite, 100 g de azúcar, sal y nuez moscada.|Agrega la zanahoria 5 minutos, luego nabos y coliflor 5 minutos, después cebolletas y morrones 5 minutos; apaga y suma el pepino.|Envasa en frascos esterilizados cubierta con el líquido y deja reposar unos días. (Se cuenta un 20 % del vinagre y la mitad del azúcar y del aceite, lo que queda en la verdura.)',
  'cocina_gas=Olla grande a fuego medio.'),
R('IT49', 'Croquetas de berenjena', 'polpette di melanzane', 'preparado', 6, 'IT,UY', 'almuerzo,cena,snack',
  '11209:2000,11246:100,10860:100,04053:41,01032:150,01123:100,18079:150,11297:4,02047:4',
  'Pela las berenjenas, córtalas y hiérvelas 10 minutos en 3 litros de agua con sal y 2 cucharadas de vinagre; escúrrelas con peso encima, apriétalas y pícalas.|Saltea el puerro en el aceite, suma la panceta y el ajo y luego las berenjenas.|Fuera del fuego agrega los huevos, el perejil, el parmesano y el pan rallado y salpimienta.|Forma 30 croquetas (puedes poner mozzarella dentro) y cocínalas. (El libro no detalla la cocción final: se sugiere horno o freidora de aire.)',
  'horno_electrico=200 °C, 20 a 25 minutos.|freidora_aire=190 °C, 12 minutos.|cocina_gas=Sartén con poco aceite.'),
]
