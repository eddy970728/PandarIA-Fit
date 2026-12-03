# Libro de recetas de PandarIA · Colombia, tanda 1: arepas regionales. Fuente:
#  · «P.A.N. para la arepa», Alimentos Polar Colombia (chef Ana Teresa Sanz Gómez; textos de la Academia Colombiana de Gastronomía).
# Solo se toman datos; los pasos están redactados por PandarIA. Se nombra el producto como «harina de maíz precocida»
# (cualquier marca). La «Mezcla de Maíz Dulce» de marca se reemplaza por su versión casera (choclo molido con harina precocida).
# No se incluyen las recetas de otros países que trae el libro (croquetas «de Canadá», frikadeller, etc.) ni la arepa con chunchullo
# (falta su composición en la base). Quesos colombianos: cuajada y queso campesino = queso fresco de la base;
# queso doble crema = mozzarella; queso costeño = queso blanco duro de la base complementaria.
from _r import R

H = '+harina de maíz precocida'
PLANCHA = 'cocina_gas=Plancha o budare a fuego medio.|anafe=Plancha a potencia media.|horno_electrico=Dorar en plancha y terminar a 200 °C, 10 minutos.|freidora_aire=190 °C, 12 minutos, girando a mitad.'

FUENTE = '«P.A.N. para la arepa», Alimentos Polar Colombia (chef Ana Teresa Sanz Gómez)'

