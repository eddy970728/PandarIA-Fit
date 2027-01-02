import SwiftUI
import WatchKit

// 1.13 · Actividad de Mi PandarIA hecha en el reloj (Premium): las mismas fases que en el iPhone
// (prepárate, trabajo, descanso), con cuenta atrás, vibración al cambiar y el monigote del ejercicio.
// Al terminar se manda al iPhone, que la guarda una sola vez y cuenta para Mi PandarIA.
final class SesionIntervalos: ObservableObject {
    let act: MPIPhone.Actividad
    let fases: [MPIPhone.Fase]
    let premium: Bool
    let inicio = Date()
    @Published var i = 0
    @Published var fin: Date
    @Published var pausa: TimeInterval?          // segundos que quedaban al pausar
    @Published var preguntar = false
    var trabajo: Double = 0                       // segundos de trabajo hechos
    var porEjercicio: [String: Double] = [:]
    var alTerminar: ((Bool) -> Void)?
    private var timer: Timer?
    private var ultimoAviso = -1

    init(act: MPIPhone.Actividad, fases: [MPIPhone.Fase], premium: Bool) {
        self.act = act; self.fases = fases; self.premium = premium
        fin = Date().addingTimeInterval(fases.first?.s ?? 10)
        timer = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in self?.tic() }
    }
    deinit { timer?.invalidate() }

    var fase: MPIPhone.Fase { fases[min(i, fases.count - 1)] }
    var siguienteTrabajo: MPIPhone.Fase? { fases.dropFirst(i + 1).first { $0.t == "work" } }
    var rondaTexto: String {
        let w = fases.enumerated().filter { $0.element.t == "work" }
        guard let k = w.firstIndex(where: { $0.offset >= i }) else { return "" }
        return "\(k + 1)/\(w.count)"
    }
    func quedan(_ ahora: Date = Date()) -> Double { pausa ?? max(0, fin.timeIntervalSince(ahora)) }

    private func tic() {
        guard pausa == nil else { return }
        let q = quedan()
        let s = Int(q.rounded(.up))
        if s <= 3 && s > 0 && s != ultimoAviso { ultimoAviso = s; WKInterfaceDevice.current().play(.click) }
        if q <= 0 { avanzar() }
    }
    private func contar(_ f: MPIPhone.Fase, _ seg: Double) {
        guard f.t == "work", seg > 0 else { return }
        trabajo += seg
        if let ex = f.ex { porEjercicio[ex, default: 0] += seg }
    }
    // 2.0 (Batería 4, Eddy 21 dic): como en el iPhone, una serie saltada antes de la mitad (o de 3 s) no cuenta;
    // después de la mitad cuenta con el tiempo que hiciste de verdad
    func avanzar(saltada: Bool = false) {
        let hecho = fase.s - quedan()
        if !saltada || hecho >= max(3, fase.s / 2) { contar(fase, hecho) }
        if i + 1 >= fases.count { terminar(true); return }
        i += 1
        pausa = nil
        fin = Date().addingTimeInterval(fase.s)
        ultimoAviso = -1
        WKInterfaceDevice.current().play(fase.t == "work" ? .start : .stop)
    }
    func pausarOSeguir() {
        if let p = pausa { fin = Date().addingTimeInterval(p); pausa = nil } else { pausa = quedan() }
        WKInterfaceDevice.current().play(.click)
    }
    func terminar(_ guardar: Bool) {
        timer?.invalidate(); timer = nil
        if guardar && i < fases.count && fase.t == "work" && quedan() > 0 { contar(fase, fase.s - quedan()) }
        WKInterfaceDevice.current().play(guardar ? .success : .failure)
        alTerminar?(guardar)
    }
}

