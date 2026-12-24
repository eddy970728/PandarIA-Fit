# PandarIA Fit 2.0 · Añade a un destino de Xcode los textos por idioma (<idioma>.lproj/<tabla>.strings) que haya en su carpeta.
# AppShortcuts.strings lleva las frases de Siri: sin él, Siri solo entiende las del idioma de desarrollo del proyecto y en español no respondía.
def textos_por_idioma(proj, destino, grupo, carpeta, tablas)
  tablas.each do |tabla|
    ls = Dir.glob(File.join(carpeta, '*.lproj', "#{tabla}.strings")).map { |f| File.basename(File.dirname(f), '.lproj') }.sort
    next if ls.empty? || grupo.children.any? { |f| f.display_name == "#{tabla}.strings" }
    vg = grupo.new_variant_group("#{tabla}.strings")
    ls.each do |l|
      r = vg.new_reference("#{l}.lproj/#{tabla}.strings")
      r.name = l
      r.last_known_file_type = 'text.plist.strings'
    end
    destino.resources_build_phase.add_file_reference(vg, true)
    proj.root_object.known_regions = (proj.root_object.known_regions | ls | ['Base'])
    puts "#{destino.name} · #{tabla}: #{ls.join(', ')}"
  end
end
