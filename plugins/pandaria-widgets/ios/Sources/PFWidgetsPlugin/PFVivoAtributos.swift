import Foundation
#if canImport(ActivityKit)
import ActivityKit
#endif

// 1.14 · Copia de los atributos de las actividades en vivo para el complemento PandaWidgets.
// ActivityKit reconoce la actividad por el nombre del tipo: tiene que ser idéntico a ios-widgets/Compartido/PFVivo.swift.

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

extension Notification.Name { static let pfAccionVivo = Notification.Name("pf.accionVivo") }
