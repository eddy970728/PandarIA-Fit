import Foundation
import UIKit
import CoreBluetooth
import Network
import CryptoKit
import UserNotifications
import Capacitor

// PandarIA Fit · 2.0 «En el gym»: radio del iPhone (Bluetooth y wifi local). Solo mueve paquetes ya hechos por www/gym.js: aquí no se lee ni se guarda nada.
// Mismos métodos, servicio y formato que en Android (nativo/gym-droid). Todo corre en una sola cola.
@objc(PFGymPlugin)
public class PFGymPlugin: CAPPlugin, CAPBridgedPlugin, CBCentralManagerDelegate, CBPeripheralDelegate, CBPeripheralManagerDelegate {
    public let identifier = "PFGymPlugin"
    public let jsName = "PFGym"
    public let pluginMethods: [CAPPluginMethod] = ["estado", "permiso", "empezar", "parar", "emitir", "ajustes", "cifrar", "cifrarLote", "descifrar", "fondo", "dormir", "despertar"].map { CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise) }

    private let SRV = CBUUID(string: "7A1E5B0C-26D2-4C0E-9D55-50414E444131"), CAR = CBUUID(string: "7A1E5B0C-26D2-4C0E-9D55-50414E444132")
    private let TAM = 160, MAXC = 6
    private let q = DispatchQueue(label: "pf.gym")
    private var on = false, wifi = false
    private var cen: CBCentralManager?, per: CBPeripheralManager?, car: CBMutableCharacteristic?
    private final class Via { let id: String; var p: CBPeripheral?; var c: CBCharacteristic?; var s: CBCentral?; var w: NWConnection?; var lista = false; var cola: [Data] = []; var ocupada = false; var espera = false; var rx = Date(); var late = false; init(_ i: String) { id = i } }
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
            if !self.on { self.on = true; self.wifi = w; if self.perm() == "si" { self.prendeBt() }; if w { self.prendeWifi() }; self.vuelta += 1; self.repasa(self.vuelta); self.bucle(self.vuelta) }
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
    // muchos de una vez: [clave, nonce, datos, cabecera] en base64
    @objc func cifrarLote(_ call: CAPPluginCall) {
        let L = (call.getArray("l") ?? []).compactMap { $0 as? [String] }
        DispatchQueue.global(qos: .userInitiated).async {
            let r: [String] = L.map { x in
                guard x.count == 4, let k = Data(base64Encoded: x[0]), k.count == 32, let n = Data(base64Encoded: x[1]).flatMap({ try? AES.GCM.Nonce(data: $0) }), let d = Data(base64Encoded: x[2]), let a = Data(base64Encoded: x[3]),
                      let s = try? AES.GCM.seal(d, using: SymmetricKey(data: k), nonce: n, authenticating: a) else { return "" }
                return (s.ciphertext + s.tag).base64EncodedString()
            }
            call.resolve(["d": r])
        }
    }
    @objc func descifrar(_ call: CAPPluginCall) {
        let d = dat(call, "d")
        guard d.count > 16, dat(call, "k").count == 32, let n = try? AES.GCM.Nonce(data: dat(call, "n")), let b = try? AES.GCM.SealedBox(nonce: n, ciphertext: d.dropLast(16), tag: d.suffix(16)), let r = try? AES.GCM.open(b, using: SymmetricKey(data: dat(call, "k")), authenticating: dat(call, "a")) else { call.reject("aes"); return }
        call.resolve(["d": r.base64EncodedString()])
    }
    private func llega(_ de: String, _ b: Data) {
        if let v = vias[de] { v.rx = Date(); if b.count == 1 { v.late = true } }
        if dormida { despierto() }
        guard b.count >= 16 && b.count <= TAM else { return }
        if dormida { recibeDormida(de, b) } else { notifyListeners("paquete", data: ["b": b.base64EncodedString(), "de": de]) }
    }

    // ---------- 27 dic (Eddy) · con la app minimizada o el iPhone bloqueado
    // La parte web duerme. iOS despierta a la app unos segundos cada vez que llega algo por Bluetooth: en ese rato se contesta con un toque de un byte, y ese toque despierta al otro.
    // Aquí solo se repiten latidos ya hechos, se reenvía lo de los demás, y se reconoce el aviso de un amigo para poner la notificación. Lo que llega se guarda en memoria hasta volver.
    private struct Amigo { let cod: String, mote: String, cif: SymmetricKey, m: Set<Data>, yo: [Data], lle: Bool; var vi: Double, acuse = Date.distantPast }
    private var nomol = false, llegaDesde = Double.greatestFiniteMagnitude, h0 = 0, ejMio = "", pedidos: [[String: Any]] = [], paso: [(t: Date, b: Data, de: String)] = [], esperan = Set<String>(), llegados: [String] = [], sueno = 0
    private var dormida = false, hasta = Date.distantFuture, latidos: [(t: Double, b: [Data])] = [], ultLatido = 0.0, amigos: [Amigo] = [], nombres: [String: String] = [:], textos: [String: String] = [:]
    private var vistos = Set<Data>(), ordenV: [Data] = [], guardados: [[String: String]] = [], avisos: [[String: Any]] = [], dados: [String: Date] = [:]
    private var tarea = UIBackgroundTaskIdentifier.invalid, tareaN = 0, ultTic = Date.distantPast
    @objc func fondo(_ call: CAPPluginCall) { call.resolve() }   // el aviso fijo es cosa de Android
    @objc func dormir(_ call: CAPPluginCall) {
        let lat: [(t: Double, b: [Data])] = (call.getArray("latidos") ?? []).compactMap { x in guard let o = x as? [String: Any], let t = (o["t"] as? NSNumber)?.doubleValue else { return nil }; return (t, ((o["b"] as? [String]) ?? []).compactMap { Data(base64Encoded: $0) }) }
        let am: [Amigo] = (call.getArray("amigos") ?? []).compactMap { x in guard let o = x as? [String: Any], let c = o["cod"] as? String, let k = (o["cif"] as? String).flatMap({ Data(base64Encoded: $0) }), k.count == 32 else { return nil }; return Amigo(cod: c, mote: o["mote"] as? String ?? "", cif: SymmetricKey(data: k), m: Set(((o["m"] as? [String]) ?? []).compactMap { Data(base64Encoded: $0) }), yo: ((o["yo"] as? [String]) ?? []).compactMap { Data(base64Encoded: $0) }, lle: o["lle"] as? Bool ?? false, vi: (o["vi"] as? NSNumber)?.doubleValue ?? 0) }
        let nm = call.getBool("nomol") ?? false, ld = call.getDouble("llegaDesde") ?? Double.greatestFiniteMagnitude, hh = call.getInt("h0") ?? 0, ej = call.getString("ej") ?? ""
        let ped: [(String, [Data])] = (call.getArray("ped") ?? []).compactMap { x in guard let o = x as? [String: Any], let c = o["cod"] as? String else { return nil }; return (c, ((o["b"] as? [String]) ?? []).prefix(10).compactMap { Data(base64Encoded: $0) }) }
        let nn = call.getObject("nombres")?.compactMapValues { $0 as? String }, tt = call.getObject("textos")?.compactMapValues { $0 as? String }, h = call.getDouble("hasta") ?? 0
        q.async {
            guard self.on else { call.resolve(self.est()); return }
            self.nomol = nm; self.llegaDesde = ld; self.h0 = hh; self.ejMio = ej; self.latidos = lat; self.ultLatido = 0; self.amigos = am; if let nn = nn { self.nombres = nn }; if let tt = tt { self.textos = tt }
            self.hasta = Date(timeIntervalSince1970: h / 1000); self.dormida = true; self.sueno += 1; self.esperan = []; self.despierto(); self.tic()
            for (c, L) in ped { self.insiste(c, L) }   // «Necesito tu ayuda» sin confirmar: se sigue insistiendo
            call.resolve(self.est())
        }
    }
    @objc func despertar(_ call: CAPPluginCall) {
        q.async {
            var r = self.est(); r["paquetes"] = self.guardados; r["avisos"] = self.avisos; r["pedidos"] = self.pedidos; r["llegados"] = self.llegados
            self.olvidaDormida(); call.resolve(r)
        }
    }
    private func olvidaDormida() { dormida = false; sueno += 1; esperan = []; llegados = []; paso = []; latidos = []; amigos = []; guardados = []; avisos = []; pedidos = []; vistos = []; ordenV = []; dados = [:]; hasta = .distantFuture }
    /// Unos segundos más de vida para contestar antes de que iOS duerma la app
    private func despierto() {
        tareaN += 1; let n = tareaN
        DispatchQueue.main.async {
            if self.tarea == .invalid { self.tarea = UIApplication.shared.beginBackgroundTask(withName: "gym") { self.sueltaTarea() } }
            DispatchQueue.main.asyncAfter(wallDeadline: .now() + 13) { self.q.async { if self.tareaN == n { DispatchQueue.main.async { self.sueltaTarea() } } } }
        }
    }
    private func sueltaTarea() { if tarea != .invalid { UIApplication.shared.endBackgroundTask(tarea); tarea = .invalid } }
    private func apunta(_ k: Data) -> Bool { if vistos.contains(k) { return false }; vistos.insert(k); ordenV.append(k); if ordenV.count > 600 { ordenV.prefix(200).forEach { vistos.remove($0) }; ordenV.removeFirst(200) }; return true }
    private func manda(_ b: Data, menos: String = "") { for v in Array(vias.values) where v.lista && v.id != menos { if v.cola.count < 60 { v.cola.append(b) }; sigue(v) } }
    /// Manda cada 2,4 s un paquete ya hecho hasta que el otro teléfono confirma
    private func insiste(_ cod: String, _ L: [Data]) {
        let n = sueno; esperan.insert(cod); if L.count > 5 { q.asyncAfter(wallDeadline: .now() + 10) { [weak self] in if let s = self, s.dormida, s.sueno == n, s.esperan.contains(cod) { s.despierto() } } }
        for (i, b) in L.enumerated() where b.count == 151 { q.asyncAfter(wallDeadline: .now() + 2.4 * Double(i)) { [weak self] in guard let s = self, s.on, s.dormida, s.sueno == n, s.esperan.contains(cod) else { return }; _ = s.apunta(Data(b.dropFirst(2))); s.manda(b) } }
    }
    /// Cierra un paquete para un amigo con la clave de esa pareja, igual que www/gym.js
    private func paquete(_ a: Amigo, _ tipo: UInt8, _ d: Data) -> Data? {
        let t = Int(Date().timeIntervalSince1970), h = t / 3600 - h0; guard h >= 0, h < a.yo.count, a.yo[h].count == 8, d.count <= 106 else { return nil }
        var claro = Data(count: 112); claro[0] = tipo; for i in 0..<4 { claro[1 + i] = UInt8((t >> (24 - 8 * i)) & 255) }; claro[5] = UInt8(d.count); claro.replaceSubrange(6..<(6 + d.count), with: d)
        let nonce = AES.GCM.Nonce(), cab = Data([2]) + a.yo[h] + Data(nonce); guard let s = try? AES.GCM.seal(claro, using: a.cif, nonce: nonce, authenticating: cab) else { return nil }
        return Data([1, 7]) + cab + s.ciphertext + s.tag
    }
    private func recibeDormida(_ de: String, _ b0: Data) {
        let b = Data(b0), cuerpo = Data(b.dropFirst(2))
        guard b[0] == 1, apunta(cuerpo) else { return }
        if cuerpo.count == 149, cuerpo[0] == 2, let k = amigos.firstIndex(where: { $0.m.contains(cuerpo.subdata(in: 1..<9)) }) {
            let a = amigos[k]
            if let n = try? AES.GCM.Nonce(data: cuerpo.subdata(in: 9..<21)), let s = try? AES.GCM.SealedBox(nonce: n, ciphertext: cuerpo.subdata(in: 21..<133), tag: cuerpo.subdata(in: 133..<149)), let r = try? AES.GCM.open(s, using: a.cif, authenticating: cuerpo.subdata(in: 0..<21)), r.count == 112 {
                let c = Data(r), t = c.subdata(in: 1..<5).reduce(0.0) { $0 * 256 + Double($1) }
                if nomol && (c[0] == 2 || c[0] == 3) { return }   // «No molestar»
                // 28 dic (Eddy) · «llegó al gym»: un amigo que entrena cerca y al que no se veía desde hacía 3 horas. Mismas reglas que www/gimnasio.js
                if c[0] == 1, abs(Date().timeIntervalSince1970 - t) <= 180 {
                    let L = min(106, Int(c[5])), j = (try? JSONSerialization.jsonObject(with: c.subdata(in: 6..<(6 + L)))) as? [String: Any], ya = Date().timeIntervalSince1970 * 1000
                    if ((j?["d"] as? NSNumber)?.intValue ?? 0) > 0 {
                        let nuevo = ya - a.vi >= 3 * 3_600_000; amigos[k].vi = ya
                        if nuevo { avisos.append(["cod": a.cod, "tipo": "llego", "ej": "", "t": ya]); if avisos.count > 30 { avisos.removeFirst() }; if a.lle && !nomol && ya >= llegaDesde { avisa("llego", a.mote, "") } }
                    }
                }
                if c[0] == 8 { if abs(Date().timeIntervalSince1970 - t) <= 180, esperan.remove(a.cod) != nil { llegados.append(a.cod) }; return }
                if c[0] == 2, abs(Date().timeIntervalSince1970 - t) <= 180, Date().timeIntervalSince(a.acuse) >= 2 { amigos[k].acuse = Date(); if let p = paquete(a, 8, Data("{}".utf8)) { _ = apunta(Data(p.dropFirst(2))); manda(p) } }   // «me llegó»
                if let que = [2: "ayuda", 3: "fin", 4: "voy", 5: "no", 7: "dos"][Int(c[0])] {
                    if abs(Date().timeIntervalSince1970 - t) <= 180, Date().timeIntervalSince(dados[a.cod + que] ?? .distantPast) >= 110 {
                        dados[a.cod + que] = Date()
                        let L = min(106, Int(c[5])), j = (try? JSONSerialization.jsonObject(with: c.subdata(in: 6..<(6 + L)))) as? [String: Any], ej = j?["e"] as? String ?? ""
                        avisos.append(["cod": a.cod, "tipo": que, "ej": ej, "t": Date().timeIntervalSince1970 * 1000]); if avisos.count > 30 { avisos.removeFirst() }
                        avisa(que, a.mote, nombres[ej] ?? "")
                    }
                    return
                }
            }
            guarda(de, b); return
        }
        guarda(de, b)
        if b[1] > 0 && b[1] <= 7 { var r = b; r[1] = b[1] - 1; manda(r, menos: de); if b.count == 151 { paso.append((Date(), r, de)); if paso.count > 60 { paso.removeFirst() } } }
    }
    private func guarda(_ de: String, _ b: Data) { guardados.append(["b": b.base64EncodedString(), "de": de]); if guardados.count > 250 { guardados.removeFirst(50) } }
    private func avisa(_ que: String, _ mote: String, _ ej: String) {
        let txt = (que == "ayuda" && !ej.isEmpty ? textos["ayudaCon"] : textos[que]) ?? ""
        if txt.isEmpty { return }
        let c = UNMutableNotificationContent(); c.title = textos["titulo"] ?? "PandarIA Fit"; c.sound = .default
        c.body = txt.replacingOccurrences(of: "{e}", with: ej).replacingOccurrences(of: "{m}", with: mote)
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "pfgym-" + que + "-" + UUID().uuidString, content: c, trigger: nil))
    }
    /// 28 dic (Eddy) · pedir ayuda desde el Apple Watch con el iPhone dormido: el paquete se cierra aquí, con la clave de esa pareja, igual que en www/gym.js.
    override public func load() {
        NotificationCenter.default.addObserver(forName: Notification.Name("PFGymAyuda"), object: nil, queue: nil) { [weak self] n in let c = n.userInfo?["cod"] as? String ?? ""; self?.q.async { self?.pide(c) } }
    }
    private func pide(_ cod: String) {
        guard on, dormida else { return }   // despierta: lo hace la parte web, que recibe la misma orden
        despierto(); let t = Date().timeIntervalSince1970 * 1000
        var d = Data("{}".utf8); if !ejMio.isEmpty, let j = try? JSONSerialization.data(withJSONObject: ["e": String(ejMio.prefix(40))]), j.count <= 106 { d = j }
        for a in amigos where cod.isEmpty || a.cod == cod {
            if let u = pedidos.last(where: { $0["cod"] as? String == a.cod })?["t"] as? Double, t - u < 120_000 { continue }
            let L = (0..<9).compactMap { _ in paquete(a, 2, d) }; if L.isEmpty { continue }   // 20 s insistiendo, cada uno con su propio cifrado
            insiste(a.cod, L); pedidos.append(["cod": a.cod, "t": t]); if pedidos.count > 60 { pedidos.removeFirst() }
        }
    }
    // Cada 10 s: un toque a cada teléfono unido; el que lleva 75 s sin contestar ya no está aunque el sistema diga que sí, y se vuelve a buscar
    private func tic() {
        guard on else { return }
        let ya = Date(); if ya.timeIntervalSince(ultTic) < 4 { return }; ultTic = ya
        if dormida && ya > hasta { apaga(); return }
        for v in Array(vias.values) where v.lista && v.w == nil {
            if v.late && ya.timeIntervalSince(v.rx) > 75 { let p = v.p; saca(v.id); if p != nil { rebusca() }; continue }
            if v.cola.count < 5 { v.cola.append(Data([0])) }; sigue(v)
        }
        if dormida, let l = latidos.last(where: { $0.t <= ya.timeIntervalSince1970 }), l.t > ultLatido, ya.timeIntervalSince1970 - l.t < 170 { ultLatido = l.t; for b in l.b { _ = apunta(Data(b.dropFirst(2))); manda(b) } }
    }
    private func bucle(_ n: Int) { q.asyncAfter(wallDeadline: .now() + 10) { [weak self] in guard let s = self, s.on, s.vuelta == n else { return }; s.tic(); s.bucle(n) } }
    /// Se acaba de unir un teléfono con la app dormida: que nos vea ya, sin esperar al próximo minuto
    private func unido() { cambia(); if dormida { despierto(); let ya = Date(); for x in paso where ya.timeIntervalSince(x.t) < 60 { manda(x.b, menos: x.de) }; ultLatido = 0; ultTic = .distantPast; tic() } }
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
        q.asyncAfter(wallDeadline: .now() + 25) { [weak self] in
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
    public func centralManager(_ c: CBCentralManager, didConnect p: CBPeripheral) {
        let id = "c" + p.identifier.uuidString; vuelven[p.identifier] = nil
        if !on { c.cancelPeripheralConnection(p); return }
        if vias[id] == nil { let v = Via(id); v.p = p; vias[id] = v; p.delegate = self; q.asyncAfter(deadline: .now() + 15) { [weak self] in if let s = self, let x = s.vias[id], x === v, !v.lista { s.saca(id) } } }   // vuelve uno que se había perdido
        if dormida { despierto() }
        p.discoverServices([SRV])
    }
    // Los que se pierden al alejarse: se deja pedida la conexión, sin límite de tiempo, y iOS la hace sola cuando vuelven a estar al alcance, también con el iPhone bloqueado
    private var vuelven: [UUID: CBPeripheral] = [:]
    private func pideVuelta(_ p: CBPeripheral) {
        guard on, let c = cen, c.state == .poweredOn, vuelven.count < 4 else { return }
        vuelven[p.identifier] = p; espera["c" + p.identifier.uuidString] = nil; c.connect(p)
        q.asyncAfter(wallDeadline: .now() + 600) { [weak self] in guard let s = self, s.vuelven[p.identifier] === p else { return }; s.vuelven[p.identifier] = nil; if s.cen?.state == .poweredOn { s.cen?.cancelPeripheralConnection(p) } }
    }
    private func rebusca() { q.asyncAfter(deadline: .now() + 21) { [weak self] in if let s = self, s.on, s.cen?.state == .poweredOn { s.cen?.stopScan(); s.busca() } } }   // sin duplicados, iOS no vuelve a avisar del mismo teléfono hasta reiniciar la búsqueda
    public func centralManager(_ c: CBCentralManager, didFailToConnect p: CBPeripheral, error: Error?) { saca("c" + p.identifier.uuidString); rebusca() }
    public func centralManager(_ c: CBCentralManager, didDisconnectPeripheral p: CBPeripheral, error: Error?) { let id = "c" + p.identifier.uuidString, v = vias[id], bien = v?.lista ?? false; if dormida { despierto() }; if v != nil { v?.p = nil; saca(id) }; if bien && error != nil { pideVuelta(p) }; rebusca() }
    public func peripheral(_ p: CBPeripheral, didDiscoverServices error: Error?) { if let s = p.services?.first(where: { $0.uuid == SRV }) { p.discoverCharacteristics([CAR], for: s) } else { saca("c" + p.identifier.uuidString) } }
    public func peripheral(_ p: CBPeripheral, didDiscoverCharacteristicsFor s: CBService, error: Error?) {
        guard let v = vias["c" + p.identifier.uuidString], let c = s.characteristics?.first(where: { $0.uuid == CAR }) else { saca("c" + p.identifier.uuidString); return }
        v.c = c; p.setNotifyValue(true, for: c)
    }
    public func peripheral(_ p: CBPeripheral, didUpdateNotificationStateFor c: CBCharacteristic, error: Error?) { guard let v = vias["c" + p.identifier.uuidString] else { return }; if error != nil { saca(v.id) } else { v.lista = true; v.rx = Date(); unido(); sigue(v) } }
    public func peripheral(_ p: CBPeripheral, didUpdateValueFor c: CBCharacteristic, error: Error?) { if let b = c.value { llega("c" + p.identifier.uuidString, b) } }
    public func peripheralIsReady(toSendWriteWithoutResponse p: CBPeripheral) { if let v = vias["c" + p.identifier.uuidString] { sigue(v) } }
    public func peripheral(_ p: CBPeripheral, didModifyServices s: [CBService]) { saca("c" + p.identifier.uuidString); rebusca() }

    public func peripheralManagerDidUpdateState(_ m: CBPeripheralManager) { if m.state == .poweredOn { anuncia() } else { car = nil; for v in Array(vias.values) where v.s != nil { saca(v.id) } } }
    public func peripheralManager(_ m: CBPeripheralManager, central s: CBCentral, didSubscribeTo c: CBCharacteristic) { let id = "p" + s.identifier.uuidString; let v = vias[id] ?? Via(id); v.s = s; v.lista = true; vias[id] = v; v.rx = Date(); m.setDesiredConnectionLatency(.medium, for: s); unido(); sigue(v) }
    public func peripheralManager(_ m: CBPeripheralManager, central s: CBCentral, didUnsubscribeFrom c: CBCharacteristic) { saca("p" + s.identifier.uuidString) }
    public func peripheralManager(_ m: CBPeripheralManager, didReceiveWrite rs: [CBATTRequest]) { for r in rs { if r.characteristic.uuid == CAR, r.offset == 0, let b = r.value { let k = "p" + r.central.identifier.uuidString; if on, vias[k] == nil { let v = Via(k); v.s = r.central; v.lista = true; vias[k] = v; unido() }; llega("p" + r.central.identifier.uuidString, b) } } }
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
        if !on { return }; on = false; olvidaDormida()
        for p in vuelven.values where cen?.state == .poweredOn { cen?.cancelPeripheralConnection(p) }; vuelven = [:]
        if cen?.state == .poweredOn { cen?.stopScan() }
        for v in Array(vias.values) { saca(v.id) }
        if let m = per { if m.state == .poweredOn { m.stopAdvertising(); m.removeAllServices() } }; car = nil; per = nil; espera = [:]
        bus?.cancel(); bus = nil; oye?.cancel(); oye = nil; cambia()
    }
}
