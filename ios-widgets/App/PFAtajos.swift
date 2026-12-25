import Foundation
import UIKit
import AppIntents

// 1.14 · Atajos de voz (Siri y la app Atajos). 2.0 (Eddy, 24 dic) · las 10 acciones de los asistentes. Las respuestas las escribe la app (vozDatos en
// www/index.html); aquí solo se leen y se completa lo que cambia cada minuto (agua y ayuno). Siri con Apple Intelligence usa estas mismas acciones.
// Las frases salen de scripts/frases-siri.mjs: no se editan a mano.

private func datosVoz() -> PFWidgetDatos { (PFDatos.leer() ?? PFWidgetDatos()).para(Date()) }
/// Con «Contestar con el iPhone bloqueado» apagado, los datos solo se dicen con el iPhone desbloqueado
private func bloqueo(_ d: PFWidgetDatos) async -> String? {
    guard d.voz?.bloq == false else { return nil }
    let abierto = await MainActor.run { UIApplication.shared.isProtectedDataAvailable }
    return abierto ? nil : d.t("Desbloquea el iPhone y vuelve a preguntarme.", "Unlock your iPhone and ask me again.", "Desbloqueie o iPhone e pergunte de novo.")
}
private func premiumVoz(_ d: PFWidgetDatos) -> String { d.t("Esto es de PandarIA Premium. Puedes verlo en Ajustes, dentro de la app.", "This is part of PandarIA Premium. You can see it in Settings, inside the app.", "Isso faz parte do PandarIA Premium. Você pode ver em Ajustes, dentro do app.") }
private func avisarApp() async { await MainActor.run { NotificationCenter.default.post(name: .pfAccionVivo, object: "widgetAction") } }
private func duracion(_ s: Double, _ d: PFWidgetDatos) -> String {
    let m = max(0, Int(s / 60)), h = m / 60, r = m % 60
    let hs = h == 1 ? d.t("1 hora", "1 hour", "1 hora") : "\(h) " + d.t("horas", "hours", "horas"), ms = r == 1 ? d.t("1 minuto", "1 minute", "1 minuto") : "\(r) " + d.t("minutos", "minutes", "minutos")
    return h == 0 ? ms : (r == 0 ? hs : hs + d.t(" y ", " and ", " e ") + ms)
}
private func textoAgua(_ d: PFWidgetDatos) -> String {
    let falta = d.aguaMeta - d.aguaHoy, a = pfVolumen(d.aguaHoy, d), b = pfVolumen(d.aguaMeta, d)
    return d.t("Hoy llevas \(a) de \(b).", "Today you have had \(a) of \(b).", "Hoje você bebeu \(a) de \(b).") + (falta > 20 ? d.t(" Te faltan \(pfVolumen(falta, d)).", " \(pfVolumen(falta, d)) to go.", " Faltam \(pfVolumen(falta, d)).") : d.t(" Meta cumplida.", " Goal reached.", " Meta cumprida."))
}
private func textoAyuno(_ d: PFWidgetDatos) -> String {
    guard let i = d.ayunoInicio else { return d.t("No tienes un ayuno en marcha.", "You do not have a fast running.", "Você não tem um jejum em andamento.") }
    let s = Date().timeIntervalSince(i), fin = i.addingTimeInterval(d.ayunoMetaH * 3600)
    let base = d.t("Llevas \(duracion(s, d)) de ayuno.", "You have fasted for \(duracion(s, d)).", "Você está em jejum há \(duracion(s, d)).")
    guard d.ayunoMetaH > 0 else { return base }
    let hora = fin.formatted(date: .omitted, time: .shortened)
    return base + (fin > Date() ? d.t(" Terminas a las \(hora).", " You finish at \(hora).", " Termina às \(hora).") : d.t(" Ya cumpliste tu meta.", " You have reached your goal.", " Você já atingiu sua meta."))
}
private func textoSemana(_ d: PFWidgetDatos) -> String {
    var cal = Calendar(identifier: .gregorian); cal.firstWeekday = 2; cal.minimumDaysInFirstWeek = 4
    let lunes = cal.dateInterval(of: .weekOfYear, for: Date()).map { PFWidgetDatos.hoyClave($0.start) }
    if let s = d.voz?.semana, d.voz?.lun == lunes { return s }
    return d.t("Esta semana todavía no has entrenado.", "You have not trained yet this week.", "Esta semana você ainda não treinou.")
}
private func textoDeficit(_ d: PFWidgetDatos) -> String {
    guard d.premium else { return premiumVoz(d) }
    if let s = d.voz?.deficit, d.voz?.day == PFWidgetDatos.hoyClave() { return s }
    return d.t("Hoy todavía no has apuntado comida.", "You have not logged any food today.", "Hoje você ainda não anotou comida.")
}

