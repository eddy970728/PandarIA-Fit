import SwiftUI

// 1.13 · Últimos entrenos (fase 7). Gratis: solo el último (nombre, cuándo y duración).
// Premium: los 10 últimos con detalle: series, volumen, calorías, pulso, zonas, récords y cada ejercicio con sus series.

func cuando(_ t: Double) -> String {
    let c = Calendar.current, d = c.dateComponents([.day], from: c.startOfDay(for: Date(timeIntervalSince1970: t)), to: c.startOfDay(for: Date())).day ?? 0
    if d <= 0 { return L("Hoy", "Today", "Hoje") }
    if d == 1 { return L("Ayer", "Yesterday", "Ontem") }
    return L("Hace \(d) días", "\(d) days ago", "Há \(d) dias")
}

// fechas en el idioma de la app (no en el del reloj)
var localeApp: Locale { Locale(identifier: ["en": "en_US", "pt": "pt_BR"][Idioma.actual] ?? "es_ES") }

func textoSerie(_ z: [Double]) -> String {
    let kg = z.count > 0 ? z[0] : 0, reps = z.count > 1 ? Int(z[1]) : 0, seg = z.count > 2 ? Int(z[2]) : 0
    if seg > 0 { return textoTiempo(seg) }
    return kg > 0 ? "\(textoKg(kg))×\(reps)" : "\(reps) reps"
}

struct FilaUltimo: View {
    @EnvironmentObject var tienda: Tienda
    let u: Ultimo
    let conDetalle: Bool
    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: u.reloj == true ? "applewatch" : "checkmark.circle.fill").font(.system(size: 13)).foregroundStyle(Color.pfVerde)
                .frame(width: 26, height: 26).background(Circle().fill(Color.pfVerde.opacity(0.14)))
            VStack(alignment: .leading, spacing: 0) {
                Text(u.n).font(.system(size: 14, weight: .semibold)).foregroundStyle(.white).lineLimit(2).minimumScaleFactor(0.8)
                Text(cuando(u.t) + " · \(u.min) min" + (conDetalle && (u.series ?? 0) > 0 ? " · \(u.series!) " + L("series", "sets", "séries") : ""))
                    .font(.system(size: 11)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.8)
            }
            Spacer(minLength: 0)
            if conDetalle { Image(systemName: "chevron.right").font(.system(size: 10, weight: .semibold)).foregroundStyle(Color.pfBorde) }
        }
        .tarjeta()
        .accessibilityElement(children: .combine)
    }
}

// Barras del tiempo en cada zona (resumen al terminar y detalle de un entreno)
struct ZonasBarras: View {
    let z: [Double]
    var body: some View {
        let total = max(1, z.reduce(0, +))
        VStack(spacing: 4) {
            ForEach(Array(z.prefix(5).enumerated().reversed()), id: \.offset) { par in
                HStack(spacing: 5) {
                    Text("Z\(par.offset + 1)").font(.system(size: 10, weight: .bold)).foregroundStyle(coloresZona[par.offset]).frame(width: 20, alignment: .leading)
                    GeometryReader { g in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Color.pfTarjeta2)
                            Capsule().fill(coloresZona[par.offset]).frame(width: max(par.element > 0 ? 3 : 0, g.size.width * CGFloat(par.element / total)))
                        }
                    }
                    .frame(height: 6)
                    Text(minutosZona(par.element)).font(.system(size: 10)).monospacedDigit().foregroundStyle(Color.pfGris).frame(width: 34, alignment: .trailing)
                }
            }
        }
        .tarjeta()
    }
}
func minutosZona(_ s: Double) -> String { let m = Int((s / 60).rounded()); return m < 1 && s > 0 ? "<1 min" : "\(m) min" }

struct UltimoView: View {
    let u: Ultimo
    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                Text(cuando(u.t) + " · " + Date(timeIntervalSince1970: u.t).formatted(.dateTime.day().month(.abbreviated).locale(localeApp)))
                    .font(.system(size: 11)).foregroundStyle(Color.pfGris).frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 4)
                HStack(spacing: 4) {
                    cuadro("\(u.min)", "min")
                    if let s = u.series, s > 0 { cuadro("\(s)", L("series", "sets", "séries")) }
                    if let k = u.kcal, k > 0 { cuadro(numero(k), "kcal") }
                }
                if let v = u.vol, v > 0 {
                    Text(L("Volumen", "Volume", "Volume") + ": \(numero(Unidad.lb ? Int((Double(v) * 2.20462).rounded()) : v)) \(Unidad.peso)" + ((u.pulso ?? 0) > 0 ? " · ♥ \(u.pulso!) " + L("lpm", "bpm", "bpm") : ""))
                        .font(.system(size: 11)).foregroundStyle(Color.pfGris)
                } else if let p = u.pulso, p > 0 {
                    Text(L("Pulso medio", "Average heart rate", "Frequência média") + ": \(p) " + L("lpm", "bpm", "bpm")).font(.system(size: 11)).foregroundStyle(Color.pfGris)
                }
                if let z = u.zonas, z.reduce(0, +) > 0 {
                    Rotulo(t: L("Zonas de pulso", "Heart rate zones", "Zonas de frequência"))
                    ZonasBarras(z: z)
                }
                if let prs = u.prs, !prs.isEmpty {
                    Rotulo(t: L("Récords", "Records", "Recordes"))
                    ForEach(prs, id: \.self) { p in
                        HStack(spacing: 6) {
                            Image(systemName: "trophy.fill").font(.system(size: 12)).foregroundStyle(Color.pfDorado)
                            Text(p.n).font(.system(size: 13, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                            Spacer(minLength: 0)
                            Text(p.s > 0 ? textoTiempo(p.s) : (p.kg > 0 ? "\(textoKg(p.kg))×\(p.reps)" : "\(p.reps)")).font(.system(size: 12)).monospacedDigit().foregroundStyle(Color.pfGris)
                        }
                        .tarjeta()
                    }
                }
                if let ej = u.ej, !ej.isEmpty {
                    Rotulo(t: L("Ejercicios", "Exercises", "Exercícios"))
                    ForEach(ej, id: \.self) { e in
                        VStack(alignment: .leading, spacing: 2) {
                            Text(e.n).font(.system(size: 13, weight: .semibold)).lineLimit(2).minimumScaleFactor(0.8)
                            Text(e.s.map(textoSerie).joined(separator: " · ")).font(.system(size: 11)).monospacedDigit().foregroundStyle(Color.pfGris).lineLimit(3).minimumScaleFactor(0.8)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .tarjeta()
                        .accessibilityElement(children: .combine)
                    }
                }
            }
            .padding(.horizontal, 2)
        }
        .defaultScrollAnchor(capturaAbajo ? UnitPoint.bottom : UnitPoint.top)
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(u.n)
    }
    func cuadro(_ v: String, _ t: String) -> some View {
        VStack(spacing: 0) {
            Text(v).font(.system(size: 16, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            Text(t).font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(1)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 6)
        .background(RoundedRectangle(cornerRadius: 10).fill(Color.pfTarjeta))
    }
}
