import SwiftUI
import WatchKit

// Estado de la app del reloj. Paso 1: datos de demostración; en el siguiente paso llegan del iPhone.
final class Tienda: ObservableObject {
    @Published var conectado = false
    @Published var premium = false
    @Published var hoy: Rutina?
    @Published var rutinas: [Rutina] = []
    @Published var resumen = Resumen(kcalQuedan: nil, agua: 0, aguaObjetivo: 8, ayunoInicio: nil, ayunoHoras: nil, puntos: 0, puntosObjetivo: 150, racha: 0)
    @Published var secciones: [Seccion] = Seccion.allCases
    @Published var numerosGrandes = false
    @Published var enCurso: EntrenoEnCurso?
    @Published var ruta = NavigationPath()
    @Published var idioma = "es"   // lo manda el iPhone (es, en, pt)

    func t(_ es: String, _ en: String, _ pt: String) -> String { idioma == "en" ? en : idioma == "pt" ? pt : es }

    init() {
        let args = ProcessInfo.processInfo.arguments
        if args.contains("-demo") { cargarDemo(premium: args.contains("-premium")) }
        // Para las capturas automáticas: -ir entreno|rutina, -empezar, -hecha, -descanso, -ficha
        if args.contains("-en") { idioma = "en" }
        if let i = args.firstIndex(of: "-ir"), i + 1 < args.count, let hoy = hoy {
            ruta.append(Seccion.entreno)
            if args[i + 1] == "rutina" { ruta.append(hoy) }
        }
        if args.contains("-empezar"), let hoy = hoy {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                self.empezar(hoy)
                guard let e = self.enCurso else { return }
                e.ej = 2; e.serie = 1
                if args.contains("-hecha") || args.contains("-descanso") { e.serieHecha() }
                if args.contains("-descanso") { e.empezarDescanso() }
                if args.contains("-ficha") { e.verFicha = true }
            }
        }
    }

    func cargarDemo(premium: Bool) {
        self.premium = premium
        conectado = true
        let a = Rutina(id: "a", nombre: "Cuerpo completo A", minutos: 58, ultima: "Hace 2 días", ejercicios: [
            Ejercicio(id: "mov", ex: "mov_articular", nombre: "Movilidad articular", series: [Serie(kg: 0, reps: 300)], descanso: 10, porTiempo: true),
            Ejercicio(id: "sen", ex: "sentadilla", nombre: "Sentadilla", series: Array(repeating: Serie(kg: 60, reps: 8), count: 3).map { var s = $0; s.id = UUID(); return s }, descanso: 90),
            Ejercicio(id: "pb", ex: "press_banca", nombre: "Press de banca", series: Array(repeating: Serie(kg: 50, reps: 8), count: 4).map { var s = $0; s.id = UUID(); return s }, descanso: 90),
            Ejercicio(id: "rem", ex: "remo_man", nombre: "Remo con mancuerna", series: Array(repeating: Serie(kg: 22.5, reps: 10), count: 3).map { var s = $0; s.id = UUID(); return s }, descanso: 75)
        ])
        hoy = a
        rutinas = [a,
                   Rutina(id: "b", nombre: "Cuerpo completo B", minutos: 55, ultima: "Hace 3 días", ejercicios: a.ejercicios),
                   Rutina(id: "c", nombre: "Pierna y glúteo", minutos: 50, ultima: "Hace 6 días", ejercicios: a.ejercicios)]
        resumen = Resumen(kcalQuedan: 1240, agua: 5, aguaObjetivo: 8, ayunoInicio: Date().addingTimeInterval(-14 * 3600 - 22 * 60), ayunoHoras: 16, puntos: 85, puntosObjetivo: 150, racha: 5)
    }

    func dato(_ s: Seccion) -> String {
        switch s {
        case .entreno: return hoy.map { "Hoy: \($0.nombre)" } ?? "Tus rutinas"
        case .nutricion: return resumen.kcalQuedan.map { "Quedan \($0.formatted()) kcal" } ?? "Diario de hoy"
        case .agua: return "\(resumen.agua) de \(resumen.aguaObjetivo) vasos"
        case .ayuno:
            guard let ini = resumen.ayunoInicio, let h = resumen.ayunoHoras else { return "Sin ayuno en curso" }
            let s = Int(Date().timeIntervalSince(ini))
            return String(format: "%d:%02d de %d h", s / 3600, (s % 3600) / 60, h)
        case .mipandaria: return "\(resumen.puntos) de \(resumen.puntosObjetivo) puntos · racha \(resumen.racha)"
        }
    }

    func empezar(_ r: Rutina) {
        enCurso = EntrenoEnCurso(rutina: r, premium: premium)
        WKInterfaceDevice.current().play(.start)
    }
}
