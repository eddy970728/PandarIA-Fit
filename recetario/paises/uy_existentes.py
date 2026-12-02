# Libro de recetas de PandarIA · Uruguay (1/2)
# Recetas que ya estaban en la app (ALIM_REC_RAW): los ingredientes y gramos se leen de www/index.html.
# Aquí se añade país, tipo de comida, preparación casera y variantes por método de cocción.
# Texto original de PandarIA. Macros: los calcula scripts/recetario_build.py con la base USDA de la app.

RECETAS = [
{'id':'R01','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Corta la nalga en filetes finos (medio centímetro) y golpéalos para emparejarlos.',
          'Bate el huevo con la sal; pasa cada filete por el huevo y después por el pan rallado, apretando para que se pegue.',
          'Calienta el aceite en una sartén a fuego medio-alto (cuando una miga de pan chisporrotea, está listo).',
          'Fríe 2 a 3 minutos por lado hasta que estén doradas y escúrrelas sobre papel absorbente.'],
 'variantes':{
   'cocina_gas':'Es la forma clásica: sartén a fuego medio-alto. Si se doran muy rápido por fuera, baja un poco la llama.',
   'anafe':'En anafe eléctrico o vitrocerámica, precalienta la sartén 3 a 4 minutos antes de poner el aceite, porque tarda más en tomar temperatura y en bajarla.',
   'horno_electrico':'Ver «Milanesa al horno»: 200 °C, unos 20 minutos, dándolas vuelta a la mitad.',
   'horno_gas':'Ver «Milanesa al horno»: 200 °C en la rejilla del medio, 20 a 25 minutos; gira la bandeja a la mitad porque el calor sube de abajo.',
   'freidora_aire':'Rocía las milanesas con un poco de aceite y cocina a 200 °C de 10 a 12 minutos, dándolas vuelta a la mitad. Usa mucho menos aceite: anótala como «Milanesa al horno».'}},

{'id':'R02','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Abre la pechuga en filetes finos y aplánalos para que tengan el mismo grosor.',
          'Pásalos por huevo batido con sal y luego por pan rallado.',
          'Fríe en aceite caliente a fuego medio 3 a 4 minutos por lado: el pollo debe quedar blanco por dentro, sin partes rosadas.',
          'Escurre sobre papel absorbente.'],
 'variantes':{
   'cocina_gas':'Fuego medio (un poco menos que la de carne) para que el pollo se cocine por dentro antes de quemarse el empanado.',
   'anafe':'Precalienta bien la sartén; si usas inducción, la sartén debe ser apta (con base magnética).',
   'horno_electrico':'200 °C, 20 a 25 minutos, dándolas vuelta a la mitad, con un hilo de aceite. Usa menos aceite que la receta frita.',
   'horno_gas':'200 °C en la rejilla del medio, 25 minutos, girando la bandeja a la mitad. Usa menos aceite que la receta frita.',
   'freidora_aire':'200 °C, 12 a 14 minutos dando vuelta a la mitad, con aceite en aerosol. Usa mucho menos aceite que la receta frita.'}},

{'id':'R03','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Prepara las milanesas igual que las fritas: filetes finos, huevo batido con sal y pan rallado.',
          'Unta una bandeja con el aceite de oliva y acomoda las milanesas sin encimarlas.',
          'Hornea en horno precalentado hasta que estén doradas de los dos lados.'],
 'variantes':{
   'horno_electrico':'Precalienta a 200 °C. Cocina 10 minutos, dalas vuelta y 8 a 10 minutos más. Si tiene ventilador (convección), baja a 190 °C.',
   'horno_gas':'Precalienta a 200 °C (unos 10 minutos). Rejilla del medio, 12 minutos, dalas vuelta y gira la bandeja, y 10 minutos más.',
   'freidora_aire':'200 °C, 10 a 12 minutos en una sola capa, dando vuelta a la mitad.',
   'cocina_gas':'Sin horno: sartén antiadherente con unas gotas de aceite, tapada, a fuego medio, 4 minutos por lado.'}},

