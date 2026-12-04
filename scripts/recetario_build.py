#!/usr/bin/env python3
"""Construye el Libro de recetas de PandarIA a partir de recetario/paises/*.py.

- Lee los alimentos de la app (ALIM_RAW = USDA, ALIM_BR_RAW = TACO) y las recetas existentes (ALIM_REC_RAW) de www/index.html.
- Comprueba que cada ingrediente exista en la base de la app (si falta uno, la receta no se publica).
- Calcula macros totales, por ración y por 100 g con el mismo método que la app (suma de ingredientes).
- Genera recetario/recetario.json, recetario/recetario.tsv (para la hoja), recetario/ingredientes.json
  y recetario/alim_rec_nuevas.txt (líneas listas en formato ALIM_REC_RAW, para cuando se decida pasarlas a la app).
"""
import json, os, re, sys, importlib.util, glob

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML = os.path.join(RAIZ, 'www', 'index.html')
DIR = os.path.join(RAIZ, 'recetario')

PAISES = {'UY': 'Uruguay', 'CU': 'Cuba', 'MX': 'México', 'BR': 'Brasil', 'US': 'Estados Unidos',
          'ES': 'España', 'VE': 'Venezuela', 'AR': 'Argentina', 'IT': 'Italia', 'CO': 'Colombia', 'PY': 'Paraguay', 'PE': 'Perú', 'BO': 'Bolivia', 'CL': 'Chile'}
TIPOS = ['desayuno', 'almuerzo', 'cena', 'merienda', 'snack', 'postre', 'salsa', 'bebida', 'guarnicion']
METODOS = {
    'cocina_gas': 'Hornalla o fogón a gas',
    'anafe': 'Anafe eléctrico, vitrocerámica o inducción',
    'horno_electrico': 'Horno eléctrico',
    'horno_gas': 'Horno a gas',
    'parrilla': 'Parrilla (carbón o leña)',
    'fogon': 'Fogón o cocina de leña',
    'freidora_aire': 'Freidora de aire',
    'olla_presion': 'Olla a presión',
    'microondas': 'Microondas',
    'sin_coccion': 'Sin cocción',
}
ALERG = {'L': 'leche', 'H': 'huevo', 'G': 'gluten', 'M': 'maní', 'N': 'frutos secos', 'S': 'soja',
         'P': 'pescado', 'C': 'mariscos', 'Z': 'sésamo'}


def bloque(s, nombre):
    i = s.find('const ' + nombre + '=`')
    a = s.find('`', i) + 1
    return [l for l in s[a:s.find('`', a)].strip().split('\n') if l.strip()]


def cargar_app():
    s = open(HTML, encoding='utf8').read()
    alim = {}
    for nombre, fuente in (('ALIM_RAW', 'USDA'), ('ALIM_BR_RAW', 'TACO')):
        for l in bloque(s, nombre):
            id_, n, syn, cat, k, p, c, g, f, a, na, fl, por = l.split('|')
            num = lambda v: None if v.strip() == '' else float(v)
            alim[id_] = dict(id=id_, n=n, cat=cat, k=float(k), p=float(p), c=float(c), g=float(g),
                             f=num(f), na=num(na), fl=fl.strip(), fuente=fuente)
    rec = {}
    for l in bloque(s, 'ALIM_REC_RAW'):
        id_, n, syn, cat, rac, ing, por = l.split('|')
        rec[id_] = dict(id=id_, nombre=n, sin=syn, cat=cat, rac=int(rac), ing=ing)
    return alim, rec


SIN_FUENTE = 'Por verificar: receta escrita por PandarIA sin fuente citada'


def cargar_paises():
    sys.path.insert(0, os.path.join(DIR, 'paises'))
    out = []
    for ruta in sorted(glob.glob(os.path.join(DIR, 'paises', '*.py'))):
        if os.path.basename(ruta).startswith('_'):
            continue
        spec = importlib.util.spec_from_file_location(os.path.basename(ruta)[:-3], ruta)
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
        out.append((os.path.basename(ruta), m))
    return out


