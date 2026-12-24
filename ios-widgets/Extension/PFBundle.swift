import SwiftUI
import WidgetKit
import AppIntents

// 1.14 · Lista de widgets, Controles y actividades en vivo de la extensión de iPhone.

private func tt(_ es: String, _ en: String, _ pt: String) -> String { let i = PFDatos.idiomaSistema; return i == "en" ? en : (i == "pt" ? pt : es) }

struct WHoyToca: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.hoytoca", provider: PFProveedor()) { e in VistaHoyToca(e: e) }
            .configurationDisplayName(tt("Hoy toca", "Up today", "Hoje"))
            .description(tt("La rutina de hoy y el botón para empezar.", "Today’s routine and a button to start.", "A rotina de hoje e o botão para começar."))
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline])
    }
}
struct WAgua: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.agua", provider: PFProveedor()) { e in VistaAgua(e: e) }
            .configurationDisplayName(tt("Agua", "Water", "Água"))
            .description(tt("Tu agua de hoy. Suma un vaso sin abrir la app.", "Today’s water. Add a glass without opening the app.", "Sua água de hoje. Some um copo sem abrir o app."))
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
// 2.0 · la receta del día
struct WReceta1: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.receta", provider: PFProveedor()) { e in VistaReceta(e: e) }
            .configurationDisplayName(tt("Receta del día", "Recipe of the day", "Receita do dia"))
            .description(tt("Una receta apta para ti, distinta cada día.", "A recipe that suits you, different every day.", "Uma receita adequada para você, diferente a cada dia."))
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
struct WAyuno: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.ayuno", provider: PFProveedor()) { e in VistaAyuno(e: e) }
            .configurationDisplayName(tt("Ayuno", "Fasting", "Jejum"))
            .description(tt("Cuánto llevas y cuánto falta. Empieza o termina tu ayuno.", "How long you’ve fasted and what’s left. Start or end your fast.", "Quanto tempo de jejum e quanto falta. Comece ou termine."))
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
struct WRacha: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.racha", provider: PFProveedor()) { e in VistaRacha(e: e) }
            .configurationDisplayName(tt("Racha", "Streak", "Sequência"))
            .description(tt("Tus días seguidos y tu semana.", "Your streak and your week.", "Sua sequência e sua semana."))
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular])
    }
}
struct WMiPandaria: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.mipandaria", provider: PFProveedor()) { e in VistaMiPandaria(e: e) }
            .configurationDisplayName("Mi PandarIA")
            .description(tt("Tu rango, tus puntos de hoy y la temporada.", "Your rank, today’s points and the season.", "Seu nível, seus pontos de hoje e a temporada."))
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}
struct WMiPandariaPro: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.mipandaria.pro", provider: PFProveedor()) { e in VistaMiPandaria(e: e, pro: true) }
            .configurationDisplayName(tt("Mi PandarIA completo", "Mi PandarIA full", "Mi PandarIA completo"))
            .description(tt("Premium: tu liga, racha, retos y actividades del día.", "Premium: your league, streak, challenges and today’s activities.", "Premium: sua liga, sequência, desafios e atividades do dia."))
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryRectangular])
    }
}
struct WAguaPro: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.agua.pro", provider: PFProveedor()) { e in VistaAgua(e: e, pro: true) }
            .configurationDisplayName(tt("Agua Pro", "Water Pro", "Água Pro"))
            .description(tt("Premium: elige bebida y suma desde el widget.", "Premium: pick a drink and add it from the widget.", "Premium: escolha a bebida e some pelo widget."))
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular])
    }
}
struct WAyunoPro: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.ayuno.pro", provider: PFProveedor()) { e in VistaAyuno(e: e, pro: true) }
            .configurationDisplayName(tt("Ayuno Pro", "Fasting Pro", "Jejum Pro"))
            .description(tt("Premium: la fase de tu ayuno, inicio, fin y botones.", "Premium: your fasting phase, start, end and buttons.", "Premium: a fase do jejum, início, fim e botões."))
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryInline])
    }
}
struct WHistorial: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.historial", provider: PFProveedor()) { e in VistaHistorial(e: e) }
            .configurationDisplayName(tt("Historial", "History", "Histórico"))
            .description(tt("Premium: tu semana de entrenos frente a la anterior.", "Premium: your training week vs the previous one.", "Premium: sua semana de treinos contra a anterior."))
            .supportedFamilies([.systemMedium, .systemLarge])
    }
}
struct WMiDia: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "pandaria.midia", provider: PFProveedor()) { e in VistaMiDia(e: e) }
            .configurationDisplayName(tt("Mi día", "My day", "Meu dia"))
            .description(tt("Premium: entreno, agua, ayuno y calorías en un solo widget.", "Premium: workout, water, fasting and calories in one widget.", "Premium: treino, água, jejum e calorias num só widget."))
            .supportedFamilies([.systemLarge])
    }
}

// ---------- Controles (iOS 18): Centro de control, pantalla bloqueada y botón de Acción ----------
@available(iOSApplicationExtension 18.0, *)
struct CEntreno: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "pandaria.control.entreno") {
            ControlWidgetButton(action: OpenURLIntent(pfURL("entreno"))) { Label(tt("Empezar entreno", "Start workout", "Começar treino"), systemImage: "dumbbell.fill") }
        }
        .displayName(LocalizedStringResource(stringLiteral: tt("Empezar entreno", "Start workout", "Começar treino")))
        .description(LocalizedStringResource(stringLiteral: tt("Abre la rutina de hoy.", "Opens today’s routine.", "Abre a rotina de hoje.")))
    }
}
@available(iOSApplicationExtension 18.0, *)
struct CVaso: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "pandaria.control.vaso") {
            ControlWidgetButton(action: PFVasoIntent()) { Label(tt("+1 vaso", "+1 glass", "+1 copo"), systemImage: "drop.fill") }
        }
        .displayName(LocalizedStringResource(stringLiteral: tt("+1 vaso de agua", "+1 glass of water", "+1 copo de água")))
        .description(LocalizedStringResource(stringLiteral: tt("Suma tu vaso de siempre sin abrir la app.", "Adds your usual glass without opening the app.", "Soma seu copo de sempre sem abrir o app.")))
    }
}
@available(iOSApplicationExtension 18.0, *)
struct CAyuno: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "pandaria.control.ayuno") {
            ControlWidgetButton(action: OpenURLIntent(pfURL("ayuno/empezar"))) { Label(tt("Ayuno", "Fast", "Jejum"), systemImage: "moon.fill") }
        }
        .displayName(LocalizedStringResource(stringLiteral: tt("Empezar o terminar ayuno", "Start or end fast", "Começar ou terminar jejum")))
        .description(LocalizedStringResource(stringLiteral: tt("Abre tu ayuno.", "Opens your fast.", "Abre seu jejum.")))
    }
}

@main
struct PFWidgetsBundle: WidgetBundle {
    var body: some Widget {
        WHoyToca()
        WAgua()
        WAyuno()
        WRacha()
        WMiPandaria()
        WMiPandariaPro()
        WAguaPro()
        WAyunoPro()
        WHistorial()
        WMiDia()
        WReceta1()
        PFVivoEntreno()
        PFVivoAyuno()
        if #available(iOSApplicationExtension 18.0, *) {
            CEntreno()
            CVaso()
            CAyuno()
        }
    }
}