{'id':'R04','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Fríe las milanesas de carne como en la receta de milanesa frita y escúrrelas.',
          'Pásalas a una bandeja. Pon encima salsa de tomate, una feta de jamón y la mozzarella.',
          'Gratina hasta que el queso se derrita y burbujee.'],
 'variantes':{
   'horno_electrico':'Función grill o 220 °C arriba, 5 a 7 minutos.',
   'horno_gas':'220 °C en la rejilla alta, 8 a 10 minutos; si tiene gratinador, 4 a 5 minutos vigilando.',
   'freidora_aire':'180 °C, 4 a 5 minutos, solo para derretir el queso.',
   'cocina_gas':'Sin horno: en la sartén con tapa a fuego bajo 4 a 5 minutos, hasta que el queso se derrita.',
   'microondas':'Solo para derretir el queso: 1 minuto a potencia alta (el empanado se ablanda).'}},

{'id':'R05','pais':['UY'],'tipo':['almuerzo','cena'],
 'pasos':['Cocina el bife de lomo fino a la plancha o en sartén muy caliente, 1 a 2 minutos por lado.',
          'Fríe el huevo.',
          'En el mismo calor, pon encima del bife el jamón y la mozzarella hasta que se derrita.',
          'Arma el pan: mayonesa, lechuga, tomate, el bife con jamón y queso, y el huevo frito.'],
 'variantes':{
   'cocina_gas':'Plancha o sartén de hierro a fuego fuerte; tapa un minuto para derretir el queso.',
   'anafe':'Plancha bien precalentada (5 minutos); el bife fino se cocina igual de rápido.',
   'parrilla':'Bife a la parrilla con brasa fuerte, 1 a 2 minutos por lado; el queso se derrite encima con la tapa o dando vuelta un plato.',
   'freidora_aire':'No es lo ideal para un bife fino (se seca). Si la usas: 200 °C, 4 a 5 minutos.'}},

{'id':'R06','pais':['UY','AR'],'tipo':['almuerzo','cena','snack'],
 'pasos':['Cocina el chorizo a fuego medio, dándolo vuelta, hasta que esté dorado por fuera y sin partes rosadas por dentro (unos 20 a 25 minutos).',
          'Ábrelo al medio a lo largo (mariposa) y dóralo un minuto más del lado abierto.',
          'Calienta el pan, pon el chorizo y cúbrelo con chimichurri.'],
 'variantes':{
   'parrilla':'Brasa media, lejos del fuego fuerte, 25 a 30 minutos dándolo vuelta. Pincharlo hace que pierda jugo; no hace falta.',
   'cocina_gas':'Sartén o plancha a fuego medio-bajo y tapada los primeros 10 minutos, unos 20 minutos en total.',
   'horno_electrico':'200 °C, 25 minutos, dando vuelta a la mitad.',
   'horno_gas':'200 °C, 25 a 30 minutos, dando vuelta y girando la bandeja a la mitad.',
   'freidora_aire':'190 °C, 15 a 18 minutos, dando vuelta a la mitad; suelta mucha grasa al fondo.'}},

{'id':'R07','pais':['UY','AR'],'tipo':['salsa'],
 'pasos':['Pica muy fino el perejil y el ajo.',
          'Mézclalos en un frasco con el orégano, el ají molido y la sal.',
          'Agrega el vinagre y después el aceite; revuelve.',
          'Deja reposar al menos 1 hora antes de usar; en la heladera dura alrededor de una semana.'],
 'variantes':{
   'sin_coccion':'No lleva cocción: solo un cuchillo o una picadora (en la picadora, pulsos cortos para que no quede una pasta).'}},

{'id':'R08','pais':['UY','AR'],'tipo':['salsa'],
 'pasos':['Pica en cubitos el tomate, la cebolla y el morrón.',
          'Mezcla con el aceite, el vinagre y la sal.',
          'Deja reposar 20 minutos para que suelte jugo. Se sirve fría.'],
 'variantes':{'sin_coccion':'No lleva cocción.'}},

