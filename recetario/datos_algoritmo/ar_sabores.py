from _d import D
F = '«Sabores bien nuestros. Desde el Centro del país», Plan Nacional de Seguridad Alimentaria'
def A(i, tipo, tema, c, valor='ok', nota=''):
    return D('ASB%02d' % i, tipo, tema, c, F, valor, nota, 'AR')
DATOS = [
A(1,'cocina','locro','El locro está listo cuando en la superficie se forma una película seca, parecida a la nata de la leche; hay que revolver seguido para que no se pegue.'),
A(2,'cocina','legumbres y maíz','Remoja el maíz blanco y los porotos desde la víspera: se cocinan más rápido y de forma pareja.'),
A(3,'cocina','chimichurri','El chimichurri con agua, sal, ajo, laurel, orégano y ají gana sabor si macera un par de días en botella cerrada.','matizar','Con agua y ajo crudo, guardarlo en heladera y usarlo en pocos días; el ajo en medio poco ácido a temperatura ambiente tiene riesgo de botulismo.'),
A(4,'cocina','pescado de río','Cualquier pescado de río (sábalo, boga, dorado, patí) se cocina igual a la brasa: unos 45 minutos el pescado entero abierto.'),
A(5,'nutricion','pescado de río','Los pescados de río son una buena alternativa a la carne vacuna; el sábalo es el más graso.','matizar','Correcto en general; algunos, como el sábalo y el surubí, tienen bastante grasa (en su mayoría insaturada). Comprar de zonas sin contaminación.'),
A(6,'cocina','ensalada tibia','En la achicoria con panceta, une las dos partes cuando estén a temperatura parecida (ni la verdura fría ni la panceta hirviendo) y sirve enseguida.'),
A(7,'cocina','mandioca','La mandioca siempre se hierve antes de asarla u hornearla, y se le quita la fibra central.','matizar','Hervirla bien es también una medida de seguridad: la mandioca cruda tiene compuestos cianogénicos que la cocción elimina.'),
A(8,'cocina','ortiga','La ortiga se limpia con guantes; al blanquearla deja de picar y se usa como la acelga.'),
A(9,'conservacion','zapallo','El zapallo anco cosechado maduro se conserva hasta un año en un lugar fresco, seco y ventilado.'),
A(10,'cocina','pescado sin espinas','Para rellenos de pescado, hierve el pescado entero con aromáticos, enfría y saca la pulpa con cuidado de que no queden espinas.'),
A(11,'salud','borraja','La borraja se usó en té como remedio casero en enfermedades de la infancia.','no_usar','No hay evidencia de beneficio y la borraja contiene alcaloides pirrolizidínicos tóxicos para el hígado: no dar como remedio, menos a niños.'),
]
