import SwiftUI

// Paleta del reloj: el tema oscuro del iPhone adaptado a fondo negro (documento de diseño del reloj, fase 1)
extension Color {
    init(hex: UInt32) { self.init(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255) }
    static let pfNaranja = Color(hex: 0xFF7A1A)       // marca, acciones, selección
    static let pfSobreNaranja = Color(hex: 0x1A0D02)  // texto sobre naranja
    static let pfFondo = Color.black
    static let pfSuperficie = Color(hex: 0x181C23)
    static let pfTarjeta = Color(hex: 0x1F242D)
    static let pfTarjeta2 = Color(hex: 0x282E39)
    static let pfBorde = Color(hex: 0x2F3642)
    static let pfGris = Color(hex: 0x9099A8)
    static let pfVerde = Color(hex: 0x2FD27A)          // hecho / éxito
    static let pfAgua = Color(hex: 0x4AA8FF)           // agua
    static let pfDorado = Color(hex: 0xFFC83D)         // logros, Premium
    static let pfVioleta = Color(hex: 0xB77AFF)        // ayuno
    static let pfNutricion = Color(hex: 0x2FD27A)
}

// Tarjeta de la casa: fondo #1F242D, borde fino #2F3642, esquinas redondeadas
struct Tarjeta: ViewModifier {
    var borde: Color = .pfBorde
    var grosor: CGFloat = 1
    func body(content: Content) -> some View {
        content.padding(.horizontal, 10).padding(.vertical, 8)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Color.pfTarjeta))
            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(borde, lineWidth: grosor))
    }
}
extension View { func tarjeta(borde: Color = .pfBorde, grosor: CGFloat = 1) -> some View { modifier(Tarjeta(borde: borde, grosor: grosor)) } }

// Marca de Premium: candado pequeño + «PREMIUM» en dorado
struct EtiquetaPremium: View {
    var body: some View {
        HStack(spacing: 2) { Image(systemName: "lock.fill"); Text("PREMIUM") }
            .font(.system(size: 9, weight: .bold)).foregroundStyle(Color.pfDorado)
            .padding(.horizontal, 5).padding(.vertical, 2)
            .background(Capsule().fill(Color.pfDorado.opacity(0.15)))
    }
}

// Aviso breve cuando un usuario gratis toca algo de Premium (sin ventanas de venta: se va solo en 2,5 s)
struct AvisoPremium: ViewModifier {
    @EnvironmentObject var tienda: Tienda
    @Binding var texto: String?
    func body(content: Content) -> some View {
        content.overlay(alignment: .bottom) {
            if let t = texto {
                VStack(spacing: 2) {
                    EtiquetaPremium()
                    Text(t).font(.caption2).multilineTextAlignment(.center).fixedSize(horizontal: false, vertical: true)
                    // 1.13: si aún puede usar la prueba, se ofrece; si ya la usó (o pagó y canceló), se dice cómo se desbloquea
                    Text(tienda.prueba ? L("Pruébalo 7 días gratis en el iPhone", "Try it free for 7 days on your iPhone", "Experimente 7 dias grátis no iPhone")
                                       : L("Se desbloquea con PandarIA Premium", "Unlock it with PandarIA Premium", "Desbloqueie com o PandarIA Premium"))
                        .font(.system(size: 10, weight: .semibold)).foregroundStyle(tienda.prueba ? Color.pfDorado : Color.pfGris).multilineTextAlignment(.center)
                }
                .padding(8).frame(maxWidth: .infinity)
                .background(RoundedRectangle(cornerRadius: 12).fill(Color.pfSuperficie))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.pfDorado.opacity(0.5), lineWidth: 1))
                // 1.13 (auditoría): solo opacidad (con el desplazamiento, a mitad de la animación el texto se veía dos veces)
                .transition(.opacity)
                .id(t)
                .onTapGesture { texto = nil }
                .task(id: t) { try? await Task.sleep(nanoseconds: 2_500_000_000); withAnimation { texto = nil } }
            }
        }
        .animation(.easeOut(duration: 0.2), value: texto)
    }
}
extension View { func avisoPremium(_ t: Binding<String?>) -> some View { modifier(AvisoPremium(texto: t)) } }

