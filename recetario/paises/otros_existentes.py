# Libro de recetas de PandarIA · recetas de Cuba, México, España y Brasil que ya estaban en la app.
# Ingredientes y gramos: los de ALIM_REC_RAW en www/index.html. Texto original de PandarIA.

RECETAS = [
{'id':'R22','pais':['CU'],'tipo':['almuerzo','cena'],
 'pasos':['Hierve la carne entera en agua con sal hasta que esté muy tierna (unas 2 horas) y desmenúzala en hebras.',
          'Sofríe en el aceite la cebolla, los ajíes y el ajo en tiras.',
          'Agrega el tomate, el comino y la carne; cocina 15 minutos a fuego bajo para que tome el sabor.'],
 'variantes':{
   'cocina_gas':'Carne en olla tapada a fuego bajo, 2 horas o más.',
   'olla_presion':'Carne en trozos grandes cubierta de agua: 40 a 45 minutos desde que suena la válvula.',
   'anafe':'Igual que a gas; con inducción, potencia baja (3) para el hervor largo.',
   'fogon':'Olla de hierro sobre leña: deja la carne hirviendo suave a un costado del fuego.'}},

{'id':'R23','pais':['CU'],'tipo':['almuerzo','cena'],
 'pasos':['Sofríe la cebolla, el ají y el ajo en el aceite.',
          'Agrega la carne molida y cocina hasta que pierda el color rosado, deshaciéndola.',
          'Suma el tomate, las aceitunas y las pasas, y cocina 10 a 15 minutos a fuego bajo.',
          'Se sirve con arroz blanco y plátano maduro frito.'],
 'variantes':{
   'cocina_gas':'Sartén honda a fuego medio y después bajo.',
   'anafe':'Igual; destapa al final si queda muy jugoso.',
   'microondas':'Para recalentar: 2 minutos por plato, tapado.'}},

{'id':'R24','pais':['CU'],'tipo':['almuerzo','cena'],
 'pasos':['Dora el pollo en el aceite y retíralo.',
          'Sofríe la cebolla y el ají, agrega el tomate y vuelve a poner el pollo.',
          'Suma las papas en trozos, las aceitunas, las pasas y agua hasta casi cubrir.',
          'Cocina tapado a fuego bajo 30 a 35 minutos, hasta que la papa esté tierna y la salsa espese.'],
 'variantes':{
   'cocina_gas':'Cazuela tapada a fuego bajo.',
   'olla_presion':'12 minutos desde que suena la válvula; luego destapa y reduce la salsa unos minutos.',
   'horno_electrico':'En fuente tapada con papel de aluminio, 180 °C, 50 minutos, y 10 minutos destapada.',
   'horno_gas':'Fuente tapada, 180 °C, 55 minutos; gira la fuente a la mitad.'}},

{'id':'R25','pais':['CU','US'],'tipo':['almuerzo','cena','snack'],
 'pasos':['Abre el pan a lo largo y unta mostaza.',
          'Arma con el cerdo asado en fetas, el jamón, el queso y los pepinillos.',
          'Unta el pan por fuera con manteca y presiónalo en una plancha caliente, 3 a 4 minutos por lado, hasta que el queso se derrita.'],
 'variantes':{
   'cocina_gas':'Sartén o plancha a fuego medio, con otra sartén pesada encima para prensarlo.',
   'anafe':'Igual que a gas; o en sandwichera eléctrica, 4 a 5 minutos.',
   'horno_electrico':'Envuelto en papel de aluminio con peso encima, 200 °C, 10 minutos.',
   'freidora_aire':'180 °C, 6 a 8 minutos, con una rejilla encima para que no se abra.'}},

{'id':'R26','pais':['CU','ES'],'tipo':['almuerzo','cena','snack'],
 'pasos':['Derrite la manteca, agrega la harina y cocina 1 minuto revolviendo.',
          'Suma la leche de a poco, sin dejar de revolver, hasta lograr una bechamel muy espesa; agrega el jamón picado y la sal.',
          'Enfría en la heladera al menos 2 horas.',
          'Forma las croquetas, pásalas por huevo y pan rallado, y fríelas en aceite caliente hasta dorar.'],
 'variantes':{
   'cocina_gas':'Fritas en aceite a 175 °C, 2 a 3 minutos.',
   'freidora_aire':'Rocíalas con aceite: 200 °C, 8 a 10 minutos. Llevan menos aceite que la ficha.',
   'horno_electrico':'200 °C, 15 minutos dándolas vuelta; congélalas 30 minutos antes para que no se abran. Menos aceite que la ficha.',
   'horno_gas':'200 °C, 18 minutos, girando la bandeja. Menos aceite que la ficha.'}},

{'id':'R27','pais':['MX'],'tipo':['desayuno','almuerzo'],
 'pasos':['Calienta la salsa roja en una sartén.',
          'Agrega los totopos y mezcla con cuidado, 1 a 2 minutos, para que se impregnen sin deshacerse.',
          'Sirve con crema, queso fresco desmoronado y cebolla en aros.'],
 'variantes':{
   'cocina_gas':'Sartén grande a fuego medio.',
   'anafe':'Igual; sirve enseguida para que no se ablanden.',
   'horno_electrico':'Totopos caseros: tortillas en triángulos con aerosol de aceite, 180 °C, 10 a 12 minutos (más secos que los de bolsa).'}},

{'id':'R28','pais':['MX'],'tipo':['salsa','snack'],
 'pasos':['Pisa la palta con un tenedor dejando algunos trozos.',
          'Agrega el tomate, la cebolla, el cilantro y el chile picados finos.',
          'Condimenta con jugo de lima y sal. Sirve enseguida o tapa con film en contacto para que no se oscurezca.'],
 'variantes':{'sin_coccion':'No lleva cocción; en molcajete queda con la textura tradicional.'}},

{'id':'R29','pais':['MX'],'tipo':['almuerzo','cena'],
 'pasos':['Corta el cerdo asado en tiras finas y dóralo en una plancha bien caliente.',
          'Asa la piña en rodajas hasta que se caramelice y córtala en trocitos.',
          'Calienta las tortillas y arma con el cerdo, la piña, la cebolla, el cilantro y la salsa.'],
 'variantes':{
   'cocina_gas':'Comal o sartén de hierro a fuego alto.',
   'anafe':'Plancha precalentada 5 minutos.',
   'parrilla':'Cerdo y piña directamente sobre brasa fuerte.',
   'horno_electrico':'Cerdo marinado en fuente, 200 °C, 25 minutos, y 3 minutos de grill para dorarlo.',
   'freidora_aire':'Tiras de cerdo a 200 °C, 8 minutos; piña a 200 °C, 6 minutos.'}},

{'id':'R30','pais':['MX'],'tipo':['desayuno'],
 'pasos':['Calienta las tortillas y los frijoles refritos.',
          'Fríe los huevos.',
          'Arma: tortilla, frijoles, huevo y salsa caliente por encima; termina con queso fresco.'],
 'variantes':{
   'cocina_gas':'Comal para las tortillas y sartén para los huevos.',
   'microondas':'Frijoles: 1 minuto tapados. Tortillas: envueltas en papel húmedo, 30 segundos.'}},

{'id':'R31','pais':['MX'],'tipo':['almuerzo','cena'],
 'pasos':['Sofríe la cebolla en tiras en el aceite.',
          'Licúa el tomate con el chile y agrégalo; cocina 5 minutos.',
          'Suma el pollo deshebrado y la sal y cocina 10 minutos, hasta que la salsa se absorba.',
          'Se sirve sobre tostadas o en tacos.'],
 'variantes':{
   'cocina_gas':'Sartén honda a fuego medio.',
   'olla_presion':'Para cocer el pollo antes: pechuga con agua y sal, 10 minutos desde que suena la válvula.',
   'microondas':'Para recalentar: 2 minutos tapada.'}},

{'id':'R32','pais':['ES'],'tipo':['almuerzo'],
 'pasos':['En la paellera con el aceite, dora el pollo en trozos y retíralo; saltea los camarones 1 minuto y retíralos.',
          'Sofríe el morrón y el tomate rallado.',
          'Agrega el arroz, la cúrcuma, la sal y el caldo caliente (el doble que de arroz); vuelve a poner el pollo y las arvejas.',
          'Cocina 18 minutos sin revolver; pon los camarones los últimos 5 minutos y deja reposar 5 minutos tapada con un paño.'],
 'variantes':{
   'cocina_gas':'En hornalla grande o quemador de paella; si la paellera es más grande que la hornalla, gírala cada pocos minutos.',
   'fogon':'Con leña es la forma tradicional: fuego fuerte al principio y brasa suave al final.',
   'anafe':'Mejor en sartén ancha que en paellera (la paellera no apoya bien); en inducción necesitas una apta.',
   'horno_electrico':'Tras echar el caldo y que hierva 5 minutos, termina en el horno a 200 °C, 12 a 15 minutos.',
   'horno_gas':'Igual: 5 minutos en la hornalla y 15 minutos a 200 °C en la rejilla baja.'}},

{'id':'R33','pais':['ES'],'tipo':['almuerzo','cena'],
 'pasos':['Remoja el pan en un poco de agua.',
          'Licúa el tomate, el pepino, el pimiento, la cebolla y el ajo con el pan escurrido.',
          'Con la licuadora en marcha agrega el aceite en hilo, luego el vinagre y la sal.',
          'Cuela si lo quieres fino y enfría al menos 2 horas.'],
 'variantes':{'sin_coccion':'No lleva cocción: solo licuadora y heladera.'}},

{'id':'R34','pais':['ES'],'tipo':['almuerzo'],
 'pasos':['Pon las alubias remojadas en una olla con agua fría, el chorizo y la morcilla.',
          'Lleva a hervor, espuma y baja el fuego al mínimo.',
          'Cocina 2 a 3 horas sin revolver (mueve la olla en círculos), agregando agua fría si hace falta para «asustarlas».',
          'Al final suma el pimentón y la sal y deja reposar.'],
 'variantes':{
   'cocina_gas':'Fuego mínimo, apenas un hervor; la olla destapada a medias.',
   'olla_presion':'Alubias remojadas: 30 a 35 minutos desde que suena la válvula; la morcilla se agrega al final para que no se rompa.',
   'fogon':'Tradicional en cocina de leña, al costado del fuego durante horas.',
   'anafe':'Potencia baja todo el tiempo; en vitrocerámica apaga 10 minutos antes del final y deja que termine con el calor acumulado.'}},

{'id':'R35','pais':['ES'],'tipo':['almuerzo','cena','guarnicion'],
 'pasos':['Pica todas las verduras en cubos del mismo tamaño.',
          'Sofríe la cebolla en el aceite y después los pimientos, 10 minutos.',
          'Suma la berenjena y el zapallito, y 10 minutos después el tomate.',
          'Cocina a fuego bajo 30 minutos más, hasta que quede como una salsa espesa.'],
 'variantes':{
   'cocina_gas':'Sartén honda o cazuela a fuego medio-bajo.',
   'horno_electrico':'Todo en fuente con el aceite, 200 °C, 40 a 45 minutos revolviendo dos veces.',
   'horno_gas':'200 °C, 45 a 50 minutos, revolviendo y girando la fuente.',
   'olla_presion':'Tras sofreír, 5 minutos a presión y luego reduce destapado.'}},

{'id':'R36','pais':['ES'],'tipo':['snack','guarnicion'],
 'pasos':['Fríe las papas en cubos hasta que estén doradas y crujientes.',
          'Para la salsa brava: calienta el tomate triturado con el pimentón, la salsa picante y el aceite, 5 minutos.',
          'Sirve las papas con la salsa brava y la mayonesa (o alioli) por encima.'],
 'variantes':{
   'cocina_gas':'Papas fritas en aceite a 170 °C y luego un minuto a 190 °C para que queden crujientes.',
   'freidora_aire':'Papas en cubos con 1 cucharada de aceite: 200 °C, 20 a 25 minutos sacudiendo. Tienen menos grasa que la ficha.',
   'horno_electrico':'200 °C, 35 minutos, dando vuelta a la mitad. Menos grasa que la ficha.',
   'horno_gas':'210 °C en la rejilla alta, 35 a 40 minutos. Menos grasa que la ficha.'}},

{'id':'R37','pais':['ES','MX'],'tipo':['merienda','desayuno','postre'],
 'pasos':['Hierve el agua con la sal y el azúcar.',
          'Agrega la harina de golpe y revuelve hasta tener una masa lisa que se despegue de la olla.',
          'Pon la masa en una manga con boquilla rizada.',
          'Fríe tiras en aceite caliente hasta dorar y espolvorea con azúcar.'],
 'variantes':{
   'cocina_gas':'Aceite a 180 °C; corta las tiras con tijera sobre el aceite.',
   'anafe':'Usa un termómetro: el anafe tarda en recuperar la temperatura entre tandas.',
   'freidora_aire':'Congela las tiras 20 minutos, rocía con aceite: 200 °C, 10 minutos. Quedan menos crujientes y con menos grasa.'}},

{'id':'R41','pais':['BR'],'tipo':['almuerzo','cena'],
 'pasos':['Sofríe el ajo y la cebolla en el aceite.',
          'Agrega el feijão cocido con su caldo y deja espesar 10 minutos, aplastando algunos granos.',
          'Sirve junto al arroz blanco.'],
 'variantes':{
   'olla_presion':'Feijão remojado: 25 a 30 minutos desde que suena la válvula; es la forma más común en Brasil.',
   'cocina_gas':'Sin presión, el feijão remojado tarda 1 hora y media a fuego bajo.',
   'microondas':'Para recalentar el plato: 2 minutos tapado.'}},
]
