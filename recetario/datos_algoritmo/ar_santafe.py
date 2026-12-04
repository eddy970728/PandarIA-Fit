from _d import D
F = '«De la A a la Z de la cocina santafesina», dir. Paula Caldo (2020)'
def A(i, tipo, tema, c, valor='ok', nota=''):
    return D('ASF%02d' % i, tipo, tema, c, F, valor, nota, 'AR')
DATOS = [
A(1,'cocina','alcauciles','Guarda los alcauciles limpios en agua con medio limón para que no se oxiden.'),
A(2,'cocina','palta','Deja el carozo en el puré de palta y cúbrelo para que se oscurezca menos.','matizar','Ayuda poco; lo que más funciona es el limón y el contacto con film sobre la superficie.'),
A(3,'cocina','pimientos asados','Para pelar pimientos, quémalos directo sobre la llama hasta que se ennegrezcan y pélalos bajo el chorro de agua.'),
A(4,'cocina','bagna cauda','En la bagna cauda el ajo no debe dorarse ni quemarse (amarga), y la salsa con crema no debe hervir fuerte para que no se corte.'),
A(5,'cocina','cremas','Las cremas con huevo se cocinan revolviendo sin parar y sin que hiervan, para que no se corten ni se peguen.'),
A(6,'cocina','tartas','Pincha la masa con un tenedor antes de hornearla en blanco para que no se formen globos.'),
A(7,'cocina','claras','No incorpores claras batidas a una preparación muy caliente: se cocinan y hacen grumos.'),
A(8,'cocina','tortas invertidas','La torta invertida o acaramelada se desmolda caliente, antes de que el caramelo se endurezca.'),
A(9,'cocina','pulpo','Al cocinar el pulpo, sumérgelo y sácalo tres veces del agua hirviendo antes de dejarlo: los tentáculos quedan enrulados.'),
A(10,'cocina','verduras amargas','Si la acelga o la espinaca están amargas, una pizca de azúcar en la sopa lo compensa sin notarse.'),
A(11,'cocina','salsas largas','Las salsas y guisos que se cocinan mucho rato se revuelven seguido y se les repone agua para que no se peguen.'),
A(12,'conservacion','dulces caseros','Al enfriar los dulces caseros no los tapes hasta que estén fríos, para que el vapor condensado no favorezca hongos.'),
A(13,'conservacion','conservas sin cocción','Un aderezo de agua, ajo, aceite, vinagre y sal en botella se conserva hasta 3 meses a temperatura ambiente.','no_usar','Ajo en mezcla poco ácida fuera de la heladera tiene riesgo de botulismo: guardar en heladera y usar en pocos días.'),
A(14,'conservacion','dulces sin agua','Hervir los quinotos solo con azúcar (sin agua) hace que se conserven mucho más tiempo.','matizar','Lo que conserva es la alta concentración de azúcar; igual hay que envasar en frascos esterilizados.'),
A(15,'nutricion','jugo «detox»','Un jugo de apio, manzana, limón y jengibre como bebida desintoxicante.','no_usar','Ningún jugo «desintoxica»: eso lo hacen el hígado y los riñones. Puede tomarse como bebida, mejor sin colar para conservar la fibra.'),
A(16,'salud','roquefort','Agregar limón al roquefort «para que no haga mal», porque es pesado.','no_usar','Sin fundamento; el roquefort es graso y salado, pero el limón no cambia eso.'),
A(17,'compra','marcas','Muchas recetas nombran marcas (polvo «Royal», avena «Quaker»), pero funcionan igual con cualquier producto equivalente.'),
]