private func hoyVoz(_ d: PFWidgetDatos) -> Bool { d.voz?.day == PFWidgetDatos.hoyClave() }
private func abrirVoz(_ d: PFWidgetDatos) -> String { d.t("Abre PandarIA un momento y vuelve a preguntarme.", "Open PandarIA for a moment and ask me again.", "Abra o PandarIA um momento e pergunte de novo.") }
private func textoDeficitVacio(_ d: PFWidgetDatos) -> String { d.t("Hoy todavía no has apuntado comida.", "You have not logged any food today.", "Hoje você ainda não anotou comida.") }
private func textoUltimo(_ d: PFWidgetDatos) -> String {
    guard let t = d.voz?.ult?.t, let x = d.voz?.ult?.x else { return d.t("Todavía no tienes entrenos guardados.", "You have no saved workouts yet.", "Você ainda não tem treinos salvos.") }
    let c = Calendar.current, n = max(0, c.dateComponents([.day], from: c.startOfDay(for: Date(timeIntervalSince1970: t / 1000)), to: c.startOfDay(for: Date())).day ?? 0)
    let cu = n == 0 ? d.t("hoy", "today", "hoje") : (n == 1 ? d.t("ayer", "yesterday", "ontem") : d.t("hace \(n) días", "\(n) days ago", "há \(n) dias"))
    return d.t("Tu último entreno fue \(cu): \(x).", "Your last workout was \(cu): \(x).", "Seu último treino foi \(cu): \(x).")
}

/// Litros u onzas, escrito para leerse en voz alta
func pfVolumen(_ ml: Double, _ d: PFWidgetDatos) -> String {
    let div = Double(d.L?["wDiv"] ?? "1000") ?? 1000, v = max(0, ml) / div
    if div < 1000 { return "\(Int(v.rounded())) " + d.t("onzas", "ounces", "onças") }
    if ml < 1000 { return "\(Int((ml / 10).rounded()) * 10) " + d.t("mililitros", "milliliters", "mililitros") }
    let n = String(format: "%.1f", v).replacingOccurrences(of: ".0", with: "").replacingOccurrences(of: ".", with: d.L?["dec"] ?? ",")
    return n + (n == "1" ? d.t(" litro", " liter", " litro") : d.t(" litros", " liters", " litros"))
}

