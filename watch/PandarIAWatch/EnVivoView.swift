import SwiftUI

// Entreno en vivo: a los lados, controles · ejercicio · lista de ejercicios
struct EnVivoView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    @State private var pagina = 1
    @State private var camino = NavigationPath()
    var body: some View {
        NavigationStack(path: $camino) {
            Group { if e.finEnviado != nil { FinEnviadoView(e: e) } else {
            TabView(selection: $pagina) {
                // (capturas: «-aod» también dentro de cada página, que el TabView vuelve a leer del sistema)
                ControlesView(e: e).modifier(ForzarAOD()).tag(0)
                EjercicioView(e: e).modifier(ForzarAOD()).tag(1)
                ListaEjerciciosView(e: e, pagina: $pagina).modifier(ForzarAOD()).tag(2)
            }
            .tabViewStyle(.page)
            } }
            .background(Color.black.ignoresSafeArea())
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(isPresented: $e.verFicha) { FichaView(ejercicio: e.ejercicio) }
            .navigationDestination(for: Int.self) { i in SeriesEjercicioView(e: e, k: i) }
        }
        .onAppear {
            pagina = tienda.paginaDemo
            if ProcessInfo.processInfo.arguments.contains("-series") { camino.append(1) }   // capturas: series del 2.º ejercicio
        }
        // Terminar: lo mismo que en el iPhone
        .confirmationDialog(L("¿Terminar el entreno?", "Finish the workout?", "Terminar o treino?"), isPresented: $e.preguntarFin, titleVisibility: .visible) {
            if e.seriesHechas > 0 {
                Button(L("Guardar", "Save", "Salvar")) { e.modoEsfuerzo = "guardar" }
                if !e.enViaje { Button(L("Guardar y actualizar rutina", "Save and update routine", "Salvar e atualizar rotina")) { e.modoEsfuerzo = "actualizar" } }
            }
            Button(L("Descartar", "Discard", "Descartar"), role: .destructive) { e.terminar("descartar") }
            Button(L("Seguir entrenando", "Keep training", "Continuar treinando"), role: .cancel) {}
        } message: {
            Text("\(e.seriesHechas) " + L("de", "of", "de") + " \(e.seriesTotales) " + L("series", "sets", "séries"))
        }
        // 2.0 (Eddy, 21 dic): antes de guardar se elige el esfuerzo en el reloj (antes quedaba siempre en 6)
        .sheet(isPresented: Binding(get: { e.modoEsfuerzo != nil }, set: { if !$0 { e.modoEsfuerzo = nil } })) {
            EsfuerzoView(valor: $e.esfuerzo) { let m = e.modoEsfuerzo ?? "guardar"; e.modoEsfuerzo = nil; e.terminar(m) }
        }
    }
}

