# Libro de recetas de PandarIA · Uruguay (2/2): recetas nuevas.
# 'ing': id de la base de la app : gramos (en el estado que dice el nombre del ingrediente). Texto original de PandarIA.

RECETAS = [
{'id':'UY01','nombre':'Asado de tira a la parrilla','sin':'asado,tira de asado,costillar','cat':'preparado','rac':4,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'13826:800,02047:8',
 'pasos':['Saca la carne de la heladera 30 minutos antes.',
          'Sala con sal gruesa justo antes de cocinar.',
          'Cocina primero del lado del hueso a calor medio, 25 a 30 minutos, y da vuelta una sola vez: 10 a 15 minutos más.',
          'Deja reposar 5 minutos antes de cortar. Los gramos de la ficha son de carne ya asada, sin hueso.'],
 'variantes':{
   'parrilla':'La forma clásica: brasa media (aguantas la mano a la altura de la parrilla 5 a 6 segundos). Arrima brasa nueva al costado para mantener el calor.',
   'horno_electrico':'Fuente con rejilla, 200 °C, 40 a 50 minutos, dando vuelta a la mitad; 5 minutos de grill al final.',
   'horno_gas':'210 °C en la rejilla del medio, 45 a 55 minutos, dando vuelta a la mitad.',
   'cocina_gas':'Plancha de hierro a fuego medio-alto, tapado con papel de aluminio, 10 a 12 minutos por lado (tira fina).',
   'freidora_aire':'Tira cortada a la medida de la canasta: 200 °C, 18 a 22 minutos, dando vuelta a la mitad.'}},

{'id':'UY02','nombre':'Vacío a la parrilla','sin':'vacío asado,vacío,falda','cat':'preparado','rac':4,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'23654:800,02047:8',
 'pasos':['Pon el vacío con la grasa hacia abajo.',
          'Cocina lento a calor medio-bajo 50 a 60 minutos de ese lado, hasta que la grasa esté dorada.',
          'Da vuelta, sala y cocina 15 a 20 minutos más.',
          'Reposa 5 minutos y corta en contra de la fibra.'],
 'variantes':{
   'parrilla':'Brasa suave y paciencia: el vacío pide tiempo. Si la grasa gotea y hace llama, mueve la pieza.',
   'horno_electrico':'Envuelto en papel de aluminio, 180 °C, 1 hora; destapa, sube a 220 °C y dora 15 minutos.',
   'horno_gas':'Igual que el eléctrico, en la rejilla del medio; gira la fuente al destapar.',
   'olla_presion':'Para vacío desmenuzable (no asado): 35 minutos con 1 taza de agua; luego dorar en sartén.'}},

{'id':'UY03','nombre':'Puchero uruguayo','sin':'puchero,puchero criollo','cat':'preparado','rac':6,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'23602:600,07019:150,07005:100,11486:400,11168:300,11367:500,11507:300,11125:200,11109:200,02047:6',
 'pasos':['Hierve la carne en abundante agua con sal a fuego bajo, espumando, 1 hora y media.',
          'Agrega el chorizo, la papa, el boniato, la zanahoria y el zapallo en trozos grandes.',
          'A los 20 minutos suma el choclo, el repollo y la morcilla; cocina 15 minutos más.',
          'Sirve la carne y las verduras escurridas. El caldo se toma aparte (no está en la ficha).'],
 'variantes':{
   'cocina_gas':'Olla grande tapada a fuego bajo; el hervor debe ser suave para que la carne quede tierna.',
   'olla_presion':'Carne 35 minutos desde que suena la válvula; abre, agrega las verduras y 6 minutos más a presión. La morcilla, al final sin presión.',
   'fogon':'En olla de hierro sobre leña, la forma de campo: fuego parejo y pausado.',
   'anafe':'Potencia baja tras el hervor; con vitrocerámica tapa siempre para no perder calor.'}},

{'id':'UY04','nombre':'Buseca','sin':'busecca,mondongo con porotos,mondongo a la uruguaya','cat':'preparado','rac':6,'pais':['UY'],'tipo':['almuerzo','cena'],
 'ing':'23640:600,16050:400,07019:150,10860:80,11531:400,11282:150,11821:100,11125:150,11367:300,04053:30,02028:4,02047:6,14411:400',
 'pasos':['Hierve el mondongo limpio en agua con sal hasta que esté tierno (2 a 3 horas) y córtalo en tiritas.',
          'Dora la panceta y el chorizo en rodajas en el aceite; suma la cebolla, el morrón y la zanahoria.',
          'Agrega el tomate, el pimentón, el mondongo, la papa en cubos y el agua.',
          'Cocina 30 minutos a fuego bajo y suma los porotos los últimos 10 minutos.'],
 'variantes':{
   'olla_presion':'El mondongo se ablanda en 45 minutos a presión en lugar de 3 horas.',
   'cocina_gas':'Cazuela tapada a fuego bajo, revolviendo de vez en cuando.',
   'fogon':'Olla de hierro al costado del fuego; ideal para hacer cantidad.',
   'anafe':'Potencia baja; tapa para que no se reduzca de más.'}},

{'id':'UY05','nombre':'Guiso de arroz con carne','sin':'arroz con carne,guiso carrero,guiso de arroz','cat':'preparado','rac':6,'pais':['UY'],'tipo':['almuerzo','cena'],
 'ing':'23602:500,20044:400,11282:150,11821:100,11125:150,11531:300,04060:30,02028:3,02047:6,14411:1000',
 'pasos':['Dora la carne en cubos en el aceite (ya hervida o cocida antes) y retírala.',
          'Sofríe la cebolla, el morrón y la zanahoria; suma el tomate y el pimentón.',
          'Agrega el arroz, la carne, el agua caliente y la sal.',
          'Cocina tapado a fuego bajo 18 a 20 minutos, hasta que el arroz absorba el líquido.'],
 'variantes':{
   'cocina_gas':'Olla de fondo grueso, tapada, a fuego mínimo después del hervor.',
   'olla_presion':'La carne cruda en cubos se tiernea en 20 minutos a presión; después agrega el arroz y 4 minutos más.',
   'anafe':'Tras el hervor, potencia 3 y tapado; en vitrocerámica apaga 3 minutos antes.',
   'fogon':'Clásico de olla de campo: fuego suave y la olla tapada.'}},

{'id':'UY06','nombre':'Guiso de fideos con carne','sin':'guiso de fideos,fideos guisados','cat':'preparado','rac':6,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'23602:500,20120:400,11282:150,11821:100,11125:150,11367:300,11531:300,04060:30,02047:6,14411:900',
 'pasos':['Sofríe la carne en cubos (cocida) con la cebolla, el morrón y la zanahoria.',
          'Agrega el tomate, la papa en cubos y el agua; cocina 10 minutos.',
          'Suma los fideos (moñitas o tirabuzones) y cocina 10 a 12 minutos más, revolviendo para que no se peguen.'],
 'variantes':{
   'cocina_gas':'Olla a fuego medio-bajo; agrega agua caliente si se seca.',
   'olla_presion':'Carne cruda: 20 minutos a presión; luego destapa y cocina los fideos como siempre.',
   'anafe':'Igual que a gas.'}},

{'id':'UY07','nombre':'Fainá','sin':'faina,fainá de orilla','cat':'preparado','rac':8,'pais':['UY','AR'],'tipo':['almuerzo','cena','snack'],
 'ing':'16157:250,14411:400,04053:60,02047:5,02030:1',
 'pasos':['Mezcla la harina de garbanzo con el agua y la sal sin grumos y deja reposar al menos 1 hora.',
          'Calienta el horno al máximo con la fuente aceitada adentro.',
          'Vierte la mezcla en la fuente caliente (debe quedar fina, medio centímetro) y hornea hasta que esté dorada y con los bordes crocantes.',
          'Termina con pimienta. Se come sola o sobre la pizza.'],
 'variantes':{
   'horno_electrico':'250 °C (o el máximo), rejilla alta, 15 a 18 minutos; los últimos 3 con grill.',
   'horno_gas':'Al máximo en la rejilla baja los primeros 10 minutos (el calor viene de abajo y forma la base) y 5 minutos en la alta.',
   'cocina_gas':'En sartén de hierro aceitada y bien caliente, tapada, a fuego medio: 6 a 8 minutos de un lado y 3 del otro (queda más gruesa).',
   'freidora_aire':'En molde pequeño aceitado y precalentado, 200 °C, 12 a 15 minutos.'}},

{'id':'UY08','nombre':'Pizza uruguaya de mozzarella','sin':'pizza al tacho,pizza con muzzarella,muzza','cat':'preparado','rac':8,'pais':['UY'],'tipo':['almuerzo','cena','snack'],
 'ing':'20081:500,14411:300,18376:10,04053:30,02047:10,06931:300,01026:300',
 'pasos':['Mezcla la harina con la levadura, el agua tibia, el aceite y la sal; amasa 10 minutos.',
          'Deja levar tapada 1 hora, hasta que duplique.',
          'Estira en una asadera aceitada, cubre con la salsa y hornea la base 10 minutos.',
          'Agrega la mozzarella y vuelve al horno hasta que se derrita y dore.'],
 'variantes':{
   'horno_electrico':'Prepizza a 230 °C, 10 minutos; con queso, 6 a 8 minutos más.',
   'horno_gas':'Al máximo: prepizza 8 a 10 minutos en la rejilla baja, luego con queso 6 minutos en la alta.',
   'parrilla':'Pizza a la parrilla: prepizza directo sobre la parrilla con brasa media, queso encima y tapada con una lata o tapa, 8 minutos.',
   'cocina_gas':'Pizza en sartén: masa fina en sartén aceitada, tapada a fuego medio-bajo, 10 minutos.',
   'freidora_aire':'Masa del tamaño de la canasta: base 180 °C, 5 minutos; con salsa y queso 5 minutos más.'}},

{'id':'UY09','nombre':'Pascualina','sin':'torta pascualina,tarta pascualina','cat':'preparado','rac':8,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'18334:400,11148:700,01123:400,11282:150,01032:60,04053:20,02047:5,02025:1',
 'pasos':['Rehoga la cebolla en el aceite y mezcla con la acelga cocida, escurrida y picada; condimenta con sal y nuez moscada.',
          'Fuera del fuego suma 2 huevos batidos y el queso rallado.',
          'Forra el molde con una tapa de masa, pon el relleno, hazle 4 huecos y rompe un huevo entero en cada uno.',
          'Cubre con la otra tapa, cierra el borde con repulgue y hornea hasta dorar.'],
 'variantes':{
   'horno_electrico':'180 °C, 40 a 45 minutos.',
   'horno_gas':'180 °C: 20 minutos en la rejilla baja y 20 a 25 en la del medio, girando la tarta.',
   'freidora_aire':'Molde pequeño: 160 °C, 25 a 30 minutos; cubre con aluminio si se dora antes.'}},

{'id':'UY10','nombre':'Revuelto Gramajo','sin':'gramajo,revuelto','cat':'preparado','rac':4,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'11403:500,07029:200,01123:350,11282:150,11305:150,04060:30,02047:4',
 'pasos':['Prepara papas fritas en bastones finos (paja).',
          'Saltea la cebolla en el aceite y suma el jamón en tiritas y las arvejas.',
          'Agrega los huevos batidos con sal y revuelve a fuego bajo hasta que cuajen apenas.',
          'Fuera del fuego mezcla con las papas y sirve enseguida.'],
 'variantes':{
   'cocina_gas':'Sartén grande; el huevo a fuego bajo para que quede cremoso.',
   'anafe':'Retira la sartén del calor justo antes de que el huevo cuaje: el anafe sigue cocinando.',
   'freidora_aire':'Papas paja a 200 °C, 15 minutos sacudiendo, con muy poco aceite. Con estas papas tiene menos grasa que la ficha.'}},

{'id':'UY11','nombre':'Sándwich olímpico','sin':'olímpico,sandwich olimpico','cat':'preparado','rac':4,'pais':['UY'],'tipo':['almuerzo','cena','snack'],
 'ing':'18967:330,07029:200,01042:160,01129:200,11253:60,11529:200,04025:80,11821:60',
 'pasos':['Tuesta apenas el pan de molde (3 rebanadas por sándwich).',
          'Unta mayonesa. Primer piso: jamón, queso y lechuga.',
          'Segundo piso: tomate, huevo duro en rodajas y morrón.',
          'Cierra, presiona un poco y corta en triángulos.'],
 'variantes':{
   'sin_coccion':'Solo el huevo duro se cocina: 10 minutos desde que hierve el agua.',
   'microondas':'No cocines huevos con cáscara en el microondas: pueden explotar.'}},

{'id':'UY12','nombre':'Sándwich caliente','sin':'caliente,tostado de jamón y queso,tostado','cat':'preparado','rac':4,'pais':['UY'],'tipo':['merienda','desayuno','snack'],
 'ing':'18967:220,07029:160,01042:160,01001:30',
 'pasos':['Arma cada sándwich con dos rebanadas de pan, jamón y queso.',
          'Unta el pan por fuera con manteca.',
          'Tuesta hasta que el pan esté dorado y el queso derretido.'],
 'variantes':{
   'anafe':'En sandwichera o tostadora eléctrica, 4 a 5 minutos.',
   'cocina_gas':'En tostadora de hierro sobre la hornalla a fuego medio, 2 minutos por lado.',
   'horno_electrico':'Con grill, 3 minutos por lado.',
   'freidora_aire':'180 °C, 6 minutos, con algo de peso encima.'}},

{'id':'UY13','nombre':'Pasta a la caruso','sin':'salsa caruso,capeletis a la caruso,tallarines caruso','cat':'preparado','rac':4,'pais':['UY'],'tipo':['almuerzo','cena'],
 'ing':'20310:600,01053:300,07029:150,11261:200,01032:60,01001:20,02025:1',
 'pasos':['Saltea los champiñones en la manteca y agrega el jamón en tiritas.',
          'Suma la crema y la nuez moscada y cocina 3 a 4 minutos, hasta que espese.',
          'Agrega el queso rallado y mezcla con la pasta recién cocida. Los gramos de pasta de la ficha son ya hervida.'],
 'variantes':{
   'cocina_gas':'Salsa en sartén a fuego medio-bajo; la crema no debe hervir fuerte.',
   'anafe':'Igual; baja la potencia apenas hierve la crema.',
   'microondas':'Salsa en recipiente alto: 2 minutos, revolver, 1 minuto más.'}},

{'id':'UY14','nombre':'Lengua a la vinagreta','sin':'lengua vinagreta,lengua','cat':'preparado','rac':6,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'13340:800,11282:150,11821:100,11333:100,11297:30,04053:80,02053:40,01129:100,02047:5',
 'pasos':['Hierve la lengua en agua con sal 2 a 3 horas, hasta que esté tierna; pélala en caliente.',
          'Ya fría, córtala en rodajas finas.',
          'Pica fino la cebolla, los morrones, el perejil y el huevo duro; mezcla con el aceite, el vinagre y la sal.',
          'Cubre la lengua con la vinagreta y deja reposar en la heladera unas horas.'],
 'variantes':{
   'olla_presion':'50 a 60 minutos desde que suena la válvula.',
   'cocina_gas':'Olla tapada a fuego bajo 2 horas y media.',
   'fogon':'Hervor suave en olla de hierro, como en el campo.'}},

{'id':'UY15','nombre':'Ensalada rusa','sin':'ensaladilla rusa,ensalada olivier','cat':'preparado','rac':6,'pais':['UY','AR','ES'],'tipo':['almuerzo','cena','guarnicion'],
 'ing':'11367:600,11125:250,11305:200,01129:150,04025:150,02047:4',
 'pasos':['Hierve las papas y las zanahorias en cubos hasta que estén tiernas pero firmes.',
          'Enfríalas y mezcla con las arvejas y el huevo duro picado.',
          'Agrega la mayonesa y la sal y deja en la heladera hasta servir.'],
 'variantes':{
   'cocina_gas':'Papa y zanahoria en la misma olla: la zanahoria primero, 5 minutos antes.',
   'microondas':'Cubos de papa y zanahoria con 3 cucharadas de agua, tapados, 8 a 10 minutos.',
   'olla_presion':'Cubos grandes, 3 minutos desde que suena la válvula y abrir enseguida.'}},

{'id':'UY16','nombre':'Flan con dulce de leche','sin':'flan casero con dulce,flan mixto','cat':'dulce','rac':4,'pais':['UY','AR'],'tipo':['postre'],
 'ing':'19094:520,01225:120',
 'pasos':['Sirve cada porción de flan (unos 130 g) con 2 cucharadas de dulce de leche.',
          'Para hacer el flan en casa: carameliza azúcar en el molde, bate 5 huevos con 1 litro de leche y 150 g de azúcar, vierte y cocina a baño María hasta que esté firme.'],
 'variantes':{
   'horno_electrico':'Baño María a 160 °C, 50 a 60 minutos.',
   'horno_gas':'Baño María a 160 °C en la rejilla del medio, 60 minutos; vigila que el agua no hierva fuerte.',
   'cocina_gas':'Flanera tapada a baño María sobre la hornalla a fuego bajo, 40 a 45 minutos.',
   'olla_presion':'Flanera tapada con aluminio sobre rejilla y 2 tazas de agua: 15 minutos desde que suena la válvula.',
   'microondas':'Flan individual en taza: potencia media 3 a 4 minutos (queda menos liso).'}},

{'id':'UY17','nombre':'Postre chajá','sin':'chajá,torta chajá','cat':'dulce','rac':8,'pais':['UY'],'tipo':['postre'],
 'ing':'18133:500,01054:400,09241:300,01124:120,19335:150',
 'pasos':['Bate las claras a nieve y agrega el azúcar de a poco hasta tener un merengue firme.',
          'Hornea el merengue en montoncitos a temperatura muy baja hasta que esté seco, y desármalo en trozos.',
          'Arma capas: bizcochuelo humedecido con almíbar, crema chantilly, duraznos en trozos y merengue.',
          'Termina con crema y merengue por encima. Enfría 2 horas.'],
 'variantes':{
   'horno_electrico':'Merengue a 100 °C durante 1 hora y media, con la puerta apenas abierta al final.',
   'horno_gas':'Al mínimo (suele ser 120 a 140 °C) con una cuchara de madera trabando la puerta, 1 hora a 1 hora y cuarto.',
   'freidora_aire':'Merengues pequeños: 90 a 100 °C (si tu freidora baja tanto), 40 a 50 minutos.'}},

{'id':'UY18','nombre':'Garrapiñada','sin':'garrapiñadas,maní garrapiñado','cat':'snack','rac':10,'pais':['UY','AR'],'tipo':['snack'],
 'ing':'16087:300,19335:250',
 'pasos':['Pon el maní, el azúcar y medio vaso de agua en una sartén o cacerola.',
          'Cocina a fuego medio revolviendo siempre hasta que el agua se evapore y el azúcar se arene sobre el maní.',
          'Sigue revolviendo hasta que el azúcar se caramelice y el maní brille.',
          'Vuélcalo sobre una superficie aceitada y sepáralo enseguida. Cuidado: el caramelo quema.'],
 'variantes':{
   'cocina_gas':'Cacerola de fondo grueso, de preferencia de cobre o aluminio.',
   'anafe':'Funciona igual; retira la olla del anafe al caramelizar porque sigue calentando.',
   'fogon':'En el clásico carrito callejero se hace en paila de cobre sobre fuego.'}},

{'id':'UY19','nombre':'Milanesa de merluza','sin':'milanesa de pescado,pescado empanado','cat':'preparado','rac':4,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'15016:400,01123:50,18079:80,04060:40,02047:3',
 'pasos':['Seca bien los filetes de merluza con papel.',
          'Pásalos por huevo batido con sal y por pan rallado.',
          'Fríe en aceite caliente 2 a 3 minutos por lado y escurre.'],
 'variantes':{
   'cocina_gas':'Sartén a fuego medio-alto; la merluza se rompe fácil, dala vuelta con espátula.',
   'horno_electrico':'Bandeja aceitada, 200 °C, 15 a 18 minutos. Menos aceite que la ficha.',
   'horno_gas':'200 °C, 18 a 20 minutos girando la bandeja. Menos aceite que la ficha.',
   'freidora_aire':'200 °C, 10 a 12 minutos con aerosol de aceite. Mucho menos aceite que la ficha.'}},

{'id':'UY20','nombre':'Tallarines con tuco de carne','sin':'fideos con tuco,tallarines con salsa,fideos con estofado','cat':'preparado','rac':4,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'20121:800,23575:250,06931:300,11282:100,04053:20,01032:40',
 'pasos':['Sofríe la cebolla en el aceite y dora la carne picada.',
          'Agrega la salsa de tomate y cocina 20 minutos a fuego bajo.',
          'Sirve sobre los tallarines recién hervidos (los gramos de la ficha son de pasta cocida) con queso rallado.'],
 'variantes':{
   'cocina_gas':'Tuco en cacerola tapada a fuego mínimo; cuanto más tiempo, más rico.',
   'anafe':'Potencia baja y tapa entreabierta: salpica.',
   'olla_presion':'Tuco con carne en trozo (estofado): 30 minutos a presión.',
   'microondas':'Pasta para 1: 100 g de fideos cubiertos de agua con sal, 10 a 12 minutos en recipiente alto.'}},

{'id':'UY21','nombre':'Pollo al horno con papas','sin':'pollo con papas,pollo asado con papas','cat':'preparado','rac':4,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'05009:800,11674:800,04053:40,11282:150,02047:6,02036:2',
 'pasos':['Condimenta el pollo en presas con sal, romero y la mitad del aceite.',
          'Pon en una fuente con las papas en gajos y la cebolla, con el resto del aceite.',
          'Hornea hasta que el pollo esté dorado y su jugo salga transparente al pincharlo.',
          'Los gramos de la ficha son de pollo asado sin hueso y papa ya asada.'],
 'variantes':{
   'horno_electrico':'200 °C, 50 a 60 minutos, dando vuelta las presas a la mitad.',
   'horno_gas':'200 °C, 60 a 70 minutos en la rejilla del medio; gira la fuente a la mitad y sube a la rejilla alta al final para dorar.',
   'freidora_aire':'Presas a 190 °C, 25 minutos; papas aparte a 200 °C, 20 minutos.',
   'parrilla':'Pollo abierto (a la mariposa) a calor medio, 1 hora, primero del lado del hueso; papas envueltas en aluminio entre las brasas.',
   'olla_presion':'No dora: para pollo tierno con papas al vapor, 10 minutos, y luego 10 minutos de grill.'}},

{'id':'UY22','nombre':'Panqueques con dulce de leche','sin':'panqueque con dulce,crepes con dulce de leche','cat':'dulce','rac':4,'pais':['UY','AR'],'tipo':['merienda','postre'],
 'ing':'18293:320,01225:160',
 'pasos':['Para la masa: licúa 2 huevos, 250 ml de leche y 120 g de harina; reposa 15 minutos.',
          'Cocina panqueques finos en sartén apenas enmantecada, 1 minuto por lado.',
          'Unta con dulce de leche, enróllalos y sirve (2 por porción).'],
 'variantes':{
   'cocina_gas':'Sartén antiadherente de 20 cm a fuego medio.',
   'anafe':'Precalienta la sartén 3 minutos: el primer panqueque suele salir mal hasta que se estabiliza el calor.',
   'microondas':'Para calentar el dulce de leche y que se unte mejor: 15 a 20 segundos.'}},

{'id':'UY23','nombre':'Buñuelos de acelga','sin':'buñuelos de espinaca,buñuelos de verdura','cat':'preparado','rac':6,'pais':['UY','AR'],'tipo':['almuerzo','cena','snack'],
 'ing':'11148:400,20081:150,01123:100,01077:120,18369:8,04060:60,02047:4',
 'pasos':['Mezcla la harina, el polvo de hornear, los huevos y la leche hasta tener una pasta espesa.',
          'Agrega la acelga cocida, bien escurrida y picada, y la sal.',
          'Fríe cucharadas de la mezcla en aceite caliente hasta que se inflen y doren, dando vuelta una vez.',
          'Escurre sobre papel. La ficha cuenta el aceite que absorben.'],
 'variantes':{
   'cocina_gas':'Aceite a 170 °C; si se doran rápido y quedan crudos por dentro, baja la llama.',
   'horno_electrico':'Montoncitos en placa aceitada, 200 °C, 15 a 18 minutos dando vuelta. Menos aceite que la ficha.',
   'horno_gas':'200 °C, 18 a 20 minutos. Menos aceite que la ficha.',
   'freidora_aire':'Sobre papel perforado: 190 °C, 10 a 12 minutos. Menos aceite que la ficha.'}},

{'id':'UY24','nombre':'Chivito al plato','sin':'chivito canadiense al plato','cat':'preparado','rac':1,'pais':['UY'],'tipo':['almuerzo','cena'],
 'ing':'23600:150,07029:40,01042:40,01128:50,10860:20,11403:150,11367:80,11305:30,04025:25,11253:20,11529:50',
 'pasos':['Cocina el bife fino a la plancha muy caliente, 1 a 2 minutos por lado.',
          'Ponle encima el jamón y el queso hasta que se derrita; fríe el huevo y dora la panceta.',
          'Sirve con papas fritas, ensalada rusa (papa, arvejas y mayonesa) y lechuga con tomate.'],
 'variantes':{
   'cocina_gas':'Plancha de hierro a fuego fuerte.',
   'parrilla':'Bife sobre brasa fuerte; la panceta en la parrilla también.',
   'freidora_aire':'Las papas: 200 °C, 18 minutos con 1 cucharadita de aceite (menos grasa que la ficha).'}},

{'id':'UY25','nombre':'Bondiola al pan','sin':'sándwich de bondiola,bondiola en pan','cat':'preparado','rac':1,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'10071:120,18350:90,11282:40,04053:5',
 'pasos':['Corta la bondiola en bifes de 1 cm.',
          'Cocínala a la plancha o parrilla 4 a 5 minutos por lado, hasta que no quede rosada.',
          'Saltea la cebolla en el aceite y arma el pan con la bondiola y la cebolla.'],
 'variantes':{
   'parrilla':'Brasa media; la grasa de la bondiola la mantiene jugosa.',
   'cocina_gas':'Plancha de hierro a fuego medio-alto.',
   'horno_electrico':'Bondiola entera: 160 °C, 2 horas tapada, y 20 minutos a 220 °C destapada; luego en fetas.',
   'horno_gas':'Igual que el eléctrico; gira la fuente cada 40 minutos.',
   'freidora_aire':'Bifes de bondiola a 200 °C, 12 a 14 minutos, dando vuelta.'}},

{'id':'UY26','nombre':'Zapallitos rellenos','sin':'zapallitos rellenos de carne,calabacines rellenos','cat':'preparado','rac':4,'pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'ing':'11477:800,23575:300,11282:100,01032:40,01123:50,18079:30,04053:15,02047:4',
 'pasos':['Hierve los zapallitos enteros 5 minutos, córtalos al medio y vacíalos con una cuchara.',
          'Sofríe la cebolla, mezcla con la carne picada cocida, la pulpa picada del zapallito, el huevo y la sal.',
          'Rellena, cubre con pan rallado y queso rallado y gratina.'],
 'variantes':{
   'horno_electrico':'200 °C, 20 a 25 minutos.',
   'horno_gas':'200 °C, 25 minutos; los últimos 5 en la rejilla alta para gratinar.',
   'freidora_aire':'180 °C, 12 a 15 minutos.',
   'microondas':'Para precocinar los zapallitos en lugar de hervirlos: cortados, tapados, 4 a 5 minutos.'}},

{'id':'UY27','nombre':'Licuado de banana con leche','sin':'licuado de banana,batido de banana,banana con leche','cat':'bebida','rac':1,'pais':['UY','AR'],'tipo':['desayuno','merienda','bebida'],
 'ing':'01077:250,09040:120,19335:10',
 'pasos':['Licúa la leche fría con la banana en trozos y el azúcar hasta que esté espumoso.',
          'Se toma enseguida porque la banana se oscurece.'],
 'variantes':{'sin_coccion':'No lleva cocción; sin azúcar resta unas 40 kcal.'}},
]

# Ingredientes típicos de Uruguay que están en la base aunque no salgan en las recetas de arriba
INGREDIENTES_PAIS = {'UY': ['01225','11508','11485','13826','23654','23611','23610','07005','07019','01228','01022','01035','18155','18239','18350',
                            '15015','15100','15020','16050','16070','20022','56107000','11147','11134','09296','01095','14096','14003']}

PENDIENTES = {'UY': [
  'Yerba mate (para mate y tereré): no está en la base de alimentos.',
  'Matambre arrollado y matambre a la leche: falta el corte matambre en la base.',
  'Pastafrola, Martín Fierro y torta de membrillo: falta dulce de membrillo (la base tiene la fruta, no el dulce).',
  'Morcilla dulce: la base solo tiene morcilla salada.',
  'Medio y medio: falta el vino espumoso con vino blanco seco como bebida aparte.',
  'Tortas de fiambre y masas finas de confitería: recetas muy variables, mejor como «Mis recetas» del usuario.']}
