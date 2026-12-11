import SwiftUI
import WidgetKit
import Security

// 1.13 · Complicaciones (fase 6). 1.14 (Eddy, 11 dic): gratis Entreno de hoy, Agua y Racha; Premium el resto (Ayuno, Puntos, Liga, Calorías, Semana y Resumen).
// Este archivo va en la app del reloj y en la extensión de complicaciones (scripts/watch-target.rb).
// La app guarda un resumen pequeño en el llavero compartido y la extensión lo lee: así no hace falta un App Group.

struct DatosComplicacion: Codable, Equatable {
    var premium = false
    var idioma = "es"
    var entreno: String? = nil        // rutina de hoy (nil: día de descanso o sin plan)
    var entrenoMin: Int? = nil
    var entrenoHecho = false           // ya entrenó hoy
    var aguaML: Double = 0
    var aguaMeta: Double = 0
    var ayunoInicio: Double? = nil
    var ayunoMetaH: Double = 0
    var puntos = 0
    var puntosMax = 150
    var racha = 0
    var fecha: Double = 0              // cuándo se guardó
    // 1.14 · Premium: calorías, rango y liga de Mi PandarIA, entrenos de la semana (opcionales: lo guardado antes se sigue leyendo)
    var kcalQuedan: Int? = nil
    var kcalHoy: Int? = nil
    var rango: String? = nil
    var ligaPct: Int? = nil
    var ligaHay: Bool? = nil
    var semanaEnt: Int? = nil
    var semanaMeta: Int? = nil
    var vasoML: Double? = nil          // 1.14 · vaso de siempre (botón del Smart Stack)

    func t(_ es: String, _ en: String, _ pt: String) -> String { idioma == "en" ? en : (idioma == "pt" ? pt : es) }
    // a medianoche lo del día vuelve a cero (agua, puntos, entreno hecho) hasta que la app mande lo nuevo
    func para(_ fechaEntrada: Date) -> DatosComplicacion {
        guard fecha > 0, !Calendar.current.isDate(Date(timeIntervalSince1970: fecha), inSameDayAs: fechaEntrada) else { return self }
        var d = self; d.aguaML = 0; d.puntos = 0; d.entrenoHecho = false; d.kcalHoy = nil; d.kcalQuedan = nil; return d
    }
    // Ejemplo de la galería de esferas: en el idioma del reloj (antes salía siempre en español)
    static var idiomaSistema: String { let l = (Locale.preferredLanguages.first ?? "es").prefix(2); return l == "en" ? "en" : (l == "pt" ? "pt" : "es") }
    static var ejemplo: DatosComplicacion { let i = idiomaSistema; return DatosComplicacion(premium: true, idioma: i, entreno: i == "en" ? "Full body A" : (i == "pt" ? "Corpo inteiro A" : "Cuerpo completo A"), entrenoMin: 58, entrenoHecho: false, aguaML: 1250, aguaMeta: 2500,
                                           ayunoInicio: Date().addingTimeInterval(-14 * 3600).timeIntervalSince1970, ayunoMetaH: 16, puntos: 85, puntosMax: 150, racha: 5, fecha: Date().timeIntervalSince1970,
                                           kcalQuedan: 860, kcalHoy: 1240, rango: i == "en" ? "Silver II" : (i == "pt" ? "Prata II" : "Plata II"), ligaPct: 12, ligaHay: true, semanaEnt: 4, semanaMeta: 5) }
}

