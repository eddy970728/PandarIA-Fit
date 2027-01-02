import Foundation
import UIKit
import Capacitor
import WatchConnectivity
import HealthKit

// PandarIA Fit · Conexión con la app del Apple Watch (1.13)
// - estado(): si hay reloj emparejado, si tiene la app y si está al alcance.
// - contexto(json): datos para el reloj (rutinas, resumen del día, idioma, Premium, ajustes); el reloj los recibe aunque esté cerrado.
// - enVivo(json): estado del entreno en curso, al momento si el reloj está al alcance.
// - abrirReloj(): abre la app del reloj en el entreno (HealthKit startWatchApp).
// - Evento "mensaje": órdenes que manda el reloj (serie hecha, deshacer, descanso, empezar…).
@objc(PFWatchPlugin)
public class PFWatchPlugin: CAPPlugin, CAPBridgedPlugin, WCSessionDelegate {
    public let identifier = "PFWatchPlugin"
    public let jsName = "PFWatch"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "estado", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "contexto", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "enVivo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "abrirReloj", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "guardarEntreno", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pendientes", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "confirmar", returnType: CAPPluginReturnPromise)
    ]
    private var ctx: [String: Any] = [:]
    private let salud = HKHealthStore()

    override public func load() {
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    private func info() -> [String: Any] {
        guard WCSession.isSupported() else { return ["soportado": false] }
        let s = WCSession.default
        return ["soportado": true, "activo": s.activationState == .activated, "emparejado": s.isPaired,
                "instalada": s.isWatchAppInstalled, "alcanzable": s.isReachable]
    }

    @objc func estado(_ call: CAPPluginCall) { DispatchQueue.main.async { call.resolve(self.info()) } }

    private func guardarContexto(_ call: CAPPluginCall) {
        guard WCSession.isSupported(), WCSession.default.activationState == .activated else { call.resolve(["enviado": false]); return }
        do { try WCSession.default.updateApplicationContext(ctx); call.resolve(["enviado": true]) }
        catch { call.resolve(["enviado": false, "error": error.localizedDescription]) }
    }

    @objc func contexto(_ call: CAPPluginCall) {
        ctx["s"] = call.getString("json") ?? "{}"
        ctx["t"] = Date().timeIntervalSince1970
        guardarContexto(call)
        enviarComplicacion()
    }

    // 2.0 · complicaciones al día: el contexto solo llega cuando el reloj despierta la app; esta transferencia la despierta
    // en segundo plano para que recargue la esfera. Apple da unas 50 al día: como mucho una cada 20 min.
    private var ultimaComplicacion = Date.distantPast
    private func enviarComplicacion() {
        guard WCSession.isSupported() else { return }
        let s = WCSession.default
        guard s.activationState == .activated, s.isPaired, s.isWatchAppInstalled, s.isComplicationEnabled else { return }
        guard Date().timeIntervalSince(ultimaComplicacion) > 1200, s.remainingComplicationUserInfoTransfers > 0 else { return }
        ultimaComplicacion = Date()
        s.transferCurrentComplicationUserInfo(["s": ctx["s"] ?? "{}", "t": Date().timeIntervalSince1970, "c": 1])
    }

    @objc func enVivo(_ call: CAPPluginCall) {
        let j = call.getString("json") ?? "null"
        ctx["a"] = j
        ctx["t"] = Date().timeIntervalSince1970
        if WCSession.isSupported(), WCSession.default.isReachable {
            WCSession.default.sendMessage(["a": j], replyHandler: nil, errorHandler: nil)
        }
        guardarContexto(call)
    }

    @objc func abrirReloj(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), WCSession.isSupported(), WCSession.default.isPaired, WCSession.default.isWatchAppInstalled else {
            call.resolve(["abierto": false]); return
        }
        let c = HKWorkoutConfiguration()
        c.activityType = HKWorkoutActivityType(rawValue: UInt(call.getInt("tipo") ?? Int(HKWorkoutActivityType.traditionalStrengthTraining.rawValue))) ?? .traditionalStrengthTraining
        c.locationType = .indoor
        salud.startWatchApp(with: c) { ok, err in call.resolve(["abierto": ok, "error": err?.localizedDescription ?? ""]) }
    }

    // 1.13 · Guarda en Salud un entreno hecho con el iPhone (sin Apple Watch): tipo, duración y calorías estimadas.
    // Lleva un identificador de sincronización: si se guarda dos veces el mismo entreno, Salud no lo duplica.
    // (Si el entreno lo midió el Apple Watch, lo guarda el reloj con su pulso y sus calorías reales y aquí no se llama.)
    @objc func guardarEntreno(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable(), let ini = call.getDouble("inicio"), let fin = call.getDouble("fin"), fin > ini,
              let energia = HKQuantityType.quantityType(forIdentifier: .activeEnergyBurned) else { call.resolve(["guardado": false]); return }
        let id = call.getString("id") ?? UUID().uuidString, kcal = max(0, call.getDouble("kcal") ?? 0), nombre = call.getString("nombre") ?? "PandarIA Fit"
        let tipos: [String: HKWorkoutActivityType] = ["fuerza": .traditionalStrengthTraining, "hiit": .highIntensityIntervalTraining, "cardio": .mixedCardio,
            "caminar": .walking, "correr": .running, "bici": .cycling, "eliptica": .elliptical, "remo": .rowing, "escaladora": .stairClimbing,
            "nadar": .swimming, "yoga": .yoga, "movilidad": .flexibility, "core": .coreTraining, "baile": .socialDance, "boxeo": .boxing]
        let conf = HKWorkoutConfiguration()
        conf.activityType = tipos[call.getString("tipo") ?? ""] ?? .traditionalStrengthTraining
        conf.locationType = .indoor
        let a = Date(timeIntervalSince1970: ini / 1000), b = Date(timeIntervalSince1970: fin / 1000)
        // 1.13.2 · el esfuerzo de «¿Cómo te fue hoy?» (1–10, la misma escala de la app Fitness) va pegado al entreno (iOS 18+)
        let esfuerzo = call.getInt("esfuerzo").flatMap { (1...10).contains($0) ? $0 : nil }
        var escribir: Set<HKSampleType> = [HKObjectType.workoutType(), energia]
        if #available(iOS 18.0, *) { escribir.insert(HKQuantityType(.workoutEffortScore)) }
        salud.requestAuthorization(toShare: escribir, read: nil) { _, _ in
            guard self.salud.authorizationStatus(for: HKObjectType.workoutType()) == .sharingAuthorized else { call.resolve(["guardado": false, "permiso": false]); return }
            let w = HKWorkoutBuilder(healthStore: self.salud, configuration: conf, device: .local())
            let meta: [String: Any] = [HKMetadataKeyWorkoutBrandName: "PandarIA Fit", HKMetadataKeySyncIdentifier: "pandaria-" + id, HKMetadataKeySyncVersion: 1, "PandarIA": nombre]
            let terminar = {
                w.addMetadata(meta) { _, _ in
                    w.endCollection(withEnd: b) { _, _ in
                        w.finishWorkout { wk, err in
                            if let wk, let v = esfuerzo, #available(iOS 18.0, *) {
                                let q = HKQuantity(unit: .appleEffortScore(), doubleValue: Double(v))
                                let m = HKQuantitySample(type: HKQuantityType(.workoutEffortScore), quantity: q, start: wk.startDate, end: wk.endDate)
                                self.salud.relateWorkoutEffortSample(m, with: wk, activity: nil) { ok, _ in
                                    call.resolve(["guardado": true, "esfuerzo": ok, "error": err?.localizedDescription ?? ""]) }
                                return
                            }
                            call.resolve(["guardado": wk != nil, "error": err?.localizedDescription ?? ""]) }
                    }
                }
            }
            w.beginCollection(withStart: a) { ok, err in
                guard ok else { call.resolve(["guardado": false, "error": err?.localizedDescription ?? ""]); return }
                if kcal > 0 {
                    w.add([HKQuantitySample(type: energia, quantity: HKQuantity(unit: .kilocalorie(), doubleValue: kcal), start: a, end: b)]) { _, _ in terminar() }
                } else { terminar() }
            }
        }
    }

    // ---------- WCSessionDelegate ----------
    public func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        notifyListeners("estado", data: info())
    }
    public func sessionDidBecomeInactive(_ session: WCSession) {}
    public func sessionDidDeactivate(_ session: WCSession) { WCSession.default.activate() }
    public func sessionReachabilityDidChange(_ session: WCSession) { notifyListeners("estado", data: info()) }
    public func sessionWatchStateDidChange(_ session: WCSession) { notifyListeners("estado", data: info()) }

    // 2.0 (Eddy, 24 dic) · cola propia: con el iPhone bloqueado o la app cerrada, la orden llegaba aquí pero la parte web dormía o
    // la había cerrado iOS, y se perdía. Ahora se guarda antes de avisar y solo se borra cuando la app confirma que la aplicó.
    private static let claveCola = "pfReloj.cola"
    private static let candado = NSLock()
    private static let duras: Set<String> = ["agua", "aguaDeshacer", "comida", "comidaDeshacer", "diaCalor", "ayunoEmpezar", "ayunoTerminar", "ayunoPlan", "mpExtraHecho", "salPausa", "salFin", "salSigo", "ivGuardar", "ivDescartar"]
    private static func clave(_ txt: String) -> String? {
        guard let d = txt.data(using: .utf8), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any], let c = o["c"] as? String else { return nil }
        if c == "sesionReloj" { return ((o["s"] as? [String: Any])?["id"] as? String).map { "s:" + $0 } }
        if c.hasPrefix("sal") && o["sal"] == nil { return nil }   // reloj sin actualizar: su id es el de la salida y se repite
        if c.hasPrefix("iv") && o["fin"] == nil { return nil }   // 2 ene: lo mismo al guardar o descartar lo terminado
        return duras.contains(c) ? o["id"] as? String : nil
    }
    private static func cola(_ cambio: ((inout [[String: String]]) -> Void)? = nil) -> [[String: String]] {
        candado.lock(); defer { candado.unlock() }
        var L = (UserDefaults.standard.array(forKey: claveCola) as? [[String: String]]) ?? []
        if let cambio { cambio(&L); UserDefaults.standard.set(Array(L.suffix(300)), forKey: claveCola) }
        return L
    }
    @objc func pendientes(_ call: CAPPluginCall) { call.resolve(["ordenes": Self.cola().compactMap { $0["m"] }]) }
    @objc func confirmar(_ call: CAPPluginCall) {
        let ids = Set((call.getArray("ids") ?? []).compactMap { $0 as? String })
        _ = Self.cola { $0.removeAll { ids.contains($0["k"] ?? "") } }
        call.resolve()
    }

    private func recibir(_ m: [String: Any]) {
        guard let txt = m["m"] as? String else { return }
        // 2 ene 2027: pasos y metros del reloj en una salida. Los apunta el GPS del iPhone en su archivo; la parte web no hace falta
        if txt.contains("\"salPasos\""), let d = txt.data(using: .utf8), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any], o["c"] as? String == "salPasos" {
            NotificationCenter.default.post(name: Notification.Name("PFSalidaReloj"), object: nil, userInfo: o); return
        }
        if let k = Self.clave(txt) { _ = Self.cola { L in if !L.contains(where: { $0["k"] == k }) { L.append(["k": k, "m": txt]) } } }
        // 27 dic (Eddy): pausar y terminar la salida no pueden esperar a que despierte la parte web: el GPS del iPhone los cumple en el acto
        if let d = txt.data(using: .utf8), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any], let c = o["c"] as? String, c == "salPausa" || c == "salFin", let s = o["sal"] as? String {
            NotificationCenter.default.post(name: Notification.Name("PFSalidaOrden"), object: nil, userInfo: ["sal": s, "pausa": c == "salFin" ? true : (o["pausa"] as? Bool ?? true)])
        }
        // 28 dic (Eddy): pedir ayuda a un amigo de «En el gym» tampoco espera: con el iPhone dormido la manda la radio. Una orden con más de 30 s ya no sirve
        if let d = txt.data(using: .utf8), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any], o["c"] as? String == "gymAyuda", Date().timeIntervalSince1970 - ((o["t"] as? NSNumber)?.doubleValue ?? 0) < 30 {
            NotificationCenter.default.post(name: Notification.Name("PFGymAyuda"), object: nil, userInfo: ["cod": o["cod"] as? String ?? ""])
        }
        DispatchQueue.main.async {
            // unos segundos de margen para que la app la aplique y conteste al reloj aunque esté en segundo plano
            var tarea = UIBackgroundTaskIdentifier.invalid
            tarea = UIApplication.shared.beginBackgroundTask(withName: "reloj") { UIApplication.shared.endBackgroundTask(tarea); tarea = .invalid }
            DispatchQueue.main.asyncAfter(deadline: .now() + 12) { if tarea != .invalid { UIApplication.shared.endBackgroundTask(tarea); tarea = .invalid } }
            self.notifyListeners("mensaje", data: ["m": txt], retainUntilConsumed: true)
        }
    }
    public func session(_ session: WCSession, didReceiveMessage message: [String: Any]) { recibir(message) }
    public func session(_ session: WCSession, didReceiveMessage message: [String: Any], replyHandler: @escaping ([String: Any]) -> Void) {
        recibir(message); replyHandler(["ok": true])
    }
    public func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any] = [:]) { recibir(userInfo) }
}