{'id':'R09','pais':['UY','AR','ES'],'tipo':['almuerzo','cena'],
 'pasos':['Corta las papas en láminas finas y la cebolla en tiras.',
          'Cocínalas en el aceite a fuego bajo, tapadas, 20 minutos, hasta que estén tiernas sin dorarse.',
          'Bate los huevos con sal, mezcla con las papas escurridas y deja reposar 5 minutos.',
          'Vuelve a la sartén a fuego medio-bajo, 5 minutos; da vuelta con un plato y cocina 3 a 5 minutos más.'],
 'variantes':{
   'cocina_gas':'La llama baja permite cuajarla pareja; usa una sartén de unos 24 cm.',
   'anafe':'En vitrocerámica el calor tarda en bajar: retira la sartén unos segundos si se dora demasiado.',
   'horno_electrico':'Sin darla vuelta: en molde aceitado, 180 °C, 20 a 25 minutos, hasta que el centro esté firme.',
   'horno_gas':'Molde aceitado, 180 °C en la rejilla del medio, 25 minutos.',
   'microondas':'Papas en láminas con 2 cucharadas de agua, tapadas, 8 a 10 minutos a potencia alta antes de mezclarlas con el huevo: así se ahorra casi todo el aceite (cambia los macros).',
   'freidora_aire':'Mezcla en un molde que entre en la canasta: 160 °C, 15 a 18 minutos.'}},

{'id':'R10','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Sofríe la cebolla y el morrón en el aceite, agrega la carne picada y cocínala hasta que pierda el color rosado.',
          'Suma las aceitunas picadas y sal.',
          'En una fuente: una capa de puré, la carne y otra capa de puré. Espolvorea el queso rallado.',
          'Gratina hasta que la superficie esté dorada.'],
 'variantes':{
   'horno_electrico':'200 °C, 20 a 25 minutos; los últimos 5 con grill.',
   'horno_gas':'200 °C en la rejilla del medio, 25 a 30 minutos; sube a la rejilla alta los últimos minutos para dorar.',
   'freidora_aire':'En fuente pequeña apta: 180 °C, 10 a 12 minutos (la carne y el puré ya están cocidos).',
   'microondas':'Para recalentar: 2 a 3 minutos por porción, tapado (no se dora).'}},

{'id':'R11','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Dora el chorizo en rodajas en el aceite y retíralo.',
          'En esa grasa sofríe la cebolla, el morrón y la zanahoria.',
          'Agrega el tomate, las lentejas, la papa en cubos, el chorizo y el caldo.',
          'Cocina a fuego bajo 25 a 30 minutos, hasta que la papa esté tierna y el guiso espeso.'],
 'variantes':{
   'cocina_gas':'Olla a fuego bajo, revolviendo de vez en cuando para que no se pegue.',
   'anafe':'Funciona igual; con inducción baja la potencia a 3 o 4 una vez que hierve.',
   'olla_presion':'Con lentejas secas remojadas: 10 a 12 minutos desde que suena la válvula. Con lentejas ya cocidas no hace falta presión.',
   'fogon':'En olla de hierro sobre fuego de leña, apartada de la llama directa una vez que hierve.'}},

{'id':'R12','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Hierve las papas con cáscara, pélalas y hazlas puré en caliente.',
          'Mezcla con el huevo, la sal y la harina de a poco, hasta lograr una masa que no se pegue.',
          'Haz cilindros, córtalos en trocitos y márcalos con un tenedor.',
          'Hiérvelos en agua con sal; están listos cuando suben (1 a 2 minutos). Sirve con el tuco caliente y queso rallado.'],
 'variantes':{
   'cocina_gas':'Hierve las papas y los ñoquis en olla grande a fuego fuerte.',
   'anafe':'Tapa la olla para que el agua vuelva a hervir rápido entre tanda y tanda.',
   'microondas':'Las papas pueden cocinarse enteras, pinchadas, 8 a 10 minutos a potencia alta: quedan más secas y piden menos harina.',
   'olla_presion':'Papas enteras con 1 taza de agua, 8 minutos desde que suena la válvula.'}},

{'id':'R13','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Forra un molde con la masa y pínchala con un tenedor.',
          'Bate los huevos con la crema y la sal.',
          'Reparte el jamón y el queso en cubos sobre la masa y cubre con la mezcla de huevo.',
          'Hornea hasta que el relleno esté firme y la masa dorada.'],
 'variantes':{
   'horno_electrico':'180 °C, 30 a 35 minutos, con calor arriba y abajo.',
   'horno_gas':'180 °C en la rejilla baja los primeros 15 minutos (para que la base se cocine) y luego en la del medio 20 minutos más.',
   'freidora_aire':'Molde pequeño: 160 °C, 20 a 25 minutos; tapa con papel de aluminio si se dora rápido.'}},

