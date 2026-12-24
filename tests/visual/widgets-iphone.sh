#!/bin/bash
# 2.0 (24 dic) · Pinta los widgets de iPhone de verdad (mismas vistas de ios-widgets) en un iPhone simulado y los deja en el registro (@@IMG).
# Se usa en ios-widgets-check.yml. Solo dibuja con datos de ejemplo: no instala la app ni sube nada.
set -e
rm -rf vis && mkdir -p vis/App.app/Mascotas vis/src
cp ios-widgets/Compartido/*.swift ios-widgets/Extension/*.swift ios-widgets/App/PFAtajos.swift vis/src/ 2>/dev/null || true
rm -f vis/src/PFBundle.swift vis/src/PFVivoVistas.swift vis/src/PFAtajos.swift
sed -i '' 's/@Environment(\\.widgetFamily) var familia/var familia: WidgetFamily = .systemSmall/' vis/src/*.swift
sed -i '' 's/self.containerBackground(for: .widget) { PFFondoVidrio(color: c) }/self.padding(16).background(PFFondoVidrio(color: c))/' vis/src/PFWidgetsVistas.swift
cp assets/mascotas-nativas/apple/*.png vis/App.app/Mascotas/
cat > vis/src/Visual.swift <<'S'
import SwiftUI
import WidgetKit
@main struct Visual: App {
    var body: some Scene { WindowGroup { Color.black.task { await pintar() } } }
    @MainActor func pintar() async {
        let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        func foto<V: View>(_ n: String, _ w: CGFloat, _ h: CGFloat, _ v: V) {
            let r = ImageRenderer(content: v.frame(width: w, height: h).clipShape(RoundedRectangle(cornerRadius: 22)).environment(\.colorScheme, .dark).foregroundStyle(.white))
            r.scale = 2
            if let d = r.uiImage?.pngData() { try? d.write(to: dir.appendingPathComponent(n + ".png")) }
        }
        for lang in ["es", "en", "pt"] {
            var d = PFWidgetDatos.ejemplo; d.lang = lang
            d.mp?.nombre = "Explorador"; d.mp?.rango = "Explorador III"; d.mp?.nivel = "III"; d.mp?.sig = "Explorador IV"; d.mp?.color = "#b7834f"   // el nombre más largo
            var lleno = d; lleno.water?.ml = 2400
            var vaso = d; vaso.masc?.id = "bao-fuerza"; vaso.water?.ml = 700
            var sin = d; sin.receta = nil
            var largo = d; largo.receta = WReceta(dias: [WRecetaDia(day: PFWidgetDatos.hoyClave(), id: "x", n: "Pechuga de pavo rellena de espinacas, champiñones y queso fresco", sub: "Estados Unidos · 1 h 25 min", kcal: "1.198 kcal por ración")])
            func e(_ x: PFWidgetDatos) -> PFEntrada { PFEntrada(date: Date(), d: x) }
            for (t, s, m) in [("se", 148.0, 321.0), ("max", 170.0, 364.0)] {
                let hm = s
                foto("\(lang)-\(t)-a", s, s, VistaAgua(e: e(d)))
                foto("\(lang)-\(t)-b", s, s, VistaAgua(e: e(vaso), pro: true))
                foto("\(lang)-\(t)-c", s, s, VistaAgua(e: e(lleno)))
                foto("\(lang)-\(t)-d", m, hm, VistaAgua(familia: .systemMedium, e: e(d)))
                foto("\(lang)-\(t)-e", m, hm, VistaAgua(familia: .systemMedium, e: e(d), pro: true))
                foto("\(lang)-\(t)-f", s, s, VistaReceta(e: e(d)))
                foto("\(lang)-\(t)-g", s, s, VistaReceta(e: e(largo)))
                foto("\(lang)-\(t)-h", s, s, VistaReceta(e: e(sin)))
                foto("\(lang)-\(t)-i", m, hm, VistaReceta(familia: .systemMedium, e: e(largo)))
                foto("\(lang)-\(t)-j", s, s, VistaMiPandaria(e: e(d)))
                foto("\(lang)-\(t)-k", s, s, VistaMiPandaria(e: e(d), pro: true))
                foto("\(lang)-\(t)-l", m, hm, VistaMiPandaria(familia: .systemMedium, e: e(d)))
                foto("\(lang)-\(t)-m", m, hm, VistaMiPandaria(familia: .systemMedium, e: e(d), pro: true))
                foto("\(lang)-\(t)-n", m, t == "se" ? 324 : 382, VistaMiPandaria(familia: .systemLarge, e: e(d), pro: true))
            }
        }
        try? Data().write(to: dir.appendingPathComponent("listo"))
    }
}
S
SDK=$(xcrun --sdk iphonesimulator --show-sdk-path)
xcrun --sdk iphonesimulator swiftc -parse-as-library -target arm64-apple-ios17.0-simulator -sdk "$SDK" vis/src/*.swift -o vis/App.app/Visual 2>&1 | grep -E "error:" | head -40 || true
[ -f vis/App.app/Visual ] || { echo "VISUAL: no compiló"; exit 1; }
cat > vis/App.app/Info.plist <<'P'
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>CFBundleIdentifier</key><string>com.pandaria.visual</string><key>CFBundleExecutable</key><string>Visual</string><key>CFBundleName</key><string>Visual</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleVersion</key><string>1</string><key>CFBundleShortVersionString</key><string>1</string><key>MinimumOSVersion</key><string>17.0</string><key>UILaunchScreen</key><dict/></dict></plist>
P
codesign -s - --force vis/App.app
T=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices']; c=[x for rt,L in d.items() if 'iOS' in rt for x in L if 'iPhone' in x['name']]; print(c[-1]['udid'])")
xcrun simctl boot "$T" || true; xcrun simctl bootstatus "$T" -b
xcrun simctl install "$T" vis/App.app; xcrun simctl launch "$T" com.pandaria.visual
DOC=$(xcrun simctl get_app_container "$T" com.pandaria.visual data)/Documents
for i in $(seq 60); do [ -f "$DOC/listo" ] && break; sleep 2; done
ls "$DOC" | wc -l
for f in "$DOC"/*.png; do j=vis/$(basename "${f%.png}").jpg; sips -s format jpeg -s formatOptions 80 "$f" --out "$j" >/dev/null
  base64 -i "$j" | tr -d '\n' | fold -w 30000 | awk -v n=$(basename "$j") '{print "@@IMG " n " " NR " " $0}'; done
