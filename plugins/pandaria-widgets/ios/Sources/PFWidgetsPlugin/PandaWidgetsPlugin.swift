import Foundation
import UIKit
import Capacitor
import WidgetKit
#if canImport(ActivityKit)
import ActivityKit
#endif

/// 1.14 · Puente entre la app (native.js) y los widgets, Controles y actividades en vivo del iPhone.
/// Complemento propio de Capacitor (como PFWatch): en la 61 iba registrado a mano desde el proyecto y la app no llegaba a hablar con él.
/// Mismos métodos que el plugin de Android (setWidgetData, consumeWidgetActions, workout) para que native.js sea igual en los dos.
@objc(PandaWidgetsPlugin)
public class PandaWidgetsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PandaWidgetsPlugin"
    public let jsName = "PandaWidgets"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setWidgetData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "consumeWidgetActions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "workout", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "estado", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "copiaNube", returnType: CAPPluginReturnPromise)
    ]
    private var ultimoJSON = ""
    private var observador: NSObjectProtocol?

    override public func load() {
        observador = NotificationCenter.default.addObserver(forName: .pfAccionVivo, object: nil, queue: .main) { [weak self] n in
            guard let a = n.object as? String else { return }
            // 1.14 · la actividad cambia al momento; luego la app manda su estado real y lo corrige si hace falta
            PFVivoGestor.accion(a)
            self?.notifyListeners("nativeAction", data: ["action": a], retainUntilConsumed: true)
        }
    }
    deinit { if let o = observador { NotificationCenter.default.removeObserver(o) } }

    @objc func setWidgetData(_ call: CAPPluginCall) {
        let json = call.getString("json") ?? "{}"
        if json != ultimoJSON {
            ultimoJSON = json
            PFDatos.guardarJSON(json)
            WidgetCenter.shared.reloadAllTimelines()
            if let d = PFDatos.leer() { PFVivoGestor.ayuno(d) }
        }
        // 2.0 · ¿está puesto el widget «Receta del día»? (la app solo carga las recetas si hace falta)
        WidgetCenter.shared.getCurrentConfigurations { r in
            let hay = ((try? r.get()) ?? []).contains { $0.kind == "pandaria.receta" }
            call.resolve(["receta": hay, "voz": PFLlavero.leer("vozcomer") != nil])   // «voz»: alguna vez se le preguntó a Siri qué comer
        }
    }

    /// Diagnóstico (Ajustes › Widgets): ¿se puede guardar y leer en el llavero compartido? ¿iOS deja actividades en vivo?
    @objc func estado(_ call: CAPPluginCall) {
        var r: [String: Any] = ["ok": true, "ios": UIDevice.current.systemVersion]
        let prueba = "prueba-\(Int(Date().timeIntervalSince1970))".data(using: .utf8)!
        r["guardar"] = Int(PFLlavero.guardarEstado(prueba, cuenta: "prueba"))
        r["leer"] = PFLlavero.leer("prueba") == prueba
        r["datos"] = PFLlavero.leer("datos")?.count ?? 0
        r["widgets"] = PFDatos.leer() != nil
        #if canImport(ActivityKit)
        if #available(iOS 16.2, *) {
            r["vivoPermitido"] = ActivityAuthorizationInfo().areActivitiesEnabled
            r["vivoEntreno"] = Activity<PFEntrenoAtributos>.activities.count
            r["vivoAyuno"] = Activity<PFAyunoAtributos>.activities.count
            r["vivoError"] = PFVivoGestor.ultimoError
        } else { r["vivoPermitido"] = false }
        #endif
        call.resolve(r)
    }

    /// 2.0 · Marca (fuera = true) o desmarca carpetas y archivos para que la copia general del iPhone (iCloud) no se los lleve.
    /// Solo cambia esa marca: no mueve, no abre y no borra nada. «b»: L = Library, D = Documents. Lo que no existe se salta.
    @objc func copiaNube(_ call: CAPPluginCall) {
        let fuera = call.getBool("fuera") ?? false
        let rutas = call.getArray("rutas")?.compactMap { $0 as? [String: Any] } ?? []
        DispatchQueue.global(qos: .utility).async {
            let fm = FileManager.default
            var hechas = 0, fallos: [String] = []
            for r in rutas {
                guard let p = r["p"] as? String, !p.isEmpty, !p.contains(".."),
                      let base = fm.urls(for: (r["b"] as? String) == "D" ? .documentDirectory : .libraryDirectory, in: .userDomainMask).first else { continue }
                var u = base.appendingPathComponent(p)
                guard fm.fileExists(atPath: u.path) else { continue }
                var v = URLResourceValues()
                v.isExcludedFromBackup = fuera
                do { try u.setResourceValues(v); hechas += 1 } catch { fallos.append(p) }
            }
            call.resolve(["hechas": hechas, "fallos": fallos])
        }
    }

    @objc func consumeWidgetActions(_ call: CAPPluginCall) {
        call.resolve(["actions": PFDatos.vaciarPendientes()])
    }

    @objc func workout(_ call: CAPPluginCall) {
        PFVivoGestor.entreno(call.options as? [String: Any] ?? [:])
        call.resolve()
    }
}