{'id':'R14','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Rehoga la cebolla en el aceite y suma la acelga cocida bien escurrida y picada.',
          'Fuera del fuego, mezcla con los huevos batidos, el queso rallado y la sal.',
          'Forra el molde con la masa, rellena y tapa con otra capa de masa (o deja la tarta abierta).',
          'Hornea hasta que esté dorada.'],
 'variantes':{
   'horno_electrico':'180 °C, 35 a 40 minutos.',
   'horno_gas':'180 °C, 40 minutos: empieza en la rejilla baja y termina en la del medio.',
   'freidora_aire':'Molde pequeño, 160 °C, 25 minutos.'}},

{'id':'R15','pais':['UY','AR'],'tipo':['almuerzo','cena','snack'],
 'pasos':['Corta el jamón y la mozzarella en cubitos.',
          'Pon una cucharada en el centro de cada tapa, cierra y haz el repulgue apretando el borde.',
          'Cocina hasta que estén doradas.'],
 'variantes':{
   'horno_electrico':'200 °C, 15 a 18 minutos. Pincelarlas con huevo les da brillo (suma un poco de proteína y grasa).',
   'horno_gas':'200 °C en la rejilla del medio, 18 a 20 minutos, girando la bandeja a la mitad.',
   'freidora_aire':'180 °C, 10 a 12 minutos, dando vuelta a la mitad.',
   'cocina_gas':'Fritas en aceite a 170 °C, 2 a 3 minutos por lado. Absorben aceite: suman unos 5 a 8 g de grasa por unidad respecto de la ficha.'}},

{'id':'R16','pais':['UY','AR'],'tipo':['almuerzo','cena','snack'],
 'pasos':['Sofríe la cebolla y el morrón en el aceite y agrega el pollo desmenuzado y la sal.',
          'Deja enfriar el relleno (caliente rompe la masa).',
          'Rellena las tapas, cierra con repulgue y cocina hasta que estén doradas.'],
 'variantes':{
   'horno_electrico':'200 °C, 15 a 18 minutos.',
   'horno_gas':'200 °C, 18 a 20 minutos, girando la bandeja a la mitad.',
   'freidora_aire':'180 °C, 10 a 12 minutos.',
   'cocina_gas':'Fritas: suman unos 5 a 8 g de grasa por unidad respecto de la ficha.'}},

{'id':'R17','pais':['UY','AR'],'tipo':['merienda','postre'],
 'pasos':['Bate la manteca con el azúcar hasta que esté cremosa y suma las yemas.',
          'Agrega la maicena y la harina tamizadas y forma una masa sin amasar de más.',
          'Estírala a medio centímetro, corta círculos y hornea hasta que estén apenas firmes, sin dorarse.',
          'Ya fríos, une de a dos con dulce de leche y pasa el borde por coco rallado.'],
 'variantes':{
   'horno_electrico':'170 °C, 10 a 12 minutos. Deben quedar blancos.',
   'horno_gas':'170 °C en la rejilla del medio, 12 a 14 minutos; con bandeja doble debajo si el piso quema.',
   'freidora_aire':'150 °C, 8 a 10 minutos, en tandas.'}},

{'id':'R18','pais':['UY','AR'],'tipo':['merienda','desayuno'],
 'pasos':['Mezcla la harina con la sal, la grasa derretida y el agua tibia hasta tener una masa lisa.',
          'Deja descansar 20 minutos tapada.',
          'Estira en discos finos y hazles un agujerito en el centro.',
          'Fríe en aceite caliente 1 minuto por lado, hasta que se inflen y doren.'],
 'variantes':{
   'cocina_gas':'Sartén honda con 2 dedos de aceite a fuego medio-alto.',
   'fogon':'Clásicas de día de lluvia: en olla de hierro sobre leña, con el mismo método.',
   'horno_electrico':'Versión horneada (no es la tradicional): 200 °C, 12 a 15 minutos. Tiene menos grasa que la ficha.',
   'freidora_aire':'Pincela con aceite: 190 °C, 6 a 8 minutos. Tiene menos grasa que la ficha.'}},

