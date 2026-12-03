# Libro de recetas de PandarIA · Colombia, tanda 3: bollos, tamales y envueltos. Fuente: «P.A.N. para la arepa», Alimentos Polar Colombia.
# Solo datos; pasos redactados por PandarIA. La «Mezcla de Maíz Dulce» de marca se reemplaza por su versión casera
# (choclo licuado con harina de maíz precocida y un poco de azúcar). No se incluyen las recetas de fusión del libro
# (waffles, pan de pasas, huevos en cacerola, panquecas) ni las atribuidas a otros países.
from _r import R

H = '+harina de maíz precocida'
VAPOR = 'cocina_gas=Olla con agua hirviendo o vaporera.|olla_presion=Tamales en olla a presión con rejilla, 40 minutos.'

FUENTE = '«P.A.N. para la arepa», Alimentos Polar Colombia (chef Ana Teresa Sanz Gómez)'

RECETAS = [
R('CO23', 'Bollo limpio', 'bollo de maíz en hoja (Caribe colombiano)', 'preparado', 8, 'CO', 'desayuno,almuerzo,guarnicion',
  H + ':260,02047:3',
  'Mezcla 3 tazas de agua con sal y la harina precocida blanca; amasa 10 minutos y deja reposar 5.|Pon porciones de masa en hojas de mazorca limpias, cubre con otra hoja, dobla los extremos y amarra.|Cocina los bollos en agua hirviendo con sal 25 a 30 minutos.',
  VAPOR),
R('CO24', 'Bollo de mazorca casero', 'bollo de choclo en hoja', 'preparado', 8, 'CO', 'desayuno,merienda',
  '01001:28,11167:400,' + H + ':120,19335:20,02047:2',
  'Licúa el choclo con 1 taza de agua y mézclalo con la mantequilla, la harina precocida y el azúcar; deja reposar 10 minutos.|Envuelve porciones en hojas de mazorca y amarra por los dos extremos.|Cocina en agua hirviendo con sal 25 a 30 minutos. (Versión casera de la mezcla de maíz dulce de marca.)',
  VAPOR),
R('CO25', 'Pan de maíz', 'pan de harina precocida y trigo', 'preparado', 18, 'CO,VE', 'desayuno,merienda',
  '18376:18,19335:12,' + H + ':390,20081:360,02047:18,+papelón:25,01001:42,01125:36,01077:45',
  'Activa la levadura con media taza de agua tibia y el azúcar 10 minutos.|Mezcla las harinas, la sal y la panela; agrega la levadura, la mantequilla y 4 tazas de agua caliente y amasa 10 minutos.|Deja fermentar 45 minutos tapada, desgasifica, divide en 3 bolas y deja levar 40 minutos más.|Pinta con las yemas y la leche y hornea unos 30 minutos hasta dorar.',
  'horno_electrico=180 °C, 30 minutos.|horno_gas=Fuego moderado, 35 minutos.'),
R('CO26', 'Tamal santafereño', 'tamal bogotano de pollo, cerdo y longaniza', 'preparado', 15, 'CO', 'desayuno,almuerzo',
  '01001:55,11291:200,11529:500,05094:350,07019:250,10089:350,11305:320,16057:330,04002:100,' + H + ':1000,02047:15',
  'Sofríe en la mantequilla la cebolla larga y el tomate con sal y pimienta 15 minutos; fuera del fuego suma el pollo, la longaniza y la costilla picados, las arvejas y los garbanzos.|Mezcla 1 ½ litros de agua con la manteca derretida y sal, agrega la harina amarilla y amasa 5 minutos; une con las carnes.|Pon porciones en hojas de plátano soasadas y aceitadas, cierra y amarra bien.|Cocina en agua hirviendo, con hojas en el fondo, 1 hora y media a 2 horas. (Pollo y costilla contados sin hueso.)',
  VAPOR),
R('CO27', 'Tamal de pipián', 'tamal caucano de papa y maní', 'preparado', 16, 'CO', 'desayuno,almuerzo,snack',
  '04060:27,11291:50,11529:90,11215:3,02014:2,07019:250,10060:250,11352:500,16090:120,02028:4,06008:1300,' + H + ':520,02047:6',
  'Sofríe en aceite la cebolla larga, el tomate y el ajo con comino; agrega el chorizo y el cerdo picados y cocina hasta que estén suaves.|Suma la papa criolla picadita y 2 tazas de agua y cocina hasta que se seque pero quede jugoso; agrega el maní picado y el pimentón.|Amasa la harina amarilla con el caldo de costilla 5 minutos.|Sobre hojas de plátano engrasadas extiende una lámina de masa, pon el guiso, cierra en sobre, amarra y cocina al vapor 30 minutos.',
  VAPOR),
R('CO28', 'Envueltos de mazorca caseros', 'envuelto de choclo con queso', 'preparado', 12, 'CO', 'desayuno,merienda',
  '01077:735,01001:225,01123:200,01228:500,11167:500,' + H + ':180,19335:60',
  'Mezcla la leche, la mantequilla derretida, los huevos y el queso blanco rallado.|Incorpora de a poco el choclo licuado con la harina precocida y el azúcar; reposa 5 minutos.|Pon 2 cucharadas en cada hoja de mazorca, dobla y amarra.|Cocina al vapor 1 hora sin que toquen el agua. (Versión casera de la mezcla de maíz dulce de marca.)',
  'cocina_gas=Vaporera tapada, reponiendo agua.'),
]