enum LlaveroComplicaciones {
    static let grupo = "B7QA53SPD9.com.pandaria.fit.reloj"
    static let servicio = "pandaria.complicaciones"
    private static var base: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: servicio, kSecAttrAccount as String: "datos", kSecAttrAccessGroup as String: grupo]
    }
    static func guardar(_ d: DatosComplicacion) {
        guard let datos = try? JSONEncoder().encode(d) else { return }
        let cambios: [String: Any] = [kSecValueData as String: datos, kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock]
        if SecItemUpdate(base as CFDictionary, cambios as CFDictionary) == errSecItemNotFound {
            var nuevo = base; cambios.forEach { nuevo[$0.key] = $0.value }
            SecItemAdd(nuevo as CFDictionary, nil)
        }
    }
    static func leer() -> DatosComplicacion? {
        var q = base; q[kSecReturnData as String] = true; q[kSecMatchLimit as String] = kSecMatchLimitOne
        var r: CFTypeRef?
        guard SecItemCopyMatching(q as CFDictionary, &r) == errSecSuccess, let datos = r as? Data else { return nil }
        return try? JSONDecoder().decode(DatosComplicacion.self, from: datos)
    }
}

enum TipoComp: String, CaseIterable { case entreno, agua, ayuno, puntos, racha, resumen, liga, kcal, semana
    var kind: String { "pandaria." + rawValue }
    var seccion: String { switch self { case .puntos, .racha, .liga: return "mipandaria"; case .resumen, .semana: return "inicio"; case .kcal: return "nutricion"; default: return rawValue } }
    /// 1.14 · se ven sin Premium
    var gratis: Bool { self == .entreno || self == .agua || self == .racha }
}
enum FamiliaComp { case circular, rectangular, inline, esquina }

private let cNaranja = Color(red: 1, green: 0.478, blue: 0.102)
private let cAgua = Color(red: 0.29, green: 0.66, blue: 1)
private let cVioleta = Color(red: 0.718, green: 0.478, blue: 1)
private let cDorado = Color(red: 1, green: 0.784, blue: 0.239)

// La vista de cada complicación (la usa la extensión y la pantalla de prueba de la app)
struct VistaComplicacion: View {
    let tipo: TipoComp
    let familia: FamiliaComp
    let d0: DatosComplicacion
    let ahora: Date
    // 1.13 · En el selector de complicaciones (al editar la esfera) watchOS no enseña el nombre de cada una:
    // la vista previa lleva su icono y su nombre para saber cuál es. En la esfera se ven los datos de siempre.
    var muestra = false