// ---------- Lo que ya había ----------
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
enum PFBebidaVoz: String, AppEnum {
    case agua, cafe, te, infusion, leche, jugo, refresco
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Bebida"
    static var caseDisplayRepresentations: [PFBebidaVoz: DisplayRepresentation] = [.agua: "otro vaso de agua", .cafe: "un café", .te: "un té", .infusion: "una infusión", .leche: "un vaso de leche", .jugo: "un jugo de naranja", .refresco: "un refresco"]
}
@available(iOS 16.0, *)
struct PFAtajoAgua: AppIntent {
    static var title: LocalizedStringResource = "Añadir un vaso de agua"
    static var description = IntentDescription("Suma tu vaso de siempre al agua de hoy, o apunta un café, un té u otra bebida.")
    @Parameter(title: "Bebida", default: .agua) var bebida: PFBebidaVoz
    static var parameterSummary: some ParameterSummary { Summary("Añadir \(\.$bebida)") }
    func perform() async throws -> some IntentResult & ProvidesDialog {
        if bebida != .agua {   // 25 dic · otra bebida: va al diario y cuenta para el agua (la app la apunta con la hora en que se pidió)
            let d = datosVoz()
            PFDatos.anotar(["type": "bebida", "b": bebida.rawValue]); await avisarApp()
            return .result(dialog: IntentDialog(stringLiteral: d.voz?.beb?[bebida.rawValue]?.t ?? d.t("Apuntado.", "Added.", "Anotado.")))
        }
        let d = datosVoz(), ml = d.water?.v1?.ml ?? 250
        PFDatos.sumarAgua(ml: ml, nombre: d.water?.v1?.n ?? "")
        await avisarApp()
        let v = pfVolumen(ml, d)
        let txt = d.t("Sumados \(v) de agua.", "Added \(v) of water.", "Somados \(v) de água.")
        return .result(dialog: IntentDialog(stringLiteral: await bloqueo(d) == nil ? txt + " " + textoAgua(datosVoz()) : txt))
    }
}
@available(iOS 16.0, *)
struct PFAtajoAyuno: AppIntent {
    static var title: LocalizedStringResource = "Empezar ayuno"
    static var description = IntentDescription("Empieza tu ayuno con tu plan.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let d = datosVoz(), txt: String
        if d.ayunoActivo { txt = d.t("Ya tienes un ayuno en marcha.", "You already have a fast running.", "Você já tem um jejum em andamento.") + " " + textoAyuno(d) }
        else if d.fast?.canStart != true { txt = d.t("Abre Ayuno en PandarIA antes de empezar.", "Open Fasting in PandarIA before you start.", "Abra Jejum no PandarIA antes de começar.") }
        else if d.voz?.riesgo == true {   // 25 dic (Eddy): Siri lo decía y al abrir la app no salía nada. Ahora queda anotado y la app lo pregunta al abrirse
            PFDatos.anotar(["type": "fastAsk"]); await avisarApp()
            txt = d.t("PandarIA quiere comentarte algo antes de ayunar. Abre la app y te lo cuenta.", "PandarIA wants to tell you something before you fast. Open the app and it will tell you.", "O PandarIA quer te dizer algo antes do jejum. Abra o app e ele te conta.") }
        else { PFDatos.empezarAyuno(); await avisarApp(); txt = d.t("Ayuno empezado.", "Fast started.", "Jejum iniciado.") }
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}

// ---------- 2.0 · Las nuevas ----------
@available(iOS 16.0, *)
enum PFComidaVoz: String, AppEnum {
    case desayuno, almuerzo, merienda, cena
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Comida"
    static var caseDisplayRepresentations: [PFComidaVoz: DisplayRepresentation] = [.desayuno: "mi desayuno", .almuerzo: "mi almuerzo", .merienda: "mi merienda", .cena: "mi cena"]
}
@available(iOS 16.0, *)
enum PFDatoVoz: String, AppEnum {
    case semana, deficit, agua, ayuno, proteina, recuperacion, puntos, entreno
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Dato"
    static var caseDisplayRepresentations: [PFDatoVoz: DisplayRepresentation] = [.semana: "mi semana", .deficit: "mi déficit", .agua: "mi agua", .ayuno: "mi ayuno", .proteina: "mi proteína", .recuperacion: "mi recuperación", .puntos: "mis puntos", .entreno: "mi último entreno"]
}
@available(iOS 16.0, *)
struct PFVozComida: AppIntent {
    static var title: LocalizedStringResource = "Añadir mi comida de siempre"
    static var description = IntentDescription("Apunta tu desayuno, almuerzo, merienda o cena de siempre: la comida que guardaste con ese nombre o la que más repites.")
    @Parameter(title: "Comida") var comida: PFComidaVoz
    static var parameterSummary: some ParameterSummary { Summary("Añadir \(\.$comida)") }
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let d = datosVoz(), m = comida.rawValue, txt: String
        if let c = d.voz?.comidas?[m], PFDatos.anotarComida(m) { await avisarApp(); txt = await bloqueo(d) == nil ? (c.t ?? c.n ?? "") : d.t("Comida apuntada.", "Meal added.", "Refeição anotada.") }
        else { txt = d.t("Todavía no sé cuál es. Guárdala con ese nombre en Nutrición y la próxima vez la apunto.", "I do not know which one it is yet. Save it with that name in Nutrition and I will add it next time.", "Ainda não sei qual é. Salve com esse nome em Nutrição e da próxima vez eu anoto.") }
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}
@available(iOS 16.0, *)
struct PFVozAgua: AppIntent {
    static var title: LocalizedStringResource = "Cuánta agua llevo"
    static var description = IntentDescription("Dice el agua de hoy y lo que falta para tu meta.")
    func perform() async throws -> some IntentResult & ProvidesDialog { let d = datosVoz(), b = await bloqueo(d); return .result(dialog: IntentDialog(stringLiteral: b ?? textoAgua(d))) }
}
@available(iOS 16.0, *)
struct PFVozAyuno: AppIntent {
    static var title: LocalizedStringResource = "Cuánto llevo de ayuno"
    static var description = IntentDescription("Dice cuánto llevas ayunando y a qué hora terminas.")
    func perform() async throws -> some IntentResult & ProvidesDialog { let d = datosVoz(), b = await bloqueo(d); return .result(dialog: IntentDialog(stringLiteral: b ?? textoAyuno(d))) }
}
@available(iOS 16.0, *)
struct PFVozAyunoFin: AppIntent {
    static var title: LocalizedStringResource = "Terminar ayuno"
    static var description = IntentDescription("Termina el ayuno en marcha y lo guarda.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let d = datosVoz(), txt: String
        if let s = PFDatos.terminarAyuno() { await avisarApp(); txt = d.t("Ayuno terminado: \(duracion(s, d)).", "Fast ended: \(duracion(s, d)).", "Jejum terminado: \(duracion(s, d)).") }
        else { txt = textoAyuno(d) }
        return .result(dialog: IntentDialog(stringLiteral: txt))
    }
}
@available(iOS 16.0, *)
struct PFVozToca: AppIntent {
    static var title: LocalizedStringResource = "Qué me toca hoy"
    static var description = IntentDescription("Dice la rutina de hoy.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let d = datosVoz(), b = await bloqueo(d), t = d.today
        var txt = (t?.title ?? d.t("Abre PandarIA para ver tu rutina", "Open PandarIA to see your routine", "Abra o PandarIA para ver sua rotina"))
        if t?.done != true, t?.rid?.isEmpty == false { txt = d.t("Hoy toca \(txt)", "Today is \(txt)", "Hoje é \(txt)") }
        if let s = t?.sub, !s.isEmpty { txt += ". " + s.replacingOccurrences(of: "~", with: "").replacingOccurrences(of: " · ", with: ", ") }
        return .result(dialog: IntentDialog(stringLiteral: b ?? txt + "."))
    }
}
@available(iOS 16.0, *)
struct PFVozComer: AppIntent {
    static var title: LocalizedStringResource = "Qué me recomiendas comer"
    static var description = IntentDescription("Premium: una receta apta para ti para tu próxima comida y la proteína que te falta hoy.")
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let d = datosVoz(), b = await bloqueo(d), txt: String
        PFLlavero.guardar(Data([1]), cuenta: "vozcomer")   // desde ahora la app deja lista la recomendación de cada día
        let h = Calendar.current.component(.hour, from: Date()), m = h < 11 ? "desayuno" : (h < 15 ? "almuerzo" : (h < 19 ? "merienda" : "cena"))
        if !d.premium { txt = premiumVoz(d) }
        else if d.voz?.day == PFWidgetDatos.hoyClave(), let r = d.voz?.comer?[m] { txt = r + (d.voz?.resta ?? "") }
        else if let r = d.recetaDe(Date())?.n, !r.isEmpty { txt = d.t("Hoy te recomiendo \(r).", "Today I suggest \(r).", "Hoje eu sugiro \(r).") }
        else { txt = d.t("Abre PandarIA un momento para que prepare tus recetas de hoy y vuelve a preguntarme.", "Open PandarIA for a moment so it can prepare today’s recipes, then ask me again.", "Abra o PandarIA um momento para preparar suas receitas de hoje e pergunte de novo.") }
        return .result(dialog: IntentDialog(stringLiteral: b ?? txt))
    }
}
@available(iOS 16.0, *)
struct PFVozConsulta: AppIntent {
    static var title: LocalizedStringResource = "Cómo voy"
    static var description = IntentDescription("Dice cómo va tu semana, tu agua, tu ayuno, tus puntos o tu último entreno y, con Premium, tu déficit, tu proteína o tu recuperación.")
    @Parameter(title: "Dato", default: .semana) var dato: PFDatoVoz
    static var parameterSummary: some ParameterSummary { Summary("Cómo va \(\.$dato)") }
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let d = datosVoz(), b = await bloqueo(d), txt: String
        switch dato {
        case .semana: txt = textoSemana(d)
        case .deficit: txt = textoDeficit(d)
        case .agua: txt = textoAgua(d)
        case .ayuno: txt = textoAyuno(d)
        case .proteina: txt = !d.premium ? premiumVoz(d) : (hoyVoz(d) ? d.voz?.prot : nil) ?? textoDeficitVacio(d)
        case .recuperacion: txt = !d.premium ? premiumVoz(d) : (hoyVoz(d) ? d.voz?.recu : nil) ?? abrirVoz(d)
        case .puntos: txt = (hoyVoz(d) ? d.voz?.puntos : nil) ?? abrirVoz(d)
        case .entreno: txt = textoUltimo(d)
        }
        return .result(dialog: IntentDialog(stringLiteral: b ?? txt))
    }
}

