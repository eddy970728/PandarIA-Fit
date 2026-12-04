import Foundation
import WatchConnectivity

// Conexión con la app del iPhone (WatchConnectivity).
// Recibe: «s» = datos del día (rutinas, resumen, idioma, Premium, ajustes) y «a» = entreno en vivo.
// Manda: órdenes en JSON («m»): serie hecha, deshacer, +30 s, saltar, empezar, terminar…
final class Conexion: NSObject, WCSessionDelegate {
    var alRecibirDatos: ((Data) -> Void)?
    var alRecibirVivo: ((Data) -> Void)?
    var alCambiar: ((Bool) -> Void)?

    func activar() {
        guard WCSession.isSupported() else { return }
        WCSession.default.delegate = self
        WCSession.default.activate()
    }

    var alcanzable: Bool { WCSession.isSupported() && WCSession.default.isReachable }

    func enviar(_ o: [String: Any]) {
        guard WCSession.isSupported(), WCSession.default.activationState == .activated,
              let d = try? JSONSerialization.data(withJSONObject: o), let txt = String(data: d, encoding: .utf8) else { return }
        if WCSession.default.isReachable {
            WCSession.default.sendMessage(["m": txt], replyHandler: nil) { _ in WCSession.default.transferUserInfo(["m": txt]) }
        } else {
            WCSession.default.transferUserInfo(["m": txt])
        }
    }

    private func leer(_ ctx: [String: Any]) {
        if let s = ctx["s"] as? String, let d = s.data(using: .utf8) { DispatchQueue.main.async { self.alRecibirDatos?(d) } }
        if let a = ctx["a"] as? String, let d = a.data(using: .utf8) { DispatchQueue.main.async { self.alRecibirVivo?(d) } }
    }

    func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
        leer(session.receivedApplicationContext)
        DispatchQueue.main.async { self.alCambiar?(session.isReachable) }
        enviar(["c": "hola"])
    }
    func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) { leer(applicationContext) }
    func session(_ session: WCSession, didReceiveMessage message: [String: Any]) { leer(message) }
    func sessionReachabilityDidChange(_ session: WCSession) {
        DispatchQueue.main.async { self.alCambiar?(session.isReachable) }
        if session.isReachable { enviar(["c": "hola"]) }
    }
}
