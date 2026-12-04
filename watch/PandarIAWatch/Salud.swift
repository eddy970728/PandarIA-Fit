import Foundation
import HealthKit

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

    var pulsoMedio: Int { pulsos.isEmpty ? 0 : Int(pulsos.reduce(0, +) / Double(pulsos.count)) }
    var pulsoMax: Int { Int(pulsos.max() ?? 0) }

    func pedirPermiso(_ listo: @escaping (Bool) -> Void) {
        guard HKHealthStore.isHealthDataAvailable() else { listo(false); return }
        let escribir: Set<HKSampleType> = [HKObjectType.workoutType(), HKQuantityType(.activeEnergyBurned), HKQuantityType(.heartRate)]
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
                self.sesion = s; self.builder = b; self.pulsos = []; self.pulso = 0; self.kcal = 0
                let ahora = Date()
                s.startActivity(with: ahora)
                b.beginCollection(withStart: ahora) { _, _ in }
                self.activa = true
                self.alEmpezar?()
            } catch { }
        }
    }

    // guardar = true: el entreno se guardó en el iPhone → a Salud. false: se descartó → no se guarda nada.
    func terminar(guardar: Bool, nombre: String?) {
        guard let s = sesion, let b = builder else { return }
        s.end()
        let fin = Date()
        b.endCollection(withEnd: fin) { _, _ in
            if guardar {
                if let n = nombre { b.addMetadata([HKMetadataKeyWorkoutBrandName: "PandarIA Fit", "PandarIA": n]) { _, _ in b.finishWorkout { _, _ in } } }
                else { b.finishWorkout { _, _ in } }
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
                DispatchQueue.main.async { self.pulso = Int(v.rounded()); self.pulsos.append(v) }
            } else if q == HKQuantityType(.activeEnergyBurned), let v = st.sumQuantity()?.doubleValue(for: .kilocalorie()) {
                DispatchQueue.main.async { self.kcal = Int(v.rounded()) }
            }
        }
    }
}
