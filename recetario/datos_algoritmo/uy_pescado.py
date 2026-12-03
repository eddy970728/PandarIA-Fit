from _d import D
P = '«A la pesca de un corazón fuerte», Comisión Honoraria para la Salud Cardiovascular (Uruguay, 2018)'
def U(i,tipo,tema,c,valor='ok',nota=''):
    return D('UYP%02d'%i,tipo,tema,c,P,valor,nota,'UY')
DATOS = [
U(1,'nutricion','pescado 2 veces','Come pescado al menos 2 veces por semana y que una sea pescado graso de mar (guías europeas de prevención cardiovascular).'),
U(2,'nutricion','pescados azules','Los pescados azules (sardina, salmón, anchoa, atún, palometa, burriqueta, trucha) son los que más omega 3 EPA y DHA aportan; los blancos (merluza, corvina, abadejo, lenguado, tilapia) aportan poco.'),
U(3,'nutricion','cantidad semanal de omega 3','Para cubrir el omega 3 marino mínimo de un adulto sano alcanzan por semana unos 50 g de sardina fresca, 100 g de salmón, 150 g de atún fresco o 300 g de palometa; con merluza o tilapia harían falta casi 2 kg. Con factores de riesgo cardiovascular, el doble.','ok','Tabla de A. González Barnech (2016) basada en FAO/FINUT y FESNAD.'),
U(4,'nutricion','requerimientos EPA+DHA','Mínimos diarios de EPA+DHA: 250 mg en adultos sanos, 500 mg o más con factores de riesgo cardiovascular, 300 mg de DHA en embarazo y lactancia y 150 mg de DHA en niños.'),
U(5,'nutricion','grasa del pescado azul','En los pescados azules come también la grasita bajo la piel que queda al cocinarlos: ahí está el omega 3.'),
U(6,'nutricion','omega 3 vegetal','El omega 3 de semillas y aceites vegetales (ALA) se convierte poco en EPA y DHA; el pescado los aporta directamente.'),
U(7,'salud','suplementos vs pescado','No hay evidencia suficiente de que un suplemento de omega 3 dé los mismos beneficios que comer pescado.'),
U(8,'nutricion','sustituir carne roja','El pescado tiene poca grasa saturada: es un buen reemplazo de carnes rojas y embutidos en la semana.'),
U(9,'nutricion','pescado congelado','El pescado congelado conserva los nutrientes del fresco; solo pierde algo de textura y agua.'),
U(10,'nutricion','pescado en lata','El pescado en lata mantiene proteína y grasas del fresco; tiene más sal (compara etiquetas). La sardina en lata con espinas blandas aporta calcio extra. Es mejor opción que fiambres para un sándwich.'),
U(11,'salud','mercurio','Alterna especies durante la semana; embarazadas y niños: pescados grandes (pez espada, tiburón, caballa, atún grande) como máximo una vez por semana.','matizar','La FDA/EPA es más estricta: en embarazo y niños evitar pez espada, tiburón y caballa real, y preferir especies pequeñas.'),
U(12,'higiene','marea roja','Con alerta de marea roja no comas mejillones, almejas ni berberechos: la toxina no se destruye al cocinar y no se ve. El pescado, calamar y camarón sí se pueden comer. En Uruguay, ante síntomas, llamar al CIAT (1722).'),
U(13,'compra','pescado fresco entero','Pescado entero fresco: olor suave a mar o algas, cuerpo brillante, piel firme y elástica, ojos saltones, agallas húmedas y panza no hinchada.'),
U(14,'compra','pescado en cortes','En postas y filetes la carne debe ser firme y clara, sin zonas oscuras junto al espinazo, y la pared de la panza nunca roja u oscura.'),
U(15,'conservacion','congelar pescado','Congela el pescado fresco (nunca uno ya descongelado) en porciones o filetes planos con separadores, bien envuelto o en recipiente hermético.'),
U(16,'conservacion','descongelar pescado','Descongela el pescado en la heladera de un día para otro, sobre una rejilla para que escurra; para horno, cazuela o rellenos se puede cocinar directamente congelado.'),
U(17,'cocina','punto del pescado','El pescado está listo cuando la carne se separa con un tenedor; no lo sobrecocines.'),
U(18,'cocina','pescado a la parrilla','A la parrilla, el pescado entero va abierto por la panza, con escamas hacia abajo, a unos 20 cm de la brasa y sin darlo vuelta.'),
U(19,'higiene','pescado crudo','Para comerlo crudo (ceviche, sushi, carpaccio), el pescado debe estar absolutamente fresco.','matizar','Además conviene que haya estado congelado (−20 °C por 24 h o más) para eliminar parásitos como el anisakis; el limón no los mata.'),
U(20,'infancia','pescado en niños','Ofrece pescado desde los 6 meses: retrasarlo no previene la alergia y puede aumentarla. Empieza con pescados magros de sabor suave y en porciones sin espinas.','ok','Coincide con la Guía de alimentación complementaria del MSP (2017).'),
U(21,'infancia','aceptación del pescado','Para que los niños acepten el pescado: que lo vean en la mesa familiar, ofrécelo al principio de la comida en porciones chicas y en formatos conocidos (milanesas al horno, croquetas, tortas, empanadas).'),
U(22,'cocina','caldo de pescado','Prepara caldo de pescado con cabeza, cola y espinazo y congélalo: sirve de base para salsas y sopas.'),
U(23,'cocina','pescado según grasa','Si no consigues el pescado de una receta, reemplázalo por otro de grasa parecida (magro: merluza, corvina, lenguado; graso: atún, salmón, lisa).'),
U(24,'cocina','perejil','Corta el perejil con tijera en lugar de picarlo para no aplastar la hoja.'),
U(25,'compra','pangasius','El pangasius importado tiene controles sanitarios y es seguro; si te lo venden con otro nombre es fraude.'),
]
