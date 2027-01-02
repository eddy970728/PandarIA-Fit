import Foundation

// Lo que llega del iPhone (www/watch.js): datos del día y entreno en vivo
struct DatosIPhone: Decodable {
    struct R: Decodable { let id: String; let nombre: String; let minutos: Int; let ultima: String; let ejercicios: [E]; let desc: String? }
    struct E: Decodable { let id: String; let ex: String; let nombre: String; let series: [S]; let descanso: Int; let porTiempo: Bool; let lb: Bool? }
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
    let mipandaria: MPIPhone?
    let ultimos: [Ultimo]?       // 1.13 · últimos entrenos: gratis 1 sin detalle; Premium 10 con detalle
    let prueba: Bool?            // ¿puede usar todavía la prueba de 7 días? (para el aviso del candado)
    let zonas: ZonasIPhone?      // Premium con las zonas encendidas: dónde empieza cada zona (lpm)
    struct Uni: Decodable { let peso: String?; let agua: String? }
    struct Rechazo: Decodable { let id: String; let txt: String }
    let confirmadas: [String]?   // 2.0 · órdenes del reloj que el iPhone ya atendió
    let voz: VozIPhone?          // 2.0 · lo que contesta Siri, ya escrito por el iPhone
    let rechazos: [Rechazo]?     // … y las que no pudo hacer, con el motivo
    let unidades: Uni?           // 1.13 · kg o lb, ml u oz (las de la app del iPhone)
}

// 1.13 · Un entreno reciente (fase 7). Las series: [kg, reps, segundos].
struct Ultimo: Codable, Equatable, Hashable, Identifiable {
    struct Ej: Codable, Equatable, Hashable { let n: String; let s: [[Double]] }
    let id: String
    let n: String
    let t: Double
    let min: Int
    var series: Int? = nil
    var vol: Int? = nil
    var kcal: Int? = nil
    var pulso: Int? = nil
    var zonas: [Double]? = nil
    var prs: [ResIPhone.PR]? = nil
    var ej: [Ej]? = nil
    var reloj: Bool? = nil
}

// 1.13 · Zonas de pulso: Z1…Z5 empiezan en estos lpm (50, 60, 70, 80 y 90 % del máximo o de la reserva)
struct ZonasIPhone: Codable, Equatable { let lim: [Int]; let max: Int }

// 1.13 · Mi PandarIA (fase 5). Gratis: rango, progreso, puntos de hoy y racha. Premium: misiones y actividades con sus fases.
struct MPIPhone: Codable, Equatable {
    struct Rango: Codable, Equatable { let r: Int; let nivel: Int; let txt: String; let color: String; let pct: Double; let falta: Int; let sig: String }
    struct Temp: Codable, Equatable { let n: String; let dias: Int }
    struct Prog: Codable, Equatable { let ent: Int; let dias: Int }
    struct Fase: Codable, Equatable, Hashable { let t: String; let s: Double; let ex: String?; let n: String; let reps: Int? }
    struct Actividad: Codable, Equatable, Hashable, Identifiable { let k: String; let n: String; let min: Int; var hecha: Bool; let fases: [Fase]?; var id: String { k } }
    struct Hoy: Codable, Equatable, Identifiable { let k: String; let n: String; let pts: Int; let ok: Bool; var id: String { k } }
    struct Reto: Codable, Equatable, Identifiable { let id: String; let tipo: String; let t: String; let v: Int; let meta: Int; let ok: Bool; let bono: Int }
    var visible: Bool
    var abierta: Bool
    var prog: Prog?
    var terminada: Bool?
    var rango: Rango?
    var total: Int?
    var base: Int? = nil           // 2.0 · los puntos que llenan el anillo de hoy
    var puntos: Int?
    var max: Int?
    var racha: Int?
    var mejor: Int?
    var temporada: Temp?
    var actividades: [Actividad]?
    var hoy: [Hoy]?
    var otros: String? = nil       // 2.0 · puntos de hoy que no salen en las misiones (check-in, bonos…)
    var retos: [Reto]?
    // 1.14 · Premium: liga y entrenos de la semana (complicaciones)
    struct Liga: Codable, Equatable { let pct: Int?; let pts: Int?; let media: Int? }
    struct Semana: Codable, Equatable { let ent: Int; let meta: Int }
    // 2.0 · ronda 2: pasos de hoy y su objetivo (los manda el iPhone; «day» para no enseñar los de ayer)
    struct Pasos: Codable, Equatable { let day: String; let n: Int; let meta: Int; let ok: Bool; let t: String }
    var pasos: Pasos? = nil
    var liga: Liga?
    var semana: Semana?
}

