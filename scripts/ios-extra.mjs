// 1.4 · Ajustes del proyecto de iPhone/iPad (se ejecuta después de «npx cap add ios»):
// - textos que iOS muestra al pedir permisos (Salud, cámara para el escáner, fotos de progreso);
// - la carpeta de la app visible en la app Archivos (copias y exportaciones);
// - enlaces pandariafit:// (widgets no hay en iPhone, pero los enlaces de rutinas y regalos sí);
// - Podfile en iOS 15.5 (lo pide ML Kit, el escáner de códigos de barras);
// - entitlements con HealthKit (se firman dentro de la app; AltStore los conserva al volver a firmarla).
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
const fallo = m => { console.error('ERROR (proyecto iOS): ' + m); process.exit(1); };
const PL = 'ios/App/App/Info.plist', POD = 'ios/App/Podfile';
if (!existsSync(PL)) fallo('no existe ' + PL + ' (¿falta «npx cap add ios»?)');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const claves = {
  NSHealthShareUsageDescription: 'PandarIA Fit lee tus pasos, peso, pulso, sueño, variabilidad del pulso y entrenos para ajustar tu recuperación y tus objetivos y completar tu historial. Los datos se quedan en tu iPhone.',
  NSHealthUpdateUsageDescription: 'PandarIA Fit guarda en Salud tus entrenos, tu peso, tus comidas y el agua que bebes, solo si lo activas.',
  NSCameraUsageDescription: 'La cámara se usa para escanear el código de barras de los alimentos y el QR de un amigo, y para las fotos de progreso. La imagen del escáner no sale de tu iPhone.',
  NSPhotoLibraryUsageDescription: 'Para elegir fotos de progreso de tu galería. Se guardan solo dentro de la app.',
  NSPhotoLibraryAddUsageDescription: 'Para guardar en tu galería las tarjetas de tus entrenos si lo pides.',
  NSLocationWhenInUseUsageDescription: 'PandarIA Fit usa tu ubicación solo mientras dura una salida que tú empiezas, también con la pantalla bloqueada, para medir la distancia, el ritmo y la ruta. Se queda en tu iPhone.',
  NSMotionUsageDescription: 'PandarIA Fit usa tus pasos y el barómetro durante una salida para medir bien la distancia y cuánto subes y bajas. Se queda en tu iPhone.',
  NSBluetoothAlwaysUsageDescription: '«En el gym» usa el Bluetooth, solo si lo activas, para que los teléfonos cercanos con PandarIA Fit se vean sin internet: puntos de hoy y lo que compartes con tus amigos.',
  NSLocalNetworkUsageDescription: '«En el gym» busca, solo si lo activas, otros teléfonos con PandarIA Fit conectados al mismo wifi. No usa internet.'
};
let pl = readFileSync(PL, 'utf8');
const fin = pl.lastIndexOf('</dict>'); if (fin < 0) fallo('Info.plist sin </dict>');
let extra = '';
for (const [k, v] of Object.entries(claves)) if (!pl.includes(`<key>${k}</key>`)) extra += `\t<key>${k}</key>\n\t<string>${esc(v)}</string>\n`;
for (const k of ['UIFileSharingEnabled', 'LSSupportsOpeningDocumentsInPlace']) if (!pl.includes(`<key>${k}</key>`)) extra += `\t<key>${k}</key>\n\t<true/>\n`;
// 1.14 · actividades en vivo (entreno y ayuno) en la pantalla bloqueada y la Dynamic Island (extensión de ios-widgets/)
if (existsSync('ios-widgets') && !pl.includes('<key>NSSupportsLiveActivities</key>')) extra += '\t<key>NSSupportsLiveActivities</key>\n\t<true/>\n';
if (!pl.includes('<key>NSBonjourServices</key>')) extra += '\t<key>NSBonjourServices</key>\n\t<array>\n\t\t<string>_pandariagym._tcp</string>\n\t</array>\n';   // 2.0 · «En el gym»
if (!pl.includes('<key>ITSAppUsesNonExemptEncryption</key>')) extra += '\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n';
// 1.13 · idiomas de la app: la App Store solo listaba «English» (el proyecto no declaraba ninguno); la app está en español, inglés y portugués
if (!pl.includes('<key>CFBundleLocalizations</key>')) extra += '\t<key>CFBundleLocalizations</key>\n\t<array>\n\t\t<string>es</string>\n\t\t<string>en</string>\n\t\t<string>pt-BR</string>\n\t</array>\n';
// 2.0 · otras formas de decir el nombre: Siri las acepta en «… en PandarIA Fit»
if (!pl.includes('INAlternativeAppNames')) extra += '\t<key>INAlternativeAppNames</key>\n\t<array>\n' + ['PandarIA', 'Pandaria', 'Pandaria Fit'].map(n => `\t\t<dict>\n\t\t\t<key>INAlternativeAppName</key>\n\t\t\t<string>${n}</string>\n\t\t</dict>\n`).join('') + '\t</array>\n';
if (!pl.includes('pandariafit')) extra += '\t<key>CFBundleURLTypes</key>\n\t<array>\n\t\t<dict>\n\t\t\t<key>CFBundleURLName</key>\n\t\t\t<string>com.pandaria.fit</string>\n\t\t\t<key>CFBundleURLSchemes</key>\n\t\t\t<array>\n\t\t\t\t<string>pandariafit</string>\n\t\t\t</array>\n\t\t</dict>\n\t</array>\n';
// 1.10 · Copia en Google Drive: con el ID de cliente de iOS en native.js, se añade el esquema que Google usa para volver a la app
{ const m = readFileSync('www/native.js', 'utf8').match(/GOOGLE_IOS_ID = '([^']*)'/); const id = m ? m[1] : '';
  if (id) { if (!/^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(id)) fallo('GOOGLE_IOS_ID no tiene forma de ID de cliente de iOS');
    const inv = 'com.googleusercontent.apps.' + id.replace('.apps.googleusercontent.com', '');
    if (!pl.includes(inv)) extra += `\t<key>GIDClientID</key>\n\t<string>${id}</string>\n`;
    extra = extra.replace('<string>pandariafit</string>', `<string>pandariafit</string>\n\t\t\t\t<string>${inv}</string>`);
    if (!extra.includes(inv) && !pl.includes(inv)) fallo('no se pudo añadir el esquema de Google'); } }