// 2.0 (Eddy, 21 dic) · «¿Cómo te fue?» en el reloj: 1–10 con la corona o con − y +, como la barra del iPhone
struct EsfuerzoView: View {
    @Binding var valor: Int
    var alGuardar: () -> Void
    @State private var corona: Double = 6
    var body: some View {
        VStack(spacing: 6) {
            Text(L("¿Cómo te fue?", "How did it go?", "Como foi?")).font(.system(size: 14, weight: .semibold))
            HStack(spacing: 10) {
                Button { valor = max(1, valor - 1); corona = Double(valor) } label: { Image(systemName: "minus") }.buttonStyle(.bordered).frame(width: 44)
                VStack(spacing: 0) {
                    Text("\(valor)").font(.system(size: 34, weight: .bold, design: .rounded)).monospacedDigit()
                    Text(EsfuerzoView.etiqueta(valor)).font(.system(size: 11)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.6)
                }.frame(minWidth: 70)
                Button { valor = min(10, valor + 1); corona = Double(valor) } label: { Image(systemName: "plus") }.buttonStyle(.bordered).frame(width: 44)
            }
            Button(L("Guardar", "Save", "Salvar"), action: alGuardar).buttonStyle(.borderedProminent).tint(.pfNaranja)
        }
        .focusable()
        .digitalCrownRotation($corona, from: 1, through: 10, by: 1, sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
        .onChange(of: corona) { _, v in valor = min(10, max(1, Int(v.rounded()))) }
        .onAppear { corona = Double(valor) }
    }
    static func etiqueta(_ v: Int) -> String {
        switch v {
        case ...2: return L("Muy fácil", "Very easy", "Muito fácil")
        case 3...4: return L("Fácil", "Easy", "Fácil")
        case 5...6: return L("Moderado", "Moderate", "Moderado")
        case 7...8: return L("Duro", "Hard", "Difícil")
        default: return L("Al límite", "All out", "No limite")
        }
    }
}

struct ControlesView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    @State private var aviso: String?
    @State private var pidiendo = false
    @State private var dicho: String?
    @State private var ultima = Date.distantPast
    var body: some View {
        // con un amigo cerca hay un botón más: entonces la página se desliza
        Group { if e.amigos.isEmpty { cuerpo } else { ScrollView { cuerpo.padding(.bottom, 8) } } }
        .avisoPremium($aviso)
        .confirmationDialog(L("¿A quién se la pides?", "Who do you want to ask?", "Para quem você pede?"), isPresented: $pidiendo, titleVisibility: .visible) {
            Button(L("A todos los que están cerca", "Everyone nearby", "Todos que estão por perto")) { pedir("") }
            ForEach(e.amigos) { a in Button(a.m) { pedir(a.c) } }
            Button(L("Cancelar", "Cancel", "Cancelar"), role: .cancel) {}
        }
    }
    @ViewBuilder private var cuerpo: some View {
        VStack(spacing: 6) {
            Text(e.rutina.nombre).font(.system(size: 14, weight: .semibold)).lineLimit(2).multilineTextAlignment(.center).minimumScaleFactor(0.8)
            if let d = e.rutina.desc { Label(d, systemImage: "arrow.down.heart.fill").font(.system(size: 11, weight: .semibold)).foregroundStyle(Color.pfAgua).lineLimit(1).minimumScaleFactor(0.7) }
            Text(e.inicio, style: .timer).font(.system(size: 30, weight: .semibold, design: .rounded).monospacedDigit()).foregroundStyle(Color.pfNaranja)
            Text("\(e.seriesHechas) " + L("de", "of", "de") + " \(e.seriesTotales) " + L("series", "sets", "séries")).font(.system(size: 11)).foregroundStyle(Color.pfGris)
            PulsoLinea(salud: tienda.salud)
            // 2.0 (28 dic, Eddy) · antes de la serie pesada: pedir ayuda sin sacar el iPhone
            if !e.amigos.isEmpty {
                Button { if e.amigos.count == 1 { pedir(e.amigos[0].c) } else { pidiendo = true } } label: {
                    Label(dicho ?? (e.amigos.count == 1 ? L("Pedir ayuda a ", "Ask help from ", "Pedir ajuda a ") + e.amigos[0].m : L("Pedir ayuda", "Ask for help", "Pedir ajuda")), systemImage: "person.2.fill").lineLimit(2).minimumScaleFactor(0.7).frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(Color.pfSobreNaranja)
                .soloDespierto()
            }
            Button(role: .destructive) { e.preguntarFin = true } label: { Label(L("Terminar", "Finish", "Terminar"), systemImage: "xmark").frame(maxWidth: .infinity) }
                .buttonStyle(.bordered).tint(.red)
                .soloDespierto()
            if e.premium {
                Button { e.saltarEjercicio() } label: { Label(L("Saltar ejercicio", "Skip exercise", "Pular exercício"), systemImage: "forward.end.fill").frame(maxWidth: .infinity) }
                    .buttonStyle(.bordered).tint(.pfNaranja)
                    .soloDespierto()
            } else {
                Button { aviso = L("Saltar o cambiar de ejercicio desde el reloj es Premium", "Skipping or changing exercises on the watch is Premium", "Pular ou trocar de exercício no relógio é Premium") } label: {
                    HStack { Label(L("Saltar ejercicio", "Skip exercise", "Pular exercício"), systemImage: "forward.end.fill").foregroundStyle(Color.pfGris); Spacer(minLength: 0); Image(systemName: "lock.fill").font(.system(size: 10)).foregroundStyle(Color.pfDorado) }
                }
            }
        }
    }
    private func pedir(_ cod: String) {
        let t: String
        if Date().timeIntervalSince(ultima) < 120 { t = L("Repite en 2 min", "Repeat in 2 min", "Repita em 2 min"); WKInterfaceDevice.current().play(.failure) }
        else if tienda.pedirAyudaGym(cod) { ultima = Date(); t = L("Aviso enviado", "Notice sent", "Aviso enviado"); WKInterfaceDevice.current().play(.success) }
        else { t = L("El iPhone no responde", "iPhone not responding", "O iPhone não responde"); WKInterfaceDevice.current().play(.failure) }
        dicho = t
        DispatchQueue.main.asyncAfter(deadline: .now() + 4) { if dicho == t { dicho = nil } }
    }
}

// Lista de ejercicios: al tocar uno se ven sus series (Premium las corrige)
struct ListaEjerciciosView: View {
    @ObservedObject var e: EntrenoEnCurso
    @Binding var pagina: Int
    var body: some View {
        List(Array(e.rutina.ejercicios.enumerated()), id: \.offset) { par in
            let i = par.offset, x = par.element
            NavigationLink(value: i) {
                HStack(spacing: 6) {
                    Monigote(id: x.ex, animado: false).frame(width: 28, height: 28).clipShape(RoundedRectangle(cornerRadius: 7))
                    VStack(alignment: .leading, spacing: 1) {
                        Text(x.nombre).font(.system(size: 14, weight: .semibold)).lineLimit(2).minimumScaleFactor(0.8).foregroundStyle(i == e.ej ? Color.pfNaranja : .white)
                        Text("\(x.series.filter(\.hecha).count) " + L("de", "of", "de") + " \(x.series.count) " + L("series", "sets", "séries"))
                            .font(.system(size: 11)).foregroundStyle(Color.pfGris)
                    }
                    Spacer(minLength: 0)
                    if x.series.allSatisfy(\.hecha) { Image(systemName: "checkmark.circle.fill").foregroundStyle(Color.pfVerde) }
                }
            }
            .listRowBackground(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(i == e.ej ? Color.pfNaranja.opacity(0.16) : Color.pfTarjeta))
        }
    }
}

struct SeriesEjercicioView: View {
    @ObservedObject var e: EntrenoEnCurso
    let k: Int
    @State private var sel: Int?
    @Environment(\.dismiss) private var cerrar
    var body: some View {
        let x = e.rutina.ejercicios[min(k, e.rutina.ejercicios.count - 1)]
        List {
            ForEach(Array(x.series.enumerated()).filter { !e.seOculta(k, $0.element) }, id: \.element.id) { par in
                let i = par.offset, s = par.element
                Button { if e.premium { sel = i } } label: {
                    HStack {
                        Image(systemName: s.hecha ? "checkmark.circle.fill" : "circle").foregroundStyle(s.hecha ? Color.pfVerde : Color.pfGris)
                        Text("\(i + 1) · " + valorSerie(x, s)).foregroundStyle(s.hecha ? .white : Color.pfGris)
                        Spacer(minLength: 0)
                        if e.premium { Image(systemName: "pencil").foregroundStyle(Color.pfGris) }
                    }
                }
                .listRowBackground(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Color.pfTarjeta))
                .swipeActions {
                    if e.premium && s.hecha { Button(L("Deshacer", "Undo", "Desfazer")) { e.quitarHecha(ej: k, i) }.tint(.orange) }
                    if e.premium && x.series.count > 1 { Button(L("Borrar", "Delete", "Apagar"), role: .destructive) { e.pedirBorrar(ej: k, i) } }
                }
            }
            if let b = e.borrando, b.ej == k {
                BarraDeshacer(texto: L("Serie borrada", "Set deleted", "Série apagada"), hasta: b.hasta, color: .pfNaranja) { e.deshacerBorrado() }
                    .listRowBackground(Color.clear)
            }
            if e.premium {
                Button { e.anadirSerie(ej: k) } label: { Label(L("Añadir serie", "Add set", "Adicionar série"), systemImage: "plus") }
                if k != e.ej && x.series.contains(where: { !$0.hecha }) {
                    Button { e.irA(ej: k); cerrar() } label: { Label(L("Hacer este ahora", "Do this one now", "Fazer este agora"), systemImage: "arrow.right.circle") }
                }
            } else {
                Text(L("Para corregir una serie, usa el iPhone. Con Premium se corrige aquí.", "To fix a set, use your iPhone. With Premium you fix it here.", "Para corrigir uma série, use o iPhone. Com Premium, corrige aqui."))
                    .font(.caption2).foregroundStyle(.secondary)
            }
        }
        .navigationTitle(x.nombre)
        .sheet(item: Binding(get: { sel.map { Indice(i: $0) } }, set: { sel = $0?.i })) { z in
            CorregirSerieView(e: e, k: k, i: z.i)
        }
    }
    struct Indice: Identifiable { let i: Int; var id: Int { i } }
}

