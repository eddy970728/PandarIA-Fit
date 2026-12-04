import SwiftUI
import WatchKit

// Entreno en marcha en el reloj: serie → (gratis: «Deshacer» 5 s) → descanso con vibración → siguiente.
final class EntrenoEnCurso: ObservableObject, Identifiable {
    enum Fase: Equatable {
        case serie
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
    let premium: Bool
    let inicio: Date
    var avisoAntes = true
    private var avisado = false
    private var reloj: Timer?
    // Con el iPhone: las órdenes van al iPhone, que es quien guarda; sin él (demostración) se lleva aquí
    var enviar: (([String: Any]) -> Void)?
    private var forzado: Int?                       // Premium: ejercicio elegido con «Cambiar»
    private var descansoIPhone: (Date, Int)?

    init(rutina: Rutina, premium: Bool, inicio: Date = Date()) {
        self.rutina = rutina
        self.premium = premium
        self.inicio = inicio
        reloj = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in self?.tic() }
    }

    // Estado que manda el iPhone: series hechas y descanso
    func aplicar(_ r: Rutina, descanso: (Date, Int)?) {
        rutina = r
        descansoIPhone = descanso
        if case let .hecha(hasta) = fase, hasta > Date() { return }   // se termina de enseñar «Serie hecha»
        if case .fin = fase { return }
        colocar()
    }

    private func colocar() {
        if let (fin, total) = descansoIPhone, fin > Date() {
            if case .descanso = fase {} else { avisado = false }
            fase = .descanso(fin: fin, total: total)
            return
        }
        if let (e, s) = primeraPendiente() {
            if e != ej && enviar != nil, case .descanso = fase { WKInterfaceDevice.current().play(.directionUp) }
            ej = e; serie = s; fase = .serie
        } else if enviar != nil {
            fase = .fin
        }
    }

    private func primeraPendiente() -> (Int, Int)? {
        let orden = forzado.map { [$0] + Array(rutina.ejercicios.indices).filter { $0 != forzado } } ?? Array(rutina.ejercicios.indices)
        for e in orden { if let s = rutina.ejercicios[e].series.firstIndex(where: { !$0.hecha }) { return (e, s) } }
        return nil
    }
    deinit { reloj?.invalidate() }

    var ejercicio: Ejercicio { rutina.ejercicios[ej] }
    var serieActual: Serie { ejercicio.series[serie] }
    var totalEjercicios: Int { rutina.ejercicios.count }
    var seriesHechas: Int { rutina.ejercicios.reduce(0) { $0 + $1.series.filter(\.hecha).count } }

    // Para la corona (solo Premium)
    var kg: Binding<Double> {
        Binding(get: { self.rutina.ejercicios[self.ej].series[self.serie].kg },
                set: { self.rutina.ejercicios[self.ej].series[self.serie].kg = max(0, ($0 * 2).rounded() / 2) })
    }
    var reps: Binding<Double> {
        Binding(get: { Double(self.rutina.ejercicios[self.ej].series[self.serie].reps) },
                set: { self.rutina.ejercicios[self.ej].series[self.serie].reps = max(0, Int($0.rounded())) })
    }

    func serieHecha() {
        let s = serieActual
        rutina.ejercicios[ej].series[serie].hecha = true
        WKInterfaceDevice.current().play(.success)
        if let enviar {
            var o: [String: Any] = ["c": "hecha", "uid": ejercicio.id, "i": s.i]
            if premium { o["kg"] = s.kg; o["reps"] = s.reps }
            enviar(o)
            if premium { fase = .serie } else { fase = .hecha(hasta: Date().addingTimeInterval(5)) }
            return
        }
        if premium { empezarDescanso() } else { fase = .hecha(hasta: Date().addingTimeInterval(5)) }
    }

    func deshacer() {
        rutina.ejercicios[ej].series[serie].hecha = false
        if let enviar { enviar(["c": "deshacer", "uid": ejercicio.id, "i": serieActual.i]); descansoIPhone = nil }
        fase = .serie
        WKInterfaceDevice.current().play(.click)
    }