/// Crea, actualiza y cierra las actividades en vivo (iOS 16.2 o más; en iOS 16 sin botones)
enum PFVivoGestor {
    static var ultimoError = ""
    static var ultimoEstado: [String: Any] = [:]

    /// Botón tocado en la actividad en vivo: la cambia ya, con lo que la app dejó preparado (st["vivo"]),
    /// aunque la app esté dormida y tarde en mandar su estado
    static func accion(_ a: String) {
        #if canImport(ActivityKit)
        guard #available(iOS 16.2, *), let act = Activity<PFEntrenoAtributos>.activities.first else { return }
        var e = act.content.state
        let vivo = ultimoEstado["vivo"] as? [String: Any] ?? [:]
        let ahora = Date().timeIntervalSince1970
        switch a {
        case "setdone" where e.tipo == "serie" && e.botonSerie:
            let seg = num(vivo["seg"]), sig = vivo["sig"] as? String ?? ""
            if seg > 0 {
                e.tipo = "descanso"; e.linea1 = vivo["titulo"] as? String ?? (e.t["rest"] ?? "Descanso"); e.linea2 = sig
                e.fin = ahora + seg; e.total = seg; e.botonSerie = (vivo["boton"] as? Bool) ?? !sig.isEmpty
            } else if !sig.isEmpty { e.linea1 = sig; e.botonSerie = (vivo["boton"] as? Bool) ?? true }
            else { e.linea1 = e.t["ongoing"] ?? ""; e.linea2 = ""; e.botonSerie = false }
        case "plus30" where e.tipo == "descanso":
            e.fin = max(e.fin, ahora) + 30; e.total += 30
        case "skip" where e.tipo == "descanso":
            let sig = vivo["sig"] as? String ?? e.linea2
            e.tipo = "serie"; e.fin = 0; e.total = 0
            e.linea1 = sig.isEmpty ? (e.t["ongoing"] ?? "") : sig; e.linea2 = sig.isEmpty ? "" : (vivo["label"] as? String ?? e.t["next"] ?? ""); e.botonSerie = !sig.isEmpty && ((vivo["boton"] as? Bool) ?? true)
        default: return
        }
        let c = ActivityContent(state: e, staleDate: caduca(e))
        Task { await act.update(c) }
        #endif
    }
    // 1.14 · el descanso «caduca» al acabar: la actividad pasa sola a la serie siguiente sin abrir la app
    @available(iOS 16.2, *)
    static func caduca(_ e: PFEntrenoAtributos.ContentState) -> Date? { e.tipo == "descanso" && e.fin > 0 ? Date(timeIntervalSince1970: e.fin) : nil }
    static func num(_ v: Any?) -> Double { (v as? NSNumber)?.doubleValue ?? (v as? Double) ?? 0 }

