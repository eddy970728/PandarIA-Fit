import SwiftUI

// Entreno en vivo: a los lados, controles · ejercicio · lista de ejercicios
struct EnVivoView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    @State private var pagina = 1
    var body: some View {
        NavigationStack {
            TabView(selection: $pagina) {
                ControlesView(e: e).tag(0)
                EjercicioView(e: e).tag(1)
                ListaEjerciciosView(e: e).tag(2)
            }
            .tabViewStyle(.page)
            .background(Color.black.ignoresSafeArea())
            .toolbar(.hidden, for: .navigationBar)
            // Ficha del ejercicio a pantalla completa, con la flecha de volver arriba a la izquierda
            .navigationDestination(isPresented: $e.verFicha) { FichaView(ejercicio: e.ejercicio) }
        }
    }
}

struct ControlesView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    var body: some View {
        VStack(spacing: 8) {
            Text(e.rutina.nombre).font(.headline).lineLimit(2).multilineTextAlignment(.center)
            Text(e.inicio, style: .timer).font(.system(.title2, design: .rounded).monospacedDigit()).foregroundStyle(Color.pfNaranja)
            Button(role: .destructive) { e.terminar() } label: { Label("Terminar", systemImage: "xmark") }
            if e.premium {
                Button { e.saltarEjercicio() } label: { Label("Saltar ejercicio", systemImage: "forward.end.fill") }
            }
        }
    }
}

struct ListaEjerciciosView: View {
    @ObservedObject var e: EntrenoEnCurso
    var body: some View {
        List(Array(e.rutina.ejercicios.enumerated()), id: \.offset) { par in
            let i = par.offset, x = par.element
            HStack {
                VStack(alignment: .leading, spacing: 1) {
                    Text(x.nombre).font(.headline).lineLimit(2).foregroundStyle(i == e.ej ? Color.pfNaranja : .primary)
                    Text("\(x.series.filter(\.hecha).count) de \(x.series.count) series").font(.caption2).foregroundStyle(.secondary)
                }
                Spacer()
                if x.series.allSatisfy(\.hecha) { Image(systemName: "checkmark.circle.fill").foregroundStyle(Color.pfVerde) }
            }
        }
    }
}

struct EjercicioView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    var body: some View {
        switch e.fase {
        case .serie: SerieView(e: e)
        case let .hecha(hasta): HechaView(e: e, hasta: hasta)
        case let .descanso(fin, total): DescansoView(e: e, fin: fin, total: total)
        case .fin: FinView(e: e)
        }
    }
}

