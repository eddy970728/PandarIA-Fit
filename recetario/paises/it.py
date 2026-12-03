# Libro de recetas de PandarIA · Italia (cocina italiana en Uruguay), tanda 1. Fuente:
#  · «La cocina italiana en Uruguay. Un legado de sabores y tradiciones», Embajada de Italia en Uruguay,
#    curaduría de Cristina Dalla Vecchia (Montevideo, 2023); recetas de las asociaciones italianas del Uruguay.
# Solo se toman datos (ingredientes, cantidades, método); los pasos están redactados por PandarIA.
# En el PDF los títulos vienen en una tipografía que no se puede leer: los nombres salen del texto de cada receta.
# No se incluyen las recetas sin cantidades (bruschetta, aceitunas ascolanas de la 1.ª versión, conservas sin medidas, etc.).
# Levadura fresca: se pasa a su equivalente seco (1/3 del peso). Frituras: se cuenta el aceite que absorbe (unos 10 g por cada 100 g fritos).
from _r import R

HORNO = 'horno_electrico=Temperatura de la receta.|horno_gas=Misma temperatura, unos minutos más.'

FUENTE = '«La cocina italiana en Uruguay», Embajada de Italia en Uruguay, cur. Cristina Dalla Vecchia (2023)'

RECETAS = [
R('IT1', 'Aceitunas ascolanas', 'olive all\'ascolana, aceitunas rellenas fritas', 'preparado', 6, 'IT,UY', 'snack',
  '01001:20,04053:27,+ternera:250,09195:200,+vino oporto:60,+queso pecorino:5,07008:50,+jamón crudo:50,11546:16,01123:110,20081:40,18079:60,04053:55',
  'Dora la carne en trozos con la manteca y el aceite, sala, moja con el Marsala y deja evaporar.|Fría, procésala fina y mézclala con el pecorino, la mortadela y el jamón crudo picados, el extracto de tomate y las 2 yemas; salpimienta.|Rellena las aceitunas descarozadas, enharínalas, pásalas por las claras batidas y por pan rallado.|Fríelas en abundante aceite caliente y escúrrelas. (Se cuenta la mitad de la harina y del pan rallado y el aceite que absorben.)',
  'cocina_gas=Sartén honda con aceite caliente.|freidora_aire=Rociadas con aceite, 190 °C, 10 a 12 minutos.|horno_electrico=200 °C, 15 minutos, dando vuelta.'),
R('IT2', 'Farinata ligur', 'fainá genovesa de garbanzo', 'preparado', 4, 'IT', 'snack,almuerzo,cena',
  '16157:150,02047:1,04053:37',
  'Mezcla la harina de garbanzos con 400 ml de agua de a poco, sin grumos, y deja reposar 3 horas.|Agrega el aceite de oliva y la sal y vierte en una placa de 32 cm aceitada.|Hornea hasta que quede dorada y de 5 a 6 mm de alto. Se le puede poner romero, cebolla o queso.',
  'horno_electrico=250 °C, 15 minutos (o 200 °C, 12 minutos más).|horno_gas=Fuego máximo, 15 minutos.'),
R('IT3', 'Fainá uruguaya', 'fainá con algo de harina de trigo', 'preparado', 8, 'UY,IT', 'snack,almuerzo,cena',
  '16157:240,20081:30,02047:7,04060:62',
  'Mezcla las harinas con 3 tazas de agua y deja reposar unas horas; agrega una cucharada y media de aceite.|Calienta una chapa de 36 cm espolvoreada con sal y 3 cucharadas de aceite y vierte la mezcla.|Hornea 30 minutos hasta que dore bien. Se le puede agregar panceta, jamón o queso. (Receta según el Manual del Instituto Crandon.)',
  'horno_electrico=230 °C, 30 minutos.|horno_gas=Fuego máximo, 30 minutos.'),
R('IT4', 'Focaccia genovesa', 'focaccia con salmuera', 'preparado', 8, 'IT', 'snack,merienda,almuerzo',
  '20081:350,18376:5,04053:30,19296:7,02047:10,04053:30,02047:8',
  'Haz una masa madre con 100 g de harina, 60 g del agua y la levadura y déjala leudar 1 hora y media a 2 horas.|Suma el resto de la harina y del agua y la miel, luego el aceite de a poco y al final la sal; leuda al menos 3 horas hasta triplicar.|Estírala en la placa aceitada, reposa 40 minutos, hunde los dedos y vierte una salmuera de agua, aceite y sal; deja levar 1 hora más.|Hornea unos 20 minutos, rocía con aceite y termina 5 minutos con grill.',
  'horno_electrico=250 °C, 20 minutos y 5 de grill.|horno_gas=Fuego máximo, 25 minutos.'),
R('IT5', 'Focaccia de Bari', 'focaccia barese con papa y tomates cherry', 'preparado', 8, 'IT', 'snack,merienda,almuerzo',
  '20081:300,+sémola de trigo duro:200,18376:5,11352:100,19335:2,11529:200,09195:50,04053:40,02047:8,02027:1',
  'Hierve la papa y hazla puré; enfría.|Disuelve la levadura en 350 ml de agua tibia y mezcla con las harinas, el puré, el azúcar y la sal; amasa y deja leudar hasta duplicar.|Estírala en una fuente aceitada de 25 a 28 cm y cubre con los cherrys en mitades, aceitunas, aceite, sal y orégano.|Deja crecer 2 horas más y hornea 20 a 30 minutos. (Aceitunas y aceite sin cantidad: se supusieron 50 g y 3 cucharadas.)',
  'horno_electrico=220 °C, 20 a 30 minutos.|horno_gas=Fuego fuerte, 30 minutos.'),
R('IT6', 'Focaccia en asadera', 'focaccia de larga fermentación (60 x 40 cm)', 'preparado', 16, 'IT,UY', 'snack,merienda,almuerzo',
  '20081:1000,18376:5,04060:30,04053:40,02047:30',
  'Mezcla la levadura con 650 ml de agua tibia, agrega la harina y amasa; suma la sal y luego el aceite.|Deja reposar 12 horas a unos 22 °C.|Estírala en una asadera de 60 x 40 cm aceitada y deja reposar 3 horas más.|Pincela con aceite de oliva, sala, haz hoyos con los dedos y hornea 20 a 25 minutos. Puedes cubrirla con cebolla y romero o aceitunas.',
  'horno_electrico=220 °C, 20 a 25 minutos.|horno_gas=Fuego fuerte, 25 minutos.'),
R('IT7', 'Masa de pizza casera', 'pizza italiana para 2 pizzas', 'preparado', 4, 'IT', 'almuerzo,cena',
  '20081:500,18376:6,02047:8,04053:54',
  'Disuelve la levadura en 250 ml de agua templada.|Mezcla la harina con la sal, agrega el aceite y el agua con levadura y amasa 8 a 10 minutos hasta que no se pegue.|Deja descansar tapada 45 minutos a 1 hora, amasa con pliegues y divide en 2.|Estira, hornea a horno máximo 6 a 15 minutos y agrega los ingredientes para terminar. Mejor si reposa 24 horas en la heladera. (Ficha solo de la masa; suma la cubierta que elijas.)',
  'horno_electrico=Máxima temperatura (250 °C), 6 a 15 minutos.|horno_gas=Fuego máximo, 10 a 15 minutos.'),
R('IT8', 'Pizza uruguaya de asadera', 'pizza con salsa de tomate, ajo y orégano', 'preparado', 12, 'UY,IT', 'almuerzo,cena,merienda',
  '20081:1000,18376:10,04060:40,11282:110,11529:1000,19335:12,11215:6,02027:2,01032:30,02047:12',
  'Haz la masa con la harina, la levadura, agua y aceite y déjala leudar al doble o triple, tapada.|Para la salsa cocida, sofríe la cebolla, agrega 1 kg de tomates pelados y sin semillas, cocina y corrige la acidez con una cucharada de azúcar; sala al final.|Estira la masa en la asadera aceitada, pon ajo picado y orégano, cubre con salsa y termina con orégano y queso rallado.|Hornea hasta cocinar. Admite mozzarella, jamón, morrones o anchoas. (Aceite y queso «a gusto»: se supusieron 3 cucharadas y 30 g.)',
  'horno_electrico=180-200 °C, 20 a 25 minutos.|horno_gas=Fuego fuerte, 25 minutos.'),
R('IT9', 'Crema de calabaza', 'sopa crema de calabaza con leche', 'preparado', 4, 'UY,IT', 'cena,almuerzo',
  '11482:1000,01077:1030,11282:500,01001:28,01032:22,01053:120,02047:3',
  'Cocina la calabaza pelada en trozos en la leche unos 30 minutos y lícuala.|Cocina la cebolla rallada en la manteca y agrega la calabaza licuada, sal y pimienta; 5 minutos más.|Fuera del fuego suma el queso rallado y la crema; calienta unos minutos hasta tener una crema suave.',
  'cocina_gas=Olla a fuego medio.|olla_presion=Calabaza en la leche 8 minutos (cuidado con la espuma).'),
R('IT10', 'Minestrone de verduras', 'minestrone con porotos borlotti', 'preparado', 6, 'IT', 'almuerzo,cena',
  '11352:150,11124:60,11282:55,11143:30,11135:200,+porotos borlotti secos:150,11090:300,11147:100,11529:150,04053:27,02047:6',
  'Remoja los porotos al menos 12 horas.|Corta las verduras del mismo tamaño y fríe la cebolla, la zanahoria y el apio en el aceite.|Suma el resto de las verduras (menos el tomate) y los porotos, 1 litro y medio de agua salada y hierve hasta cocinar.|Agrega el tomate al final. Puedes sumar fideos o arroz y licuar un cuarto para espesar. (Supuestos: brócoli de 300 g, 100 g de acelga y 1 tomate.)',
  'cocina_gas=Olla a fuego medio.|olla_presion=Porotos remojados 20 minutos y verduras 5 más.'),
R('IT11', 'Passata de tomate casera', 'conserva de pulpa de tomate', 'preparado', 10, 'IT,UY', 'salsa',
  '11529:1000,02047:10,02044:5',
  'Escalda los tomates perita en bolsas caladas unos 15 minutos desde el hervor y escúrrelos.|Procésalos separando la pulpa de la piel y las semillas.|Agrega 10 g de sal por kilo de pulpa, envasa con una ramita de albahaca y cierra.|Hierve los frascos tapados a baño de maría cerca de una hora, con un paño entre ellos. (Ficha por kilo de tomate; ración de 100 g.)',
  'cocina_gas=Olla grande a baño de maría.'),
]
