# Libro de recetas de PandarIA · Italia (cocina italiana en Uruguay), tanda 3: pastas rellenas, risotto y polentas.
# Fuente: «La cocina italiana en Uruguay», Embajada de Italia (2023). Solo datos; pasos redactados por PandarIA.
# No se incluyen por faltar cantidades clave: ravioles de estofado (sin medidas), risotto de calabacín (falta el arroz),
# filloas de berenjena (faltan las berenjenas) y berenjenas a la parmesana (lista incompleta en el PDF).
from _r import R

FUENTE = '«La cocina italiana en Uruguay», Embajada de Italia en Uruguay, cur. Cristina Dalla Vecchia (2023)'

RECETAS = [
R('IT24', 'Ravioles multicolores de carne y acelga', 'ravioles caseros verdes y rojos', 'preparado', 5, 'UY,IT', 'almuerzo,cena',
  '11147:400,23602:500,11821:225,11282:80,11457:20,20081:500,01123:350,01032:30,18079:30,04060:14,02027:1,02047:4',
  'Para la masa verde licúa 2 a 4 hojas de espinaca con 2 huevos; para la roja, un morrón rojo con 2 huevos; une cada una con la mitad de la harina.|Hierve la acelga, escúrrela bien y saltéala con la cebolla y el resto del morrón; agrega un huevo batido hasta que absorba el agua y el queso rallado.|Mezcla con la carne cocida picada, otro huevo, queso y pan rallado.|Estira fino, arma en raviolera enharinada con una masa de cada color, separa con ruedita y hierve. Sirve con tuco o manteca y queso. (Queso y pan rallado «a gusto»: se supusieron 30 g de cada uno.)',
  'cocina_gas=Olla grande con agua hirviendo con sal.'),
R('IT25', 'Risotto de zucchini', 'risotto con zapallitos', 'preparado', 4, 'IT,UY', 'almuerzo,cena',
  '04053:14,11282:110,11477:600,20044:280,01001:40,01032:40,02047:3',
  'Saltea la cebolla en láminas en aceite de oliva hasta que esté transparente y suma los zucchini en láminas finas.|Agrega el arroz y revuelve 5 minutos.|Incorpora 1 litro de caldo de verduras caliente de a poco, revolviendo, unos 14 minutos.|Termina con 2 cucharadas bien llenas de manteca y parmesano. Se puede perfumar con medio vaso de vino blanco. (Supuestos: 3 a 4 puños de arroz = 280 g; 40 g de parmesano.)',
  'cocina_gas=Sartén antiadherente u olla ancha a fuego medio, revolviendo.'),
R('IT26', 'Canelones de espinaca y ricota', 'cannelloni con bechamel', 'preparado', 4, 'IT', 'almuerzo,cena',
  '20081:200,01123:125,11457:300,01036:150,11215:3,04053:14,01032:50,01077:150,20081:10,01001:10,02025:1,02047:3',
  'Amasa la harina con 2 huevos hasta que esté suave y deja reposar 1 hora.|Dora un ajo en aceite, retíralo y cocina la espinaca picada 5 minutos hasta secar; enfría y mezcla con la ricota, medio huevo, sal, pimienta, nuez moscada y el parmesano.|Estira a 2 mm, corta rectángulos de 9 x 14 cm y blanquéalos 1 minuto.|Pon unos 100 g de relleno en cada uno, enrolla, cubre con bechamel y parmesano y hornea. (La bechamel no tiene receta en el libro: se calcularon 2 cucharadas por canelón.)',
  'horno_electrico=200 °C, 15 minutos y 220 °C, 5 más.|horno_gas=Fuego fuerte, 20 minutos.'),
R('IT27', 'Polenta con achicoria y quesos', 'polenta trentina con achicoria', 'preparado', 8, 'IT,UY', 'almuerzo,cena',
  '20022:1000,01001:200,11282:110,01032:200,01026:500,+achicoria:500,02047:10',
  'Pon a hervir 4 litros de agua con sal, la harina de maíz y la achicoria picada fina; cocina 25 minutos revolviendo siempre.|Agrega el queso tierno en cubitos y revuelve 10 minutos más.|Vuelca en una fuente, espolvorea el queso duro rallado y pimienta y riega con la manteca derretida con la cebolla dorada.',
  'cocina_gas=Olla grande de fondo grueso a fuego medio, revolviendo.'),
R('IT28', 'Polenta con espinaca y quesos', 'polenta con espinaca y ajo dorado', 'preparado', 8, 'IT,UY', 'almuerzo,cena',
  '20022:1000,01001:200,11215:25,01032:200,01026:500,11457:500,02047:10',
  'Pon a hervir 4 litros de agua con sal, la harina de maíz y la espinaca y revuelve al menos 15 minutos.|Derrite la manteca con el ajo hasta dorarlo y agrégala a la polenta.|Suma el queso tierno, sirve y espolvorea el queso estacionado rallado.',
  'cocina_gas=Olla grande de fondo grueso a fuego medio, revolviendo.'),
]
