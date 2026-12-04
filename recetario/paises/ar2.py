# Libro de recetas de PandarIA · Argentina, tanda 2: clásicos veganos. Fuente:
#  · «Clásicos a base de plantas para salvar a los pollos», Love Veg Argentina (Igualdad Animal).
# El PDF está escaneado: las cantidades se leyeron de las páginas. Solo datos; pasos redactados por PandarIA.
# No se incluyen: «no pollo» cremoso para sándwich, milanesa napolitana y fajitas (usan mayonesa, jamón o queso
# veganos de marca) ni las tiritas estilo KFC (faltan cantidades del rebozado seco).
# El «sazonador sabor pollo» del libro (AR40) se cuenta dentro de cada receta como levadura nutricional y sal.
# Taza de harina de gluten ≈ 135 g; taza de garbanzos cocidos ≈ 165 g; taza de garbanzos remojados ≈ 80 g secos.
from _r import R

FUENTE = '«Clásicos a base de plantas para salvar a los pollos», Love Veg Argentina (Igualdad Animal)'
ESP = '02014:2,02047:5'
VAP = 'cocina_gas=Olla vaporera tapada, fuego medio-alto.|olla_presion=Con rejilla y sin válvula cerrada, como vaporera.'
# masa base de seitán con garbanzos remojados (≈ 500 g)
TIRAS = '+garbanzos secos:80,+harina de gluten:135,14411:240,+levadura nutricional:4,' + ESP

