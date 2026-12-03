# Ayuda para escribir recetas de forma compacta (no es un país: el build ignora archivos que empiezan por «_»).
# pasos: texto con los pasos separados por «|».
# var: texto con «metodo=instrucciones» separados por «|».

def R(id, nombre, sin, cat, rac, pais, tipo, ing, pasos, var, fuente=''):
    v = {}
    for parte in var.split('|'):
        k, t = parte.split('=', 1)
        v[k.strip()] = t.strip()
    return {'id': id, 'nombre': nombre, 'sin': sin, 'cat': cat, 'rac': rac, 'pais': pais.split(','),
            'tipo': tipo.split(','), 'ing': ing, 'pasos': [p.strip() for p in pasos.split('|')], 'variantes': v, **({'fuente': fuente} if fuente else {})}
