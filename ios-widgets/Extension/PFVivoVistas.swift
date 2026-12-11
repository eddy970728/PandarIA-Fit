import SwiftUI
import WidgetKit
import AppIntents
import ActivityKit

// 1.14 · Actividades en vivo: entreno (con descanso y botones) y ayuno. En la pantalla bloqueada, la Dynamic Island,
// el aviso de arriba en los iPhone sin isla, StandBy y el Smart Stack del Apple Watch (watchOS 11).

@available(iOSApplicationExtension 16.2, *)
struct PFVivoBotones: View {
    let s: PFEntrenoAtributos.ContentState
    var alto: CGFloat = 32
    var body: some View {
        if #available(iOSApplicationExtension 17.0, *) {
            HStack(spacing: 8) {
                if s.tipo == "descanso" {
                    Button(intent: PFSerieHechaIntent()) { PFBotonEstilo(texto: s.t["done"] ?? "✓", icono: "checkmark", fondo: pfNaranja, tinta: .black, alto: alto) }.buttonStyle(.plain).layoutPriority(1.4)
                    Button(intent: PFMas30Intent()) { PFBotonEstilo(texto: "+30 s", icono: "plus", fondo: Color.white.opacity(0.12), tinta: .white, alto: alto) }.buttonStyle(.plain)
                    Button(intent: PFSaltarIntent()) { PFBotonEstilo(texto: s.t["skip"] ?? "Saltar", icono: "forward.fill", fondo: Color.white.opacity(0.12), tinta: .white, alto: alto) }.buttonStyle(.plain)
                } else if s.botonSerie {
                    Button(intent: PFSerieHechaIntent()) { PFBotonEstilo(texto: s.t["done"] ?? "✓", icono: "checkmark", fondo: pfNaranja, tinta: .black, alto: alto) }.buttonStyle(.plain)
                }
            }
        } else {
            Text(s.t["ongoing"] ?? "").font(.system(size: 11)).foregroundStyle(.secondary)
        }
    }
}

@available(iOSApplicationExtension 16.2, *)
struct PFVivoCuenta: View {
    let s: PFEntrenoAtributos.ContentState
    var tam: CGFloat = 30
    var body: some View {
        if s.fin > Date().timeIntervalSince1970 {
            Text(timerInterval: Date()...Date(timeIntervalSince1970: s.fin), countsDown: true).font(.system(size: tam, weight: .heavy)).monospacedDigit().foregroundStyle(pfNaranjaT).multilineTextAlignment(.trailing)
        } else {
            Text(Date(timeIntervalSince1970: s.inicio), style: .timer).font(.system(size: tam * 0.8, weight: .heavy)).monospacedDigit().multilineTextAlignment(.trailing)
        }
    }
}

@available(iOSApplicationExtension 16.2, *)
struct PFVivoEntrenoBloqueo: View {
    let c: ActivityViewContext<PFEntrenoAtributos>
    var s: PFEntrenoAtributos.ContentState { c.state }
    var body: some View {
        VStack(alignment: .leading, spacing: 9) {
            HStack {
                Label { Text("PANDARIA · " + s.rutina.uppercased()).font(.system(size: 11, weight: .bold)).tracking(0.6).lineLimit(1) } icon: { Image(systemName: "dumbbell.fill").font(.system(size: 11, weight: .bold)) }.foregroundStyle(pfNaranjaT)
                Spacer()
                Text(Date(timeIntervalSince1970: s.inicio), style: .timer).font(.system(size: 13, weight: .bold)).monospacedDigit().foregroundStyle(.secondary).frame(maxWidth: 70, alignment: .trailing)
            }
            HStack(alignment: .bottom) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(s.linea1).font(.system(size: 16, weight: .heavy)).lineLimit(1)
                    if !s.linea2.isEmpty { Text(s.linea2).font(.system(size: 12)).foregroundStyle(.secondary).lineLimit(1) }
                }
                Spacer(minLength: 6)
                if s.fin > 0 {
                    VStack(alignment: .trailing, spacing: 0) {
                        Text(s.tipo == "int" ? "" : (s.t["rest"] ?? "")).font(.system(size: 10.5)).foregroundStyle(.secondary)
                        PFVivoCuenta(s: s).frame(maxWidth: 110, alignment: .trailing)
                    }
                }
            }
            if s.fin > 0 && s.total > 0 {
                ProgressView(timerInterval: Date(timeIntervalSince1970: s.fin - s.total)...Date(timeIntervalSince1970: s.fin), countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }
                    .tint(pfNaranja)
            }
            PFVivoBotones(s: s)
        }
        .padding(15)
        .activityBackgroundTint(Color.black.opacity(0.55))
        .activitySystemActionForegroundColor(.white)
        .widgetURL(pfURL("entreno"))
    }
}

