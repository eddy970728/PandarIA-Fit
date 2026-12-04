from _d import D
F = '«Recetario comunitario. Saberes, sabores y sentires», Comedor y Huerta Luz y Esperanza (Córdoba, 2021)'
def A(i, tipo, tema, c, valor='ok', nota='', pais='AR'):
    return D('ARC%02d' % i, tipo, tema, c, F, valor, nota, pais)
DATOS = [
A(1,'higiene','manos','Lavarse las manos antes de cocinar y a menudo mientras se cocina, y limpiar superficies y utensilios.'),
A(2,'higiene','contaminación cruzada','Usar tablas y cuchillos distintos para carnes, pollo o pescado crudos y para lo que se come cocido o crudo, o lavarlos entre uno y otro.'),
A(3,'conservacion','frío','Refrigerar cuanto antes lo cocinado y lo perecedero, idealmente por debajo de 5 °C.'),
A(4,'higiene','cocción segura','Cocinar los alimentos hasta que superen los 70 °C en el centro.'),
A(5,'conservacion','conservas caseras','Los microorganismos se frenan con temperatura muy alta o muy baja, mucha azúcar, mucha sal, alta acidez o falta de agua: en eso se basan las conservas.'),
A(6,'conservacion','frascos','Esterilizar frasco y tapa, llenar en caliente dejando 1 cm libre, tapar e invertir; una vez abierto, consumir en unos 15 días.','matizar','Esto sirve para dulces y mermeladas muy azucarados o conservas muy ácidas. Verduras poco ácidas o en aceite necesitan acidificación controlada o esterilización a presión por riesgo de botulismo.'),
A(7,'cocina','berenjena','Para quitarle el amargor a la berenjena, córtala, sálala bien y déjala al menos media hora; luego enjuágala con agua fría.'),
A(8,'cocina','mermelada','La mermelada está a punto cuando una gota llega entera al fondo de un vaso de agua, cuando al pasar el dedo por una cucharada fría no se vuelve a unir, o a 105-106 °C.'),
A(9,'cocina','mermelada','La proporción clásica es igual peso de pulpa y azúcar; para una mermelada menos dulce, 700 a 900 g de azúcar por kilo de pulpa.','matizar','Con menos azúcar se conserva menos tiempo: guardarla en heladera una vez abierta.'),
A(10,'cocina','yogur casero','Para hacer yogur, calienta la leche a unos 80 °C, deja entibiar, mezcla con un yogur natural, abriga el recipiente y espera 4 a 12 horas.'),
A(11,'nutricion','colores en el plato','Cuantos más colores de verduras y frutas haya en la olla, más variedad de nutrientes tiene el plato.'),
A(12,'compra','barritas caseras','Las barritas de cereal caseras cuestan una fracción de las de kiosco y llevan menos azúcar agregado.'),
A(13,'cocina','barritas','En una barrita casera tiene que haber algo que dé cuerpo (avena) y algo que una (banana, pulpa de fruta, miel, gel de chía o puré de manzana).'),
A(14,'salud','canela y clavo','La canela y el clavo de olor reducen la acidez y son buenos para el estómago.','no_usar','No hay evidencia clínica de que traten la acidez; se usan como condimento.', 'PE,AR'),
A(15,'salud','laurel','El laurel es bueno para el hígado.','no_usar','Sin evidencia en humanos; es solo un condimento.', 'PE,AR'),
]
