import SwiftUI

// 1.13 · Mi PandarIA en el reloj (fase 5).
// Gratis: escudo, rango, progreso, puntos de hoy, racha y temporada; las actividades se ven con candado.
// Premium: misiones con su progreso (lo de hoy y los retos) y empezar las actividades desde el reloj.

// El escudo del iPhone (mpEmblema): escudo del color del rango, cara de panda y el nivel en números romanos
struct FormaEscudo: Shape {
    func path(in r: CGRect) -> Path {
        let sx = r.width / 62, sy = r.height / 70
        func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: r.minX + x * sx, y: r.minY + y * sy) }
        var c = Path()
        c.move(to: p(31, 2)); c.addLine(to: p(58, 12)); c.addLine(to: p(58, 34))
        c.addCurve(to: p(31, 68), control1: p(58, 52), control2: p(46, 63))
        c.addCurve(to: p(4, 34), control1: p(16, 63), control2: p(4, 52))
        c.addLine(to: p(4, 12)); c.closeSubpath()
        return c
    }
}

struct Escudo: View {
    let color: Color
    let nivel: Int?
    var ancho: CGFloat = 56
    var body: some View {
        let s = ancho / 62
        ZStack(alignment: .topLeading) {
            FormaEscudo().fill(color)
            Circle().fill(.white).frame(width: 30 * s, height: 30 * s).offset(x: 16 * s, y: 16 * s)
            Circle().fill(Color(hex: 0x1A1A1A)).frame(width: 12 * s, height: 12 * s).offset(x: 15 * s, y: 13 * s)
            Circle().fill(Color(hex: 0x1A1A1A)).frame(width: 12 * s, height: 12 * s).offset(x: 35 * s, y: 13 * s)
            Ellipse().fill(Color(hex: 0x1A1A1A)).frame(width: 9 * s, height: 11 * s).offset(x: 20.5 * s, y: 24.5 * s)
            Ellipse().fill(Color(hex: 0x1A1A1A)).frame(width: 9 * s, height: 11 * s).offset(x: 32.5 * s, y: 24.5 * s)
            Circle().fill(Color(hex: 0x1A1A1A)).frame(width: 4.8 * s, height: 4.8 * s).offset(x: 28.6 * s, y: 34.6 * s)
            if let n = nivel {
                Text(["I", "II", "III", "IV", "V"][max(0, min(4, n))]).font(.system(size: 11 * s, weight: .black)).foregroundStyle(Color(hex: 0x111111))
                    .frame(width: 62 * s).offset(y: 51 * s)
            }
        }
        .frame(width: ancho, height: ancho * 70 / 62)
        .accessibilityHidden(true)
    }
}

func claveHoy() -> String {
    let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"
    return f.string(from: Date())
}

func colorDe(_ hex: String) -> Color {
    let h = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
    return Color(hex: UInt32(h, radix: 16) ?? 0x9AA3AE)
}

enum PasoMP: Hashable { case actividad(MPIPhone.Actividad) }