RECETAS = [
R('CO1', 'Arepa boyacense', 'arepa dulce de queso y panela', 'preparado', 11, 'CO', 'desayuno,merienda',
  '+papelón:200,01123:100,01001:120,01077:245,01228:500,' + H + ':260',
  'Cocina una taza de agua con la panela hasta tener un melado espeso.|Mézclalo con los huevos, la mantequilla, la leche, la cuajada y el queso campesino rallado.|Agrega la harina en lluvia y amasa hasta que esté suave; reposa 2 minutos.|Forma arepas de 8 cm por 2 cm de grosor y ásalas sobre piedra o parrilla hasta dorar. Se guardan envueltas en un trapo y se recalientan.',
  PLANCHA + '|parrilla=Sobre la parrilla a brasa suave, girando.'),
R('CO2', 'Arepa cundinamarquesa', 'arepa rellena de frijol y cuajada en hoja de plátano', 'preparado', 11, 'CO', 'desayuno,almuerzo,cena',
  '01001:28,19335:12,' + H + ':260,01228:300,+frijol bayo seco:190,04060:40,01001:14,11291:25,02014:1,02047:5',
  'Amasa 2 ½ tazas de agua con la margarina, sal, azúcar o melado y la harina precocida amarilla 5 minutos.|Cocina los frijoles rojos remojados, aplástalos y saltéalos con cebolla larga, comino y sal en aceite y mantequilla.|Sobre hojas de plátano aceitadas forma arepas delgadas de 10 cm; cubre la mitad con frijol y cuajada y tapa con otra arepa, sellando los bordes.|Cocínalas en la plancha con la hoja hasta que se seque, voltea, dora y retira la hoja. (Se usan frijoles pintos de la base como frijol rojo.)',
  PLANCHA),
R('CO3', 'Arepa de anís', 'arepa frita de queso, panela y anís', 'preparado', 11, 'CO', 'desayuno,merienda',
  '01077:120,+papelón:110,' + H + ':160,01228:250,02002:25,04060:80,02047:3',
  'Mezcla una taza de agua, la leche, la sal y la panela rallada.|Agrega la harina blanca y amasa 5 minutos; suma el queso rallado y las semillas de anís machacadas y amasa 2 minutos más.|Forma arepas con un pequeño hueco en el centro.|Fríelas en abundante aceite caliente hasta dorar, o ásalas en plancha. (Se cuenta el aceite que absorben.)',
  'cocina_gas=Sartén con aceite caliente.|freidora_aire=Pinceladas con aceite, 190 °C, 10 minutos.|horno_electrico=Asadas en plancha y luego 200 °C, 10 minutos.'),
R('CO4', 'Arepa de choclo casera', 'arepa de maíz tierno', 'preparado', 10, 'CO', 'desayuno,merienda',
  '11167:400,' + H + ':120,19335:20,01077:245,01123:50,04060:14,01001:20,02047:3',
  'Licúa los granos de choclo con la leche y el huevo.|Agrega el aceite, la harina precocida, el azúcar y la sal hasta tener una mezcla espesa; reposa 8 minutos.|Vierte cucharones en la plancha con un poco de mantequilla y extiende con el cucharón.|Cocina unos 3 minutos por lado hasta dorar y sirve con queso blanco fresco. (El libro usa una mezcla de maíz dulce de marca: aquí va la versión casera.)',
  PLANCHA),
R('CO5', 'Arepa de huevo', 'arepa frita rellena de huevo (Caribe colombiano)', 'preparado', 8, 'CO', 'desayuno,almuerzo,snack',
  '04060:14,' + H + ':260,01123:400,04060:120,02047:4',
  'Amasa 2 ½ tazas de agua con el aceite, sal y la harina amarilla hasta que esté suave.|Forma 8 arepas de 8 cm y medio centímetro de grosor sobre plástico.|Fríelas en abundante aceite hasta que suban y se inflen; 3 minutos más y escúrrelas.|Haz un corte lateral, mete un huevo crudo con sal, cierra con un poco de masa y vuelve a freír en aceite menos caliente hasta que el huevo se cocine. (Se cuenta el aceite que absorben las dos frituras.)',
  'cocina_gas=Sartén honda con aceite, primero caliente y luego medio.'),
R('CO6', 'Arepa ocañera', 'arepa delgada asada en tiesto', 'preparado', 11, 'CO', 'desayuno,almuerzo,cena',
  H + ':260,02047:2',
  'Mezcla 3 tazas de agua con la harina blanca y amasa 10 minutos hasta que esté muy suave.|Forma arepas delgadas de 12 cm.|Ásalas en un tiesto o plancha engrasada: la primera cara 10 segundos (es la que suelta el pellejo) y luego la otra hasta dorar.|Rellénalas por el pellejo con queso, mantequilla, aguacate, huevo, carne o pollo. (Ficha sin relleno.)',
  PLANCHA),
R('CO7', 'Arepa rellena de queso', 'arepa de queso doble crema', 'preparado', 11, 'CO', 'desayuno,merienda,cena',
  '01077:245,19335:12,01001:14,' + H + ':260,01026:300,02047:3',
  'Mezcla 1 ½ tazas de agua con la leche, el azúcar, la sal y la mantequilla derretida, agrega la harina y amasa 5 minutos.|Sobre plástico engrasado forma arepas muy delgadas.|Pon queso en una sin llegar a los bordes, cubre con otra y sella bien.|Cocínalas en plancha bien caliente hasta dorar ambas caras.',
  PLANCHA),
R('CO8', 'Arepa santandereana', 'arepa de yuca, cuajada y chicharrón', 'preparado', 11, 'CO', 'desayuno,almuerzo',
  '11134:250,01228:250,+chicharrón de cerdo:60,04002:26,' + H + ':260,02047:3',
  'Mezcla la yuca cocida picada fina, la cuajada y el chicharrón crocante bien picado.|Aparte amasa 2 tazas de agua con la manteca, sal y la harina amarilla.|Une las dos mezclas hasta una masa suave y forma arepas delgadas de 15 cm.|Ásalas en tiesto de barro o plancha. (1 taza de chicharrón ≈ 60 g.)',
  PLANCHA),
R('CO9', 'Arepa tipo tela', 'arepa muy delgada antioqueña', 'preparado', 6, 'CO', 'desayuno,almuerzo,cena',
  H + ':130',
  'Mezcla 2 tazas de agua con la harina blanca y amasa 10 minutos hasta que esté lisa; reposa 5 minutos.|Forma bolas y aplánalas hasta 14 a 15 cm y 3 mm de grosor.|Cocínalas en la plancha por ambas caras hasta dorar y tostar.|Acompaña frijoles y chorizo, con mantequilla y sal. (Ficha sin mantequilla.)',
  PLANCHA),
R('CO10', 'Arepa vallenata', 'arepa de queso al horno', 'preparado', 10, 'CO', 'desayuno,merienda',
  '01077:370,19335:6,01228:220,' + H + ':130,02047:2',
  'Mezcla la leche, la sal, el azúcar y el queso campesino rallado.|Agrega la harina en lluvia y amasa hasta que esté homogénea; reposa 2 minutos.|Forma las arepas en bandeja engrasada y hornea 20 minutos hasta dorar. (Con queso costeño, baja la sal.)',
  'horno_electrico=180 °C, 20 minutos.|horno_gas=Fuego moderado, 20 a 25 minutos.|freidora_aire=180 °C, 12 minutos.'),
R('CO11', 'Arepa valluna', 'arepa de caldo de costilla con hogao', 'preparado', 10, 'CO', 'desayuno,almuerzo',
  '06008:600,' + H + ':260,11529:240,11291:60,04060:14,+queso blanco duro (llanero):60,02047:2',
  'Prepara un caldo de costilla con yuca, cilantro, cebolla y sal; cuela 2 ½ tazas.|Amasa el caldo con la harina 5 minutos y reposa 5.|Forma arepas de 8 cm por 3 cm de grosor y ásalas en plancha o al carbón.|Sírvelas con hogao (sofrito de tomate y cebolla larga) y queso costeño molido. (Hogao y queso calculados: 300 g y 60 g.)',
  PLANCHA + '|parrilla=Al carbón, girando.'),
R('CO12', 'Arepa para rellenar', 'arepa base colombiana', 'preparado', 8, 'CO,VE', 'desayuno,almuerzo,cena',
  '04060:14,' + H + ':260,02047:4',
  'Mezcla 2 ½ tazas de agua con la sal y el aceite.|Echa la harina en lluvia y mezcla 5 minutos hasta una masa suave; reposa 2 minutos.|Forma arepas de 11 cm por 1 cm.|Cocínalas en la plancha por ambas caras hasta dorar.',
  PLANCHA),
]