@available(iOSApplicationExtension 16.2, *)
struct PFVivoEntreno: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: PFEntrenoAtributos.self) { c in
            PFVivoEntrenoBloqueo(c: c)
        } dynamicIsland: { c in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    HStack(spacing: 10) {
                        Image(systemName: "dumbbell.fill").font(.system(size: 15, weight: .bold)).foregroundStyle(pfNaranjaT).frame(width: 36, height: 36).background(RoundedRectangle(cornerRadius: 11).fill(pfNaranja.opacity(0.18)))
                        VStack(alignment: .leading, spacing: 1) {
                            Text(c.state.linea1).font(.system(size: 14, weight: .heavy)).lineLimit(1)
                            Text(c.state.linea2.isEmpty ? c.state.rutina : c.state.linea2).font(.system(size: 11.5)).foregroundStyle(.secondary).lineLimit(1)
                        }
                    }
                    .padding(.leading, 4)
                }
                DynamicIslandExpandedRegion(.trailing) { PFVivoCuenta(s: c.state, tam: 28).frame(maxWidth: 96, alignment: .trailing).padding(.trailing, 4) }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(spacing: 10) {
                        if c.state.fin > 0 && c.state.total > 0 {
                            ProgressView(timerInterval: Date(timeIntervalSince1970: c.state.fin - c.state.total)...Date(timeIntervalSince1970: c.state.fin), countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }.tint(pfNaranja)
                        }
                        PFVivoBotones(s: c.state, alto: 34)
                    }
                    .padding(.horizontal, 4)
                }
            } compactLeading: {
                Image(systemName: c.state.tipo == "int" ? "play.fill" : "dumbbell.fill").foregroundStyle(c.state.tipo == "int" ? pfVerde : pfNaranjaT)
            } compactTrailing: {
                if c.state.fin > Date().timeIntervalSince1970 {
                    Text(timerInterval: Date()...Date(timeIntervalSince1970: c.state.fin), countsDown: true).monospacedDigit().font(.system(size: 15, weight: .heavy)).foregroundStyle(pfNaranjaT).frame(maxWidth: 46)
                } else {
                    Text(Date(timeIntervalSince1970: c.state.inicio), style: .timer).monospacedDigit().font(.system(size: 15, weight: .heavy)).frame(maxWidth: 52)
                }
            } minimal: {
                Image(systemName: "dumbbell.fill").foregroundStyle(pfNaranjaT)
            }
            .widgetURL(pfURL("entreno"))
            .keylineTint(pfNaranja)
        }
    }
}

