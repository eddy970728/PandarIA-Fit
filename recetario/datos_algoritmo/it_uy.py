from _d import D
F = '«La cocina italiana en Uruguay», Embajada de Italia en Uruguay (2023)'
def I(i,tipo,tema,c,valor='ok',nota=''):
    return D('ITU%02d'%i,tipo,tema,c,F,valor,nota,'IT')
DATOS = [
I(1,'cocina','pan para bruschetta','Para bruschetta usa pan del día anterior con miga firme y calienta antes la asadera.'),
I(2,'cocina','pasta rellena','El relleno de la pasta fresca debe estar frío al armarla: prepáralo primero.'),
I(3,'cocina','canelones','No llenes de más los canelones: el relleno que se sale se quema.'),
I(4,'cocina','risotto','Para risotto usa arroz de grano grande y ovalado (arborio o carnaroli), agrega el caldo caliente de a poco y revuelve con cuchara de madera; está en unos 14 minutos.'),
I(5,'cocina','peperonata','Pelar los morrones los hace más digeribles y se cocinan más rápido.'),
I(6,'cocina','minestrone','Para un minestrone cremoso usa poca agua, corta las verduras chicas y cocina lento; licuar un cuarto lo espesa. Es más rico al día siguiente.'),
I(7,'cocina','ragù','La leche en el ragù suaviza la acidez del tomate.'),
I(8,'cocina','ñoquis','Para ñoquis livianos usa papas hervidas sin sal y la menor cantidad posible de harina.'),
I(9,'cocina','masa de pizza','Amasa estirando y doblando la masa sobre sí misma para que tome aire; si tienes tiempo, déjala 24 horas en la heladera.'),
I(10,'conservacion','passata casera','Al esterilizar frascos de conserva a baño de María pon un paño entre ellos para que no se golpeen; guárdalos en lugar oscuro y fresco con la fecha.','matizar','El tomate es poco ácido para conservar con seguridad: agrega 1 cucharada de jugo de limón o 1/4 cucharadita de ácido cítrico por cada 500 ml (recomendación USDA) para evitar el botulismo.'),
I(11,'cocina','tiramisù','Saca el mascarpone de la heladera 5 minutos antes y moja las galletas en el café solo un instante.'),
I(12,'higiene','huevo crudo en postres','Tiramisù, salame de chocolate y zabaione llevan huevo crudo o poco cocido.','matizar','Usa huevos muy frescos o pasteurizados, sobre todo para embarazadas, niños y mayores.'),
I(13,'cocina','pascualina','Espolvorea pan rallado sobre la masa de abajo para que el relleno no la humedezca.'),
I(14,'cocina','tartas económicas','Si la verdura no alcanza o está cara, agrega arroz hervido o ricota al relleno de la pascualina; sirven también las hojas de remolacha.'),
I(15,'cocina','berenjenas','Para croquetas de berenjena, hiérvelas con sal y vinagre y escúrrelas con peso encima para quitarles el agua.'),
I(16,'cocina','pescado al horno','Seca el pescado con papel por dentro y por fuera antes de condimentarlo.'),
I(17,'cocina','cazón salado','El cazón salado se desala 2 días en agua, cambiándola 2 o 3 veces por día.'),
I(18,'cocina','costoletta','La milanesa de ternera se sala después de freírla, no antes.'),
I(19,'compra','aceite de oliva uruguayo','Uruguay produce más de 30 marcas de aceite de oliva de buena calidad.'),
I(20,'cocina','recortes de masa','Con los recortes de masa de pasta se pueden hacer tallarines o cintas: no se desperdicia nada.'),
]
