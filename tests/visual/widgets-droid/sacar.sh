#!/bin/bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c
adb shell am start -W -n com.pandaria.fit/.PruebaWidgets
for i in $(seq 1 30); do adb logcat -d -s PRUEBAW | grep -q "FIN" && break; sleep 2; done
adb logcat -d -s PRUEBAW > registro.txt; mkdir -p fotos
for f in $(adb shell run-as com.pandaria.fit ls files | tr -d '\r' | grep '^w-'); do adb exec-out run-as com.pandaria.fit cat files/$f > fotos/$f; done; ls fotos | wc -l
