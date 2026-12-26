// Datos que el iPhone manda al reloj (paso 1: de momento, datos de demostración con «-demo»)
import Foundation

struct Serie: Identifiable, Codable, Equatable {
    var id = UUID()
    var kg: Double
    var reps: Int
    var hecha = false
    var i = -1                 // posición de la serie en el iPhone (para mandarle «serie hecha»)
    var calent = false         // serie de calentamiento
    var d: Int? = nil          // 1.13 · descanso tras esta serie según el iPhone (0 = sin descanso, p. ej. superserie)
}

struct Ejercicio: Identifiable, Codable, Equatable {
    var id: String
    var ex: String             // id del ejercicio en la app (animación y ficha)
    var nombre: String
    var series: [Serie]
    var descanso: Int          // segundos
    var porTiempo = false      // p. ej. movilidad 5 min
    var lb: Bool? = nil        // 1.14 · unidad de este ejercicio en el iPhone (nil: la general)
    var enLb: Bool { lb ?? Unidad.lb }
    var unidad: String { enLb ? "lb" : "kg" }
}

struct Rutina: Identifiable, Codable, Equatable {
    var id: String
    var nombre: String
    var minutos: Int
    var ultima: String         // «Hace 3 días», «Nunca»
    var ejercicios: [Ejercicio]
    var desc: String? = nil    // 2.0 (Eddy, 26 dic) · «Semana de descarga» si hoy toca más liviano
}

struct Resumen: Codable, Equatable {
    var kcalQuedan: Int?
    var kcalHoy: Int? = nil
    var agua: Int
    var aguaObjetivo: Int
    var ayunoInicio: Date?
    var ayunoHoras: Int?
    var puntos: Int
    var puntosObjetivo: Int
    var racha: Int
}

enum Seccion: String, CaseIterable, Identifiable, Codable {
    case entreno, nutricion, agua, ayuno, mipandaria
    var id: String { rawValue }
    var nombre: String {
        switch self {
        case .entreno: return L("Entreno", "Workout", "Treino")
        case .nutricion: return L("Nutrición", "Nutrition", "Nutrição")
        case .agua: return L("Agua", "Water", "Água")
        case .ayuno: return L("Ayuno", "Fasting", "Jejum")
        case .mipandaria: return "Mi PandarIA"
        }
    }
    var simbolo: String {
        switch self {
        case .entreno: return "dumbbell.fill"
        case .nutricion: return "fork.knife"
        case .agua: return "drop.fill"
        case .ayuno: return "clock.fill"
        case .mipandaria: return "chart.xyaxis.line"
        }
    }
}
