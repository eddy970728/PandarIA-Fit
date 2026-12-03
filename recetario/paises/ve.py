# Libro de recetas de PandarIA · Venezuela. Texto original de PandarIA.
# Nota: la base tiene «Harina de maíz» (USDA); la harina de maíz precocida para arepas tiene valores muy parecidos
# (unas 350 a 370 kcal por 100 g), por eso se usa esa. Revisar si se añade la precocida específica.

AREPA = '20022:300,14411:400,02047:6,04060:10'

RECETAS = [
{'id':'VE01','nombre':'Arepa reina pepiada','sin':'reina pepiada,arepa de pollo y aguacate','cat':'preparado','rac':6,'pais':['VE'],'tipo':['desayuno','almuerzo','cena'],
 'fuente':'Alimentos Polar (P.A.N.), recetario oficial «Día del celíaco 2025» (es.allofpan.com)',
 'ing':'+harina de maíz precocida:260,02047:6,05083:420,09037:150,04025:60,02046:5,11165:5',
 'pasos':['Mezcla 2 tazas de harina con 2 ½ tazas de agua y la sal hasta tener una masa suave; deja reposar 5 minutos.',
          'Forma 6 bolas, aplánalas en discos de 1,5 cm y cocínalas en budare aceitado hasta que suenen huecas al golpearlas.',
          'Para el relleno, pisa el aguacate con la mayonesa, la mostaza, sal y pimienta y mézclalo con el pollo desmechado (3 tazas ≈ 420 g); decora con cilantro.',
          'Abre las arepas y rellénalas.'],
 'variantes':{
   'cocina_gas':'Budare o sartén de hierro a fuego medio, 6 a 8 minutos por lado.',
   'anafe':'Plancha a potencia media; tapa los primeros minutos para que se cocinen por dentro.',
   'horno_electrico':'Doradas 3 minutos por lado en budare y luego 15 minutos a 200 °C para que se inflen.',
   'horno_gas':'Igual: budare y luego 15 a 18 minutos a 200 °C.',
   'freidora_aire':'Con aerosol de aceite, 200 °C, 15 a 18 minutos dando vuelta.',
   'parrilla':'Arepas sobre la parrilla a brasa media, 8 a 10 minutos por lado.'}},

{'id':'VE02','nombre':'Arepa dominó','sin':'dominó,arepa de caraotas con queso','cat':'preparado','rac':6,'pais':['VE'],'tipo':['desayuno','almuerzo','cena'],
 'ing':AREPA+',16015:300,01228:200',
 'pasos':['Prepara y asa las arepas como en la receta de reina pepiada.',
          'Rellénalas con las caraotas negras calientes y el queso blanco rallado (de ahí el nombre: negro y blanco).'],
 'variantes':{
   'cocina_gas':'Budare a fuego medio.',
   'freidora_aire':'Arepas a 200 °C, 15 a 18 minutos.',
   'microondas':'Para calentar las caraotas: 1 a 2 minutos tapadas.'}},

{'id':'VE03','nombre':'Pabellón criollo','sin':'pabellón,plato nacional de Venezuela','cat':'preparado','rac':6,'pais':['VE'],'tipo':['almuerzo','cena'],
 'ing':'20045:600,23602:500,11282:100,11821:80,11215:10,11531:150,04053:20,16015:600,09447:400,02047:8',
 'pasos':['Prepara la carne mechada: carne hervida y desmenuzada, guisada con el sofrito de cebolla, ají, ajo y tomate.',
          'Calienta las caraotas negras guisadas.',
          'Fríe las tajadas de plátano maduro.',
          'Sirve en el plato el arroz blanco, la carne, las caraotas y las tajadas.'],
 'variantes':{
   'olla_presion':'Carne en trozos 40 minutos; caraotas secas remojadas 30 minutos.',
   'cocina_gas':'Cada parte en su olla a fuego medio-bajo.',
   'freidora_aire':'Tajadas con aerosol de aceite, 200 °C, 10 a 12 minutos (menos grasa que la ficha).',
   'horno_electrico':'Tajadas a 200 °C, 20 minutos dando vuelta (menos grasa que la ficha).'}},

{'id':'VE04','nombre':'Carne mechada','sin':'carne desmechada venezolana','cat':'preparado','rac':5,'pais':['VE'],'tipo':['almuerzo','cena'],
 'ing':'23602:600,11282:120,11821:100,11333:80,11215:10,11531:200,04053:25,02014:2,02047:5',
 'pasos':['Hierve la falda en agua con sal hasta que esté muy tierna y desmenúzala.',
          'Haz un sofrito con cebolla, ajíes, ajo y tomate.',
          'Agrega la carne, el comino y un poco del caldo; cocina 15 minutos hasta que se seque.'],
 'variantes':{
   'olla_presion':'40 a 45 minutos a presión.',
   'cocina_gas':'Olla tapada a fuego bajo, 2 horas.',
   'fogon':'Olla de hierro sobre leña.'}},

{'id':'VE05','nombre':'Caraotas negras','sin':'caraotas,frijoles negros venezolanos','cat':'preparado','rac':6,'pais':['VE'],'tipo':['almuerzo','cena','guarnicion'],
 'ing':'16015:800,11282:100,11821:60,11215:10,02014:2,19334:15,04053:20,02047:6',
 'pasos':['Haz un sofrito con la cebolla, el ají y el ajo en el aceite.',
          'Agrega las caraotas cocidas con su caldo, el comino y el papelón (aquí, azúcar morena).',
          'Cocina 20 a 30 minutos a fuego bajo hasta que espesen.'],
 'variantes':{
   'olla_presion':'Caraotas secas remojadas: 30 minutos a presión.',
   'cocina_gas':'Sin presión, 1 hora y media a 2 horas desde secas.',
   'fogon':'En olla de barro sobre leña.'}},

{'id':'VE06','nombre':'Cachapa con queso','sin':'cachapa,cachapa de jojoto','cat':'preparado','rac':4,'pais':['VE'],'tipo':['desayuno','almuerzo','cena'],
 'ing':'11167:600,01077:100,19335:40,20022:60,01001:20,02047:3,01026:200',
 'pasos':['Licúa los granos de maíz tierno con la leche, el azúcar, la sal y la harina hasta tener una mezcla espesa.',
          'Vierte cucharones en budare enmantecado y cocina 3 a 4 minutos por lado.',
          'Sirve doblada con queso (el queso de mano aún no está en la base; aquí, mozzarella).'],
 'variantes':{
   'cocina_gas':'Budare o sartén antiadherente a fuego medio.',
   'anafe':'Plancha a potencia media.',
   'parrilla':'Sobre plancha encima de la parrilla.'}},

{'id':'VE07','nombre':'Tequeños','sin':'tequeño,palitos de queso','cat':'preparado','rac':30,'pais':['VE'],'tipo':['snack','merienda'],
 'ing':'20081:400,01001:60,01123:50,14411:100,19335:10,02047:5,01228:400,04060:80',
 'pasos':['Amasa la harina con la manteca, el huevo, el agua, el azúcar y la sal; reposa 30 minutos.',
          'Corta el queso blanco duro en bastones.',
          'Estira la masa fina, córtala en tiras y enróllalas en espiral alrededor de cada bastón, sellando bien.',
          'Fríelos en aceite caliente hasta dorar. La ficha cuenta el aceite absorbido.'],
 'variantes':{
   'cocina_gas':'Aceite a 180 °C, de 4 en 4.',
   'freidora_aire':'Con aerosol de aceite, 200 °C, 8 a 10 minutos. Menos grasa que la ficha.',
   'horno_electrico':'200 °C, 15 a 18 minutos. Menos grasa que la ficha.',
   'horno_gas':'200 °C, 18 a 20 minutos. Menos grasa que la ficha.'}},

{'id':'VE08','nombre':'Hallaca','sin':'hallacas,hallaca navideña','cat':'preparado','rac':20,'pais':['VE'],'tipo':['almuerzo','cena'],
 'ing':'20022:600,04002:100,23602:300,10061:300,05083:300,11282:200,11821:150,11246:100,11215:20,09195:80,09298:60,02054:30,14096:100,19334:30,02047:12,14411:900',
 'pasos':['Prepara el guiso el día antes: las tres carnes en cubitos con cebolla, ají, puerro, ajo, vino y papelón, cocidas hasta espesar.',
          'Haz la masa con la harina de maíz, el caldo, la manteca de cerdo (con onoto, que aún no está en la base) y la sal.',
          'Extiende la masa sobre hojas de plátano, pon el guiso, aceitunas, pasas y alcaparras, y cierra en paquete atado.',
          'Hierve las hallacas 1 hora. La hoja no se come.'],
 'variantes':{
   'cocina_gas':'Olla grande con agua hirviendo, a fuego medio.',
   'olla_presion':'20 a 25 minutos a presión, sin que toquen la válvula.',
   'fogon':'En paila sobre leña, como en las reuniones familiares de diciembre.'}},

{'id':'VE09','nombre':'Asado negro','sin':'asado negro caraqueño','cat':'preparado','rac':8,'pais':['VE'],'tipo':['almuerzo','cena'],
 'ing':'23602:1000,19334:100,11282:200,11215:15,06971:30,14096:150,04053:30,02047:8',
 'pasos':['Adoba la carne (muchacho redondo) con ajo, sal y salsa inglesa.',
          'Derrite el papelón en el aceite hasta que esté casi negro y dora la carne por todos lados.',
          'Agrega la cebolla, el vino y agua hasta la mitad de la carne; tapa y cocina a fuego bajo 2 horas y media.',
          'Corta en rodajas y sirve con su salsa espesa.'],
 'variantes':{
   'cocina_gas':'Caldero de hierro a fuego bajo.',
   'olla_presion':'Tras dorar, 50 minutos a presión y reducir la salsa.',
   'horno_electrico':'Olla tapada a 160 °C, 3 horas.',
   'horno_gas':'160 °C, 3 horas, girando la olla.'}},

{'id':'VE10','nombre':'Perico','sin':'huevos pericos,perico venezolano','cat':'preparado','rac':3,'pais':['VE'],'tipo':['desayuno'],
 'ing':'01123:300,11529:120,11282:60,11821:40,04060:15,02047:3',
 'pasos':['Sofríe la cebolla, el ají y el tomate picados en el aceite.',
          'Agrega los huevos batidos con sal y revuelve hasta cuajar.',
          'Se come con arepa.'],
 'variantes':{
   'cocina_gas':'Sartén a fuego medio.',
   'anafe':'Retira la sartén un poco antes.',
   'microondas':'En taza aceitada: 1 minuto, revolver, 30 a 40 segundos.'}},

{'id':'VE11','nombre':'Empanadas venezolanas de carne','sin':'empanadas de harina de maíz,empanada de carne molida','cat':'preparado','rac':12,'pais':['VE'],'tipo':['desayuno','snack'],
 'ing':'20022:500,14411:650,02047:8,19335:10,23575:300,11282:80,11821:60,04060:120',
 'pasos':['Haz la masa como la de arepa, con una pizca de azúcar para que doren.',
          'Estírala sobre un plástico, pon el relleno de carne guisada y dobla en media luna con ayuda del plástico.',
          'Corta el borde con un plato y fríe en aceite caliente hasta dorar. La ficha cuenta el aceite absorbido.'],
 'variantes':{
   'cocina_gas':'Aceite a 180 °C, de 2 en 2.',
   'freidora_aire':'Con aerosol de aceite, 200 °C, 12 a 15 minutos. Menos grasa que la ficha.',
   'horno_electrico':'200 °C, 20 minutos. Menos grasa que la ficha, pero quedan más secas.'}},

{'id':'VE12','nombre':'Cachitos de jamón','sin':'cachito,cachitos','cat':'cereal','rac':16,'pais':['VE'],'tipo':['desayuno','merienda'],
 'ing':'20081:500,01077:200,01001:80,19335:60,01123:50,18376:10,02047:8,07029:300',
 'pasos':['Amasa la harina con la leche tibia, la levadura, el azúcar, el huevo, la manteca y la sal; deja levar 1 hora.',
          'Estira en círculo y corta en triángulos.',
          'Pon jamón picado en la base de cada uno y enrolla hacia la punta, curvando los extremos.',
          'Deja levar 30 minutos más y hornea hasta dorar.'],
 'variantes':{
   'horno_electrico':'180 °C, 18 a 20 minutos.',
   'horno_gas':'180 °C, 20 a 22 minutos, girando la bandeja.',
   'freidora_aire':'160 °C, 10 a 12 minutos, en tandas.'}},

{'id':'VE13','nombre':'Quesillo','sin':'quesillo venezolano','cat':'dulce','rac':8,'pais':['VE'],'tipo':['postre'],
 'ing':'01095:395,01077:400,01123:250,19335:150',
 'pasos':['Haz un caramelo con el azúcar en la quesillera.',
          'Licúa la leche condensada, la leche y los huevos (con las cáscaras de huevo como medida, la forma de abuela) y vierte.',
          'Cocina a baño María tapado hasta que cuaje. A diferencia del flan, queda con agujeritos.'],
 'variantes':{
   'cocina_gas':'Quesillera tapada en baño María sobre la hornalla, 45 minutos a 1 hora.',
   'horno_electrico':'Baño María a 180 °C, 50 a 60 minutos.',
   'horno_gas':'Baño María a 180 °C, 1 hora.',
   'olla_presion':'Quesillera tapada sobre rejilla con agua: 20 minutos a presión.'}},

{'id':'VE14','nombre':'Majarete de coco','sin':'majarete','cat':'dulce','rac':10,'pais':['VE'],'tipo':['postre'],
 'fuente':'Fundación Bengoa y Farmacia SAAS, guía de orientación nutricional n.º 15 «Recetas de la abuela» (región Central).',
 'ing':'+harina de maíz precocida:250,12118:400,01077:490,01095:397,+papelón:250,02010:3,02047:1',
 'pasos':['Saca la leche de un coco licuando la pulpa rallada con agua tibia y luego fría, y cuela.',
          'Mezcla la harina de maíz con la leche y parte de la leche de coco y cocina a fuego bajo con sal y una rama de canela.',
          'Agrega el papelón rallado, el resto de la leche de coco y la leche condensada y revuelve unos 15 minutos hasta que espese.',
          'Vierte en un molde, enfría unas 3 horas y espolvorea canela. (Un coco ≈ 400 ml de leche de coco; «1 papelón» se toma como uno pequeño de 250 g.)'],
 'variantes':{'cocina_gas':'Fuego bajo, revolviendo sin parar.',
              'anafe':'Potencia baja; se pega rápido.',
              'microondas':'De a 1 minuto revolviendo, 8 a 10 minutos.'}},

{'id':'VE15','nombre':'Papelón con limón','sin':'papelón con limón venezolano','cat':'bebida','rac':5,'pais':['VE'],'tipo':['bebida'],
 'ing':'19334:120,09152:120,14411:1000',
 'pasos':['Disuelve el papelón (aquí, azúcar morena) en el agua.',
          'Agrega el jugo de limón y sirve con hielo.'],
 'variantes':{'sin_coccion':'Sin cocción; si el papelón es en bloque, rállalo o derrítelo en un poco de agua caliente.'}},

{'id':'VE16','nombre':'Sancocho de gallina','sin':'sancocho,sancocho venezolano','cat':'preparado','rac':8,'pais':['VE'],'tipo':['almuerzo'],
 'ing':'05009:800,11134:400,11602:300,09277:300,11168:300,11485:300,11282:100,11821:80,11165:15,02047:10',
 'pasos':['Hierve la gallina o el pollo en abundante agua con sal hasta que esté tierno (gallina: 2 horas).',
          'Agrega la yuca, el ñame, el plátano verde, el maíz en trozos y la cebolla con el ají.',
          'Cocina 30 minutos y suma la auyama; 10 minutos más.',
          'Termina con cilantro. La ficha cuenta lo sólido; el caldo es casi solo agua.'],
 'variantes':{
   'fogon':'En olla grande sobre leña a la orilla del río: así se hace el «sancocho de domingo».',
   'olla_presion':'Gallina 40 minutos a presión; luego las verduras 8 minutos.',
   'cocina_gas':'Olla grande tapada a fuego bajo.'}},
]

INGREDIENTES_PAIS = {'VE': ['36415','20022','16015','01228','09277','09447','09037','09139','09231','09175','11134','11602','11485','11167',
                            '05083','23602','19334','01095','12118','12104','36411','09143','18959','14037']}

PENDIENTES = {'VE': [
  'Queso de mano y queso guayanés: no están en la base (se usan mozzarella y queso fresco); el llanero duro y el cazón están en la base complementaria.']}
