# Libro de recetas de PandarIA · Argentina, tanda 10: recetas de «Todo sobre la cocina» (servidor GARDEL, 2004) verificadas.
# Ese archivo reúne recetas enviadas por usuarios de internet. Solo entran platos caseros argentinos que también aparecen,
# con ingredientes y cantidades compatibles, en una fuente identificable (elgourmet.com, canal de cocina con chefs con nombre).
# Si la versión de GARDEL no trae cantidades, se usan las de la fuente verificada. Pasos redactados por PandarIA.
from _r import R

G = '«Todo sobre la cocina», servidor GARDEL (2004), aporte de usuarios'
EG = 'elgourmet.com'
HOR = 'horno_electrico=180 °C.|horno_gas=Fuego moderado.'

RECETAS = [
R('AR176', 'Chocotorta', 'torta de galletitas de chocolate y dulce de leche', 'dulce', 12, 'AR,UY', 'postre',
  '01225:500,+galletitas de chocolate:500,01077:175,01017:500,19080:45',
  'Bate el dulce de leche con el queso crema hasta una crema lisa.|Moja apenas las galletitas en leche (o café), sin que se ablanden de más.|Arma capas de galletitas y crema en una fuente, terminando en crema.|Decora con chocolate derretido y enfría varias horas.',
  'sin_coccion=Solo armar y heladera.', fuente=EG + ' («Chocotorta argentina»); plato también en ' + G),
R('AR177', 'Colaciones cordobesas', 'colaciones rellenas de dulce de leche', 'dulce', 16, 'AR', 'merienda',
  '20081:240,01125:136,18369:2,19335:12,01225:200,19335:60',
  'Mezcla la harina con las yemas, el azúcar, el polvo de hornear y media copita de caña o coñac; amasa y deja descansar 15 minutos.|Estira a poco más de 1 cm, corta círculos y ahuécalos con los dedos; pínchalos.|Hornea sin que se tuesten demasiado y enfría.|Rellena el hueco con dulce de leche y báñalas con un glasé de azúcar impalpable y agua hirviendo. (Dulce de leche c/n: 200 g.)',
  HOR, fuente=G + '; verificada con ' + EG + ' («Colaciones y alfajores»)'),
R('AR178', 'Matambre a la leche', 'matambre al horno con leche y queso', 'preparado', 6, 'AR,UY', 'almuerzo,cena',
  '+matambre:1500,01077:1030,01032:120,04060:5,02047:6',
  'Extiende el matambre con la grasa hacia arriba, quítale el exceso y ponlo en una fuente apenas aceitada.|Salpimienta y cubre con leche.|Hornea fuerte alrededor de 1 hora, agregando leche si hace falta, hasta que se consuma.|Esparce el queso rallado al final y gratina unos minutos.',
  'horno_electrico=220 °C, 1 hora.|horno_gas=Fuego fuerte.|olla_presion=En trozos con la leche, 35 minutos, y gratinar.',
  fuente=G + '; verificada con ' + EG + ' («Matambre de ternera a la leche»)'),
R('AR179', 'Pionono', 'plancha de bizcochuelo para arrollar', 'dulce', 8, 'AR,UY', 'postre,merienda',
  '01123:200,19335:40,19296:7,20081:40,02047:1',
  'Bate los huevos con el azúcar y la miel hasta punto letra; suma la sal y la vainilla.|Integra la harina tamizada a velocidad baja.|Extiende en una placa enmantecada y hornea unos 8 a 10 minutos.|Desmolda enseguida y enrolla o guarda plano envuelto en film. (Ficha solo de la masa.)',
  'horno_electrico=200 °C, 8 minutos.|horno_gas=Fuego fuerte.', fuente=EG + ' («Masa de pionono»); plato también en ' + G),
R('AR180', 'Budín de pan', 'budín de pan tradicional', 'dulce', 10, 'AR,UY', 'postre,merienda',
  '18069:500,01123:300,19335:150,01077:700,09200:5,19335:100',
  'Remoja el pan en la leche tibia y desmenúzalo bien.|Agrega los huevos, el azúcar, la vainilla y la ralladura de naranja.|Vuelca en budinera acaramelada.|Hornea a baño maría a 160 °C unos 45 minutos. (Caramelo contado con 100 g de azúcar.)',
  'horno_electrico=Baño maría a 160 °C, 45 minutos.|horno_gas=Baño maría a fuego moderado.',
  fuente=EG + ' («Budín de pan tradicional»); plato también en ' + G),
R('AR181', 'Vitel toné', 'peceto frío con salsa de atún', 'preparado', 8, 'AR,IT', 'cena,almuerzo',
  '23611:1000,11282:150,11143:40,11297:5,15121:100,15002:24,01125:34,04060:150,02053:40,02046:15,02054:15,01125:17',
  'Cocina el peceto en poca agua con cebolla, apio y perejil (en olla a presión) y déjalo enfriar en su caldo.|Licúa el atún, las anchoas, las yemas, la mostaza y el vinagre y agrega el aceite en hilo hasta una salsa espesa.|Corta la carne en rodajas finas y cúbrela con la salsa.|Decora con alcaparras y yema dura rallada. (Aceite c/n: 150 ml; peceto calculado como carne vacuna magra. La salsa lleva yemas crudas: huevos frescos y en heladera.)',
  'olla_presion=Peceto 40 minutos.|cocina_gas=Olla común, 1 hora y media.', fuente=G + ' (plato real y muy difundido; cantidades de ese aporte, por verificar)'),
]
