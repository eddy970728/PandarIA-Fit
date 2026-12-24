import SwiftUI
import WatchKit

// 1.13 · Agua en el reloj.
// Gratis: el anillo del día, «+ un vaso» del tamaño que tengas en el iPhone y «Deshacer».
// Premium: otra cantidad con la corona, otras bebidas (café, té, leche…) y «Día de calor».
enum PasoAgua: Hashable { case otra, bebidas, bebida(Alim) }

struct AguaView: View {
    @EnvironmentObject var tienda: Tienda
    @State private var aviso: String?
    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                if let a = tienda.agua { contenido(a) } else { SinDatos(s: .agua) }
            }
            .padding(.horizontal, 2)
        }
        .defaultScrollAnchor(capturaAbajo ? UnitPoint.bottom : UnitPoint.top)
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(L("Agua", "Water", "Água"))
        .navigationDestination(for: PasoAgua.self) { p in
            switch p {
            case .otra: OtraCantidadView()
            case .bebidas: BebidasView()
            case let .bebida(b): CantidadView(f: b, bebida: true)
            }
        }
        .avisoPremium($aviso)
    }

    @ViewBuilder func contenido(_ a: AguaIPhone) -> some View {
        let ml = tienda.aguaML, meta = max(a.meta, 1)
        if let m = a.masc, MascotaAgua.hay(m) {
            HStack(spacing: 10) {
                MascotaAgua(m: m, ml: ml, meta: meta).frame(width: 84, height: 98)
                VStack(alignment: .leading, spacing: 0) {
                    Text(textoML(ml)).font(.system(size: 22, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.55)
                    Text(L("de", "of", "de") + " " + textoML(a.meta)).font(.system(size: 12)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                }
                Spacer(minLength: 0)
            }
            .accessibilityElement(children: .combine)
        } else {
            ZStack {
                Anillo(progreso: ml / meta, color: .pfAgua, grosor: 8)
                VStack(spacing: 0) {
                    Image(systemName: "drop.fill").font(.system(size: 12)).foregroundStyle(Color.pfAgua)
                    Text(textoML(ml)).font(.system(size: 22, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                    Text(L("de", "of", "de") + " " + textoML(a.meta)).font(.system(size: 11)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                }
                .padding(.horizontal, 12)
            }
            .frame(width: 100, height: 100)
            .accessibilityElement(children: .combine)
        }
        if ml >= meta {
            Label(L("¡Meta cumplida!", "Goal reached!", "Meta cumprida!"), systemImage: "checkmark.seal.fill")
                .font(.system(size: 12, weight: .semibold)).foregroundStyle(Color.pfAgua)
        }
        BotonPrincipal(texto: "\(a.vaso.n) · \(textoML(a.vaso.ml))", icono: "plus", color: .pfAgua) { tienda.tomarAgua(a.vaso.ml, nombre: a.vaso.n) }
        if let u = tienda.ultimoAgua {
            Button { tienda.deshacerAgua() } label: {
                Label(L("Deshacer", "Undo", "Desfazer") + " · " + textoML(u.ml), systemImage: "arrow.uturn.backward").frame(maxWidth: .infinity).lineLimit(1).minimumScaleFactor(0.7)
            }
            .buttonStyle(.bordered).font(.footnote)
        }
        Rotulo(t: L("Más opciones", "More options", "Mais opções"))
        FilaAccion(icono: "dial.medium", texto: L("Otra cantidad", "Other amount", "Outra quantidade"), detalle: L("Con la corona", "With the crown", "Com a coroa"),
                   color: .pfAgua, bloqueada: !tienda.premium, valor: PasoAgua.otra) {
            aviso = L("Elegir la cantidad desde el reloj es Premium", "Choosing the amount on the watch is Premium", "Escolher a quantidade no relógio é Premium")
        }
        FilaAccion(icono: "cup.and.saucer.fill", texto: L("Otras bebidas", "Other drinks", "Outras bebidas"), detalle: L("Café, té, leche…", "Coffee, tea, milk…", "Café, chá, leite…"),
                   color: .pfAgua, bloqueada: !tienda.premium || (a.bebidas ?? []).isEmpty, valor: PasoAgua.bebidas) {
            aviso = L("Apuntar otras bebidas desde el reloj es Premium", "Logging other drinks on the watch is Premium", "Registrar outras bebidas no relógio é Premium")
        }
        if tienda.premium {
            Toggle(isOn: Binding(get: { tienda.calorHoy }, set: { tienda.diaCalor($0) })) {
                VStack(alignment: .leading, spacing: 0) {
                    Label(L("Día de calor", "Hot day", "Dia de calor"), systemImage: "sun.max.fill").font(.system(size: 14, weight: .semibold))
                    Text(L("Sube la meta de hoy", "Raises today’s goal", "Aumenta a meta de hoje")).font(.system(size: 11)).foregroundStyle(Color.pfGris)
                }
            }
            .tint(.pfAgua)
            .tarjeta()
        } else {
            FilaAccion(icono: "sun.max.fill", texto: L("Día de calor", "Hot day", "Dia de calor"), color: .pfAgua, bloqueada: true, valor: PasoAgua.otra) {
                aviso = L("«Día de calor» desde el reloj es Premium", "“Hot day” on the watch is Premium", "«Dia de calor» no relógio é Premium")
            }
        }
    }
}

// Premium: cantidad libre con la corona (de 25 en 25 ml) o los recipientes del iPhone
struct OtraCantidadView: View {
    @EnvironmentObject var tienda: Tienda
    @Environment(\.dismiss) private var cerrar
    @State private var ml = 300.0
    @FocusState private var foco: Bool
    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                VStack(spacing: 0) {
                    Text(Unidad.oz ? textoML(ml) : "\(Int(ml.rounded())) ml").font(.system(size: 30, weight: .semibold, design: .rounded)).monospacedDigit()
                    Text(L("Gira la corona", "Turn the crown", "Gire a coroa")).font(.system(size: 11)).foregroundStyle(Color.pfAgua)
                }
                .frame(maxWidth: .infinity).padding(.vertical, 8)
                .background(RoundedRectangle(cornerRadius: 12).fill(Color.pfTarjeta2))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(Color.pfAgua, lineWidth: 1.5))
                .focusable()
                .focused($foco)
                .digitalCrownRotation($ml, from: 25, through: 2000, by: Unidad.oz ? 29.5735 : 25, sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
                if let recs = tienda.agua?.recipientes, !recs.isEmpty {
                    HStack(spacing: 4) {
                        ForEach(Array(recs.prefix(3)), id: \.self) { r in
                            Button { ml = r.ml } label: { Text(Unidad.oz ? "\(Int((r.ml / 29.5735).rounded()))" : "\(Int(r.ml))").font(.system(size: 13, weight: .semibold)).monospacedDigit().frame(maxWidth: .infinity) }
                                .buttonStyle(.bordered).tint(Int(ml) == Int(r.ml) ? Color.pfAgua : Color.gray)
                                .accessibilityLabel("\(r.n) " + textoML(r.ml))
                        }
                    }
                }
                BotonPrincipal(texto: L("Añadir", "Add", "Adicionar"), icono: "plus", color: .pfAgua) {
                    tienda.tomarAgua(ml.rounded())
                    cerrar()
                }
            }
            .padding(.horizontal, 2)
        }
        .navigationTitle(L("Cantidad", "Amount", "Quantidade"))
        .onAppear { ml = tienda.agua?.vaso.ml ?? 250; foco = true }
    }
}

// Premium: otras bebidas (cuentan como agua, igual que en el iPhone)
struct BebidasView: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        ScrollView {
            VStack(spacing: 5) {
                ForEach(tienda.agua?.bebidas ?? []) { b in
                    NavigationLink(value: PasoAgua.bebida(b)) { FilaAlimento(f: b, color: .pfAgua) }.buttonStyle(.plain)
                }
            }
            .padding(.horizontal, 2)
        }
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(L("Bebidas", "Drinks", "Bebidas"))
    }
}

