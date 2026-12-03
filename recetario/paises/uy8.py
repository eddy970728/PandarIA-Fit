# Libro de recetas de PandarIA · Uruguay (tanda 8). Fuente:
#  · «Las recetas de Ana Durán», folletos de Ana Durán con el Instituto Nacional de Carnes (INAC).
# Solo se toman datos (ingredientes, cantidades, método); los pasos están redactados por PandarIA.
# El folleto está escaneado (se pasó a texto con OCR). Pesos de piezas: costillita o chuleta de cerdo 200 g sin hueso,
# patita de pollo 80 g sin piel ni hueso, muslo con piel 110 g sin hueso.
from _r import R

FUENTE = '«Las recetas de Ana Durán», Ana Durán e INAC'

RECETAS = [
R('UY163', 'Costillitas de cerdo con manzana verde', 'chuletas de cerdo al horno con manzana', 'preparado', 6, 'UY', 'almuerzo,cena',
  '10038:1200,01001:14,09152:30,09004:900,02027:1,02047:4',
  'Quita la grasa a las costillitas y frota con un trocito de ella una fuente caliente.|Pon las costillitas con sal, pimienta y orégano y cúbrelas con las manzanas verdes ralladas y la manteca derretida con el jugo de limón.|Hornea 45 minutos a horno fuerte mojando con el jugo que sueltan, y 15 minutos más a horno suave. (Se supusieron 2 cucharadas de jugo de limón.)',
  'horno_electrico=220 °C, 45 minutos y luego 170 °C, 15 minutos.|horno_gas=Fuego fuerte y luego bajo.'),
R('UY164', 'La cazuela de mi abuela', 'cazuela de patitas de pollo con leche y kétchup', 'preparado', 5, 'UY', 'almuerzo,cena',
  '05098:800,20081:40,01001:28,04060:60,01077:775,06194:240,11935:45,02047:4',
  'Quita la piel a las patitas, pásalas por harina y dóralas en la manteca y el aceite calientes.|Pásalas a una cazuela y cuela encima la grasa de la cacerola.|Agrega la leche y el caldo con el kétchup disuelto, sal y pimienta.|Cocina a fuego suave alrededor de una hora. Sirve con arroz o puré de boniato. (Se cuentan la harina que queda pegada y la mitad del aceite de dorar; el puré de boniato no tiene cantidades y no se incluye.)',
  'cocina_gas=Cazuela a fuego suave.|horno_electrico=Cazuela tapada a 170 °C, 1 hora.'),
R('UY165', 'Pollo a la calabresa picantón', 'pollo al ajo con ají molido', 'preparado', 4, 'UY', 'almuerzo,cena',
  '05098:500,05062:400,04060:110,02031:2,11215:30,11297:12,11216:3,02047:4',
  'Corta el pollo en presas, quítale la piel y úntalo con sal, pimienta y jengibre si quieres.|Dora las presas en la mitad del aceite, agrega el ajo picado y revuelve sin quemarlo.|Suma el resto del aceite y media taza de caldo de verduras, tapa y hierve 20 minutos.|Agrega el resto del caldo, el perejil y el ají molido y cocina 2 o 3 minutos más. Sirve con papas o tortilla de papa y cebolla.',
  'cocina_gas=Cacerola tapada a fuego medio.|olla_presion=Presas doradas, luego 12 minutos con el caldo.'),
R('UY166', 'Cazuelitas de cerdo con mermelada de ciruela', 'cerdo agridulce sobre arroz', 'preparado', 6, 'UY', 'almuerzo,cena',
  '19297:80,10011:1000,11282:110,+vino oporto:50,02046:15,12023:5,01001:50,20045:900,02047:4',
  'Salpimienta la carne en cubos y dórala en la manteca; resérvala caliente.|En la misma sartén dora la cebolla rallada.|Mezcla el caldo con el oporto o cognac, agrega la mermelada, reduce y suma la mostaza; incorpora la carne.|Sirve sobre una base de arroz blanco en cazuelas de barro calientes y espolvorea sésamo. (El arroz no tiene cantidad: se supusieron 150 g cocidos por ración.)',
  'cocina_gas=Sartén grande a fuego medio.|horno_electrico=Mantener las cazuelas calientes a 120 °C.'),
R('UY167', 'Muslos de pollo al romero con vermicelli al pesto de menta', 'pollo marinado al horno con fideos', 'preparado', 8, 'UY', 'almuerzo,cena',
  '20120:500,04053:220,11215:6,05094:900,09152:120,+menta:60,12063:35,02047:5',
  'Hierve el romero en media taza de agua, deja reposar 3 minutos y licúa con el aceite, el ajo, sal y pimienta hasta tener una cremita.|Marina los muslos 15 minutos en una bolsa con esa crema y hornéalos 30 minutos rociándolos con la marinada y el limón.|Procesa la menta con las almendras tostadas y sal, agregando el aceite de oliva de a poco.|Sirve cada muslo con los vermicelli cocidos al dente en caldo y mezclados con el pesto.',
  'horno_electrico=200 °C, 30 minutos.|freidora_aire=190 °C, 22 minutos.'),
]