// 1.13 · Resumen del iPhone al guardar (Premium): puntos ganados, récords y comparación con la última vez
struct ResIPhone: Codable, Equatable {
    struct PR: Codable, Equatable, Hashable { let n: String; let kg: Double; let reps: Int; let s: Int }
    struct Comp: Codable, Equatable { let vol: Int; let min: Int; let volAntes: Int?; let minAntes: Int? }
    let para: String?
    let puntos: Int?
    let ok: Bool?
    let prs: [PR]?
    let comp: Comp?
}

// 1.13 · Agua del día (ml, meta, vaso configurado). «hechos» = ids de lo que el iPhone ya apuntó desde el reloj.
// 2.0 · respuestas de Siri (vozDatos en www/index.html)
struct VozIPhone: Codable, Equatable {
    struct Comida: Codable, Equatable { let n: String?; let t: String? }
    struct Ult: Codable, Equatable { let t: Double?; let x: String? }
    var puntos: String?; var ult: Ult?; var beb: [String: Comida]?; var recu: String?; var prot: String?   // 25 dic
    var day: String?; var lun: String?; var comidas: [String: Comida]?; var semana: String?; var deficit: String?; var comer: [String: String]?; var resta: String?
}
struct AguaIPhone: Codable, Equatable {
    // 2.0 · la mascota elegida en el iPhone: imagen, capas de color y alturas del agua
    struct Capa: Codable, Equatable { let ml: Double; let c: String }
    struct Masc: Codable, Equatable { let id: String; let n: String; let oro: Bool; let lvl: [Double]; let capas: [Capa] }
    struct Rec: Codable, Equatable, Hashable { let n: String; let ml: Double }
    var ml: Double
    var meta: Double
    var vaso: Rec
    var recipientes: [Rec]
    var calor: Bool
    var hechos: [String]
    var bebidas: [Alim]?          // Premium: otras bebidas que cuentan como agua
    var masc: Masc? = nil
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
    // modo hábitos del iPhone: sin calorías ni macros en pantalla, solo qué se comió
    var habitos: Bool? = nil
}

struct VivoIPhone: Decodable {
    struct E: Decodable { let id: String; let ex: String; let nombre: String; let descanso: Int; let porTiempo: Bool; let series: [S]; let lb: Bool? }
    struct S: Decodable { let i: Int; let kg: Double; let reps: Int; let hecha: Bool; let calent: Bool?; let d: Int? }
    struct D: Decodable { let fin: Double; let total: Int }
    let rid: String?
    let nombre: String?
    let inicio: Double?
    let ejercicios: [E]?
    let descanso: D?
    let aviso: String?
    let fin: String?      // «guardado» o «descartado» al terminar
    let desc: String?     // 2.0 · «Semana de descarga» (la sesión de hoy es de recuperación)
    let viaje: Bool?      // 1.14 · entreno en modo viaje: sin «Guardar y actualizar rutina»
    struct Sig: Decodable { let id: String; let i: Int }
    let sig: Sig?         // 1.14 · la serie que toca según el iPhone (sigue el orden aunque te saltaras un ejercicio)
    let pend: String?     // 1.14 · el ejercicio que te saltaste más arriba («Pendiente»)
    let res: ResIPhone?   // 1.13: el resumen Premium (con «guardado» o suelto, para una actividad de Mi PandarIA)
    let fases: FasesIPhone?   // 1.13: intervalos o clase guiada en el iPhone (fase actual)
    let ivFin: Bool?          // 1.13: el «guardado»/«descartado» es de unos intervalos
    let esf: Int?             // 1.13.2: esfuerzo 1–10 de «¿Cómo te fue hoy?» (va a Fitness con el entreno)
    let gym: [AmigoGym]?      // 2.0 (28 dic): amigos de «En el gym» que están cerca y pueden ayudarte
}
struct AmigoGym: Decodable, Equatable, Identifiable { let c: String; let m: String; var id: String { c } }

