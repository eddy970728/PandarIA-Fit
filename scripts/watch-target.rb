# PandarIA Fit · rama apple-watch · Añade la app del Apple Watch al proyecto de iPhone que crea Capacitor.
# Sin Mac: se ejecuta en GitHub después de «npx cap sync ios». Usa la gema xcodeproj (viene con CocoaPods).
# Copia watch/PandarIAWatch a ios/App/PandarIAWatch, crea el destino de watchOS 10 y lo mete dentro de la app de iPhone.
require 'xcodeproj'
require 'fileutils'
require_relative 'textos-idiomas'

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
# 2.0 · las mascotas de Agua (carpeta tal cual: PandarIAWatch.app/Mascotas/<id>.png)
mascotas = Dir.glob(File.join(raiz, 'assets/mascotas-nativas/apple/*.png'))
abort('Faltan las mascotas (scripts/mascotas-nativas.mjs)') if mascotas.size < 44
FileUtils.mkdir_p(File.join(dest, 'Mascotas'))
FileUtils.cp(mascotas, File.join(dest, 'Mascotas'))
rmasc = grupo.new_reference('Mascotas')
rmasc.last_known_file_type = 'folder'
recursos << rmasc
reloj.add_resources(recursos)
# 1.13 · Textos de los permisos de Salud en el idioma del reloj (es, en, pt-BR); antes salían siempre en español
idiomas = Dir.glob(File.join(dest, '*.lproj')).map { |d| File.basename(d, '.lproj') }.select { |l| File.exist?(File.join(dest, "#{l}.lproj/InfoPlist.strings")) }.sort
unless idiomas.empty?
  vg = grupo.new_variant_group('InfoPlist.strings')
  idiomas.each do |l|
    r = vg.new_reference("#{l}.lproj/InfoPlist.strings")
    r.name = l
    r.last_known_file_type = 'text.plist.strings'
  end
  reloj.resources_build_phase.add_file_reference(vg, true)
  proj.root_object.known_regions = (proj.root_object.known_regions | idiomas | ['Base'])
  puts "Permisos del reloj traducidos: #{idiomas.join(', ')}"
end

textos_por_idioma(proj, reloj, grupo, dest, %w[AppShortcuts Localizable])   # 2.0 · Siri en el reloj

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

# 1.13 · Complicaciones: extensión de WidgetKit dentro de la app del reloj (PlugIns/PandarIAWidgets.appex).
# Comparte Complicaciones.swift con la app del reloj; los datos pasan por el llavero (grupo B7QA53SPD9.com.pandaria.fit.reloj).
wdir = File.join(raiz, 'watch/PandarIAWidgets')
if Dir.exist?(wdir)
  wdest = File.join(raiz, 'ios/App/PandarIAWidgets')
  FileUtils.rm_rf(wdest)
  FileUtils.cp_r(wdir, wdest)
  wid = proj.new_target(:app_extension, 'PandarIAWidgets', :watchos, '10.0')
  wgrupo = proj.main_group.new_group('PandarIAWidgets', 'PandarIAWidgets')
  Dir.glob(File.join(wdest, '*.swift')).sort.each do |f|
    wid.add_file_references([wgrupo.new_reference(File.basename(f))])
  end
  comp = grupo.files.find { |f| f.path == 'Complicaciones.swift' }
  abort('Falta Complicaciones.swift para la extensión') unless comp
  wid.add_file_references([comp])
  # 1.14 · botones del Smart Stack: los intents van también en la extensión (con PF_EXT guardan el toque en el llavero)
  intr = grupo.files.find { |f| f.path == 'IntentsReloj.swift' }
  wid.add_file_references([intr]) if intr
  wid.build_configurations.each do |c|
    s = c.build_settings
    s['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.pandaria.fit.watchkitapp.widgets'
    s['PRODUCT_NAME'] = 'PandarIAWidgets'
    s['GENERATE_INFOPLIST_FILE'] = 'YES'
    s['INFOPLIST_FILE'] = 'PandarIAWidgets/Info.plist'
    s['INFOPLIST_KEY_CFBundleDisplayName'] = 'PandarIA Fit'
    s['CODE_SIGN_ENTITLEMENTS'] = 'PandarIAWidgets/PandarIAWidgets.entitlements'
    s['SDKROOT'] = 'watchos'
    s['WATCHOS_DEPLOYMENT_TARGET'] = '10.0'
    s['TARGETED_DEVICE_FAMILY'] = '4'
    s['SWIFT_VERSION'] = '5.0'
    s['SKIP_INSTALL'] = 'YES'
    s['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
    s['DEVELOPMENT_TEAM'] = 'B7QA53SPD9'
    s['CODE_SIGN_STYLE'] = 'Automatic'
    s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
    s['ENABLE_PREVIEWS'] = 'NO'
    s['SWIFT_ACTIVE_COMPILATION_CONDITIONS'] = '$(inherited) PF_EXT'
  end
  fase_w = reloj.new_copy_files_build_phase('Embed Foundation Extensions')
  fase_w.dst_subfolder_spec = '13'
  bfw = fase_w.add_file_reference(wid.product_reference, true)
  bfw.settings = { 'ATTRIBUTES' => ['RemoveHeaderMapsOnCopy'] }
  reloj.add_dependency(wid)
  puts 'Complicaciones añadidas: PandarIAWidgets (com.pandaria.fit.watchkitapp.widgets) dentro de la app del reloj'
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
