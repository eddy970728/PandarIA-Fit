import SwiftUI
import WatchKit

// Idioma de los textos del reloj (lo manda el iPhone: es, en, pt)
enum Idioma { static var actual = "es" }
func L(_ es: String, _ en: String, _ pt: String) -> String { Idioma.actual == "en" ? en : Idioma.actual == "pt" ? pt : es }

// Entreno en marcha en el reloj: serie (o cuenta atrás si es por tiempo) → «Deshacer» 5 s → descanso con vibración → siguiente.
// Con el iPhone, las órdenes van al iPhone, que es quien guarda. Sin él (Premium), se lleva aquí y se guarda en Salud y en
// el historial del reloj, y pasa al iPhone cuando vuelve a estar cerca.
final class EntrenoEnCurso: ObservableObject, Identifiable {
    enum Fase: Equatable {
        case serie
        case crono(fin: Date, total: Int)        // ejercicio por tiempo en marcha
        case hecha(hasta: Date)
        case descanso(fin: Date, total: Int)
        case fin
    }
    let id = UUID()
    @Published var rutina: Rutina
    @Published var ej = 0
    @Published var serie = 0
    @Published var fase: Fase = .serie
    @Published var verFicha = false
    @Published var preguntarFin = false
    @Published var esfuerzo = 6              // 2.0 (Eddy, 21 dic): esfuerzo 1–10 al terminar, elegido en el reloj
    @Published var modoEsfuerzo: String?     // «guardar» o «actualizar» mientras se elige el esfuerzo
    @Published var amigos: [AmigoGym] = []   // 2.0 (28 dic) · «En el gym»: a quién se le puede pedir ayuda
    @Published var enViaje = false       // 1.14 · modo viaje: no se puede actualizar la rutina
    let premium: Bool
    let inicio: Date
    var avisoAntes = true
    private var avisado = false
    private var ultimoTic = -1
    private var reloj: Timer?
    var enviar: (([String: Any]) -> Void)?
    @Published var finEnviado: String?   // 2.0 (28 dic, Eddy): «guardar»… ya mandado al iPhone, que aún no contestó
    var alTerminarLocal: ((String) -> Void)?   // sin iPhone: «guardar», «actualizar» o «descartar»
    private var forzado: Int?
    private var descansoIPhone: (Date, Int)?
    // 1.13 · descanso que el reloj empieza solo si el iPhone tarda en contestar (con la pantalla del iPhone apagada su app
    // puede tardar en recibir la serie): antes el reloj pasaba directo a la serie siguiente y el descanso solo aparecía al
    // abrir el iPhone. En cuanto llega el descanso del iPhone, manda el del iPhone.
    private var descansoLocal: (Date, Int)?
    // 1.15 (Eddy): al tocar «Saltar», el iPhone podía mandar todavía su estado de antes (con el descanso puesto) y el
    // reloj volvía a abrir el mismo descanso, con la misma cuenta: había que saltarlo dos veces y, si no, sonaba y vibraba
    // al terminar. Se recuerda el descanso saltado y se ignora si vuelve a llegar, hasta que el iPhone confirma el salto.
    private var saltado: (fin: Date, cuando: Date)?
    private var horaHecha = Date()
    private var ultimaHecha: (Int, Int)?

    var conIPhone: Bool { enviar != nil }

