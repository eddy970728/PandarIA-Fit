import SwiftUI
import WidgetKit

// 1.13 · Extensión de complicaciones de PandarIA. 1.14: Entreno, Agua y Racha gratis; el resto Premium. Lee lo que guarda la app del reloj
// en el llavero compartido (Complicaciones.swift) y se actualiza unas pocas veces por hora.

struct Entrada: TimelineEntry {
    let date: Date
    let datos: DatosComplicacion
    var muestra = false        // 1.13: vista previa del selector de complicaciones (icono + nombre)
}

struct Proveedor: TimelineProvider {
    func placeholder(in context: Context) -> Entrada { Entrada(date: Date(), datos: .ejemplo, muestra: true) }
    func getSnapshot(in context: Context, completion: @escaping (Entrada) -> Void) {
        completion(context.isPreview ? Entrada(date: Date(), datos: .ejemplo, muestra: true)
                                     : Entrada(date: Date(), datos: LlaveroComplicaciones.leer() ?? .ejemplo))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entrada>) -> Void) {
        let d = LlaveroComplicaciones.leer() ?? DatosComplicacion()
        let ahora = Date(), cal = Calendar.current
        // cada 15 min durante 4 h (el ayuno avanza solo) y a medianoche (lo del día vuelve a cero)
        var fechas = (0..<16).map { ahora.addingTimeInterval(Double($0) * 900) }
        if let manana = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: ahora)), manana < ahora.addingTimeInterval(4 * 3600) { fechas.append(manana) }
        let entradas = fechas.sorted().map { Entrada(date: $0, datos: d) }
        completion(Timeline(entries: entradas, policy: .after(ahora.addingTimeInterval(4 * 3600))))
    }
}

func familiaDe(_ f: WidgetFamily) -> FamiliaComp {
    switch f {
    case .accessoryRectangular: return .rectangular
    case .accessoryInline: return .inline
    case .accessoryCorner: return .esquina
    default: return .circular
    }
}

struct VistaWidget: View {
    @Environment(\.widgetFamily) private var familia
    let tipo: TipoComp
    let e: Entrada
    var body: some View {
        VistaComplicacion(tipo: tipo, familia: familiaDe(familia), d0: e.datos, ahora: e.date, muestra: e.muestra)
            .containerBackground(for: .widget) { Color.clear }
            .widgetURL(URL(string: "pandaria://" + tipo.seccion))
    }
}

private func idiomaSistema() -> String {
    let l = (Locale.preferredLanguages.first ?? "es").prefix(2)
    return l == "en" ? "en" : (l == "pt" ? "pt" : "es")
}
private func tt(_ es: String, _ en: String, _ pt: String) -> String { let i = idiomaSistema(); return i == "en" ? en : (i == "pt" ? pt : es) }

private func configuracion(_ t: TipoComp, _ nombre: String, _ desc: String, _ familias: [WidgetFamily]) -> some WidgetConfiguration {
    StaticConfiguration(kind: t.kind, provider: Proveedor()) { e in VistaWidget(tipo: t, e: e) }
        .configurationDisplayName(nombre)
        .description(desc)
        .supportedFamilies(familias)
}

struct CompEntreno: Widget {
    var body: some WidgetConfiguration {
        configuracion(.entreno, tt("Entreno de hoy", "Today’s workout", "Treino de hoje"), tt("La rutina que toca hoy", "Today’s routine", "A rotina de hoje"),
                      [.accessoryCircular, .accessoryRectangular, .accessoryInline, .accessoryCorner])
    }
}
struct CompAgua: Widget {
    var body: some WidgetConfiguration {
        configuracion(.agua, tt("Agua", "Water", "Água"), tt("Lo que llevas de tu meta; en el Smart Stack, con botón para sumar un vaso", "Progress toward your goal; in the Smart Stack, with a button to add a glass", "Quanto falta para a meta; no Smart Stack, com botão para somar um copo"), [.accessoryCircular, .accessoryRectangular, .accessoryInline, .accessoryCorner])
    }
}
struct CompAyuno: Widget {
    var body: some WidgetConfiguration {
        configuracion(.ayuno, tt("Ayuno", "Fasting", "Jejum"), tt("Cuánto llevas de ayuno", "How long you’ve fasted", "Quanto tempo de jejum"), [.accessoryCircular, .accessoryRectangular, .accessoryInline, .accessoryCorner])
    }
}
struct CompPuntos: Widget {
    var body: some WidgetConfiguration {
        configuracion(.puntos, tt("Puntos de Mi PandarIA", "Mi PandarIA points", "Pontos do Mi PandarIA"), tt("Tus puntos de hoy", "Your points today", "Seus pontos de hoje"), [.accessoryCircular, .accessoryInline, .accessoryCorner])
    }
}
struct CompRacha: Widget {
    var body: some WidgetConfiguration {
        configuracion(.racha, tt("Racha", "Streak", "Sequência"), tt("Días seguidos cumpliendo", "Days in a row", "Dias seguidos"), [.accessoryCircular, .accessoryInline, .accessoryCorner])
    }
}
struct CompResumen: Widget {
    var body: some WidgetConfiguration {
        configuracion(.resumen, tt("Resumen de PandarIA", "PandarIA summary", "Resumo do PandarIA"), tt("Entreno, agua y puntos", "Workout, water and points", "Treino, água e pontos"), [.accessoryRectangular])
    }
}

struct CompLiga: Widget {
    var body: some WidgetConfiguration {
        configuracion(.liga, tt("Mi liga", "My league", "Minha liga"), tt("Tu rango y tu semana frente a tu media", "Your rank and your week vs your average", "Seu nível e sua semana contra a média"), [.accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}
struct CompKcal: Widget {
    var body: some WidgetConfiguration {
        configuracion(.kcal, tt("Calorías", "Calories", "Calorias"), tt("Las calorías que te quedan hoy", "Calories left today", "Calorias restantes hoje"), [.accessoryCircular, .accessoryInline, .accessoryCorner])
    }
}
struct CompSemana: Widget {
    var body: some WidgetConfiguration {
        configuracion(.semana, tt("Esta semana", "This week", "Esta semana"), tt("Tus entrenos de la semana", "Your workouts this week", "Seus treinos da semana"), [.accessoryRectangular, .accessoryInline])
    }
}

@main
struct PandarIAComplicaciones: WidgetBundle {
    var body: some Widget {
        CompEntreno()
        CompAgua()
        CompAyuno()
        CompPuntos()
        CompRacha()
        CompResumen()
        CompLiga()
        CompKcal()
        CompSemana()
    }
}
