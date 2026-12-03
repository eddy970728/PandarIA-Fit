# Libro de recetas de PandarIA · Venezuela (tanda 6). Fuente:
#  · «Caminos y fogones de una familia merideña», Julieta Salas de Carbonell (Fundación Empresas Polar, 2009), capítulos 3 a 6.
# Solo se toman datos (ingredientes, cantidades, método); los pasos están redactados por PandarIA.
# No se incluye la lapa guisada (animal de caza regulada). Supuestos indicados en cada receta.
from _r import R

FRITO = 'cocina_gas=Sartén con aceite caliente.|freidora_aire=Pinceladas con aceite, 190 °C, 10 a 12 minutos (mucho menos aceite).|horno_electrico=200 °C, 20 minutos.'

FUENTE = '«Caminos y fogones de una familia merideña», Julieta Salas de Carbonell (Fundación Empresas Polar, 2009)'

RECETAS = [
R('VE209', 'Pastelitos andinos de carne', 'pastelitos merideños de res y cochino', 'preparado', 6, 'VE', 'desayuno,merienda,snack',
  '20081:240,01123:100,02047:6,18369:5,01001:28,04615:26,23562:250,10220:250,11282:110,11215:15,11297:4,11165:4,11821:75,+ají dulce:10,02004:1,+vino oporto:50,09298:40,02054:30,09195:40,04060:60',
  'Cierne la harina con la sal y el polvo de hornear, haz un volcán, agrega los huevos, la mantequilla y la manteca y el agua fría de a poco hasta una masa suave; reposa 30 minutos.|Sofríe la cebolla, el ajo, el pimentón y el ají; suma las carnes salpimentadas y luego el moscatel, pasas, alcaparras, aceitunas, comino, orégano, salsa inglesa y laurel; reduce sin secar.|Estira la masa muy fina, corta círculos de 5 cm, rellena y cierra.|Fríelos en aceite caliente hasta dorar. (Pasas, alcaparras y aceitunas supuestas; se cuenta el aceite que absorben.)',
  FRITO),
R('VE210', 'Almojábanas andinas', 'bollitos de queso y almidón de yuca', 'preparado', 12, 'VE', 'desayuno,merienda',
  '01228:500,+almidón de yuca:500,01125:54,01077:120',
  'Moja el almidón de yuca con la leche, agrega el queso blanco fresco rallado y las 3 yemas.|Amasa hasta que la masa quede bien blanda.|Forma bollitos, ponlos en latas engrasadas y hornea en horno muy caliente hasta dorar.',
  'horno_electrico=190 °C, 20 a 25 minutos.|freidora_aire=180 °C, 12 minutos.'),
R('VE211', 'Ajiaco andino', 'ajiaco de pollo con tres papas', 'preparado', 12, 'VE,CO', 'almuerzo,cena',
  '11352:3000,05062:2000,11167:1000,11282:440,11246:180,11215:12,11165:20,01053:480,02054:140,09037:600,02047:10',
  'Cocina en 4 litros de agua (o parte de leche) las pechugas, las tres papas en trozos, la cebolla, la mitad del cilantro y el ajoporro, con sal y pimienta, 45 minutos a 1 hora.|Retira el pollo; suma al caldo las mazorcas cocidas aparte y espesa con unas papas hechas puré.|Cinco minutos antes de servir agrega la crema y el resto del cilantro; sirve con el pollo desmechado, alcaparras y aguacate en tajadas. (En Colombia lleva guascas; en Mérida se usa cilantro.)',
  'cocina_gas=Olla grande a fuego medio-lento.|olla_presion=Pollo y papas 15 minutos.'),
R('VE212', 'Mantecadas', 'ponquecitos de manteca de cochino', 'preparado', 24, 'VE', 'merienda,postre',
  '20081:400,19335:400,20022:50,01123:400,20061:50,04002:200,18369:20,02047:1',
  'Bate la manteca de cochino hasta que esté cremosa y agrega el azúcar.|Suma los huevos de a uno alternando con las harinas, el polvo de hornear, la sal y la ralladura de limón.|Llena moldes engrasados y enharinados hasta 3/4 y hornea unos 30 minutos a horno fuerte. Enfría antes de desmoldar.',
  'horno_electrico=190 °C, 25 a 30 minutos.|horno_gas=Fuego fuerte, 30 minutos.'),
R('VE213', 'Ravioli de cochino', 'ravioles merideños con salsa de crema', 'preparado', 4, 'VE,IT', 'almuerzo,cena',
  '20081:315,01123:200,11457:15,01036:90,10220:90,07029:90,01032:90,11215:6,11282:110,01053:500,01125:36,02025:1,02047:3',
  'Amasa la harina con 3 huevos y una pizca de sal; deja descansar tapada.|Sofríe el ajo y la cebolla, agrega el cochino molido; mezcla con la espinaca cocida picada, la ricota, el jamón, un huevo, el parmesano y nuez moscada; refrigera.|Calienta muy suave la crema con 2 yemas batiendo sin hervir y condimenta.|Estira, arma los ravioli, cocínalos al dente en agua con sal (sin aceite) y sirve con la salsa y parmesano.',
  'cocina_gas=Olla grande con agua hirviendo y sartén a fuego mínimo.'),
R('VE214', 'Gnocchi con salsa de muchacho', 'ñoquis merideños con carne guisada', 'preparado', 8, 'VE,IT', 'almuerzo,cena',
  '11352:1360,20081:600,01123:100,01001:100,02025:1,01032:100,13420:1000,11282:110,11124:70,11215:12,11143:40,04060:110,02011:1,14096:120,06008:480,11529:1000,02047:6',
  'Sofríe la cebolla, el ajo, la zanahoria y el céleri; retíralos y dora la carne en el mismo caldero.|Devuelve el sofrito con los clavos, el perejil y el vino; al evaporar suma el consomé y los tomates pelados y cocina tapado hasta que la carne esté blanda.|Cocina las papas con piel, pélalas, hazlas puré y únelas a la harina necesaria, los huevos, la mantequilla, sal y nuez moscada hasta una masa suelta.|Forma rollitos de 2 cm, corta trocitos, márcalos con el tenedor, hiérvelos hasta que floten y sirve con la salsa y parmesano. (Del kilo de harina se cuenta la que suele absorber la masa, unos 600 g.)',
  'cocina_gas=Caldero a fuego lento y olla grande para los gnocchi.|olla_presion=Carne 45 minutos.'),
R('VE215', 'Salsa de anchoas y ajo para vegetales', 'bagna cauda de los Andes', 'preparado', 6, 'VE,IT', 'salsa,snack',
  '04053:165,01145:84,15002:48,11215:30,18069:240',
  'Licúa o machaca en mortero el aceite de oliva, la mantequilla, las anchoas y el ajo con una pizca de sal.|Cocina a fuego lento 15 minutos removiendo con cuchara de madera (se separa un poco).|Sirve caliente con vegetales frescos o cocidos y rueditas de pan, o en paila de fondue. (Se cuenta media baguette; los vegetales van aparte.)',
  'cocina_gas=Olla de acero a fuego lento.'),
R('VE216', 'Caraotas blancas con salvia', 'frijoles a la toscana', 'preparado', 6, 'VE,IT', 'almuerzo,cena,guarnicion',
  '16050:900,04053:40,11215:10,02047:4',
  'Remoja las caraotas blancas grandes desde la noche anterior y descarta el agua.|Cocínalas con 8 tazas de agua, 4 o 5 hojas de salvia, granos de pimienta y los ajos sin pelar, a fuego lento 1 hora y media a 2 horas.|Sala, deja enfriar 1 hora en su agua, recalienta, cuela y aliña con aceite de oliva y pimienta recién molida. (2 tazas secas rinden unos 900 g cocidos; se cuentan 2 cucharadas de aceite y un chorrito más al servir.)',
  'cocina_gas=Olla grande a fuego lento.|olla_presion=Remojadas, 25 minutos.'),
R('VE217', 'Macarrones con pollo al puré de tomate', 'macarrones gratinados de la nonna', 'preparado', 6, 'VE,IT', 'almuerzo,cena',
  '20120:500,01032:250,04053:55,04060:55,01001:160,05094:700,11282:500,11215:12,14096:200,14106:200,+hongos porcini secos:100,02004:1,11547:180,02054:20,09195:40,02047:4',
  'Cocina los macarrones al dente, escúrrelos y mézclalos con la mitad de la mantequilla.|Sofríe la cebolla en la mezcla de aceites, suma el ajo, el resto de la mantequilla, el puré de tomate, los hongos remojados en el vino tinto con su vino y el laurel; espesa a fuego lento.|Suda el pollo frotado con sal y ajo en vino blanco, tapado, hasta que esté cocido; quítale piel y huesos, desmenúzalo y únelo a la salsa con alcaparras y aceitunas.|Mezcla con los macarrones, pon en un molde enmantequillado, cubre con parmesano y gratina. (El PDF dice «4 ½ kilo» de macarrones: se tomó medio kilo, acorde al resto.)',
  'horno_electrico=180 °C, 20 minutos.|horno_gas=Fuego moderado, 25 minutos.'),
R('VE218', 'Polenta sencilla', 'polenta de harina de maíz amarillo', 'preparado', 6, 'VE,IT', 'guarnicion,almuerzo',
  '20022:260,02047:5',
  'Hierve 6 tazas de agua con sal.|Echa la harina en lluvia batiendo siempre con batidor de varillas unos 30 minutos, hasta que espese.|Sírvela caliente con mantequilla, carne o pollo guisado o chorizos; la que sobra se corta en cuadrados y se fríe.',
  'cocina_gas=Olla de fondo grueso, batiendo.|microondas=De a 3 minutos tapada, batiendo entre tandas.'),
R('VE219', 'Huevos chimbos', 'yemas en almíbar al brandy', 'preparado', 10, 'VE', 'postre',
  '01125:36,19335:1300,14037:60',
  'Bate las yemas hasta que espesen y tomen color limón.|Cuécelas por cucharadas en moldecitos engrasados (o en un molde chato y luego en cubos) a baño de María hasta que endurezcan.|Haz un almíbar con 4 tazas de agua y 6 ½ tazas de azúcar y cocina en él las yemas hasta que estén esponjosas y el almíbar espese.|Fuera del fuego agrega el coñac o brandy y guarda en frasco esterilizado en la heladera. (El PDF dice 2 yemas para 6 ½ tazas de azúcar; se respetan las cantidades.)',
  'cocina_gas=Baño de María y olla para el almíbar.'),
R('VE220', 'Ponqué casero', 'ponqué de mantequilla (o de piña)', 'preparado', 14, 'VE', 'merienda,postre',
  '01001:300,19335:400,01123:300,20081:360,18369:10,01077:245,+esencia de vainilla:5',
  'Bate la mantequilla con el azúcar hasta que esté muy cremosa.|Agrega los huevos de a uno, batiendo después de cada uno.|Incorpora la harina cernida con el polvo de hornear en tres partes y luego la leche (o jugo de piña) y la vainilla.|Hornea en molde alargado enmantequillado y enharinado unos 45 minutos, hasta que el palillo salga limpio.',
  'horno_electrico=180 °C, 45 minutos.|horno_gas=Fuego moderado, 50 minutos.'),
R('VE221', 'Carite en escabeche', 'pescado frito en escabeche de Semana Santa', 'preparado', 12, 'VE', 'almuerzo,cena',
  '+carite:2160,20081:60,09152:30,02053:300,04060:300,19335:12,02054:20,11282:1000,11821:1650,02047:10',
  'Unta las ruedas de carite con sal, pimienta y limón, enharínalas y fríelas hasta dorar; ponlas en un frasco de boca ancha escaldado.|Sancocha las cebollas en un litro de vinagre y los pimentones pelados en otro; júntalos y hiérvelos con medio litro de aceite.|Agrega encurtidos en mostaza picados, el azúcar y las alcaparras, y más aceite y vinagre hasta cubrir el pescado.|Dura hasta un mes en la heladera; se sirve frío con ensalada de papas, zanahorias y vainitas. (Se cuenta la parte del aceite y del vinagre que queda en cada ración.)',
  'cocina_gas=Sartén para freír y olla para el escabeche.|horno_electrico=Pescado enharinado y aceitado a 200 °C, 15 minutos (menos aceite).'),
]
