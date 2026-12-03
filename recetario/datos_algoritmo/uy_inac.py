from _d import D
I = '«Manual de cortes bovinos para abasto», Instituto Nacional de Carnes (INAC, Uruguay)'
A = '«Las recetas de Ana Durán», folletos con INAC'
def U(i,tipo,tema,c,f=I,valor='ok',nota=''):
    return D('UYC%02d'%i,tipo,tema,c,f,valor,nota,'UY')
DATOS = [
U(1,'cocina','corte según cocción','Cortes para cocción rápida (parrilla, horno, sartén): lomo, bife angosto y ancho, cuadril, picaña, nalga, vacío. Cortes para cocción lenta y húmeda (guisos, olla): paleta, marucha, chingolo, cogote, garrón, brazuelo.'),
U(2,'cocina','punto de la carne','Los cortes tiernos quedan más tiernos con unos 60 °C en el centro; al sacarlos del fuego suben 2 o 3 °C más. Entre 70 y 80 °C las fibras se contraen y la carne se endurece.',I,'matizar','Por seguridad, las guías (USDA) piden 63 °C con 3 minutos de reposo en cortes enteros y 71 °C en carne picada, que nunca debe quedar jugosa.'),
U(3,'cocina','cortes duros','Los cortes con mucho tejido conectivo (garrón, brazuelo, cogote) necesitan cocción lenta por encima de 80 °C en líquido para que el colágeno se vuelva gelatina.'),
U(4,'cocina','lomo','El lomo es el corte más tierno, pero se endurece si se hierve o se cocina de más: va a la parrilla, horno o sartén.'),
U(5,'compra','terneza por ubicación','La carne es más tierna de abajo hacia arriba y de adelante hacia atrás del animal: lomo, bifes y cuadril son los más tiernos; nalga, paleta y chingolo intermedios; cuadrada, peceto y aguja de segunda menos; garrón y brazuelo los más duros.'),
U(6,'compra','elegir carne','Busca carne de color rojo cereza a rojo claro (animal joven), grasa crema o nacarada y fina; en el asado, huesos chicos y redondos (las costillas grandes y chatas son de vaca adulta).'),
U(7,'cocina','cortar a contrapelo','Corta la carne en forma transversal a las fibras para que quede más tierna.'),
U(8,'cocina','churrasco que no se curve','Haz pequeños cortes poco profundos en la membrana que rodea el bife para que no se encoja ni se curve al cocinarlo; si son profundos, la carne pierde jugos.'),
U(9,'conservacion','descongelar carne','Descongelar la carne lentamente en la heladera la deja más tierna que descongelarla directamente en la cocción.'),
U(10,'conservacion','carne congelada','La carne congelada rápido y bien conservada no es de menor calidad que la refrigerada.'),
U(11,'cocina','tiernizar','La carne se puede tiernizar con marinados o con enzimas de frutas (papaína de la papaya, bromelina del ananá).'),
U(12,'cocina','cerdo con fruta','Cubrir chuletas de cerdo con manzana verde rallada al horno y mojarlas con su jugo las mantiene jugosas.',A),
U(13,'cocina','cazuelas calientes','Calienta en el horno las cazuelas de barro antes de servir para que la comida llegue caliente a la mesa.',A),
]