    var d: DatosComplicacion { d0.para(ahora) }
    var litros: String {
        func l(_ ml: Double) -> String { let s = String(format: ml >= 10000 ? "%.0f" : "%.1f", ml / 1000); return s.replacingOccurrences(of: ".", with: Locale.current.decimalSeparator ?? ".") }   // 1.13: separador de la región
        return "\(l(d.aguaML))/\(l(d.aguaMeta)) L"
    }
    var horasAyuno: Double { d.ayunoInicio.map { max(0, ahora.timeIntervalSince1970 - $0) / 3600 } ?? 0 }
    var icono: String {
        switch tipo {
        case .entreno: return d.entrenoHecho ? "checkmark.circle.fill" : "dumbbell.fill"
        case .agua: return "drop.fill"
        case .ayuno: return "moon.stars.fill"
        case .puntos: return "star.fill"
        case .racha: return "flame.fill"
        case .resumen: return "pawprint.fill"
        case .liga: return "shield.fill"
        case .kcal: return "fork.knife"
        case .semana: return "chart.bar.fill"
        }
    }
    // Nombre corto (cabe en una complicación redonda) y nombre completo (el de la galería de complicaciones)
    var nombreCorto: String {
        switch tipo {
        case .entreno: return d.t("ENTRENO", "WORKOUT", "TREINO")
        case .agua: return d.t("AGUA", "WATER", "ÁGUA")
        case .ayuno: return d.t("AYUNO", "FASTING", "JEJUM")
        case .puntos: return d.t("PUNTOS", "POINTS", "PONTOS")
        case .racha: return d.t("RACHA", "STREAK", "SEQUÊNCIA")
        case .resumen: return d.t("RESUMEN", "SUMMARY", "RESUMO")
        case .liga: return d.t("LIGA", "LEAGUE", "LIGA")
        case .kcal: return "KCAL"
        case .semana: return d.t("SEMANA", "WEEK", "SEMANA")
        }
    }
    var nombre: String {
        switch tipo {
        case .entreno: return d.t("Entreno de hoy", "Today’s workout", "Treino de hoje")
        case .agua: return d.t("Agua", "Water", "Água")
        case .ayuno: return d.t("Ayuno", "Fasting", "Jejum")
        case .puntos: return d.t("Puntos de Mi PandarIA", "Mi PandarIA points", "Pontos do Mi PandarIA")
        case .racha: return d.t("Racha", "Streak", "Sequência")
        case .resumen: return d.t("Resumen de PandarIA", "PandarIA summary", "Resumo do PandarIA")
        case .liga: return d.t("Mi liga", "My league", "Minha liga")
        case .kcal: return d.t("Calorías que quedan", "Calories left", "Calorias restantes")
        case .semana: return d.t("Esta semana", "This week", "Esta semana")
        }
    }
    var color: Color { switch tipo { case .agua: return cAgua; case .ayuno: return cVioleta; case .puntos, .racha, .liga: return cDorado; case .semana: return Color(red: 0.24, green: 0.86, blue: 0.54); default: return cNaranja } }
    var kcalMeta: Double { Double((d.kcalHoy ?? 0) + max(0, d.kcalQuedan ?? 0)) }
    var ligaTxt: String { guard let p = d.ligaPct else { return d.t("Sin media aún", "No average yet", "Sem média ainda") }; if p >= 100 { return d.t("más del doble de tu media", "over double your average", "mais do dobro da média") }; return (p >= 0 ? "+" : "") + "\(p) % " + d.t("sobre tu media", "vs your average", "sobre sua média") }
    var progreso: Double {
        switch tipo {
        case .agua: return d.aguaMeta > 0 ? min(1, d.aguaML / d.aguaMeta) : 0
        case .ayuno: return d.ayunoMetaH > 0 ? min(1, horasAyuno / d.ayunoMetaH) : (d.ayunoInicio != nil ? 1 : 0)
        case .puntos: return d.puntosMax > 0 ? min(1, Double(d.puntos) / Double(d.puntosMax)) : 0
        case .kcal: return kcalMeta > 0 ? min(1, Double(d.kcalHoy ?? 0) / kcalMeta) : 0
        default: return 0
        }
    }
    var corto: String {
        switch tipo {
        case .entreno: return d.entrenoHecho ? "✓" : (d.entreno == nil ? "–" : "\(d.entrenoMin ?? 0)′")
        case .agua: return "\(Int((progreso * 100).rounded()))%"
        case .ayuno: return d.ayunoInicio == nil ? "–" : "\(Int(horasAyuno))h"
        case .puntos: return "\(d.puntos)"
        case .racha: return "\(d.racha)"
        case .resumen: return ""
        case .liga: return d.ligaPct.map { $0 >= 100 ? "×2+" : ($0 >= 0 ? "+" : "") + "\($0)%" } ?? "–"
        case .kcal: return d.kcalQuedan.map { "\($0)" } ?? "–"
        case .semana: return "\(d.semanaEnt ?? 0)"
        }
    }
    var linea: String {
        switch tipo {
        case .entreno: return d.entrenoHecho ? d.t("Entreno hecho", "Workout done", "Treino feito") : (d.entreno ?? d.t("Día de descanso", "Rest day", "Dia de descanso"))
        case .agua: return litros
        case .ayuno: return d.ayunoInicio == nil ? d.t("Sin ayuno", "No fast", "Sem jejum") : String(format: "%d:%02d", Int(horasAyuno), Int(horasAyuno * 60) % 60) + (d.ayunoMetaH > 0 ? " / \(Int(d.ayunoMetaH)) h" : " h")
        case .puntos: return "\(d.puntos)/\(d.puntosMax) " + d.t("puntos", "points", "pontos")
        case .racha: return d.t("Racha", "Streak", "Sequência") + " \(d.racha)"
        case .resumen: return "PandarIA"
        case .liga: return (d.rango ?? "Mi PandarIA") + " · " + ligaTxt
        case .kcal: return d.kcalQuedan.map { d.t("Quedan \($0) kcal", "\($0) kcal left", "Restam \($0) kcal") } ?? d.t("Sin meta de calorías", "No calorie goal", "Sem meta de calorias")
        case .semana: return "\(d.semanaEnt ?? 0)" + ((d.semanaMeta ?? 0) > 0 ? d.t(" de \(d.semanaMeta ?? 0)", " of \(d.semanaMeta ?? 0)", " de \(d.semanaMeta ?? 0)") : "") + d.t(" entrenos", " workouts", " treinos")
        }
    }

