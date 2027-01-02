import Foundation
import HealthKit
import WatchKit
import CoreMotion

// Sesión de entreno del reloj: pulso y calorías en vivo con el sistema de medición de Apple
// (usa tu edad, peso, sexo y el pulso en tiempo real) y, al terminar, el entreno se guarda en Salud y en Fitness
// y cuenta para los anillos. Si descartas el entreno en el iPhone, no se guarda nada.
final class Salud: NSObject, ObservableObject, HKWorkoutSessionDelegate, HKLiveWorkoutBuilderDelegate {
    let store = HKHealthStore()
    @Published var pulso: Int = 0
    @Published var kcal: Int = 0
    @Published var activa = false
    private var sesion: HKWorkoutSession?
    private var builder: HKLiveWorkoutBuilder?
    private var pulsos: [Double] = []
    var alEmpezar: (() -> Void)?

    // 1.13 · Zonas de pulso (Premium): zona actual, tiempo en cada una y vibración al cambiar (tras 8 s estable)
    var limites: [Int]?
    var avisarZona = false
    @Published var zona = 0                 // 0 = por debajo de Z1
    @Published var segZona: [Double] = Array(repeating: 0, count: 5)
    private var ultimaMuestra: Date?
    private var zonaDesde = Date()
    private var zonaAvisada = 0
    func zonaDe(_ p: Int) -> Int {
        guard let L = limites, L.count == 5, p > 0 else { return 0 }
        return L.filter { p >= $0 }.count
    }
    func procesarPulso(_ v: Double, _ ahora: Date = Date()) {
        if let u = ultimaMuestra, zona > 0 { segZona[zona - 1] += min(15, max(0, ahora.timeIntervalSince(u))) }
        ultimaMuestra = ahora
        let z = zonaDe(Int(v.rounded()))
        if z != zona { zona = z; zonaDesde = ahora }
        guard avisarZona, zona > 0 else { return }
        if zonaAvisada == 0 { zonaAvisada = zona; return }      // la primera zona no vibra
        if zona != zonaAvisada && ahora.timeIntervalSince(zonaDesde) >= 8 {
            WKInterfaceDevice.current().play(zona > zonaAvisada ? .directionUp : .directionDown)
            zonaAvisada = zona
        }
    }
    private func reiniciarZonas() { zona = 0; segZona = Array(repeating: 0, count: 5); ultimaMuestra = nil; zonaAvisada = 0 }
    // capturas del simulador
    func demo(pulso p: Int) { pulso = p; zona = zonaDe(p) }

    var pulsoMedio: Int { pulsos.isEmpty ? 0 : Int(pulsos.reduce(0, +) / Double(pulsos.count)) }
    var pulsoMax: Int { Int(pulsos.max() ?? 0) }

    func pedirPermiso(_ listo: @escaping (Bool) -> Void) {
        guard HKHealthStore.isHealthDataAvailable() else { listo(false); return }
        var escribir: Set<HKSampleType> = [HKObjectType.workoutType(), HKQuantityType(.activeEnergyBurned), HKQuantityType(.heartRate)]
        // 1.13.2 · el esfuerzo del entreno (1–10, la misma escala de la app Fitness) se guarda pegado al entreno
        if #available(watchOS 11.0, *) { escribir.insert(HKQuantityType(.workoutEffortScore)) }
        let leer: Set<HKObjectType> = [HKQuantityType(.heartRate), HKQuantityType(.activeEnergyBurned), HKObjectType.workoutType()]
        store.requestAuthorization(toShare: escribir, read: leer) { ok, _ in DispatchQueue.main.async { listo(ok) } }
    }

    func empezar(_ conf: HKWorkoutConfiguration? = nil) {
        guard !activa, HKHealthStore.isHealthDataAvailable() else { return }
        pedirPermiso { ok in
            guard ok else { return }
            let c = conf ?? { let x = HKWorkoutConfiguration(); x.activityType = .traditionalStrengthTraining; x.locationType = .indoor; return x }()
            do {
                let s = try HKWorkoutSession(healthStore: self.store, configuration: c)
                let b = s.associatedWorkoutBuilder()
                b.dataSource = HKLiveWorkoutDataSource(healthStore: self.store, workoutConfiguration: c)
                s.delegate = self; b.delegate = self
                self.sesion = s; self.builder = b; self.pulsos = []; self.pulso = 0; self.kcal = 0; self.reiniciarZonas()
                let ahora = Date()
                s.startActivity(with: ahora)
                b.beginCollection(withStart: ahora) { _, _ in }
                self.activa = true
                self.alEmpezar?()
            } catch { }
        }
    }