// 2.0 · Tu mascota de Agua, llenándose como en el iPhone (imágenes de scripts/mascotas-nativas.mjs, carpeta Mascotas)
struct MascotaAgua: View {
    let m: AguaIPhone.Masc
    let ml: Double
    let meta: Double
    static func imagen(_ n: String) -> UIImage? {
        guard let u = Bundle.main.url(forResource: n, withExtension: "png", subdirectory: "Mascotas") else { return nil }
        return UIImage(contentsOfFile: u.path)
    }
    static func hay(_ m: AguaIPhone.Masc) -> Bool { m.lvl.count > 1 && imagen(m.id) != nil }
    func altura(_ f: Double) -> Double {
        let x = max(0, min(1, f)) * Double(m.lvl.count - 1), i = Int(x)
        return (i + 1 < m.lvl.count ? m.lvl[i] + (m.lvl[i + 1] - m.lvl[i]) * (x - Double(i)) : m.lvl[m.lvl.count - 1]) / 1000
    }
    struct Banda: Identifiable { let id: Int; let color: Color; let arriba: Double }
    // las capas del iPhone más lo apuntado en el reloj que aún no llegó (azul); si se deshizo algo, se recortan por arriba
    var bandas: [Banda] {
        let tope = min(ml, meta), suma = m.capas.reduce(0.0) { $0 + $1.ml }
        var L = m.capas
        if ml > suma + 1 { L.append(AguaIPhone.Capa(ml: ml - suma, c: "#4AA8FF")) }
        var out: [Banda] = [], ac = 0.0
        for (i, c) in L.enumerated() where ac < tope {
            ac = min(tope, ac + c.ml)
            out.append(Banda(id: i, color: m.oro ? colorDe(i % 2 == 0 ? "#FFC83D" : "#E8A91F") : colorDe(c.c), arriba: altura(ac / meta)))
        }
        return out
    }
    var body: some View {
        if let full = MascotaAgua.imagen(m.id) {
            ZStack {
                if ml >= meta - 1 {
                    Image(uiImage: full).resizable().scaledToFit()
                } else {
                    if ml > 0 {
                        Image(uiImage: full).resizable().scaledToFit().opacity(0)
                            .overlay {
                                GeometryReader { g in
                                    ZStack(alignment: .top) {
                                        ForEach(bandas.reversed()) { b in
                                            Rectangle().fill(b.color).frame(height: max(0, g.size.height * (1 - b.arriba))).offset(y: g.size.height * b.arriba)
                                        }
                                    }
                                    .frame(width: g.size.width, height: g.size.height, alignment: .top)
                                }
                            }
                            .mask { Image(uiImage: full).resizable().scaledToFit() }
                            .opacity(0.9)
                    }
                    if let c = MascotaAgua.imagen(m.id + "-c") { Image(uiImage: c).resizable().scaledToFit() }
                }
            }
            .animation(.easeInOut(duration: 0.5), value: ml)
            .accessibilityLabel(m.n)
        }
    }
}
