# Libro de recetas de PandarIA · Italia (cocina italiana en Uruguay), tanda 6: dulces y masas fritas.
# Fuente: «La cocina italiana en Uruguay», Embajada de Italia (2023). Solo datos; pasos redactados por PandarIA.
# No se incluyen: cannoli (faltan las cantidades del relleno) y crostata (en el PDF faltan manteca y yemas).
# Frituras: se cuenta el aceite o grasa que absorben (unos 10 g por cada 100 g fritos).
from _r import R

HORNO = 'horno_electrico=Temperatura de la receta.|horno_gas=Misma temperatura, unos minutos más.'

FUENTE = '«La cocina italiana en Uruguay», Embajada de Italia en Uruguay, cur. Cristina Dalla Vecchia (2023)'

RECETAS = [
R('IT50', 'Pasta frola', 'pastafrola de membrillo', 'preparado', 12, 'UY,IT', 'merienda,postre',
  '20081:400,19335:200,01123:70,01001:200,+esencia de vainilla:5,02047:5,18369:10,+dulce de membrillo:500',
  'Haz un arenado con los secos y la manteca y une con el huevo, la yema y la vainilla; refrigera al menos 30 minutos.|Forra una tartera con la masa y cubre con el dulce (membrillo, de leche o de batata).|Cubre con tiras entrecruzadas y hornea hasta dorar. Ideal con mate. (El libro deja el dulce «a gusto»: se supusieron 500 g de membrillo.)',
  'horno_electrico=180 °C, 30 a 35 minutos.|horno_gas=Fuego moderado, 35 minutos.'),
R('IT51', 'Buñuelos de manzana', 'frittelle di mele', 'preparado', 4, 'IT,UY', 'postre,merienda',
  '09004:720,09152:20,01077:245,19335:30,20081:32,04060:80',
  'Pela las manzanas, quítales el corazón, córtalas en rodajas de 1 cm, rocíalas con limón y azúcar y deja reposar 1 hora.|Haz una pasta no muy espesa con la harina y la leche.|Pasa las rodajas por la pasta y fríelas en aceite bien caliente.|Espolvorea con azúcar y sirve tibias. (Azúcar «a gusto» supuesto: 30 g; aceite contado: el que absorben.)',
  'cocina_gas=Sartén con aceite caliente.|freidora_aire=Rociadas con aceite, 190 °C, 10 minutos (menos grasa).'),
R('IT52', 'Manzanas rebozadas con canela', 'frittelle maceradas con grapa', 'preparado', 4, 'IT,UY', 'postre,merienda',
  '09004:360,09152:40,19335:32,20081:60,01123:50,01077:120,01001:14,02010:2,04060:50,19336:32',
  'Pela las manzanas en rodajas, báñalas con el jugo de limón, el azúcar y una cucharada de grapa o vino blanco y deja macerar 30 minutos.|Bate la harina, el huevo, la leche, la manteca derretida, azúcar avainillado y canela hasta una mezcla no muy espesa.|Pasa la manzana por la mezcla y dórala en aceite bien caliente.|Sirve tibia con azúcar impalpable y canela. (El licor se evapora y no se cuenta.)',
  'cocina_gas=Sartén con aceite caliente.|freidora_aire=190 °C, 10 minutos.'),
R('IT53', 'Zabaione', 'sambayón al Marsala', 'preparado', 4, 'IT,UY', 'postre',
  '01125:80,19335:80,+vino oporto:70',
  'Bate las yemas con batidor y agrega el azúcar en lluvia sin dejar de batir.|Suma el Marsala seco.|Cocina a baño de María batiendo siempre 8 a 10 minutos, hasta que triplique su volumen.|Sirve en copas. (Se usa vino dulce tipo oporto como referencia de composición del Marsala.)',
  'cocina_gas=Baño de María a fuego bajo.'),
R('IT54', 'Isla flotante', 'merengue al baño de María con caramelo', 'preparado', 10, 'IT,UY', 'postre',
  '01124:230,18369:5,19335:250,19335:200,02053:15',
  'Haz un caramelo con una taza de azúcar y una cucharada de vinagre o limón y cubre el fondo y las paredes de un molde de chimenea; deja enfriar.|Bate las 7 claras a nieve con el crémor, el polvo de hornear y las 21 cucharadas de azúcar.|Vierte en el molde y cocina a baño de María 45 a 50 minutos a temperatura moderada; deja enfriar dentro del horno.|Desmolda y sirve con sambayón.',
  'horno_electrico=170 °C a baño de María, 45 a 50 minutos.|horno_gas=Fuego moderado a baño de María.'),
R('IT55', 'Salame de chocolate con amaretti', 'salchichón dulce de bizcochos y almendras', 'preparado', 12, 'IT', 'postre,merienda',
  '+vainillas (bizcochos savoiardi):200,+amaretti:200,01001:100,19336:100,01125:40,14209:30,19165:14,12061:100',
  'Tritura las vainillas y los amaretti y rocíalos con una medida de cognac o grapa.|Bate las yemas con el azúcar impalpable y el café hasta que esté espumoso; suma la manteca pomada, los bizcochos, el cacao y las almendras picadas.|Forma un salchichón, envuélvelo en film y refrigera al menos 2 horas.|Pásalo por azúcar impalpable y sirve en rodajas. (Las yemas van crudas: usa huevos frescos o pasteurizados. El licor no se cuenta.)',
  'sin_coccion=Solo heladera.'),
R('IT56', 'Salame de chocolate uruguayo', 'salchichón de galletitas con dulce de leche', 'preparado', 10, 'UY,IT', 'postre,merienda',
  '01001:84,19165:42,01225:75,+galletitas María:200,+esencia de vainilla:5',
  'Bate la manteca y agrega el cacao amargo y el dulce de leche.|Suma las galletitas María partidas y la vainilla.|Forma un salchichón, átalo con hilo y pásalo por azúcar impalpable para imitar el embutido; refrigera y corta en rodajas.',
  'sin_coccion=Solo heladera.'),
R('IT57', 'Tiramisù', 'tiramisú con mascarpone', 'preparado', 8, 'IT', 'postre',
  '01123:250,19335:20,+mascarpone:500,19165:10,+vainillas (bizcochos savoiardi):300',
  'Bate las yemas con el azúcar hasta que estén espumosas y suma el mascarpone (5 minutos fuera de la heladera).|Bate las claras a nieve e incorpóralas con movimientos envolventes; puedes sumar 2 cucharaditas de grapa.|Remoja rápido las galletas en café frío sin azúcar y arma capas de galletas y crema en una fuente de 20 x 20 cm.|Refrigera 3 horas y espolvorea cacao amargo. (Lleva huevo crudo: usa huevos frescos o pasteurizados.)',
  'sin_coccion=Solo heladera.'),
R('IT58', 'Tiramisù con queso crema', 'tiramisú uruguayo', 'preparado', 6, 'UY,IT', 'postre',
  '01125:80,19335:50,01017:500,+vainillas (bizcochos savoiardi):225,19165:10',
  'Bate las yemas hasta que espesen y suma el azúcar.|Bate el queso crema (o mascarpone o ricota espesa) e intégralo con las yemas.|Moja rápido las vainillas en café fuerte frío con un vasito de amaretto.|Alterna crema y vainillas en un molde alto, terminando con crema; refrigera hasta que esté firme y espolvorea cacao. (Lleva yemas crudas; el licor no se cuenta.)',
  'sin_coccion=Solo heladera.'),
R('IT59', 'Torta de ricota con crema pastelera', 'crostata di ricotta', 'preparado', 12, 'IT,UY', 'postre,merienda',
  '01001:200,19335:150,02047:3,01123:100,+esencia de vainilla:15,20081:400,18369:5,01036:600,01077:250,01125:40,19335:60,20027:25,01124:66,19335:100,01123:25',
  'Bate la manteca con el azúcar y la sal, suma los huevos, la ralladura y la vainilla y une con la harina y el polvo de hornear sin amasar; refrigera.|Prepara una crema pastelera (leche, yemas, azúcar y almidón) y tamízala con la ricota; agrega el azúcar, la ralladura y las 2 claras sin batir.|Forra un molde de 20 x 30 cm con 2/3 de la masa, rellena, tapa con el resto, pincha y pinta con huevo.|Hornea 40 a 45 minutos; enfría, da vuelta y espolvorea con impalpable. (La crema pastelera se calcula casera con 300 g.)',
  'horno_electrico=170 °C, 40 a 45 minutos.|horno_gas=Fuego moderado-bajo, 45 minutos.'),
R('IT60', 'Torta de ricota sencilla', 'pastafrola de ricota', 'preparado', 10, 'UY,IT', 'postre,merienda',
  '20081:240,19335:100,01123:100,01001:100,18369:10,01036:500,19335:100,01123:100',
  'Cremas la manteca con el azúcar, suma los huevos, la vainilla y la ralladura de limón y une con la harina, la sal y el polvo de hornear; refrigera.|Bate la ricota con la ralladura, los huevos y el azúcar.|Forra una tartera con la parte más grande de la masa, rellena, tapa y sella.|Hornea unos 25 minutos; enfría antes de desmoldar y espolvorea mucha azúcar impalpable. Se le suelen sumar pasas.',
  'horno_electrico=180 °C, 25 a 30 minutos.|horno_gas=Fuego moderado, 30 minutos.'),
R('IT61', 'Masa leudada frita', 'pasta fritta con levadura y grasa', 'preparado', 8, 'IT,UY', 'merienda,snack',
  '20081:500,04002:60,18376:13,02047:5,04060:80',
  'Disuelve la levadura en 250 g de agua tibia y únela a la harina con la grasa y la sal.|Amasa, deja leudar y estira.|Corta las piezas y fríelas en aceite caliente. (El libro no trae el título legible: es una masa frita leudada; aceite contado: el que absorbe.)',
  'cocina_gas=Sartén honda con aceite caliente.|freidora_aire=Pinceladas con aceite, 180 °C, 8 a 10 minutos.'),
R('IT62', 'Tortas fritas', 'tortas fritas con grasa', 'preparado', 6, 'UY', 'merienda,snack',
  '20081:240,02047:3,04002:50,04002:30',
  'Mezcla la harina con la sal, un poco de agua tibia y la grasa hasta formar la masa.|Estírala y córtala redonda o cuadrada con un agujerito en el centro.|Fríelas en grasa de cerdo o aceite bien caliente. (El libro dice «½ cucharadita de agua tibia», seguro una errata: se agrega la necesaria. Se cuenta la grasa que absorben al freír.)',
  'cocina_gas=Sartén con grasa o aceite caliente.|freidora_aire=Pinceladas con aceite, 190 °C, 8 minutos (más livianas).|horno_electrico=Pinchadas, 200 °C, 15 minutos.'),
]
