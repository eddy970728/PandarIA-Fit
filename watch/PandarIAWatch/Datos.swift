import Foundation

// Lo que llega del iPhone (www/watch.js): datos del día y entreno en vivo
struct DatosIPhone: Decodable {
    struct R: Decodable { let id: String; let nombre: String; let minutos: Int; let ultima: String; let ejercicios: [E] }
    struct E: Decodable { let id: String; let ex: String; let nombre: String; let series: [S]; let descanso: Int; let porTiempo: Bool }
    struct S: Decodable { let kg: Double; let reps: Int }
    struct Res: Decodable {
        let kcalQuedan: Int?; let kcalHoy: Int?; let agua: Int; let aguaObjetivo: Int; let ayunoInicio: Double?; let ayunoHoras: Int?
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
    let agua: AguaIPhone?
    let ayuno: AyunoIPhone?
    let nutricion: NutriIPhone?
}

// 1.13 · Agua del día (ml, meta, vaso configurado). «hechos» = ids de lo que el iPhone ya apuntó desde el reloj.
struct AguaIPhone: Codable, Equatable {
    struct Rec: Codable, Equatable, Hashable { let n: String; let ml: Double }
    var ml: Double
    var meta: Double
    var vaso: Rec
    var recipientes: [Rec]
    var calor: Bool
    var hechos: [String]
    var bebidas: [Alim]?          // Premium: otras bebidas que cuentan como agua
}

// Ayuno: «puede» = cuestionario hecho y sin bloqueo (si no, se configura en el iPhone)
struct AyunoIPhone: Codable, Equatable {
    struct Plan: Codable, Equatable, Hashable, Identifiable { let k: String; let n: String; let h: Double; var id: String { k } }
    var puede: Bool
    var plan: String
    var planN: String
    var inicio: Double?
    var metaH: Double
    var planes: [Plan]
}

// Alimento para apuntar desde el reloj (por 100 g) y sus raciones
struct Alim: Codable, Equatable, Hashable, Identifiable {
    struct Por: Codable, Equatable, Hashable {
        let l: String          // como se ve (traducida)
        var k: String? = nil   // como la guarda la app (se devuelve al apuntar)
        let g: Double
        var es100: Bool { (k ?? l) == "100 g" }
    }
    let id: String
    let n: String
    let pors: [Por]
    let k: Double
    let p: Double
    let c: Double
    let g: Double
}

// Nutrición del día. Meta y alimentos para apuntar solo llegan con Premium.
struct NutriIPhone: Codable, Equatable {
    struct Comida: Codable, Equatable, Hashable, Identifiable { let k: String; let n: String; var kcal: Int; var num: Int; var id: String { k } }
    var kcal: Int
    var p: Int
    var c: Int
    var g: Int
    var comidas: [Comida]
    var ahora: String
    var hechos: [String]
    var meta: Int?
    var metaP: Int?
    var metaC: Int?
    var metaG: Int?
    var alimentos: [Alim]?
    var fav: [String]?
    var rec: [String]?
    var mas: [String]?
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
