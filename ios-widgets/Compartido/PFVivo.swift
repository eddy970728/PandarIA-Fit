import Foundation
import AppIntents
#if canImport(ActivityKit)
import ActivityKit
#endif

// 1.14 · Actividades en vivo (entreno y ayuno) y sus botones. Va en la app y en la extensión de widgets:
// ActivityKit reconoce la actividad por el nombre del tipo, y los botones (LiveActivityIntent) se ejecutan en la app.

#if canImport(ActivityKit)
@available(iOS 16.1, *)
struct PFEntrenoAtributos: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        var tipo: String            // "serie" (entrenando), "descanso", "tiempo" (serie por tiempo), "int" (intervalos)
        var rutina: String
        var linea1: String          // ejercicio o fase
        var linea2: String          // serie, peso y repeticiones, o ronda
        var inicio: Double          // inicio del entreno (s)
        var fin: Double             // fin del descanso o de la fase (s); 0 = sin cuenta atrás
        var total: Double           // duración del descanso o fase (s)
        var pausa: Bool
        var botonSerie: Bool        // hay una serie siguiente que se puede marcar
        var t: [String: String]     // textos en el idioma de la app
    }
    var nombre: String
}

@available(iOS 16.1, *)
struct PFAyunoAtributos: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        var inicio: Double          // s
        var metaH: Double
        var plan: String
        var fases: [Double]         // horas en que empieza cada fase
        var nombresFase: [String]
        var t: [String: String]
    }
    var nombre: String
}
#endif

/// Botones de la actividad en vivo y de la isla: avisan a la app (como los botones de la notificación del entreno en Android)
extension Notification.Name { static let pfAccionVivo = Notification.Name("pf.accionVivo") }

@available(iOS 17.0, *)
struct PFSerieHechaIntent: LiveActivityIntent {
    static var title: LocalizedStringResource = "Serie hecha"
    static var isDiscoverable: Bool = false
    func perform() async throws -> some IntentResult {
        await MainActor.run { NotificationCenter.default.post(name: .pfAccionVivo, object: "setdone") }
        return .result()
    }
}
@available(iOS 17.0, *)
struct PFMas30Intent: LiveActivityIntent {
    static var title: LocalizedStringResource = "+30 s"
    static var isDiscoverable: Bool = false
    func perform() async throws -> some IntentResult {
        await MainActor.run { NotificationCenter.default.post(name: .pfAccionVivo, object: "plus30") }
        return .result()
    }
}
@available(iOS 17.0, *)
struct PFSaltarIntent: LiveActivityIntent {
    static var title: LocalizedStringResource = "Saltar"
    static var isDiscoverable: Bool = false
    func perform() async throws -> some IntentResult {
        await MainActor.run { NotificationCenter.default.post(name: .pfAccionVivo, object: "skip") }
        return .result()
    }
}

/// Botones de los widgets que se resuelven sin abrir la app (se guardan y la app los aplica al abrirse)
@available(iOS 16.0, *)
struct PFAguaIntent: AppIntent {
    static var title: LocalizedStringResource = "Sumar agua"
    static var isDiscoverable: Bool = false
    @Parameter(title: "ml") var ml: Int
    @Parameter(title: "Bebida") var nombre: String
    init() { ml = 250; nombre = "" }
    init(ml: Int, nombre: String) { self.ml = ml; self.nombre = nombre }
    func perform() async throws -> some IntentResult {
        PFDatos.sumarAgua(ml: Double(max(1, ml)), nombre: nombre)
        await MainActor.run { NotificationCenter.default.post(name: .pfAccionVivo, object: "widgetAction") }
        return .result()
    }
}
@available(iOS 16.0, *)
struct PFAyunoEmpezarIntent: AppIntent {
    static var title: LocalizedStringResource = "Empezar ayuno"
    static var isDiscoverable: Bool = false
    func perform() async throws -> some IntentResult {
        if let d = PFDatos.leer(), !d.ayunoActivo, d.fast?.canStart ?? false { PFDatos.empezarAyuno() }
        await MainActor.run { NotificationCenter.default.post(name: .pfAccionVivo, object: "widgetAction") }
        return .result()
    }
}
/// +1 vaso desde los Controles: el primer recipiente de la app
@available(iOS 16.0, *)
struct PFVasoIntent: AppIntent {
    static var title: LocalizedStringResource = "+1 vaso"
    static var isDiscoverable: Bool = false
    func perform() async throws -> some IntentResult {
        let d = PFDatos.leer()
        PFDatos.sumarAgua(ml: d?.water?.v1?.ml ?? 250, nombre: d?.water?.v1?.n ?? "")
        await MainActor.run { NotificationCenter.default.post(name: .pfAccionVivo, object: "widgetAction") }
        return .result()
    }
}