    static func entreno(_ st: [String: Any]) {
        #if canImport(ActivityKit)
        guard #available(iOS 16.2, *) else { return }
        let modo = st["mode"] as? String ?? "none"
        ultimoEstado = st
        let actuales = Activity<PFEntrenoAtributos>.activities
        if modo == "none" {
            for a in actuales { Task { await a.end(nil, dismissalPolicy: .immediate) } }
            return
        }
        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }
        let L = st["L"] as? [String: Any] ?? [:]
        func s(_ k: String, _ def: String) -> String { L[k] as? String ?? def }
        let t: [String: String] = ["rest": s("rest", "Descanso"), "done": s("done", "✓ Hecha"), "skip": s("skip", "Saltar"), "ongoing": s("ongoing", "Entreno en curso"), "paused": s("paused", "En pausa"), "next": s("next", "Siguiente")]
        var estado: PFEntrenoAtributos.ContentState
        let titulo = st["title"] as? String ?? "PandarIA Fit"
        if modo == "intervals", let iv = st["intervals"] as? [String: Any] {
            let fases = iv["phases"] as? [[String: Any]] ?? []
            let i = Int(num(iv["idx"]))
            let f = i < fases.count ? fases[i] : [:]
            let dur = num(f["dur"]), ini = num(iv["startAt"]) / 1000, pausa = (iv["paused"] as? Bool) ?? false
            estado = .init(tipo: "int", rutina: titulo, linea1: f["label"] as? String ?? "", linea2: f["sub"] as? String ?? "", inicio: num(iv["id"]) / 1000,
                           fin: pausa ? 0 : ini + dur, total: dur, pausa: pausa, botonSerie: false, t: t)
        } else {
            let rest = st["rest"] as? [String: Any], next = st["next"] as? [String: Any], vv = st["vivo"] as? [String: Any] ?? [:]
            let ahora = Date().timeIntervalSince1970
            let sigD = next?["text"] as? String ?? (vv["sig"] as? String ?? "")
            if let rest, num(rest["end"]) / 1000 > ahora {
                let kind = rest["kind"] as? String ?? "rest"
                estado = .init(tipo: kind == "set" ? "tiempo" : "descanso", rutina: titulo, linea1: rest["title"] as? String ?? "", linea2: kind == "set" ? (next?["text"] as? String ?? "") : sigD,
                               inicio: num(st["startedAt"]) / 1000, fin: num(rest["end"]) / 1000, total: num(rest["total"]), pausa: false,
                               botonSerie: kind != "set" && !sigD.isEmpty && ((vv["boton"] as? Bool) ?? true), t: t)
            } else {
                estado = .init(tipo: "serie", rutina: titulo, linea1: next?["text"] as? String ?? t["ongoing"]!, linea2: next != nil ? (next?["label"] as? String ?? "") : "",
                               inicio: num(st["startedAt"]) / 1000, fin: 0, total: 0, pausa: false, botonSerie: next != nil, t: t)
            }
        }
        let contenido = ActivityContent(state: estado, staleDate: caduca(estado))
        if let a = actuales.first {
            Task { await a.update(contenido) }
            for b in actuales.dropFirst() { Task { await b.end(nil, dismissalPolicy: .immediate) } }
        } else {
            do { _ = try Activity.request(attributes: PFEntrenoAtributos(nombre: titulo), content: contenido, pushType: nil); ultimoError = "" }
            catch { ultimoError = "entreno: " + error.localizedDescription }
        }
        #endif
    }

    static func ayuno(_ d: PFWidgetDatos) {
        #if canImport(ActivityKit)
        guard #available(iOS 16.2, *) else { return }
        let actuales = Activity<PFAyunoAtributos>.activities
        guard let ini = d.ayunoInicio else {
            for a in actuales { Task { await a.end(nil, dismissalPolicy: .immediate) } }
            return
        }
        let fases = d.fast?.phases ?? []
        let t = ["fast": d.t("Ayuno", "Fast", "Jejum"), "left": d.t("faltan", "left", "faltam"), "end": d.t("Terminar", "End", "Terminar"), "ends": d.t("Termina", "Ends", "Termina"), "done": d.t("¡Meta cumplida!", "Goal reached!", "Meta cumprida!")]
        let estado = PFAyunoAtributos.ContentState(inicio: ini.timeIntervalSince1970, metaH: d.ayunoMetaH, plan: d.fast?.plan ?? "", fases: fases.map { $0.h ?? 0 }, nombresFase: fases.map { $0.n ?? "" }, t: t)
        let contenido = ActivityContent(state: estado, staleDate: nil)
        if let a = actuales.first {
            if a.content.state != estado { Task { await a.update(contenido) } }
        } else if ActivityAuthorizationInfo().areActivitiesEnabled {
            do { _ = try Activity.request(attributes: PFAyunoAtributos(nombre: d.t("Ayuno", "Fast", "Jejum")), content: contenido, pushType: nil); ultimoError = "" }
            catch { ultimoError = "ayuno: " + error.localizedDescription }
        }
        #endif
    }
}
