import SwiftUI
import WidgetKit
import AppIntents

// 1.14 · Widgets de PandarIA Fit para iPhone: vistas comunes (colores, fondo vidrio, botones, anillos).

let pfNaranja = Color(red: 1, green: 0.478, blue: 0.102)
let pfNaranjaT = Color(red: 1, green: 0.541, blue: 0.2)
let pfAgua = Color(red: 0.357, green: 0.706, blue: 1)
let pfVioleta = Color(red: 0.753, green: 0.545, blue: 1)
let pfDorado = Color(red: 1, green: 0.804, blue: 0.29)
let pfVerde = Color(red: 0.239, green: 0.863, blue: 0.541)
let pfColorFondo = Color(red: 0.06, green: 0.07, blue: 0.09)

func pfURL(_ s: String) -> URL { URL(string: "pandariafit://" + s) ?? URL(string: "pandariafit://")! }

struct PFEntrada: TimelineEntry {
    let date: Date
    let d: PFWidgetDatos
}

struct PFProveedor: TimelineProvider {
    func placeholder(in context: Context) -> PFEntrada { PFEntrada(date: Date(), d: .ejemplo) }
    func getSnapshot(in context: Context, completion: @escaping (PFEntrada) -> Void) {
        completion(PFEntrada(date: Date(), d: context.isPreview ? .ejemplo : (PFDatos.leer()?.para(Date()) ?? .ejemplo)))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<PFEntrada>) -> Void) {
        let d = PFDatos.leer() ?? PFWidgetDatos()
        let ahora = Date(), cal = Calendar.current
        // cada 15 min durante 2 h (la fase del ayuno y «te quedan X h» avanzan solos) y a medianoche (lo del día vuelve a cero)
        var fechas = (0..<9).map { ahora.addingTimeInterval(Double($0) * 900) }
        if let manana = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: ahora)), manana < ahora.addingTimeInterval(24 * 3600) { fechas.append(manana) }
        completion(Timeline(entries: fechas.sorted().map { PFEntrada(date: $0, d: d.para($0)) }, policy: .after(ahora.addingTimeInterval(2 * 3600))))
    }
}

/// Fondo vidrio con un brillo del color de la sección (en los modos tintado y transparente de iOS lo pone el sistema)
struct PFFondoVidrio: View {
    let color: Color
    var body: some View {
        ZStack {
            LinearGradient(colors: [Color.white.opacity(0.10), Color.white.opacity(0.03), Color.black.opacity(0.15)], startPoint: .topLeading, endPoint: .bottomTrailing)
            RadialGradient(colors: [color.opacity(0.42), .clear], center: .bottomTrailing, startRadius: 4, endRadius: 170)
        }
        .background(pfColorFondo)
    }
}

extension View {
    @ViewBuilder func pfFondo(_ c: Color) -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            self.containerBackground(for: .widget) { PFFondoVidrio(color: c) }
        } else {
            self.padding(15).background(PFFondoVidrio(color: c))
        }
    }
    @ViewBuilder func pfFondoAccesorio() -> some View {
        if #available(iOSApplicationExtension 17.0, *) { self.containerBackground(for: .widget) { Color.clear } } else { self }
    }
}

struct PFEtiqueta: View {
    let texto: String
    let icono: String
    let color: Color
    var body: some View {
        Label { Text(texto.uppercased()).font(.system(size: 11.5, weight: .bold)).tracking(0.8).lineLimit(1) } icon: { Image(systemName: icono).font(.system(size: 11, weight: .bold)) }
            .foregroundStyle(color).widgetAccentable()
    }
}

struct PFPro: View {
    var body: some View {
        Text("PRO").font(.system(size: 9, weight: .heavy)).tracking(0.8).padding(.horizontal, 6).padding(.vertical, 2)
            .background(RoundedRectangle(cornerRadius: 6).fill(pfDorado.opacity(0.16))).foregroundStyle(pfDorado)
    }
}

