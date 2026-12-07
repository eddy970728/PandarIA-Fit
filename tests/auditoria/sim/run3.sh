#!/bin/bash
# Auditoría nocturna: 24 personas × 1 año desde el 1 mar 2027 con zona horaria de Nueva York, Madrid o La Habana (cruzan los cambios de hora). Reanudable, 2 a la vez.
cd /home/claude/repo-pandaria
run(){ u=$1; tz=$2; f=/tmp/aud/sim/res3-u$u.jsonl; [ -s $f ] && return; s=$(date +%s); TZ=$tz AUDIT=1 REGIONES=US,ES,CU INICIO=2027-03-01 MPDIARIO=1 LISTA=$u OUTF=$f timeout 1500 node --max-old-space-size=2500 tests/sim/dos-anios.mjs 365 > /tmp/aud/sim/log3-u$u.txt 2>&1; echo "3 u$u $tz rc=$? $(( $(date +%s)-s ))s" >> /tmp/aud/sim/estado.txt; }
TZS=(America/New_York Europe/Madrid America/Havana)
L=(60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83)
i=0; while [ $i -lt ${#L[@]} ]; do a=${L[$i]}; b=${L[$((i+1))]}
  run $a ${TZS[$((i%3))]} & [ -n "$b" ] && run $b ${TZS[$(((i+1)%3))]} & wait; i=$((i+2)); done
echo "FIN3 $(date)" >> /tmp/aud/sim/estado.txt