@available(iOSApplicationExtension 16.2, *)
struct PFVivoAyuno: Widget {
    static func fase(_ s: PFAyunoAtributos.ContentState) -> String {
        let h = (Date().timeIntervalSince1970 - s.inicio) / 3600
        var n = ""
        for (i, a) in s.fases.enumerated() where h >= a && i < s.nombresFase.count { n = s.nombresFase[i] }
        return n
    }
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: PFAyunoAtributos.self) { c in
            let s = c.state, ini = Date(timeIntervalSince1970: s.inicio), fin = ini.addingTimeInterval(s.metaH * 3600)
            VStack(alignment: .leading, spacing: 9) {
                HStack {
                    Label { Text((s.t["fast"] ?? "").uppercased() + (s.plan.isEmpty ? "" : " " + s.plan)).font(.system(size: 11, weight: .bold)).tracking(0.6) } icon: { Image(systemName: "moon.fill").font(.system(size: 11, weight: .bold)) }.foregroundStyle(pfVioleta)
                    Spacer()
                    if s.metaH > 0 { (Text((s.t["ends"] ?? "") + " ") + Text(fin, format: .dateTime.hour().minute())).font(.system(size: 12)).foregroundStyle(.secondary) }
                }
                HStack(spacing: 14) {
                    if s.metaH > 0 {
                        ProgressView(timerInterval: ini...fin, countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }.progressViewStyle(.circular).tint(pfVioleta).frame(width: 46, height: 46)
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text(ini, style: .timer).font(.system(size: 28, weight: .heavy)).monospacedDigit()
                        HStack(spacing: 4) {
                            if fin > Date() { Text(s.t["left"] ?? ""); Text(timerInterval: Date()...fin, countsDown: true).monospacedDigit() } else if s.metaH > 0 { Text(s.t["done"] ?? "") }
                            let f = PFVivoAyuno.fase(s)
                            if !f.isEmpty { Text("· " + f) }
                        }
                        .font(.system(size: 12)).foregroundStyle(.secondary).lineLimit(1)
                    }
                    Spacer(minLength: 0)
                    Link(destination: pfURL("ayuno/terminar")) { PFBotonEstilo(texto: s.t["end"] ?? "", icono: "stop.fill", fondo: pfVioleta.opacity(0.22), tinta: pfVioleta, alto: 32).frame(width: 112) }
                }
            }
            .padding(15)
            .activityBackgroundTint(Color.black.opacity(0.55))
            .activitySystemActionForegroundColor(.white)
            .widgetURL(pfURL("ayuno"))
        } dynamicIsland: { c in
            let s = c.state, ini = Date(timeIntervalSince1970: s.inicio), fin = ini.addingTimeInterval(s.metaH * 3600)
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Label { Text((s.t["fast"] ?? "") + (s.plan.isEmpty ? "" : " " + s.plan)).font(.system(size: 13, weight: .bold)) } icon: { Image(systemName: "moon.fill") }.foregroundStyle(pfVioleta).padding(.leading, 4)
                }
                DynamicIslandExpandedRegion(.trailing) { Text(ini, style: .timer).font(.system(size: 24, weight: .heavy)).monospacedDigit().frame(maxWidth: 100, alignment: .trailing).padding(.trailing, 4) }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(spacing: 8) {
                        if s.metaH > 0 { ProgressView(timerInterval: ini...fin, countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }.tint(pfVioleta) }
                        HStack {
                            if fin > Date() { HStack(spacing: 4) { Text(s.t["left"] ?? ""); Text(timerInterval: Date()...fin, countsDown: true).monospacedDigit() }.font(.system(size: 12)).foregroundStyle(.secondary) }
                            Spacer()
                            Link(destination: pfURL("ayuno/terminar")) { PFBotonEstilo(texto: s.t["end"] ?? "", icono: "stop.fill", fondo: pfVioleta.opacity(0.22), tinta: pfVioleta, alto: 30).frame(width: 110) }
                        }
                    }
                    .padding(.horizontal, 4)
                }
            } compactLeading: {
                Image(systemName: "moon.fill").foregroundStyle(pfVioleta)
            } compactTrailing: {
                Text(ini, style: .timer).monospacedDigit().font(.system(size: 15, weight: .heavy)).foregroundStyle(pfVioleta).frame(maxWidth: 56)
            } minimal: {
                Image(systemName: "moon.fill").foregroundStyle(pfVioleta)
            }
            .widgetURL(pfURL("ayuno"))
            .keylineTint(pfVioleta)
        }
    }
}