    func corregir(_ i: Int, kg: Double, reps: Int) {
        rutina.ejercicios[ej].series[i].kg = kg
        rutina.ejercicios[ej].series[i].reps = reps
        rutina.ejercicios[ej].series[i].hecha = true
        enviar?(["c": "corregir", "uid": ejercicio.id, "i": rutina.ejercicios[ej].series[i].i, "kg": kg, "reps": reps])
    }

    func empezarDescanso() {
        guard siguiente() != nil else { terminar(); return }
        let t = ejercicio.descanso
        avisado = false
        fase = .descanso(fin: Date().addingTimeInterval(TimeInterval(t)), total: t)
    }

    func masTreinta() {
        if case let .descanso(fin, total) = fase { fase = .descanso(fin: fin.addingTimeInterval(30), total: total + 30); avisado = false
            if let d = descansoIPhone { descansoIPhone = (d.0.addingTimeInterval(30), d.1 + 30) } }
        enviar?(["c": "mas30"])
    }

    func saltarDescanso() {
        if let enviar { enviar(["c": "saltarDescanso"]); descansoIPhone = nil; colocar(); return }
        avanzar()
    }

    // Siguiente serie pendiente (posición), o nil si ya no queda ninguna
    func siguiente() -> (Int, Int)? {
        var e = ej, s = serie + 1
        while e < rutina.ejercicios.count {
            while s < rutina.ejercicios[e].series.count {
                if !rutina.ejercicios[e].series[s].hecha { return (e, s) }
                s += 1
            }
            e += 1; s = 0
        }
        return nil
    }

    var textoSiguiente: String {
        guard let (e, s) = siguiente() else { return "Última serie" }
        let x = rutina.ejercicios[e]
        return "Siguiente: \(x.nombre) · \(s + 1)/\(x.series.count)"
    }

    func avanzar() {
        guard let (e, s) = siguiente() else { terminar(); return }
        let cambia = e != ej
        ej = e; serie = s; fase = .serie
        WKInterfaceDevice.current().play(cambia ? .directionUp : .notification)
    }

    func saltarEjercicio() {
        if enviar != nil {
            var e = ej + 1
            while e < rutina.ejercicios.count, rutina.ejercicios[e].series.allSatisfy(\.hecha) { e += 1 }
            if e >= rutina.ejercicios.count { e = rutina.ejercicios.firstIndex { $0.series.contains { !$0.hecha } } ?? ej }
            forzado = e; colocar(); WKInterfaceDevice.current().play(.directionUp); return
        }
        var e = ej + 1
        while e < rutina.ejercicios.count, rutina.ejercicios[e].series.allSatisfy(\.hecha) { e += 1 }
        if e >= rutina.ejercicios.count { terminar(); return }
        ej = e; serie = rutina.ejercicios[e].series.firstIndex { !$0.hecha } ?? 0; fase = .serie
        WKInterfaceDevice.current().play(.directionUp)
    }

    func anadirSerie() {
        if let enviar { enviar(["c": "anadirSerie", "uid": ejercicio.id]); return }
        let ult = ejercicio.series.last ?? Serie(kg: 0, reps: 8)
        rutina.ejercicios[ej].series.append(Serie(kg: ult.kg, reps: ult.reps))
    }

    func terminar() {
        enviar?(["c": "terminar"])     // con el iPhone, se guarda allí (intensidad, notas…)
        fase = .fin
        WKInterfaceDevice.current().play(.stop)
    }

    private func tic() {
        let ahora = Date()
        switch fase {
        case let .hecha(hasta) where ahora >= hasta:
            if enviar != nil { colocar() } else { empezarDescanso() }
        case let .descanso(fin, _):
            let queda = fin.timeIntervalSince(ahora)
            if avisoAntes, !avisado, queda <= 10, queda > 9 { avisado = true; WKInterfaceDevice.current().play(.directionDown) }
            if queda <= 0 {
                if enviar != nil { descansoIPhone = nil; WKInterfaceDevice.current().play(.notification); colocar() } else { avanzar() }
            }
        default:
            break
        }
    }
}

func textoKg(_ kg: Double) -> String {
    kg.truncatingRemainder(dividingBy: 1) == 0 ? String(Int(kg)) : String(format: "%.1f", kg).replacingOccurrences(of: ".", with: ",")
}

func textoTiempo(_ s: Int) -> String { String(format: "%d:%02d", max(0, s) / 60, max(0, s) % 60) }
