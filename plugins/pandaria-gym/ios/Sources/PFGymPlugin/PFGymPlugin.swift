import Foundation
import UIKit
import CoreBluetooth
import Network
import CryptoKit
import Capacitor

// PandarIA Fit · 2.0 «En el gym»: radio del iPhone (Bluetooth y wifi local). Solo mueve paquetes ya hechos por www/gym.js: aquí no se lee ni se guarda nada.
// Mismos métodos, servicio y formato que en Android (nativo/gym-droid). Todo corre en una sola cola.
@objc(PFGymPlugin)
public class PFGymPlugin: CAPPlugin, CAPBridgedPlugin, CBCentralManagerDelegate, CBPeripheralDelegate, CBPeripheralManagerDelegate {
    public let identifier = "PFGymPlugin"
    public let jsName = "PFGym"
    public let pluginMethods: [CAPPluginMethod] = ["estado", "permiso", "empezar", "parar", "emitir", "ajustes", "cifrar", "descifrar"].map { CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise) }

    private let SRV = CBUUID(string: "7A1E5B0C-26D2-4C0E-9D55-50414E444131"), CAR = CBUUID(string: "7A1E5B0C-26D2-4C0E-9D55-50414E444132")
    private let TAM = 160, MAXC = 6
    private let q = DispatchQueue(label: "pf.gym")
    private var on = false, wifi = false
    private var cen: CBCentralManager?, per: CBPeripheralManager?, car: CBMutableCharacteristic?
    private final class Via { let id: String; var p: CBPeripheral?; var c: CBCharacteristic?; var s: CBCentral?; var w: NWConnection?; var lista = false; var cola: [Data] = []; var ocupada = false; var espera = false; init(_ i: String) { id = i } }
    private var vias: [String: Via] = [:], espera: [String: Date] = [:], sec = 0
    private var oye: NWListener?, bus: NWBrowser?, nombre = ""
    private var pendientes: [CAPPluginCall] = []

    private func perm() -> String {
        switch CBManager.authorization { case .allowedAlways: return "si"; case .notDetermined: return "preguntar"; default: return "no" }
    }
    private func est() -> [String: Any] {   // siempre dentro de q
        let b = vias.values.filter { $0.lista && $0.w == nil }.count, w = vias.values.filter { $0.lista && $0.w != nil }.count
        #if targetEnvironment(simulator)
        let hay = false
        #else
        let hay = true
        #endif
        return ["hay": hay, "permiso": perm(), "encendido": cen == nil ? true : (cen!.state == .poweredOn || cen!.state == .unknown || cen!.state == .resetting), "activo": on, "bt": b, "wifi": w]
    }
    private func cambia() { notifyListeners("estado", data: est()) }

    @objc func estado(_ call: CAPPluginCall) { q.async { call.resolve(self.est()) } }
    @objc func permiso(_ call: CAPPluginCall) {
        q.async {
            if self.perm() != "preguntar" { call.resolve(self.est()); return }
            self.pendientes.append(call)
            if self.cen == nil { self.cen = CBCentralManager(delegate: self, queue: self.q, options: [CBCentralManagerOptionShowPowerAlertKey: false]) }
        }
    }
    @objc func ajustes(_ call: CAPPluginCall) { DispatchQueue.main.async { if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }; call.resolve() } }
    @objc func empezar(_ call: CAPPluginCall) {
        let w = call.getBool("wifi") ?? true
        q.async {
            if !self.on { self.on = true; self.wifi = w; if self.perm() == "si" { self.prendeBt() }; if w { self.prendeWifi() }; self.vuelta += 1; self.repasa(self.vuelta) }
            call.resolve(self.est())
        }
    }
    @objc func parar(_ call: CAPPluginCall) { q.async { self.apaga(); call.resolve(self.est()) } }
    @objc func emitir(_ call: CAPPluginCall) {
        guard let b = Data(base64Encoded: call.getString("b") ?? ""), b.count >= 16, b.count <= TAM else { call.reject("tam"); return }
        let menos = call.getString("menos") ?? ""
        q.async { if self.on { for v in Array(self.vias.values) where v.lista && v.id != menos { if v.cola.count < 60 { v.cola.append(b) }; self.sigue(v) } } }
        call.resolve()
    }
    // AES-256-GCM del sistema (CryptoKit) para lo de amigos
    private func dat(_ c: CAPPluginCall, _ k: String) -> Data { return Data(base64Encoded: c.getString(k) ?? "") ?? Data() }
    @objc func cifrar(_ call: CAPPluginCall) {
        guard dat(call, "k").count == 32, let n = try? AES.GCM.Nonce(data: dat(call, "n")), let s = try? AES.GCM.seal(dat(call, "d"), using: SymmetricKey(data: dat(call, "k")), nonce: n, authenticating: dat(call, "a")) else { call.reject("aes"); return }
        call.resolve(["d": (s.ciphertext + s.tag).base64EncodedString()])
    }
    @objc func descifrar(_ call: CAPPluginCall) {
        let d = dat(call, "d")
        guard d.count > 16, dat(call, "k").count == 32, let n = try? AES.GCM.Nonce(data: dat(call, "n")), let b = try? AES.GCM.SealedBox(nonce: n, ciphertext: d.dropLast(16), tag: d.suffix(16)), let r = try? AES.GCM.open(b, using: SymmetricKey(data: dat(call, "k")), authenticating: dat(call, "a")) else { call.reject("aes"); return }
        call.resolve(["d": r.base64EncodedString()])
    }
    private func llega(_ de: String, _ b: Data) { if b.count >= 16 && b.count <= TAM { notifyListeners("paquete", data: ["b": b.base64EncodedString(), "de": de]) } }
    private func saca(_ id: String) { guard let v = vias.removeValue(forKey: id) else { return }; v.lista = false; if let p = v.p, cen?.state == .poweredOn { cen?.cancelPeripheralConnection(p) }; v.w?.cancel(); cambia() }

    private func sigue(_ v: Via) {
        while v.lista, let b = v.cola.first {
            if let w = v.w {
                if v.ocupada { return }
                v.cola.removeFirst(); v.ocupada = true
                w.send(content: Data([UInt8(b.count)]) + b, completion: .contentProcessed { [weak self] e in self?.q.async { v.ocupada = false; if e != nil { self?.saca(v.id) } else { self?.sigue(v) } } })
                return
            }
            if let p = v.p, let c = v.c {
                if !p.canSendWriteWithoutResponse && !v.espera {   // sigue en peripheralIsReady; pero a veces iOS dice que no hasta que se escribe la primera vez y nunca avisa: a los 0,6 s se escribe igual
                    v.espera = true
                    q.asyncAfter(deadline: .now() + 0.6) { [weak self] in if v.lista && !v.cola.isEmpty { self?.fuerza(v) } else { v.espera = false } }
                    return
                }
                if !p.canSendWriteWithoutResponse { return }
                v.cola.removeFirst(); if b.count <= p.maximumWriteValueLength(for: .withoutResponse) { p.writeValue(b, for: c, type: .withoutResponse) }
            } else if let s = v.s, let c = car, let m = per {
                if b.count > s.maximumUpdateValueLength { v.cola.removeFirst(); continue }
                if !m.updateValue(b, for: c, onSubscribedCentrals: [s]) { return }   // sigue en peripheralManagerIsReady
                v.cola.removeFirst()
            } else { return }
        }
    }

    private func fuerza(_ v: Via) {
        v.espera = false
        guard let p = v.p, let c = v.c, p.state == .connected, !v.cola.isEmpty else { return }
        let b = v.cola.removeFirst(); if b.count <= p.maximumWriteValueLength(for: .withoutResponse) { p.writeValue(b, for: c, type: .withoutResponse) }
        sigue(v)
    }
    // Cada 25 s se vuelve a buscar por las dos radios: iOS avisa una sola vez de cada teléfono, y si esa conexión falla no lo repite.
    private var vuelta = 0
    private func repasa(_ n: Int) {
        q.asyncAfter(deadline: .now() + 25) { [weak self] in
            guard let s = self, s.on, s.vuelta == n else { return }
            if let c = s.cen, c.state == .poweredOn { c.stopScan(); s.busca() }
            if s.wifi { if s.oye == nil || s.bus == nil { s.apagaWifi(); s.prendeWifi() } else if let b = s.bus { s.llama(b.browseResults) } }
            s.repasa(n)
        }
    }

    // ---------- Bluetooth
    private func prendeBt() {
        if cen == nil { cen = CBCentralManager(delegate: self, queue: q, options: [CBCentralManagerOptionShowPowerAlertKey: false]) } else { busca() }
        if per == nil { per = CBPeripheralManager(delegate: self, queue: q, options: [CBPeripheralManagerOptionShowPowerAlertKey: false]) } else { anuncia() }
    }
    private func busca() { if on, let c = cen, c.state == .poweredOn { c.scanForPeripherals(withServices: [SRV], options: [CBCentralManagerScanOptionAllowDuplicatesKey: false]) } }
    private func anuncia() {
        guard on, let m = per, m.state == .poweredOn, car == nil else { return }
        let c = CBMutableCharacteristic(type: CAR, properties: [.notify, .writeWithoutResponse], value: nil, permissions: [.writeable]); car = c
        let s = CBMutableService(type: SRV, primary: true); s.characteristics = [c]; m.add(s)
        m.startAdvertising([CBAdvertisementDataServiceUUIDsKey: [SRV]])
    }
    public func centralManagerDidUpdateState(_ c: CBCentralManager) {
        if perm() != "preguntar" { let L = pendientes; pendientes = []; L.forEach { $0.resolve(est()) }; if on && per == nil && perm() == "si" { prendeBt() } }
        if c.state == .poweredOn { busca() } else { for v in Array(vias.values) where v.p != nil { saca(v.id) } }
        cambia()
    }
    public func centralManager(_ c: CBCentralManager, didDiscover p: CBPeripheral, advertisementData: [String: Any], rssi RSSI: NSNumber) {
        let id = "c" + p.identifier.uuidString
        if !on || vias[id] != nil || vias.values.filter({ $0.p != nil }).count >= MAXC { return }
        if let u = espera[id], Date().timeIntervalSince(u) < 20 { return }
        espera[id] = Date(); if espera.count > 300 { espera = [:] }
        let v = Via(id); v.p = p; vias[id] = v; p.delegate = self; c.connect(p)
        q.asyncAfter(deadline: .now() + 15) { [weak self] in if let s = self, let x = s.vias[id], x === v, !v.lista { s.saca(id) } }
    }
    public func centralManager(_ c: CBCentralManager, didConnect p: CBPeripheral) { p.discoverServices([SRV]) }
    private func rebusca() { q.asyncAfter(deadline: .now() + 21) { [weak self] in if let s = self, s.on, s.cen?.state == .poweredOn { s.cen?.stopScan(); s.busca() } } }   // sin duplicados, iOS no vuelve a avisar del mismo teléfono hasta reiniciar la búsqueda
    public func centralManager(_ c: CBCentralManager, didFailToConnect p: CBPeripheral, error: Error?) { saca("c" + p.identifier.uuidString); rebusca() }
    public func centralManager(_ c: CBCentralManager, didDisconnectPeripheral p: CBPeripheral, error: Error?) { saca("c" + p.identifier.uuidString); rebusca() }
    public func peripheral(_ p: CBPeripheral, didDiscoverServices error: Error?) { if let s = p.services?.first(where: { $0.uuid == SRV }) { p.discoverCharacteristics([CAR], for: s) } else { saca("c" + p.identifier.uuidString) } }
    public func peripheral(_ p: CBPeripheral, didDiscoverCharacteristicsFor s: CBService, error: Error?) {
        guard let v = vias["c" + p.identifier.uuidString], let c = s.characteristics?.first(where: { $0.uuid == CAR }) else { saca("c" + p.identifier.uuidString); return }
        v.c = c; p.setNotifyValue(true, for: c)
    }
    public func peripheral(_ p: CBPeripheral, didUpdateNotificationStateFor c: CBCharacteristic, error: Error?) { guard let v = vias["c" + p.identifier.uuidString] else { return }; if error != nil { saca(v.id) } else { v.lista = true; cambia(); sigue(v) } }
    public func peripheral(_ p: CBPeripheral, didUpdateValueFor c: CBCharacteristic, error: Error?) { if let b = c.value { llega("c" + p.identifier.uuidString, b) } }
    public func peripheralIsReady(toSendWriteWithoutResponse p: CBPeripheral) { if let v = vias["c" + p.identifier.uuidString] { sigue(v) } }
    public func peripheral(_ p: CBPeripheral, didModifyServices s: [CBService]) { saca("c" + p.identifier.uuidString); rebusca() }

    public func peripheralManagerDidUpdateState(_ m: CBPeripheralManager) { if m.state == .poweredOn { anuncia() } else { car = nil; for v in Array(vias.values) where v.s != nil { saca(v.id) } } }
    public func peripheralManager(_ m: CBPeripheralManager, central s: CBCentral, didSubscribeTo c: CBCharacteristic) { let id = "p" + s.identifier.uuidString; let v = vias[id] ?? Via(id); v.s = s; v.lista = true; vias[id] = v; m.setDesiredConnectionLatency(.medium, for: s); cambia(); sigue(v) }
    public func peripheralManager(_ m: CBPeripheralManager, central s: CBCentral, didUnsubscribeFrom c: CBCharacteristic) { saca("p" + s.identifier.uuidString) }
    public func peripheralManager(_ m: CBPeripheralManager, didReceiveWrite rs: [CBATTRequest]) { for r in rs { if r.characteristic.uuid == CAR, r.offset == 0, let b = r.value { llega("p" + r.central.identifier.uuidString, b) } } }
    public func peripheralManagerIsReady(toUpdateSubscribers m: CBPeripheralManager) { for v in Array(vias.values) where v.s != nil { sigue(v) } }

    // ---------- Wifi local, sin internet: se anuncian en la misma red con un nombre al azar
    private func param() -> NWParameters { let t = NWProtocolTCP.Options(); t.enableKeepalive = true; t.noDelay = true; t.connectionTimeout = 5; let p = NWParameters(tls: nil, tcp: t); p.prohibitedInterfaceTypes = [.cellular]; return p }
    private func prendeWifi() {
        nombre = (0..<6).map { _ in String(format: "%02x", UInt8.random(in: 0...255)) }.joined()
        if let l = try? NWListener(using: param()) {
            l.service = NWListener.Service(name: nombre, type: "_pandariagym._tcp"); oye = l
            l.newConnectionHandler = { [weak self] k in guard let s = self else { return }; if !s.on || s.vias.values.filter({ $0.w != nil }).count >= 12 { k.cancel(); return }; s.sec += 1; s.enchufa(k, "w\(s.sec)") }
            l.stateUpdateHandler = { [weak self, weak l] st in if case .failed = st, let s = self, let x = l, s.oye === x { x.cancel(); s.oye = nil } }
            l.start(queue: q)
        }
        let b = NWBrowser(for: .bonjour(type: "_pandariagym._tcp", domain: nil), using: param()); bus = b
        b.browseResultsChangedHandler = { [weak self] rs, _ in if let s = self, s.on { s.llama(rs) } }
        b.stateUpdateHandler = { [weak self, weak b] st in if case .failed = st, let s = self, let x = b, s.bus === x { x.cancel(); s.bus = nil } }
        b.start(queue: q)
    }
    private func llama(_ rs: Set<NWBrowser.Result>) { for r in rs { if case let .service(name, _, _, _) = r.endpoint, name > nombre, vias["w" + name] == nil { enchufa(NWConnection(to: r.endpoint, using: param()), "w" + name) } } }   // solo llama el de nombre menor
    private func apagaWifi() { bus?.cancel(); bus = nil; oye?.cancel(); oye = nil; for v in Array(vias.values) where v.w != nil { saca(v.id) } }
    private func enchufa(_ k: NWConnection, _ id: String) {
        let v = Via(id); v.w = k; vias[id] = v
        k.stateUpdateHandler = { [weak self] st in guard let s = self else { return }; switch st { case .ready: v.lista = true; s.cambia(); s.sigue(v); s.lee(v); case .failed, .cancelled: if let x = s.vias[id], x === v { s.saca(id) }; default: break } }
        k.start(queue: q)
        q.asyncAfter(deadline: .now() + 12) { [weak self] in if let s = self, let x = s.vias[id], x === v, !v.lista { s.saca(id) } }
    }
    private func lee(_ v: Via) {
        v.w?.receive(minimumIncompleteLength: 1, maximumLength: 1) { [weak self] d, _, fin, e in
            guard let s = self, let n = d?.first, e == nil, n >= 16, Int(n) <= s.TAM else { self?.saca(v.id); return }
            v.w?.receive(minimumIncompleteLength: Int(n), maximumLength: Int(n)) { b, _, _, e2 in guard let b = b, e2 == nil, b.count == Int(n) else { s.saca(v.id); return }; s.llega(v.id, b); s.lee(v) }
        }
    }
    private func apaga() {
        if !on { return }; on = false
        if cen?.state == .poweredOn { cen?.stopScan() }
        for v in Array(vias.values) { saca(v.id) }
        if let m = per { if m.state == .poweredOn { m.stopAdvertising(); m.removeAllServices() } }; car = nil; per = nil; espera = [:]
        bus?.cancel(); bus = nil; oye?.cancel(); oye = nil; cambia()
    }
}
