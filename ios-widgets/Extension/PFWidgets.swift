import SwiftUI
import WidgetKit
import AppIntents

// 1.14 · Widgets de iPhone. Gratis: Hoy toca, Agua, Ayuno, Racha y Mi PandarIA. Premium: Mi PandarIA completo, Agua Pro, Ayuno Pro, Historial y Mi día.
// Pantalla bloqueada: Racha y Hoy toca (gratis); Agua, Ayuno y Liga (Premium).

private func lunesHoy() -> Int { (Calendar.current.component(.weekday, from: Date()) + 5) % 7 }

// ---------- Hoy toca ----------
struct VistaHoyToca: View {
    @Environment(\.widgetFamily) var familia
    let e: PFEntrada
    var d: PFWidgetDatos { e.d }
    var rid: String { d.today?.rid ?? "" }
    var url: URL { rid.isEmpty ? pfURL("rutinas") : pfURL("entreno?rid=" + (rid.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? rid)) }
    var hecho: Bool { d.today?.done ?? false }
    var titulo: String { d.today?.title ?? d.t("Abre la app", "Open the app", "Abra o app") }
    var sub: String {
        if let r = d.rutina, !hecho { return "\(Int(r.n ?? 0)) " + d.t("ejercicios", "exercises", "exercícios") + " · \(Int(r.min ?? 0)) min" }
        return d.today?.sub ?? ""
    }
    var body: some View {
        switch familia {
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Label(d.t("HOY TOCA", "UP TODAY", "HOJE"), systemImage: "dumbbell.fill").font(.system(size: 11, weight: .bold)).widgetAccentable()
                Text(titulo).font(.headline).lineLimit(1)
                Text(sub).font(.caption2).foregroundStyle(.secondary).lineLimit(1)
            }
            .frame(maxWidth: .infinity, alignment: .leading).pfFondoAccesorio().widgetURL(url)
        case .accessoryInline:
            Label(d.t("Hoy toca: ", "Up today: ", "Hoje: ") + titulo, systemImage: "dumbbell.fill").pfFondoAccesorio().widgetURL(url)
        case .systemMedium:
            HStack(alignment: .top, spacing: 14) {
                VStack(alignment: .leading, spacing: 3) {
                    PFEtiqueta(texto: d.today?.label ?? d.t("Hoy toca", "Up today", "Hoje"), icono: "dumbbell.fill", color: pfNaranjaT)
                    Text(titulo).font(.system(size: 20, weight: .heavy)).lineLimit(2).minimumScaleFactor(0.75).padding(.top, 4)
                    Text(sub + (d.rutina?.ultima != nil && !hecho ? " · " + pfHace(d.rutina?.ultima, d) : "")).font(.system(size: 12)).foregroundStyle(.secondary).lineLimit(2)
                    Spacer(minLength: 4)
                    if !hecho && !rid.isEmpty { PFBotonLink(url: url, texto: d.t("Empezar", "Start", "Começar"), icono: "play.fill", fondo: pfNaranja, tinta: .black).frame(width: 130) }
                }
                if let ej = d.rutina?.ej, !hecho, !ej.isEmpty {
                    VStack(alignment: .leading, spacing: 6) {
                        ForEach(Array(ej.prefix(4).enumerated()), id: \.offset) { i, n in
                            HStack(spacing: 7) {
                                Text("\(i + 1)").font(.system(size: 10, weight: .heavy)).foregroundStyle(pfNaranjaT).frame(width: 18, height: 18).background(RoundedRectangle(cornerRadius: 6).fill(pfNaranja.opacity(0.18)))
                                Text(n).font(.system(size: 12)).lineLimit(1)
                            }
                        }
                        if let m = d.rutina?.mas, m > 0 { Text("+\(Int(m)) " + d.t("más", "more", "mais")).font(.system(size: 11)).foregroundStyle(.secondary).padding(.leading, 25) }
                    }
                    .frame(width: 132, alignment: .leading).padding(.top, 20)
                }
            }
            .pfFondo(pfNaranja).widgetURL(url)
        default:
            VStack(alignment: .leading, spacing: 3) {
                PFEtiqueta(texto: d.t("Hoy toca", "Up today", "Hoje"), icono: "dumbbell.fill", color: pfNaranjaT)
                Text(titulo).font(.system(size: 20, weight: .heavy)).lineLimit(2).minimumScaleFactor(0.7).padding(.top, 4)
                Text(sub).font(.system(size: 12)).foregroundStyle(.secondary).lineLimit(1)
                Spacer(minLength: 2)
                if !hecho && !rid.isEmpty { PFBotonEstilo(texto: d.t("Empezar", "Start", "Começar"), icono: "play.fill", fondo: pfNaranja, tinta: .black) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .pfFondo(pfNaranja).widgetURL(url)
        }
    }
}

// ---------- Agua (gratis) y Agua Pro ----------
struct VistaAgua: View {
    @Environment(\.widgetFamily) var familia
    let e: PFEntrada
    var pro = false
    var d: PFWidgetDatos { e.d }
    var p: Double { d.aguaHoy / d.aguaMeta }
    var v1: WVaso { d.water?.v1 ?? WVaso(n: "", ml: 250) }
    var body: some View {
        if pro && !d.premium && familia != .accessoryCircular { PFBloqueado(d: d, titulo: d.t("Agua Pro", "Water Pro", "Água Pro")).pfFondo(pfAgua) }
        else if familia == .accessoryCircular && pro && !d.premium {
            ZStack { AccessoryWidgetBackground(); Image(systemName: "lock.fill").font(.system(size: 16, weight: .bold)) }.pfFondoAccesorio().widgetURL(pfURL("premium"))
        } else if familia == .accessoryCircular {
            Gauge(value: min(1, p)) { Image(systemName: "drop.fill") } currentValueLabel: { Text(pfLitros(d.aguaHoy, d).replacingOccurrences(of: " L", with: "")).font(.system(size: 13, weight: .bold)) }
                .gaugeStyle(.accessoryCircular).pfFondoAccesorio().widgetURL(pfURL(d.premium ? "agua" : "premium"))
        } else if familia == .systemMedium {
            HStack(spacing: 16) {
                VStack(spacing: 6) {
                    PFEtiqueta(texto: d.t("Agua", "Water", "Água"), icono: "drop.fill", color: pfAgua).frame(maxWidth: .infinity, alignment: .leading)
                    if PFMascota.hay(d) {
                        PFMascota(d: d).frame(width: 108, height: 84)
                        HStack(alignment: .firstTextBaseline, spacing: 3) {
                            Text(pfLitros(d.aguaHoy, d)).font(.system(size: 16, weight: .heavy))
                            Text(d.t("de ", "of ", "de ") + pfLitros(d.aguaMeta, d)).font(.system(size: 10.5)).foregroundStyle(.secondary)
                        }
                        .lineLimit(1).minimumScaleFactor(0.7)
                    } else {
                        PFAnillo(progreso: p, color: pfAgua, grosor: 10) {
                            VStack(spacing: 1) {
                                Text(pfLitros(d.aguaHoy, d)).font(.system(size: 20, weight: .heavy))
                                Text(d.t("de ", "of ", "de ") + pfLitros(d.aguaMeta, d)).font(.system(size: 10.5)).foregroundStyle(.secondary)
                            }
                        }
                        .frame(width: 96, height: 96)
                    }
                    if pro && (d.calor ?? 0) > 0 { Text(d.t("Día de calor", "Hot day", "Dia de calor") + " +\(Int(d.calor ?? 0)) ml").font(.system(size: 10, weight: .bold)).foregroundStyle(pfNaranjaT).lineLimit(1) }
                }
                .frame(width: 112)
                VStack(alignment: .leading, spacing: 7) {
                    if pro {
                        if let u = d.aguaUlt, (u.t ?? 0) > 0 { Text(d.t("último: ", "last: ", "último: ") + (u.n?.isEmpty == false ? u.n! + " " : "") + Date(timeIntervalSince1970: (u.t ?? 0) / 1000).formatted(date: .omitted, time: .shortened)).font(.system(size: 11)).foregroundStyle(.secondary).lineLimit(1).frame(maxWidth: .infinity, alignment: .trailing) }
                        Spacer(minLength: 0)
                        let B = Array((d.bebidas?.isEmpty == false ? d.bebidas! : [v1]).prefix(4))
                        LazyVGrid(columns: [GridItem(.flexible(), spacing: 7), GridItem(.flexible(), spacing: 7)], spacing: 7) {
                            ForEach(Array(B.enumerated()), id: \.offset) { i, b in
                                PFBotonAccion(intent: PFAguaIntent(ml: Int(b.ml ?? 250), nombre: b.n ?? ""), url: pfURL("agua"), texto: (b.n?.isEmpty == false ? b.n! : "+") + " \(Int(b.ml ?? 250))", icono: "plus", fondo: i == 0 ? pfAgua.opacity(0.22) : Color.white.opacity(0.09), tinta: i == 0 ? pfAgua : .primary, alto: 32)
                            }
                        }
                    } else {
                        let n = Int((d.aguaHoy / max(1, v1.ml ?? 250)).rounded(.down)), meta = max(1, Int((d.aguaMeta / max(1, v1.ml ?? 250)).rounded(.up)))
                        HStack(spacing: 4) {
                            ForEach(0..<min(10, meta), id: \.self) { i in
                                RoundedRectangle(cornerRadius: 3).fill(i < n ? AnyShapeStyle(LinearGradient(colors: [pfAgua.opacity(0.9), pfAgua], startPoint: .top, endPoint: .bottom)) : AnyShapeStyle(Color.white.opacity(0.08))).frame(width: 14, height: 20)
                            }
                        }
                        Text("\(min(n, meta)) " + d.t("de", "of", "de") + " \(meta) " + d.t("vasos", "glasses", "copos")).font(.system(size: 12)).foregroundStyle(.secondary)
                        Spacer(minLength: 0)
                        PFBotonAccion(intent: PFAguaIntent(ml: Int(v1.ml ?? 250), nombre: v1.n ?? ""), url: pfURL("agua"), texto: d.t("Sumar un vaso", "Add a glass", "Somar um copo") + " · \(Int(v1.ml ?? 250)) ml", icono: "plus", fondo: pfAgua.opacity(0.18), tinta: pfAgua)
                    }
                }
            }
            .pfFondo(pfAgua).widgetURL(pfURL("agua"))
        } else {
            VStack(spacing: 6) {
                PFEtiqueta(texto: d.t("Agua", "Water", "Água"), icono: "drop.fill", color: pfAgua).frame(maxWidth: .infinity, alignment: .leading)
                if PFMascota.hay(d) {
                    HStack(spacing: 8) {
                        PFMascota(d: d).frame(width: 66, height: 74)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(pfLitros(d.aguaHoy, d)).font(.system(size: 19, weight: .heavy))
                            Text(d.t("de ", "of ", "de ") + pfLitros(d.aguaMeta, d)).font(.system(size: 11)).foregroundStyle(.secondary)
                        }
                        .lineLimit(1).minimumScaleFactor(0.6).frame(maxWidth: .infinity, alignment: .leading)
                    }
                } else {
                    PFAnillo(progreso: p, color: pfAgua, grosor: 8) {
                        VStack(spacing: 0) {
                            Text(pfLitros(d.aguaHoy, d)).font(.system(size: 17, weight: .heavy))
                            Text(d.t("de ", "of ", "de ") + pfLitros(d.aguaMeta, d)).font(.system(size: 9.5)).foregroundStyle(.secondary)
                        }
                    }
                    .frame(width: 74, height: 74)
                }
                Spacer(minLength: 0)
                if pro {
                    let B = Array((d.bebidas?.isEmpty == false ? d.bebidas! : [v1]).prefix(3))
                    HStack(spacing: 5) {
                        ForEach(Array(B.enumerated()), id: \.offset) { i, b in
                            PFBotonAccion(intent: PFAguaIntent(ml: Int(b.ml ?? 250), nombre: b.n ?? ""), url: pfURL("agua"), texto: b.n?.isEmpty == false ? b.n! : "\(Int(b.ml ?? 250))", icono: "plus", fondo: i == 0 ? pfAgua.opacity(0.2) : Color.white.opacity(0.09), tinta: i == 0 ? pfAgua : .primary, alto: 28)
                        }
                    }
                } else {
                    PFBotonAccion(intent: PFAguaIntent(ml: Int(v1.ml ?? 250), nombre: v1.n ?? ""), url: pfURL("agua"), texto: "\(Int(v1.ml ?? 250)) ml", icono: "plus", fondo: pfAgua.opacity(0.18), tinta: pfAgua)
                }
            }
            .pfFondo(pfAgua).widgetURL(pfURL("agua"))
        }
    }
}