RECETAS = [
R('AR35', 'Bifes de seitán con garbanzos', 'churrasquitos de «no pollo»', 'preparado', 4, 'AR', 'almuerzo,cena',
  '16057:165,+harina de gluten:135,14411:240,+levadura nutricional:4,' + ESP,
  'Licúa los garbanzos cocidos con el agua, el sazonador, ajo y cebolla en polvo, comino, pimienta y sal hasta que esté liso.|Vuélcalo sobre la harina de gluten y amasa unos minutos hasta que quede elástico.|Divide en 4, aplana como bifes y envuelve cada uno en film y luego en aluminio.|Cocínalos al vapor 30 a 40 minutos, deja enfriar y dóralos en sartén.',
  VAP),
R('AR36', 'Tiras de seitán rústicas', 'presas rústicas de «no pollo»', 'preparado', 4, 'AR', 'almuerzo,cena',
  TIRAS,
  'Licúa los garbanzos remojados la noche anterior con el agua y los condimentos hasta tener una crema líquida.|Vuélcala sobre la harina de gluten y amasa hasta un bollo elástico.|Separa con las manos unas 15 tiras irregulares y aplánalas.|Cocínalas al vapor 30 minutos y enfríalas en la heladera para que tomen textura fibrosa.',
  VAP),
R('AR37', 'Albóndigas de seitán y avena', 'albóndigas de «no pollo»', 'preparado', 4, 'AR', 'almuerzo,cena',
  '+garbanzos secos:40,20038:45,16123:60,+harina de gluten:135,14411:180,+levadura nutricional:4,02014:2,02047:5,11282:20,11297:8',
  'Hidrata la avena con la salsa de soja y ¾ taza de agua 15 minutos.|Licúala con los garbanzos remojados, sal, ajo en polvo, comino y el sazonador hasta una pasta lisa.|Amasa con la harina de gluten sumando a mitad la cebolla y el perejil; reposa 10 minutos.|Enrolla en film como un cilindro, átalo con hilo cada pocos centímetros para formar bolitas y cocina al vapor 30 minutos; enfría y dora.',
  VAP),
R('AR38', 'Medallones de seitán y avena', 'hamburguesas de «no pollo»', 'preparado', 5, 'AR', 'almuerzo,cena',
  '+harina de gluten:135,+garbanzos secos:40,20038:45,16123:60,14411:180,+levadura nutricional:4,02014:2,02047:5,11282:20,11297:8,04060:15',
  'Remoja los garbanzos al menos 6 horas e hidrata la avena con la salsa de soja y agua 15 minutos.|Licúa todo con los condimentos y amasa con la harina de gluten, sumando cebolla y perejil; reposa 10 minutos.|Divide en 4 a 6 medallones, cocínalos al vapor media hora y enfríalos en la heladera.|Dóralos en plancha con un chorrito de aceite.',
  VAP + '|freidora_aire=Para dorar: 200 °C, 8 minutos.'),
R('AR39', 'Milanesas de seitán', 'milanesas de «no pollo»', 'preparado', 7, 'AR', 'almuerzo,cena',
  '+garbanzos secos:80,+harina de gluten:135,14411:240,+levadura nutricional:4,02014:2,02047:5,18079:220,04060:60',
  'Licúa los garbanzos remojados con el agua y los condimentos y amasa con la harina de gluten hasta que esté elástica.|Divide en 6 u 8 bollitos y aplasta cada uno sobre pan rallado hasta medio centímetro, cubriendo bien.|Congélalas 30 minutos para que el rebozado se fije.|Dóralas en sartén con aceite. (Se cuenta el aceite que absorben y el pan rallado que queda pegado.)',
  'cocina_gas=Sartén con aceite a fuego medio.|horno_electrico=200 °C, 20 minutos, rociadas con aceite.|freidora_aire=190 °C, 10 minutos.'),
R('AR40', 'Sazonador sabor pollo vegano', 'condimento de levadura nutricional', 'salsa', 60, 'AR', 'salsa',
  '+levadura nutricional:45,02047:70,02020:30,02026:30,11297:5,02027:2,02014:2,02042:1,02043:7',
  'Mezcla la levadura nutricional, la sal, el ajo, la cebolla y el apio en polvo (no contado), el perejil, el orégano, el comino, el tomillo, la pimienta y la cúrcuma.|Guárdalo en un frasco.|Úsalo para dar sabor a la soja texturizada o al seitán. (Porción de 1 cucharadita; es muy salado.)',
  'sin_coccion=Solo mezclar.'),
R('AR41', 'Seitán a la portuguesa', '«no pollo» a la portuguesa', 'preparado', 2, 'AR', 'almuerzo,cena',
  '+garbanzos secos:64,+harina de gluten:108,14411:430,+levadura nutricional:3,02047:6,11529:240,14106:240,11352:300,11282:200,11821:150,11305:145,11215:6,04053:54',
  'Dora en 4 cucharadas de aceite las papas en rodajas.|Suma la cebolla, el morrón y el ajo y sofríe un par de minutos.|Agrega las arvejas y las tiras de seitán (400 g de la receta de tiras) y saltea 5 minutos.|Vierte el vino, deja evaporar, suma el tomate y la taza de agua y cocina 10 minutos hasta que reduzca.',
  'cocina_gas=Olla amplia a fuego medio.'),
R('AR42', 'Nuggets de tofu', 'nuggets veganos', 'preparado', 4, 'AR', 'almuerzo,cena,snack',
  '16426:400,18079:110,20027:16,12023:18,+levadura nutricional:2,02047:3,04060:50',
  'Escurre el tofu, sécalo con papel y córtalo en cuadraditos.|Mezcla el pan rallado con el sésamo y las finas hierbas.|Bate la maicena con ¼ taza de agua, sal, caldo, ajo y cebolla en polvo.|Pasa cada pieza por la mezcla húmeda y luego por el pan, congela 15 minutos y fríe hasta dorar. (Se cuenta el aceite que absorben.)',
  'cocina_gas=Sartén con aceite.|freidora_aire=200 °C, 12 minutos, con rocío de aceite.|horno_electrico=210 °C, 20 minutos.'),
R('AR43', 'Boneless de seitán con coco', 'bocados de «no pollo» rebozados en coco', 'preparado', 3, 'AR', 'almuerzo,cena,snack',
  '16057:120,+harina de gluten:98,14411:290,+levadura nutricional:3,02047:7,20027:32,20081:8,02014:2,16123:36,12108:160,04060:60',
  'Mezcla la maicena, la harina, el comino, la salsa de soja, ½ taza de agua y sal hasta una pasta espesa.|Pasa los trozos de bifes de seitán (400 g) por esa mezcla y luego por el coco rallado, apretando bien.|Fríelos en aceite caliente hasta que estén crocantes. (Se cuenta el aceite que absorben.)',
  'cocina_gas=Sartén con aceite caliente.|freidora_aire=190 °C, 10 minutos.'),
R('AR44', 'Tarta de seitán cremosa', 'tarta de «no pollo» con crema de tofu', 'preparado', 7, 'AR', 'almuerzo,cena',
  '20081:240,04610:110,02047:3,16057:125,+harina de gluten:100,14411:300,+levadura nutricional:3,11282:150,11260:70,11457:60,04053:20,16127:250,16139:60,20027:8,09152:5',
  'Arena la harina y la sal con la margarina fría, suma el agua de a poco, forma un bollo y enfríalo 10 minutos.|Estira, forra un molde, pincha y hornea en blanco 10 a 12 minutos.|Saltea la cebolla, el seitán picado (2 tazas de bifes), los champiñones y la espinaca.|Licúa el tofu suave con la leche vegetal, el aceite, la maicena y el limón y espésalo a fuego bajo; une con el salteado.|Rellena la tarta y hornea 20 a 25 minutos.',
  'horno_electrico=180 °C.|horno_gas=Fuego moderado.'),
R('AR45', 'Albóndigas de seitán a la mostaza', 'albóndigas de «no pollo» a la mostaza', 'preparado', 4, 'AR', 'almuerzo,cena',
  '+garbanzos secos:40,20038:45,16123:60,+harina de gluten:135,14411:180,+levadura nutricional:4,02014:2,02047:5,11282:170,11297:8,11215:6,04610:28,04053:14,02046:40,14106:120',
  'Prepara las albóndigas de seitán (receta AR37).|Dora la cebolla y el ajo en la margarina con el aceite y suma las albóndigas.|Agrega la mostaza y el vino y cocina hasta que el alcohol se evapore y la salsa espese.|Sirve sobre puré, arroz o fideos.',
  'cocina_gas=Sartén amplia, fuego medio-bajo.'),
R('AR46', 'Sopa de gírgolas y verduras', 'sopa de «no pollo»', 'preparado', 7, 'AR', 'almuerzo,cena',
  '11260:500,11584:500,14411:2000,+levadura nutricional:8,02047:8,11282:40,11215:3,11297:5,04060:20',
  'Dora las gírgolas desmechadas en un chorrito de aceite con parte del caldo en polvo y resérvalas.|En la misma olla saltea la cebolla, el ajo y las verduras picadas.|Agrega 2 litros de agua, el perejil y el resto del caldo y deja que hierva despacio.|Suma las gírgolas unos minutos y ajusta la sal. (Gírgolas calculadas como champiñones; verduras como mezcla congelada.)',
  'cocina_gas=Olla tapada a fuego mínimo.'),
]
