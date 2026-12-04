#!/bin/bash
# Simulación de 80 usuarios distintos en tandas de 10 (3 años). Uso: bash tests/sim/sim80.sh <tanda 1-8>
# Reanudable: salta a quien ya tiene resultado. Al terminar la tanda escribe «TANDA k» en tests/sim/sim80.done
cd /home/claude/repo-pandaria
K=$1
USU=$(python3 -c "L=[i for i in range(120) if i not in (0,23,36,48,56,70,98)][:80]; print(' '.join(map(str,L[($K-1)*10:$K*10])))")
D=tests/sim/sim80.done
run(){ u=$1; mem=$2; [ -s tests/sim/res80-u$u.jsonl ] && return; s=$(date +%s); INICIO=2026-12-03 MPDIARIO=1 LISTA=$u OUTF=./res80-u$u.jsonl node --max-old-space-size=$mem tests/sim/dos-anios.mjs 1095 > tests/sim/log80-u$u.txt 2>&1; echo "u$u rc=$? $(( $(date +%s)-s ))s" >> $D; }
# los que ya se quedaron sin memoria una vez van solos con más memoria
GRANDES=$(grep -oE "^u[0-9]+ rc=(134|137)" $D 2>/dev/null | grep -oE "^u[0-9]+" | tr -d u | sort -u)
for u in $USU; do echo "$GRANDES" | grep -qx "$u" && run $u 6000; done
set -- $USU
while [ $# -gt 0 ]; do a=$1; shift; b=""; [ $# -gt 0 ] && { b=$1; shift; }
  run $a 3000 & [ -n "$b" ] && run $b 3000 &
  wait
done
for u in $USU; do [ -s tests/sim/res80-u$u.jsonl ] || run $u 6000; done
echo "TANDA $K: $USU" >> $D
