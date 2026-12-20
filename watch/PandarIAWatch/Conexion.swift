import Foundation
import WatchConnectivity

// Conexión con la app del iPhone (WatchConnectivity).
// Recibe: «s» = datos del día (rutinas, resumen, idioma, Premium, ajustes) y «a» = entreno en vivo.
// Manda: órdenes en JSON («m»): serie hecha, deshacer, +30 s, saltar, empezar, terminar…
final class Conexion: NSObject, WCSessionDelegate {
    var alRecibirDatos: ((Data) -> Void)?
    var alRecibirVivo: ((Data) -> Void)?
    var alCambiar: ((Bool) -> Void)?
    var alActivar: (() -> Void)?

    func activar() {
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    var alcanzable: Bool { WCSession.isSupported() && WCSession.default.isReachable }

    // Cada orden lleva su hora: el iPhone no ejecuta las que llegan con más de 30 s de retraso (p. ej. un «empezar» que se
    // quedó en cola con la app del iPhone cerrada y arrancaba un entreno solo, más tarde)
    func enviar(_ o0: [String: Any]) {
        var o = o0; o["t"] = Date().timeIntervalSince1970
        guard WCSession.isSupported(), WCSession.default.activationState == .activated,
              let d = try? JSONSerialization.data(withJSONObject: o), let txt = String(data: d, encoding: .utf8) else { return }
        if WCSession.default.isReachable {
            WCSession.default.sendMessage(["m": txt], replyHandler: nil) { _ in WCSession.default.transferUserInfo(["m": txt]) }
        } else {
            WCSession.default.transferUserInfo(["m": txt])
        }
    }

    // Entrega garantizada (aunque el iPhone esté lejos o la app cerrada): llega cuando se pueda, en orden
    @discardableResult func enviarSiempre(_ o: [String: Any]) -> Bool {
        guard WCSession.isSupported(), WCSession.default.activationState == .activated,
              let d = try? JSONSerialization.data(withJSONObject: o), let txt = String(data: d, encoding: .utf8) else { return false }
        WCSession.default.transferUserInfo(["m": txt])
        return true
    }
    var activa: Bool { WCSession.isSupported() && WCSession.default.activationState == .activated }

    private func leer(_ ctx: [String: Any]) {
        if let s = ctx["s"] as? String, let d = s.data(using: .utf8) { DispatchQueue.main.async { self.alRecibirDatos?(d) } }
        if let a = ctx["a"] as? String, let d = a.data(using: .utf8) { DispatchQueue.main.async { self.alRecibirVivo?(d) } }
    }

    func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        leer(session.receivedApplicationContext)
        DispatchQueue.main.async { self.alCambiar?(session.isReachable); self.alActivar?() }
        enviar(["c": "hola"])
    }
    func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) { leer(applicationContext) }
    func session(_ session: WCSession, didReceiveMessage message: [String: Any]) { leer(message) }
    // 2.0 · datos para las complicaciones (llegan aunque la app del reloj esté cerrada)
    var alComplicacion: (() -> Void)?
    func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any] = [:]) {
        if userInfo["c"] != nil { DispatchQueue.main.async { self.alComplicacion?() } }
        leer(userInfo)
    }
    // refresco en segundo plano: vuelve a leer el último contexto que mandó el iPhone
    func releer() { if WCSession.isSupported(), WCSession.default.activationState == .activated { leer(WCSession.default.receivedApplicationContext) } }
    func sessionReachabilityDidChange(_ session: WCSession) {
        DispatchQueue.main.async { self.alCambiar?(session.isReachable) }
        if session.isReachable { enviar(["c": "hola"]) }
    }
}