struct IntervalosView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var s: SesionIntervalos
    @Environment(\.isLuminanceReduced) private var aod
    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.25)) { ctx in
            let f = s.fase, q = s.quedan(ctx.date), color = colorFase(f.t)
            VStack(spacing: 4) {
                HStack(spacing: 4) {
                    Text(titulo(f.t)).font(.system(size: 11, weight: .bold)).foregroundStyle(color).kerning(0.6)
                    Spacer(minLength: 0)
                    Text(s.rondaTexto).font(.system(size: 11, weight: .semibold)).foregroundStyle(Color.pfGris).monospacedDigit()
                }
                ZStack {
                    Anillo(progreso: f.s > 0 ? 1 - q / f.s : 1, color: aod ? color.opacity(0.45) : color, grosor: aod ? 4 : 7)
                    VStack(spacing: 0) {
                        if f.t == "work", let ex = f.ex {
                            Monigote(id: ex, animado: s.premium && !aod).frame(width: 46, height: 46).clipShape(Circle()).opacity(aod ? 0.5 : 1)
                        }
                        Text("\(Int(q.rounded(.up)))").font(.system(size: f.t == "work" ? 26 : 34, weight: .semibold, design: .rounded)).monospacedDigit()
                            .contentTransition(.numericText(countsDown: true))   // 2.0 (fluidez): los números pasan suave de uno al siguiente
                            .animation(aod ? nil : .snappy(duration: 0.25), value: Int(q.rounded(.up)))
                    }
                }
                .frame(width: 104, height: 104)
                Text(f.t == "work" ? f.n + (f.reps.map { " · \($0) reps" } ?? "") : siguiente())
                    .font(.system(size: 13, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                HStack(spacing: 6) {
                    Button { s.pausarOSeguir() } label: { Image(systemName: s.pausa == nil ? "pause.fill" : "play.fill").frame(maxWidth: .infinity) }
                        .buttonStyle(.bordered).tint(.pfNaranja)
                    Button { s.avanzar(saltada: true) } label: { Image(systemName: "forward.end.fill").frame(maxWidth: .infinity) }
                        .buttonStyle(.bordered).tint(.pfNaranja)
                    Button { s.preguntar = true } label: { Image(systemName: "xmark").frame(maxWidth: .infinity) }
                        .buttonStyle(.bordered).tint(.red)
                }
                .font(.system(size: 14))
                .soloDespierto()
            }
            .padding(.horizontal, 4)
        }
        .background(Color.black.ignoresSafeArea())
        .confirmationDialog(L("¿Terminar la actividad?", "End the activity?", "Terminar a atividade?"), isPresented: $s.preguntar, titleVisibility: .visible) {
            if s.trabajo > 0 || s.i > 1 { Button(L("Guardar", "Save", "Salvar")) { s.terminar(true) } }
            Button(L("Descartar", "Discard", "Descartar"), role: .destructive) { s.terminar(false) }
            Button(L("Seguir", "Keep going", "Continuar"), role: .cancel) {}
        }
    }
    func titulo(_ t: String) -> String {
        switch t {
        case "work": return L("TRABAJO", "WORK", "TRABALHO")
        case "rest": return L("DESCANSO", "REST", "DESCANSO")
        default: return L("PREPÁRATE", "GET READY", "PREPARE-SE")
        }
    }
    func colorFase(_ t: String) -> Color { t == "work" ? .pfNaranja : (t == "rest" ? .pfAgua : .pfDorado) }
    func siguiente() -> String {
        guard let n = s.siguienteTrabajo else { return L("Última", "Last one", "Última") }
        return L("Siguiente:", "Next:", "Próximo:") + " " + n.n
    }
}

// 1.13 · Intervalos y clases guiadas que se hacen en el iPhone: el reloj enseña la fase, la cuenta atrás, el ejercicio
// o la postura y lo que viene; vibra al cambiar de fase y hace de mando (pausa, saltar, +1 ronda, «Hecho»). Para todos.
// 2.0 (Eddy, 21 dic): con la app del iPhone congelada en segundo plano, el reloj pasa de fase solo con la cola que mandó
// 2 ene (Eddy) · con el iPhone bloqueado la orden queda en cola: se dice así y no se vuelve a preguntar
struct FasesEnviadoView: View {
    @EnvironmentObject var tienda: Tienda
    let orden: String
    let esf: Int?
    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                Image(systemName: "iphone.gen3").font(.system(size: 28)).foregroundStyle(Color.pfNaranja)
                Text(orden == "descartar" ? L("Descartado", "Discarded", "Descartado") : L("Enviado al iPhone", "Sent to iPhone", "Enviado ao iPhone"))
                    .font(.headline).multilineTextAlignment(.center)
                Text(L("Si esta pantalla no se cierra, abre PandarIA en el iPhone.", "If this screen stays open, open PandarIA on your iPhone.", "Se esta tela não fechar, abra o PandarIA no iPhone."))
                    .font(.system(size: 12)).foregroundStyle(Color.pfGris).multilineTextAlignment(.center)
                Button(L("Enviar otra vez", "Send again", "Enviar de novo")) { tienda.ordenFases(orden, esf: esf) }.buttonStyle(.bordered)
            }
        }
    }
}

