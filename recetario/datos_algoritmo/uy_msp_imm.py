from _d import D
C = '«11 claves para una alimentación saludable», Ministerio de Salud Pública de Uruguay (Guía alimentaria para la población uruguaya)'
M = '«Manual para manipuladores de alimentos», Intendencia de Montevideo con OPS/OMS (2006)'
CU = '«Recetario Cocina Uruguay», programa Cocina Uruguay, Intendencia de Montevideo'
UN = '«Cocinales hoy, es para siempre», UNICEF Uruguay (2019)'
CN = '«Libro de recetas del Concurso Nacional de Cocina 2024», Cocina Uruguay, Intendencia de Montevideo'
ME = '«Meriendas saludables», Ministerio de Salud Pública de Uruguay, Área Programática Nutrición'
def U(i,tipo,tema,c,f,valor='ok',nota=''):
    return D('UY%03d'%i,tipo,tema,c,f,valor,nota,'UY')
DATOS = [
U(1,'salud','comer con atención','Come despacio, sin televisión ni celular y, cuando puedas, acompañado: frente a pantallas se come más y se picotea.',C),
U(2,'nutricion','ultraprocesados','Basa tu alimentación en alimentos naturales o poco procesados y deja los ultraprocesados (snacks, galletitas rellenas, alfajores, nuggets, refrescos) para excepciones.',C),
U(3,'nutricion','desayuno y horarios','Respeta horarios de comida y no te saltees comidas; un desayuno con lácteo, pan y fruta ayuda a no picotear después.',C,'matizar','Saltear el desayuno no es dañino para todos; lo importante es el total del día y evitar el picoteo.'),
U(4,'cocina','cocinar en casa','Cocinar en casa te deja elegir ingredientes, método de cocción y cuánta sal y azúcar llevan las comidas.',C),
U(5,'salud','publicidad','La publicidad de alimentos busca vender, no informar: no existen alimentos mágicos.',C),
U(6,'deporte','actividad física','Suma al menos 150 minutos de actividad física por semana; vale en tramos de 10 minutos, y conviene pasar menos tiempo sentado.',C,'matizar','La OMS ya no exige tramos mínimos de 10 minutos: cualquier movimiento suma.'),
U(7,'nutricion','agua','Prefiere siempre el agua; refrescos, jugos artificiales, aguas saborizadas, energizantes y bebidas deportivas aportan azúcar innecesaria.',C),
U(8,'nutricion','refresco diario','Una lata diaria de refresco azucarado puede sumar unos 2,5 kg de peso en un año.',C,'matizar','Es una estimación teórica por calorías; el cuerpo compensa en parte.'),
U(9,'nutricion','medio plato de verduras','Llena medio plato con verduras en almuerzo y cena y come 3 frutas al día, de muchos colores.',C),
U(10,'cocina','verduras sin fritura','Las verduras van bien crudas, hervidas, al horno, al vapor o a la parrilla; evita freírlas.',C),
U(11,'nutricion','legumbres y saciedad','Las legumbres dan saciedad y ayudan a no tener hambre por más tiempo.',C),
U(12,'nutricion','aceite vs otras grasas','Cocina con aceite en lugar de grasa de vaca, cerdo o manteca, pero en poca cantidad.',C),
U(13,'nutricion','grasas trans','Evita productos con «grasa vegetal hidrogenada» o «aceite vegetal hidrogenado» en los ingredientes: probablemente tienen grasas trans.',C),
U(14,'cocina','métodos de cocción','Prefiere la plancha, el hervido o el vapor antes que la fritura; quita la grasa visible de la carne y la piel del pollo antes de cocinar.',C),
U(15,'nutricion','pan vs bizcochos','Elige pan en lugar de bizcochos, masitas y alfajores, que tienen mucha grasa.',C),
U(16,'nutricion','pescado','Come pescado al menos una vez por semana (fresco, congelado o en lata); sardina, atún, salmón, palometa, lisa y anchoa tienen más omega 3.',C),
U(17,'salud','carnes procesadas','Limita fiambres, embutidos, panchos, hamburguesas y nuggets: su consumo frecuente se asocia a enfermedad cardiovascular y cáncer.',C),
U(18,'nutricion','sal y azúcar','No superes 1 cucharadita de sal y unas 10 cucharaditas de azúcar al día (sumando lo que traen los productos).',C,'matizar','Coincide con la OMS (menos de 5 g de sal y menos del 10 % de las calorías en azúcares libres). El folleto también dice 2 ½ cucharadas de azúcar, que es lo mismo expresado distinto.'),
U(19,'nutricion','gusto por la sal','El gusto por lo salado y lo dulce se reeduca: si bajas la sal de a poco, no notas el cambio.',C),
U(20,'nutricion','salsas y sal','Dos cucharadas de mayonesa, kétchup o salsa golf, o una de mostaza, ya son cerca del 10 % de la sal diaria.',C),
U(21,'compra','pan con menos sal','En Uruguay hay panaderías identificadas que hacen pan con menos sodio: búscalas.',C),
# Manual de manipuladores
U(30,'higiene','temperaturas seguras','Cocina los alimentos a más de 70 °C en todo su interior, mantén la comida caliente a más de 60 °C y la fría a menos de 5 °C.',M),
U(31,'higiene','2 horas','No dejes alimentos perecederos más de 2 horas a temperatura ambiente; enfría rápido lo que no se va a comer enseguida.',M),
U(32,'higiene','recalentar','Recalienta una sola vez y a más de 70 °C.',M),
U(33,'conservacion','recongelar','El manual dice que los alimentos se congelan una sola vez.',M,'matizar','Lo descongelado en la heladera se puede volver a congelar (pierde calidad); lo descongelado a temperatura ambiente o en agua no.'),
U(34,'higiene','alimentos de riesgo','Salsas, cremas, mayonesa, rellenos, preparaciones con huevo o leche, carnes, pescados y comidas cocidas que se comen frías son los que más rápido se contaminan: siempre en frío.',M),
U(35,'higiene','enfermo no cocina','Si tienes vómitos, diarrea, fiebre o heridas en las manos, no prepares comida para otros.',M),
U(36,'higiene','lavado de manos','Lávate las manos antes y después de tocar alimentos, después de tocar crudos, ir al baño, tocar dinero, basura o la cara, fumar o comer: hasta el codo, con jabón y cepillando las uñas.',M),
U(37,'higiene','desinfectar verduras','Lava frutas y verduras bajo el chorro y, las que se comen crudas, desinféctalas 5 minutos en agua con hipoclorito (1 cucharadita por litro) y enjuaga.',M,'matizar','Usa lavandina apta para desinfectar agua, sin perfume, y respeta la dilución de la etiqueta.'),
U(38,'higiene','agua no potable','Para potabilizar agua: 1 gota de hipoclorito por litro y 30 minutos de reposo, o hervirla 3 minutos.',M),
U(39,'conservacion','heladera ordenada','En la heladera guarda carnes, aves, pescados y huevos crudos abajo y tapados para que no goteen sobre lo cocido.',M),
U(40,'conservacion','latas abiertas','No guardes una lata abierta en la heladera: pasa el contenido a un recipiente tapado.',M),
U(41,'conservacion','primero lo viejo','En la alacena pon lo nuevo detrás de lo viejo y revisa las fechas.',M),
U(42,'higiene','tóxicos aparte','Guarda detergentes e insecticidas lejos de los alimentos y nunca uses envases de comida para guardarlos (ni al revés).',M),
U(43,'higiene','lavar utensilios','Lava utensilios con detergente, enjuaga, desinfecta (agua a 80 °C 1 minuto o hipoclorito 1 cucharada en 5 litros, 5 minutos) y deja secar al aire, sin trapo.',M),
U(44,'higiene','mascotas','No dejes que las mascotas entren a la zona donde preparas comida.',M,'matizar','Pensado para comercios; en casa, al menos mantenlas fuera de la mesada.'),
# Meriendas saludables
U(50,'infancia','merienda escolar','La mejor merienda es una fruta de estación; otras buenas opciones son frutos secos sin sal, lácteos sin exceso de azúcar o grasa y preparaciones caseras.',ME),
U(51,'cocina','repostería con aceite','En tortas, galletitas y scones caseros usa aceite en lugar de manteca o margarina.',ME),
U(52,'nutricion','pan integral','Para refuerzos y sándwiches, prefiere pan integral.',ME),
U(53,'infancia','agua en la escuela','Que los niños tomen agua durante el horario escolar, sobre todo con calor o actividad física.',ME),
U(54,'conservacion','galletitas en frasco','Guarda galletitas, granola y mezclas de frutos secos en frasco de vidrio tapado en lugar seco y fresco.',ME),
U(55,'cocina','fruta en masas','Al agregar fruta picada a una masa de muffins, pásala antes por la harina para que no se vaya al fondo.',ME),
U(56,'salud','sobrepeso infantil','En Uruguay 1 de cada 10 niños pequeños y 1 de cada 3 adolescentes tienen sobrepeso u obesidad.',ME,'matizar','Dato del folleto del MSP; para usarlo en la app conviene citar la cifra más reciente.'),
# Cocina Uruguay (Intendencia de Montevideo)
U(60,'conservacion','leche en polvo','Para reconstituir leche en polvo: 100 g (10 cucharadas) en 1 litro de agua hervida y enfriada, agregada de a poco revolviendo; si no se usa enseguida, a la heladera, y al calentarla no hacerla hervir.',CU),
U(61,'cocina','guisos variados','En guisos de verduras y arroz se pueden cambiar las verduras según lo que haya en casa: lo importante es la variedad.',CU),
U(62,'cocina','legumbres en remojo','Remoja porotos 12 horas y lentejas un rato antes de cocinarlas: se cocinan más rápido y parejo.',CU),
U(63,'cocina','sustituir verduras','El relleno de espinaca de una polenta o tarta acepta acelga, brócoli, lechuga o puré de zapallo.',CU),
# Cocinales hoy (UNICEF)
U(70,'infancia','sin sal en menores de 3','No agregues sal a las comidas de niños menores de 3 años; para el resto de la familia, sala al final y con moderación.',UN,'matizar','Las guías internacionales (OMS, AAP) hablan de no agregar sal antes del año; después, poca. El libro es más estricto, cosa que no perjudica.'),
U(71,'cocina','hierbas en vez de sal','Usa hierbas y especias para dar sabor y así poner menos sal.',UN),
U(72,'cocina','comida casera','Cocinar en casa permite saber cuánta sal, azúcar y qué tipo de grasa lleva la comida; ningún producto envasado reemplaza a la comida casera.',UN),
U(73,'infancia','cocinar en familia','Involucrar a niños y adolescentes en planificar y preparar comidas los motiva a probar alimentos y sabores nuevos.',UN),
U(74,'cocina','berenjena con sal','Para dorar berenjena en láminas, ponles sal gruesa 10 minutos y sécalas con papel antes de cocinar.',UN),
U(75,'cocina','rebozado al horno','Milanesas, croquetas y verduras rebozadas pueden hacerse al horno en asadera aceitada, dándolas vuelta; agrega salvado de avena al pan rallado para sumar fibra.',UN),
U(76,'cocina','bananas pasadas','Las bananas muy maduras sirven para pan de banana o budines.',UN),
U(77,'cocina','desmoldar helados','Para desmoldar helados caseros, pasa el molde unos segundos por agua caliente.',UN),
U(78,'cocina','scones tiernos','Para scones tiernos, une los ingredientes sin amasar.',UN),
U(79,'cocina','legumbres en postres','Los porotos negros procesados sirven de base para brownies con menos harina y más fibra.',UN),
# Concurso Nacional de Cocina 2024 (Cocina Uruguay)
U(90,'cocina','lavar quinoa','Lava la quinoa bajo el chorro hasta que el agua salga transparente (quita el amargor) y cocínala con el doble de agua.',CN),
U(91,'cocina','huevo poché','Para pochar huevos: agua apenas hirviendo con un chorro de vinagre, un remolino y el huevo al centro 3 minutos.',CN),
U(92,'cocina','berenjena sin fritura','Las berenjenas en fetas quedan tiernas en plancha muy caliente salpicada con gotas de agua, sin freírlas.',CN),
U(93,'cocina','sofreír en agua','Para bajar la grasa, la cebolla, el morrón y el puerro se pueden «sofreír» en agua hasta que estén tiernos.',CN),
U(94,'higiene','lavar huevos','El libro indica lavar los huevos antes de usarlos.',CN,'matizar','Lávalos justo antes de romperlos, nunca antes de guardarlos (el lavado quita la cutícula protectora).'),
U(95,'cocina','fondo de la sartén','Después de dorar pollo o carne, cocina las verduras en la misma sartén sin lavarla para aprovechar el sabor.',CN),
U(96,'cocina','hojas de remolacha','Las hojas y tallos de la remolacha se aprovechan como la acelga: en tartas, rellenos o salteados.',CN),
U(97,'infancia','legumbres para niños','Las hamburguesas o albóndigas de lentejas son una buena puerta de entrada para que niños que rechazan legumbres las coman.',CN),
]
