#!/bin/bash
# vive.sh <persona> <día inicial> <día final> · cada día en un emulador recién encendido. Si el emulador se cae (se cae él, no la app), se repite el día desde como quedó el anterior.
P=$1; A=$2; Z=$3; O=out/quince; OK=/tmp/bien; LOG=out/quince-$A-$Z.log; mkdir -p $O $OK; : > $LOG
export ANDROID_HOME=${ANDROID_HOME:-/usr/local/lib/android/sdk}; ADB=$ANDROID_HOME/platform-tools/adb
guarda() { rm -rf $OK; mkdir -p $OK; cp $O/*.json $O/*.jsonl $O/datos.tgz $OK/ 2>/dev/null; }
vuelve() { rm -f $O/*.json $O/*.jsonl $O/datos.tgz; cp $OK/* $O/ 2>/dev/null; rm -rf $O/dia-$(printf %02d $1); }
enciende() { timeout 20 $ADB emu kill >/dev/null 2>&1; sleep 4; pkill -9 -f qemu-system >/dev/null 2>&1; pkill -9 -f 'emulator.*-avd' >/dev/null 2>&1; rm -f ~/.android/avd/test.avd/*.lock; $ADB kill-server; $ADB start-server >/dev/null 2>&1
  nohup $ANDROID_HOME/emulator/emulator -avd test -port 5554 -wipe-data -no-snapshot -no-window ${EMU:--gpu swiftshader_indirect} -memory 4096 -noaudio -no-boot-anim -camera-back none > out/emulador.txt 2>&1 &
  timeout 300 $ADB wait-for-device || return 1; for i in $(seq 100); do [ "$($ADB shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 3; done; [ "$($ADB shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] || return 1; sleep 10
  $ADB shell "wm size 720x1600; wm density 280; input keyevent 82" >/dev/null 2>&1; timeout 240 bash tests/quince/prepara.sh; }
guarda
for D in $(seq $A $Z); do for T in 1 2 3 4 5; do
  echo "##### día $D, intento $T · $(date +%H:%M)" | tee -a $LOG; enciende >> $LOG 2>&1 || { echo "el emulador no encendió" | tee -a $LOG; continue; }
  M=$(stat -c %Y $O/datos.tgz 2>/dev/null || echo 0)
  PERSONA=$P MODO=android DIAS=$D-$D OUT=$O PARTE=d$D BASE=$(jq -r .base tests/lanzar/quince.json) DIA_FIN=tests/quince/dia-fin.sh PW=$GITHUB_WORKSPACE/node_modules/playwright timeout 5400 node tests/quince/quince.mjs >> $LOG 2>&1; R=$?
  N=$(stat -c %Y $O/datos.tgz 2>/dev/null || echo 0); echo "salida $R" | tee -a $LOG
  if [ $R = 0 ] && [ "$N" != "$M" ] && [ $(stat -c %s $O/datos.tgz) -gt 20000 ]; then guarda; break; fi
  echo "--- emulador"; tail -n 6 out/emulador.txt; free -m | sed -n 2p; sudo dmesg 2>/dev/null | grep -i "oom\|killed process\|segfault" | tail -3; vuelve $D
  [ $D = 1 ] && [ $T = 5 ] && { echo "sin día 1 no se puede seguir"; exit 1; }
done; done
grep "#####\|✗\|hecho en\|GPS\|salida" $LOG | cut -c1-240 | tail -n 200
