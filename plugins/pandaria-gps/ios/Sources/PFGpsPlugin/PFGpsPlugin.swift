import Foundation
import UIKit
import CoreLocation
import CoreMotion
import UserNotifications
import Capacitor

// PandarIA Fit · Ronda 3 (26 dic 2026): salidas con GPS en el iPhone, también con la pantalla bloqueada.
// Solo mide mientras dura una salida que la persona empezó, con permiso «mientras se usa la app» y con el indicador azul de iOS a la vista.
// Cada punto se escribe en un archivo del teléfono en cuanto llega. Mismos métodos y mismas líneas que en Android. No sale nada del teléfono.
@objc(PFGpsPlugin)
public class PFGpsPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    public let identifier = "PFGpsPlugin"
    public let jsName = "PFGps"
    public let pluginMethods: [CAPPluginMethod] = ["estado", "permiso", "empezar", "volver", "pausar", "seguir", "texto", "leer", "parar", "borrar", "ajustes"].map { CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise) }

    private let d = UserDefaults.standard
    private var lm: CLLocationManager?
    private let alt = CMAltimeter()
    private let pod = CMPedometer()   // pasos y metros del propio iPhone: comprueban lo que dice el GPS
    private var pasos0 = 0, metros0 = 0.0   // lo ya contado antes de que el sistema cerrara la app
    private var pasosU = -1
    private var altura: Double?
    private var altura0: Double = 0
    private var f: FileHandle?
    private var viva = false
    private var n = 0   // línea del archivo
    private var pendiente: CAPPluginCall?

    // 27 dic · orden del Apple Watch (la pasa PFWatchPlugin): se cumple aquí aunque la parte web esté dormida; ella la lee luego del archivo
    override public func load() {
        NotificationCenter.default.addObserver(forName: Notification.Name("PFSalidaOrden"), object: nil, queue: .main) { [weak self] n in
            guard let s = self, let u = n.userInfo, s.viva, let id = u["sal"] as? String, id == "sal-\(Int64(s.d.double(forKey: "pfgps.ini")))" else { return }
            s.ponPausa(u["pausa"] as? Bool ?? true)
        }
        // línea «#W,hora ms,pasos,metros»: lo que mide el Apple Watch desde que empezó la salida, para comparar
        NotificationCenter.default.addObserver(forName: Notification.Name("PFSalidaReloj"), object: nil, queue: .main) { [weak self] n in
            guard let s = self, let u = n.userInfo, s.viva, !s.d.bool(forKey: "pfgps.pausa"), let id = u["sal"] as? String, id == "sal-\(Int64(s.d.double(forKey: "pfgps.ini")))",
                  let p = (u["n"] as? NSNumber)?.intValue, p >= 0 else { return }
            let h = (u["h"] as? NSNumber)?.doubleValue ?? Date().timeIntervalSince1970, m = (u["m"] as? NSNumber)?.doubleValue ?? 0
            s.escribir("#W,\(Int64(h * 1000)),\(p),\(s.num(m, 1))")
        }
    }
    // 2 ene 2027 (Eddy) · 5 minutos sin avanzar: un aviso «¿Terminaste?», también con el iPhone bloqueado (y de ahí pasa al reloj). Uno por parada.
    // Avanza si se aleja de donde estaba o si da pasos de verdad; en pausa a mano cuenta el tiempo de la pausa.
    private var ancla: CLLocation?
    private var anclaT = Date(), anclaPasos = 0, avisado = false
    private var reloj: Timer?
    private func avanza(_ l: CLLocation?) { if let l = l { ancla = l }; anclaT = Date(); anclaPasos = max(0, pasosU); avisado = false }
    private func miraSitio(_ l: CLLocation) {
        guard l.horizontalAccuracy <= 40 else { return }
        guard let a = ancla else { ancla = l; return }
        if l.distance(from: a) > max(30, 2 * l.horizontalAccuracy) { avanza(l) }
    }
    private func vigila() {
        guard viva, !avisado, Date().timeIntervalSince(anclaT) >= 300 else { return }
        avisado = true
        guard UIApplication.shared.applicationState != .active, let t = d.string(forKey: "pfgps.parT"), !t.isEmpty else { return }
        let c = UNMutableNotificationContent(); c.title = t; c.body = d.string(forKey: "pfgps.parX") ?? ""; c.sound = .default; c.threadIdentifier = "pf-salida"
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "pf-salida-parada", content: c, trigger: nil))
    }
    private func quitaAviso() { UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: ["pf-salida-parada"]) }
    private func ponPausa(_ p: Bool) { if d.bool(forKey: "pfgps.pausa") != p { d.set(p, forKey: "pfgps.pausa"); marca(p ? "P" : "S"); ancla = nil; avanza(nil) } }

    // fuera de la copia de iCloud: la ruta solo se copia si la persona lo activa en la app
    private var url: URL {
        var u = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
        u.appendPathComponent("salida.csv")
        return u
    }
    private func gestor() -> CLLocationManager {
        if let l = lm { return l }
        let l = CLLocationManager(); l.delegate = self
        l.desiredAccuracy = kCLLocationAccuracyBest; l.distanceFilter = kCLDistanceFilterNone; l.activityType = .fitness
        l.pausesLocationUpdatesAutomatically = false
        lm = l; return l
    }
    private func perm() -> String {
        let g = gestor()
        switch g.authorizationStatus {
        case .authorizedAlways, .authorizedWhenInUse: return g.accuracyAuthorization == .fullAccuracy ? "si" : "aprox"
        case .notDetermined: return "preguntar"
        default: return "no"
        }
    }
    private func est() -> [String: Any] {
        return ["hay": true, "permiso": perm(), "encendida": true, "viva": viva, "activa": d.bool(forKey: "pfgps.activa"), "pausa": d.bool(forKey: "pfgps.pausa"),
                "ini": d.double(forKey: "pfgps.ini"), "id": d.string(forKey: "pfgps.id") ?? ""]
    }
    private func ms() -> Int64 { return Int64(Date().timeIntervalSince1970 * 1000) }
    private func enMain(_ b: @escaping () -> Void) { if Thread.isMainThread { b() } else { DispatchQueue.main.async(execute: b) } }

    @objc func estado(_ call: CAPPluginCall) {
        enMain {
            var e = self.est()
            DispatchQueue.global().async { let on = CLLocationManager.locationServicesEnabled(); e["encendida"] = on; call.resolve(e) }
        }
    }
    @objc func permiso(_ call: CAPPluginCall) {
        enMain {
            let p = self.perm()
            if p == "preguntar" { self.pendiente = call; self.gestor().requestWhenInUseAuthorization(); return }
            if p == "aprox" { self.gestor().requestTemporaryFullAccuracyAuthorization(withPurposeKey: "Salida") { _ in self.enMain { call.resolve(self.est()) } }; return }
            call.resolve(self.est())
        }
    }
    public func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if manager.authorizationStatus != .notDetermined, let c = pendiente { pendiente = nil; c.resolve(est()) }
        if viva && perm() == "no" { marca("E") }
    }

    private func arrancar(nueva: Bool) {
        let u = url
        if nueva || !FileManager.default.fileExists(atPath: u.path) {
            // se puede escribir con el iPhone bloqueado (después del primer desbloqueo)
            FileManager.default.createFile(atPath: u.path, contents: nil, attributes: [.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication])
            var v = URLResourceValues(); v.isExcludedFromBackup = true; var w = u; try? w.setResourceValues(v)
        }
        f = try? FileHandle(forWritingTo: u); _ = try? f?.seekToEnd()
        viva = true; n = 0
        if !nueva { n = ((try? String(contentsOf: u, encoding: .utf8)) ?? "").split(separator: "\n", omittingEmptySubsequences: true).count; marca("R") }
        ancla = nil; avanza(nil); reloj?.invalidate(); reloj = Timer.scheduledTimer(withTimeInterval: 15, repeats: true) { [weak self] _ in self?.vigila() }
        let g = gestor()
        g.allowsBackgroundLocationUpdates = true
        g.showsBackgroundLocationIndicator = true
        g.startUpdatingLocation()
        cuentaPasos(nueva: nueva)
        if CMAltimeter.isRelativeAltitudeAvailable() {
            altura0 = nueva ? 0 : d.double(forKey: "pfgps.alt")
            alt.startRelativeAltitudeUpdates(to: .main) { [weak self] x, _ in guard let s = self, let x = x else { return }; let a = s.altura0 + x.relativeAltitude.doubleValue; s.altura = a; s.d.set(a, forKey: "pfgps.alt") }
        }
    }
    // línea «#T,hora ms,pasos,metros»: acumulado desde que empezó la salida
    private func cuentaPasos(nueva: Bool) {
        guard CMPedometer.isStepCountingAvailable() else { return }
        if nueva { pasos0 = 0; metros0 = 0 } else { pasos0 = d.integer(forKey: "pfgps.pasos"); metros0 = d.double(forKey: "pfgps.metros") }
        pasosU = -1
        pod.startUpdates(from: Date()) { [weak self] x, _ in
            guard let x = x else { return }
            DispatchQueue.main.async {
                guard let s = self, s.viva else { return }
                let p = s.pasos0 + x.numberOfSteps.intValue, m = s.metros0 + (x.distance?.doubleValue ?? 0)
                if p == s.pasosU { return }
                s.pasosU = p; if !s.d.bool(forKey: "pfgps.pausa"), p - s.anclaPasos >= 20 { s.avanza(nil) }
                s.d.set(p, forKey: "pfgps.pasos"); s.d.set(m, forKey: "pfgps.metros")
                s.escribir("#T,\(Int64(x.endDate.timeIntervalSince1970 * 1000)),\(p),\(s.num(m, 1))")
            }
        }
    }
    private func detener() {
        viva = false
        reloj?.invalidate(); reloj = nil; quitaAviso()
        pod.stopUpdates()
        lm?.stopUpdatingLocation(); lm?.allowsBackgroundLocationUpdates = false
        alt.stopRelativeAltitudeUpdates(); altura = nil
        try? f?.close(); f = nil
    }
    @objc func empezar(_ call: CAPPluginCall) {
        enMain {
            guard self.perm() == "si" else { call.reject("permiso"); return }
            if self.viva { self.detener() }
            self.d.set(true, forKey: "pfgps.activa"); self.d.set(false, forKey: "pfgps.pausa"); self.d.set(Double(self.ms()), forKey: "pfgps.ini")
            self.d.set(call.getString("id") ?? "", forKey: "pfgps.id")
            let tx = call.getObject("textos"); self.d.set(tx?["paradoT"] as? String ?? "", forKey: "pfgps.parT"); self.d.set(tx?["paradoX"] as? String ?? "", forKey: "pfgps.parX")
            for k in ["alt", "pasos", "metros"] { self.d.removeObject(forKey: "pfgps." + k) }
            self.arrancar(nueva: true); call.resolve(self.est())
        }
    }
    @objc func volver(_ call: CAPPluginCall) {
        enMain {
            guard self.d.bool(forKey: "pfgps.activa") else { call.reject("nada"); return }
            if !self.viva { guard self.perm() == "si" else { call.reject("permiso"); return }; self.arrancar(nueva: false) }
            call.resolve(self.est())
        }
    }
    @objc func pausar(_ call: CAPPluginCall) { enMain { self.ponPausa(true); call.resolve() } }
    @objc func seguir(_ call: CAPPluginCall) { enMain { self.ponPausa(false); call.resolve() } }
    @objc func texto(_ call: CAPPluginCall) { call.resolve() }
    @objc func leer(_ call: CAPPluginCall) {
        let desde = max(0, call.getInt("desde") ?? 0)
        enMain {
            let u = self.url
            DispatchQueue.global(qos: .userInitiated).async {
                let t = (try? String(contentsOf: u, encoding: .utf8)) ?? ""
                var L = t.split(separator: "\n", omittingEmptySubsequences: true).map(String.init)
                if !t.isEmpty && !t.hasSuffix("\n") && !L.isEmpty { L.removeLast() }
                let r = Array(L.dropFirst(desde).prefix(4000))
                call.resolve(["l": r, "n": desde + r.count, "mas": L.count > desde + r.count])
            }
        }
    }
    @objc func parar(_ call: CAPPluginCall) { enMain { self.d.set(false, forKey: "pfgps.activa"); self.detener(); call.resolve() } }
    @objc func borrar(_ call: CAPPluginCall) {
        enMain { if !self.viva { try? FileManager.default.removeItem(at: self.url); for k in ["activa", "pausa", "ini", "id", "alt", "pasos", "metros", "parT", "parX"] { self.d.removeObject(forKey: "pfgps." + k) } }; call.resolve() }
    }
    @objc func ajustes(_ call: CAPPluginCall) { enMain { if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }; call.resolve() } }

    // línea: hora ms, latitud, longitud, precisión, rapidez (−1 si no hay), altitud, precisión de la altitud, altura del barómetro
    public func locationManager(_ manager: CLLocationManager, didUpdateLocations L: [CLLocation]) {
        vigila()
        guard viva, !d.bool(forKey: "pfgps.pausa") else { return }
        for l in L where l.horizontalAccuracy >= 0 && abs(l.timestamp.timeIntervalSinceNow) < 10 {
            miraSitio(l)
            let v = l.speed >= 0 && !(l.speedAccuracy > 1.5) ? num(l.speed, 2) : "-1"
            let b = altura.map { num($0, 2) } ?? ""
            escribir("\(Int64(l.timestamp.timeIntervalSince1970 * 1000)),\(num(l.coordinate.latitude, 7)),\(num(l.coordinate.longitude, 7)),\(num(l.horizontalAccuracy, 1)),\(v),\(l.verticalAccuracy > 0 ? num(l.altitude, 1) : ""),\(l.verticalAccuracy > 0 ? num(l.verticalAccuracy, 1) : ""),\(b)")
        }
    }
    public func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) { if (error as? CLError)?.code == .denied { marca("E") } }
    private func num(_ x: Double, _ n: Int) -> String { return String(format: "%.\(n)f", locale: Locale(identifier: "en_US_POSIX"), x) }
    private func marca(_ m: String) { escribir("#\(m),\(ms())") }
    private func escribir(_ s: String) {
        guard let f = f, let x = (s + "\n").data(using: .utf8) else { return }
        do { try f.write(contentsOf: x) } catch { return }
        notifyListeners("punto", data: ["l": s, "i": n]); n += 1
    }
}
