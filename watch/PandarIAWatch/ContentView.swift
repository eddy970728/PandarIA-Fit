import SwiftUI

// Colores de la app (los mismos del iPhone)
extension Color {
    static let pfNaranja = Color(red: 1.0, green: 0.478, blue: 0.102)
    static let pfFondo = Color(red: 0.071, green: 0.082, blue: 0.102)
    static let pfAgua = Color(red: 0.392, green: 0.824, blue: 1.0)
    static let pfVerde = Color(red: 0.188, green: 0.820, blue: 0.345)
}

struct ContentView: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        principal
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
        if let e = tienda.enCurso {
            EnVivoView(e: e)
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

// Lista de secciones: se recorre con la corona y se entra tocando
struct InicioView: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        List(tienda.secciones) { s in
            NavigationLink(value: s) {
                HStack(spacing: 10) {
                    Image(systemName: s.simbolo).font(.title3).foregroundStyle(color(s)).frame(width: 26)
                    VStack(alignment: .leading, spacing: 1) {
                        Text(s.nombre).font(.headline)
                        Text(tienda.dato(s)).font(.caption2).foregroundStyle(.secondary).lineLimit(2)
                    }
                }
                .padding(.vertical, 4)
            }
        }
        .navigationTitle {
            Text("PandarIA ").foregroundColor(.white) + Text("Fit").foregroundColor(.pfNaranja)
        }
        .navigationDestination(for: Seccion.self) { s in
            switch s {
            case .entreno: EntrenoView()
            default: ProximamenteView(seccion: s)
            }
        }
    }
    func color(_ s: Seccion) -> Color {
        switch s {
        case .entreno: return .pfNaranja
        case .nutricion: return .pfVerde
        case .agua: return .pfAgua
        case .ayuno: return .purple
        case .mipandaria: return .yellow
        }
    }
}

struct ProximamenteView: View {
    @EnvironmentObject var tienda: Tienda
    let seccion: Seccion
    var body: some View {
        VStack(spacing: 8) {
            Image(systemName: seccion.simbolo).font(.largeTitle).foregroundStyle(Color.pfNaranja)
            Text(tienda.dato(seccion)).font(.headline).multilineTextAlignment(.center)
            Text(L("Muy pronto en el reloj", "Coming soon to the watch", "Em breve no relógio")).font(.footnote).foregroundStyle(.secondary)
        }
        .navigationTitle(seccion.nombre)
    }
}

// Entreno: el plan de hoy arriba y luego las rutinas
struct EntrenoView: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        List {
            if let hoy = tienda.hoy {
                Section(L("Plan de hoy", "Today’s plan", "Plano de hoje")) {
                    NavigationLink(value: hoy) { FilaRutina(r: hoy, destacada: true) }
                        .listRowBackground(RoundedRectangle(cornerRadius: 14).stroke(Color.pfNaranja, lineWidth: 1.5).background(RoundedRectangle(cornerRadius: 14).fill(Color.white.opacity(0.08))))
                }
            }
            Section(L("Tus rutinas", "Your routines", "Suas rotinas")) {
                ForEach(tienda.rutinas.filter { $0.id != tienda.hoy?.id }) { r in
                    NavigationLink(value: r) { FilaRutina(r: r, destacada: false) }
                }
            }
        }
        .navigationTitle(L("Entreno", "Workout", "Treino"))
        .navigationDestination(for: Rutina.self) { r in RutinaView(r: r) }
    }
}

struct FilaRutina: View {
    let r: Rutina
    let destacada: Bool
    var body: some View {
        HStack(spacing: 8) {
            if destacada { Image(systemName: "play.fill").foregroundStyle(Color.pfNaranja) }
            VStack(alignment: .leading, spacing: 1) {
                Text(r.nombre).font(.headline).lineLimit(2)
                Text(destacada ? "\(r.ejercicios.count) " + L("ejercicios", "exercises", "exercícios") + " · \(r.minutos) min" : r.ultima)
                    .font(.caption2).foregroundStyle(.secondary)
            }
        }
        .padding(.vertical, 3)
    }
}

extension Rutina: Hashable { func hash(into h: inout Hasher) { h.combine(id) } }

// Detalle de la rutina con «Empezar»
struct RutinaView: View {
    @EnvironmentObject var tienda: Tienda
    let r: Rutina
    var body: some View {
        List {
            ForEach(r.ejercicios) { e in
                VStack(alignment: .leading, spacing: 1) {
                    Text(e.nombre).font(.headline).lineLimit(2)
                    Text(e.porTiempo ? "\(e.series.count) × \(textoTiempo(e.series.first?.reps ?? 0))"
                         : "\(e.series.count) × \(e.series.first?.reps ?? 0)" + ((e.series.first?.kg ?? 0) > 0 ? " · \(textoKg(e.series.first!.kg)) kg" : ""))
                        .font(.caption2).foregroundStyle(.secondary)
                }
            }
            Button {
                tienda.empezar(r)
            } label: {
                Label(L("Empezar", "Start", "Começar"), systemImage: "play.fill").frame(maxWidth: .infinity).fontWeight(.semibold)
            }
            .listRowBackground(Color.clear)
            .buttonStyle(.borderedProminent)
            .tint(.pfNaranja)
            .foregroundStyle(.black)
        }
        .navigationTitle(r.nombre)
    }
}