struct FasesVivoView: View {
    @EnvironmentObject var tienda: Tienda
    let f: FasesIPhone
    var body: some View {
        if let g = f.gps { SalidaVivoView(f: f, g: g) }
        else if f.fase == "fin", let m = tienda.finMandado, m.fase == f.id { FasesEnviadoView(orden: m.orden, esf: m.esf) }
        else { fases }
    }
    private var fases: some View {
        TimelineView(.periodic(from: .now, by: 0.5)) { ctx in
            let v = f.vigente(ctx.date)
            FasesVivoCuerpo(f: v)
                .onChange(of: v.id) { _, n in
                    if n.contains("-r") { WKInterfaceDevice.current().play(v.fase == "work" ? .start : .stop) }
                }
        }
    }
}

struct FasesVivoCuerpo: View {
    @EnvironmentObject var tienda: Tienda
    let f: FasesIPhone
    @Environment(\.isLuminanceReduced) private var aod
    @State private var esf = 6
    @State private var eligiendo = false
    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.25)) { ctx in
            let q = f.quedan(ctx.date), color = colorFase
            VStack(spacing: 3) {
                HStack(spacing: 4) {
                    Text(f.etiqueta).font(.system(size: 11, weight: .bold)).foregroundStyle(color).kerning(0.5).lineLimit(1).minimumScaleFactor(0.6)
                    Spacer(minLength: 0)
                    if tienda.salud.pulso > 0 && f.fase != "fin" {
                        Label("\(tienda.salud.pulso)", systemImage: "heart.fill").font(.system(size: 11, weight: .semibold)).foregroundStyle(Color(hex: 0xFF5A5A)).monospacedDigit().labelStyle(.titleAndIcon)
                    }
                }
                ZStack {
                    Anillo(progreso: f.fase == "fin" ? 1 : (f.dur > 0 ? 1 - q / f.dur : 1), color: aod ? color.opacity(0.45) : color, grosor: aod ? 4 : 7)
                    VStack(spacing: 0) {
                        if let ex = f.ex, f.fase != "fin" {
                            Monigote(id: ex, animado: tienda.premium && !aod && f.pausa == nil).frame(width: 40, height: 40).clipShape(Circle()).opacity(aod ? 0.5 : (f.ahora ? 1 : 0.6))
                        }
                        if f.fase == "fin" {
                            Image(systemName: "checkmark").font(.system(size: 30, weight: .bold)).foregroundStyle(color)
                        } else {
                            Text(tiempo(q)).font(.system(size: f.ex == nil ? 30 : 22, weight: .semibold, design: .rounded)).monospacedDigit()
                                .contentTransition(.numericText(countsDown: true))
                                .animation(aod ? nil : .snappy(duration: 0.25), value: Int(q.rounded(.up)))
                                .opacity(f.pausa != nil && Int(ctx.date.timeIntervalSince1970 * 2) % 2 == 0 ? 0.35 : 1)
                        }
                    }
                }
                .frame(width: 96, height: 96)
                if !linea.isEmpty {
                    Text(linea).font(.system(size: 13, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.65)
                }
                if !f.sub.isEmpty {
                    Text(f.sub).font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                }
                if f.fase == "fin" && f.tipo == "intervalos" {
                    HStack(spacing: 6) {
                        Button { eligiendo = true } label: { Text(L("Guardar", "Save", "Salvar")).frame(maxWidth: .infinity) }
                            .buttonStyle(.borderedProminent).tint(.pfVerde)
                        Button(role: .destructive) { tienda.ordenFases("descartar") } label: { Image(systemName: "xmark").frame(maxWidth: .infinity) }
                            .buttonStyle(.bordered)
                            .accessibilityLabel(L("Descartar", "Discard", "Descartar"))
                    }
                    .font(.system(size: 14))
                }
                if f.fase != "fin" {
                    HStack(spacing: 6) {
                        Button { tienda.ordenFases("pausa") } label: { Image(systemName: f.pausa == nil ? "pause.fill" : "play.fill").frame(maxWidth: .infinity) }
                            .buttonStyle(.bordered).tint(color)
                            .accessibilityLabel(f.pausa == nil ? L("Pausa", "Pause", "Pausar") : L("Seguir", "Resume", "Continuar"))
                        if f.amrap == true {
                            Button { tienda.ordenFases("ronda") } label: { Text("+1").font(.system(size: 14, weight: .bold)).frame(maxWidth: .infinity) }
                                .buttonStyle(.bordered).tint(color)
                                .accessibilityLabel(L("Una ronda más", "One more round", "Mais uma rodada"))
                        } else if f.hecho == true {
                            Button { tienda.ordenFases("hecho") } label: { Image(systemName: "checkmark").frame(maxWidth: .infinity) }
                                .buttonStyle(.borderedProminent).tint(color)
                                .accessibilityLabel(L("Hecho", "Done", "Feito"))
                        } else if f.saltar != false {
                            Button { tienda.ordenFases("saltar") } label: { Image(systemName: "forward.end.fill").frame(maxWidth: .infinity) }
                                .buttonStyle(.bordered).tint(color)
                                .accessibilityLabel(L("Saltar", "Skip", "Pular"))
                        }
                    }
                    .font(.system(size: 14))
                    .soloDespierto()
                }
            }
            .padding(.horizontal, 4)
        }
        .background(Color.black.ignoresSafeArea())
        .sheet(isPresented: $eligiendo) { EsfuerzoView(valor: $esf) { eligiendo = false; tienda.ordenFases("guardar", esf: esf) } }
    }
    var colorFase: Color {
        switch f.fase {
        case "work": return f.tipo == "guiada" ? Color.pfVioleta : .pfNaranja
        case "rest": return .pfAgua
        case "fin": return .pfVerde
        default: return .pfDorado
        }
    }
    // lo de ahora o, en descanso y al prepararse, lo que viene
    var linea: String {
        if f.fase == "fin" { return f.sub.isEmpty ? f.nombre : "" }
        if f.ejercicio.isEmpty { return f.fase == "work" ? f.nombre : "" }
        return f.ahora ? f.ejercicio : L("Siguiente:", "Next:", "Próximo:") + " " + f.ejercicio
    }
    func tiempo(_ q: Double) -> String {
        let s = Int(q.rounded(.up))
        return s >= 60 ? String(format: "%d:%02d", s / 60, s % 60) : "\(s)"
    }
}