@available(iOS 16.0, *)
struct PFAtajos: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        // @frases (scripts/frases-siri.mjs)
        AppShortcut(intent: PFVozComida(), phrases: [
            "Añade \(\.$comida) en \(.applicationName)",
            "Añadir \(\.$comida) en \(.applicationName)",
            "Apunta \(\.$comida) en \(.applicationName)",
            "Registra \(\.$comida) en \(.applicationName)",
            "Suma \(\.$comida) en \(.applicationName)",
            "Añade mi comida en \(.applicationName)"
        ], shortTitle: "Añadir comida", systemImageName: "fork.knife")
        AppShortcut(intent: PFAtajoAgua(), phrases: [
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
        AppShortcut(intent: PFVozAgua(), phrases: [
            "Cuánta agua llevo en \(.applicationName)",
            "Cuánta agua llevo hoy en \(.applicationName)",
            "Cuánta agua he bebido en \(.applicationName)",
            "Cuánta agua me falta en \(.applicationName)",
            "Dime mi agua de hoy en \(.applicationName)"
        ], shortTitle: "Cuánta agua llevo", systemImageName: "drop")
        AppShortcut(intent: PFAtajoAyuno(), phrases: [
            "Empezar ayuno en \(.applicationName)",
            "Empieza mi ayuno en \(.applicationName)",
            "Iniciar ayuno en \(.applicationName)",
            "Empezar a ayunar con \(.applicationName)",
            "Inicia mi ayuno en \(.applicationName)"
        ], shortTitle: "Empezar ayuno", systemImageName: "moon.fill")
        AppShortcut(intent: PFVozAyunoFin(), phrases: [
            "Terminar ayuno en \(.applicationName)",
            "Termina mi ayuno en \(.applicationName)",
            "Acabar ayuno en \(.applicationName)",
            "Dejar de ayunar con \(.applicationName)",
            "Finalizar ayuno en \(.applicationName)"
        ], shortTitle: "Terminar ayuno", systemImageName: "stop.fill")
        AppShortcut(intent: PFVozAyuno(), phrases: [
            "Cuánto llevo de ayuno en \(.applicationName)",
            "Cuánto llevo ayunando en \(.applicationName)",
            "Cuánto me falta de ayuno en \(.applicationName)",
            "Cuándo termina mi ayuno en \(.applicationName)",
            "Cuántas horas llevo de ayuno en \(.applicationName)"
        ], shortTitle: "Cuánto llevo de ayuno", systemImageName: "timer")
        AppShortcut(intent: PFAtajoEntreno(), phrases: [
            "Empezar entreno en \(.applicationName)",
            "Empieza mi entreno en \(.applicationName)",
            "Empezar a entrenar con \(.applicationName)",
            "Vamos a entrenar con \(.applicationName)",
            "Iniciar entreno en \(.applicationName)"
        ], shortTitle: "Empezar entreno", systemImageName: "dumbbell.fill")
        AppShortcut(intent: PFVozToca(), phrases: [
            "Qué me toca hoy en \(.applicationName)",
            "Qué entreno me toca en \(.applicationName)",
            "Qué toca entrenar hoy en \(.applicationName)",
            "Cuál es mi rutina de hoy en \(.applicationName)",
            "Dime mi entreno de hoy en \(.applicationName)"
        ], shortTitle: "Qué me toca hoy", systemImageName: "calendar")
        AppShortcut(intent: PFVozComer(), phrases: [
            "Qué me recomiendas comer en \(.applicationName)",
            "Qué tengo recomendado de comer en \(.applicationName)",
            "Qué como hoy con \(.applicationName)",
            "Qué puedo comer en \(.applicationName)",
            "Recomiéndame una comida en \(.applicationName)",
            "Qué ceno hoy con \(.applicationName)"
        ], shortTitle: "Qué comer", systemImageName: "leaf.fill")
        AppShortcut(intent: PFVozConsulta(), phrases: [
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
