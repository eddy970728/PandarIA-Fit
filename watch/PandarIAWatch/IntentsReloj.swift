import Foundation
import AppIntents
import WidgetKit
import Security

// 1.14 · Botones del Smart Stack (watchOS 11) y atajos de voz del reloj (Siri en el Apple Watch).
// Este archivo va en la app del reloj y en su extensión de complicaciones (scripts/watch-target.rb; en la extensión con PF_EXT).
// En la app, el atajo actúa al momento. En la extensión (botón del widget), el toque se guarda en el llavero, la complicación
// cambia al instante y la app del reloj lo manda al iPhone en cuanto se abre o vuelve a primer plano.
// 2.0 (Eddy, 24 dic) · Los botones son AudioPlaybackIntent: así watchOS los ejecuta en la app del reloj, en segundo plano y sin abrirla, y lo
// tocado sale hacia el iPhone en el momento. Si el sistema los ejecuta en la extensión, sigue el camino del llavero.

enum PendientesReloj {
    static let servicio = "pandaria.pendientes"
    private static var base: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: servicio, kSecAttrAccount as String: "pend", kSecAttrAccessGroup as String: LlaveroComplicaciones.grupo]
    }
    static func leer() -> [[String: Any]] {
        var q = base; q[kSecReturnData as String] = true; q[kSecMatchLimit as String] = kSecMatchLimitOne
        var r: CFTypeRef?
        guard SecItemCopyMatching(q as CFDictionary, &r) == errSecSuccess, let d = r as? Data, let L = try? JSONSerialization.jsonObject(with: d) as? [[String: Any]] else { return [] }
        return L
    }
    static func guardar(_ L: [[String: Any]]) {
        guard let d = try? JSONSerialization.data(withJSONObject: L) else { return }
        let cambios: [String: Any] = [kSecValueData as String: d, kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock]
        if SecItemUpdate(base as CFDictionary, cambios as CFDictionary) == errSecItemNotFound {
            var nuevo = base; cambios.forEach { nuevo[$0.key] = $0.value }
            SecItemAdd(nuevo as CFDictionary, nil)
        }
    }
    static func anotar(_ tipo: String, ml: Double = 0) {
        var L = leer(); L.append(["tipo": tipo, "ml": ml, "t": Date().timeIntervalSince1970]); guardar(L)
    }
    static func vaciar() -> [[String: Any]] { let L = leer(); if !L.isEmpty { guardar([]) }; return L }
}

private func ttR(_ es: String, _ en: String, _ pt: String) -> String { let i = DatosComplicacion.idiomaSistema; return i == "en" ? en : (i == "pt" ? pt : es) }

@available(watchOS 10.0, *)
struct RelojAguaIntent: AudioPlaybackIntent {
    static var title: LocalizedStringResource = "Añadir agua"
    static var description = IntentDescription("Suma tu vaso de siempre al agua de hoy.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        #if PF_EXT
        var d = LlaveroComplicaciones.leer() ?? DatosComplicacion()
        let ml = d.vasoML ?? 250
        PendientesReloj.anotar("agua", ml: ml)
        d = d.para(Date()); d.aguaML += ml; d.fecha = Date().timeIntervalSince1970
        LlaveroComplicaciones.guardar(d)
        WidgetCenter.shared.reloadAllTimelines()
        return .result(dialog: IntentDialog(stringLiteral: "+\(Int(ml)) ml"))
        #else
        let ml: Double = await MainActor.run { let t = Tienda.compartida; aplicarPendientesReloj(t); let v = t.agua?.vaso.ml ?? 250; t.tomarAgua(v, nombre: t.agua?.vaso.n); return v }
        await darTiempo()
        return .result(dialog: IntentDialog(stringLiteral: ttR("Sumados \(Int(ml)) ml de agua", "Added \(Int(ml)) ml of water", "Somados \(Int(ml)) ml de água")))
        #endif
    }
}

@available(watchOS 10.0, *)
struct RelojAyunoIntent: AudioPlaybackIntent {
    static var title: LocalizedStringResource = "Empezar ayuno"
    static var description = IntentDescription("Empieza tu ayuno con tu plan.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        #if PF_EXT
        var d = LlaveroComplicaciones.leer() ?? DatosComplicacion()
        if d.ayunoInicio == nil {
            PendientesReloj.anotar("ayuno")
            d.ayunoInicio = Date().timeIntervalSince1970; d.fecha = Date().timeIntervalSince1970
            LlaveroComplicaciones.guardar(d)
            WidgetCenter.shared.reloadAllTimelines()
        }
        return .result(dialog: IntentDialog(stringLiteral: ttR("Ayuno empezado", "Fast started", "Jejum iniciado")))
        #else
        let ok: Bool = await MainActor.run { let t = Tienda.compartida; aplicarPendientesReloj(t); let antes = t.ayunoInicio == nil; t.empezarAyuno(); return antes && t.ayunoInicio != nil }
        await darTiempo()
        return .result(dialog: IntentDialog(stringLiteral: ok ? ttR("Ayuno empezado", "Fast started", "Jejum iniciado") : ttR("Abre el ayuno en el iPhone para configurarlo", "Open fasting on your iPhone to set it up", "Abra o jejum no iPhone para configurá-lo")))
        #endif
    }
}

#if !PF_EXT
@available(watchOS 10.0, *)
struct RelojEntrenoIntent: AppIntent {
    static var title: LocalizedStringResource = "Empezar el entreno de hoy"
    static var description = IntentDescription("Abre PandarIA Fit en el reloj, en tu entreno de hoy.")
    static var openAppWhenRun: Bool = true
    func perform() async throws -> some IntentResult {
        await MainActor.run { if let u = URL(string: "pandaria://entreno") { Tienda.compartida.abrir(u) } }
        return .result()
    }
}

@available(watchOS 10.0, *)
struct RelojAtajos: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: RelojAguaIntent(), phrases: ["Añadir agua en \(.applicationName)", "Add water in \(.applicationName)", "Adicionar água no \(.applicationName)"])
        AppShortcut(intent: RelojAyunoIntent(), phrases: ["Empezar ayuno en \(.applicationName)", "Start fast in \(.applicationName)", "Começar jejum no \(.applicationName)"])
        AppShortcut(intent: RelojEntrenoIntent(), phrases: ["Empezar entreno en \(.applicationName)", "Start workout in \(.applicationName)", "Começar treino no \(.applicationName)"])
    }
}

/// Con la app recién despertada en segundo plano: espera a que la conexión se active (2 s como mucho), manda lo que falte y
/// pone la complicación al día antes de que watchOS la vuelva a dormir
@MainActor func darTiempo() async {
    let t = Tienda.compartida
    for _ in 0..<10 where !t.conexion.activa { try? await Task.sleep(nanoseconds: 200_000_000) }
    t.conexion.repetir()
    t.forzarComplicacion = true; t.actualizarComplicaciones()
    try? await Task.sleep(nanoseconds: 600_000_000)
}

/// Al abrir la app del reloj: manda al iPhone lo que se tocó en el Smart Stack con la app cerrada, con la hora en que se tocó
@MainActor func aplicarPendientesReloj(_ t: Tienda) {
    for p in PendientesReloj.vaciar() {
        let cuando = (p["t"] as? Double).map { min(Date(), Date(timeIntervalSince1970: $0)) } ?? Date()
        switch p["tipo"] as? String {
        case "agua": t.tomarAgua((p["ml"] as? Double) ?? (t.agua?.vaso.ml ?? 250), nombre: t.agua?.vaso.n, t: cuando)
        case "ayuno": t.empezarAyuno(t: cuando)
        default: break
        }
    }
}
#endif
