import SwiftUI
import WidgetKit
import AppIntents
import ActivityKit

// 1.14 · Actividades en vivo: entreno (con descanso y botones) y ayuno. En la pantalla bloqueada, la Dynamic Island,
// el aviso de arriba en los iPhone sin isla, StandBy y el Smart Stack del Apple Watch (watchOS 11).

// 1.14 · Qué se ve en cada momento. Al acabar el descanso la actividad pasa sola a «Siguiente» (iOS la marca como pasada de
// fecha en ese segundo, sin abrir la app); antes se quedaba en «Descanso 0:00». Y el texto del descanso ya no repite
// «Descanso» (ya está encima de la cuenta atrás) y usa dos líneas, para que no se corte el nombre del ejercicio.
@available(iOSApplicationExtension 16.2, *)
struct PFVivoVer {
    let s: PFEntrenoAtributos.ContentState
    let pasado: Bool
    init(_ s: PFEntrenoAtributos.ContentState, pasado: Bool) { self.s = s; self.pasado = pasado }
    var descansoAcabado: Bool { s.tipo == "descanso" && (pasado || (s.fin > 0 && s.fin <= Date().timeIntervalSince1970)) }
    var cuenta: Bool { s.fin > 0 && !descansoAcabado }
    var tipo: String { descansoAcabado ? "serie" : s.tipo }
    var boton: Bool { descansoAcabado ? (s.botonSerie && !s.linea2.isEmpty) : s.botonSerie }
    var linea1: String {
        if descansoAcabado { return s.linea2.isEmpty ? (s.t["ongoing"] ?? "") : s.linea2 }
        if s.tipo == "descanso" {
            let p = (s.t["rest"] ?? "Descanso") + " · "
            let x = s.linea1.hasPrefix(p) ? String(s.linea1.dropFirst(p.count)) : s.linea1
            return x.isEmpty ? (s.t["rest"] ?? "") : x.prefix(1).uppercased() + String(x.dropFirst())
        }
        return s.linea1
    }
    var linea2: String {
        if descansoAcabado { return s.linea2.isEmpty ? "" : (s.t["next"] ?? "") }
        if s.tipo == "descanso" { return s.linea2 }
        return s.linea2
    }
}

@available(iOSApplicationExtension 16.2, *)
struct PFVivoBotones: View {
    let s: PFEntrenoAtributos.ContentState
    var alto: CGFloat = 32
    var pasado = false
    var body: some View {
        let v = PFVivoVer(s, pasado: pasado)
        if #available(iOSApplicationExtension 17.0, *) {
            HStack(spacing: 8) {
                if v.tipo == "descanso" {
                    Button(intent: PFSerieHechaIntent()) { PFBotonEstilo(texto: s.t["done"] ?? "✓", icono: "checkmark", fondo: pfNaranja, tinta: .black, alto: alto) }.buttonStyle(.plain).layoutPriority(1.4)
                    Button(intent: PFMas30Intent()) { PFBotonEstilo(texto: "+30 s", icono: "plus", fondo: Color.white.opacity(0.12), tinta: .white, alto: alto) }.buttonStyle(.plain)
                    Button(intent: PFSaltarIntent()) { PFBotonEstilo(texto: s.t["skip"] ?? "Saltar", icono: "forward.fill", fondo: Color.white.opacity(0.12), tinta: .white, alto: alto) }.buttonStyle(.plain)
                } else if v.boton {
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
        let v = PFVivoVer(c.state, pasado: c.isStale)
        VStack(alignment: .leading, spacing: 9) {
            HStack {
                Label { Text("PANDARIA · " + s.rutina.uppercased()).font(.system(size: 11, weight: .bold)).tracking(0.6).lineLimit(1) } icon: { Image(systemName: "dumbbell.fill").font(.system(size: 11, weight: .bold)) }.foregroundStyle(pfNaranjaT)
                Spacer()
                Text(Date(timeIntervalSince1970: s.inicio), style: .timer).font(.system(size: 13, weight: .bold)).monospacedDigit().foregroundStyle(.secondary).frame(maxWidth: 70, alignment: .trailing)
            }
            HStack(alignment: .bottom) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(v.linea1).font(.system(size: 16, weight: .heavy)).lineLimit(2).minimumScaleFactor(0.8).fixedSize(horizontal: false, vertical: true)
                    if !v.linea2.isEmpty { Text(v.linea2).font(.system(size: 12)).foregroundStyle(.secondary).lineLimit(2).minimumScaleFactor(0.85) }
                }
                Spacer(minLength: 6)
                if v.cuenta {
                    VStack(alignment: .trailing, spacing: 0) {
                        Text(s.tipo == "int" ? "" : (s.t["rest"] ?? "")).font(.system(size: 10.5)).foregroundStyle(.secondary)
                        PFVivoCuenta(s: s).frame(maxWidth: 110, alignment: .trailing)
                    }
                }
            }
            if v.cuenta && s.total > 0 {
                ProgressView(timerInterval: Date(timeIntervalSince1970: s.fin - s.total)...Date(timeIntervalSince1970: s.fin), countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }
                    .tint(pfNaranja)
            }
            PFVivoBotones(s: s, pasado: c.isStale)
        }
        .padding(15)
        .activityBackgroundTint(Color.black.opacity(0.55))
        .activitySystemActionForegroundColor(.white)
        .widgetURL(pfURL("entreno/vivo"))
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
                    HStack(spacing: 8) {
                        Image(systemName: "dumbbell.fill").font(.system(size: 13, weight: .bold)).foregroundStyle(pfNaranjaT).frame(width: 30, height: 30).background(RoundedRectangle(cornerRadius: 11).fill(pfNaranja.opacity(0.18)))
                        VStack(alignment: .leading, spacing: 1) {
                            // 1.14 · se veía «Descan…»: el texto se achica antes de cortarse
                            let v = PFVivoVer(c.state, pasado: c.isStale)
                            Text(v.linea1).font(.system(size: 14, weight: .heavy)).lineLimit(2).minimumScaleFactor(0.6)
                            Text(v.linea2.isEmpty ? c.state.rutina : v.linea2).font(.system(size: 11.5)).foregroundStyle(.secondary).lineLimit(1)
                        }
                    }
                    .padding(.leading, 4)
                }
                DynamicIslandExpandedRegion(.trailing) { if PFVivoVer(c.state, pasado: c.isStale).cuenta || c.state.fin == 0 { PFVivoCuenta(s: c.state, tam: 28).frame(maxWidth: 96, alignment: .trailing).padding(.trailing, 4) } }
                DynamicIslandExpandedRegion(.bottom) {
                    VStack(spacing: 10) {
                        if PFVivoVer(c.state, pasado: c.isStale).cuenta && c.state.total > 0 {
                            ProgressView(timerInterval: Date(timeIntervalSince1970: c.state.fin - c.state.total)...Date(timeIntervalSince1970: c.state.fin), countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }.tint(pfNaranja)
                        }
                        PFVivoBotones(s: c.state, alto: 34, pasado: c.isStale)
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
            .widgetURL(pfURL("entreno/vivo"))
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