// ---------- Ayuno (gratis) y Ayuno Pro ----------
struct VistaAyuno: View {
    @Environment(\.widgetFamily) var familia
    let e: PFEntrada
    var pro = false
    var d: PFWidgetDatos { e.d }
    var plan: String { d.fast?.plan ?? "" }
    var etiqueta: String { d.t("Ayuno", "Fast", "Jejum") + (plan.isEmpty ? "" : " " + plan) }
    var fin: Date? { d.ayunoInicio.map { $0.addingTimeInterval(d.ayunoMetaH * 3600) } }
    var progreso: Double { guard let i = d.ayunoInicio, d.ayunoMetaH > 0 else { return 0 }; return e.date.timeIntervalSince(i) / (d.ayunoMetaH * 3600) }
    var puedeEmpezar: Bool { d.fast?.canStart ?? false }

    @ViewBuilder func tiempo(_ tam: CGFloat) -> some View {
        if let i = d.ayunoInicio { Text(i, style: .timer).font(.system(size: tam, weight: .heavy)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6) }
    }
    @ViewBuilder func falta(_ tam: CGFloat) -> some View {
        if let f = fin, f > e.date {
            HStack(spacing: 3) { Text(d.t("faltan", "left", "faltam")); Text(timerInterval: e.date...f, countsDown: true).monospacedDigit() }.font(.system(size: tam)).foregroundStyle(.secondary).lineLimit(1)
        } else if fin != nil { Text(d.t("¡Meta cumplida!", "Goal reached!", "Meta cumprida!")).font(.system(size: tam, weight: .semibold)).foregroundStyle(pfVioleta) }
    }
    var body: some View {
        if pro && !d.premium && familia != .accessoryCircular && familia != .accessoryInline { PFBloqueado(d: d, titulo: d.t("Ayuno Pro", "Fast Pro", "Jejum Pro")).pfFondo(pfVioleta) }
        else { contenido }
    }
    @ViewBuilder var contenido: some View {
        switch familia {
        case .accessoryCircular:
            if pro && !d.premium { ZStack { AccessoryWidgetBackground(); Image(systemName: "lock.fill").font(.system(size: 16, weight: .bold)) }.pfFondoAccesorio().widgetURL(pfURL("premium")) } else {
            Gauge(value: min(1, progreso)) { Image(systemName: "moon.fill") } currentValueLabel: {
                if let i = d.ayunoInicio { Text("\(Int(e.date.timeIntervalSince(i) / 3600))h").font(.system(size: 13, weight: .bold)) } else { Text("–") }
            }
            .gaugeStyle(.accessoryCircular).pfFondoAccesorio().widgetURL(pfURL(d.premium ? "ayuno" : "premium"))
            }
        case .accessoryInline:
            if let i = d.ayunoInicio, d.premium { Label { Text(d.t("Ayuno ", "Fast ", "Jejum ")) + Text(i, style: .timer) } icon: { Image(systemName: "moon.fill") }.pfFondoAccesorio() }
            else { Label(d.premium ? d.t("Sin ayuno", "No fast", "Sem jejum") : "PandarIA · Premium", systemImage: d.premium ? "moon" : "lock.fill").pfFondoAccesorio() }
        case .systemMedium:
            if pro { medianoPro } else { medianoGratis }
        default:
            if pro { pequenoPro } else { pequenoGratis }
        }
    }
    var botonEmpezar: some View {
        PFBotonAccion(intent: PFAyunoEmpezarIntent(), url: pfURL("ayuno/empezar"), texto: d.t("Empezar", "Start", "Começar"), icono: "play.fill", fondo: Color(red: 0.718, green: 0.478, blue: 1), tinta: .black)
    }
    var botonTerminar: some View {
        PFBotonLink(url: pfURL("ayuno/terminar"), texto: d.t("Terminar", "End", "Terminar"), icono: "stop.fill", fondo: pfVioleta.opacity(0.2), tinta: pfVioleta)
    }
    @ViewBuilder var pequenoGratis: some View {
        if d.ayunoInicio != nil {
            VStack(spacing: 6) {
                PFEtiqueta(texto: etiqueta, icono: "moon.fill", color: pfVioleta).frame(maxWidth: .infinity, alignment: .leading)
                PFAnillo(progreso: progreso, color: pfVioleta, grosor: 8) { VStack(spacing: 0) { tiempo(15); falta(9.5) }.padding(.horizontal, 6) }.frame(width: 78, height: 78)
                Spacer(minLength: 0)
                PFBotonEstilo(texto: d.t("Terminar", "End", "Terminar"), icono: "stop.fill", fondo: pfVioleta.opacity(0.2), tinta: pfVioleta)
            }
            .pfFondo(pfVioleta).widgetURL(pfURL("ayuno/terminar"))
        } else { sinAyuno }
    }
    var sinAyuno: some View {
        VStack(alignment: .leading, spacing: 3) {
            PFEtiqueta(texto: d.t("Ayuno", "Fast", "Jejum"), icono: "moon.fill", color: pfVioleta)
            Text(d.t("Sin ayuno", "No fast", "Sem jejum")).font(.system(size: 21, weight: .heavy)).padding(.top, 4)
            Text(plan.isEmpty ? d.t("Elige un plan en la app", "Pick a plan in the app", "Escolha um plano no app") : d.t("Plan ", "Plan ", "Plano ") + plan).font(.system(size: 12)).foregroundStyle(.secondary).lineLimit(2)
            Spacer(minLength: 2)
            if puedeEmpezar { botonEmpezar } else { PFBotonLink(url: pfURL("ayuno/empezar"), texto: d.t("Empezar", "Start", "Começar"), icono: "play.fill", fondo: Color(red: 0.718, green: 0.478, blue: 1), tinta: .black) }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .pfFondo(pfVioleta).widgetURL(pfURL("ayuno"))
    }
    @ViewBuilder var medianoGratis: some View {
        if d.ayunoInicio != nil {
            HStack(spacing: 16) {
                VStack(spacing: 6) {
                    PFEtiqueta(texto: d.t("Ayuno", "Fast", "Jejum"), icono: "moon.fill", color: pfVioleta).frame(maxWidth: .infinity, alignment: .leading)
                    PFAnillo(progreso: progreso, color: pfVioleta, grosor: 10) { VStack(spacing: 0) { tiempo(19); Text(d.t("de \(Int(d.ayunoMetaH)) h", "of \(Int(d.ayunoMetaH)) h", "de \(Int(d.ayunoMetaH)) h")).font(.system(size: 10.5)).foregroundStyle(.secondary) }.padding(.horizontal, 8) }.frame(width: 96, height: 96)
                }
                .frame(width: 112)
                VStack(alignment: .leading, spacing: 6) {
                    Text(plan.isEmpty ? d.t("Ayuno", "Fast", "Jejum") : d.t("Plan ", "Plan ", "Plano ") + plan).font(.system(size: 15, weight: .bold))
                    if let i = d.ayunoInicio { fila(d.t("Empezó", "Started", "Começou"), i) }
                    if let f = fin { fila(d.t("Termina", "Ends", "Termina"), f) }
                    Spacer(minLength: 0)
                    botonTerminar
                }
            }
            .pfFondo(pfVioleta).widgetURL(pfURL("ayuno"))
        } else { sinAyunoMediano }
    }
    var sinAyunoMediano: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 4) {
                PFEtiqueta(texto: d.t("Ayuno", "Fast", "Jejum"), icono: "moon.fill", color: pfVioleta)
                Text(d.t("Sin ayuno", "No fast", "Sem jejum")).font(.system(size: 22, weight: .heavy)).padding(.top, 4)
                Text(plan.isEmpty ? d.t("Elige un plan en la app", "Pick a plan in the app", "Escolha um plano no app") : d.t("Plan ", "Plan ", "Plano ") + plan).font(.system(size: 12)).foregroundStyle(.secondary)
                Spacer(minLength: 0)
            }
            VStack { Spacer(); if puedeEmpezar { botonEmpezar } else { PFBotonLink(url: pfURL("ayuno/empezar"), texto: d.t("Empezar", "Start", "Começar"), icono: "play.fill", fondo: Color(red: 0.718, green: 0.478, blue: 1), tinta: .black) } }.frame(width: 140)
        }
        .pfFondo(pfVioleta).widgetURL(pfURL("ayuno"))
    }
    func fila(_ a: String, _ f: Date) -> some View {
        HStack { Text(a).foregroundStyle(.secondary); Spacer(); Text(f, format: .dateTime.hour().minute()) }.font(.system(size: 12))
    }
    @ViewBuilder var pequenoPro: some View {
        if d.ayunoInicio != nil {
            VStack(alignment: .leading, spacing: 3) {
                PFEtiqueta(texto: etiqueta, icono: "moon.fill", color: pfVioleta)
                tiempo(32).padding(.top, 4)
                Text(d.faseAyuno(e.date)).font(.system(size: 12, weight: .bold)).foregroundStyle(pfVioleta).lineLimit(1)
                falta(11)
                Spacer(minLength: 0)
                fasesBarra(etiquetas: false)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .pfFondo(pfVioleta).widgetURL(pfURL("ayuno"))
        } else { sinAyuno }
    }
    @ViewBuilder var medianoPro: some View {
        if d.ayunoInicio != nil {
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    PFEtiqueta(texto: etiqueta, icono: "moon.fill", color: pfVioleta)
                    Spacer()
                    if let i = d.ayunoInicio, let f = fin { (Text(i, format: .dateTime.hour().minute()) + Text(" → ") + Text(f, format: .dateTime.hour().minute())).font(.system(size: 11)).foregroundStyle(.secondary) }
                }
                HStack(alignment: .firstTextBaseline, spacing: 10) {
                    tiempo(34).fixedSize()
                    Text(d.faseAyuno(e.date)).font(.system(size: 13, weight: .bold)).foregroundStyle(pfVioleta).lineLimit(1)
                    Spacer(minLength: 0)
                    falta(11.5)
                }
                fasesBarra(etiquetas: true)
                Spacer(minLength: 0)
                HStack(spacing: 8) {
                    botonTerminar
                    PFBotonLink(url: pfURL("ayuno"), texto: d.t("Cambiar plan", "Change plan", "Mudar plano"), icono: "slider.horizontal.3", fondo: Color.white.opacity(0.08), tinta: .primary)
                }
            }
            .pfFondo(pfVioleta).widgetURL(pfURL("ayuno"))
        } else { sinAyunoMediano }
    }
    func fasesBarra(etiquetas: Bool) -> some View {
        let F = d.fast?.phases ?? [], h = d.ayunoInicio.map { e.date.timeIntervalSince($0) / 3600 } ?? 0
        let lim: [Double] = F.map { $0.h ?? 0 }
        return HStack(spacing: 3) {
            ForEach(Array(F.prefix(4).enumerated()), id: \.offset) { i, f in
                let a = lim[i], b = i + 1 < lim.count ? lim[i + 1] : max(a + 4, d.ayunoMetaH)
                let p = b > a ? max(0, min(1, (h - a) / (b - a))) : (h >= a ? 1 : 0)
                VStack(alignment: .leading, spacing: 3) {
                    PFBarra(progreso: p, colores: [pfVioleta, pfVioleta], alto: 5)
                    if etiquetas { Text(f.n ?? "").font(.system(size: 9)).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7) }
                }
            }
        }
    }
}

