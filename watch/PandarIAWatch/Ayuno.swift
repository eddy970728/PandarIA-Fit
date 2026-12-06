import SwiftUI

// 1.13 · Ayuno en el reloj.
// Gratis: ver cómo va y empezarlo. Terminarlo, solo desde el iPhone.
// Premium: también terminarlo y cambiar de plan (los de menos de 20 h; los largos piden confirmación en el iPhone).
enum PasoAyuno: Hashable { case planes }

struct AyunoView: View {
    @EnvironmentObject var tienda: Tienda
    @State private var aviso: String?
    @State private var confirmar = false
    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                if let a = tienda.ayuno {
                    if !a.puede { sinConfigurar }
                    else if let ini = tienda.ayunoInicio { enCurso(ini) }
                    else { parado(a) }
                } else { SinDatos(s: .ayuno) }
            }
            .padding(.horizontal, 2)
        }
        .defaultScrollAnchor(capturaAbajo ? UnitPoint.bottom : UnitPoint.top)
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(L("Ayuno", "Fasting", "Jejum"))
        .navigationDestination(for: PasoAyuno.self) { _ in PlanesAyunoView() }
        .avisoPremium($aviso)
        .confirmationDialog(L("¿Terminar el ayuno?", "End the fast?", "Terminar o jejum?"), isPresented: $confirmar, titleVisibility: .visible) {
            Button(L("Terminar", "End", "Terminar"), role: .destructive) { tienda.terminarAyuno() }
            Button(L("Seguir ayunando", "Keep fasting", "Continuar o jejum"), role: .cancel) {}
        } message: {
            if let ini = tienda.ayunoInicio { Text(L("Llevas", "You’ve fasted", "Você está há") + " " + duracion(Date().timeIntervalSince(ini))) }
        }
    }

    var sinConfigurar: some View {
        VStack(spacing: 6) {
            Image(systemName: "iphone.gen3").font(.system(size: 28)).foregroundStyle(Color.pfVioleta)
            Text(L("Configura el ayuno en el iPhone", "Set up fasting on your iPhone", "Configure o jejum no iPhone")).font(.headline).multilineTextAlignment(.center)
            Text(L("Antes hay unas preguntas para cuidar tu salud. Luego podrás empezarlo desde aquí.", "There are a few health questions first. Then you can start it from here.", "Antes há algumas perguntas para cuidar da sua saúde. Depois você poderá começar por aqui."))
                .font(.system(size: 11)).foregroundStyle(Color.pfGris).multilineTextAlignment(.center)
        }
        .padding(.top, 6)
    }

    @ViewBuilder func enCurso(_ ini: Date) -> some View {
        let metaH = tienda.ayunoMetaH
        TimelineView(.everyMinute) { ctx in
            let seg = max(0, ctx.date.timeIntervalSince(ini)), meta = metaH * 3600
            VStack(spacing: 5) {
                ZStack {
                    Anillo(progreso: meta > 0 ? seg / meta : 1, color: .pfVioleta, grosor: 8)
                    VStack(spacing: 0) {
                        Text(L("AYUNANDO", "FASTING", "JEJUANDO")).font(.system(size: 9, weight: .bold)).foregroundStyle(Color.pfVioleta).kerning(0.5)
                        Text(String(format: "%d:%02d", Int(seg) / 3600, (Int(seg) % 3600) / 60)).font(.system(size: 24, weight: .semibold, design: .rounded)).monospacedDigit()
                        Text(meta > 0 ? L("de", "of", "de") + " \(decimal(metaH)) h" : L("libre", "free", "livre")).font(.system(size: 11)).foregroundStyle(Color.pfGris)
                    }
                }
                .frame(width: 100, height: 100)
                .accessibilityElement(children: .combine)
                if meta > 0 {
                    if seg >= meta {
                        Label(L("¡Meta cumplida!", "Goal reached!", "Meta cumprida!"), systemImage: "checkmark.seal.fill").font(.system(size: 12, weight: .semibold)).foregroundStyle(Color.pfVioleta)
                    } else {
                        Text(L("Termina a las", "Ends at", "Termina às") + " " + (tienda.esDemo ? ini.addingTimeInterval(meta).formatted(Date.FormatStyle(date: .omitted, time: .shortened).locale(localeApp)) : ini.addingTimeInterval(meta).formatted(date: .omitted, time: .shortened)))   // capturas: la hora como en el país del idioma (16:33 en es y pt); en el reloj, como lo tenga el usuario
                            .font(.system(size: 12)).foregroundStyle(Color.pfGris)
                    }
                }
            }
        }
        if tienda.premium {
            Button { confirmar = true } label: { Label(L("Terminar ayuno", "End fast", "Terminar jejum"), systemImage: "stop.fill").frame(maxWidth: .infinity) }
                .buttonStyle(.bordered).tint(.pfVioleta)
        } else {
            Button {
                aviso = L("Terminar el ayuno desde el reloj es Premium. Termínalo en el iPhone.", "Ending the fast on the watch is Premium. End it on your iPhone.", "Terminar o jejum no relógio é Premium. Termine no iPhone.")
            } label: {
                HStack { Label(L("Terminar ayuno", "End fast", "Terminar jejum"), systemImage: "stop.fill").foregroundStyle(Color.pfGris); Spacer(minLength: 0); Image(systemName: "lock.fill").font(.system(size: 10)).foregroundStyle(Color.pfDorado) }
            }
            Text(L("Para terminarlo, usa el iPhone", "To end it, use your iPhone", "Para terminar, use o iPhone")).font(.system(size: 10)).foregroundStyle(Color.pfGris)
        }
    }

    @ViewBuilder func parado(_ a: AyunoIPhone) -> some View {
        let plan = tienda.planAyuno
        VStack(spacing: 2) {
            Image(systemName: "moon.stars.fill").font(.system(size: 26)).foregroundStyle(Color.pfVioleta)
            Text(L("Sin ayuno en curso", "No fast in progress", "Sem jejum em curso")).font(.headline).multilineTextAlignment(.center)
        }
        .padding(.top, 2)
        FilaAccion(icono: "clock.fill", texto: L("Plan", "Plan", "Plano") + " " + (plan?.n ?? a.planN),
                   detalle: (plan?.h ?? 0) > 0 ? "\(decimal(plan?.h ?? 0)) h " + L("de ayuno", "fasting", "de jejum") : L("Empiezas y terminas cuando quieras", "Start and end whenever you want", "Começa e termina quando quiser"),
                   color: .pfVioleta, bloqueada: !tienda.premium, valor: PasoAyuno.planes) {
            aviso = L("Cambiar el plan desde el reloj es Premium", "Changing the plan on the watch is Premium", "Mudar o plano no relógio é Premium")
        }
        BotonPrincipal(texto: L("Empezar ayuno", "Start fast", "Começar jejum"), icono: "play.fill", color: .pfVioleta) { tienda.empezarAyuno() }
    }
}