    init(rutina: Rutina, premium: Bool, inicio: Date = Date()) {
        self.rutina = rutina
        self.premium = premium
        self.inicio = inicio
        reloj = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in self?.tic() }
        if let (e, s) = primeraPendiente() { ej = e; serie = s }
    }
    deinit { reloj?.invalidate() }

    // Estado que manda el iPhone: series hechas y descanso
    // 1.14 (Eddy): lo que toca según el iPhone y el ejercicio saltado de más arriba
    private var sigIPhone: (String, Int)?
    @Published var pendiente: String?

    // 1.14.1 (Eddy: «los datos de peso y repeticiones que cambio en el reloj no se reflejan en la app»): lo que cambias con
    // la corona en una serie sin hacer se manda al iPhone enseguida («corregir») y se guarda aquí hasta que esa serie se
    // marque. Antes, cualquier actualización del iPhone (cada guardado o cada 30 s) volvía a poner sus números y se perdía.
    private var ediciones: [String: (kg: Double, reps: Int)] = [:]
    private var envioEdicion: DispatchWorkItem?
    private func registrarEdicion() {
        guard premium, rutina.ejercicios.indices.contains(ej), rutina.ejercicios[ej].series.indices.contains(serie) else { return }
        let x = rutina.ejercicios[ej], s = x.series[serie]
        guard !s.hecha else { return }
        ediciones["\(x.id)#\(s.i)"] = (s.kg, s.reps)
        envioEdicion?.cancel()
        guard let enviar else { return }
        let w = DispatchWorkItem { enviar(["c": "corregir", "uid": x.id, "i": s.i, "kg": s.kg, "reps": s.reps]) }
        envioEdicion = w
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.7, execute: w)
    }

    func aplicar(_ r0: Rutina, descanso: (Date, Int)?, sig: (String, Int)? = nil, pend: String? = nil) {
        var r = r0
        for (k, v) in ediciones {
            let partes = k.split(separator: "#", maxSplits: 1).map(String.init)
            guard partes.count == 2, let i = Int(partes[1]), let e = r.ejercicios.firstIndex(where: { $0.id == partes[0] }),
                  let si = r.ejercicios[e].series.firstIndex(where: { $0.i == i }) else { ediciones[k] = nil; continue }
            if r.ejercicios[e].series[si].hecha { ediciones[k] = nil; continue }   // ya marcada: manda lo del iPhone
            r.ejercicios[e].series[si].kg = v.kg; r.ejercicios[e].series[si].reps = v.reps
        }
        sigIPhone = sig; pendiente = pend
        var descanso = descanso
        if let sx = saltado {
            if let (fin, _) = descanso, abs(fin.timeIntervalSince(sx.fin)) < 3, Date().timeIntervalSince(sx.cuando) < 30 { descanso = nil }   // el mismo descanso ya saltado: no se vuelve a abrir
            else { saltado = nil }   // el iPhone ya confirmó el salto, o es un descanso nuevo
        }
        // el iPhone ya procesó la última serie (la manda como hecha): manda su descanso, aunque sea ninguno
        if descanso != nil { descansoLocal = nil }
        else if let (e, s) = ultimaHecha, r.ejercicios.indices.contains(e), r.ejercicios[e].series.indices.contains(s), r.ejercicios[e].series[s].hecha { descansoLocal = nil }
        rutina = r
        descansoIPhone = descanso
        if case let .hecha(hasta) = fase, hasta > Date() { return }
        if case .crono = fase { return }
        if case .fin = fase { return }
        colocar()
    }

    private func colocar() {
        if let (fin, total) = descansoIPhone ?? descansoLocal, fin > Date() {
            if case .descanso = fase {} else { avisado = false }
            fase = .descanso(fin: fin, total: total)
            return
        }
        if let (e, s) = posIPhone() ?? primeraPendiente() {
            if e != ej, case .descanso = fase { WKInterfaceDevice.current().play(.directionUp) }
            ej = e; serie = s; fase = .serie
        } else if conIPhone {
            fase = .fin
        }
    }

    // la serie que el iPhone dice que toca, si sigue sin hacer (si no, el reloj decide como antes)
    private func posIPhone() -> (Int, Int)? {
        // si en el reloj elegiste otro ejercicio y aún le quedan series, manda tu elección
        if let f = forzado, rutina.ejercicios.indices.contains(f), rutina.ejercicios[f].series.contains(where: { !$0.hecha }) { return nil }
        guard conIPhone, let (id, i) = sigIPhone, let e = rutina.ejercicios.firstIndex(where: { $0.id == id }) else { return nil }
        guard let s = rutina.ejercicios[e].series.firstIndex(where: { $0.i == i }), !rutina.ejercicios[e].series[s].hecha else { return nil }
        return (e, s)
    }

    private func primeraPendiente() -> (Int, Int)? {
        guard !rutina.ejercicios.isEmpty else { return nil }
        let orden = forzado.map { [$0] + Array(rutina.ejercicios.indices).filter { $0 != forzado } } ?? Array(rutina.ejercicios.indices)
        for e in orden { if let s = rutina.ejercicios[e].series.firstIndex(where: { !$0.hecha }) { return (e, s) } }
        return nil
    }

    var ejercicio: Ejercicio { rutina.ejercicios[min(ej, rutina.ejercicios.count - 1)] }
    var serieActual: Serie { let x = ejercicio; return x.series[min(serie, max(0, x.series.count - 1))] }
    var totalEjercicios: Int { rutina.ejercicios.count }
    var seriesHechas: Int { rutina.ejercicios.reduce(0) { $0 + $1.series.filter(\.hecha).count } }
    var seriesTotales: Int { rutina.ejercicios.reduce(0) { $0 + $1.series.count } }

    // Corona (solo Premium)
    var kg: Binding<Double> {
        Binding(get: { self.serieActual.kg },
                set: { self.rutina.ejercicios[self.ej].series[self.serie].kg = max(0, ($0 * 2).rounded() / 2); self.registrarEdicion() })
    }
    var reps: Binding<Double> {
        Binding(get: { Double(self.serieActual.reps) },
                set: { self.rutina.ejercicios[self.ej].series[self.serie].reps = max(0, Int($0.rounded())); self.registrarEdicion() })
    }

    // ---------- Serie ----------
    func serieHecha() {
        guard rutina.ejercicios.indices.contains(ej), ejercicio.series.indices.contains(serie) else { return }
        let s = serieActual
        rutina.ejercicios[ej].series[serie].hecha = true
        ultimaHecha = (ej, serie)
        horaHecha = Date()
        WKInterfaceDevice.current().play(.success)
        if let enviar {
            var o: [String: Any] = ["c": "hecha", "uid": ejercicio.id, "i": s.i]
            if premium || ejercicio.porTiempo { o["kg"] = s.kg; o["reps"] = s.reps }
            enviar(o)
        }
        // «Deshacer» durante 5 segundos, gratis y Premium
        fase = .hecha(hasta: Date().addingTimeInterval(5))
    }

    // Ejercicio por tiempo: cuenta atrás que vibra en los 3 últimos segundos y marca la serie sola al llegar a 0
    func empezarCrono() {
        let t = max(5, serieActual.reps)
        ultimoTic = -1
        fase = .crono(fin: Date().addingTimeInterval(TimeInterval(t)), total: t)
        WKInterfaceDevice.current().play(.start)
    }

    func terminarCronoYa() {
        guard case let .crono(fin, total) = fase else { return }
        let hecho = max(1, total - Int(fin.timeIntervalSinceNow.rounded(.up)))
        rutina.ejercicios[ej].series[serie].reps = hecho
        serieHecha()
    }

    func deshacer() {
        let (e, s) = ultimaHecha ?? (ej, serie)
        guard rutina.ejercicios.indices.contains(e), rutina.ejercicios[e].series.indices.contains(s) else { return }
        rutina.ejercicios[e].series[s].hecha = false
        ej = e; serie = s
        descansoLocal = nil
        if let enviar { enviar(["c": "deshacer", "uid": rutina.ejercicios[e].id, "i": rutina.ejercicios[e].series[s].i]); descansoIPhone = nil }
        ultimaHecha = nil
        fase = .serie
        WKInterfaceDevice.current().play(.click)
    }

    // ---------- Series de cualquier ejercicio (lista) ----------
    func corregir(ej e: Int, _ i: Int, kg: Double, reps: Int) {
        guard premium, rutina.ejercicios.indices.contains(e), rutina.ejercicios[e].series.indices.contains(i) else { return }
        rutina.ejercicios[e].series[i].kg = kg
        rutina.ejercicios[e].series[i].reps = reps
        let yaHecha = rutina.ejercicios[e].series[i].hecha
        rutina.ejercicios[e].series[i].hecha = true
        if let enviar {
            let x = rutina.ejercicios[e]
            if yaHecha { enviar(["c": "corregir", "uid": x.id, "i": x.series[i].i, "kg": kg, "reps": reps]) }
            else { enviar(["c": "hecha", "uid": x.id, "i": x.series[i].i, "kg": kg, "reps": reps]) }
        } else if e == ej && i == serie, let (ne, ns) = primeraPendiente() { ej = ne; serie = ns }
    }

    func quitarHecha(ej e: Int, _ i: Int) {
        guard premium, rutina.ejercicios.indices.contains(e), rutina.ejercicios[e].series.indices.contains(i) else { return }
        rutina.ejercicios[e].series[i].hecha = false
        enviar?(["c": "deshacer", "uid": rutina.ejercicios[e].id, "i": rutina.ejercicios[e].series[i].i])
        WKInterfaceDevice.current().play(.click)
    }

    // Borrar una serie (Premium) deja 5 s para «Deshacer»: hasta entonces solo se oculta; luego se borra de verdad
    struct Borrando: Equatable { let ej: Int; let id: UUID; let i: Int; let hasta: Date }
    @Published var borrando: Borrando?
    func pedirBorrar(ej e: Int, _ i: Int) {
        guard premium, rutina.ejercicios.indices.contains(e), rutina.ejercicios[e].series.indices.contains(i), rutina.ejercicios[e].series.count > 1 else { return }
        confirmarBorrado()
        let s = rutina.ejercicios[e].series[i]
        borrando = Borrando(ej: e, id: s.id, i: s.i, hasta: Date().addingTimeInterval(5))
        WKInterfaceDevice.current().play(.click)
    }
    func deshacerBorrado() { borrando = nil; WKInterfaceDevice.current().play(.click) }
    func confirmarBorrado() {
        guard let b = borrando else { return }
        borrando = nil
        guard rutina.ejercicios.indices.contains(b.ej) else { return }
        // el iPhone puede haber mandado la rutina de nuevo (series con otro id): entonces se busca por su posición en el iPhone
        let L0 = rutina.ejercicios[b.ej].series
        if let i = L0.firstIndex(where: { $0.id == b.id }) ?? (b.i >= 0 ? L0.firstIndex(where: { $0.i == b.i }) : nil) { borrarSerie(ej: b.ej, i) }
    }
    func seOculta(_ k: Int, _ s: Serie) -> Bool {
        guard let b = borrando, b.ej == k else { return false }
        return s.id == b.id || (b.i >= 0 && s.i == b.i)
    }

    func borrarSerie(ej e: Int, _ i: Int) {
        guard premium, rutina.ejercicios.indices.contains(e), rutina.ejercicios[e].series.indices.contains(i), rutina.ejercicios[e].series.count > 1 else { return }
        let x = rutina.ejercicios[e]
        enviar?(["c": "borrarSerie", "uid": x.id, "i": x.series[i].i])
        rutina.ejercicios[e].series.remove(at: i)
        if e == ej { serie = min(serie, rutina.ejercicios[e].series.count - 1); if let (ne, ns) = primeraPendiente() { ej = ne; serie = ns } }
        WKInterfaceDevice.current().play(.click)
    }

    func irA(ej e: Int) {
        guard premium, rutina.ejercicios.indices.contains(e) else { return }
        forzado = e
        if let s = rutina.ejercicios[e].series.firstIndex(where: { !$0.hecha }) { ej = e; serie = s; fase = .serie }
        WKInterfaceDevice.current().play(.directionUp)
    }

    func anadirSerie(ej e: Int? = nil) {
        let k = e ?? ej
        guard premium, rutina.ejercicios.indices.contains(k) else { return }
        if let enviar { enviar(["c": "anadirSerie", "uid": rutina.ejercicios[k].id]); return }
        let ult = rutina.ejercicios[k].series.last ?? Serie(kg: 0, reps: 8)
        rutina.ejercicios[k].series.append(Serie(kg: ult.kg, reps: ult.reps))
    }

    // ---------- Descanso ----------
    // Con iPhone: si su descanso no llegó al acabar los 5 s de «Deshacer», el reloj lo empieza solo, contando desde que
    // marcaste la serie y con el descanso que el iPhone tiene para esa serie (0 en superseries)
    private func descansoPropio() {
        if let (fin, _) = descansoIPhone, fin > Date() { return }
        guard let (e, s) = ultimaHecha, rutina.ejercicios.indices.contains(e), rutina.ejercicios[e].series.indices.contains(s),
              primeraPendiente() != nil else { return }
        let t = rutina.ejercicios[e].series[s].d ?? rutina.ejercicios[e].descanso
        guard t > 0 else { return }
        let fin = horaHecha.addingTimeInterval(TimeInterval(t))
        if fin > Date() { descansoLocal = (fin, t); avisado = false }
    }

    func empezarDescanso() {
        guard siguiente() != nil else { fase = .fin; return }
        let t = ejercicio.descanso
        avisado = false
        fase = .descanso(fin: Date().addingTimeInterval(TimeInterval(t)), total: t)
    }

    func masTreinta() {
        if case let .descanso(fin, total) = fase { fase = .descanso(fin: fin.addingTimeInterval(30), total: total + 30); avisado = false
            if let d = descansoIPhone { descansoIPhone = (d.0.addingTimeInterval(30), d.1 + 30) }
            if let d = descansoLocal { descansoLocal = (d.0.addingTimeInterval(30), d.1 + 30) } }
        enviar?(["c": "mas30"])
    }

    // 1.15 (Eddy): −15 s en el descanso, como en el iPhone. Si ya no queda descanso, se salta.
    func menosQuince() {
        guard case let .descanso(fin, total) = fase else { return }
        let nf = fin.addingTimeInterval(-15)
        if nf <= Date() { saltarDescanso(); return }
        fase = .descanso(fin: nf, total: max(total - 15, 1)); avisado = false
        if let d = descansoIPhone { descansoIPhone = (d.0.addingTimeInterval(-15), max(d.1 - 15, 1)) }
        if let d = descansoLocal { descansoLocal = (d.0.addingTimeInterval(-15), max(d.1 - 15, 1)) }
        enviar?(["c": "menos15"])
    }

    func saltarDescanso() {
        if case let .descanso(fin, _) = fase { saltado = (fin, Date()) }
        descansoLocal = nil
        if let enviar { enviar(["c": "saltarDescanso"]); descansoIPhone = nil; colocar(); return }
        avanzar()
    }

    func siguiente() -> (Int, Int)? {
        // en el descanso, con el iPhone, lo que sigue es lo que dice el iPhone (no lo que quedó sin hacer más arriba)
        if case .descanso = fase, let p = posIPhone() { return p }
        var e = ej, s = serie + 1
        while e < rutina.ejercicios.count {
            while s < rutina.ejercicios[e].series.count {
                if !rutina.ejercicios[e].series[s].hecha { return (e, s) }
                s += 1
            }
            e += 1; s = 0
        }
        // lo que quedó sin hacer más atrás
        return primeraPendiente()
    }

    var textoSiguiente: String {
        guard let (e, s) = siguiente() else { return L("Última serie", "Last set", "Última série") }
        let x = rutina.ejercicios[e]
        return L("Siguiente", "Next", "Próximo") + ": \(x.nombre) · \(s + 1)/\(x.series.count)"
    }

    func avanzar() {
        guard let (e, s) = siguiente() else { fase = .fin; WKInterfaceDevice.current().play(.stop); return }
        let cambia = e != ej
        ej = e; serie = s; fase = .serie
        WKInterfaceDevice.current().play(cambia ? .directionUp : .notification)
    }

    func saltarEjercicio() {
        var e = ej + 1
        while e < rutina.ejercicios.count, rutina.ejercicios[e].series.allSatisfy(\.hecha) { e += 1 }
        if e >= rutina.ejercicios.count { e = rutina.ejercicios.firstIndex { $0.series.contains { !$0.hecha } } ?? ej }
        forzado = e
        if let s = rutina.ejercicios[e].series.firstIndex(where: { !$0.hecha }) { ej = e; serie = s; fase = .serie }
        WKInterfaceDevice.current().play(.directionUp)
    }

    // ---------- Terminar: «guardar», «actualizar» (guardar y actualizar la rutina) o «descartar» ----------
    func terminar(_ modo: String) {
        if let enviar { var o: [String: Any] = ["c": "terminar", "modo": modo]; if modo != "descartar" { o["esf"] = esfuerzo }; enviar(o) } else { alTerminarLocal?(modo) }
        fase = .fin
        if conIPhone { finEnviado = modo }
        WKInterfaceDevice.current().play(modo == "descartar" ? .failure : .stop)
    }

    private func tic() {
        let ahora = Date()
        if let b = borrando, ahora >= b.hasta { confirmarBorrado() }
        switch fase {
        case let .hecha(hasta) where ahora >= hasta:
            if conIPhone { descansoPropio(); colocar() } else { empezarDescanso() }
        case let .crono(fin, _):
            let queda = Int(fin.timeIntervalSince(ahora).rounded(.up))
            if queda <= 3, queda > 0, queda != ultimoTic { ultimoTic = queda; WKInterfaceDevice.current().play(.click) }
            if queda <= 0 { serieHecha() }
        case let .descanso(fin, _):
            let queda = fin.timeIntervalSince(ahora)
            if avisoAntes, !avisado, queda <= 10, queda > 9 { avisado = true; WKInterfaceDevice.current().play(.directionDown) }
            if queda <= 0 {
                if conIPhone { descansoIPhone = nil; descansoLocal = nil; WKInterfaceDevice.current().play(.notification); colocar() } else { avanzar() }
            }
        default:
            break
        }
    }

    // Para guardar el entreno hecho sin iPhone
    func resumenJSON(id: String) -> [String: Any] {
        ["id": id, "rid": rutina.id, "nombre": rutina.nombre, "inicio": inicio.timeIntervalSince1970, "fin": Date().timeIntervalSince1970, "esf": esfuerzo,
         "ejercicios": rutina.ejercicios.map { x in
             ["id": x.id, "ex": x.ex, "nombre": x.nombre, "porTiempo": x.porTiempo,
              "series": x.series.map { ["kg": $0.kg, "reps": $0.reps, "hecha": $0.hecha, "calent": $0.calent] }] as [String: Any]
         }]
    }
}

