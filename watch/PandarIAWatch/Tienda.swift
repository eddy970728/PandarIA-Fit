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
    @Published var idioma = "es" { didSet { Idioma.actual = idioma } }   // lo manda el iPhone (es, en, pt)
    @Published var conectando: Rutina?
    var paginaDemo = 1
    @Published var iphoneCerca = true     // estado discreto en el inicio
    @Published var pendientesN = 0        // entrenos hechos sin iPhone esperando a sincronizar   // «Empezar» en el reloj: esperando a que el iPhone conteste

    func t(_ es: String, _ en: String, _ pt: String) -> String { L(es, en, pt) }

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
        conexion.alActivar = { [weak self] in self?.mandarPendientes() }
        conexion.alCambiar = { [weak self] ok in self?.iphoneCerca = ok; if ok { self?.mandarPendientes() } }
        idioma = UserDefaults.standard.string(forKey: "idioma") ?? "es"
        premium = UserDefaults.standard.bool(forKey: "premium")
        if !args.contains("-demo") { conexion.activar() }
        if args.contains("-demo") { cargarDemo(premium: args.contains("-premium")) }
        // Para las capturas automáticas: -ir entreno|rutina, -empezar, -hecha, -descanso, -ficha
        if args.contains("-en") { idioma = "en" }
        if args.contains("-pt") { idioma = "pt" }
        if args.contains("-sinIphone") { iphoneCerca = false }
        if args.contains("-pendiente") { pendientesN = 1 }
        Idioma.actual = idioma
        pendientesN = pendientes
        // las rutinas del último contacto con el iPhone se guardan: así Premium puede entrenar sin el iPhone cerca
        if !args.contains("-demo"), let d = UserDefaults.standard.data(forKey: "datos") { aplicarDatos(d, guardar: false) }
        if let i = args.firstIndex(of: "-ir"), i + 1 < args.count, let hoy = hoy {
            ruta.append(Seccion.entreno)
            if args[i + 1] == "rutina" { ruta.append(hoy) }
        }
        if args.contains("-empezar"), let hoy = hoy {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                self.empezar(hoy)
                guard let e = self.enCurso else { return }
                e.ej = 2; e.serie = 1
                if args.contains("-tiempo") || args.contains("-crono") { e.ej = 0; e.serie = 0 }
                if args.contains("-crono") { e.empezarCrono() }
                if args.contains("-terminar") { e.preguntarFin = true }
                if args.contains("-lista") { self.paginaDemo = 2 }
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
        case .entreno: return hoy.map { L("Hoy", "Today", "Hoje") + ": \($0.nombre)" } ?? L("Tus rutinas", "Your routines", "Suas rotinas")
        case .nutricion: return resumen.kcalQuedan.map { L("Quedan", "Left:", "Restam") + " \($0.formatted()) kcal" } ?? L("Diario de hoy", "Today’s diary", "Diário de hoje")
        case .agua: return "\(resumen.agua) " + L("de", "of", "de") + " \(resumen.aguaObjetivo) " + L("vasos", "glasses", "copos")
        case .ayuno:
            guard let ini = resumen.ayunoInicio, let h = resumen.ayunoHoras else { return L("Sin ayuno en curso", "No fast in progress", "Sem jejum em curso") }
            let s = Int(Date().timeIntervalSince(ini))
            return String(format: "%d:%02d ", s / 3600, (s % 3600) / 60) + L("de", "of", "de") + " \(h) h"
        case .mipandaria: return "\(resumen.puntos) " + L("de", "of", "de") + " \(resumen.puntosObjetivo) " + L("puntos", "points", "pontos") + " · " + L("racha", "streak", "sequência") + " \(resumen.racha)"
        }
    }

    // Empezar desde el reloj. Con el iPhone al alcance, lo empieza el iPhone y lo devuelve en vivo (gratis: solo con la app
    // abierta en el iPhone). Si el iPhone no está o no contesta en 6 s: Premium entrena solo con el reloj; gratis, un aviso.
    func empezar(_ r: Rutina) {
        if esDemo { enCurso = EntrenoEnCurso(rutina: r, premium: premium); WKInterfaceDevice.current().play(.start); return }
        WKInterfaceDevice.current().play(.click)
        if conexion.alcanzable {
            conectando = r
            conexion.enviar(["c": "empezar", "rid": r.id])
            DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self] in
                guard let self, self.conectando?.id == r.id, self.enCurso == nil else { return }
                self.conectando = nil
                self.sinIPhone(r)
            }
        } else {
            sinIPhone(r)
        }
    }

    private func sinIPhone(_ r: Rutina) {
        guard premium else {
            aviso = L("Abre PandarIA en el iPhone y tenlo cerca para empezar. Entrenar solo con el reloj es de Premium.",
                      "Open PandarIA on your iPhone and keep it nearby to start. Training with just your watch is Premium.",
                      "Abra o PandarIA no iPhone e mantenha-o perto para começar. Treinar só com o relógio é Premium.")
            WKInterfaceDevice.current().play(.failure)
            return
        }
        let e = EntrenoEnCurso(rutina: r, premium: true)
        e.avisoAntes = aviso10
        e.alTerminarLocal = { [weak self, weak e] modo in
            guard let self, let e else { return }
            let guardar = modo != "descartar"
            if self.salud.activa { self.salud.terminar(guardar: guardar, nombre: e.rutina.nombre) }
            if guardar { self.guardarLocal(e, actualizar: modo == "actualizar") }
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.5) { if self.enCurso === e { self.enCurso = nil } }
        }
        enCurso = e
        ruta = NavigationPath()
        WKInterfaceDevice.current().play(.start)
        if pulsoActivo && !salud.activa { salud.empezar() }
    }

    // ---------- Entrenos hechos sin iPhone: historial del reloj y envío al iPhone cuando se pueda ----------
    private let clavePend = "pendientes"
    private func guardarLocal(_ e: EntrenoEnCurso, actualizar: Bool) {
        var o = e.resumenJSON(id: UUID().uuidString)
        o["actualizar"] = actualizar
        var L0 = (UserDefaults.standard.array(forKey: clavePend) as? [Data]) ?? []
        if let d = try? JSONSerialization.data(withJSONObject: o) { L0.append(d) }
        UserDefaults.standard.set(Array(L0.suffix(30)), forKey: clavePend)
        pendientesN = min(30, L0.count)
        mandarPendientes()
    }

    func mandarPendientes() {
        guard conexion.activa, var L0 = UserDefaults.standard.array(forKey: clavePend) as? [Data], !L0.isEmpty else { return }
        // transferUserInfo se entrega siempre (aunque la app del iPhone esté cerrada); el iPhone no la guarda dos veces
        while let d = L0.first, let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] {
            guard conexion.enviarSiempre(["c": "sesionReloj", "s": o]) else { break }
            L0.removeFirst()
        }
        UserDefaults.standard.set(L0, forKey: clavePend)
        pendientesN = L0.count
    }
    var pendientes: Int { (UserDefaults.standard.array(forKey: clavePend) as? [Data])?.count ?? 0 }

    var esDemo: Bool { ProcessInfo.processInfo.arguments.contains("-demo") }

    // ---------- Lo que llega del iPhone ----------
    func aplicarDatos(_ d: Data, guardar: Bool = true) {
        guard let x = try? JSONDecoder().decode(DatosIPhone.self, from: d) else { return }
        if guardar { UserDefaults.standard.set(d, forKey: "datos") }
        conectado = true
        idioma = x.idioma
        premium = x.premium
        UserDefaults.standard.set(x.idioma, forKey: "idioma")
        UserDefaults.standard.set(x.premium, forKey: "premium")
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
            // ya no hay entreno en el iPhone (los que el reloj lleva solo siguen)
            if let e = enCurso, e.conIPhone { enCurso = nil }
            return
        }
        guard let v = try? JSONDecoder().decode(VivoIPhone.self, from: d) else { return }
        if let a = v.aviso { conectando = nil; aviso = a; WKInterfaceDevice.current().play(.failure); return }
        if let f = v.fin {
            if let e = enCurso, !e.conIPhone { return }
            if salud.activa { salud.terminar(guardar: f == "guardado", nombre: enCurso?.rutina.nombre) }
            enCurso = nil
            return
        }
        guard let ejs = v.ejercicios, let rid = v.rid else { return }
        conectado = true
        conectando = nil
        // un entreno que el reloj lleva solo (sin iPhone) no se pisa con lo que mande el iPhone
        if let e = enCurso, !e.conIPhone { return }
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
