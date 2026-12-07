import json,glob,collections
tot=collections.Counter(); ejemplos=collections.defaultdict(list); lento=collections.defaultdict(int); n=0; secs=0
for f in sorted(glob.glob('/tmp/aud/sim/res-u*.jsonl')):
    for l in open(f):
        d=json.loads(l); n+=1; secs+=d.get('s',0)
        for k in ['errores','raros','ciencia','identidad','datos']:
            tot[k]+=len(d[k])
            for x in d[k]:
                if len(ejemplos[k])<12: ejemplos[k].append(d['p'][:30]+' · '+x[:180])
        for scr,v in (d.get('lento') or {}).items(): lento[scr]=max(lento[scr], v.get('max',0))
print(f'{n} personas · {secs//60} min de simulación')
print('totales:', dict(tot))
print('pantalla más lenta (ms):', dict(sorted(lento.items(), key=lambda x:-x[1])[:6]))
for k,v in ejemplos.items():
    print('==',k); [print('  ',x) for x in v]