    // guardar = true: el entreno se guardó en el iPhone → a Salud. false: se descartó → no se guarda nada.
    // 1.13.2 · Esfuerzo del entreno en Fitness (watchOS 11+): misma escala 1–10 que «¿Cómo te fue hoy?» de PandarIA
    // (Fitness: 1–3 fácil, 4–6 moderado, 7–8 duro, 9–10 al límite). Se relaciona con el entreno ya guardado.
    private(set) var ultimoEntreno: HKWorkout?
    private var esfuerzoPendiente: Int?
    func relacionarEsfuerzo(_ v: Int, _ wk: HKWorkout) {
        guard (1...10).contains(v) else { return }
        if #available(watchOS 11.0, *) {
            let q = HKQuantity(unit: .appleEffortScore(), doubleValue: Double(v))
            let m = HKQuantitySample(type: HKQuantityType(.workoutEffortScore), quantity: q, start: wk.startDate, end: wk.endDate)
            store.relateWorkoutEffortSample(m, with: wk, activity: nil) { _, _ in }
        }
    }
    // el esfuerzo que se elige en el resumen del reloj (entreno hecho sin el iPhone)
    func guardarEsfuerzo(_ v: Int) {
        if let wk = ultimoEntreno { relacionarEsfuerzo(v, wk) } else { esfuerzoPendiente = v }
    }

    func terminar(guardar: Bool, nombre: String?, esfuerzo: Int? = nil) {
        guard let s = sesion, let b = builder else { return }
        ultimoEntreno = nil
        s.end()
        let fin = Date()
        b.endCollection(withEnd: fin) { _, _ in
            if guardar {
                let acabar = { b.finishWorkout { wk, _ in guard let wk else { return }
                    DispatchQueue.main.async {
                        self.ultimoEntreno = wk
                        if let v = esfuerzo ?? self.esfuerzoPendiente { self.relacionarEsfuerzo(v, wk) }
                        self.esfuerzoPendiente = nil
                    } } }
                if let n = nombre { b.addMetadata([HKMetadataKeyWorkoutBrandName: "PandarIA Fit", "PandarIA": n]) { _, _ in acabar() } }
                else { acabar() }
            } else {
                b.discardWorkout()
            }
        }
        sesion = nil; builder = nil
        DispatchQueue.main.async { self.activa = false }
    }

    // ---------- Delegados ----------
    func workoutSession(_ workoutSession: HKWorkoutSession, didChangeTo toState: HKWorkoutSessionState, from fromState: HKWorkoutSessionState, date: Date) {}
    func workoutSession(_ workoutSession: HKWorkoutSession, didFailWithError error: Error) { DispatchQueue.main.async { self.activa = false } }
    func workoutBuilderDidCollectEvent(_ workoutBuilder: HKLiveWorkoutBuilder) {}
    func workoutBuilder(_ workoutBuilder: HKLiveWorkoutBuilder, didCollectDataOf collectedTypes: Set<HKSampleType>) {
        for t in collectedTypes {
            guard let q = t as? HKQuantityType, let st = workoutBuilder.statistics(for: q) else { continue }
            if q == HKQuantityType(.heartRate), let v = st.mostRecentQuantity()?.doubleValue(for: HKUnit.count().unitDivided(by: .minute())) {
                DispatchQueue.main.async { self.pulso = Int(v.rounded()); self.pulsos.append(v); self.procesarPulso(v) }
            } else if q == HKQuantityType(.activeEnergyBurned), let v = st.sumQuantity()?.doubleValue(for: .kilocalorie()) {
                DispatchQueue.main.async { self.kcal = Int(v.rounded()) }
            }
        }
    }
}

// 2 ene 2027 (Eddy, propuesta 7) · Pasos y metros que mide el propio reloj durante una salida a pie. El iPhone los apunta junto a los suyos
// para compararlos; de momento no cambian la distancia. Van acumulados: si un envío se pierde, el siguiente lo cubre.
final class PasosReloj {
    private let pod = CMPedometer()
    private var sal: String?
    private var ultimo = Date.distantPast
    func sigue(_ id: String?, desde: Date, manda: @escaping ([String: Any]) -> Void) {
        guard id != sal else { return }
        if sal != nil { pod.stopUpdates() }
        sal = id; ultimo = .distantPast
        guard let id, CMPedometer.isStepCountingAvailable() else { return }
        pod.startUpdates(from: desde) { [weak self] x, _ in
            guard let x else { return }
            DispatchQueue.main.async {
                guard let s = self, s.sal == id, Date().timeIntervalSince(s.ultimo) >= 10 else { return }
                s.ultimo = Date()
                manda(["c": "salPasos", "sal": id, "h": x.endDate.timeIntervalSince1970, "n": x.numberOfSteps.intValue, "m": x.distance?.doubleValue ?? 0])
            }
        }
    }
}
