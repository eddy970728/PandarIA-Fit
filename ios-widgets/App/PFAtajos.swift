import Foundation
import UIKit
import AppIntents

// 1.14 · Atajos de voz (Siri y la app Atajos): «Empezar entreno en PandarIA Fit», «Añadir agua en PandarIA Fit», «Empezar ayuno en PandarIA Fit».

@available(iOS 16.0, *)
struct PFAtajoEntreno: AppIntent {
    static var title: LocalizedStringResource = "Empezar el entreno de hoy"
    static var description = IntentDescription("Abre PandarIA Fit y empieza la rutina que toca hoy.")
    static var openAppWhenRun: Bool = true
    @MainActor func perform() async throws -> some IntentResult {
        if let u = URL(string: "pandariafit://entreno") { await UIApplication.shared.open(u) }
        return .result()
    }
}
@available(iOS 16.0, *)
struct PFAtajoAgua: AppIntent {
    static var title: LocalizedStringResource = "Añadir un vaso de agua"
    static var description = IntentDescription("Suma tu vaso de siempre al agua de hoy.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let d = PFDatos.leer()
        let ml = d?.water?.v1?.ml ?? 250
        PFDatos.sumarAgua(ml: ml, nombre: d?.water?.v1?.n ?? "")
        await MainActor.run { NotificationCenter.default.post(name: .pfAccionVivo, object: "widgetAction") }
        let txt = d?.t("Sumados \(Int(ml)) ml de agua", "Added \(Int(ml)) ml of water", "Somados \(Int(ml)) ml de água") ?? "+\(Int(ml)) ml"
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}
@available(iOS 16.0, *)
struct PFAtajoAyuno: AppIntent {
    static var title: LocalizedStringResource = "Empezar ayuno"
    static var description = IntentDescription("Abre PandarIA Fit y empieza tu ayuno.")
    static var openAppWhenRun: Bool = true
    @MainActor func perform() async throws -> some IntentResult {
        if let u = URL(string: "pandariafit://ayuno/empezar") { await UIApplication.shared.open(u) }
        return .result()
    }
}

@available(iOS 16.0, *)
struct PFAtajos: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: PFAtajoEntreno(), phrases: ["Empezar entreno en \(.applicationName)", "Start workout in \(.applicationName)", "Começar treino no \(.applicationName)"])
        AppShortcut(intent: PFAtajoAgua(), phrases: ["Añadir agua en \(.applicationName)", "Add water in \(.applicationName)", "Adicionar água no \(.applicationName)"])
        AppShortcut(intent: PFAtajoAyuno(), phrases: ["Empezar ayuno en \(.applicationName)", "Start fast in \(.applicationName)", "Começar jejum no \(.applicationName)"])
    }
}