// Estado de la conexión, discreto: solo aparece si no hay iPhone o hay entrenos esperando a sincronizar
struct EstadoConexion: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        if tienda.pendientesN > 0 {
            Label(L("Pendiente", "Pending", "Pendente"), systemImage: "arrow.triangle.2.circlepath")
                .font(.system(size: 10, weight: .semibold)).foregroundStyle(Color.pfDorado).labelStyle(.iconOnly)
                .accessibilityLabel(L("Entrenos pendientes de sincronizar", "Workouts waiting to sync", "Treinos aguardando sincronizar"))
        } else if !tienda.iphoneCerca {
            Image(systemName: "iphone.slash").font(.system(size: 11, weight: .semibold)).foregroundStyle(Color.pfGris)
                .accessibilityLabel(L("Sin conexión con el iPhone", "No connection to iPhone", "Sem conexão com o iPhone"))
        }
    }
}

struct ContentView: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        principal
            .modifier(ForzarAOD())
            .onOpenURL { tienda.abrir($0) }   // 1.13: al tocar una complicación
            // 1.13 · subir de rango en Mi PandarIA: celebración corta encima de todo (también en gratis)
            .overlay { if let c = tienda.celebracion { CelebracionView(r: c).transition(.opacity) } }
            .alert(tienda.aviso ?? "", isPresented: Binding(get: { tienda.aviso != nil }, set: { if !$0 { tienda.aviso = nil } })) {
                Button("OK", role: .cancel) { tienda.aviso = nil }
            }
            // Empezar desde el reloj: mientras el iPhone contesta
            .overlay {
                if tienda.conectando != nil {
                    VStack(spacing: 8) {
                        ProgressView()
                        Text(L("Conectando con el iPhone…", "Connecting to your iPhone…", "Conectando ao iPhone…")).font(.footnote).multilineTextAlignment(.center)
                        Button(L("Cancelar", "Cancel", "Cancelar")) { tienda.conectando = nil }.font(.footnote)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity).background(Color.black.opacity(0.92).ignoresSafeArea())
                }
            }
    }
    @ViewBuilder var principal: some View {
        // Con un entreno en marcha, el entreno ocupa la app (sin la X de cerrar: se termina desde Controles)
        if tienda.esDemo && ProcessInfo.processInfo.arguments.contains("-complicaciones") {
            PruebaComplicaciones(d: tienda.datosComplicacionDemo())
        } else if let f = tienda.fasesVivo {
            FasesVivoView(f: f)          // 1.13: intervalos o clase guiada del iPhone (en la clase, encima del entreno)
        } else if let e = tienda.enCurso {
            EnVivoView(e: e)
        } else if let i = tienda.intervalos {
            IntervalosView(s: i)
        } else if let r = tienda.resumenFin {
            ResumenView(r: r)
        } else if tienda.conectado {
            NavigationStack(path: $tienda.ruta) { InicioView() }
        } else {
            Bienvenida()
        }
    }
}

// Sin datos del iPhone todavía
struct Bienvenida: View {
    @State private var latido = false
    private var version: String {
        let v = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
        let b = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""
        return "\(v) (\(b))"
    }
    var body: some View {
        ScrollView {
            VStack(spacing: 8) {
                Image("Logo").resizable().scaledToFit().frame(width: 64, height: 64)
                    .scaleEffect(latido ? 1.06 : 1.0)
                    .animation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true), value: latido)
                (Text("PandarIA ").foregroundColor(.white) + Text("Fit").foregroundColor(.pfNaranja))
                    .font(.system(.headline, design: .rounded).weight(.bold))
                Text(L("¡Hola! 👋", "Hi! 👋", "Olá! 👋")).font(.title3.weight(.semibold))
                Label(L("Abre PandarIA en tu iPhone", "Open PandarIA on your iPhone", "Abra o PandarIA no iPhone"), systemImage: "iphone.gen3")
                    .font(.footnote).foregroundStyle(.secondary).multilineTextAlignment(.center)
                Text(version).font(.system(size: 10, design: .monospaced)).foregroundStyle(.tertiary).padding(.top, 4)
            }
            .frame(maxWidth: .infinity)
        }
        .background(Color.pfFondo.ignoresSafeArea())
        .onAppear { latido = true }
    }
}

