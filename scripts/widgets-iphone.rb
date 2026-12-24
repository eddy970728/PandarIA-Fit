# PandarIA Fit 1.14 · Añade al proyecto de iPhone (el que crea Capacitor) los widgets, los Controles, las actividades en vivo y los atajos de voz.
# Sin Mac: se ejecuta en GitHub después de «npx cap sync ios» (y del reloj, si lo hay). Usa la gema xcodeproj.
# - ios-widgets/Compartido: datos compartidos (llavero) y actividades en vivo → en la app y en la extensión
# - ios-widgets/App: atajos de voz → solo en la app (el puente PandaWidgets es un complemento: plugins/pandaria-widgets)
# - ios-widgets/Extension: la extensión de widgets (com.pandaria.fit.widgets, iOS 16.2) dentro de App.app/PlugIns
require 'xcodeproj'
require 'fileutils'
require_relative 'textos-idiomas'

raiz = File.expand_path('..', __dir__)
src = File.join(raiz, 'ios-widgets')
abort('Falta ios-widgets/') unless Dir.exist?(src)
proj = Xcodeproj::Project.open(File.join(raiz, 'ios/App/App.xcodeproj'))
app = proj.targets.find { |t| t.name == 'App' } or abort('No está el destino App')
abort('Los widgets ya estaban añadidos') if proj.targets.any? { |t| t.name == 'PandarIAWidgetsiPhone' }

# 1) Archivos de la app y compartidos dentro de ios/App/App
gapp = proj.main_group.find_subpath('App', false) or abort('Sin grupo App')
comp_refs = []
(Dir.glob(File.join(src, 'App', '*.swift')) + Dir.glob(File.join(src, 'Compartido', '*.swift'))).sort.each do |f|
  FileUtils.cp(f, File.join(raiz, 'ios/App/App', File.basename(f)))
  ref = gapp.new_reference(File.basename(f))
  app.add_file_references([ref])
  comp_refs << ref if f.include?('/Compartido/')
end

# 1b) 2.0 · frases de Siri y nombres de los atajos en es, en y pt-BR
Dir.glob(File.join(src, 'App', '*.lproj', '*.strings')).each do |f|
  d = File.join(raiz, 'ios/App/App', File.basename(File.dirname(f)))
  FileUtils.mkdir_p(d)
  FileUtils.cp(f, d)
end
textos_por_idioma(proj, app, gapp, File.join(raiz, 'ios/App/App'), %w[AppShortcuts Localizable])

# 2) Extensión
dest = File.join(raiz, 'ios/App/PandarIAWidgetsiPhone')
FileUtils.rm_rf(dest)
FileUtils.cp_r(File.join(src, 'Extension'), dest)
ext = proj.new_target(:app_extension, 'PandarIAWidgetsiPhone', :ios, '16.2')
gext = proj.main_group.new_group('PandarIAWidgetsiPhone', 'PandarIAWidgetsiPhone')
Dir.glob(File.join(dest, '*.swift')).sort.each { |f| ext.add_file_references([gext.new_reference(File.basename(f))]) }
ext.add_file_references(comp_refs)
# 2.0 · las mascotas de Agua (carpeta tal cual: PandarIAWidgetsiPhone.appex/Mascotas/<id>.png)
mascotas = Dir.glob(File.join(raiz, 'assets/mascotas-nativas/apple/*.png'))
abort('Faltan las mascotas (scripts/mascotas-nativas.mjs)') if mascotas.size < 44
FileUtils.mkdir_p(File.join(dest, 'Mascotas'))
FileUtils.cp(mascotas, File.join(dest, 'Mascotas'))
rmasc = gext.new_reference('Mascotas')
rmasc.last_known_file_type = 'folder'
ext.add_resources([rmasc])
%w[WidgetKit SwiftUI ActivityKit AppIntents].each do |fw|
  ref = proj.frameworks_group.new_file("System/Library/Frameworks/#{fw}.framework", :sdk_root)
  ext.frameworks_build_phase.add_file_reference(ref, true)
end
ext.build_configurations.each do |c|
  s = c.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.pandaria.fit.widgets'
  s['PRODUCT_NAME'] = 'PandarIAWidgetsiPhone'
  s['GENERATE_INFOPLIST_FILE'] = 'YES'
  s['INFOPLIST_FILE'] = 'PandarIAWidgetsiPhone/Info.plist'
  s['INFOPLIST_KEY_CFBundleDisplayName'] = 'PandarIA Fit'
  s['CODE_SIGN_ENTITLEMENTS'] = 'PandarIAWidgetsiPhone/PandarIAWidgetsiPhone.entitlements'
  s['SDKROOT'] = 'iphoneos'
  s['IPHONEOS_DEPLOYMENT_TARGET'] = '16.2'
  s['TARGETED_DEVICE_FAMILY'] = '1'
  s['SWIFT_VERSION'] = '5.0'
  s['SKIP_INSTALL'] = 'YES'
  s['APPLICATION_EXTENSION_API_ONLY'] = 'YES'
  s['DEVELOPMENT_TEAM'] = 'B7QA53SPD9'
  s['CODE_SIGN_STYLE'] = 'Automatic'
  s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
  s['ENABLE_PREVIEWS'] = 'NO'
  s['ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME'] = ''
end
fase = app.new_copy_files_build_phase('Embed Widget Extensions')
fase.dst_subfolder_spec = '13'
bf = fase.add_file_reference(ext.product_reference, true)
bf.settings = { 'ATTRIBUTES' => ['RemoveHeaderMapsOnCopy'] }
app.add_dependency(ext)
proj.save
puts 'Widgets de iPhone añadidos: PandarIAWidgetsiPhone (com.pandaria.fit.widgets, iOS 16.2) dentro de App.app/PlugIns, con los atajos de voz'