struct MiPandariaView: View {
    @EnvironmentObject var tienda: Tienda
    @State private var aviso: String?
    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                if let m = tienda.mp {
                    if !m.visible { mensaje("eye.slash", L("Mi PandarIA está oculta", "Mi PandarIA is hidden", "O Mi PandarIA está oculto"), L("Puedes mostrarla de nuevo en el iPhone, en Mi PandarIA.", "You can show it again on your iPhone, in Mi PandarIA.", "Você pode mostrá-lo de novo no iPhone, no Mi PandarIA.")) }
                    else if !m.abierta { cerrada(m) }
                    else if m.terminada == true { mensaje("arrow.down.circle", L("La temporada terminó", "The season is over", "A temporada terminou"), L("Actualiza PandarIA en el iPhone para la siguiente.", "Update PandarIA on your iPhone for the next one.", "Atualize o PandarIA no iPhone para a próxima.")) }
                    else { contenido(m) }
                } else { SinDatos(s: .mipandaria) }
            }
            .padding(.horizontal, 2)
        }
        .defaultScrollAnchor(capturaAbajo ? UnitPoint.bottom : UnitPoint.top)
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle("Mi PandarIA")
        .navigationDestination(for: PasoMP.self) { p in
            switch p { case let .actividad(a): ActividadView(a: a) }
        }
        .avisoPremium($aviso)
    }

    func mensaje(_ icono: String, _ t: String, _ d: String) -> some View {
        VStack(spacing: 6) {
            Image(systemName: icono).font(.system(size: 26)).foregroundStyle(Color.pfDorado)
            Text(t).font(.headline).multilineTextAlignment(.center)
            Text(d).font(.system(size: 11)).foregroundStyle(Color.pfGris).multilineTextAlignment(.center)
        }
        .padding(.top, 6)
    }

    @ViewBuilder func cerrada(_ m: MPIPhone) -> some View {
        Escudo(color: Color(hex: 0x9AA3AE), nivel: nil, ancho: 50).opacity(0.6)
        Text(L("Se abre con tu constancia", "Opens with consistency", "Abre com sua constância")).font(.headline).multilineTextAlignment(.center)
        Text(L("3 entrenos o 7 días usando PandarIA", "3 workouts or 7 days using PandarIA", "3 treinos ou 7 dias usando o PandarIA")).font(.system(size: 11)).foregroundStyle(Color.pfGris).multilineTextAlignment(.center)
        if let p = m.prog {
            HStack(spacing: 4) {
                cuadro("\(p.ent)/3", L("entrenos", "workouts", "treinos"))
                cuadro("\(p.dias)/7", L("días", "days", "dias"))
            }
        }
    }

    func cuadro(_ v: String, _ t: String, _ color: Color = .white) -> some View {
        VStack(spacing: 0) {
            Text(v).font(.system(size: 16, weight: .semibold, design: .rounded)).monospacedDigit().foregroundStyle(color).lineLimit(1).minimumScaleFactor(0.6)
            Text(t).font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 6)
        .background(RoundedRectangle(cornerRadius: 10).fill(Color.pfTarjeta))
    }

    @ViewBuilder func contenido(_ m: MPIPhone) -> some View {
        if let r = m.rango {
            let c = colorDe(r.color)
            // 2.0 · el diseño nuevo del iPhone: los puntos de hoy en un anillo, junto al rango
            HStack(spacing: 9) {
                ZStack {
                    Anillo(progreso: Double(m.base ?? m.puntos ?? 0) / Double(max(1, m.max ?? 150)), color: .pfNaranja, grosor: 7)
                    VStack(spacing: 0) {
                        Text("\(m.puntos ?? 0)").font(.system(size: 21, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                        Text(L("de \(m.max ?? 150) hoy", "of \(m.max ?? 150) today", "de \(m.max ?? 150) hoje")).font(.system(size: 9)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                    }
                    .padding(.horizontal, 9)
                }
                .frame(width: 66, height: 66)
                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: 4) {
                        Escudo(color: c, nivel: nil, ancho: 13)
                        Text(L("RANGO \(r.r + 1) DE 7", "RANK \(r.r + 1) OF 7", "NÍVEL \(r.r + 1) DE 7")).font(.system(size: 9, weight: .bold)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.5)
                    }
                    Text(r.txt).font(.system(size: 16, weight: .bold)).lineLimit(2).minimumScaleFactor(0.65).fixedSize(horizontal: false, vertical: true)
                    GeometryReader { g in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Color.pfTarjeta2)
                            Capsule().fill(c).frame(width: g.size.width * CGFloat(min(1, max(0.02, r.pct / 100))))
                        }
                    }
                    .frame(height: 5)
                    Text(L("\(numero(r.falta)) para \(r.sig)", "\(numero(r.falta)) to \(r.sig)", "\(numero(r.falta)) para \(r.sig)"))
                        .font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(2).minimumScaleFactor(0.8)
                }
            }
            .tarjeta()
            .accessibilityElement(children: .combine)
        }
        if let n = m.racha, n > 0 {
            Label("\(n) " + (n == 1 ? L("día de racha", "day streak", "dia de sequência") : L("días de racha", "day streak", "dias de sequência")), systemImage: "flame.fill")
                .font(.system(size: 13, weight: .semibold)).foregroundStyle(Color.pfNaranja)
        }
        if let t = m.temporada {
            Text(t.n + " · " + (t.dias == 1 ? L("queda 1 día", "1 day left", "falta 1 dia") : L("quedan \(t.dias) días", "\(t.dias) days left", "faltam \(t.dias) dias")))
                .font(.system(size: 11)).foregroundStyle(Color.pfGris)
        }
        // 2.0 · ronda 2: los pasos de hoy
        if let p = m.pasos, p.day == claveHoy() {
            VStack(alignment: .leading, spacing: 4) {
                Label(p.t, systemImage: "figure.walk").font(.system(size: 13, weight: .semibold)).lineLimit(2).minimumScaleFactor(0.7)
                    .foregroundStyle(p.ok ? Color.pfVerde : .white)
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.pfTarjeta2)
                        Capsule().fill(p.ok ? Color.pfVerde : Color.pfNaranja).frame(width: g.size.width * CGFloat(min(1, Double(p.n) / Double(max(1, p.meta)))))
                    }
                }
                .frame(height: 4)
            }
            .tarjeta()
            .accessibilityElement(children: .combine)
        }
        // actividades de hoy
        if let acts = m.actividades, !acts.isEmpty {
            Rotulo(t: L("Actividades de hoy", "Today’s activities", "Atividades de hoje"))
            ForEach(acts) { a in
                if a.hecha {
                    filaActividad(a, bloqueada: false).opacity(0.75)
                } else if tienda.premium && a.fases != nil {
                    NavigationLink(value: PasoMP.actividad(a)) { filaActividad(a, bloqueada: false) }.buttonStyle(.plain)
                } else {
                    Button {
                        aviso = L("Empezar las actividades de Mi PandarIA desde el reloj es Premium. Hazla en el iPhone.", "Starting Mi PandarIA activities on the watch is Premium. Do it on your iPhone.", "Começar as atividades do Mi PandarIA no relógio é Premium. Faça no iPhone.")
                    } label: { filaActividad(a, bloqueada: true) }.buttonStyle(.plain)
                }
            }
        }
        // misiones (Premium)
        if tienda.premium, let hoy = m.hoy {
            Rotulo(t: L("Misiones de hoy", "Today’s missions", "Missões de hoje"))
            VStack(spacing: 5) {
                ForEach(hoy) { x in
                    HStack(spacing: 6) {
                        Image(systemName: x.ok ? "checkmark.circle.fill" : "circle").font(.system(size: 13)).foregroundStyle(x.ok ? Color.pfVerde : Color.pfGris)
                        Text(x.n).font(.system(size: 13)).foregroundStyle(x.ok ? .white : Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                        Spacer(minLength: 0)
                        Text("+\(x.pts)").font(.system(size: 11, weight: .semibold)).monospacedDigit().foregroundStyle(x.ok ? Color.pfDorado : Color.pfGris)
                    }
                    .accessibilityElement(children: .combine)
                }
                if let o = m.otros {
                    Text(L("También hoy", "Also today", "Também hoje") + ": " + o).font(.system(size: 11)).foregroundStyle(Color.pfGris).frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            .tarjeta()
            if let retos = m.retos, !retos.isEmpty {
                Rotulo(t: L("Retos", "Challenges", "Desafios"))
                ForEach(retos) { x in
                    VStack(alignment: .leading, spacing: 3) {
                        HStack(spacing: 4) {
                            Text(etiquetaReto(x.tipo)).font(.system(size: 9, weight: .bold)).foregroundStyle(Color.pfDorado).kerning(0.5)
                            Spacer(minLength: 0)
                            Text(x.ok ? "✓ +\(x.bono)" : "+\(x.bono)").font(.system(size: 10, weight: .semibold)).foregroundStyle(x.ok ? Color.pfVerde : Color.pfGris)
                        }
                        Text(x.t).font(.system(size: 13, weight: .semibold)).lineLimit(2).minimumScaleFactor(0.8)
                        GeometryReader { g in
                            ZStack(alignment: .leading) {
                                Capsule().fill(Color.pfTarjeta2)
                                Capsule().fill(x.ok ? Color.pfVerde : Color.pfDorado).frame(width: g.size.width * CGFloat(x.meta > 0 ? min(1, Double(x.v) / Double(x.meta)) : 0))
                            }
                        }
                        .frame(height: 4)
                        Text("\(x.v)/\(x.meta)").font(.system(size: 10)).monospacedDigit().foregroundStyle(Color.pfGris)
                    }
                    .tarjeta()
                    .accessibilityElement(children: .combine)
                }
            }
        } else if !tienda.premium {
            FilaAccion(icono: "flag.checkered", texto: L("Misiones y retos", "Missions and challenges", "Missões e desafios"),
                       detalle: L("Con su progreso, en la muñeca", "With their progress, on your wrist", "Com o progresso, no pulso"),
                       color: .pfDorado, bloqueada: true, valor: 0) {
                aviso = L("Las misiones con su progreso en el reloj son Premium", "Missions with their progress on the watch are Premium", "As missões com o progresso no relógio são Premium")
            }
        }
    }

    func etiquetaReto(_ t: String) -> String {
        switch t {
        case "semana": return L("ESTA SEMANA", "THIS WEEK", "ESTA SEMANA")
        case "mes": return L("ESTE MES", "THIS MONTH", "ESTE MÊS")
        default: return L("TEMPORADA", "SEASON", "TEMPORADA")
        }
    }

    func filaActividad(_ a: MPIPhone.Actividad, bloqueada: Bool) -> some View {
        HStack(spacing: 8) {
            Image(systemName: a.hecha ? "checkmark" : "figure.cooldown").font(.system(size: 13, weight: .semibold))
                .foregroundStyle(a.hecha ? Color.pfVerde : (bloqueada ? Color.pfGris : Color.pfDorado))
                .frame(width: 26, height: 26).background(Circle().fill((a.hecha ? Color.pfVerde : (bloqueada ? Color.pfGris : Color.pfDorado)).opacity(0.16)))
            VStack(alignment: .leading, spacing: 0) {
                Text(a.n).font(.system(size: 14, weight: .semibold)).foregroundStyle(bloqueada ? Color.pfGris : .white).lineLimit(2).minimumScaleFactor(0.8)
                Text(a.hecha ? L("Hecha hoy", "Done today", "Feita hoje") : "\(a.min) min · +15 " + L("puntos", "points", "pontos")).font(.system(size: 11)).foregroundStyle(Color.pfGris)
            }
            Spacer(minLength: 0)
            if bloqueada { Image(systemName: "lock.fill").font(.system(size: 11)).foregroundStyle(Color.pfDorado) }
            else if !a.hecha { Image(systemName: "play.fill").font(.system(size: 11, weight: .bold)).foregroundStyle(Color.pfSobreNaranja).frame(width: 24, height: 24).background(Circle().fill(Color.pfDorado)) }
        }
        .tarjeta()
        .accessibilityElement(children: .combine)
    }
}

// Premium: antes de empezar una actividad, qué se va a hacer
struct ActividadView: View {
    @EnvironmentObject var tienda: Tienda
    let a: MPIPhone.Actividad
    var body: some View {
        let ejs = ejercicios()
        ScrollView {
            VStack(alignment: .leading, spacing: 6) {
                Text("\(a.min) min · " + L("con descansos", "with rests", "com descansos")).font(.system(size: 11)).foregroundStyle(Color.pfGris)
                ForEach(ejs, id: \.ex) { f in
                    HStack(spacing: 8) {
                        if let ex = f.ex { Monigote(id: ex, animado: false).frame(width: 30, height: 30).clipShape(RoundedRectangle(cornerRadius: 7)) }
                        Text(f.n).font(.system(size: 14, weight: .semibold)).lineLimit(2).minimumScaleFactor(0.8)
                        Spacer(minLength: 0)
                    }
                    .tarjeta()
                }
                BotonPrincipal(texto: L("Empezar", "Start", "Começar"), icono: "play.fill", color: .pfDorado) { tienda.empezarActividad(a) }
                    .padding(.top, 4)
            }
            .padding(.horizontal, 2)
        }
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(a.n)
    }
    // los ejercicios de la actividad, cada uno una vez y en orden
    func ejercicios() -> [MPIPhone.Fase] {
        var vistos = Set<String>(), out: [MPIPhone.Fase] = []
        for f in a.fases ?? [] where f.t == "work" { let k = f.ex ?? f.n; if !vistos.contains(k) { vistos.insert(k); out.append(f) } }
        return out
    }
}

// Subir de rango: escudo grande, nombre del rango nuevo y vibración (se va sola o al tocar)
struct CelebracionView: View {
    @EnvironmentObject var tienda: Tienda
    let r: MPIPhone.Rango
    @State private var ver = false
    var body: some View {
        VStack(spacing: 8) {
            Escudo(color: colorDe(r.color), nivel: r.nivel, ancho: 70)
                .scaleEffect(ver ? 1 : 0.4).rotationEffect(.degrees(ver ? 0 : -12))
            Text(L("¡Subiste de rango!", "You ranked up!", "Você subiu de nível!")).font(.system(size: 13, weight: .semibold)).foregroundStyle(Color.pfGris)
            Text(r.txt).font(.system(size: 22, weight: .bold)).foregroundStyle(colorDe(r.color)).lineLimit(1).minimumScaleFactor(0.6)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.black.ignoresSafeArea())
        .onTapGesture { withAnimation { tienda.celebracion = nil } }
        .onAppear { withAnimation(.spring(response: 0.5, dampingFraction: 0.55)) { ver = true } }
        .task { try? await Task.sleep(nanoseconds: 4_500_000_000); withAnimation { tienda.celebracion = nil } }
        .accessibilityElement(children: .combine)
    }
}