def cargar_complementaria(alim):
    """Ingredientes que aún no están en la app, con valores y fuente (recetario/base_complementaria.py)."""
    spec = importlib.util.spec_from_file_location('base_complementaria', os.path.join(DIR, 'base_complementaria.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    comp = {}
    for n, d in m.COMP.items():
        if 'alias' in d:
            comp[n] = dict(id=d['alias'], fuente_txt=d['fuente'], est=True, alias=True)
            continue
        if 'calc' in d:
            tot = sum(d['calc'].values())
            v = {x: sum((alim[i][x] or 0) * q for i, q in d['calc'].items()) / tot for x in 'kpcgf'}
            na = sum((alim[i]['na'] or 0) * q for i, q in d['calc'].items()) / tot
            d = dict(d, k=round(v['k']), p=round(v['p'], 1), c=round(v['c'], 1), g=round(v['g'], 1), f=round(v['f'], 1), az=None, na=round(na))
        id_ = 'X:' + n
        alim[id_] = dict(id=id_, n=n[0].upper() + n[1:], cat=d.get('cat', ''), k=float(d['k']), p=float(d['p']), c=float(d['c']),
                         g=float(d['g']), f=d.get('f'), na=d.get('na'), az=d.get('az'), fl=d.get('fl', ''), fuente='complementaria')
        comp[n] = dict(id=id_, fuente_txt=d['fuente'], est=bool(d.get('est')), alias=False)
    return comp


COMP = {}


def valores_comp(n, alim):
    c = COMP.get(n)
    if not c:
        return {}
    a = alim[c['id']]
    return dict(por_100g=dict(kcal=a['k'], carbohidratos_g=a['c'], proteinas_g=a['p'], grasas_g=a['g'], fibra_g=a['f'], sodio_mg=a['na']),
                tipo_dato='equivale a un alimento de la app' if c['alias'] else ('estimado o calculado' if c['est'] else 'publicado'),
                fuente=c['fuente_txt'])


def calcular(ing, alim):
    """Ingredientes «id:g» de la base o «+nombre:g» para uno que aún no está en la base (ingrediente por añadir).
    Si el «+nombre» está en la base complementaria, se calcula con sus valores (y sigue en la lista por añadir a la app)."""
    items, faltan = [], []
    for x in ing.split(','):
        x = x.strip()
        i, g = x.rsplit(':', 1)
        if i.startswith('+'):
            n = i[1:].strip()
            if n in COMP:
                items.append((COMP[n]['id'], float(g), n))
                continue
            faltan.append((n, float(g)))
            continue
        if i not in alim:
            raise KeyError(i)
        items.append((i, float(g), None))
    tot = sum(x[1] for x in items) + sum(g for _, g in faltan)
    v = {m: 0.0 for m in 'kpcgf'}
    na = 0.0
    fl = set()
    for i, g, _ in items:
        a = alim[i]
        for m in 'kpcgf':
            v[m] += (a[m] or 0) * g / 100
        na += (a['na'] or 0) * g / 100
        fl |= set(a['fl'])
    return items, faltan, tot, v, na, fl


def r1(x):
    return round(x + 1e-9, 1)


def main():
    alim, rec_app = cargar_app()
    COMP.update(cargar_complementaria(alim))
    recetas, errores, pend, ingr_extra, por_anadir = [], [], {}, {}, {}
    vistos = set()
    for fichero, m in cargar_paises():
        for r in getattr(m, 'RECETAS', []):
            r = dict(r)
            r.setdefault('fuente', getattr(m, 'FUENTE', '') or SIN_FUENTE)
            if r['id'] in vistos:
                errores.append(f"{fichero}: id repetido {r['id']}")
                continue
            vistos.add(r['id'])
            if r['id'] in rec_app:  # receta que ya estaba en la app
                base = rec_app[r['id']]
                r.setdefault('nombre', base['nombre']); r.setdefault('sin', base['sin'])
                r.setdefault('cat', base['cat']); r.setdefault('rac', base['rac']); r.setdefault('ing', base['ing'])
                r['en_app'] = True
            else:
                r['en_app'] = False
            for t in r['tipo']:
                if t not in TIPOS: errores.append(f"{r['id']}: tipo desconocido {t}")
            for k in r.get('variantes', {}):
                if k not in METODOS: errores.append(f"{r['id']}: método desconocido {k}")
            for p in r['pais']:
                if p not in PAISES: errores.append(f"{r['id']}: país desconocido {p}")
            try:
                items, faltan, tot, v, na, fl = calcular(r['ing'], alim)
            except KeyError as e:
                errores.append(f"{r['id']} {r['nombre']}: ingrediente {e} no está en la base")
                continue
            rac = r['rac']
            fl.discard('A'); fl.discard('V')
            r['ingredientes'] = [dict(id=(None if n else i), nombre=(n if n else alim[i]['n']), gramos=g,
                                      fuente=('base complementaria' if n else alim[i]['fuente'])) for i, g, n in items] + \
                                [dict(id=None, nombre=n, gramos=g, fuente='por añadir') for n, g in faltan]
            r['peso_total_g'] = round(tot)
            r['racion_g'] = round(tot / rac)
            for n, g in faltan:
                por_anadir.setdefault(n, []).append(r['id'])
            comp_usados = [n for _, _, n in items if n]
            for n in comp_usados:
                por_anadir.setdefault(n, []).append(r['id'])
            if comp_usados:
                r['macros_con_base_complementaria'] = sorted(set(comp_usados))
            if faltan:
                r['macros_pendientes'] = 'Faltan en la base: ' + ', '.join(n for n, _ in faltan)
                r['macros_racion'] = None; r['macros_100g'] = None
                r['_desvio_kcal'] = 0
            else:
                kcal_check = 4 * v['p'] + 4 * v['c'] + 9 * v['g']
                r['macros_racion'] = dict(kcal=round(v['k'] / rac), carbohidratos_g=r1(v['c'] / rac), proteinas_g=r1(v['p'] / rac),
                                          grasas_g=r1(v['g'] / rac), fibra_g=r1(v['f'] / rac), sodio_mg=round(na / rac))
                r['macros_100g'] = dict(kcal=round(v['k'] / tot * 100), carbohidratos_g=r1(v['c'] / tot * 100),
                                        proteinas_g=r1(v['p'] / tot * 100), grasas_g=r1(v['g'] / tot * 100),
                                        fibra_g=r1(v['f'] / tot * 100), sodio_mg=round(na / tot * 100))
                r['_desvio_kcal'] = round(abs(kcal_check - v['k']) / max(v['k'], 1) * 100, 1)
            r['alergenos'] = [ALERG[x] for x in 'LHGMNSPCZ' if x in fl]
            recetas.append(r)
        for p, lista in getattr(m, 'PENDIENTES', {}).items():
            pend.setdefault(p, []).extend(lista)
        for p, lista in getattr(m, 'INGREDIENTES_PAIS', {}).items():
            ingr_extra.setdefault(p, []).extend(lista)

    # Ingredientes por país: los de sus recetas + los típicos que se listan aparte
    ingr = {}
    for p in PAISES:
        ids = []
        for r in recetas:
            if p in r['pais']:
                ids += [x['id'] for x in r['ingredientes'] if x['id']]
        ids += ingr_extra.get(p, [])
        faltan = [i for i in ids if i not in alim]
        errores += [f"INGREDIENTES_PAIS {p}: {i} no está en la base" for i in faltan]
        uniq = sorted({i for i in ids if i in alim}, key=lambda i: (alim[i]['cat'], alim[i]['n']))
        if uniq:
            ingr[p] = [dict(id=i, nombre=alim[i]['n'], categoria=alim[i]['cat'], fuente=alim[i]['fuente'],
                            por_100g=dict(kcal=alim[i]['k'], carbohidratos_g=alim[i]['c'], proteinas_g=alim[i]['p'],
                                          grasas_g=alim[i]['g'])) for i in uniq]

    if errores:
        print('ERRORES:'); print('\n'.join(errores)); sys.exit(1)

    for r in recetas:
        if r['_desvio_kcal'] > 12:
            print(f"aviso: {r['id']} {r['nombre']} kcal vs 4/4/9 se desvía {r['_desvio_kcal']} %")

    salida = dict(
        nombre='Libro de recetas de PandarIA', version=1,
        nota=('Macros calculados por PandarIA sumando los ingredientes de la base de la app (USDA, dominio público; TACO para Brasil). '
              'Los gramos de cada ingrediente están en el estado indicado en su nombre (crudo si no dice cocido). '
              'La ración es exacta para la receta tal como está escrita; los valores por 100 g son orientativos porque al cocinar se pierde o se gana agua. '
              'Si una variante usa menos aceite o grasa, se indica en su texto. '
              'Los ingredientes que aún no están en la app se calculan con la base complementaria (recetario/base_complementaria.py), '
              'cada uno con su fuente; las recetas que la usan lo indican en «macros_con_base_complementaria».'),
        paises=PAISES, metodos=METODOS,
        recetas=[{k: v for k, v in r.items() if not k.startswith('_') and k != 'ing'} for r in recetas],
        ingredientes_por_pais=ingr,
        ingredientes_por_anadir=[dict(nombre=n, recetas=sorted(set(ids)), **valores_comp(n, alim)) for n, ids in sorted(por_anadir.items())],
        pendientes=pend)
    json.dump(salida, open(os.path.join(DIR, 'recetario.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)

    # TSV para la hoja editable (una fila por receta)
    cab = ['ID', 'País', 'Receta', 'Tipo', 'Raciones', 'Ración (g)', 'kcal/ración', 'Carbohidratos/ración (g)',
           'Proteínas/ración (g)', 'Grasas/ración (g)', 'kcal/100 g', 'Carbohidratos/100 g', 'Proteínas/100 g',
           'Grasas/100 g', 'Ingredientes (g)', 'Alérgenos', 'Preparación', 'Variantes', 'Ya en la app', 'Fuente de la receta']
    with open(os.path.join(DIR, 'recetario.tsv'), 'w', encoding='utf8') as f:
        f.write('\t'.join(cab) + '\n')
        for r in recetas:
            vacio = dict(kcal='pendiente', carbohidratos_g='', proteinas_g='', grasas_g='')
            mr, mc = r['macros_racion'] or vacio, r['macros_100g'] or vacio
            fila = [r['id'], ', '.join(PAISES[p] for p in r['pais']), r['nombre'], ', '.join(r['tipo']), r['rac'], r['racion_g'],
                    mr['kcal'], mr['carbohidratos_g'], mr['proteinas_g'], mr['grasas_g'],
                    mc['kcal'], mc['carbohidratos_g'], mc['proteinas_g'], mc['grasas_g'],
                    '; '.join(f"{x['nombre']}{' (por añadir)' if x['fuente'] == 'por añadir' else (' *' if x['fuente'] == 'base complementaria' else '')} {x['gramos']:g}" for x in r['ingredientes']),
                    ', '.join(r['alergenos']) or '—',
                    ' '.join(f"{i + 1}) {p}" for i, p in enumerate(r['pasos'])),
                    ' · '.join(f"{METODOS[k]}: {t}" for k, t in r.get('variantes', {}).items()),
                    'sí' if r['en_app'] else 'no', r['fuente']]
            f.write('\t'.join(str(x).replace('\t', ' ').replace('\n', ' ') for x in fila) + '\n')

    # Líneas en formato ALIM_REC_RAW para las recetas nuevas (no se tocan en la app hasta que se apruebe)
    with open(os.path.join(DIR, 'alim_rec_nuevas.txt'), 'w', encoding='utf8') as f:
        for r in recetas:
            if not r['en_app'] and not r.get('macros_pendientes') and not r.get('macros_con_base_complementaria'):
                ing = ','.join(f"{x['id']}:{x['gramos']:g}" for x in r['ingredientes'])
                f.write(f"{r['id']}|{r['nombre']}|{r.get('sin', '')}|{r['cat']}|{r['rac']}|{ing}|{r.get('porcion', '1 porción')}:{r['racion_g']}\n")

    from collections import Counter
    c = Counter(p for r in recetas for p in r['pais'])
    print(len(recetas), 'recetas ·', ', '.join(f"{PAISES[p]} {n}" for p, n in c.most_common()))
    print('pendientes:', sum(len(v) for v in pend.values()), '· con macros pendientes:', sum(1 for r in recetas if r.get('macros_pendientes')), '· ingredientes por añadir:', len(por_anadir))
    with open(os.path.join(DIR, 'ingredientes_por_anadir.tsv'), 'w', encoding='utf8') as f:
        f.write('Ingrediente\tRecetas que lo usan\tCantidad de recetas\tkcal/100 g\tCarbohidratos/100 g\tProteínas/100 g\tGrasas/100 g\tFibra/100 g\tSodio mg/100 g\tTipo de dato\tFuente\n')
        for n, ids in sorted(por_anadir.items(), key=lambda x: -len(set(x[1]))):
            v = valores_comp(n, alim)
            if v:
                d = v['por_100g']
                cel = [d['kcal'], d['carbohidratos_g'], d['proteinas_g'], d['grasas_g'], '' if d['fibra_g'] is None else d['fibra_g'],
                       '' if d['sodio_mg'] is None else d['sodio_mg'], v['tipo_dato'], v['fuente']]
            else:
                cel = ['', '', '', '', '', '', 'sin datos', '']
            f.write('\t'.join(str(x) for x in [n, ', '.join(sorted(set(ids))), len(set(ids))] + cel) + '\n')
    # Líneas en formato ALIM_RAW para cuando se añadan a la app (id provisional XC##)
    with open(os.path.join(DIR, 'alim_nuevos.txt'), 'w', encoding='utf8') as f:
        k = 0
        for n in sorted(por_anadir):
            c = COMP.get(n)
            if not c or c['alias']:
                continue
            a = alim[c['id']]; k += 1
            fmt = lambda x: '' if x is None else f"{x:g}"
            f.write(f"XC{k:02d}|{a['n']}||{a['cat']}|{a['k']:g}|{a['p']:g}|{a['c']:g}|{a['g']:g}|{fmt(a['f'])}|{fmt(a.get('az'))}|{fmt(a['na'])}|{a['fl']}|100 g:100\n")


if __name__ == '__main__':
    main()