    var body: some View {
        if muestra { vistaPrevia } else if !d.premium && !tipo.gratis { bloqueada } else {
            switch familia {
            case .circular: circular
            case .rectangular: rectangular
            case .inline: Label(linea, systemImage: icono)
            case .esquina: esquina
            }
        }
    }

    // Vista previa del selector: icono + nombre (sin candado, para saber qué se elige; en la esfera, si es gratis, sale el candado)
    @ViewBuilder var vistaPrevia: some View {
        switch familia {
        case .inline: Label(tipo == .resumen ? nombre : nombre + " · " + linea, systemImage: icono)
        case .rectangular:
            VStack(alignment: .leading, spacing: 1) {
                Label(nombre.uppercased(), systemImage: icono).font(.system(size: 12, weight: .bold)).lineLimit(1).minimumScaleFactor(0.6).foregroundStyle(color).widgetAccentable()
                if tipo == .resumen {
                    Label(litros, systemImage: "drop.fill").font(.system(size: 12)).lineLimit(1)
                    Label("\(d.puntos)/\(d.puntosMax) · " + d.t("racha", "streak", "seq.") + " \(d.racha)", systemImage: "star.fill").font(.system(size: 12)).lineLimit(1)
                } else {
                    Text(linea).font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        case .esquina:
            Image(systemName: icono).font(.system(size: 18, weight: .semibold)).foregroundStyle(color).widgetAccentable()
                .widgetLabel { Text(nombre) }
        case .circular:
            ZStack {
                Circle().fill(Color.white.opacity(0.12))
                VStack(spacing: 1) {
                    Image(systemName: icono).font(.system(size: 15, weight: .semibold)).foregroundStyle(color).widgetAccentable()
                    Text(nombreCorto).font(.system(size: 8.5, weight: .heavy, design: .rounded)).lineLimit(1).minimumScaleFactor(0.5).padding(.horizontal, 3)
                }
            }
            .widgetLabel { Text(nombre) }
        }
    }

    // Gratis: se puede poner en la esfera, pero solo muestra el candado (las complicaciones son Premium)
    @ViewBuilder var bloqueada: some View {
        switch familia {
        case .inline: Label("PandarIA · Premium", systemImage: "lock.fill")
        case .rectangular:
            VStack(alignment: .leading, spacing: 1) {
                Label("PandarIA", systemImage: "lock.fill").font(.headline).widgetAccentable()
                Text(d.t("Complicaciones con PandarIA Premium", "Complications with PandarIA Premium", "Complicações com o PandarIA Premium")).font(.caption2).lineLimit(2)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        default:
            ZStack {
                Circle().fill(Color.white.opacity(0.12))
                Image(systemName: "lock.fill").font(.system(size: 16, weight: .semibold)).foregroundStyle(cDorado).widgetAccentable()
            }
            .widgetLabel { Text("Premium") }
        }
    }

    @ViewBuilder var circular: some View {
        switch tipo {
        case .agua, .ayuno, .puntos, .kcal:
            Gauge(value: progreso) {
                Image(systemName: icono)
            } currentValueLabel: {
                Text(corto).font(.system(size: 12, weight: .semibold, design: .rounded)).minimumScaleFactor(0.6)
            }
            .gaugeStyle(.accessoryCircular)
            .tint(color)
            .widgetLabel { Text(nombre) }      // en las esferas con texto alrededor (p. ej. Infograph) sale el nombre
        default:
            ZStack {
                Circle().fill(Color.white.opacity(0.12))
                VStack(spacing: 0) {
                    Image(systemName: icono).font(.system(size: 14, weight: .semibold)).foregroundStyle(color).widgetAccentable()
                    Text(corto).font(.system(size: 13, weight: .semibold, design: .rounded)).minimumScaleFactor(0.6)
                }
            }
            .widgetLabel { Text(nombre) }
        }
    }

    @ViewBuilder var esquina: some View {
        Image(systemName: icono).font(.system(size: 18, weight: .semibold)).foregroundStyle(color).widgetAccentable()
            .widgetLabel {
                if tipo == .agua || tipo == .ayuno || tipo == .puntos || tipo == .kcal {
                    Gauge(value: progreso) { Text("") } currentValueLabel: { Text(corto) } minimumValueLabel: { Text("") } maximumValueLabel: { Text(corto) }
                        .tint(color)
                } else {
                    Text(linea)
                }
            }
    }

    @ViewBuilder var rectangular: some View {
        if tipo == .agua {
            HStack(spacing: 6) {
                VStack(alignment: .leading, spacing: 1) {
                    Label(d.t("AGUA", "WATER", "ÁGUA"), systemImage: "drop.fill").font(.system(size: 12, weight: .bold)).foregroundStyle(cAgua).widgetAccentable()
                    Text(litros).font(.headline).lineLimit(1).minimumScaleFactor(0.6)
                    ProgressView(value: progreso).tint(cAgua)
                }
                if #available(watchOS 11.0, *), !muestra {
                    Button(intent: RelojAguaIntent()) { Image(systemName: "plus").font(.system(size: 15, weight: .bold)).frame(width: 34, height: 34).background(Circle().fill(cAgua.opacity(0.3))) }.buttonStyle(.plain)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else if tipo == .ayuno {
            VStack(alignment: .leading, spacing: 2) {
                Label(d.t("AYUNO", "FASTING", "JEJUM"), systemImage: "moon.stars.fill").font(.system(size: 12, weight: .bold)).foregroundStyle(cVioleta).widgetAccentable()
                if let i = d.ayunoInicio {
                    Text(Date(timeIntervalSince1970: i), style: .timer).font(.headline).monospacedDigit().lineLimit(1)
                    if d.ayunoMetaH > 0 { ProgressView(value: progreso).tint(cVioleta) }
                } else {
                    HStack {
                        Text(d.t("Sin ayuno", "No fast", "Sem jejum")).font(.headline)
                        Spacer(minLength: 2)
                        if #available(watchOS 11.0, *), !muestra {
                            Button(intent: RelojAyunoIntent()) { Image(systemName: "play.fill").font(.system(size: 13, weight: .bold)).frame(width: 32, height: 32).background(Circle().fill(cVioleta.opacity(0.3))) }.buttonStyle(.plain)
                        }
                    }
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else if tipo == .liga {
            VStack(alignment: .leading, spacing: 1) {
                Label(d.t("MI LIGA", "MY LEAGUE", "MINHA LIGA"), systemImage: "shield.fill").font(.system(size: 12, weight: .bold)).foregroundStyle(cDorado).widgetAccentable()
                Text(d.rango ?? "Mi PandarIA").font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                Text(ligaTxt + " · +\(d.puntos)").font(.caption2).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else if tipo == .semana {
            VStack(alignment: .leading, spacing: 1) {
                Label(d.t("ESTA SEMANA", "THIS WEEK", "ESTA SEMANA"), systemImage: "chart.bar.fill").font(.system(size: 12, weight: .bold)).foregroundStyle(color).widgetAccentable()
                Text(linea).font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                Text(d.t("Racha", "Streak", "Sequência") + " \(d.racha) · +\(d.puntos) pts").font(.caption2).foregroundStyle(.secondary).lineLimit(1)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else if tipo == .entreno {
            VStack(alignment: .leading, spacing: 1) {
                Label(d.t("ENTRENO", "WORKOUT", "TREINO"), systemImage: "dumbbell.fill").font(.system(size: 12, weight: .bold)).foregroundStyle(cNaranja).widgetAccentable()
                Text(linea).font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                if !d.entrenoHecho, let m = d.entrenoMin, d.entreno != nil { Text("~\(m) min").font(.caption2).foregroundStyle(.secondary) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else {
            // Resumen: entreno, agua y puntos
            VStack(alignment: .leading, spacing: 1) {
                Label(d.entrenoHecho ? d.t("Entreno hecho", "Workout done", "Treino feito") : (d.entreno ?? d.t("Descanso", "Rest", "Descanso")), systemImage: d.entrenoHecho ? "checkmark.circle.fill" : "dumbbell.fill")
                    .font(.system(size: 13, weight: .semibold)).lineLimit(1).foregroundStyle(cNaranja).widgetAccentable()
                Label(litros, systemImage: "drop.fill").font(.system(size: 12)).lineLimit(1)
                Label("\(d.puntos)/\(d.puntosMax) · " + d.t("racha", "streak", "seq.") + " \(d.racha)", systemImage: "star.fill").font(.system(size: 12)).lineLimit(1)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

// Pantalla de prueba (capturas «-complicaciones»): cómo se ve cada complicación
struct PruebaComplicaciones: View {
    let d: DatosComplicacion
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                Text(d.premium ? d.t("Complicaciones", "Complications", "Complicações") : d.t("Complicaciones · gratis", "Complications · free", "Complicações · grátis")).font(.system(size: 12, weight: .bold)).foregroundStyle(cDorado)
                // 1.13: así se ven en el selector al editar la esfera (icono + nombre)
                Text(d.t("En el selector", "In the picker", "No seletor")).font(.system(size: 10, weight: .semibold)).foregroundStyle(.secondary)
                HStack(spacing: 6) {
                    ForEach([TipoComp.entreno, .agua, .ayuno], id: \.self) { t in
                        VistaComplicacion(tipo: t, familia: .circular, d0: d, ahora: Date(), muestra: true).frame(width: 50, height: 50)
                    }
                }
                HStack(spacing: 6) {
                    ForEach([TipoComp.puntos, .racha], id: \.self) { t in
                        VistaComplicacion(tipo: t, familia: .circular, d0: d, ahora: Date(), muestra: true).frame(width: 50, height: 50)
                    }
                }
                VistaComplicacion(tipo: .resumen, familia: .rectangular, d0: d, ahora: Date(), muestra: true).frame(height: 54).padding(6)
                    .background(RoundedRectangle(cornerRadius: 10).fill(Color.white.opacity(0.08)))
                Text(d.t("En la esfera", "On the watch face", "No mostrador")).font(.system(size: 10, weight: .semibold)).foregroundStyle(.secondary)
                HStack(spacing: 6) {
                    ForEach([TipoComp.entreno, .agua, .ayuno], id: \.self) { t in
                        VistaComplicacion(tipo: t, familia: .circular, d0: d, ahora: Date()).frame(width: 50, height: 50)
                    }
                }
                HStack(spacing: 6) {
                    ForEach([TipoComp.puntos, .racha], id: \.self) { t in
                        VistaComplicacion(tipo: t, familia: .circular, d0: d, ahora: Date()).frame(width: 50, height: 50)
                    }
                }
                VistaComplicacion(tipo: .resumen, familia: .rectangular, d0: d, ahora: Date()).frame(height: 54).padding(6)
                    .background(RoundedRectangle(cornerRadius: 10).fill(Color.white.opacity(0.08)))
                VistaComplicacion(tipo: .entreno, familia: .rectangular, d0: d, ahora: Date()).frame(height: 54).padding(6)
                    .background(RoundedRectangle(cornerRadius: 10).fill(Color.white.opacity(0.08)))
                ForEach([TipoComp.agua, .ayuno, .entreno], id: \.self) { t in
                    VistaComplicacion(tipo: t, familia: .inline, d0: d, ahora: Date()).font(.system(size: 13))
                }
            }
            .padding(.horizontal, 4)
        }
        .background(Color.black.ignoresSafeArea())
    }
}