func valorSerie(_ x: Ejercicio, _ s: Serie) -> String {
    if x.porTiempo { return textoTiempo(s.reps) }
    return (s.kg > 0 ? "\(textoKg(s.kg, lb: x.enLb)) \(x.unidad) × " : "") + "\(s.reps) " + L("reps", "reps", "reps")
}

struct EjercicioView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    var body: some View {
        switch e.fase {
        case .serie: SerieView(e: e)
        case let .crono(fin, total): CronoView(e: e, fin: fin, total: total)
        case let .hecha(hasta): HechaView(e: e, hasta: hasta)
        case let .descanso(fin, total): DescansoView(e: e, fin: fin, total: total)
        case .fin: FinView(e: e)
        }
    }
}

// Serie: cabe entera sin girar la corona. Gratis solo confirma; Premium ajusta con la corona.
struct SerieView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    @Environment(\.isLuminanceReduced) private var aod
    enum Campo { case kg, reps }
    @State private var campo: Campo = .kg
    @FocusState private var foco: Bool
    @State private var aviso: String?

    var body: some View {
        let x = e.ejercicio, s = e.serieActual
        let grande: CGFloat = tienda.numerosGrandes ? 28 : 23
        VStack(alignment: .leading, spacing: 5) {
            HStack(alignment: .top, spacing: 6) {
                VStack(alignment: .leading, spacing: 0) {
                    HStack(spacing: 4) {
                        Text("\(e.ej + 1)/\(e.totalEjercicios) · " + L("Serie", "Set", "Série") + " \(e.serie + 1)/\(x.series.count)" + (s.calent ? " · " + L("calent.", "warm-up", "aquec.") : ""))
                            .font(.caption2).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7)
                        if tienda.premium && tienda.zonas != nil { ZonaSerie(salud: tienda.salud) }
                    }
                    Text(x.nombre).font(e.rutina.desc == nil ? .headline : .system(size: 13, weight: .semibold)).lineLimit(2).minimumScaleFactor(0.7).fixedSize(horizontal: false, vertical: true) // 26 dic: con «Semana de descarga» debajo, el nombre se cortaba a una línea
                    if let d = e.rutina.desc { Text(d).font(.system(size: 10, weight: .semibold)).foregroundStyle(Color.pfAgua).lineLimit(1).minimumScaleFactor(0.7) }
                }
                Spacer(minLength: 0)
                // 1.13: gratis ve la imagen quieta; la animación y la técnica a pantalla completa son Premium
                Monigote(id: x.ex, animado: e.premium && !aod)
                    .opacity(aod ? 0.5 : 1)
                    .frame(width: 40, height: 40)
                    .clipShape(RoundedRectangle(cornerRadius: 9))
                    .overlay(RoundedRectangle(cornerRadius: 9).stroke(e.premium ? Color.white.opacity(0.25) : Color.pfDorado.opacity(0.5), lineWidth: 0.5))
                    .overlay(alignment: .bottomTrailing) { if !e.premium { Image(systemName: "lock.fill").font(.system(size: 8)).foregroundStyle(Color.pfDorado).padding(2) } }
                    .onTapGesture {
                        if e.premium { e.verFicha = true }
                        else { aviso = L("La animación y la técnica a pantalla completa son Premium", "The animation and full-screen technique are Premium", "A animação e a técnica em tela cheia são Premium") }
                    }
                    .accessibilityLabel(L("Ver cómo se hace", "See how to do it", "Ver como fazer"))
                    .id(x.ex)
            }
            HStack(spacing: 6) {
                if x.porTiempo {
                    caja(textoTiempo(s.reps), e.premium && foco && !aod ? L("corona", "crown", "coroa") : L("tiempo", "time", "tempo"), activa: e.premium && foco, tamano: grande)
                        .onTapGesture { elegir(.reps) }
                } else {
                    if s.kg > 0 || e.premium { caja(textoKg(s.kg, lb: x.enLb), e.premium && foco && !aod && campo == .kg ? L("corona", "crown", "coroa") : x.unidad, activa: e.premium && foco && campo == .kg, tamano: grande).onTapGesture { elegir(.kg) } }
                    caja("\(s.reps)", e.premium && foco && !aod && campo == .reps ? L("corona", "crown", "coroa") : "reps", activa: e.premium && foco && campo == .reps, tamano: grande).onTapGesture { elegir(.reps) }
                }
            }
            .focusable(e.premium)
            .focused($foco)
            .digitalCrownRotation(campo == .kg && !x.porTiempo ? e.kg : e.reps, from: 0, through: campo == .kg && !x.porTiempo ? 500 : (x.porTiempo ? 3600 : 100),
                                  by: campo == .kg && !x.porTiempo ? Unidad.paso(x) : (x.porTiempo ? 5 : 1), sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
            Spacer(minLength: 0)
            if x.porTiempo {
                HStack(spacing: 6) {
                    Button { e.empezarCrono() } label: {
                        Label(L("Empezar", "Start", "Começar"), systemImage: "play.fill").frame(maxWidth: .infinity).fontWeight(.semibold)
                    }
                    .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(Color.pfSobreNaranja)
                    Button { e.serieHecha() } label: { Image(systemName: "checkmark") }
                        .frame(width: 44).accessibilityLabel(L("Ya lo hice", "Already done", "Já fiz"))
                }
                .soloDespierto()
            } else {
                Button { e.serieHecha() } label: {
                    Label(L("Serie hecha", "Set done", "Série feita"), systemImage: "checkmark").frame(maxWidth: .infinity).fontWeight(.semibold)
                }
                .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(Color.pfSobreNaranja)
                .soloDespierto()
            }
        }
        .padding(.horizontal, 2)
        .avisoPremium($aviso)
        .onAppear { if x.porTiempo { campo = .reps }; if ProcessInfo.processInfo.arguments.contains("-avisoPremium") { elegir(.kg) } }
    }

    func elegir(_ c: Campo) {
        guard e.premium else { aviso = L("Cambiar kg y reps desde el reloj es Premium", "Changing kg and reps on the watch is Premium", "Mudar kg e reps no relógio é Premium"); return }
        campo = c; foco = true
    }

    func caja(_ valor: String, _ etiqueta: String, activa: Bool, tamano: CGFloat) -> some View {
        VStack(spacing: 0) {
            Text(valor).font(.system(size: tamano, weight: .semibold, design: .rounded)).monospacedDigit().minimumScaleFactor(0.6).lineLimit(1)
            Text(etiqueta).font(.caption2).foregroundStyle(activa ? Color.pfNaranja : .secondary).lineLimit(1)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 5)
        .background(RoundedRectangle(cornerRadius: 12).fill(Color.pfTarjeta2))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(activa ? Color.pfNaranja : .clear, lineWidth: 1.5))
    }
}

