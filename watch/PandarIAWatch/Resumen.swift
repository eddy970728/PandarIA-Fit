import SwiftUI
import WatchKit

// 1.13 · Zonas de pulso: colores y nombres (los mismos que en Ajustes › Apple Watch › Zonas de pulso)
let coloresZona: [Color] = [Color(hex: 0x9099A8), .pfAgua, .pfVerde, .pfNaranja, Color(hex: 0xFF5A5A)]
func nombreZona(_ z: Int) -> String {
    [L("Muy suave", "Very light", "Muito leve"), L("Suave", "Light", "Leve"), L("Moderada", "Moderate", "Moderada"),
     L("Intensa", "Hard", "Intensa"), L("Máxima", "Maximum", "Máxima")][max(0, min(4, z - 1))]
}

// Pulso con su zona (Premium con zonas); gratis ve solo el pulso, sin colores
struct ZonaPulso: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var salud: Salud
    var conNombre = false
    var body: some View {
        let z = salud.zona, conZona = tienda.premium && tienda.zonas != nil && z > 0
        HStack(spacing: 3) {
            Image(systemName: "heart.fill").foregroundStyle(conZona ? coloresZona[z - 1] : .red)
            Text(salud.pulso > 0 ? "\(salud.pulso)" : "--").monospacedDigit().foregroundStyle(conZona ? coloresZona[z - 1] : Color.pfGris)
            if conZona {
                Text("Z\(z)" + (conNombre ? " · " + nombreZona(z) : "")).font(.system(size: 10, weight: .bold)).foregroundStyle(Color.black)
                    .padding(.horizontal, 5).padding(.vertical, 1).background(Capsule().fill(coloresZona[z - 1]))
            }
        }
        .accessibilityElement(children: .combine)
    }
}

