# Libro de recetas de PandarIA · Italia (cocina italiana en Uruguay), tanda 4: rellenos, pescados y carnes.
# Fuente: «La cocina italiana en Uruguay», Embajada de Italia (2023). Solo datos; pasos redactados por PandarIA.
# No se incluyen: rollitos de baccalà (sin cantidades) y milanesa a la napolitana (falta la lista de ingredientes en el PDF).
# Pescado entero: se cuenta un 55 % de parte comestible.
from _r import R

FUENTE = '«La cocina italiana en Uruguay», Embajada de Italia en Uruguay, cur. Cristina Dalla Vecchia (2023)'

RECETAS = [
R('IT29', 'Tomates rellenos de verdura', 'tomates rellenos de acelga gratinados', 'preparado', 5, 'IT,UY', 'almuerzo,cena,guarnicion',
  '11529:750,11147:400,11282:110,11215:3,01123:50,01032:20,01001:15,04053:14,02047:2',
  'Hierve la acelga (o espinaca), escúrrela y saltéala con la cebolla y el ajo en aceite de oliva; une con un huevo batido y queso rallado hasta que no quede líquido.|Corta la tapa de los tomates y ahuécalos sin romperlos.|Rellena, pon un copete de manteca y tapa con la parte cortada o salsa blanca.|Ponlos apretados en una cacerola con un poco de aceite y 3 cm de agua, tapa a fuego hasta que se levante la piel y termina en el horno hasta dorar. (Queso, manteca y aceite supuestos.)',
  'cocina_gas=Cacerola tapada y luego horno.|horno_electrico=Terminar a 200 °C, 15 minutos.'),
R('IT30', 'Tomates rellenos de carne', 'tomates rellenos con estofado', 'preparado', 5, 'IT,UY', 'almuerzo,cena',
  '11529:750,23602:750,04060:14,11297:4,01123:50,01032:20,18079:30,01001:15,02047:3',
  'Haz un estofado con la carne, déjalo reposar y procésalo.|Mézclalo con el huevo batido, queso rallado, pan rallado y una cucharada de perejil hasta tener una pasta firme.|Corta los tomates por la mitad, quítales las semillas, sálalos, rellena, pon un copete de manteca y une las mitades.|Ponlos ajustados en una cacerola aceitada con agua hasta la mitad, tapa hasta que levante la piel y termina en el horno hasta dorar. (Queso, pan rallado y manteca supuestos.)',
  'cocina_gas=Cacerola tapada y luego horno.|horno_electrico=Terminar a 200 °C, 15 a 20 minutos.'),
R('IT31', 'Rollitos de cazón con membrillo', 'cazón dulce en crema', 'preparado', 4, 'UY,IT', 'almuerzo,cena',
  '+cazón:700,+dulce de membrillo:250,09298:100,01001:50,11297:4,01053:250,04060:14,02027:1',
  'Desala el cazón 2 días cambiando el agua 2 o 3 veces por día; quítale la piel y las espinas y córtalo en tiras de 5 a 6 cm.|Pisa el membrillo con orégano, pimienta blanca, perejil y las pasas.|Unta las tiras, enróllalas y átalas.|Ponlos apretados en una cacerola con un poco de aceite, cubre con la crema, copetes de manteca y pasas, y cocina a fuego mínimo hasta que tomen color caramelo, agregando leche si se secan. Va con polenta.',
  'cocina_gas=Cacerola antiadherente a fuego mínimo, vigilando.'),
R('IT32', 'Trucha al horno con grapa y romero', 'trota alla grappa', 'preparado', 2, 'IT,UY', 'almuerzo,cena',
  '15241:550,01001:28,02047:2',
  'Limpia la trucha abriéndola solo por debajo y sécala con papel.|Rellena con ramitas de romero, sal, pimienta y un buen chorro de grapa.|Pon cubitos de manteca encima, sal y otro chorro de grapa.|Hornea 30 a 40 minutos. Sirve con papas asadas con piel. (El alcohol se evapora en la cocción y no se cuenta.)',
  'horno_electrico=200 °C, 30 a 40 minutos.|parrilla=En papel aluminio cerrado, brasa media, 30 minutos.'),
R('IT33', 'Corvina al horno con morrones', 'corvina entera rellena de morrón', 'preparado', 2, 'IT,UY', 'almuerzo,cena',
  '15020:550,11821:150,04053:27,02047:2',
  'Limpia la corvina abriéndola por debajo y sécala bien.|Rellénala con morrones y especias, sal y pimienta.|Ponla sobre ramitas de romero, con cubitos de manteca o aceite de oliva por encima.|Hornea 30 a 40 minutos. (Se supusieron 150 g de morrón y 2 cucharadas de aceite.)',
  'horno_electrico=200 °C, 30 a 40 minutos.|parrilla=Abierta, con escamas hacia abajo, brasa media.'),
R('IT34', 'Stocco a la mammolesa', 'bacalao seco con repollo y tomate (Calabria)', 'preparado', 4, 'IT,UY', 'almuerzo,cena',
  '15015:500,11282:220,11821:150,11215:6,02027:2,02028:7,11529:400,11109:500,04053:27,02047:3',
  'Blanquea el repollo y escúrrelo.|Saltea en aceite la cebolla, el morrón y el ajo picados; agrega el orégano, el pimentón y el tomate y cocina 15 minutos.|Suma el repollo 5 a 10 minutos y luego el pescado remojado en trozos; salpimienta y cocina hasta que esté tierno. (El stocco es bacalao secado al aire y remojado: se usa un pescado blanco magro; aceite supuesto: 2 cucharadas.)',
  'cocina_gas=Cacerola a fuego medio-bajo.'),
R('IT35', 'Palometa con repollo y tomate', 'versión uruguaya del stocco', 'preparado', 4, 'UY,IT', 'almuerzo,cena',
  '+palometa:500,11282:220,11821:150,11215:6,02027:2,02028:7,11547:400,11109:500,04053:27,02047:3',
  'Blanquea el repollo y escúrrelo.|Saltea en aceite la cebolla, el morrón y el ajo; agrega orégano, pimentón y la salsa de tomate 15 minutos.|Suma el repollo 5 a 10 minutos y luego la palometa en trozos hasta que esté tierna. (Aceite supuesto: 2 cucharadas.)',
  'cocina_gas=Cacerola a fuego medio-bajo.'),
R('IT36', 'Costoletta a la milanesa', 'chuleta de ternera empanada en manteca clarificada', 'preparado', 4, 'IT', 'almuerzo,cena',
  '+ternera:800,01001:80,01123:175,18079:150,02047:3,09152:20',
  'Quita la grasa visible de las chuletas, limpia el hueso y aplana la carne sin afinarla demasiado.|Pásalas 2 o 3 veces por huevo batido y pan rallado y presiona el empanado con la hoja de un cuchillo.|Fríelas 2 o 3 minutos por lado en manteca clarificada espumosa, bañando el hueso.|Escúrrelas, sala recién ahora y sirve con limón. (De los 300 g de manteca y pan rallado se cuenta lo que queda en la carne.)',
  'cocina_gas=Sartén grande a fuego medio.|horno_electrico=Versión liviana: 200 °C, 20 minutos dando vuelta.|freidora_aire=200 °C, 12 minutos.'),
R('IT37', 'Pollo a la cacciatora', 'pollo al vino blanco con verduras', 'preparado', 4, 'IT', 'almuerzo,cena',
  '05094:700,20081:20,11529:300,14106:200,11143:40,11215:6,11124:140,11282:220,04053:41,02047:4',
  'Sofríe 10 minutos en aceite de oliva el apio, las zanahorias y el ajo picados y las cebollas en rodajas, con sal y pimienta.|Enharina el pollo en trozos y dóralo en la misma sartén 30 minutos.|Moja con el vino, deja evaporar y suma los tomates pelados y picados con romero.|Cocina 5 minutos destapado a fuego alto y luego tapado a fuego bajo hasta que esté hecho. (Aceite y harina supuestos.)',
  'cocina_gas=Sartén honda o cacerola a fuego medio y luego bajo.|olla_presion=12 minutos después de dorar.'),
]