// Ejercicio por tiempo en marcha: cuenta atrás grande
struct CronoView: View {
    @ObservedObject var e: EntrenoEnCurso
    let fin: Date
    let total: Int
    @Environment(\.isLuminanceReduced) private var aod
    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.25)) { ctx in
            let queda = max(0, fin.timeIntervalSince(ctx.date))
            VStack(spacing: 5) {
                Text(e.ejercicio.nombre).font(.caption).lineLimit(1).minimumScaleFactor(0.7)
                ZStack {
                    Circle().stroke(aod ? Color.clear : Color.pfTarjeta2, lineWidth: 8)
                    // 2.0 (fluidez): el arco baja de forma continua entre una actualización y otra (antes, a saltos de 0,25 s)
                    // y los números pasan de uno al siguiente con la transición del reloj; con la muñeca bajada, sin animación
                    Circle().trim(from: 0, to: CGFloat(queda / Double(max(total, 1))))
                        .stroke(aod ? Color.pfVerde.opacity(0.45) : Color.pfVerde, style: StrokeStyle(lineWidth: aod ? 4 : 8, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .animation(aod ? nil : .linear(duration: 0.25), value: queda)
                    Text(textoTiempo(Int(queda.rounded(.up)))).font(.system(size: 30, weight: .semibold, design: .rounded)).monospacedDigit()
                        .contentTransition(.numericText(countsDown: true))
                        .animation(aod ? nil : .snappy(duration: 0.25), value: Int(queda.rounded(.up)))
                }
                .frame(width: 100, height: 100)
                Button { e.terminarCronoYa() } label: { Label(L("Hecho", "Done", "Feito"), systemImage: "checkmark").frame(maxWidth: .infinity) }
                    .buttonStyle(.bordered).tint(.pfVerde)
                    .soloDespierto()
            }
        }
    }
}