pl = pl.slice(0, fin) + extra + pl.slice(fin);
writeFileSync(PL, pl);

if (existsSync(POD)){
  let pod = readFileSync(POD, 'utf8');
  if (!/platform :ios, '[0-9.]+'/.test(pod)) fallo('Podfile sin «platform :ios»');
  pod = pod.replace(/platform :ios, '[0-9.]+'/, "platform :ios, '15.5'");
  // todos los pods con el mismo mínimo (evita avisos y errores de Xcode con pods antiguos)
  // la plantilla de Capacitor ya ajusta el mínimo de cada pod en su post_install (assertDeploymentTarget); si no lo tiene, se añade
  if (!pod.includes('post_install')) pod += `
post_install do |installer|
  installer.pods_project.targets.each do |t|
    t.build_configurations.each { |c| c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.5' }
  end
end
`;
  writeFileSync(POD, pod);
} else fallo('no existe ' + POD + ' (el proyecto debe crearse con CocoaPods)');

// El proyecto de Xcode también a iOS 15.5
const PBX = 'ios/App/App.xcodeproj/project.pbxproj';
let pbx = readFileSync(PBX, 'utf8');
pbx = pbx.replace(/IPHONEOS_DEPLOYMENT_TARGET = [0-9.]+;/g, 'IPHONEOS_DEPLOYMENT_TARGET = 15.5;');
// 1.10 · Solo iPhone por ahora (sin iPad): la interfaz está pensada para móvil y así la App Store no pide capturas de iPad.
// En iPad se podrá instalar igual en modo compatibilidad de iPhone.
pbx = pbx.replace(/TARGETED_DEVICE_FAMILY = "?[0-9,]+"?;/g, 'TARGETED_DEVICE_FAMILY = 1;');
if (!/TARGETED_DEVICE_FAMILY = 1;/.test(pbx)) pbx = pbx.replace(/INFOPLIST_FILE = App\/Info.plist;/g, 'INFOPLIST_FILE = App/Info.plist;\n\t\t\t\tTARGETED_DEVICE_FAMILY = 1;');
// 2.0 · iconos de la app por categoría e idioma (assets/iconos-app/ios): fundador, profesional y fundador profesional.
// Van como iconos alternativos del catálogo; la app elige con PFGlass.icono().
{
  const DIR = 'assets/iconos-app/ios', CAT = 'ios/App/App/Assets.xcassets';
  if (!existsSync(CAT)) fallo('no existe ' + CAT);
  const nombres = readdirSync(DIR).filter(f => f.endsWith('.png')).map(f => f.slice(0, -4)).sort();
  if (nombres.length !== 9) fallo('faltan iconos de la app en ' + DIR + ' (hay ' + nombres.length + ')');
  for (const n of nombres) {
    const d = `${CAT}/${n}.appiconset`; mkdirSync(d, { recursive: true });
    copyFileSync(`${DIR}/${n}.png`, `${d}/${n}.png`);
    writeFileSync(`${d}/Contents.json`, JSON.stringify({ images: [{ filename: `${n}.png`, idiom: 'universal', platform: 'ios', size: '1024x1024' }], info: { author: 'xcode', version: 1 } }, null, 2));
  }
  // los dos ajustes: la lista de iconos alternativos y que el catálogo los meta todos (sin el segundo, a veces no entran en Info.plist)
  const ajustes = `ASSETCATALOG_COMPILER_ALTERNATE_APP_ICON_NAMES = "${nombres.join(' ')}";\n\t\t\t\tASSETCATALOG_COMPILER_INCLUDE_ALL_APPICON_ASSETS = YES;`;
  const antes = pbx;
  pbx = pbx.replace(/(ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;)/g, `$1\n\t\t\t\t${ajustes}`);
  if (pbx === antes) fallo('no se encontró ASSETCATALOG_COMPILER_APPICON_NAME en el proyecto');
}
writeFileSync(PBX, pbx);

