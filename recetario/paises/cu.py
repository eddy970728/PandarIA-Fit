# Libro de recetas de PandarIA · Cuba. Texto original de PandarIA.

RECETAS = [
{'id':'CU01','nombre':'Congrí','sin':'moros y cristianos,arroz moro,arroz congrí','cat':'preparado','rac':6,'pais':['CU'],'tipo':['almuerzo','cena','guarnicion'],
 'ing':'20044:400,16015:400,10860:60,11282:100,11333:80,11215:10,02014:2,02004:1,04053:20,02047:6,14411:800',
 'pasos':['Dora la panceta en el aceite y sofríe la cebolla, el ají y el ajo.',
          'Agrega el comino, el laurel y los frijoles negros cocidos con su caldo (cuenta el caldo dentro del agua).',
          'Suma el arroz lavado, la sal y el agua; cuando hierva, baja el fuego al mínimo.',
          'Tapa y cocina 20 a 25 minutos sin destapar, hasta que el grano esté suelto.'],
 'variantes':{
   'cocina_gas':'Caldero de fondo grueso: fuego fuerte hasta que seque la superficie y luego mínimo, tapado.',
   'anafe':'Tras el hervor, potencia 2 o 3; en vitrocerámica apaga 5 minutos antes y deja que termine tapado.',
   'olla_presion':'Frijoles secos remojados: 25 minutos a presión; luego sigue la receta en la misma olla sin presión.',
   'fogon':'En caldero sobre leña, con brasa suave al final; la «raspa» del fondo es la parte más buscada.'}},

{'id':'CU02','nombre':'Frijoles negros dormidos','sin':'potaje de frijoles negros,frijoles negros cubanos','cat':'preparado','rac':6,'pais':['CU'],'tipo':['almuerzo','cena'],
 'ing':'16015:800,11282:100,11333:80,11215:10,04053:30,02014:2,02027:1,02053:15,19335:10,02047:6,14411:300',
 'pasos':['Haz un sofrito con el aceite, la cebolla, el ají y el ajo picados.',
          'Agrega los frijoles cocidos con su caldo, el comino, el orégano y el agua.',
          'Cocina a fuego bajo 30 minutos, aplastando algunos frijoles para espesar.',
          'Al final añade el vinagre, el azúcar y la sal. «Dormidos» quiere decir reposados: saben mejor al día siguiente.'],
 'variantes':{
   'olla_presion':'Frijoles secos remojados toda la noche: 30 a 35 minutos a presión; después el sofrito y 15 minutos sin presión.',
   'cocina_gas':'Sin presión, los frijoles secos remojados tardan 1 hora y media a 2 horas.',
   'fogon':'En olla de barro o hierro sobre leña, a fuego lento.',
   'anafe':'Potencia baja y revolviendo para que no se peguen.'}},

{'id':'CU03','nombre':'Arroz con pollo a la chorrera','sin':'arroz con pollo cubano,arroz amarillo con pollo','cat':'preparado','rac':6,'pais':['CU'],'tipo':['almuerzo','cena'],
 'ing':'20044:400,05098:500,11531:200,11282:100,11333:80,11305:100,14003:150,02043:2,04053:30,02047:6,14411:900',
 'pasos':['Dora las presas de pollo en el aceite y retíralas.',
          'Sofríe la cebolla y el ají; agrega el tomate y la cúrcuma (en lugar del bijol).',
          'Suma el arroz, la cerveza, el agua, la sal y el pollo.',
          'Cocina tapado a fuego bajo 20 a 25 minutos; debe quedar húmedo, «a la chorrera». Agrega las arvejas al final.'],
 'variantes':{
   'cocina_gas':'Caldero tapado a fuego bajo; añade un poco de agua caliente si se seca.',
   'olla_presion':'Tras sofreír, 6 minutos a presión con todo el líquido y abrir enseguida.',
   'horno_electrico':'Tras el hervor, cazuela tapada a 180 °C, 25 minutos.',
   'horno_gas':'Cazuela tapada a 180 °C en la rejilla del medio, 25 a 30 minutos.'}},

{'id':'CU04','nombre':'Yuca con mojo','sin':'yuca hervida con mojo,yuca con mojo criollo','cat':'preparado','rac':4,'pais':['CU'],'tipo':['almuerzo','cena','guarnicion'],
 'ing':'BR07:800,04053:60,11215:20,09206:40,09152:20,11282:60,02047:5',
 'pasos':['Hierve la yuca pelada en trozos en agua con sal hasta que se abra (25 a 30 minutos) y quítale la fibra del centro.',
          'Calienta el aceite y dora apenas el ajo machacado y la cebolla en aros.',
          'Fuera del fuego agrega el jugo de naranja y de limón (en vez de naranja agria).',
          'Baña la yuca con el mojo caliente.'],
 'variantes':{
   'cocina_gas':'Un truco cubano: cuando hierve, echa un vaso de agua fría para que la yuca «se abra».',
   'olla_presion':'12 a 15 minutos desde que suena la válvula.',
   'microondas':'Yuca congelada en trozos con agua, tapada, 10 a 12 minutos.',
   'fogon':'En olla sobre leña, igual que a gas.'}},

{'id':'CU05','nombre':'Mojo criollo','sin':'mojo,mojo cubano,mojo de ajo','cat':'condimento','rac':16,'pais':['CU'],'tipo':['salsa'],
 'ing':'04053:120,11215:40,09206:80,09152:40,11282:60,02014:2,02027:1,02047:6',
 'pasos':['Machaca el ajo con la sal hasta hacer una pasta.',
          'Mezcla con el comino, el orégano y la cebolla picada fina.',
          'Agrega los jugos de naranja y limón y, por último, el aceite caliente.',
          'Sirve sobre yuca, malanga o carnes; en la heladera dura unos días.'],
 'variantes':{'sin_coccion':'Sin cocción si prefieres el ajo crudo: solo mezcla todo.',
              'cocina_gas':'Aceite calentado en un jarrito 1 minuto antes de verterlo.',
              'microondas':'Aceite 40 segundos en taza resistente al calor.'}},

{'id':'CU06','nombre':'Lechón asado','sin':'cerdo asado,pierna de cerdo asada,puerco asado','cat':'preparado','rac':10,'pais':['CU'],'tipo':['almuerzo','cena'],
 'ing':'10011:1500,09206:150,09152:75,11215:40,11282:100,02014:3,02027:2,02047:15',
 'pasos':['Machaca el ajo con la sal, el comino y el orégano; mezcla con los jugos y la cebolla para hacer el adobo.',
          'Pincha la pierna y déjala en el adobo toda la noche en la heladera.',
          'Ásala tapada a fuego moderado y destápala al final para que la piel quede crujiente.',
          'Los gramos de la ficha son de carne ya asada, sin hueso.'],
 'variantes':{
   'horno_electrico':'Tapada con aluminio a 160 °C, 45 minutos por kilo; destapa, sube a 220 °C y dora 20 minutos.',
   'horno_gas':'Igual que el eléctrico; gira la fuente cada hora y rocía con el jugo.',
   'parrilla':'En caja china o parrilla tapada, a calor indirecto, 4 a 5 horas para una pierna grande.',
   'fogon':'En púa, girando sobre brasas: la forma tradicional de fiesta.',
   'olla_presion':'Carne en trozos con el adobo: 45 minutos; luego dora en horno o sartén.'}},

{'id':'CU07','nombre':'Bistec de palomilla','sin':'palomilla,bistec cubano','cat':'preparado','rac':4,'pais':['CU'],'tipo':['almuerzo','cena'],
 'ing':'23592:600,11282:150,09152:30,11215:10,04053:20,02047:5',
 'pasos':['Adoba los bistecs finos con el ajo, el jugo de limón y la sal, 30 minutos.',
          'Cocínalos en sartén muy caliente con un poco de aceite, 1 a 2 minutos por lado.',
          'Sofríe la cebolla en aros en la misma sartén y ponla encima.'],
 'variantes':{
   'cocina_gas':'Sartén de hierro a fuego máximo.',
   'anafe':'Plancha precalentada 5 minutos; no la llenes para que no baje la temperatura.',
   'parrilla':'Brasa fuerte, 1 minuto por lado.',
   'freidora_aire':'200 °C, 6 a 7 minutos; la cebolla aparte en sartén.'}},

{'id':'CU08','nombre':'Vaca frita','sin':'vaca frita cubana','cat':'preparado','rac':4,'pais':['CU'],'tipo':['almuerzo','cena'],
 'ing':'23602:500,11282:200,09152:40,11215:10,04053:30,02047:5',
 'pasos':['Hierve la carne hasta que esté tierna y desmenúzala en hebras gruesas.',
          'Mézclala con el ajo, el jugo de limón y la sal.',
          'Fríela en el aceite caliente, aplastándola, hasta que quede dorada y crujiente.',
          'Agrega la cebolla en aros y saltea 2 minutos.'],
 'variantes':{
   'olla_presion':'Carne en trozos grandes, 40 minutos a presión.',
   'cocina_gas':'Sartén de hierro bien caliente; fríe en tandas para que dore.',
   'freidora_aire':'Hebras con 1 cucharada de aceite, 200 °C, 8 a 10 minutos sacudiendo.'}},

{'id':'CU09','nombre':'Tamal en cazuela','sin':'tamal en cazuela cubano','cat':'preparado','rac':6,'pais':['CU'],'tipo':['almuerzo','cena'],
 'ing':'11168:600,20022:100,10061:300,11282:100,11333:80,11531:150,11215:10,04053:30,02047:6,14411:400',
 'pasos':['Licúa el maíz tierno con el agua y cuela si lo quieres más fino.',
          'Sofríe la cebolla, el ají, el ajo y el tomate; agrega el cerdo en cubitos.',
          'Suma el maíz licuado y la harina de maíz y cocina revolviendo sin parar hasta que espese y se despegue de la olla (25 a 30 minutos).'],
 'variantes':{
   'cocina_gas':'Fuego medio-bajo y cuchara de madera; salpica mucho al espesar.',
   'anafe':'Potencia media y después baja; revuelve siempre porque el fondo se pega.',
   'fogon':'En caldero sobre leña, la forma tradicional.'}},

{'id':'CU10','nombre':'Potaje de garbanzos','sin':'garbanzos cubanos,potaje de garbanzo','cat':'preparado','rac':6,'pais':['CU','ES'],'tipo':['almuerzo','cena'],
 'ing':'16057:600,07019:80,11367:300,11485:200,11282:100,11333:60,11531:150,04053:15,02047:6,14411:400',
 'pasos':['Dora el chorizo en rodajas y haz un sofrito con la cebolla, el ají y el tomate.',
          'Agrega los garbanzos cocidos, la papa y la calabaza en cubos, y el agua.',
          'Cocina 25 a 30 minutos a fuego bajo hasta que la calabaza se deshaga y espese.'],
 'variantes':{
   'olla_presion':'Garbanzos secos remojados: 25 minutos a presión; luego el resto, 5 minutos más.',
   'cocina_gas':'Olla tapada a fuego bajo.',
   'fogon':'En olla sobre leña, a fuego lento.'}},

{'id':'CU11','nombre':'Ensalada de aguacate','sin':'ensalada de palta,aguacate con cebolla','cat':'preparado','rac':4,'pais':['CU'],'tipo':['almuerzo','cena','guarnicion'],
 'ing':'09037:300,11282:60,04053:20,02053:10,02047:3',
 'pasos':['Corta el aguacate en lascas o cubos y la cebolla en aros finos.',
          'Aliña con aceite, vinagre y sal justo antes de servir.'],
 'variantes':{'sin_coccion':'No lleva cocción.'}},

{'id':'CU12','nombre':'Flan de leche cubano','sin':'flan cubano,flan de leche condensada','cat':'dulce','rac':8,'pais':['CU'],'tipo':['postre'],
 'ing':'01095:395,01214:350,01123:250,19335:150',
 'pasos':['Derrite el azúcar en la flanera hasta que tome color ámbar y cubre el fondo.',
          'Bate los huevos con la leche condensada y la evaporada y vierte en la flanera.',
          'Cocina a baño María hasta que al pinchar salga limpio.',
          'Enfría bien antes de desmoldar.'],
 'variantes':{
   'horno_electrico':'Baño María a 160 °C, 50 a 60 minutos.',
   'horno_gas':'Baño María a 160 °C, 60 minutos en la rejilla del medio.',
   'olla_presion':'Flanera tapada sobre rejilla con 2 tazas de agua: 15 a 20 minutos a presión.',
   'cocina_gas':'Flanera tapada dentro de una olla con agua, a fuego bajo, 45 minutos.',
   'fogon':'Igual que a gas, en olla sobre leña.'}},

{'id':'CU13','nombre':'Arroz con leche cubano','sin':'arroz con leche','cat':'dulce','rac':8,'pais':['CU'],'tipo':['postre','merienda'],
 'ing':'20044:200,01077:1000,19335:150,02010:2,02047:1',
 'pasos':['Cocina el arroz en un poco de agua con la sal y cáscara de limón, 10 minutos.',
          'Agrega la leche y cocina a fuego bajo revolviendo seguido, 30 a 40 minutos, hasta que esté cremoso.',
          'Suma el azúcar los últimos 5 minutos y sirve con canela.'],
 'variantes':{
   'cocina_gas':'Fuego mínimo y revolver a menudo: la leche se pega.',
   'anafe':'Potencia baja; con inducción usa olla de fondo grueso.',
   'olla_presion':'Arroz y leche, 12 minutos a presión y 10 de reposo; azúcar al final.'}},

{'id':'CU14','nombre':'Pudín de pan','sin':'pudín de pan cubano,budín de pan','cat':'dulce','rac':8,'pais':['CU','UY'],'tipo':['postre','merienda'],
 'ing':'18069:300,01077:500,01123:200,19335:150,09298:50,01001:30',
 'pasos':['Remoja el pan en la leche y desmenúzalo.',
          'Mezcla con los huevos, la mitad del azúcar, la manteca derretida y las pasas.',
          'Haz un caramelo con el resto del azúcar en el molde, vierte la mezcla y cocina a baño María.'],
 'variantes':{
   'horno_electrico':'Baño María a 170 °C, 50 a 60 minutos.',
   'horno_gas':'Baño María a 170 °C, 60 minutos.',
   'olla_presion':'Molde tapado sobre rejilla con agua: 25 minutos a presión.'}},

{'id':'CU15','nombre':'Batido de mamey','sin':'batido de mamey cubano','cat':'bebida','rac':1,'pais':['CU'],'tipo':['desayuno','merienda','bebida'],
 'ing':'09175:150,01077:200,19335:15',
 'pasos':['Licúa la pulpa de mamey con la leche fría y el azúcar (o con hielo).'],
 'variantes':{'sin_coccion':'No lleva cocción.'}},

{'id':'CU16','nombre':'Café cortadito','sin':'cortadito,café cubano con leche','cat':'bebida','rac':1,'pais':['CU'],'tipo':['desayuno','merienda','bebida'],
 'ing':'14210:30,19335:10,01077:60',
 'pasos':['Bate el azúcar con las primeras gotas del café hasta hacer una espumita.',
          'Agrega el resto del café y la leche caliente.'],
 'variantes':{'cocina_gas':'En cafetera italiana (moka) a fuego bajo.',
              'anafe':'Moka apta para tu anafe (para inducción, con base de acero).',
              'microondas':'Solo para calentar la leche: 30 a 40 segundos.'}},

{'id':'CU17','nombre':'Masas de cerdo fritas','sin':'masitas de cerdo,masas de puerco','cat':'preparado','rac':4,'pais':['CU'],'tipo':['almuerzo','cena'],
 'ing':'10061:800,09206:80,09152:40,11215:20,11282:80,04060:40,02047:8',
 'pasos':['Adoba los cubos de cerdo con el ajo, los jugos y la sal al menos 2 horas.',
          'Cocínalos tapados en su adobo a fuego bajo hasta que estén tiernos (unos 40 minutos).',
          'Escúrrelos y fríelos en el aceite hasta dorarlos. Sirve con la cebolla salteada.'],
 'variantes':{
   'cocina_gas':'Sartén honda; primero tapado a fuego bajo y luego destapado a fuego alto.',
   'olla_presion':'Cerdo con el adobo, 20 minutos a presión, y luego dorar.',
   'freidora_aire':'Tras cocinarlas en el adobo: 200 °C, 10 a 12 minutos. Menos aceite que la ficha.',
   'horno_electrico':'200 °C, 25 minutos, revolviendo a la mitad. Menos aceite que la ficha.'}},

{'id':'CU18','nombre':'Boniatillo','sin':'dulce de boniato,boniatillo cubano','cat':'dulce','rac':8,'pais':['CU'],'tipo':['postre'],
 'ing':'11508:600,19335:250,01125:40,02010:2',
 'pasos':['Pisa el boniato asado o hervido hasta hacer un puré fino.',
          'Haz un almíbar con el azúcar y un vaso de agua, 5 minutos.',
          'Mezcla el puré con el almíbar y cocina revolviendo hasta que espese.',
          'Fuera del fuego agrega las yemas y la canela.'],
 'variantes':{
   'cocina_gas':'Fuego bajo, revolviendo sin parar.',
   'horno_electrico':'Boniato entero a 200 °C, 45 a 60 minutos, para el puré.',
   'horno_gas':'Boniato entero a 200 °C, 1 hora.',
   'microondas':'Boniato pinchado, 8 a 10 minutos.',
   'olla_presion':'Boniato en trozos, 8 minutos.'}},

{'id':'CU19','nombre':'Papa rellena','sin':'papas rellenas,papa rellena cubana','cat':'preparado','rac':8,'pais':['CU'],'tipo':['almuerzo','cena','snack'],
 'ing':'11934:600,23575:250,01123:50,18079:60,04060:60',
 'pasos':['Toma una porción de puré firme, ahuécala y rellena con picadillo.',
          'Cierra formando una bola.',
          'Pásala por huevo batido y pan rallado y fríe en aceite caliente hasta dorar.'],
 'variantes':{
   'cocina_gas':'Aceite a 180 °C; fríe pocas por vez.',
   'freidora_aire':'Con aerosol de aceite, 200 °C, 12 a 15 minutos. Menos aceite que la ficha.',
   'horno_electrico':'200 °C, 20 minutos girándolas. Menos aceite que la ficha.'}},

{'id':'CU20','nombre':'Ajiaco criollo','sin':'ajiaco cubano','cat':'preparado','rac':8,'pais':['CU'],'tipo':['almuerzo','cena'],
 'ing':'23602:300,10061:200,11168:300,11519:300,11602:300,09277:300,11134:300,11485:300,11282:100,11531:150,02047:8',
 'pasos':['Hierve la carne de res en agua con sal 1 hora.',
          'Agrega el cerdo, el maíz en ruedas, la malanga, el ñame, la yuca y el plátano en trozos.',
          'Cocina 30 minutos y suma la calabaza y un sofrito de cebolla y tomate.',
          'Cocina hasta que la calabaza se deshaga y espese el caldo. La ficha cuenta lo sólido; el caldo es casi solo agua.'],
 'variantes':{
   'olla_presion':'Carnes 30 minutos a presión; luego las viandas 8 minutos más.',
   'fogon':'En caldero grande sobre leña, como se hace para muchos.',
   'cocina_gas':'Olla grande tapada a fuego bajo, 2 horas en total.'}},
]

INGREDIENTES_PAIS = {'CU': ['09447','09446','09277','09278','09175','09139','09315','09231','09226','09266','12104','11519','11602','11134','11507',
                            '36405','36407','16015','16033','10011','10061','07029','01022','18029','09143','18959','14037','14210','19334','01095','01214']}

PENDIENTES = {'CU': [
  'Naranja agria: no está en la base (se usa naranja + limón).',
  'Bijol o achiote: no está en la base (se usa cúrcuma para el color).',
  'Malanga hervida y puré de malanga: la base tiene malanga cruda; sirve para recetas, falta su versión cocida.',
  'Tasajo: la base tiene carne seca salada genérica; conviene revisar si coincide con el tasajo cubano antes de usarlo.',
  'Guarapo (jugo de caña), mojito y daiquirí: faltan caña de azúcar y hierbabuena fresca como bebida.',
  'Pastelitos de carne y tostones rellenos: pendientes para la próxima tanda.']}
