#!/usr/bin/env python3
"""Prepara la música de una temporada (se ejecuta a mano, no en GitHub).
Uso: python3 scripts/musica.py "<carpeta con Gym/ Hiit/ Yoga/>" t1 --desde 2.1 --repo ../pandaria-music
- AAC 96 kbps estéreo 44,1 kHz (bien en auriculares, altavoz del móvil y altavoces portátiles)
- mismo volumen percibido (-16 LUFS, pico real -1,5 dB) en dos pasadas
- recorta silencios al principio y al final (no los de en medio: son parte de la canción)
- si la canción termina fuerte, desvanecido de 3 s
- 2.0 (Eddy, 24 dic): la de yoga va dentro de la app (www/musica/<temporada>/yoga); la de gym y HIIT va al repositorio público
  Pandaria-Music (<temporada>/<grupo>/<nombre>.m4a) y a su catalogo.json, con «desde»: la versión de la app a partir de la cual se ofrece.
  Una app más vieja no la ve. Las canciones nuevas se suben a ese repositorio el mismo día que se publica su versión, no antes: es público.
- contenido/musica/<temporada>-lista.json guarda el ID de Suno y la fecha de creación de todas, como prueba
"""
import argparse, sys, os, re, json, subprocess, unicodedata, glob
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('temp'); ap.add_argument('--desde', required=True); ap.add_argument('--repo', required=True); A = ap.parse_args()
src, temp, REPO = A.src, A.temp, os.path.abspath(A.repo)
if not re.fullmatch(r't\d{1,3}', temp) or not re.fullmatch(r'\d+(\.\d+){0,2}', A.desde) or not os.path.isfile(os.path.join(REPO, 'catalogo.json')): sys.exit('Revisa la temporada (t1), --desde (2.1) y --repo (carpeta de Pandaria-Music)')
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = lambda g: os.path.join(RAIZ, 'www', 'musica', temp, g) if g == 'yoga' else os.path.join(REPO, temp, g)
GR = {'gym': 'gym', 'hiit': 'hiit', 'yoga': 'yoga'}
MAS18 = set()                    # títulos con letra +18 (solo mayores de 18 y solo si el usuario los activa)
EXCLUIR = {'The Book of Chaos'}  # decisión de Eddy (29 nov 2026): no entra en la app
def run(a): return subprocess.run(a, capture_output=True, text=True)
def slug(s): s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode(); return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
def dur(f): return float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout.strip())
def tags(f):
    o = run(['ffprobe', '-v', 'error', '-show_entries', 'format_tags', '-of', 'json', f]).stdout
    t = json.loads(o).get('format', {}).get('tags', {}); c = t.get('comment', '')
    m1 = re.search(r'id=([0-9a-f-]{36})', c); m2 = re.search(r'created=([0-9T:\-Z]+)', c)
    return (m1.group(1) if m1 else None, m2.group(1) if m2 else None, bool(re.search(r'\[Verse|\[Chorus', t.get('lyrics-eng', '') or '')))
