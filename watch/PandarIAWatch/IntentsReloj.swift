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
enum RelojBebidaVoz: String, AppEnum {
    case agua, cafe, te, infusion, leche, jugo, refresco
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Bebida"
    static var caseDisplayRepresentations: [RelojBebidaVoz: DisplayRepresentation] = [.agua: "otro vaso de agua", .cafe: "un café", .te: "un té", .infusion: "una infusión", .leche: "un vaso de leche", .jugo: "un jugo de naranja", .refresco: "un refresco"]
}
@available(watchOS 10.0, *)
struct RelojAguaIntent: AudioPlaybackIntent {
    static var title: LocalizedStringResource = "Añadir agua"
    static var description = IntentDescription("Suma tu vaso de siempre al agua de hoy, o apunta un café, un té u otra bebida.")
    @Parameter(title: "Bebida", default: .agua) var bebida: RelojBebidaVoz
    static var parameterSummary: some ParameterSummary { Summary("Añadir \(\.$bebida)") }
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
        if bebida != .agua {   // 25 dic · otra bebida (Premium en el reloj): la apunta el iPhone en su diario
            let b = bebida.rawValue
            let txt: String = await MainActor.run {
                let t = Tienda.compartida; guard t.premium else { return vozPremium() }
                t.anotarBebidaVoz(b); return t.voz?.beb?[b]?.t ?? L("Apuntado.", "Added.", "Anotado.")
            }
            await darTiempo()
            return .result(dialog: IntentDialog(stringLiteral: txt))
        }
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

// ---------- 2.0 (Eddy, 24 dic) · Las 10 acciones de los asistentes, en el reloj ----------
private func clave(_ d: Date) -> String { let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"; return f.string(from: d) }
private func duracionR(_ s: Double) -> String {
    let m = max(0, Int(s / 60)), h = m / 60, r = m % 60
    let hs = h == 1 ? L("1 hora", "1 hour", "1 hora") : "\(h) " + L("horas", "hours", "horas"), ms = r == 1 ? L("1 minuto", "1 minute", "1 minuto") : "\(r) " + L("minutos", "minutes", "minutos")
    return h == 0 ? ms : (r == 0 ? hs : hs + L(" y ", " and ", " e ") + ms)
}
@MainActor private func vozPremium() -> String { L("Esto es de PandarIA Premium. Puedes verlo en el iPhone.", "This is part of PandarIA Premium. You can see it on your iPhone.", "Isso faz parte do PandarIA Premium. Você pode ver no iPhone.") }
@MainActor private func vozAgua(_ t: Tienda) -> String {
    guard let a = t.agua else { return L("Abre PandarIA en el iPhone una vez.", "Open PandarIA on your iPhone once.", "Abra o PandarIA no iPhone uma vez.") }
    let falta = a.meta - t.aguaML
    return L("Hoy llevas \(textoML(t.aguaML)) de \(textoML(a.meta)).", "Today you have had \(textoML(t.aguaML)) of \(textoML(a.meta)).", "Hoje você bebeu \(textoML(t.aguaML)) de \(textoML(a.meta)).") + (falta > 20 ? L(" Te faltan \(textoML(falta)).", " \(textoML(falta)) to go.", " Faltam \(textoML(falta)).") : L(" Meta cumplida.", " Goal reached.", " Meta cumprida."))
}
@MainActor private func vozAyuno(_ t: Tienda) -> String {
    guard let i = t.ayunoInicio else { return L("No tienes un ayuno en marcha.", "You do not have a fast running.", "Você não tem um jejum em andamento.") }
    let base = L("Llevas \(duracionR(Date().timeIntervalSince(i))) de ayuno.", "You have fasted for \(duracionR(Date().timeIntervalSince(i))).", "Você está em jejum há \(duracionR(Date().timeIntervalSince(i)))."), h = t.ayunoMetaH
    guard h > 0 else { return base }
    let fin = i.addingTimeInterval(h * 3600), hora = fin.formatted(date: .omitted, time: .shortened)
    return base + (fin > Date() ? L(" Terminas a las \(hora).", " You finish at \(hora).", " Termina às \(hora).") : L(" Ya cumpliste tu meta.", " You have reached your goal.", " Você já atingiu sua meta."))
}
@MainActor private func vozSemana(_ t: Tienda) -> String {
    var cal = Calendar(identifier: .gregorian); cal.firstWeekday = 2; cal.minimumDaysInFirstWeek = 4
    if let s = t.voz?.semana, let i = cal.dateInterval(of: .weekOfYear, for: Date()), t.voz?.lun == clave(i.start) { return s }
    return L("Esta semana todavía no has entrenado.", "You have not trained yet this week.", "Esta semana você ainda não treinou.")
}
@MainActor private func vozDeficit(_ t: Tienda) -> String {
    guard t.premium else { return vozPremium() }
    if let s = t.voz?.deficit, t.voz?.day == clave(Date()) { return s }
    return L("Hoy todavía no has apuntado comida.", "You have not logged any food today.", "Hoje você ainda não anotou comida.")
}

@MainActor private func vozHoy(_ t: Tienda) -> Bool { t.voz?.day == clave(Date()) }
@MainActor private func vozAbrir() -> String { L("Abre PandarIA en el iPhone un momento y vuelve a preguntarme.", "Open PandarIA on your iPhone for a moment and ask me again.", "Abra o PandarIA no iPhone um momento e pergunte de novo.") }
@MainActor private func vozUltimo(_ t: Tienda) -> String {
    guard let ms = t.voz?.ult?.t, let x = t.voz?.ult?.x else { return L("Todavía no tienes entrenos guardados.", "You have no saved workouts yet.", "Você ainda não tem treinos salvos.") }
    let c = Calendar.current, n = max(0, c.dateComponents([.day], from: c.startOfDay(for: Date(timeIntervalSince1970: ms / 1000)), to: c.startOfDay(for: Date())).day ?? 0)
    let cu = n == 0 ? L("hoy", "today", "hoje") : (n == 1 ? L("ayer", "yesterday", "ontem") : L("hace \(n) días", "\(n) days ago", "há \(n) dias"))
    return L("Tu último entreno fue \(cu): \(x).", "Your last workout was \(cu): \(x).", "Seu último treino foi \(cu): \(x).")
}

@available(watchOS 10.0, *)
enum RelojComidaVoz: String, AppEnum {
    case desayuno, almuerzo, merienda, cena
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Comida"
    static var caseDisplayRepresentations: [RelojComidaVoz: DisplayRepresentation] = [.desayuno: "mi desayuno", .almuerzo: "mi almuerzo", .merienda: "mi merienda", .cena: "mi cena"]
}
@available(watchOS 10.0, *)
enum RelojDatoVoz: String, AppEnum {
    case semana, deficit, agua, ayuno, proteina, recuperacion, puntos, entreno
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Dato"
    static var caseDisplayRepresentations: [RelojDatoVoz: DisplayRepresentation] = [.semana: "mi semana", .deficit: "mi déficit", .agua: "mi agua", .ayuno: "mi ayuno", .proteina: "mi proteína", .recuperacion: "mi recuperación", .puntos: "mis puntos", .entreno: "mi último entreno"]
}
@available(watchOS 10.0, *)
struct RelojVozComida: AppIntent {
    static var title: LocalizedStringResource = "Añadir mi comida de siempre"
    static var description = IntentDescription("Premium: apunta tu desayuno, almuerzo, merienda o cena de siempre.")
    @Parameter(title: "Comida") var comida: RelojComidaVoz
    static var parameterSummary: some ParameterSummary { Summary("Añadir \(\.$comida)") }
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let m = comida.rawValue
        let txt: String = await MainActor.run {
            let t = Tienda.compartida
            guard t.premium else { return vozPremium() }
            guard let c = t.voz?.comidas?[m] else { return L("Todavía no sé cuál es. Guárdala con ese nombre en el iPhone, en Nutrición.", "I do not know which one it is yet. Save it with that name on your iPhone, in Nutrition.", "Ainda não sei qual é. Salve com esse nome no iPhone, em Nutrição.") }
            t.anotarComidaVoz(m); return c.t ?? c.n ?? ""
        }
        await darTiempo()
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}
@available(watchOS 10.0, *)
struct RelojVozAgua: AppIntent {
    static var title: LocalizedStringResource = "Cuánta agua llevo"
    static var description = IntentDescription("Dice el agua de hoy y lo que falta para tu meta.")
    func perform() async throws -> some IntentResult & ProvidesDialog { .result(dialog: IntentDialog(stringLiteral: await MainActor.run { vozAgua(Tienda.compartida) })) }
}
@available(watchOS 10.0, *)
struct RelojVozAyuno: AppIntent {
    static var title: LocalizedStringResource = "Cuánto llevo de ayuno"
    static var description = IntentDescription("Dice cuánto llevas ayunando y a qué hora terminas.")
    func perform() async throws -> some IntentResult & ProvidesDialog { .result(dialog: IntentDialog(stringLiteral: await MainActor.run { vozAyuno(Tienda.compartida) })) }
}
@available(watchOS 10.0, *)
struct RelojVozAyunoFin: AppIntent {
    static var title: LocalizedStringResource = "Terminar ayuno"
    static var description = IntentDescription("Premium: termina el ayuno en marcha y lo guarda.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let txt: String = await MainActor.run {
            let t = Tienda.compartida
            guard let i = t.ayunoInicio else { return vozAyuno(t) }
            guard t.premium else { return L("Terminar el ayuno desde el reloj es Premium. Hazlo en el iPhone.", "Ending the fast on the watch is Premium. Do it on your iPhone.", "Terminar o jejum no relógio é Premium. Faça no iPhone.") }
            t.terminarAyuno(); let s = duracionR(Date().timeIntervalSince(i))
            return L("Ayuno terminado: \(s).", "Fast ended: \(s).", "Jejum terminado: \(s).")
        }
        await darTiempo()
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}
@available(watchOS 10.0, *)
struct RelojVozToca: AppIntent {
    static var title: LocalizedStringResource = "Qué me toca hoy"
    static var description = IntentDescription("Dice la rutina de hoy.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let txt: String = await MainActor.run {
            guard let r = Tienda.compartida.hoy else { return L("Hoy no tienes una rutina pendiente.", "You have no routine left for today.", "Você não tem uma rotina pendente hoje.") }
            return L("Hoy toca \(r.nombre): \(r.ejercicios.count) ejercicios, unos \(r.minutos) minutos.", "Today is \(r.nombre): \(r.ejercicios.count) exercises, about \(r.minutos) minutes.", "Hoje é \(r.nombre): \(r.ejercicios.count) exercícios, uns \(r.minutos) minutos.")
        }
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}
@available(watchOS 10.0, *)
struct RelojVozComer: AppIntent {
    static var title: LocalizedStringResource = "Qué me recomiendas comer"
    static var description = IntentDescription("Premium: una receta apta para ti para tu próxima comida.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let h = Calendar.current.component(.hour, from: Date()), m = h < 11 ? "desayuno" : (h < 15 ? "almuerzo" : (h < 19 ? "merienda" : "cena"))
        let txt: String = await MainActor.run {
            let t = Tienda.compartida
            guard t.premium else { return vozPremium() }
            if t.voz?.day == clave(Date()), let r = t.voz?.comer?[m] { return r + (t.voz?.resta ?? "") }
            return L("Abre las recetas en el iPhone y vuelve a preguntarme.", "Open the recipes on your iPhone and ask me again.", "Abra as receitas no iPhone e pergunte de novo.")
        }
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}
@available(watchOS 10.0, *)
struct RelojVozConsulta: AppIntent {
    static var title: LocalizedStringResource = "Cómo voy"
    static var description = IntentDescription("Dice cómo va tu semana, tu agua, tu ayuno, tus puntos o tu último entreno y, con Premium, tu déficit, tu proteína o tu recuperación.")
    @Parameter(title: "Dato", default: .semana) var dato: RelojDatoVoz
    static var parameterSummary: some ParameterSummary { Summary("Cómo va \(\.$dato)") }
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let q = dato
        let txt: String = await MainActor.run {
            let t = Tienda.compartida
            switch q { case .semana: return vozSemana(t); case .deficit: return vozDeficit(t); case .agua: return vozAgua(t); case .ayuno: return vozAyuno(t)
            case .proteina: return !t.premium ? vozPremium() : (vozHoy(t) ? t.voz?.prot : nil) ?? L("Hoy todavía no has apuntado comida.", "You have not logged any food today.", "Hoje você ainda não anotou comida.")
            case .recuperacion: return !t.premium ? vozPremium() : (vozHoy(t) ? t.voz?.recu : nil) ?? vozAbrir()
            case .puntos: return (vozHoy(t) ? t.voz?.puntos : nil) ?? vozAbrir()
            case .entreno: return vozUltimo(t) }
        }
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}

@available(watchOS 10.0, *)
struct RelojAtajos: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        // @frases (scripts/frases-siri.mjs)
        AppShortcut(intent: RelojVozComida(), phrases: [
            "Añade \(\.$comida) en \(.applicationName)",
            "Añadir \(\.$comida) en \(.applicationName)",
            "Apunta \(\.$comida) en \(.applicationName)",
            "Registra \(\.$comida) en \(.applicationName)",
            "Suma \(\.$comida) en \(.applicationName)",
            "Añade mi comida en \(.applicationName)"
        ], shortTitle: "Añadir comida", systemImageName: "fork.knife")
        AppShortcut(intent: RelojAguaIntent(), phrases: [
            "Añadir agua en \(.applicationName)",
            "Añade agua en \(.applicationName)",
            "Sumar un vaso de agua en \(.applicationName)",
            "Apunta un vaso de agua en \(.applicationName)",
            "Bebí agua en \(.applicationName)",
            "Registra agua en \(.applicationName)",
            "Añade \(\.$bebida) en \(.applicationName)",
            "Apunta \(\.$bebida) en \(.applicationName)",
            "Tomé \(\.$bebida) en \(.applicationName)",
            "Bebí \(\.$bebida) en \(.applicationName)"
        ], shortTitle: "Añadir agua", systemImageName: "drop.fill")
        AppShortcut(intent: RelojVozAgua(), phrases: [
            "Cuánta agua llevo en \(.applicationName)",
            "Cuánta agua llevo hoy en \(.applicationName)",
            "Cuánta agua he bebido en \(.applicationName)",
            "Cuánta agua me falta en \(.applicationName)",
            "Dime mi agua de hoy en \(.applicationName)"
        ], shortTitle: "Cuánta agua llevo", systemImageName: "drop")
        AppShortcut(intent: RelojAyunoIntent(), phrases: [
            "Empezar ayuno en \(.applicationName)",
            "Empieza mi ayuno en \(.applicationName)",
            "Iniciar ayuno en \(.applicationName)",
            "Empezar a ayunar con \(.applicationName)",
            "Inicia mi ayuno en \(.applicationName)"
        ], shortTitle: "Empezar ayuno", systemImageName: "moon.fill")
        AppShortcut(intent: RelojVozAyunoFin(), phrases: [
            "Terminar ayuno en \(.applicationName)",
            "Termina mi ayuno en \(.applicationName)",
            "Acabar ayuno en \(.applicationName)",
            "Dejar de ayunar con \(.applicationName)",
            "Finalizar ayuno en \(.applicationName)"
        ], shortTitle: "Terminar ayuno", systemImageName: "stop.fill")
        AppShortcut(intent: RelojVozAyuno(), phrases: [
            "Cuánto llevo de ayuno en \(.applicationName)",
            "Cuánto llevo ayunando en \(.applicationName)",
            "Cuánto me falta de ayuno en \(.applicationName)",
            "Cuándo termina mi ayuno en \(.applicationName)",
            "Cuántas horas llevo de ayuno en \(.applicationName)"
        ], shortTitle: "Cuánto llevo de ayuno", systemImageName: "timer")
        AppShortcut(intent: RelojEntrenoIntent(), phrases: [
            "Empezar entreno en \(.applicationName)",
            "Empieza mi entreno en \(.applicationName)",
            "Empezar a entrenar con \(.applicationName)",
            "Vamos a entrenar con \(.applicationName)",
            "Iniciar entreno en \(.applicationName)"
        ], shortTitle: "Empezar entreno", systemImageName: "dumbbell.fill")
        AppShortcut(intent: RelojVozToca(), phrases: [
            "Qué me toca hoy en \(.applicationName)",
            "Qué entreno me toca en \(.applicationName)",
            "Qué toca entrenar hoy en \(.applicationName)",
            "Cuál es mi rutina de hoy en \(.applicationName)",
            "Dime mi entreno de hoy en \(.applicationName)"
        ], shortTitle: "Qué me toca hoy", systemImageName: "calendar")
        AppShortcut(intent: RelojVozComer(), phrases: [
            "Qué me recomiendas comer en \(.applicationName)",
            "Qué tengo recomendado de comer en \(.applicationName)",
            "Qué como hoy con \(.applicationName)",
            "Qué puedo comer en \(.applicationName)",
            "Recomiéndame una comida en \(.applicationName)",
            "Qué ceno hoy con \(.applicationName)"
        ], shortTitle: "Qué comer", systemImageName: "leaf.fill")
        AppShortcut(intent: RelojVozConsulta(), phrases: [
            "Cómo va \(\.$dato) en \(.applicationName)",
            "Muéstrame cómo va \(\.$dato) en \(.applicationName)",
            "Dime cómo va \(\.$dato) en \(.applicationName)",
            "Cómo llevo \(\.$dato) en \(.applicationName)",
            "Cómo voy en \(.applicationName)",
            "Dime \(\.$dato) en \(.applicationName)",
            "Cuál fue \(\.$dato) en \(.applicationName)",
            "Cuánto me falta de \(\.$dato) en \(.applicationName)"
        ], shortTitle: "Cómo voy", systemImageName: "chart.bar.fill")
        // @fin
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