// «Deshacer» durante 5 segundos después de cada serie (gratis y Premium)
struct HechaView: View {
    @ObservedObject var e: EntrenoEnCurso
    let hasta: Date
    var body: some View {
        let x = e.ejercicio, s = e.serieActual
        VStack(spacing: 6) {
            Image(systemName: "checkmark.circle.fill").font(.system(size: 42)).foregroundStyle(Color.pfVerde)
            Text(L("Serie", "Set", "Série") + " \(e.serie + 1) " + L("hecha", "done", "feita")).font(.headline)
            Text(valorSerie(x, s) + " · " + L("descanso", "rest", "descanso") + " \(textoTiempo(x.descanso))")
                .font(.caption2).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7)
            Spacer(minLength: 2)
            Button { e.deshacer() } label: {
                HStack {
                    Label(L("Deshacer", "Undo", "Desfazer"), systemImage: "arrow.uturn.backward")
                    Spacer()
                    TimelineView(.periodic(from: .now, by: 0.25)) { c in
                        Text("\(max(0, Int(hasta.timeIntervalSince(c.date).rounded(.up)))) s").monospacedDigit().foregroundStyle(Color.pfGris)
                    }
                }
            }
            .buttonStyle(.bordered).tint(.pfNaranja)
            .soloDespierto()
        }
    }
}

