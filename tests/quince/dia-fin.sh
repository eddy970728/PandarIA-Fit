#!/bin/bash
# Al acabar cada día: guarda los datos de la app y encoge las fotos
P=com.pandaria.fit; O=${OUT:-out/quince}
adb shell "cd /data/data/$P && tar czf /data/local/tmp/d.tgz app_webview files shared_prefs databases 2>/dev/null; ls -la /data/local/tmp/d.tgz"; adb pull /data/local/tmp/d.tgz $O/datos.tgz >/dev/null
D=$O/dia-$(printf %02d $1); ls $D/*.png 2>/dev/null | xargs -P 3 -I{} sh -c 'cwebp -quiet -q 60 -resize 480 0 "{}" -o "$(echo "{}" | sed s/png$/webp/)" && rm "{}"'; du -sh $D
