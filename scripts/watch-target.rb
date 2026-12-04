# PandarIA Fit · rama apple-watch · Añade la app del Apple Watch al proyecto de iPhone que crea Capacitor.
# Sin Mac: se ejecuta en GitHub después de «npx cap sync ios». Usa la gema xcodeproj (viene con CocoaPods).
# Copia watch/PandarIAWatch a ios/App/PandarIAWatch, crea el destino de watchOS 10 y lo mete dentro de la app de iPhone.
require 'xcodeproj'
require 'fileutils'

raiz = File.expand_path('..', __dir__)
dest = File.join(raiz, 'ios/App/PandarIAWatch')
FileUtils.rm_rf(dest)
FileUtils.cp_r(File.join(raiz, 'watch/PandarIAWatch'), dest)

proj = Xcodeproj::Project.open(File.join(raiz, 'ios/App/App.xcodeproj'))
app = proj.targets.find { |t| t.name == 'App' } or abort('No está el destino App')
abort('El reloj ya estaba añadido') if proj.targets.any? { |t| t.name == 'PandarIAWatch' }

reloj = proj.new_target(:application, 'PandarIAWatch', :watchos, '10.0')
grupo = proj.main_group.new_group('PandarIAWatch', 'PandarIAWatch')
Dir.glob(File.join(dest, '*.swift')).sort.each do |f|
  reloj.add_file_references([grupo.new_reference(File.basename(f))])
end
recursos = [grupo.new_reference('Assets.xcassets')]
recursos << grupo.new_reference('ejercicios.json') if File.exist?(File.join(dest, 'ejercicios.json'))
if Dir.exist?(File.join(dest, 'Anims'))
  anims = grupo.new_reference('Anims')
  anims.last_known_file_type = 'folder'   # carpeta tal cual: App.app/Anims/<id>.mp4
  recursos << anims
end
reloj.add_resources(recursos)

reloj.build_configurations.each do |c|
  s = c.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.pandaria.fit.watchkitapp'
  s['PRODUCT_NAME'] = 'PandarIAWatch'
  s['GENERATE_INFOPLIST_FILE'] = 'YES'
  s['INFOPLIST_FILE'] = 'PandarIAWatch/Info.plist'                  # modo entreno en segundo plano y textos de Salud
  s['CODE_SIGN_ENTITLEMENTS'] = 'PandarIAWatch/PandarIAWatch.entitlements'   # HealthKit
  s['INFOPLIST_KEY_CFBundleDisplayName'] = 'PandarIA Fit'
  s['INFOPLIST_KEY_WKCompanionAppBundleIdentifier'] = 'com.pandaria.fit'
  s['INFOPLIST_KEY_WKRunsIndependentlyOfCompanionApp'] = 'NO'
  s['INFOPLIST_KEY_UISupportedInterfaceOrientations'] = 'UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown'
  s['ASSETCATALOG_COMPILER_APPICON_NAME'] = 'AppIcon'
  s['ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME'] = 'AccentColor'
  s['SDKROOT'] = 'watchos'
  s['WATCHOS_DEPLOYMENT_TARGET'] = '10.0'
  s['TARGETED_DEVICE_FAMILY'] = '4'
  s['SWIFT_VERSION'] = '5.0'
  s['SWIFT_EMIT_LOC_STRINGS'] = 'YES'
  s['SKIP_INSTALL'] = 'YES'
  s['DEVELOPMENT_TEAM'] = 'B7QA53SPD9'
  s['CODE_SIGN_STYLE'] = 'Automatic'
  s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks']
  s['ENABLE_PREVIEWS'] = 'NO'
end

# La app del reloj va dentro de App.app/Watch y se compila antes que la del iPhone
fase = app.new_copy_files_build_phase('Embed Watch Content')
fase.dst_subfolder_spec = '16'
fase.dst_path = '$(CONTENTS_FOLDER_PATH)/Watch'
bf = fase.add_file_reference(reloj.product_reference, true)
bf.settings = { 'ATTRIBUTES' => ['RemoveHeaderMapsOnCopy'] }
app.add_dependency(reloj)

proj.save
puts "Apple Watch añadido: destino PandarIAWatch (watchOS 10, com.pandaria.fit.watchkitapp) dentro de App.app/Watch"