/// Píldora de botón (con Button(intent:) en iOS 17; en iOS 16, enlace que abre la app)
struct PFBotonEstilo: View {
    let texto: String
    let icono: String
    let fondo: Color
    let tinta: Color
    var alto: CGFloat = 34
    var body: some View {
        HStack(spacing: 6) {
            if !icono.isEmpty { Image(systemName: icono).font(.system(size: 12, weight: .bold)) }
            // 1.14 · el icono ya es la palomita: si el texto trae «✓» delante se quita (se veía «✓ ✓ Hecha»)
            let t = texto.hasPrefix("✓") ? String(texto.dropFirst()).trimmingCharacters(in: .whitespaces) : texto
            if !t.isEmpty { Text(t).font(.system(size: 13.5, weight: .bold)).lineLimit(1).minimumScaleFactor(0.5) }
        }
        .padding(.horizontal, 7)
        .frame(maxWidth: .infinity).frame(height: alto)
        .background(Capsule().fill(fondo))
        .foregroundStyle(tinta)
    }
}

struct PFBotonAccion<I: AppIntent>: View {
    let intent: I
    let url: URL
    let texto: String
    let icono: String
    let fondo: Color
    let tinta: Color
    var alto: CGFloat = 34
    var body: some View {
        if #available(iOSApplicationExtension 17.0, *) {
            Button(intent: intent) { PFBotonEstilo(texto: texto, icono: icono, fondo: fondo, tinta: tinta, alto: alto) }.buttonStyle(.plain)
        } else {
            Link(destination: url) { PFBotonEstilo(texto: texto, icono: icono, fondo: fondo, tinta: tinta, alto: alto) }
        }
    }
}

struct PFBotonLink: View {
    let url: URL
    let texto: String
    let icono: String
    let fondo: Color
    let tinta: Color
    var alto: CGFloat = 34
    var body: some View { Link(destination: url) { PFBotonEstilo(texto: texto, icono: icono, fondo: fondo, tinta: tinta, alto: alto) } }
}

struct PFAnillo<Contenido: View>: View {
    let progreso: Double
    let color: Color
    let grosor: CGFloat
    @ViewBuilder let contenido: () -> Contenido
    var body: some View {
        ZStack {
            Circle().stroke(Color.white.opacity(0.12), lineWidth: grosor)
            Circle().trim(from: 0, to: max(0.001, min(1, progreso))).stroke(color, style: StrokeStyle(lineWidth: grosor, lineCap: .round)).rotationEffect(.degrees(-90)).widgetAccentable()
            contenido()
        }
    }
}

