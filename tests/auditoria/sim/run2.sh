#!/bin/bash
# 2 años (730 días) para 3 personas de uso intenso, para ver tamaño de datos y velocidad de pantallas. Reanudable.
cd /home/claude/repo-pandaria
for u in 3 19 9; do f=/tmp/aud/sim/res2-u$u.jsonl; [ -s $f ] && continue; s=$(date +%s)
  AUDIT=1 REGIONES=UY,MX,BR,AR,US,ES,CU,CO INICIO=2026-12-07 MPDIARIO=1 LISTA=$u OUTF=$f timeout 3000 node --max-old-space-size=3000 tests/sim/dos-anios.mjs 730 > /tmp/aud/sim/log2-u$u.txt 2>&1
  echo "2a u$u rc=$? $(( $(date +%s)-s ))s" >> /tmp/aud/sim/estado.txt; done
echo "FIN2 $(date)" >> /tmp/aud/sim/estado.txt