{'id':'R19','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Hierve el agua con la sal.',
          'Echa la harina de maíz en lluvia, revolviendo sin parar para que no se formen grumos.',
          'Cocina a fuego bajo revolviendo hasta que espese y se despegue de la olla (5 minutos la instantánea, 30 a 40 la tradicional).',
          'Sirve con el tuco caliente y el queso rallado.'],
 'variantes':{
   'cocina_gas':'Fuego bajo y cuchara de madera; salpica al hervir, cuidado.',
   'anafe':'Baja la potencia en cuanto espesa, porque el anafe guarda el calor.',
   'microondas':'Para 1 porción: 50 g de harina de maíz y 200 ml de agua en recipiente alto, 2 minutos, revolver, y 1 a 2 minutos más.'}},

{'id':'R20','pais':['UY','AR'],'tipo':['almuerzo','cena','snack'],
 'pasos':['Pon el provolone en una plancha o provoletera caliente.',
          'Cuando se dore abajo (2 a 3 minutos), dalo vuelta con una espátula.',
          'Espolvorea orégano y ají molido, rocía el aceite y sirve enseguida.'],
 'variantes':{
   'parrilla':'Sobre la parrilla en provoletera o en papel de aluminio, brasa media, 4 a 5 minutos.',
   'cocina_gas':'Sartén de hierro bien caliente, 2 a 3 minutos por lado.',
   'horno_electrico':'En una cazuela, 220 °C con grill, 8 a 10 minutos (no se da vuelta).',
   'horno_gas':'En cazuela, 220 °C en la rejilla alta, 10 minutos.',
   'freidora_aire':'En papel de horno, 200 °C, 5 a 6 minutos.'}},

{'id':'R21','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Lava y seca la lechuga; corta el tomate y la cebolla en rodajas finas.',
          'Condimenta con sal, aceite y vinagre justo antes de servir.'],
 'variantes':{'sin_coccion':'No lleva cocción.'}},

{'id':'R38','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Hierve las papas peladas en trozos, en agua con sal, hasta que se deshagan al pincharlas (unos 20 minutos).',
          'Escúrrelas y pisa en caliente con la manteca.',
          'Agrega la leche caliente de a poco hasta la textura que te guste.'],
 'variantes':{
   'cocina_gas':'Olla tapada a fuego medio.',
   'olla_presion':'Papas en trozos con 1 taza de agua, 5 a 6 minutos desde que suena la válvula.',
   'microondas':'Papas en cubos con 3 cucharadas de agua, tapadas, 10 a 12 minutos a potencia alta, revolviendo a la mitad.'}},

{'id':'R39','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Cocina el arroz (o usa arroz ya cocido).',
          'Fríe el huevo en una sartén.',
          'Sirve el arroz con el huevo encima y la salsa de tomate caliente.'],
 'variantes':{
   'cocina_gas':'Arroz: 1 parte de arroz y 2 de agua con sal, fuego bajo tapado 15 a 18 minutos.',
   'microondas':'Arroz: 1 parte de arroz y 2 de agua, 10 minutos a potencia alta y 5 a media, tapado con una ranura. El huevo: en taza aceitada, 40 a 60 segundos, pinchando la yema antes.',
   'freidora_aire':'Huevo en molde aceitado, 180 °C, 5 a 7 minutos.'}},

{'id':'R40','pais':['UY','AR'],'tipo':['almuerzo','cena'],
 'pasos':['Saca el bife de la heladera 20 minutos antes y sécalo con papel.',
          'Cocínalo en plancha o sartén muy caliente: 3 a 4 minutos por lado para jugoso (bife de 2 cm).',
          'Déjalo reposar 3 minutos y sala.',
          'Sirve con la lechuga y el tomate aliñados con aceite y sal.'],
 'variantes':{
   'parrilla':'Brasa fuerte, 4 a 5 minutos por lado; se da vuelta una sola vez.',
   'cocina_gas':'Sartén de hierro a fuego máximo.',
   'anafe':'Precalienta la plancha 5 minutos; con vitrocerámica no levantes la sartén para que no pierda calor.',
   'freidora_aire':'200 °C, 8 a 10 minutos dando vuelta a la mitad (queda menos dorado).',
   'horno_electrico':'Con grill, en la rejilla alta, 5 minutos por lado.'}},
]