/// 2.0 · Tu mascota de Agua, llenándose como en la app: el agua por capas de color, el cristal encima y, al llegar a la meta, a todo color.
/// Las imágenes salen de scripts/mascotas-nativas.mjs (carpeta Mascotas de la extensión).
struct PFMascota: View {
    let d: PFWidgetDatos
    static func imagen(_ n: String) -> UIImage? {
        guard let u = Bundle.main.url(forResource: n, withExtension: "png", subdirectory: "Mascotas") else { return nil }
        return UIImage(contentsOfFile: u.path)
    }
    static func hay(_ d: PFWidgetDatos) -> Bool { (d.masc?.lvl?.count ?? 0) > 1 && imagen(d.masc?.id ?? "") != nil }
    /// Altura del agua (0 arriba, 1 abajo) para una parte de la meta
    func altura(_ f: Double) -> Double {
        let L = d.masc?.lvl ?? [1000, 0], x = max(0, min(1, f)) * Double(L.count - 1), i = Int(x)
        return (i + 1 < L.count ? L[i] + (L[i + 1] - L[i]) * (x - Double(i)) : L[L.count - 1]) / 1000
    }
    struct Banda: Identifiable { let id: Int; let color: Color; let arriba: Double }
    /// Las capas de la app más lo que se sumó desde el widget (en azul); si se quitó agua, se recortan por arriba
    var bandas: [Banda] {
        let meta = d.aguaMeta, tope = min(d.aguaHoy, meta), hoy = d.masc?.day == d.water?.day
        var L = hoy ? (d.masc?.capas ?? []) : []
        let suma = L.reduce(0.0) { $0 + ($1.ml ?? 0) }
        if d.aguaHoy > suma + 1 { L.append(WCapa(ml: d.aguaHoy - suma, c: "#4AA8FF")) }
        var out: [Banda] = [], ac = 0.0
        for (i, c) in L.enumerated() where ac < tope {
            ac = min(tope, ac + (c.ml ?? 0))
            let col = d.masc?.oro == true ? pfColor(i % 2 == 0 ? "#FFC83D" : "#E8A91F") : pfColor(c.c)
            out.append(Banda(id: i, color: col, arriba: altura(ac / meta)))
        }
        return out
    }
    var body: some View {
        let id = d.masc?.id ?? "", llena = d.aguaHoy >= d.aguaMeta - 1
        if let full = PFMascota.imagen(id) {
            ZStack {
                if llena {
                    Image(uiImage: full).resizable().scaledToFit()
                } else {
                    if d.aguaHoy > 0 {
                        Image(uiImage: full).resizable().scaledToFit().opacity(0)
                            .overlay {
                                GeometryReader { g in
                                    ZStack(alignment: .top) {
                                        // de arriba abajo: la última capa primero; cada una llega hasta el fondo
                                        ForEach(bandas.reversed()) { b in
                                            Rectangle().fill(b.color).frame(height: max(0, g.size.height * (1 - b.arriba))).offset(y: g.size.height * b.arriba)
                                        }
                                    }
                                    .frame(width: g.size.width, height: g.size.height, alignment: .top)
                                }
                            }
                            .mask { Image(uiImage: full).resizable().scaledToFit() }
                            .opacity(0.9).widgetAccentable()
                    }
                    if let c = PFMascota.imagen(id + "-c") { Image(uiImage: c).resizable().scaledToFit() }
                }
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(Text((d.masc?.n ?? "") + ", " + pfLitros(d.aguaHoy, d) + d.t(" de ", " of ", " de ") + pfLitros(d.aguaMeta, d)))
        }
    }
}

/// 2.0 · Los puntos de hoy en un anillo, como en la cabecera nueva de Mi PandarIA
struct PFAnilloPuntos: View {
    let m: WMP
    let d: PFWidgetDatos
    var tam: CGFloat = 64
    var body: some View {
        PFAnillo(progreso: (m.base ?? m.puntos ?? 0) / max(1, m.max ?? 150), color: pfNaranja, grosor: tam * 0.095) {
            VStack(spacing: 0) {
                Text("\(Int(m.puntos ?? 0))").font(.system(size: tam * 0.3, weight: .heavy)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                Text(d.t("de \(Int(m.max ?? 150)) hoy", "of \(Int(m.max ?? 150)) today", "de \(Int(m.max ?? 150)) hoje")).font(.system(size: max(8, tam * 0.115))).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7)
            }
            .padding(.horizontal, tam * 0.13)
        }
        .frame(width: tam, height: tam)
    }
}

struct PFBarra: View {
    let progreso: Double
    let colores: [Color]
    var alto: CGFloat = 6
    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.white.opacity(0.12))
                Capsule().fill(LinearGradient(colors: colores, startPoint: .leading, endPoint: .trailing)).frame(width: max(alto, g.size.width * max(0, min(1, progreso)))).widgetAccentable()
            }
        }
        .frame(height: alto)
    }
}

