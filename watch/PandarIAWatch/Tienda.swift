import SwiftUI
import WatchKit

// Estado de la app del reloj. Paso 1: datos de demostración; en el siguiente paso llegan del iPhone.
final class Tienda: ObservableObject {
    static let compartida = Tienda()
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

    let conexion = Conexion()
    let salud = Salud()
    @Published var aviso: String?
    var aviso10 = true
    var pulsoActivo = true

    init() {
        let args = ProcessInfo.processInfo.arguments
        conexion.alRecibirDatos = { [weak self] d in self?.aplicarDatos(d) }
        conexion.alRecibirVivo = { [weak self] d in self?.aplicarVivo(d) }
        salud.alEmpezar = { [weak self] in self?.conexion.enviar(["c": "sesion", "on": true]) }
        if !args.contains("-demo") { conexion.activar() }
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
        if conectado && !esDemo {
            // el iPhone empieza el entreno y lo devuelve en vivo (gratis: solo con la app abierta en el iPhone)
            conexion.enviar(["c": "empezar", "rid": r.id])
            WKInterfaceDevice.current().play(.click)
            return
        }
        enCurso = EntrenoEnCurso(rutina: r, premium: premium)
        WKInterfaceDevice.current().play(.start)
    }

    var esDemo: Bool { ProcessInfo.processInfo.arguments.contains("-demo") }

    // ---------- Lo que llega del iPhone ----------
    func aplicarDatos(_ d: Data) {
        guard let x = try? JSONDecoder().decode(DatosIPhone.self, from: d) else { return }
        conectado = true
        idioma = x.idioma
        premium = x.premium
        numerosGrandes = x.numerosGrandes ?? false
        aviso10 = x.aviso10 ?? true
        pulsoActivo = x.pulso ?? true
        if let sc = x.secciones { let v = sc.compactMap { Seccion(rawValue: $0) }; if !v.isEmpty { secciones = v } }
        rutinas = x.rutinas.map(\.rutina)
        hoy = x.hoy.flatMap { id in rutinas.first { $0.id == id } }
        let r = x.resumen
        resumen = Resumen(kcalQuedan: r.kcalQuedan, agua: r.agua, aguaObjetivo: r.aguaObjetivo,
                          ayunoInicio: r.ayunoInicio.map { Date(timeIntervalSince1970: $0) }, ayunoHoras: r.ayunoHoras,
                          puntos: r.puntos, puntosObjetivo: r.puntosObjetivo, racha: r.racha)
    }

    func aplicarVivo(_ d: Data) {
        if String(data: d, encoding: .utf8)?.trimmingCharacters(in: .whitespaces) == "null" {
            // ya no hay entreno en el iPhone
            if enCurso != nil { enCurso = nil }
            return
        }
        guard let v = try? JSONDecoder().decode(VivoIPhone.self, from: d) else { return }
        if let a = v.aviso { aviso = a; WKInterfaceDevice.current().play(.failure); return }
        if let f = v.fin {
            if salud.activa { salud.terminar(guardar: f == "guardado", nombre: enCurso?.rutina.nombre) }
            enCurso = nil
            return
        }
        guard let ejs = v.ejercicios, let rid = v.rid else { return }
        conectado = true
        let rutina = Rutina(id: rid, nombre: v.nombre ?? "", minutos: 0, ultima: "", ejercicios: ejs.map { e in
            Ejercicio(id: e.id, ex: e.ex, nombre: e.nombre,
                      series: e.series.map { Serie(kg: $0.kg, reps: $0.reps, hecha: $0.hecha, i: $0.i, calent: $0.calent ?? false) },
                      descanso: e.descanso, porTiempo: e.porTiempo)
        })
        let desc = v.descanso.map { (Date(timeIntervalSince1970: $0.fin), $0.total) }
        if let e = enCurso, e.rutina.id == rid {
            e.aplicar(rutina, descanso: desc)
        } else {
            let e = EntrenoEnCurso(rutina: rutina, premium: premium, inicio: v.inicio.map { Date(timeIntervalSince1970: $0) } ?? Date())
            e.enviar = { [weak self] o in self?.conexion.enviar(o) }
            e.avisoAntes = aviso10
            e.aplicar(rutina, descanso: desc)
            enCurso = e
            ruta = NavigationPath()
            WKInterfaceDevice.current().play(.start)
            if pulsoActivo && !salud.activa { salud.empezar() }
        }
    }
}
