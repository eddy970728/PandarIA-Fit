from _d import D
F = '«Nuestros alimentos tradicionales», ministerios de Desarrollo Social del MERCOSUR'
def A(i, tipo, tema, c, valor='ok', nota='', pais='AR,BR,PY,UY,VE'):
    return D('AMS%02d' % i, tipo, tema, c, F, valor, nota, pais)
DATOS = [
A(1,'salud','mandioca brava','Solo la mandioca «mansa» es para comer; la «brava» tiene mucha linamarina, que en el cuerpo se convierte en cianuro.','matizar','Correcto. Aun la mansa debe pelarse y cocinarse bien; nunca comer mandioca cruda ni sus hojas sin cocción prolongada.'),
A(2,'cocina','casabe','Para el casabe, la yuca rallada se prensa con fuerza (sebucán o paño) hasta sacar todo el jugo, que es tóxico, antes de cocinarla en el budare.','ok','', 'VE'),
A(3,'cocina','chipa','La masa de chipa asada en palo se humedece con salmuera y no con leche, porque la leche hace que se dore por fuera antes de cocinarse por dentro.','ok','', 'PY,AR'),
A(4,'cocina','fritura','Si las tortitas llevan carne cruda, se fríen en aceite apenas caliente para que se cocinen por dentro; si la carne ya está cocida, en aceite muy caliente.','ok','', 'PY,AR'),
A(5,'cocina','maíz con ceniza','Hervir el maíz con ceniza (nixtamalizar) permite pelar el grano para hacer la masa de los tamales; luego se enjuaga muy bien.','matizar','Además de ablandar, la nixtamalización libera la niacina del maíz y mejora su valor nutritivo. Usar ceniza limpia de leña sin tratar, o cal alimentaria.', 'AR,BO'),
A(6,'cocina','charque','Al cocinar con charque (carne seca salada) no se agrega sal hasta el final, y se remoja la noche anterior.','ok','', 'AR,PY'),
A(7,'cocina','caldo de gallina','El caldo de gallina se sala recién cuando rompe el hervor.','matizar','Es costumbre; no cambia el resultado de forma importante. Lo relevante es no salarlo de más.', 'PY'),
A(8,'nutricion','maíz y mandioca','El maíz y la mandioca son la base energética tradicional de la región y no tienen gluten.','matizar','No tienen gluten, pero las recetas suelen sumar harina de trigo; y la mandioca aporta muy poca proteína: combinarla con queso, huevo, carne o legumbres.'),
]
