#!/bin/bash
# Auditoría nocturna: 36 personas × 1 año desde el 7 dic 2026 (cruza el fin de la Temporada 0), con países de coma y punto.
# Reanudable: salta a quien ya tiene resultado. 2 a la vez.
cd /home/claude/repo-pandaria
USU=$(python3 -c "L=[i for i in range(1,60) if i not in (23,36,48,56)][:36]; print(' '.join(map(str,L)))")
run(){ u=$1; [ -s /tmp/aud/sim/res-u$u.jsonl ] && return; s=$(date +%s); AUDIT=1 REGIONES=UY,MX,BR,AR,US,ES,CU,CO INICIO=2026-12-07 MPDIARIO=1 LISTA=$u OUTF=/tmp/aud/sim/res-u$u.jsonl timeout 1500 node --max-old-space-size=2500 tests/sim/dos-anios.mjs 365 > /tmp/aud/sim/log-u$u.txt 2>&1; echo "u$u rc=$? $(( $(date +%s)-s ))s" >> /tmp/aud/sim/estado.txt; }
set -- $USU
while [ $# -gt 0 ]; do a=$1; shift; b=""; [ $# -gt 0 ] && { b=$1; shift; }
  run $a & [ -n "$b" ] && run $b &
  wait
done
echo "FIN $(date)" >> /tmp/aud/sim/estado.txt