func duracion(_ s: TimeInterval) -> String {
    let m = Int(s) / 60
    return m >= 60 ? "\(m / 60) h \(m % 60) min" : "\(m) min"
}

// Premium: elegir plan (solo con el ayuno parado)
struct PlanesAyunoView: View {
    @EnvironmentObject var tienda: Tienda
    @Environment(\.dismiss) private var cerrar
    var body: some View {
        ScrollView {
            VStack(spacing: 5) {
                ForEach(tienda.ayuno?.planes ?? []) { p in
                    Button { tienda.cambiarPlan(p.k); cerrar() } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 0) {
                                Text(p.n).font(.system(size: 15, weight: .semibold)).foregroundStyle(.white)
                                Text(p.h > 0 ? "\(decimal(p.h)) h " + L("de ayuno", "fasting", "de jejum") : L("Cuando quieras", "Whenever you want", "Quando quiser"))
                                    .font(.system(size: 11)).foregroundStyle(Color.pfGris)
                            }
                            Spacer(minLength: 0)
                            if p.k == tienda.planAyuno?.k { Image(systemName: "checkmark").font(.system(size: 13, weight: .bold)).foregroundStyle(Color.pfVioleta) }
                        }
                        .tarjeta(borde: p.k == tienda.planAyuno?.k ? .pfVioleta : .pfBorde)
                    }
                    .buttonStyle(.plain)
                }
                Text(L("Los planes de 20 h o más se eligen en el iPhone", "Plans of 20 h or more are chosen on your iPhone", "Planos de 20 h ou mais são escolhidos no iPhone"))
                    .font(.system(size: 10)).foregroundStyle(Color.pfGris).multilineTextAlignment(.center)
            }
            .padding(.horizontal, 2)
        }
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(L("Plan", "Plan", "Plano"))
    }
}
