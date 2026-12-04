import Foundation

// Lo que llega del iPhone (www/watch.js): datos del día y entreno en vivo
struct DatosIPhone: Decodable {
    struct R: Decodable { let id: String; let nombre: String; let minutos: Int; let ultima: String; let ejercicios: [E] }
    struct E: Decodable { let id: String; let ex: String; let nombre: String; let series: [S]; let descanso: Int; let porTiempo: Bool }
    struct S: Decodable { let kg: Double; let reps: Int }
    struct Res: Decodable {
        let kcalQuedan: Int?; let agua: Int; let aguaObjetivo: Int; let ayunoInicio: Double?; let ayunoHoras: Int?
        let puntos: Int; let puntosObjetivo: Int; let racha: Int
    }
    let idioma: String
    let premium: Bool
    let numerosGrandes: Bool?
    let aviso10: Bool?
    let pulso: Bool?
    let secciones: [String]?
    let hoy: String?
    let rutinas: [R]
    let resumen: Res
}

struct VivoIPhone: Decodable {
    struct E: Decodable { let id: String; let ex: String; let nombre: String; let descanso: Int; let porTiempo: Bool; let series: [S] }
    struct S: Decodable { let i: Int; let kg: Double; let reps: Int; let hecha: Bool; let calent: Bool? }
    struct D: Decodable { let fin: Double; let total: Int }
    let rid: String?
    let nombre: String?
    let inicio: Double?
    let ejercicios: [E]?
    let descanso: D?
    let aviso: String?
    let fin: String?      // «guardado» o «descartado» al terminar
}

extension DatosIPhone.R {
    var rutina: Rutina {
        Rutina(id: id, nombre: nombre, minutos: minutos, ultima: ultima, ejercicios: ejercicios.map {
            Ejercicio(id: $0.id, ex: $0.ex, nombre: $0.nombre, series: $0.series.map { Serie(kg: $0.kg, reps: $0.reps) }, descanso: $0.descanso, porTiempo: $0.porTiempo)
        })
    }
}
