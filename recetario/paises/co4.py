# Libro de recetas de PandarIA · Colombia, tanda 4: sopas, tamal tolimense, empanadas, dulces y bebidas.
# Fuente: «P.A.N. para la arepa», Alimentos Polar Colombia. Solo datos; pasos redactados por PandarIA.
# No se incluyen: masato (bebida fermentada), recetas de fusión ni las atribuidas a otros países.
# La «Mezcla de Maíz Dulce» de marca se reemplaza por choclo licuado con harina precocida.
from _r import R

H = '+harina de maíz precocida'
FRITO = 'cocina_gas=Sartén honda con aceite caliente.|freidora_aire=Pinceladas de aceite, 190 °C, 12 a 15 minutos (menos grasa).|horno_electrico=200 °C, 20 minutos, pinceladas de aceite.'

FUENTE = '«P.A.N. para la arepa», Alimentos Polar Colombia (chef Ana Teresa Sanz Gómez)'

RECETAS = [
R('CO29', 'Mute santandereano', 'sopa espesa de mote con carnes y callo', 'preparado', 12, 'CO', 'almuerzo',
  '11215:6,11282:160,11124:60,10060:500,23611:700,11352:500,11305:250,11485:500,+maíz pelado (mote):500,11109:150,' + H + ':100,23640:1000,11529:300,11291:100,11165:10,02047:12',
  'Cocina el mondongo (callo) en olla a presión hasta que esté tierno.|En 4 litros de agua cocina con ajo, cebolla, perejil y zanahoria el cerdo y la costilla de res hasta ablandar; retira las carnes.|En unos 3 litros de ese caldo cocina la papa criolla, la arveja, la auyama, el mote y el repollo; espesa con la harina amarilla revolviendo.|Suma las carnes y el callo 10 minutos, ajusta la sal y sirve con hogao y cilantro. (La pata de res del libro no está en la base: se omite; costilla contada sin hueso.)',
  'olla_presion=Callo 40 minutos, carnes 30.|fogon=Olla grande a leña, varias horas.'),
R('CO30', 'Tamal tolimense', 'tamal de pollo, cerdo, arroz y huevo', 'preparado', 16, 'CO', 'desayuno,almuerzo',
  '05094:1200,02014:2,10860:500,10089:750,11291:160,11215:12,20045:240,11305:320,' + H + ':1000,11124:250,11352:500,01123:200,02047:15',
  'Adoba los perniles de pollo con sal, pimienta y comino.|Cocina el tocino sin cuero y la costilla en 3 litros de agua con hojas de cebolla 20 minutos; reserva el caldo.|Fríe el cuero del tocino; con la mitad de la grasa sofríe achiote, cebolla larga y ajo y suma arroz y arvejas.|Amasa la harina amarilla con 1 ½ litros de caldo, une con el arroz y reposa 30 minutos tapada.|Sobre hojas de plátano engrasadas pon masa, carnes, zanahoria, papa y medio huevo duro; cubre con masa, cierra, amarra y cocina a fuego medio-bajo 3 horas. (Pollo y costilla sin hueso; el tocino cuenta como máximo de grasa.)',
  'cocina_gas=Olla grande tapada, 3 horas.|olla_presion=Con rejilla, 1 hora.|fogon=Olla a leña, 3 horas.'),
R('CO31', 'Empanadas colombianas de carne', 'empanada frita de maíz con carne y papa', 'preparado', 24, 'CO', 'snack,almuerzo,merienda',
  '04060:27,+papelón:12,' + H + ':260,11291:50,11529:90,11215:3,02014:2,23562:500,11352:500,04060:150,02047:6',
  'Mezcla 2 ½ tazas de agua, aceite, panela y sal; agrega la harina amarilla, amasa 5 minutos y reposa 5.|Sofríe cebolla larga, tomate y ajo con comino, suma la carne picada fina 5 minutos, luego la papa picada y 2 tazas de agua; cocina hasta que se seque y quede jugoso.|Aplasta bolitas de masa sobre plástico aceitado, rellena, cierra y recorta con un pocillo.|Fríe en abundante aceite caliente hasta dorar. (Aceite absorbido calculado.)',
  FRITO),
R('CO32', 'Empanadas de pipián', 'empanada frita de papa criolla y maní', 'preparado', 24, 'CO', 'snack,merienda',
  '04060:27,+papelón:12,' + H + ':260,11291:50,11529:90,11215:3,02014:2,11352:500,16090:120,02028:4,04060:130,02047:6',
  'Prepara la masa como para las empanadas de carne (agua, aceite, panela, sal y harina amarilla).|Sofríe cebolla larga, tomate y ajo con comino; suma la papa criolla picada y 2 tazas de agua y cocina hasta que se seque; agrega el maní picado y el pimentón.|Arma las empanadas sobre plástico aceitado y fríelas hasta dorar.|Se acompañan con ají de maní.',
  FRITO),
R('CO33', 'Natilla colombiana', 'natilla navideña de maíz, panela y coco', 'preparado', 12, 'CO', 'postre',
  '01077:1500,+papelón:300,02010:4,' + H + ':260,01001:50,12104:300',
  'Calienta medio litro de leche con la panela y la canela hasta disolver.|Mezcla el litro restante con 2 tazas de agua y la harina precocida blanca y viértelo en la leche caliente.|Cocina a fuego bajo revolviendo sin parar 20 a 30 minutos hasta espesar.|Agrega la mantequilla y el coco rallado, bate, vierte en molde y espolvorea canela. (Un coco seco ≈ 300 g de pulpa.)',
  'cocina_gas=Olla de fondo grueso, fuego bajo.|fogon=Paila a leña, revolviendo con mecedor.'),
R('CO34', 'Almojábanas de maíz', 'panecillo de queso al horno', 'preparado', 24, 'CO', 'desayuno,merienda',
  H + ':500,18369:4,01228:1500,01001:100,01123:150,02047:3',
  'Mezcla la harina precocida con el polvo de hornear.|Agrega el queso fresco molido, la mantequilla y los huevos batidos y amasa hasta que esté lisa.|Forma 24 bolitas en bandeja engrasada.|Hornea unos 20 minutos hasta que crezcan y doren.',
  'horno_electrico=180 °C, 20 minutos.|horno_gas=Fuego moderado, 20 a 25 minutos.|freidora_aire=170 °C, 12 minutos.'),
R('CO35', 'Champús', 'bebida fría de maíz, piña y lulo (Valle del Cauca)', 'preparado', 10, 'CO', 'bebida,merienda',
  '+papelón:300,02011:1,02010:6,' + H + ':130,09266:900,+lulo:500',
  'Hierve 2 litros de agua con la panela, las hojas de naranjo agrio, los clavos y la canela.|Agrega la harina precocida blanca revolviendo y cocina hasta que espese.|Deja reposar y enfriar.|Suma la piña y el lulo picados finos y sirve con hielo. (Piña ≈ 900 g de pulpa; 10 lulos ≈ 500 g.)',
  'cocina_gas=Olla a fuego medio.'),
R('CO36', 'Pan de bono', 'panecillo de queso y almidón', 'preparado', 20, 'CO', 'desayuno,merienda',
  H + ':260,20027:130,+queso blanco duro (llanero):300,01228:450,01123:100,01077:245',
  'Mezcla la harina precocida con el almidón de maíz.|Agrega el queso costeño rallado, la cuajada picada fina, los huevos y la leche y amasa 15 minutos hasta que esté muy suave.|Forma bolitas en bandeja engrasada.|Hornea unos 20 minutos hasta dorar levemente. (3 tazas de queso rallado ≈ 300 g; 3 tazas de cuajada ≈ 450 g.)',
  'horno_electrico=180 °C, 20 minutos.|horno_gas=Fuego moderado, 20 minutos.|freidora_aire=170 °C, 10 a 12 minutos.'),
R('CO37', 'Buñuelos dulces de maíz', 'bolitas fritas de choclo', 'preparado', 10, 'CO', 'merienda,postre,snack',
  '01077:490,01123:100,19335:150,01001:55,11167:300,' + H + ':150,04060:100,02047:5',
  'Mezcla la leche, los huevos, el azúcar, la sal y la margarina derretida.|Agrega el choclo licuado y la harina precocida amarilla y reposa 5 minutos removiendo.|Forma bolitas de un bocado y fríelas en aceite abundante hasta dorar. (Versión casera de la mezcla de maíz dulce; aceite absorbido calculado.)',
  FRITO),
R('CO38', 'Masitas de choclo', 'frituras de maíz tierno y queso', 'preparado', 10, 'CO', 'snack,merienda',
  '01077:490,+papelón:25,01123:150,01228:100,11167:450,' + H + ':180,04060:90,02047:5',
  'Mezcla la leche, la sal, la panela, los huevos y el queso blanco rallado.|Incorpora el choclo licuado con la harina precocida y reposa 10 minutos.|Fríe cucharadas de mezcla en aceite caliente hasta dorar y escurre sobre papel. (Versión casera de la mezcla de marca; aceite absorbido calculado.)',
  FRITO),
R('CO39', 'Sopa de arepa frita', 'sopa de papa con arepitas fritas', 'preparado', 8, 'CO', 'almuerzo,cena',
  H + ':195,04060:90,06008:2500,11352:500,11529:240,11291:60,11165:8,01123:150,02047:8',
  'Amasa 2 tazas de agua con sal y la harina blanca 5 minutos, forma arepitas, fríelas y córtalas en cubos.|Cocina la papa picada en el caldo de costilla; cuando esté tierna agrega el hogao y el cilantro.|Pasa los cubos de arepa por huevo batido con un poco de harina y sal y fríelos.|Échalos a la sopa hirviendo y sirve enseguida. (Hogao calculado como tomate y cebolla larga; aceite absorbido calculado.)',
  'cocina_gas=Olla y sartén.|freidora_aire=Cubos de arepa a 200 °C, 10 minutos, sin rebozar.'),
]