// Serie: gratis solo confirma; Premium ajusta con la corona
struct SerieView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    enum Campo { case kg, reps }
    @State private var campo: Campo = .kg
    @FocusState private var foco: Bool
    @State private var editar = false

    var body: some View {
        let x = e.ejercicio, s = e.serieActual
        let grande: CGFloat = tienda.numerosGrandes ? 30 : 24
        ScrollView {
            VStack(alignment: .leading, spacing: 4) {
                // Arriba: serie y nombre a la izquierda; el monigote pequeño a la derecha (al tocarlo, pantalla completa)
                HStack(alignment: .top, spacing: 6) {
                    VStack(alignment: .leading, spacing: 1) {
                        Text("\(e.ej + 1)/\(e.totalEjercicios) · " + tienda.t("Serie", "Set", "Série") + " \(e.serie + 1)/\(x.series.count)")
                            .font(.caption2).foregroundStyle(.secondary)
                        Text(x.nombre).font(.headline).lineLimit(3).minimumScaleFactor(0.8)
                    }
                    Spacer(minLength: 0)
                    Monigote(id: x.ex)
                        .frame(width: 46, height: 46)
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.white.opacity(0.25), lineWidth: 0.5))
                        .overlay(alignment: .bottomTrailing) {
                            Image(systemName: "arrow.up.left.and.arrow.down.right").font(.system(size: 8, weight: .bold))
                                .padding(2).background(Circle().fill(.black.opacity(0.6))).offset(x: 2, y: 2)
                        }
                        .onTapGesture { e.verFicha = true }
                        .id(x.ex)
                }
                HStack(spacing: 6) {
                    if x.porTiempo {
                        caja(textoTiempo(s.reps), "tiempo", activa: false, tamano: grande)
                    } else {
                        if s.kg > 0 || e.premium { caja(textoKg(s.kg), e.premium && foco && campo == .kg ? "corona" : "kg", activa: e.premium && campo == .kg, tamano: grande).onTapGesture { elegir(.kg) } }
                        caja("\(s.reps)", e.premium && foco && campo == .reps ? "corona" : "reps", activa: e.premium && campo == .reps, tamano: grande).onTapGesture { elegir(.reps) }
                    }
                }
                .focusable(e.premium)
                .focused($foco)
                .digitalCrownRotation(campo == .kg ? e.kg : e.reps, from: 0, through: campo == .kg ? 500 : 100,
                                      by: campo == .kg ? 0.5 : 1, sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
                PulsoLinea(salud: tienda.salud)
                if e.premium {
                    HStack(spacing: 6) {
                        Button { editar = true } label: { Label("Series", systemImage: "pencil") }.font(.caption2)
                        Button { e.saltarEjercicio() } label: { Label("Cambiar", systemImage: "arrow.left.arrow.right") }.font(.caption2)
                    }
                } else {
                    Label("Corregir en el iPhone", systemImage: "iphone.gen3").font(.caption2).foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity)
                }
                Button { e.serieHecha() } label: {
                    Label("Serie hecha", systemImage: "checkmark").frame(maxWidth: .infinity).fontWeight(.semibold)
                }
                .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(.black)
                .padding(.top, 2)
            }
        }
        .sheet(isPresented: $editar) { EditarSeriesView(e: e) }
    }

    func elegir(_ c: Campo) { guard e.premium else { return }; campo = c; foco = true }

    func caja(_ valor: String, _ etiqueta: String, activa: Bool, tamano: CGFloat) -> some View {
        VStack(spacing: 0) {
            Text(valor).font(.system(size: tamano, weight: .semibold, design: .rounded)).monospacedDigit().minimumScaleFactor(0.6).lineLimit(1)
            Text(etiqueta).font(.caption2).foregroundStyle(etiqueta == "corona" ? Color.pfNaranja : .secondary)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 6)
        .background(RoundedRectangle(cornerRadius: 12).fill(Color.white.opacity(0.1)))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(activa ? Color.pfNaranja : .clear, lineWidth: 1.5))
    }
}

// Gratis: confirmación con «Deshacer» durante 5 segundos
struct HechaView: View {
    @ObservedObject var e: EntrenoEnCurso
    let hasta: Date
    var body: some View {
        let s = e.serieActual
        VStack(spacing: 6) {
            Image(systemName: "checkmark.circle.fill").font(.system(size: 44)).foregroundStyle(Color.pfVerde)
            Text("Serie \(e.serie + 1) hecha").font(.headline)
            Text((s.kg > 0 ? "\(textoKg(s.kg)) kg × " : "") + "\(s.reps) · descanso \(textoTiempo(e.ejercicio.descanso))")
                .font(.caption2).foregroundStyle(.secondary)
            Spacer(minLength: 2)
            Button { e.deshacer() } label: {
                HStack {
                    Label("Deshacer", systemImage: "arrow.uturn.backward")
                    Spacer()
                    TimelineView(.periodic(from: .now, by: 0.25)) { c in
                        Text("\(max(0, Int(hasta.timeIntervalSince(c.date).rounded(.up)))) s").monospacedDigit().foregroundStyle(.secondary)
                    }
                }
            }
        }
    }
}

struct DescansoView: View {
    @ObservedObject var e: EntrenoEnCurso
    let fin: Date
    let total: Int
    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.25)) { ctx in
            let queda = max(0, fin.timeIntervalSince(ctx.date))
            VStack(spacing: 4) {
                Text("Descanso").font(.caption2).foregroundStyle(.secondary)
                ZStack {
                    Circle().stroke(Color.white.opacity(0.15), lineWidth: 7)
                    Circle().trim(from: 0, to: CGFloat(queda / Double(max(total, 1))))
                        .stroke(Color.pfNaranja, style: StrokeStyle(lineWidth: 7, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                    Text(textoTiempo(Int(queda.rounded(.up)))).font(.system(size: 26, weight: .semibold, design: .rounded)).monospacedDigit()
                }
                .frame(width: 92, height: 92)
                Text(e.textoSiguiente).font(.caption2).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7)
                HStack(spacing: 6) {
                    Button("+30 s") { e.masTreinta() }
                    Button("Saltar") { e.saltarDescanso() }
                }
                .font(.footnote)
            }
        }
    }
}