struct PFEscudo: View {
    let texto: String
    let color: Color
    var ancho: CGFloat = 44
    var body: some View {
        ZStack {
            PFEscudoForma().fill(LinearGradient(colors: [color.opacity(0.95), color.opacity(0.55)], startPoint: .topLeading, endPoint: .bottomTrailing))
            Text(texto).font(.system(size: ancho * 0.33, weight: .black)).foregroundStyle(Color.black.opacity(0.62))
        }
        .frame(width: ancho, height: ancho * 1.13)
    }
}
struct PFEscudoForma: Shape {
    func path(in r: CGRect) -> Path {
        var p = Path()
        p.move(to: CGPoint(x: r.midX, y: r.minY))
        p.addLine(to: CGPoint(x: r.maxX, y: r.minY + r.height * 0.18))
        p.addLine(to: CGPoint(x: r.maxX, y: r.minY + r.height * 0.58))
        p.addLine(to: CGPoint(x: r.midX, y: r.maxY))
        p.addLine(to: CGPoint(x: r.minX, y: r.minY + r.height * 0.58))
        p.addLine(to: CGPoint(x: r.minX, y: r.minY + r.height * 0.18))
        p.closeSubpath()
        return p
    }
}

func pfColor(_ hex: String?) -> Color {
    guard var h = hex?.trimmingCharacters(in: .whitespaces), h.hasPrefix("#"), h.count == 7 else { return Color(white: 0.8) }
    h.removeFirst()
    let v = UInt64(h, radix: 16) ?? 0xCCCCCC
    return Color(red: Double((v >> 16) & 0xFF) / 255, green: Double((v >> 8) & 0xFF) / 255, blue: Double(v & 0xFF) / 255)
}

func pfLitros(_ ml: Double, _ d: PFWidgetDatos) -> String {
    let dec = d.L?["dec"] ?? ","
    if let div = Double(d.L?["wDiv"] ?? "1000"), div < 1000 { return String(Int((ml / div).rounded())) + " oz" }
    var s = String(format: "%.2f", ml / 1000)   // 2.0 (26 dic): dos decimales como en la app (250 ml salía 0,3)
    while s.hasSuffix("0") { s.removeLast() }
    if s.hasSuffix(".") { s.removeLast() }
    return s.replacingOccurrences(of: ".", with: dec) + " L"
}

/// Vista de un widget Premium sin suscripción: contenido desenfocado y acceso a los planes
struct PFBloqueado: View {
    let d: PFWidgetDatos
    let titulo: String
    var body: some View {
        VStack(spacing: 7) {
            ZStack {
                Circle().fill(pfDorado.opacity(0.18)).frame(width: 38, height: 38)
                Image(systemName: "lock.fill").font(.system(size: 16, weight: .bold)).foregroundStyle(pfDorado)
            }
            Text(titulo).font(.system(size: 12, weight: .semibold)).foregroundStyle(.secondary).lineLimit(1)
            Text(d.t("Se desbloquea con Premium", "Unlocks with Premium", "Desbloqueia com Premium")).font(.system(size: 14, weight: .heavy)).multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .widgetURL(pfURL("premium"))
    }
}

struct PFDiasSemana: View {
    let hechos: [Bool]
    let hoy: Int
    let d: PFWidgetDatos
    var tam: CGFloat = 16
    var body: some View {
        let letras = d.idioma == "en" ? ["M", "T", "W", "T", "F", "S", "S"] : (d.idioma == "pt" ? ["S", "T", "Q", "Q", "S", "S", "D"] : ["L", "M", "X", "J", "V", "S", "D"])
        HStack(spacing: 0) {
            ForEach(0..<7, id: \.self) { i in
                VStack(spacing: 3) {
                    ZStack {
                        if i < hechos.count && hechos[i] {
                            Circle().fill(pfDorado).widgetAccentable()
                            Image(systemName: "checkmark").font(.system(size: tam * 0.5, weight: .heavy)).foregroundStyle(Color.black.opacity(0.8))
                        } else if i == hoy {
                            Circle().strokeBorder(pfDorado.opacity(0.7), style: StrokeStyle(lineWidth: 1.6, dash: [2.5, 2]))
                        } else {
                            Circle().fill(Color.white.opacity(0.12))
                        }
                    }
                    .frame(width: tam, height: tam)
                    Text(letras[i]).font(.system(size: 9.5, weight: .semibold)).foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity)
            }
        }
    }
}