// ---------- Racha ----------
struct VistaRacha: View {
    @Environment(\.widgetFamily) var familia
    let e: PFEntrada
    var d: PFWidgetDatos { e.d }
    var diario: Bool { d.mpAbierta }
    var numero: Int { diario ? Int(d.mp?.racha ?? 0) : Int(d.streak?.weeks ?? 0) }
    var unidad: String { diario ? d.t("días", "days", "dias") : d.t("semanas", "weeks", "semanas") }
    var hechos: [Bool] { (d.semDias ?? []).map { $0 } }
    var body: some View {
        switch familia {
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                VStack(spacing: 0) { Image(systemName: "flame.fill").font(.system(size: 12, weight: .bold)); Text("\(numero)").font(.system(size: 18, weight: .heavy)) }
            }
            .pfFondoAccesorio().widgetURL(pfURL("mipandaria"))
        case .systemMedium:
            HStack(spacing: 16) {
                VStack(alignment: .leading, spacing: 2) {
                    PFEtiqueta(texto: d.t("Racha", "Streak", "Sequência"), icono: "flame.fill", color: pfDorado)
                    HStack(alignment: .firstTextBaseline, spacing: 6) { Text("\(numero)").font(.system(size: 52, weight: .heavy)); Text(unidad).font(.system(size: 12)).foregroundStyle(.secondary) }.padding(.top, 6)
                    Spacer(minLength: 0)
                    if diario, let m = d.mp?.mejor { Text(d.t("Mejor racha: ", "Best streak: ", "Melhor sequência: ") + "\(Int(m))").font(.system(size: 12)).foregroundStyle(.secondary) }
                    else if let s = d.streak { Text(d.t("Esta semana ", "This week ", "Esta semana ") + "\(Int(s.done ?? 0))/\(Int(max(1, s.target ?? 1)))").font(.system(size: 12)).foregroundStyle(.secondary) }
                }
                .frame(width: 124, alignment: .leading)
                VStack(spacing: 10) {
                    PFDiasSemana(hechos: hechos, hoy: lunesHoy(), d: d)
                    aviso
                }
                .padding(.top, 22)
            }
            .pfFondo(pfDorado).widgetURL(pfURL("mipandaria"))
        default:
            VStack(alignment: .leading, spacing: 2) {
                PFEtiqueta(texto: d.t("Racha", "Streak", "Sequência"), icono: "flame.fill", color: pfDorado)
                HStack(alignment: .firstTextBaseline, spacing: 6) { Text("\(numero)").font(.system(size: 46, weight: .heavy)); Text(unidad).font(.system(size: 12)).foregroundStyle(.secondary) }.padding(.top, 4)
                Spacer(minLength: 0)
                PFDiasSemana(hechos: hechos, hoy: lunesHoy(), d: d, tam: 15)
            }
            .pfFondo(pfDorado).widgetURL(pfURL("mipandaria"))
        }
    }
    @ViewBuilder var aviso: some View {
        let hoyHecho = d.today?.done ?? false
        let h = Calendar.current.component(.hour, from: e.date)
        if !hoyHecho && diario && (d.mp?.racha ?? 0) > 0 {
            (Text(d.t("Hoy aún no entrenas. ", "No workout yet today. ", "Ainda não treinou hoje. ")) + Text(d.t("Te quedan \(max(1, 24 - h)) h", "\(max(1, 24 - h)) h left", "Faltam \(max(1, 24 - h)) h")).bold().foregroundColor(pfDorado) + Text(d.t(" para mantenerla.", " to keep it.", " para mantê-la.")))
                .font(.system(size: 12)).lineLimit(3).padding(.horizontal, 11).padding(.vertical, 9).frame(maxWidth: .infinity, alignment: .leading)
                .background(RoundedRectangle(cornerRadius: 12).fill(pfDorado.opacity(0.12)))
        } else if hoyHecho {
            Text(d.t("Hoy ya cumpliste. ¡Bien!", "Done for today. Nice!", "Hoje já cumpriu. Boa!")).font(.system(size: 12)).padding(.horizontal, 11).padding(.vertical, 9).frame(maxWidth: .infinity, alignment: .leading)
                .background(RoundedRectangle(cornerRadius: 12).fill(pfVerde.opacity(0.12)))
        }
    }
}