// 1.13 · Intervalos (Tabata, HIIT, EMOM, AMRAP, cardio) y clases guiadas (yoga, pilates, movilidad) que se hacen en el iPhone:
// la fase actual con su hora de fin (el reloj cuenta solo) y los textos ya en el idioma de la app.
struct FasesIPhone: Decodable, Equatable {
    let tipo: String          // intervalos | guiada
    let clase: String         // hiit, cardio:<actividad>, yoga, pilates, movilidad
    let id: String            // cambia con cada fase
    let nombre: String
    let fase: String          // work, rest, prep, fin
    let etiqueta: String      // TRABAJO, DESCANSO, POSTURA 3 DE 12…
    let sub: String           // ronda, tanda, repeticiones, vuelta
    let ex: String?           // para el monigote
    let ejercicio: String
    let ahora: Bool           // el ejercicio es el de ahora (si no, es el siguiente)
    let sig: String
    let fin: Double?          // hora de fin (segundos); nil en pausa
    let dur: Double
    var pausa: Double?        // segundos que quedan, si está en pausa
    let inicio: Double
    let amrap: Bool?
    let hecho: Bool?
    let saltar: Bool?
    // 2.0 (Eddy, 21 dic): las fases que vienen; si iOS congela la app del iPhone, el reloj sigue solo con ellas
    var cola: [Paso]? = nil
    // 2.0 (ronda 3) · salida con GPS: el iPhone mide y el reloj lo enseña con el pulso
    var gps: Salida? = nil
    struct Salida: Decodable, Equatable {
        let km: String        // ya escrito como en el iPhone (2,41)
        let uni: String       // km o mi
        let vuelta: Int       // kilómetros o millas enteros
        let mov: Double       // segundos en movimiento…
        let t: Double         // …a esta hora
        var tot: Double?      // 2 ene: segundos desde que empezó, sin pararse nunca
        var preg: Bool?       // 5 minutos sin avanzar: «¿Terminaste?»
        var corre: Bool       // en marcha y con señal
        let medio: String
        let medioU: String
        let ahora: String?    // Premium
        let est: String
    }
    struct Paso: Decodable, Equatable {
        let fase: String
        let etiqueta: String
        let sub: String
        let ex: String?
        let ejercicio: String
        let sig: String?
        let dur: Double
    }
    func quedan(_ ahora: Date = Date()) -> Double { pausa ?? max(0, (fin ?? 0) - ahora.timeIntervalSince1970) }
    /// La fase que toca ahora según el reloj: la que mandó el iPhone o, si ya terminó, la siguiente de la cola.
    func vigente(_ ahora: Date = Date()) -> FasesIPhone {
        guard pausa == nil, var finA = fin, let c = cola, !c.isEmpty else { return self }
        let t = ahora.timeIntervalSince1970
        if t < finA { return self }
        var k = -1
        while k + 1 < c.count && t >= finA { k += 1; finA += c[k].dur }
        guard k >= 0 else { return self }
        let p = c[k]
        return FasesIPhone(tipo: tipo, clase: clase, id: id + "-r\(k)", nombre: nombre, fase: p.fase, etiqueta: p.etiqueta, sub: p.sub,
                           ex: p.ex, ejercicio: p.ejercicio, ahora: p.fase == "work", sig: p.sig ?? "", fin: finA, dur: p.dur, pausa: nil,
                           inicio: inicio, amrap: amrap, hecho: hecho, saltar: saltar, cola: nil)
    }
}

extension DatosIPhone.R {
    var rutina: Rutina {
        Rutina(id: id, nombre: nombre, minutos: minutos, ultima: ultima, ejercicios: ejercicios.map {
            Ejercicio(id: $0.id, ex: $0.ex, nombre: $0.nombre, series: $0.series.map { Serie(kg: $0.kg, reps: $0.reps) }, descanso: $0.descanso, porTiempo: $0.porTiempo, lb: $0.lb)
        }, desc: desc)
    }
}