struct FinView: View {
    @EnvironmentObject var tienda: Tienda
    @ObservedObject var e: EntrenoEnCurso
    var body: some View {
        VStack(spacing: 6) {
            Image(systemName: "trophy.fill").font(.system(size: 36)).foregroundStyle(Color.pfNaranja)
            Text(e.enviar != nil ? tienda.t("Guárdalo en el iPhone", "Save it on your iPhone", "Salve no iPhone") : tienda.t("¡Entreno terminado!", "Workout done!", "Treino concluído!")).font(.headline).multilineTextAlignment(.center)
            Text("\(e.seriesHechas) series · \(textoTiempo(Int(Date().timeIntervalSince(e.inicio)) / 60)) h")
                .font(.caption2).foregroundStyle(.secondary)
            Button { if e.enviar == nil { tienda.enCurso = nil } else { e.fase = .serie } } label: { Text(e.enviar == nil ? tienda.t("Listo", "Done", "Pronto") : tienda.t("Seguir entrenando", "Keep training", "Continuar treinando")).frame(maxWidth: .infinity) }
                .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(.black)
        }
    }
}

// Premium: corregir series hechas, añadir series
struct EditarSeriesView: View {
    @ObservedObject var e: EntrenoEnCurso
    @State private var sel: Int?
    var body: some View {
        List {
            ForEach(Array(e.ejercicio.series.enumerated()), id: \.element.id) { par in
                let i = par.offset, s = par.element
                Button { sel = i } label: {
                    HStack {
                        Text("\(i + 1) · " + (s.hecha ? "\(textoKg(s.kg)) kg × \(s.reps)" : "pendiente"))
                            .foregroundStyle(s.hecha ? .primary : .secondary)
                        Spacer()
                        Image(systemName: "pencil").foregroundStyle(i == e.serie ? Color.pfNaranja : .secondary)
                    }
                }
            }
            Button { e.anadirSerie() } label: { Label("Añadir serie", systemImage: "plus") }
        }
        .navigationTitle(e.ejercicio.nombre)
        .sheet(item: Binding(get: { sel.map { Indice(i: $0) } }, set: { sel = $0?.i })) { x in
            CorregirSerieView(e: e, i: x.i)
        }
    }
    struct Indice: Identifiable { let i: Int; var id: Int { i } }
}

struct CorregirSerieView: View {
    @ObservedObject var e: EntrenoEnCurso
    let i: Int
    @Environment(\.dismiss) private var cerrar
    @State private var kg = 0.0
    @State private var reps = 0.0
    @State private var enKg = true
    var body: some View {
        VStack(spacing: 6) {
            Text("Serie \(i + 1)").font(.headline)
            HStack(spacing: 6) {
                valor(textoKg(kg), "kg", enKg).onTapGesture { enKg = true }
                valor("\(Int(reps))", "reps", !enKg).onTapGesture { enKg = false }
            }
            .focusable()
            .digitalCrownRotation(enKg ? $kg : $reps, from: 0, through: enKg ? 500 : 100, by: enKg ? 0.5 : 1,
                                  sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
            Button("Guardar") {
                e.corregir(i, kg: kg, reps: Int(reps))
                cerrar()
            }
            .buttonStyle(.borderedProminent).tint(.pfNaranja).foregroundStyle(.black)
        }
        .onAppear {
            let s = e.ejercicio.series[i]; kg = s.kg; reps = Double(s.reps)
        }
    }
    func valor(_ v: String, _ t: String, _ activo: Bool) -> some View {
        VStack(spacing: 0) {
            Text(v).font(.system(size: 24, weight: .semibold, design: .rounded)).monospacedDigit()
            Text(t).font(.caption2).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 6)
        .background(RoundedRectangle(cornerRadius: 12).fill(Color.white.opacity(0.1)))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(activo ? Color.pfNaranja : .clear, lineWidth: 1.5))
    }
}

// Pulso y calorías en vivo del reloj (si la sesión de entreno está activa)
struct PulsoLinea: View {
    @ObservedObject var salud: Salud
    var body: some View {
        if salud.activa && salud.pulso > 0 {
            Label("\(salud.pulso) lpm · \(salud.kcal) kcal", systemImage: "heart.fill").font(.caption2).foregroundStyle(.secondary)
        }
    }
}
