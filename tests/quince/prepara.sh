#!/bin/bash
# Instala la app y, si hay un tramo anterior, le devuelve sus datos
P=com.pandaria.fit; adb install -r -g apk/app-debug.apk; adb root; sleep 4; adb wait-for-device
adb shell "settings put secure location_mode 3; settings put global auto_time 0"
[ -f out/quince/datos.tgz ] || exit 0
adb shell am force-stop $P; adb push out/quince/datos.tgz /data/local/tmp/d.tgz; U=$(adb shell stat -c %U /data/data/$P | tr -d '\r')
adb shell "cd /data/data/$P && rm -rf app_webview files shared_prefs databases && tar xzf /data/local/tmp/d.tgz && chown -R $U:$U app_webview files shared_prefs databases; restorecon -R /data/data/$P; rm /data/local/tmp/d.tgz; ls /data/data/$P"