// Inicio: la tarjeta de Entreno destaca arriba; debajo, filas compactas de las demás secciones (se recorren con la corona)
struct InicioView: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                ForEach(tienda.secciones) { s in
                    NavigationLink(value: s) {
                        if s == .entreno { TarjetaEntreno() } else { FilaSeccion(s: s) }
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(.horizontal, 2)
        }
        .navigationTitle {
            Text("PandarIA ").foregroundColor(.white) + Text("Fit").foregroundColor(.pfNaranja)
        }
        .toolbar { ToolbarItem(placement: .topBarTrailing) { EstadoConexion() } }
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationDestination(for: Seccion.self) { s in
            switch s {
            case .entreno: EntrenoView()
            case .agua: AguaView()
            case .ayuno: AyunoView()
            case .nutricion: NutricionView()
            case .mipandaria: MiPandariaView()
            }
        }
    }
}

func colorSeccion(_ s: Seccion) -> Color {
    switch s {
    case .entreno: return .pfNaranja
    case .nutricion: return .pfNutricion
    case .agua: return .pfAgua
    case .ayuno: return .pfVioleta
    case .mipandaria: return .pfDorado
    }
}

struct TarjetaEntreno: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        HStack(spacing: 8) {
            VStack(alignment: .leading, spacing: 2) {
                Label(L("ENTRENO", "WORKOUT", "TREINO"), systemImage: "dumbbell.fill")
                    .font(.system(size: 11, weight: .bold)).foregroundStyle(Color.pfNaranja)
                if let h = tienda.hoy {
                    Text(h.nombre).font(.headline).lineLimit(2).minimumScaleFactor(0.75).foregroundStyle(.white)
                    Text("\(h.ejercicios.count) " + L("ejercicios", "exercises", "exercícios") + " · ~\(h.minutos) min")
                        .font(.system(size: 11)).foregroundStyle(Color.pfGris)
                } else {
                    Text(L("Tus rutinas", "Your routines", "Suas rotinas")).font(.headline).foregroundStyle(.white)
                    Text(L("Hoy, descanso o la que quieras", "Rest day or any routine", "Descanso ou a que quiser")).font(.system(size: 11)).foregroundStyle(Color.pfGris)
                }
            }
            Spacer(minLength: 0)
            if tienda.premium {
                Image(systemName: "play.fill").font(.system(size: 14, weight: .bold)).foregroundStyle(Color.pfSobreNaranja)
                    .frame(width: 32, height: 32).background(Circle().fill(Color.pfNaranja))
            } else {
                Image(systemName: "chevron.right").font(.system(size: 12, weight: .bold)).foregroundStyle(Color.pfNaranja)
                    .frame(width: 28, height: 28).background(Circle().fill(Color.pfNaranja.opacity(0.16)))
            }
        }
        .tarjeta(borde: .pfNaranja.opacity(0.85), grosor: 1.5)
        .accessibilityElement(children: .combine)
    }
}

struct FilaSeccion: View {
    @EnvironmentObject var tienda: Tienda
    let s: Seccion
    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: s.simbolo).font(.system(size: 13, weight: .semibold)).foregroundStyle(colorSeccion(s))
                .frame(width: 28, height: 28).background(Circle().fill(colorSeccion(s).opacity(0.16)))
            VStack(alignment: .leading, spacing: 0) {
                Text(s.nombre).font(.system(size: 15, weight: .semibold)).foregroundStyle(.white).lineLimit(1).minimumScaleFactor(0.8)
                Text(tienda.dato(s)).font(.system(size: 11)).foregroundStyle(Color.pfGris).lineLimit(2).minimumScaleFactor(0.8)
            }
            Spacer(minLength: 0)
            Image(systemName: "chevron.right").font(.system(size: 10, weight: .semibold)).foregroundStyle(Color.pfBorde)
        }
        .tarjeta()
        .accessibilityElement(children: .combine)
    }
}