struct DescansoView: View {
    @ObservedObject var e: EntrenoEnCurso
    let fin: Date
    let total: Int
    @Environment(\.isLuminanceReduced) private var aod
    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.25)) { ctx in
            let queda = max(0, fin.timeIntervalSince(ctx.date))
            VStack(spacing: 4) {
                Text(L("DESCANSO", "REST", "DESCANSO")).font(.system(size: 10, weight: .bold)).foregroundStyle(Color.pfNaranja).kerning(0.6)
                ZStack {
                    Circle().stroke(aod ? Color.clear : Color.pfTarjeta2, lineWidth: 7)
                    Circle().trim(from: 0, to: CGFloat(queda / Double(max(total, 1))))
                        .stroke(aod ? Color.pfNaranja.opacity(0.45) : Color.pfNaranja, style: StrokeStyle(lineWidth: aod ? 4 : 7, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .animation(aod ? nil : .linear(duration: 0.25), value: queda)
                    Text(textoTiempo(Int(queda.rounded(.up)))).font(.system(size: 26, weight: .semibold, design: .rounded)).monospacedDigit()
                        .contentTransition(.numericText(countsDown: true))
                        .animation(aod ? nil : .snappy(duration: 0.25), value: Int(queda.rounded(.up)))
                        .foregroundStyle(aod ? Color.white.opacity(0.8) : .white)
                }
                .frame(width: 92, height: 92)
                Text(e.textoSiguiente).font(.system(size: 11)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                if let p = e.pendiente {   // 1.14 (Eddy): el ejercicio que te saltaste más arriba
                    Text(L("Pendiente", "Skipped", "Pendente") + ": " + p).font(.system(size: 10)).foregroundStyle(Color.pfNaranja.opacity(0.9)).lineLimit(1).minimumScaleFactor(0.7)
                }
                HStack(spacing: 4) {   // 1.15 (Eddy): −15 s, como en el iPhone
                    Button("−15") { e.menosQuince() }
                    Button("+30") { e.masTreinta() }
                    Button(L("Saltar", "Skip", "Pular")) { e.saltarDescanso() }
                }
                .buttonStyle(.bordered).tint(.pfNaranja)
                .font(.system(size: 13, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                .soloDespierto()
            }
        }
    }
}

struct FinView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    var body: some View {
        VStack(spacing: 6) {
            Image(systemName: "trophy.fill").font(.system(size: 34)).foregroundStyle(Color.pfDorado)
            if e.conIPhone {
                Text(L("Todas las series hechas", "All sets done", "Todas as séries feitas")).font(.headline).multilineTextAlignment(.center)
                Button { e.preguntarFin = true } label: { Text(L("Terminar", "Finish", "Terminar")).frame(maxWidth: .infinity) }
                    .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(Color.pfSobreNaranja)
                if e.premium {
                    Button { e.anadirSerie() } label: { Text(L("Añadir una serie", "Add a set", "Adicionar uma série")) }.buttonStyle(.bordered)
                }
            } else {
                Text(L("¡Entreno terminado!", "Workout done!", "Treino concluído!")).font(.headline).multilineTextAlignment(.center)
                Text("\(e.seriesHechas) " + L("series", "sets", "séries") + " · " + textoTiempo(Int(Date().timeIntervalSince(e.inicio)) / 60) + " h")
                    .font(.system(size: 11)).foregroundStyle(Color.pfGris)
                Button { e.preguntarFin = true } label: { Text(L("Guardar", "Save", "Salvar")).frame(maxWidth: .infinity) }
                    .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(Color.pfSobreNaranja)
            }
        }
    }
}

// 2.0 (28 dic, Eddy) · con el iPhone bloqueado o cerrado la orden queda en cola: se dice así y no se vuelve a preguntar
// («Terminar» volvía a salir y la persona daba vueltas entre guardar y elegir el esfuerzo)
struct FinEnviadoView: View {
    @ObservedObject var e: EntrenoEnCurso
    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                Image(systemName: "iphone.gen3").font(.system(size: 28)).foregroundStyle(Color.pfNaranja)
                Text(e.finEnviado == "descartar" ? L("Descartado", "Discarded", "Descartado") : L("Enviado al iPhone", "Sent to iPhone", "Enviado ao iPhone"))
                    .font(.headline).multilineTextAlignment(.center)
                Text(L("Si esta pantalla no se cierra, abre PandarIA en el iPhone.", "If this screen stays open, open PandarIA on your iPhone.", "Se esta tela não fechar, abra o PandarIA no iPhone."))
                    .font(.system(size: 12)).foregroundStyle(Color.pfGris).multilineTextAlignment(.center)
                Button(L("Enviar otra vez", "Send again", "Enviar de novo")) { e.terminar(e.finEnviado ?? "guardar") }.buttonStyle(.bordered)
            }
        }
    }
}

