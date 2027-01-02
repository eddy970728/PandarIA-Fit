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
    /// Solo si el iPhone está a mano, sin cola: para datos acumulados que se repiten solos
    func enviarSuelto(_ o: [String: Any]) {
        guard WCSession.isSupported(), WCSession.default.activationState == .activated, WCSession.default.isReachable,
              let d = try? JSONSerialization.data(withJSONObject: o), let txt = String(data: d, encoding: .utf8) else { return }
        WCSession.default.sendMessage(["m": txt], replyHandler: nil, errorHandler: { _ in })
    }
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

    // 2.0 (Eddy, 24 dic) · Órdenes que no se pueden perder (agua, comidas, ayuno, actividades): se guardan en el reloj y se repiten
    // hasta que el iPhone las confirma con su id. Repetirlas no duplica nada: el iPhone reconoce el id.
    private struct Salida: Codable { var id: String; var m: String; var t: Date; var intento: Date?; var entregada: Bool }
    private static let claveSalida = "colaOrdenes"
    private var salidas: [Salida] = (UserDefaults.standard.data(forKey: Conexion.claveSalida).flatMap { try? JSONDecoder().decode([Salida].self, from: $0) }) ?? [] {
        didSet { UserDefaults.standard.set(try? JSONEncoder().encode(salidas), forKey: Self.claveSalida) }
    }
    /// ¿Sigue esperando la confirmación del iPhone?
    func espera(_ id: String?) -> Bool { guard let id else { return false }; return salidas.contains { $0.id == id } }
    func enviarSegura(_ o0: [String: Any], t: Date = Date()) {
        var o = o0; o["t"] = t.timeIntervalSince1970
        guard let id = o["id"] as? String, let d = try? JSONSerialization.data(withJSONObject: o), let txt = String(data: d, encoding: .utf8) else { return }
        salidas = Array((salidas + [Salida(id: id, m: txt, t: t, intento: nil, entregada: false)]).suffix(200))
        repetir()
    }
    /// Manda lo que falta, en orden. Lo ya entregado se repite solo si pasa un minuto sin confirmarse.
    func repetir() {
        guard WCSession.isSupported(), WCSession.default.activationState == .activated, !salidas.isEmpty else { return }
        let ahora = Date(), s = WCSession.default
        var L = salidas.filter { ahora.timeIntervalSince($0.t) < 7 * 86400 }
        for i in L.indices {
            if let u = L[i].intento, ahora.timeIntervalSince(u) < (L[i].entregada ? 60 : 8) { continue }
            L[i].intento = ahora
            let id = L[i].id, txt = L[i].m
            if s.isReachable {
                s.sendMessage(["m": txt], replyHandler: { [weak self] _ in DispatchQueue.main.async { self?.entregada(id) } },
                              errorHandler: { [weak self] _ in DispatchQueue.main.async { self?.porCola(id, txt) } })
            } else { porColaYa(txt); L[i].entregada = true }
        }
        salidas = L
    }
    private func entregada(_ id: String) { if let i = salidas.firstIndex(where: { $0.id == id }) { salidas[i].entregada = true } }
    private func porCola(_ id: String, _ txt: String) { guard espera(id) else { return }; porColaYa(txt); entregada(id) }
    // la cola del sistema ya entrega sola cuando puede: no se mete dos veces lo mismo
    private func porColaYa(_ txt: String) {
        guard !WCSession.default.outstandingUserInfoTransfers.contains(where: { $0.userInfo["m"] as? String == txt }) else { return }
        WCSession.default.transferUserInfo(["m": txt])
    }
    /// iPhone con una versión anterior, que no confirma: basta con que la recibiera
    func soltarEntregadas() { if salidas.contains(where: { $0.entregada }) { salidas.removeAll { $0.entregada } } }
    func confirmadas(_ ids: [String]) { let x = Set(ids); if salidas.contains(where: { x.contains($0.id) }) { salidas.removeAll { x.contains($0.id) } } }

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