writeFileSync('ios-entitlements.plist', `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>com.apple.developer.healthkit</key>
	<true/>
	<key>com.apple.developer.healthkit.access</key>
	<array/>${existsSync('ios-widgets') ? `
	<key>keychain-access-groups</key>
	<array>
		<string>B7QA53SPD9.com.pandaria.fit</string>
		<string>B7QA53SPD9.com.pandaria.fit.widgets</string>
	</array>` : ''}
</dict>
</plist>
`);
// 1.9.7 · Firma para App Store / TestFlight: entitlements dentro del proyecto y equipo de Apple en el target App
// (solo en el target App: los Pods no los necesitan y pasarlos por línea de comandos rompe sus rutas)
writeFileSync('ios/App/App/App.entitlements', readFileSync('ios-entitlements.plist', 'utf8'));
let pbx2 = readFileSync(PBX, 'utf8');
if (!pbx2.includes('CODE_SIGN_ENTITLEMENTS')) {
  const n0 = (pbx2.match(/INFOPLIST_FILE = App\/Info.plist;/g) || []).length;
  if (!n0) fallo('no se encontró INFOPLIST_FILE del target App');
  pbx2 = pbx2.replace(/INFOPLIST_FILE = App\/Info.plist;/g, 'INFOPLIST_FILE = App/Info.plist;\n\t\t\t\tCODE_SIGN_ENTITLEMENTS = App/App.entitlements;\n\t\t\t\tDEVELOPMENT_TEAM = B7QA53SPD9;\n\t\t\t\tCODE_SIGN_STYLE = Automatic;');
  writeFileSync(PBX, pbx2);
}
// 1.11 · Música de PandarIA
// - sigue sonando con el iPhone bloqueado (modo de fondo «audio»)
// - plugin propio «PandaAudio» para saber si ya suena otra música (Spotify…) y no pisarla.
//   Se registra desde una subclase del controlador de Capacitor (método documentado por Capacitor para código nativo propio).
//   Si algo falla al añadirlo al proyecto, se deja como estaba: la app funciona igual y solo no sabrá si suena otra música.
{ let p2 = readFileSync(PL, 'utf8');
  if (!p2.includes('<key>UIBackgroundModes</key>')) { const f2 = p2.lastIndexOf('</dict>'); p2 = p2.slice(0, f2) + '\t<key>UIBackgroundModes</key>\n\t<array>\n\t\t<string>audio</string>\n\t</array>\n' + p2.slice(f2); writeFileSync(PL, p2); }
  else if (!/<key>UIBackgroundModes<\/key>\s*<array>[\s\S]*?<string>audio<\/string>/.test(p2)) p2 = p2.replace(/(<key>UIBackgroundModes<\/key>\s*<array>)/, '$1\n\t\t<string>audio</string>'), writeFileSync(PL, p2);
  // 2.0 · ronda 3: salidas con GPS con la pantalla bloqueada (modo de fondo «location») y permiso puntual de ubicación precisa
  { let p3 = readFileSync(PL, 'utf8');
    if (!/<string>location<\/string>/.test(p3)) p3 = p3.replace(/(<key>UIBackgroundModes<\/key>\s*<array>)/, '$1\n\t\t<string>location</string>');
    if (!p3.includes('NSLocationTemporaryUsageDescriptionDictionary')) { const f3 = p3.lastIndexOf('</dict>'); p3 = p3.slice(0, f3) + '\t<key>NSLocationTemporaryUsageDescriptionDictionary</key>\n\t<dict>\n\t\t<key>Salida</key>\n\t\t<string>Con tu ubicación precisa, PandarIA Fit puede medir la distancia y el ritmo de esta salida.</string>\n\t</dict>\n' + p3.slice(f3); }
    for (const x of ['bluetooth-central', 'bluetooth-peripheral']) if (!p3.includes(`<string>${x}</string>`)) p3 = p3.replace(/(<key>UIBackgroundModes<\/key>\s*<array>)/, `$1\n\t\t<string>${x}</string>`);   // «En el gym» con la pantalla bloqueada
    if (!/<string>location<\/string>/.test(p3)) fallo('falta el modo de fondo location'); writeFileSync(PL, p3); }
  const SW = 'ios/App/App/PandaAudio.swift', SB = 'ios/App/App/Base.lproj/Main.storyboard';
  writeFileSync(SW, `import Foundation
import AVFoundation
import Capacitor

/// PandarIA Fit · ¿otra app está reproduciendo audio? (para no cortar la música del usuario)
@objc(PandaAudioPlugin)
public class PandaAudioPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PandaAudioPlugin"
    public let jsName = "PandaAudio"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "otraMusica", returnType: CAPPluginReturnPromise),
                                                    CAPPluginMethod(name: "hablar", returnType: CAPPluginReturnPromise),
                                                    CAPPluginMethod(name: "callar", returnType: CAPPluginReturnPromise)]
    @objc func otraMusica(_ call: CAPPluginCall) {
        let s = AVAudioSession.sharedInstance()
        call.resolve(["activa": s.isOtherAudioPlaying || s.secondaryAudioShouldBeSilencedHint])
    }
    // 1.14 (error grave visto por Eddy, 13 dic): la voz del entreno bajaba el volumen de la música o el pódcast del usuario y
    // ya no lo devolvía hasta cerrar la app. La voz del complemento usaba su propia sesión de audio y iOS no quitaba el «ducking».
    // Ahora la voz usa la sesión de la app: baja lo demás SOLO mientras habla y, al terminar, quita el «ducking» y avisa a las otras
    // apps (notifyOthersOnDeactivation) para que recuperen su volumen.
    @objc func hablar(_ call: CAPPluginCall) {
        let texto = call.getString("texto") ?? "", idioma = call.getString("idioma") ?? "es-ES"
        if texto.isEmpty { call.resolve(); return }
        DispatchQueue.main.async { PandaVoz.shared.decir(texto, idioma, call) }
    }
    @objc func callar(_ call: CAPPluginCall) {
        DispatchQueue.main.async { PandaVoz.shared.callar(); call.resolve() }
    }
}

final class PandaVoz: NSObject, AVSpeechSynthesizerDelegate {
    static let shared = PandaVoz()
    // 1.15: con el SDK de iOS 27 el delegado es Sendable; el sintetizador solo se toca desde el hilo principal
    nonisolated(unsafe) private let sint = AVSpeechSynthesizer()
    private var pendientes: [CAPPluginCall] = []
    override init() {
        super.init()
        sint.usesApplicationAudioSession = true
        sint.delegate = self
    }
    func decir(_ texto: String, _ idioma: String, _ call: CAPPluginCall) {
        let s = AVAudioSession.sharedInstance()
        do {
            try s.setCategory(.playback, mode: .voicePrompt, options: [.duckOthers])
            try s.setActive(true)
        } catch { }
        let u = AVSpeechUtterance(string: texto)
        u.voice = AVSpeechSynthesisVoice(language: idioma)
        u.rate = AVSpeechUtteranceDefaultSpeechRate
        u.volume = 1.0
        pendientes.append(call)
        sint.speak(u)
    }
    func callar() { sint.stopSpeaking(at: .immediate); soltar() }
    private func terminar() {
        if !pendientes.isEmpty { pendientes.removeFirst().resolve() }
        if !sint.isSpeaking { soltar() }
    }
    /// Devuelve el volumen a las demás apps: primero sin «ducking» (por si la propia app sigue sonando: pitidos, música de PandarIA)
    /// y luego, si se puede, suelta la sesión avisando a las otras apps.
    private func soltar() {
        let s = AVAudioSession.sharedInstance()
        try? s.setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? s.setActive(false, options: .notifyOthersOnDeactivation)
    }
    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) { terminar() }
    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) { terminar() }
}

/// Controlador principal: el de Capacitor más el plugin propio
class PandaViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(PandaAudioPlugin())
    }
}
`);
  let ok = false; const sb0 = existsSync(SB) ? readFileSync(SB, 'utf8') : '';
  try {
    if (!/customClass="CAPBridgeViewController" customModule="Capacitor"/.test(sb0)) throw new Error('Main.storyboard no tiene el controlador de Capacitor esperado');
    const { execFileSync } = await import('node:child_process');
    const rb = s => execFileSync('ruby', ['-e', s], { stdio: 'inherit' });
    try { execFileSync('ruby', ['-e', "require 'xcodeproj'"], { stdio: 'pipe' }); }
    catch (e) { console.log('Instalando xcodeproj para Ruby…'); execFileSync('gem', ['install', 'xcodeproj', '--no-document', '--user-install'], { stdio: 'inherit' }); }
    rb(`Gem.paths = { 'GEM_PATH' => [Gem.user_dir, *Gem.path].join(':') }
require 'xcodeproj'
p = Xcodeproj::Project.open('ios/App/App.xcodeproj')
t = p.targets.find { |x| x.name == 'App' } or raise 'sin target App'
g = p.main_group.find_subpath('App', false) or raise 'sin grupo App'
unless g.files.any? { |f| f.path == 'PandaAudio.swift' }
  ref = g.new_reference('PandaAudio.swift')
  t.add_file_references([ref])
end
p.save`);
    writeFileSync(SB, sb0.replace('customClass="CAPBridgeViewController" customModule="Capacitor"', 'customClass="PandaViewController" customModule="App" customModuleProvider="target"'));
    ok = true;
  } catch (e) { console.log('AVISO (música): no se pudo añadir PandaAudio al proyecto: ' + e.message + ' · la app funciona igual sin detectar otra música'); }
  if (!ok) { try { (await import('node:fs')).unlinkSync(SW); } catch (e) {} if (sb0) writeFileSync(SB, sb0); }
  else console.log('Música: modo de fondo «audio» y plugin PandaAudio añadidos');
}
// 1.13 · Textos de los permisos en el idioma del iPhone (es, en, pt-BR). Antes salían siempre en español, también a quien
// tiene el iPhone en inglés o portugués. iOS elige el idioma del teléfono (no el de la app); si no hay ninguno de los tres, inglés.
{ const T = {
    en: {
      NSHealthShareUsageDescription: 'PandarIA Fit reads your steps, weight, heart rate, sleep, heart rate variability and workouts to adjust your recovery and goals and complete your history. Your data stays on your iPhone.',
      NSHealthUpdateUsageDescription: 'PandarIA Fit saves your workouts, weight, meals and the water you drink to Health, only if you turn it on.',
      NSCameraUsageDescription: 'The camera is used to scan food barcodes and a friend’s QR code, and for progress photos. The scanner image does not leave your iPhone.',
      NSPhotoLibraryUsageDescription: 'To choose progress photos from your library. They are kept only inside the app.',
      NSPhotoLibraryAddUsageDescription: 'To save your workout cards to your photo library when you ask.',
      NSLocationWhenInUseUsageDescription: 'PandarIA Fit uses your location only during an outing you start, also with the screen locked, to measure distance, pace and route. It stays on your iPhone.',
      NSBluetoothAlwaysUsageDescription: '“At the gym” uses Bluetooth, only if you turn it on, so nearby phones with PandarIA Fit can see each other without internet: points today and what you share with your friends.',
      NSLocalNetworkUsageDescription: '“At the gym” looks, only if you turn it on, for other phones with PandarIA Fit on the same Wi-Fi. It does not use the internet.',
      NSMotionUsageDescription: 'PandarIA Fit uses your steps and the barometer during an outing to measure the distance properly and how much you climb and descend. It stays on your iPhone.',
      Salida: 'With your precise location, PandarIA Fit can measure the distance and pace of this outing.'
    },
    'pt-BR': {
      NSHealthShareUsageDescription: 'O PandarIA Fit lê seus passos, peso, frequência cardíaca, sono, variabilidade da frequência cardíaca e treinos para ajustar sua recuperação e seus objetivos e completar seu histórico. Os dados ficam no seu iPhone.',
      NSHealthUpdateUsageDescription: 'O PandarIA Fit salva no Saúde seus treinos, seu peso, suas refeições e a água que você bebe, só se você ativar.',
      NSCameraUsageDescription: 'A câmera é usada para escanear o código de barras dos alimentos e o QR de um amigo, e para as fotos de progresso. A imagem do leitor não sai do seu iPhone.',
      NSPhotoLibraryUsageDescription: 'Para escolher fotos de progresso da sua galeria. Elas ficam salvas só dentro do app.',
      NSPhotoLibraryAddUsageDescription: 'Para salvar na sua galeria os cartões dos seus treinos quando você pedir.',
      NSLocationWhenInUseUsageDescription: 'O PandarIA Fit usa sua localização só durante uma saída que você começa, também com a tela bloqueada, para medir a distância, o ritmo e a rota. Ela fica no seu iPhone.',
      NSBluetoothAlwaysUsageDescription: '“Na academia” usa o Bluetooth, só se você ativar, para que os celulares próximos com PandarIA Fit se vejam sem internet: pontos de hoje e o que você compartilha com seus amigos.',
      NSLocalNetworkUsageDescription: '“Na academia” procura, só se você ativar, outros celulares com PandarIA Fit no mesmo Wi-Fi. Não usa a internet.',
      NSMotionUsageDescription: 'O PandarIA Fit usa seus passos e o barômetro durante uma saída para medir bem a distância e quanto você sobe e desce. Fica no seu iPhone.',
      Salida: 'Com sua localização precisa, o PandarIA Fit consegue medir a distância e o ritmo desta saída.'
    },
    es: { ...claves, Salida: 'Con tu ubicación precisa, PandarIA Fit puede medir la distancia y el ritmo de esta salida.' }
  };
  const { mkdirSync } = await import('node:fs');
  const q = v => v.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  for (const [l, d] of Object.entries(T)){
    if (Object.keys(T.es).some(k => !d[k]) || Object.keys(d).length !== Object.keys(T.es).length) fallo('faltan textos de permisos en ' + l);
    mkdirSync(`ios/App/App/${l}.lproj`, { recursive: true });
    writeFileSync(`ios/App/App/${l}.lproj/InfoPlist.strings`, '/* PandarIA Fit · textos de los permisos */\n' + Object.entries(d).map(([k, v]) => `"${k}" = "${q(v)}";`).join('\n') + '\n');
  }
  try {
    const { execFileSync } = await import('node:child_process');
    try { execFileSync('ruby', ['-e', "require 'xcodeproj'"], { stdio: 'pipe' }); }
    catch (e) { execFileSync('gem', ['install', 'xcodeproj', '--no-document', '--user-install'], { stdio: 'inherit' }); }
    execFileSync('ruby', ['-e', `Gem.paths = { 'GEM_PATH' => [Gem.user_dir, *Gem.path].join(':') }
require 'xcodeproj'
p = Xcodeproj::Project.open('ios/App/App.xcodeproj')
t = p.targets.find { |x| x.name == 'App' } or raise 'sin target App'
g = p.main_group.find_subpath('App', false) or raise 'sin grupo App'
unless g.children.any? { |f| f.display_name == 'InfoPlist.strings' }
  vg = g.new_variant_group('InfoPlist.strings')
  ${JSON.stringify(Object.keys(T))}.each do |l|
    r = vg.new_reference("#{l}.lproj/InfoPlist.strings")
    r.name = l
    r.last_known_file_type = 'text.plist.strings'
  end
  t.resources_build_phase.add_file_reference(vg, true)
  p.root_object.known_regions = (p.root_object.known_regions | ${JSON.stringify(Object.keys(T))} | ['Base'])
end
p.save`], { stdio: 'inherit' });
    console.log('Permisos traducidos: ' + Object.keys(T).join(', '));
  } catch (e) {
    // al hacer la app en GitHub (proyecto de Xcode de verdad) es obligatorio; en las pruebas (proyecto de mentira o sin la gema xcodeproj) solo se avisa
    if (process.env.GITHUB_ACTIONS && /rootObject/.test(readFileSync(PBX, 'utf8'))) fallo('no se pudieron añadir los textos traducidos de los permisos: ' + e.message);
    else console.log('AVISO: sin xcodeproj no se añadieron al proyecto los textos traducidos de los permisos (en GitHub sí)');
  }
}
console.log('Proyecto iOS listo: permisos, Archivos, enlaces, iOS 15.5 y HealthKit');