// Resumen al terminar. Gratis: tiempo, series y calorías. Premium: también zonas, puntos, récords y comparación.
struct ResumenView: View {
    @EnvironmentObject var tienda: Tienda
    let r: Tienda.ResumenFin
    @State private var aviso: String?
    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                Image(systemName: "checkmark.seal.fill").font(.system(size: 30)).foregroundStyle(Color.pfVerde)
                Text(L("¡Guardado!", "Saved!", "Salvo!")).font(.headline)
                Text(r.nombre).font(.system(size: 12)).foregroundStyle(Color.pfGris).lineLimit(2).multilineTextAlignment(.center)
                HStack(spacing: 4) {
                    dato(textoTiempo(r.segundos / 60) + " h", L("tiempo", "time", "tempo"))
                    if let n = r.series { dato("\(n)", L("series", "sets", "séries")) }
                    else if let w = r.trabajo { dato("\(w / 60):" + String(format: "%02d", w % 60), L("trabajo", "work", "trabalho")) }
                    dato(r.kcal > 0 ? numero(r.kcal) : "--", "kcal")
                }
                if r.local { EsfuerzoReloj() }
                if tienda.premium { premium } else {
                    FilaAccion(icono: "chart.bar.fill", texto: L("Zonas, puntos y récords", "Zones, points and records", "Zonas, pontos e recordes"),
                               detalle: L("Y la comparación con la última vez", "And how it compares to last time", "E a comparação com a última vez"),
                               color: .pfDorado, bloqueada: true, valor: 0) {
                        aviso = L("El resumen completo es Premium", "The full summary is Premium", "O resumo completo é Premium")
                    }
                }
                BotonPrincipal(texto: L("Listo", "Done", "Pronto"), icono: "checkmark", color: .pfNaranja) { tienda.resumenFin = nil }
                    .padding(.top, 2)
            }
            .padding(.horizontal, 2)
        }
        .background(Color.pfFondo.ignoresSafeArea())
        .defaultScrollAnchor(capturaAbajo ? UnitPoint.bottom : UnitPoint.top)
        .avisoPremium($aviso)
        // si el iPhone no manda el resumen (sin conexión), se deja de esperar
        .task { try? await Task.sleep(nanoseconds: 12_000_000_000); if var x = tienda.resumenFin, x.espera != nil { x.espera = nil; tienda.resumenFin = x } }
    }

    func dato(_ v: String, _ t: String) -> some View {
        VStack(spacing: 0) {
            Text(v).font(.system(size: 16, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            Text(t).font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(1)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 6)
        .background(RoundedRectangle(cornerRadius: 10).fill(Color.pfTarjeta))
    }

    @ViewBuilder var premium: some View {
        if let p = r.res?.puntos, p > 0 {
            Label("+\(p) " + L("puntos de Mi PandarIA", "Mi PandarIA points", "pontos do Mi PandarIA"), systemImage: "star.fill")
                .font(.system(size: 13, weight: .semibold)).foregroundStyle(Color.pfDorado).frame(maxWidth: .infinity).tarjeta(borde: .pfDorado.opacity(0.5))
        } else if r.espera != nil {
            HStack(spacing: 6) { ProgressView().frame(width: 16, height: 16); Text(L("Sumando tus puntos…", "Adding up your points…", "Somando seus pontos…")).font(.system(size: 11)).foregroundStyle(Color.pfGris) }
        }
        if let z = r.zonas, z.reduce(0, +) > 0 {
            Rotulo(t: L("Zonas de pulso", "Heart rate zones", "Zonas de frequência"))
            ZonasBarras(z: z)
            // 2.0 (Eddy, 21 dic): en un yoga suave casi todo queda por debajo de Z1; se dice, para que no parezca que faltan minutos
            let bajo = Int(((Double(r.segundos) - z.reduce(0, +)) / 60).rounded())
            if bajo >= 1 { Text(L("Por debajo de Z1", "Below Z1", "Abaixo da Z1") + ": \(bajo) min").font(.system(size: 11)).foregroundStyle(Color.pfGris) }
            if r.pulsoMedio > 0 { Text(L("Pulso medio", "Average heart rate", "Frequência média") + ": \(r.pulsoMedio) " + L("lpm", "bpm", "bpm")).font(.system(size: 11)).foregroundStyle(Color.pfGris) }
        }
        if let prs = r.res?.prs, !prs.isEmpty {
            Rotulo(t: L("Récords", "Records", "Recordes"))
            ForEach(prs, id: \.self) { p in
                HStack(spacing: 6) {
                    Image(systemName: "trophy.fill").font(.system(size: 12)).foregroundStyle(Color.pfDorado)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(p.n).font(.system(size: 13, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                        Text(p.s > 0 ? textoTiempo(p.s) : (p.kg > 0 ? "\(textoKg(p.kg)) \(Unidad.peso) × \(p.reps)" : "\(p.reps) reps")).font(.system(size: 11)).foregroundStyle(Color.pfGris)
                    }
                    Spacer(minLength: 0)
                }
                .tarjeta()
            }
        }
        if let c = r.res?.comp, let va = c.volAntes, va > 0, c.vol > 0 {
            Rotulo(t: L("Frente a la última vez", "Compared to last time", "Comparado à última vez"))
            let d = Int((Double(c.vol - va) / Double(va) * 100).rounded())
            HStack(spacing: 4) {
                dato("\(numero(Unidad.lb ? Int((Double(c.vol) * 2.20462).rounded()) : c.vol)) \(Unidad.peso)", L("volumen", "volume", "volume") + " " + (d >= 0 ? "+\(d) %" : "−\(abs(d)) %"))
                if let ma = c.minAntes { dato("\(c.min) min", (c.min <= ma ? "−\(ma - c.min)" : "+\(c.min - ma)") + " min") }
            }
        }
    }
}

// 1.13.2 · Entreno hecho solo con el reloj: «¿Cómo te fue?» de 1 a 10 (la escala de la app Fitness) y se guarda con el entreno
struct EsfuerzoReloj: View {
    @EnvironmentObject var tienda: Tienda
    @State private var v = 6
    @State private var guardado = false
    static let etiquetas = ["", "Muy fácil", "Muy fácil", "Fácil", "Fácil", "Moderado", "Moderado", "Duro", "Duro", "Muy duro", "Al límite"]
    static let en = ["", "Very easy", "Very easy", "Easy", "Easy", "Moderate", "Moderate", "Hard", "Hard", "Very hard", "All out"]
    static let pt = ["", "Muito fácil", "Muito fácil", "Fácil", "Fácil", "Moderado", "Moderado", "Difícil", "Difícil", "Muito difícil", "No limite"]
    var body: some View {
        VStack(spacing: 4) {
            Text(L("¿Cómo te fue?", "How did it go?", "Como foi?")).font(.system(size: 13, weight: .semibold))
            HStack(spacing: 6) {
                Button { v = max(1, v - 1); guardado = false } label: { Image(systemName: "minus") }.buttonStyle(.bordered).frame(width: 40)
                VStack(spacing: 0) {
                    Text("\(v)/10").font(.system(size: 18, weight: .bold, design: .rounded)).monospacedDigit()
                    Text(L(Self.etiquetas[v], Self.en[v], Self.pt[v])).font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(1)
                }.frame(maxWidth: .infinity)
                Button { v = min(10, v + 1); guardado = false } label: { Image(systemName: "plus") }.buttonStyle(.bordered).frame(width: 40)
            }
            Button(guardado ? L("Guardado en Fitness", "Saved to Fitness", "Salvo no Fitness") : L("Guardar esfuerzo", "Save effort", "Salvar esforço")) {
                tienda.salud.guardarEsfuerzo(v); guardado = true; WKInterfaceDevice.current().play(.success)
            }.font(.footnote).disabled(guardado)
        }
        .padding(.vertical, 4)
    }
}
