#!/usr/bin/env python3
"""Junta los «Nuevos datos para el algoritmo de PandarIA» (recetario/datos_algoritmo/*.py)
y genera recetario/datos_algoritmo.json y recetario/datos_algoritmo.tsv."""
import glob, importlib.util, json, os, sys
BASE = os.path.join(os.path.dirname(__file__), '..', 'recetario')
DIR = os.path.join(BASE, 'datos_algoritmo')
sys.path.insert(0, DIR)
datos = []
for f in sorted(glob.glob(os.path.join(DIR, '*.py'))):
    if os.path.basename(f).startswith('_'):
        continue
    spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    datos += m.DATOS
ids = [d['id'] for d in datos]
dup = {i for i in ids if ids.count(i) > 1}
assert not dup, f'ids repetidos: {dup}'
for d in datos:
    assert d['valor'] in ('ok', 'matizar', 'no_usar'), d['id']
    assert d['valor'] == 'ok' or d['nota'], f"{d['id']} necesita nota"
json.dump({'nombre': 'Nuevos datos para el algoritmo de PandarIA',
           'nota': 'Consejos de cocina y alimentación tomados de los libros fuente del recetario, redactados por PandarIA, con su fuente y una revisión frente a la evidencia actual (ok / matizar / no_usar).',
           'total': len(datos), 'datos': datos},
          open(os.path.join(BASE, 'datos_algoritmo.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
cols = ['id', 'pais', 'tipo', 'tema', 'consejo', 'valor', 'nota', 'fuente']
with open(os.path.join(BASE, 'datos_algoritmo.tsv'), 'w', encoding='utf8') as o:
    o.write('\t'.join(['ID', 'País', 'Tipo', 'Tema', 'Consejo', 'Revisión', 'Nota de revisión', 'Fuente']) + '\n')
    for d in datos:
        o.write('\t'.join(str(d[c]).replace('\t', ' ').replace('\n', ' ') for c in cols) + '\n')
from collections import Counter
print(len(datos), 'datos ·', dict(Counter(d['valor'] for d in datos)), '·', dict(Counter(d['pais'] for d in datos)))