// ---------- 2.0 · Receta del día (gratis: la misma que se ve completa en Recetas) ----------
struct VistaReceta: View {
    @Environment(\.widgetFamily) var familia
    let e: PFEntrada
    var d: PFWidgetDatos { e.d }
    var body: some View {
        let r = d.recetaDe(e.date), medio = familia == .systemMedium
        VStack(alignment: .leading, spacing: 3) {
            PFEtiqueta(texto: medio ? d.t("Receta del día", "Recipe of the day", "Receita do dia") : d.t("Receta", "Recipe", "Receita"), icono: "fork.knife", color: pfVerde)
            if let r {
                Text(r.n ?? "").font(.system(size: medio ? 20 : 16, weight: .heavy)).lineLimit(medio ? 2 : 3).minimumScaleFactor(0.65).padding(.top, 3)
                if let s = r.sub, !s.isEmpty { Text(s).font(.system(size: medio ? 12.5 : 11.5)).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.75) }
                if medio, let k = r.kcal, !k.isEmpty { Text(k).font(.system(size: 12.5)).foregroundStyle(.secondary).lineLimit(1) }
            } else {
                Text(d.t("Abre PandarIA para ver tu receta de hoy", "Open PandarIA to see today’s recipe", "Abra o PandarIA para ver sua receita de hoje")).font(.system(size: medio ? 16 : 14, weight: .bold)).lineLimit(4).minimumScaleFactor(0.75).padding(.top, 3)
            }
            Spacer(minLength: 2)
            if r != nil { PFBotonEstilo(texto: d.t("Ver receta", "See recipe", "Ver receita"), icono: "book.fill", fondo: pfVerde.opacity(0.2), tinta: pfVerde, alto: 32).frame(maxWidth: medio ? 150 : .infinity) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .pfFondo(pfVerde).widgetURL(pfURL("receta"))
    }
}
