#!/bin/bash
# Repite las personas de run3 que se cayeron por memoria, de una en una, con más memoria y registro de memoria cada 5 días (DBGMEM)
cd /home/claude/repo-pandaria
for x in "65 America/Havana" "69 America/New_York" "82 Europe/Madrid"; do set -- $x; u=$1; tz=$2; f=/tmp/aud/sim/res3-u$u.jsonl; [ -s $f ] && continue; s=$(date +%s)
  TZ=$tz AUDIT=1 DBGMEM=1 REGIONES=US,ES,CU INICIO=2027-03-01 MPDIARIO=1 LISTA=$u OUTF=$f timeout 2400 node --expose-gc --max-old-space-size=3800 tests/sim/dos-anios.mjs 365 > /tmp/aud/sim/log3b-u$u.txt 2>&1
  echo "3b u$u $tz rc=$? $(( $(date +%s)-s ))s" >> /tmp/aud/sim/estado.txt; done
echo "FIN3B $(date)" >> /tmp/aud/sim/estado.txt