// 2.0 (ronda 3) · Salida con GPS que mide el iPhone: distancia, tiempo, ritmo y pulso en la muñeca.
// Gratis: distancia, tiempo, ritmo medio y pulso. Premium: también el ritmo de ahora.
struct SalidaVivoView: View {
    @EnvironmentObject var tienda: Tienda
    let f: FasesIPhone
    let g: FasesIPhone.Salida
    @Environment(\.isLuminanceReduced) private var aod
    @State private var terminando = false
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            let mas = g.corre && f.pausa == nil ? min(20, max(0, ctx.date.timeIntervalSince1970 - g.t)) : 0   // si el iPhone tarda, el tiempo no se adelanta más de 20 s
            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: 4) {
                    Text(cabeza(ctx.date)).font(.system(size: 12, weight: .bold)).foregroundStyle(f.pausa == nil ? Color.pfNaranja : .pfDorado).lineLimit(2).minimumScaleFactor(0.7)
                    Spacer(minLength: 0)
                    if tienda.salud.pulso > 0 {
                        Label("\(tienda.salud.pulso)", systemImage: "heart.fill").font(.system(size: 13, weight: .semibold)).foregroundStyle(Color(hex: 0xFF5A5A)).monospacedDigit().labelStyle(.titleAndIcon)
                    }
                }
                HStack(alignment: .firstTextBaseline, spacing: 4) {
                    Text(g.km).font(.system(size: g.tot == nil ? 46 : 38, weight: .bold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                    Text(g.uni).font(.system(size: 16, weight: .semibold)).foregroundStyle(Color.pfGris)
                }
                .opacity(aod ? 0.7 : 1)
                // 2 ene (Eddy): el activo se para contigo; el total no se para nunca
                if let tot = g.tot {
                    HStack(spacing: 8) {
                        dato(textoReloj(g.mov + mas), L("Activo", "Active", "Ativo"))
                        dato(textoReloj(tot + min(20, max(0, ctx.date.timeIntervalSince1970 - g.t))), L("Total", "Total", "Total"))
                    }
                }
                HStack(spacing: 8) {
                    if g.tot == nil { dato(textoReloj(g.mov + mas), L("Tiempo", "Time", "Tempo")) }
                    dato(g.medio, L("Media", "Average", "Média") + " " + g.medioU)
                    if let a = g.ahora { dato(a, L("Ahora", "Now", "Agora")) }
                }
                Spacer(minLength: 2)
                HStack(spacing: 6) {
                    Button { tienda.ordenFases("pausa") } label: { Image(systemName: f.pausa == nil ? "pause.fill" : "play.fill").frame(maxWidth: .infinity) }
                        .buttonStyle(.bordered).tint(.pfNaranja)
                        .accessibilityLabel(f.pausa == nil ? L("Pausa", "Pause", "Pausar") : L("Seguir", "Resume", "Continuar"))
                    Button { terminando = true } label: { Image(systemName: "stop.fill").frame(maxWidth: .infinity) }
                        .buttonStyle(.bordered).tint(.red)
                        .accessibilityLabel(L("Terminar", "Finish", "Terminar"))
                }
                .soloDespierto()
            }
            .padding(.horizontal, 6)
        }
        .background(Color.black.ignoresSafeArea())
        .overlay { if g.preg == true && tienda.salTermina == nil { pregunta } }
        .onChange(of: g.preg) { _, p in if p == true { WKInterfaceDevice.current().play(.notification) } }
        .confirmationDialog(L("¿Terminar la salida?", "Finish the outing?", "Terminar a saída?"), isPresented: $terminando, titleVisibility: .visible) {
            Button(L("Terminar", "Finish", "Terminar")) { tienda.ordenFases("salFin") }
            Button(L("Seguir", "Keep going", "Continuar"), role: .cancel) {}
        }
    }
    // 5 minutos sin avanzar: la misma pregunta que en el iPhone
    private var pregunta: some View {
        VStack(spacing: 8) {
            Text(L("¿Terminaste?", "Are you done?", "Você terminou?")).font(.system(size: 17, weight: .bold)).lineLimit(1).minimumScaleFactor(0.7)
            Text(L("Llevas 5 minutos sin avanzar", "You have not moved for 5 minutes", "Você está há 5 minutos sem avançar")).font(.system(size: 13)).foregroundStyle(Color.pfGris).multilineTextAlignment(.center).lineLimit(3).minimumScaleFactor(0.7)
            Button(L("Terminar", "Finish", "Terminar")) { tienda.ordenFases("salFin") }.buttonStyle(.borderedProminent).tint(.pfNaranja)
            Button(L("Sigo", "Keep going", "Continuo")) { tienda.ordenFases("salSigo") }.buttonStyle(.bordered)
        }
        .padding(.horizontal, 6).frame(maxWidth: .infinity, maxHeight: .infinity).background(Color.black.ignoresSafeArea())
    }
    private func cabeza(_ d: Date) -> String {
        if let t = tienda.salTermina { return d.timeIntervalSince(t) < 12 ? L("Terminando", "Finishing", "Terminando") : L("Ábrela en el iPhone para guardar", "Open it on iPhone to save", "Abra no iPhone para salvar") }
        if f.pausa != nil { return L("En pausa", "Paused", "Em pausa") }
        return g.corre ? f.nombre : g.est
    }
    private func dato(_ v: String, _ t: String) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(v).font(.system(size: 17, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            Text(t).font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    private func textoReloj(_ x: Double) -> String {
        let s = Int(x), h = s / 3600
        return h > 0 ? String(format: "%d:%02d:%02d", h, s % 3600 / 60, s % 60) : String(format: "%d:%02d", s / 60, s % 60)
    }
}
