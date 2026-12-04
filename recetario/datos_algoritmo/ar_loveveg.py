from _d import D
F = '«Clásicos a base de plantas para salvar a los pollos», Love Veg Argentina (Igualdad Animal)'
def A(i, tipo, tema, c, valor='ok', nota=''):
    return D('ALV%02d' % i, tipo, tema, c, F, valor, nota, 'AR')
DATOS = [
A(1,'cocina','seitán','El seitán cocido al vapor queda más firme y fibroso si se enfría por completo (mejor en heladera) antes de dorarlo o cortarlo.'),
A(2,'cocina','seitán','Envolver cada pieza de seitán en film y luego en aluminio evita que se deforme o se hinche durante el vapor.'),
A(3,'cocina','rebozados','Congelar 15 a 30 minutos las milanesas o nuggets ya empanados fija el rebozado y evita que suelte pan en el aceite.'),
A(4,'cocina','tofu','Envolver el tofu en papel absorbente o un repasador antes de cortarlo le quita agua y lo vuelve más crocante.'),
A(5,'nutricion','proteína vegetal','El seitán con garbanzos combina proteína de trigo y de legumbre, que se complementan.','matizar','El seitán es gluten puro: no apto para celíacos ni sensibles al gluten. El sazonador casero es muy salado: medirlo.'),
A(6,'cocina','soja texturizada','La soja texturizada se hidrata, se lava y se exprime bien antes de dorarla con aceite y condimentos.'),
]
