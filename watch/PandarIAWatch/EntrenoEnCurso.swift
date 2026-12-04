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
    let inicio = Date()
    var avisoAntes = true
    private var avisado = false
    private var reloj: Timer?

    init(rutina: Rutina, premium: Bool) {
        self.rutina = rutina
        self.premium = premium
        reloj = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in self?.tic() }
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
        rutina.ejercicios[ej].series[serie].hecha = true
        WKInterfaceDevice.current().play(.success)
        if premium { empezarDescanso() } else { fase = .hecha(hasta: Date().addingTimeInterval(5)) }
    }

    func deshacer() {
        rutina.ejercicios[ej].series[serie].hecha = false
        fase = .serie
        WKInterfaceDevice.current().play(.click)
    }

    func empezarDescanso() {
        guard siguiente() != nil else { terminar(); return }
        let t = ejercicio.descanso
        avisado = false
        fase = .descanso(fin: Date().addingTimeInterval(TimeInterval(t)), total: t)
    }

    func masTreinta() {
        if case let .descanso(fin, total) = fase { fase = .descanso(fin: fin.addingTimeInterval(30), total: total + 30); avisado = false }
    }

    func saltarDescanso() { avanzar() }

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
        var e = ej + 1
        while e < rutina.ejercicios.count, rutina.ejercicios[e].series.allSatisfy(\.hecha) { e += 1 }
        if e >= rutina.ejercicios.count { terminar(); return }
        ej = e; serie = rutina.ejercicios[e].series.firstIndex { !$0.hecha } ?? 0; fase = .serie
        WKInterfaceDevice.current().play(.directionUp)
    }

    func anadirSerie() {
        let ult = ejercicio.series.last ?? Serie(kg: 0, reps: 8)
        rutina.ejercicios[ej].series.append(Serie(kg: ult.kg, reps: ult.reps))
    }

    func terminar() {
        fase = .fin
        WKInterfaceDevice.current().play(.stop)
    }

    private func tic() {
        let ahora = Date()
        switch fase {
        case let .hecha(hasta) where ahora >= hasta:
            empezarDescanso()
        case let .descanso(fin, _):
            let queda = fin.timeIntervalSince(ahora)
            if avisoAntes, !avisado, queda <= 10, queda > 9 { avisado = true; WKInterfaceDevice.current().play(.directionDown) }
            if queda <= 0 { avanzar() }
        default:
            break
        }
    }
}

func textoKg(_ kg: Double) -> String {
    kg.truncatingRemainder(dividingBy: 1) == 0 ? String(Int(kg)) : String(format: "%.1f", kg).replacingOccurrences(of: ".", with: ",")
}

func textoTiempo(_ s: Int) -> String { String(format: "%d:%02d", max(0, s) / 60, max(0, s) % 60) }