lista = []
for carpeta in sorted(os.listdir(src)):
    g = GR.get(carpeta.lower())
    if not g: continue
    os.makedirs(OUT(g), exist_ok=True)
    for f in sorted(glob.glob(os.path.join(src, carpeta, '*.mp3'))):
        titulo = os.path.splitext(os.path.basename(f))[0]; nombre = slug(titulo); dst = os.path.join(OUT(g), nombre + '.m4a')
        if titulo in EXCLUIR: continue
        recorte = 'silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.1,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.3,areverse'
        # ¿termina fuerte? nivel de los últimos 3 s frente al de toda la canción
        cuerpo = float(re.search(r'mean_volume: (-?[0-9.]+)', run(['ffmpeg', '-i', f, '-af', 'volumedetect', '-f', 'null', '-']).stderr).group(1))
        final = float(re.search(r'mean_volume: (-?[0-9.]+)', run(['ffmpeg', '-sseof', '-4', '-i', f, '-af', 'areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse,volumedetect', '-f', 'null', '-']).stderr).group(1))
        fuerte = final - cuerpo > -8
        # pasada 1: medir
        m = run(['ffmpeg', '-i', f, '-af', recorte + ',loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']).stderr
        j = json.loads(m[m.rfind('{'):m.rfind('}') + 1])
        ln = f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
        af = recorte + ',' + ln
        # pasada 2: escribir (el desvanecido se calcula sobre la duración ya recortada)
        tmp = dst + '.wav.tmp.wav'
        run(['ffmpeg', '-y', '-i', f, '-af', af, '-ar', '44100', tmp])
        d2 = dur(tmp); af2 = f'afade=t=out:st={d2 - 3:.2f}:d=3' if fuerte else 'anull'
        r = run(['ffmpeg', '-y', '-i', tmp, '-map_metadata', '-1', '-af', af2, '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-movflags', '+faststart', dst])
        os.remove(tmp)
        if r.returncode: print('ERROR', f, r.stderr[-400:]); sys.exit(1)
        sid, creada, letra = tags(f)
        e = {'id': f'{temp}-{g}-{nombre}', 't': titulo, 'g': g, 'f': f'musica/{temp}/{g}/{nombre}.m4a', 'd': round(dur(dst)), 'kb': os.path.getsize(dst) // 1024, 'suno': sid, 'creada': creada}
        if titulo in MAS18 or letra: e['letra'] = True
        if titulo in MAS18: e['mas18'] = True
        if fuerte: e['fade'] = True
        lista.append(e); print(f"{g:4s} {titulo:32s} {e['d']:4d}s {e['kb']:5d} KB {'fade' if fuerte else ''} {'LETRA' if e.get('letra') else ''}")
json.dump({'temporada': temp, 'canciones': lista}, open(os.path.join(RAIZ, 'contenido', 'musica', temp + '-lista.json'), 'w'), ensure_ascii=False, indent=1)
print('TOTAL', sum(x['kb'] for x in lista), 'KB ·', len(lista), 'canciones')
# gym y HIIT: catálogo de Pandaria-Music (las que ya estaban no cambian)
cp = os.path.join(REPO, 'catalogo.json'); cat = json.load(open(cp, encoding='utf8')); hay = {x['id'] for x in cat['canciones']}
for e in lista:
    if e['g'] == 'yoga' or e['id'] in hay: continue
    r = f"{temp}/{e['g']}/{os.path.basename(e['f'])}"
    cat['canciones'].append({'id': e['id'], 't': e['t'], 'g': e['g'], 'temp': temp, 'd': e['d'], 'b': os.path.getsize(os.path.join(REPO, r)), 'r': r, 'desde': A.desde, **{k: True for k in ('letra', 'mas18') if e.get(k)}})
json.dump(cat, open(cp, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print('catálogo de Pandaria-Music actualizado: revisa con python3 comprobar.py y súbelo el día de la versión')
# yoga: se añade al bloque MUSICA de la app (las canciones que ya estaban siguen)
idx = os.path.join(RAIZ, 'www', 'index.html'); h = open(idx, encoding='utf8').read()
mm = re.search(r'/\*MUS_INI.*?const MUSICA=(\{.*?\});\n/\*MUS_FIN\*/', h, flags=re.S)
if not mm: sys.exit('AVISO: index.html no tiene el bloque MUS_INI; no se actualizó la app')
M = json.loads(mm.group(1)); ya = {x['id'] for x in M['canciones']}
M['canciones'] += [{k: v for k, v in e.items() if k in ('id', 't', 'g', 'f', 'd', 'letra', 'mas18')} for e in lista if e['g'] == 'yoga' and e['id'] not in ya]
bloque = '/*MUS_INI · generado por scripts/musica.py: no editar a mano */\nconst MUSICA=' + json.dumps(M, ensure_ascii=False) + ';\n/*MUS_FIN*/'
h = h[:mm.start()] + bloque + h[mm.end():]; open(idx, 'w', encoding='utf8').write(h); print('yoga añadida en index.html')
