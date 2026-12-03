# Libro de recetas de PandarIA · Italia (cocina italiana en Uruguay), tanda 2: salsas y pastas.
# Fuente: «La cocina italiana en Uruguay», Embajada de Italia (2023). Solo datos; pasos redactados por PandarIA.
# No se incluyen: pesto genovés (en el PDF faltan las cantidades), lasaña uruguaya de carne y la lasaña
# con ragù sin medidas.
from _r import R

PASTA = 'cocina_gas=Olla grande con agua hirviendo con sal.|anafe=Olla tapada para que hierva antes.'

FUENTE = '«La cocina italiana en Uruguay», Embajada de Italia en Uruguay, cur. Cristina Dalla Vecchia (2023)'

RECETAS = [
R('IT12', 'Salsa de champiñones y jamón para capeletis', 'salsa crema con hongos y jamón', 'preparado', 4, 'IT,UY', 'salsa',
  '01001:100,11260:250,07029:200,01053:300',
  'Derrite la manteca, agrega los champiñones laminados y el jamón en daditos y cocina 5 minutos.|Suma la crema de leche sin dejar hervir.|Mezcla con capeletis o pasta recién cocida (rinde para 500 g de pasta). (El libro agrega 1 cucharadita de extracto de carne; aporta muy poco y no se cuenta.)',
  'cocina_gas=Sartén a fuego medio-bajo.'),
R('IT13', 'Pesto de perejil', 'salsa de perejil y ajo para pasta', 'preparado', 2, 'IT,UY', 'salsa',
  '11297:60,04053:54,11215:6,01032:10,12155:30,02047:1',
  'Pica muy fino el perejil y el ajo y únelos con el aceite (o procesa todo).|Si quieres, suma parmesano rallado y nueces.|Sirve sobre pasta seca con huevo duro picado por encima; no va con pasta rellena.',
  'sin_coccion=Sin cocción.'),
R('IT14', 'Tuco de carne de cocción lenta', 'salsa de carne picada con vino blanco', 'preparado', 8, 'IT,UY', 'salsa,almuerzo,cena',
  '11282:450,11143:120,11124:210,23562:1000,10220:100,14106:200,11547:735,11546:30,04053:41,02047:6',
  'Cocina la salsa de tomate con una taza de agua a fuego lento.|Aparte dora en aceite de oliva la cebolla, el apio y la zanahoria picados chiquitos.|Suma la carne y la salchicha desmenuzada, salpimienta y cocina hasta que se seque; agrega el vino y el extracto 3 minutos.|Incorpora de a poco la salsa de tomate y cocina lentamente unas 3 horas. (Aceite supuesto: 3 cucharadas; salchicha de 100 g.)',
  'cocina_gas=Cacerola a fuego mínimo, 3 horas.|olla_presion=45 minutos y luego reducir destapada.'),
R('IT15', 'Ragù a la boloñesa', 'ragù boloñés con leche', 'preparado', 4, 'IT', 'salsa,almuerzo,cena',
  '23562:300,10860:150,11124:50,11143:50,11282:50,11547:300,14096:100,01077:200,04053:41,02047:3',
  'Derrite la panceta picada fina en una cacerola de 20 cm, suma el aceite y las verduras picadas y deja que se ablanden.|Agrega la carne picada gruesa, dórala y moja con el vino hasta que evapore.|Suma el tomate, tapa y cocina a fuego lento unas 2 horas, con caldo si hace falta.|Agrega la leche para suavizar la acidez y salpimienta. Para pasta seca se le puede sumar media taza de crema (no se cuenta); con tagliatelle, no.',
  'cocina_gas=Cacerola tapada a fuego mínimo, 2 horas.|olla_presion=40 minutos y luego reducir.'),
R('IT16', 'Tuco de carne con panceta ahumada', 'salsa de carne picada uruguaya', 'preparado', 8, 'UY,IT', 'salsa,almuerzo,cena',
  '04060:41,11821:150,11282:400,11215:12,11124:100,23562:1000,10860:100,11547:735,02004:1,02027:1,02028:1,02047:6',
  'Rehoga en aceite con una hoja de laurel la cebolla, el morrón, la zanahoria y el ajo.|Suma la panceta ahumada y dórala; agrega la carne picada hasta que suelte el jugo.|Sala y agrega la pulpa de tomate con una taza de agua; cocina unos 30 minutos y condimenta con orégano y pimentón.|Variante: peceto mechado de 1,5 kg dorado y cocinado en la salsa 45 a 50 minutos. (Aceite y panceta supuestos: 3 cucharadas y 100 g.)',
  'cocina_gas=Cacerola a fuego medio-bajo.|olla_presion=15 minutos.'),
R('IT17', 'Pici caseros', 'pasta de harina y agua enrollada a mano', 'preparado', 5, 'IT', 'almuerzo,cena',
  '20081:500',
  'Haz una corona con la harina, agrega 300 g de agua caliente y une suavemente.|Estira la masa en láminas gruesas, corta tiras y enróllalas entre las palmas.|Córtalas en piezas de unos 10 cm, irregulares.|Cocínalas en abundante agua hirviendo con sal. (Ficha solo de la pasta: suma la salsa.)',
  PASTA),
R('IT18', 'Ñoquis de papa a la manteca', 'gnocchi de papa', 'preparado', 6, 'IT,UY', 'almuerzo,cena',
  '11352:1000,20081:300,01001:80,01123:100,02047:4',
  'Hierve las papas sin sal, hazlas puré con la manteca y la sal y deja enfriar.|Agrega los huevos (opcional) y une con la menor cantidad posible de harina hasta una masa lisa.|Forma cilindros del grosor de un dedo, corta trocitos de 2 cm y pásalos por un tenedor.|Cocina en agua hirviendo con sal 4 o 5 minutos, hasta que floten. Sirve con boloñesa, tuco o cuatro quesos.',
  PASTA),
R('IT19', 'Lasaña a la boloñesa', 'lasagna con ragù y bechamel', 'preparado', 8, 'IT', 'almuerzo,cena',
  '20081:300,01123:150,04053:5,01077:1030,20081:100,01001:100,02025:1,23562:300,10860:150,11124:50,11143:50,11282:50,11547:300,14096:100,01077:200,04053:41,01032:100,02047:6',
  'Amasa la harina con los huevos, reposa 1 hora, estira a 1 mm y corta rectángulos; hiérvelos 3 minutos y pásalos a agua fría con una cucharada de aceite.|Haz una bechamel: roux de manteca y harina dorado y la leche caliente con sal y nuez moscada, revolviendo hasta espesar.|Prepara un ragù boloñés (ver receta).|En un molde engrasado alterna ragù, bechamel y parmesano con capas de masa, 4 o 5 capas, terminando con ragù, bechamel y queso; hornea 30 minutos. (Supuestos: 100 g de manteca para la bechamel y 100 g de parmesano.)',
  'horno_electrico=180 °C, 30 minutos.|horno_gas=Fuego moderado, 35 minutos.'),
R('IT20', 'Maccheroni al ferretto', 'macarrones calabreses hechos a mano', 'preparado', 6, 'IT,UY', 'almuerzo,cena',
  '+sémola de trigo duro:1000,01123:150',
  'Mezcla la sémola con los huevos batidos y el agua necesaria hasta una masa ni dura ni blanda.|Estírala, corta tiras y enróllalas sobre una varilla fina de cantos cuadrados para formar el macarrón hueco.|Cocínalos en agua hirviendo con sal y sírvelos con salsa de tomate. En Uruguay se hacen con harina blanca y tuco de carne. (Ficha solo de la pasta.)',
  PASTA),
R('IT21', 'Cappelletti en caldo', 'capeletis rellenos de carnes en caldo', 'preparado', 4, 'IT', 'almuerzo,cena',
  '20081:300,01123:150,01032:150,10060:100,07008:100,+jamón crudo:100,05711:100,01001:20,01123:100,02025:1,02047:3',
  'Dora las carnes en trozos en la manteca, enfría y procésalas; suma el jamón y la mortadela, los huevos, sal, pimienta, nuez moscada y el queso.|Amasa la harina con 3 huevos 15 minutos y estira fino; corta cuadrados de 3 cm.|Pon relleno en cada uno, dobla en triángulo, une los bordes y forma los capeletis.|Cocínalos 5 minutos en 2 litros de caldo de carne hirviendo y sirve con parmesano. (El caldo casero colado aporta poco y no se cuenta.)',
  'cocina_gas=Olla con el caldo hirviendo.'),
R('IT22', 'Ravioles de espinaca y ricota', 'ravioli caseros', 'preparado', 4, 'IT,UY', 'almuerzo,cena',
  '20081:600,01123:250,11458:360,01036:370,01032:10,01123:100,04060:10,02047:3',
  'Mezcla la harina con los huevos hasta una masa suave, amasa, deja descansar 15 minutos y estira bien fino.|Saltea la espinaca cocida con la ricota, el queso, sal, pimienta y 2 huevos; enfría.|Corta círculos de 4 cm, rellena y cierra.|Hiérvelos hasta que suban y sirve con aceite de oliva y parmesano o con la salsa que prefieras. El relleno debe estar frío al armar.',
  PASTA),
R('IT23', 'Lasaña con ragù de hongos e higadillos', 'lasagna emiliana', 'preparado', 5, 'IT', 'almuerzo,cena',
  '20081:500,01123:250,23562:250,+hongos porcini secos:20,04053:27,+jamón crudo:50,11282:110,11124:70,11143:40,02025:1,11546:200,14096:200,01001:150,05028:100,01032:150,01001:50,20081:48,01077:1030,20081:8',
  'Amasa la harina con los huevos, estira, deja secar un poco, corta rectángulos de 5 cm, dales un hervor de a pocos y pásalos a agua fría; sécalos sobre un mantel.|Dora en aceite la cebolla, el apio, la zanahoria y mejorana; suma la carne y el jamón, una cucharada de harina, el vino, nuez moscada, el extracto, los higadillos cocidos y los hongos hidratados; cocina 2 horas a fuego bajo.|Haz una salsa blanca con 50 g de manteca, 6 cucharadas de harina y la leche caliente.|Arma capas de ragù, salsa blanca y parmesano y termina con ragù y trocitos de manteca; gratina. (Aceite supuesto: 2 cucharadas; la trufa del libro es opcional y no se cuenta.)',
  'horno_electrico=200 °C, 25 minutos.|horno_gas=Fuego fuerte, 30 minutos.'),
]