// Premium: corregir una serie (hecha o no) con la corona
struct CorregirSerieView: View {
    @ObservedObject var e: EntrenoEnCurso
    let k: Int
    let i: Int
    @Environment(\.dismiss) private var cerrar
    @State private var kg = 0.0
    @State private var reps = 0.0
    @State private var enKg = true
    var body: some View {
        let x = e.rutina.ejercicios[k]
        VStack(spacing: 6) {
            Text(L("Serie", "Set", "Série") + " \(i + 1)").font(.headline)
            HStack(spacing: 6) {
                if !x.porTiempo { valor(textoKg(kg, lb: x.enLb), x.unidad, enKg).onTapGesture { enKg = true } }
                valor(x.porTiempo ? textoTiempo(Int(reps)) : "\(Int(reps))", x.porTiempo ? L("tiempo", "time", "tempo") : "reps", !enKg || x.porTiempo).onTapGesture { enKg = false }
            }
            .focusable()
            .digitalCrownRotation(enKg && !x.porTiempo ? $kg : $reps, from: 0, through: enKg && !x.porTiempo ? 500 : (x.porTiempo ? 3600 : 100),
                                  by: enKg && !x.porTiempo ? Unidad.paso(x) : (x.porTiempo ? 5 : 1), sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
            Button(L("Guardar", "Save", "Salvar")) {
                e.corregir(ej: k, i, kg: kg, reps: Int(reps))
                cerrar()
            }
            .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(Color.pfSobreNaranja)
        }
        .onAppear {
            let s = x.series[i]; kg = s.kg; reps = Double(s.reps); enKg = !x.porTiempo
        }
    }
    func valor(_ v: String, _ t: String, _ activo: Bool) -> some View {
        VStack(spacing: 0) {
            Text(v).font(.system(size: 24, weight: .semibold, design: .rounded)).monospacedDigit()
            Text(t).font(.caption2).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 6)
        .background(RoundedRectangle(cornerRadius: 12).fill(Color.pfTarjeta2))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(activo ? Color.pfNaranja : .clear, lineWidth: 1.5))
    }
}

// Pulso y calorías en vivo del reloj (si la sesión de entreno está activa)
struct PulsoLinea: View {
    @ObservedObject var salud: Salud
    var body: some View {
        // 1.13: con zonas (Premium) el pulso sale con el color y el nombre de su zona
        if (salud.activa && salud.pulso > 0) || ProcessInfo.processInfo.arguments.contains("-zona") {
            HStack(spacing: 4) {
                ZonaPulso(salud: salud, conNombre: true)
                Text("· \(numero(salud.kcal)) kcal").foregroundStyle(Color.pfGris)
            }
            .font(.system(size: 11))
        }
    }
}

// En la pantalla de la serie: el pulso con su zona solo cuando hay pulso (Premium con zonas)
struct ZonaSerie: View {
    @ObservedObject var salud: Salud
    var body: some View { if salud.pulso > 0 { ZonaPulso(salud: salud).font(.system(size: 10)) } }
}
