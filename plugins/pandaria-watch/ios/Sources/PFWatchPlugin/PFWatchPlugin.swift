import Foundation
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
        CAPPluginMethod(name: "abrirReloj", returnType: CAPPluginReturnPromise)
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

    // ---------- WCSessionDelegate ----------
    public func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        notifyListeners("estado", data: info())
    }
    public func sessionDidBecomeInactive(_ session: WCSession) {}
    public func sessionDidDeactivate(_ session: WCSession) { WCSession.default.activate() }
    public func sessionReachabilityDidChange(_ session: WCSession) { notifyListeners("estado", data: info()) }
    public func sessionWatchStateDidChange(_ session: WCSession) { notifyListeners("estado", data: info()) }

    private func recibir(_ m: [String: Any]) {
        guard let txt = m["m"] as? String else { return }
        DispatchQueue.main.async { self.notifyListeners("mensaje", data: ["m": txt], retainUntilConsumed: true) }
    }
    public func session(_ session: WCSession, didReceiveMessage message: [String: Any]) { recibir(message) }
    public func session(_ session: WCSession, didReceiveMessage message: [String: Any], replyHandler: @escaping ([String: Any]) -> Void) {
        recibir(message); replyHandler(["ok": true])
    }
    public func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any] = [:]) { recibir(userInfo) }
}