// 1.13 · Separadores según la región del reloj (la misma del iPhone: Ajustes › General › Idioma y región), no según el idioma:
// Uruguay 22,5 kg y 1.240 · México 22.5 kg y 1,240. Antes el español siempre ponía coma.
let sepDecimal: String = Locale.current.decimalSeparator ?? "."
let sepMiles: String = { let g = Locale.current.groupingSeparator ?? ","; return g.isEmpty || g == "\u{00A0}" || g == "\u{202F}" ? " " : g }()

// 1.13 (auditoría) · Unidades de la app del iPhone: con libras y onzas el reloj muestra y edita en lb y oz (por dentro todo sigue en kg y ml)
enum Unidad {
    static var lb = UserDefaults.standard.string(forKey: "uPeso") == "lb"
    static var oz = UserDefaults.standard.string(forKey: "uAgua") == "oz"
    static var peso: String { lb ? "lb" : "kg" }
    // paso de la corona para el peso, en kg: 0,5 kg o 2,5 lb
    static var pasoKg: Double { lb ? 2.5 / 2.20462 : 0.5 }
    static func paso(_ x: Ejercicio) -> Double { x.enLb ? 2.5 / 2.20462 : 0.5 }
}

func textoKg(_ kg: Double, lb: Bool? = nil) -> String {
    let v = (lb ?? Unidad.lb) ? (kg * 2.20462 * 10).rounded() / 10 : kg
    let t = v.truncatingRemainder(dividingBy: 1) == 0 ? String(Int(v)) : String(format: "%.1f", v)
    return t.replacingOccurrences(of: ".", with: sepDecimal)
}