// Entreno: el plan de hoy destacado arriba y luego tus rutinas
struct EntrenoView: View {
    @EnvironmentObject var tienda: Tienda
    @State private var aviso: String?
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 6) {
                if let hoy = tienda.hoy {
                    Text(L("PLAN DE HOY", "TODAY’S PLAN", "PLANO DE HOJE")).font(.system(size: 10, weight: .bold)).foregroundStyle(Color.pfGris).kerning(0.6).padding(.leading, 4)
                    NavigationLink(value: hoy) { FilaRutina(r: hoy, destacada: true) }.buttonStyle(.plain)
                }
                let otras = tienda.rutinas.filter { $0.id != tienda.hoy?.id }
                if !otras.isEmpty {
                    Text(L("TUS RUTINAS", "YOUR ROUTINES", "SUAS ROTINAS")).font(.system(size: 10, weight: .bold)).foregroundStyle(Color.pfGris).kerning(0.6).padding(.leading, 4).padding(.top, 4)
                    ForEach(otras) { r in NavigationLink(value: r) { FilaRutina(r: r, destacada: false) }.buttonStyle(.plain) }
                }
                // 1.13 · últimos entrenos: gratis solo el último sin detalle; Premium los 10 últimos con detalle
                if !tienda.ultimos.isEmpty {
                    Text(L("ÚLTIMOS ENTRENOS", "RECENT WORKOUTS", "ÚLTIMOS TREINOS")).font(.system(size: 10, weight: .bold)).foregroundStyle(Color.pfGris).kerning(0.6).padding(.leading, 4).padding(.top, 4)
                    if tienda.premium {
                        ForEach(tienda.ultimos) { u in NavigationLink(value: u) { FilaUltimo(u: u, conDetalle: true) }.buttonStyle(.plain) }
                    } else {
                        if let u = tienda.ultimos.first { FilaUltimo(u: u, conDetalle: false) }
                        FilaAccion(icono: "clock.arrow.circlepath", texto: L("Los 10 últimos, con detalle", "The last 10, in detail", "Os 10 últimos, com detalhe"),
                                   color: .pfNaranja, bloqueada: true, valor: 0) {
                            aviso = L("Ver tus últimos entrenos con detalle en el reloj es Premium", "Seeing your recent workouts in detail on the watch is Premium", "Ver seus últimos treinos com detalhe no relógio é Premium")
                        }
                    }
                }
            }
            .padding(.horizontal, 2)
        }
        .defaultScrollAnchor(capturaAbajo ? UnitPoint.bottom : UnitPoint.top)
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(L("Entreno", "Workout", "Treino"))
        .navigationDestination(for: Rutina.self) { r in RutinaView(r: r) }
        .navigationDestination(for: Ultimo.self) { u in UltimoView(u: u) }
        .avisoPremium($aviso)
    }
}

struct FilaRutina: View {
    @EnvironmentObject var tienda: Tienda
    let r: Rutina
    let destacada: Bool
    var body: some View {
        HStack(spacing: 8) {
            VStack(alignment: .leading, spacing: 1) {
                Text(r.nombre).font(.system(size: 15, weight: .semibold)).foregroundStyle(.white).lineLimit(2).minimumScaleFactor(0.8)
                Text(destacada ? "\(r.ejercicios.count) " + L("ejercicios", "exercises", "exercícios") + " · ~\(r.minutos) min" : r.ultima)
                    .font(.system(size: 11)).foregroundStyle(Color.pfGris)
            }
            Spacer(minLength: 0)
            if destacada && tienda.premium {
                Image(systemName: "play.fill").font(.system(size: 12, weight: .bold)).foregroundStyle(Color.pfSobreNaranja)
                    .frame(width: 28, height: 28).background(Circle().fill(Color.pfNaranja))
            } else {
                Image(systemName: "chevron.right").font(.system(size: 10, weight: .semibold)).foregroundStyle(Color.pfBorde)
            }
        }
        .tarjeta(borde: destacada ? .pfNaranja.opacity(0.85) : .pfBorde, grosor: destacada ? 1.5 : 1)
    }
}