// Números con separador de miles según la región: 1.240 (Uruguay, Brasil) · 1,240 (México, EE. UU.)
func numero(_ n: Int) -> String {
    let sep = sepMiles
    let neg = n < 0, d = String(abs(n))
    var out = ""
    for (k, ch) in d.reversed().enumerated() { if k > 0 && k % 3 == 0 { out.append(contentsOf: sep) }; out.append(ch) }
    return (neg ? "−" : "") + String(out.reversed())
}
// Decimales con el separador de la región, sin ceros de sobra: 1,5 · 2 · 0,25 (o 1.5 · 2 · 0.25)
func decimal(_ x: Double, _ max: Int = 2) -> String {
    var t = String(format: "%.\(max)f", x)
    while t.contains(".") && (t.hasSuffix("0") || t.hasSuffix(".")) { t.removeLast() }
    return t.replacingOccurrences(of: ".", with: sepDecimal)
}
// Agua: 750 ml · 1,25 L
func textoML(_ ml: Double) -> String {
    if Unidad.oz { return "\(Int((ml / 29.5735).rounded())) oz" }
    return ml < 1000 ? "\(Int(ml.rounded())) ml" : decimal(ml / 1000) + " L"
}

func textoTiempo(_ s: Int) -> String { String(format: "%d:%02d", max(0, s) / 60, max(0, s) % 60) }