extension Rutina: Hashable { func hash(into h: inout Hasher) { h.combine(id) } }

// Detalle de la rutina con «Empezar»
// 2.0 (Eddy, 26 dic) · semana de recuperación: los pesos y las series de hoy ya vienen más livianos
struct AvisoDescarga: View {
    let texto: String
    var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            Label(texto, systemImage: "arrow.down.heart.fill").font(.system(size: 13, weight: .semibold)).foregroundStyle(Color.pfAgua)
            Text(L("Hoy, más liviano. Después vuelves a tus pesos.", "Lighter today. Then you go back to your weights.", "Hoje, mais leve. Depois você volta aos seus pesos.")).font(.system(size: 11)).foregroundStyle(Color.pfGris).fixedSize(horizontal: false, vertical: true)
        }
        .tarjeta()
    }
}

struct RutinaView: View {
    @EnvironmentObject var tienda: Tienda
    let r: Rutina
    @State private var aviso: String?
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 5) {
                if let d = r.desc { AvisoDescarga(texto: d) }
                ForEach(r.ejercicios) { e in
                    HStack(spacing: 8) {
                        Monigote(id: e.ex, animado: false).frame(width: 30, height: 30).clipShape(RoundedRectangle(cornerRadius: 7))
                        VStack(alignment: .leading, spacing: 0) {
                            Text(e.nombre).font(.system(size: 14, weight: .semibold)).lineLimit(2).minimumScaleFactor(0.8)
                            Text(e.porTiempo ? "\(e.series.count) × \(textoTiempo(e.series.first?.reps ?? 0))"
                                 : "\(e.series.count) × \(e.series.first?.reps ?? 0)" + ((e.series.first?.kg ?? 0) > 0 ? " · \(textoKg(e.series.first!.kg, lb: e.enLb)) \(e.unidad)" : ""))
                                .font(.system(size: 11)).foregroundStyle(Color.pfGris)
                        }
                    }
                    .tarjeta()
                }
                if tienda.premium {
                    Button { tienda.empezar(r) } label: {
                        Label(L("Empezar", "Start", "Começar"), systemImage: "play.fill").frame(maxWidth: .infinity).fontWeight(.semibold)
                    }
                    .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(Color.pfSobreNaranja)
                    .padding(.top, 4)
                } else {
                    // 1.13 (6 dic): empezar desde el reloj es Premium. Gratis empieza en el iPhone y el reloj se abre solo.
                    Button { aviso = L("Empezar desde el reloj es Premium", "Starting from the watch is Premium", "Começar pelo relógio é Premium") } label: {
                        HStack(spacing: 6) {
                            Label(L("Empezar", "Start", "Começar"), systemImage: "play.fill").fontWeight(.semibold).foregroundStyle(Color.pfGris)
                            Spacer(minLength: 0)
                            Image(systemName: "lock.fill").font(.system(size: 11)).foregroundStyle(Color.pfDorado)
                        }
                    }
                    .padding(.top, 4)
                    Label(L("Empieza en el iPhone: el reloj se abre solo", "Start on your iPhone: the watch opens by itself", "Comece no iPhone: o relógio abre sozinho"), systemImage: "iphone.gen3")
                        .font(.system(size: 10)).foregroundStyle(Color.pfGris).multilineTextAlignment(.center).frame(maxWidth: .infinity)
                }
            }
            .padding(.horizontal, 2)
        }
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(r.nombre)
        .avisoPremium($aviso)
    }
}
