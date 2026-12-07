import SwiftUI

// 1.13 · Nutrición en el reloj.
// Gratis: ver lo comido hoy (calorías, macros y comidas del día).
// Premium: también el objetivo y apuntar desde favoritas, recientes y más usadas, con la cantidad en la corona.
enum PasoNutri: Hashable { case alimentos, cantidad(Alim) }

struct NutricionView: View {
    @EnvironmentObject var tienda: Tienda
    @State private var aviso: String?
    var body: some View {
        ScrollView {
            VStack(spacing: 7) {
                if let n = tienda.nutri { contenido(n) } else { SinDatos(s: .nutricion) }
            }
            .padding(.horizontal, 2)
        }
        .defaultScrollAnchor(capturaAbajo ? UnitPoint.bottom : UnitPoint.top)
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(L("Nutrición", "Nutrition", "Nutrição"))
        .navigationDestination(for: PasoNutri.self) { p in
            switch p {
            case .alimentos: AlimentosView()
            case let .cantidad(f): CantidadView(f: f, bebida: false)
            }
        }
        .avisoPremium($aviso)
    }

    @ViewBuilder func contenido(_ n: NutriIPhone) -> some View {
        let k = tienda.kcalHoy, mac = tienda.macrosHoy
        // al volver de apuntar, «Deshacer» queda arriba, a la vista sin girar la corona
        if let u = tienda.ultimaComida {
            BarraDeshacer(texto: L("Apuntado:", "Logged:", "Registrado:") + " " + u.nombre, hasta: u.t.addingTimeInterval(8), color: .pfNutricion) { tienda.deshacerComida(u.id) }
                .task(id: u.id) {
                    try? await Task.sleep(nanoseconds: 8_000_000_000)
                    if tienda.ultimaComida?.id == u.id { withAnimation { tienda.ultimaComida = nil } }
                }
        }
        if n.habitos == true {
            // modo hábitos: sin calorías ni gramos, como en el iPhone
            VStack(spacing: 0) {
                Text("\(tienda.numHoy)").font(.system(size: 30, weight: .semibold, design: .rounded)).monospacedDigit()
                Text(tienda.numHoy == 1 ? L("alimento hoy", "item today", "alimento hoje") : L("alimentos hoy", "items today", "alimentos hoje")).font(.system(size: 12)).foregroundStyle(Color.pfGris)
                Text(L("Modo hábitos", "Habits mode", "Modo hábitos")).font(.system(size: 10)).foregroundStyle(Color.pfNutricion)
            }
            .frame(maxWidth: .infinity).padding(.vertical, 4)
            .accessibilityElement(children: .combine)
        } else if tienda.premium, let meta = n.meta, meta > 0 {
            ZStack {
                Anillo(progreso: Double(k) / Double(meta), color: .pfNutricion, grosor: 8)
                VStack(spacing: 0) {
                    Text(numero(k)).font(.system(size: 22, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                    Text(L("de", "of", "de") + " \(numero(meta)) kcal").font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                }
                .padding(.horizontal, 12)
            }
            .frame(width: 100, height: 100)
            .accessibilityElement(children: .combine)
            Text(meta >= k ? L("Quedan", "Left:", "Restam") + " \(numero(meta - k)) kcal" : "\(numero(k - meta)) kcal " + L("de más", "over", "a mais"))
                .font(.system(size: 12, weight: .semibold)).foregroundStyle(meta >= k ? Color.pfNutricion : Color.pfDorado)
        } else {
            VStack(spacing: 0) {
                Text(numero(k)).font(.system(size: 30, weight: .semibold, design: .rounded)).monospacedDigit()
                Text(L("kcal hoy", "kcal today", "kcal hoje")).font(.system(size: 12)).foregroundStyle(Color.pfGris)
            }
            .frame(maxWidth: .infinity).padding(.vertical, 4)
        }
        // 1.13 (6 dic): gratis ve solo las calorías del día; macros, comidas del día, objetivo y apuntar son Premium
        if !tienda.premium {
            FilaAccion(icono: "chart.pie.fill", texto: L("Macros y comidas del día", "Macros and today’s meals", "Macros e refeições do dia"), color: .pfNutricion, bloqueada: true, valor: PasoNutri.alimentos) {
                aviso = L("Los macros y las comidas del día en el reloj son Premium", "Macros and today’s meals on the watch are Premium", "Os macros e as refeições do dia no relógio são Premium")
            }
            FilaAccion(icono: "plus", texto: L("Apuntar comida", "Log food", "Registrar comida"), color: .pfNutricion, bloqueada: true, valor: PasoNutri.alimentos) {
                aviso = L("Apuntar comidas desde el reloj es Premium", "Logging food on the watch is Premium", "Registrar comidas no relógio é Premium")
            }
        } else {
            premium(n, mac)
        }
    }

    @ViewBuilder func premium(_ n: NutriIPhone, _ mac: (p: Int, c: Int, g: Int)) -> some View {
        if n.habitos != true {
            HStack(spacing: 4) {
                macro(L("Prot.", "Prot.", "Prot."), mac.p, n.metaP, Color(hex: 0xFF6B6B))
                macro(L("Carb.", "Carbs", "Carb."), mac.c, n.metaC, Color.pfDorado)
                macro(L("Grasa", "Fat", "Gord."), mac.g, n.metaG, Color.pfAgua)
            }
        }
        if !(n.alimentos ?? []).isEmpty {
            NavigationLink(value: PasoNutri.alimentos) {
                Label(L("Apuntar comida", "Log food", "Registrar comida"), systemImage: "plus").font(.system(size: 15, weight: .semibold))
                    .frame(maxWidth: .infinity).padding(.vertical, 9).foregroundStyle(Color.black)
                    .background(Capsule().fill(Color.pfNutricion))
            }
            .buttonStyle(.plain)
        } else {
            FilaAccion(icono: "plus", texto: L("Apuntar comida", "Log food", "Registrar comida"), color: .pfNutricion, bloqueada: true, valor: PasoNutri.alimentos) {
                aviso = L("Apunta algo en el iPhone y aparecerá aquí para repetirlo", "Log something on your iPhone and it will show up here", "Registre algo no iPhone e aparecerá aqui")
            }
        }
        Rotulo(t: L("Comidas de hoy", "Today’s meals", "Refeições de hoje"))
        ForEach(n.comidas) { c in
            let kc = tienda.kcalComida(c.k), num = tienda.numComida(c.k)
            HStack(spacing: 6) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(c.n).font(.system(size: 14, weight: .semibold)).foregroundStyle(.white).lineLimit(1).minimumScaleFactor(0.8)
                    Text(num == 0 ? L("Nada todavía", "Nothing yet", "Nada ainda") : "\(num) " + (num == 1 ? L("alimento", "item", "alimento") : L("alimentos", "items", "alimentos")))
                        .font(.system(size: 11)).foregroundStyle(Color.pfGris)
                }
                Spacer(minLength: 0)
                if n.habitos != true { Text(kc > 0 ? "\(numero(kc))" : "—").font(.system(size: 14, weight: .semibold, design: .rounded)).monospacedDigit().foregroundStyle(kc > 0 ? .white : Color.pfGris) }
            }
            .tarjeta(borde: c.k == n.ahora ? .pfNutricion.opacity(0.7) : .pfBorde)
            .accessibilityElement(children: .combine)
        }
    }

    func macro(_ t: String, _ v: Int, _ meta: Int?, _ color: Color) -> some View {
        VStack(spacing: 2) {
            Text("\(v) g").font(.system(size: 13, weight: .semibold, design: .rounded)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
            if let m = meta, m > 0 {
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.pfTarjeta2)
                        Capsule().fill(color).frame(width: g.size.width * CGFloat(min(1, Double(v) / Double(m))))
                    }
                }
                .frame(height: 3)
            }
            Text(t).font(.system(size: 10)).foregroundStyle(Color.pfGris).lineLimit(1)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 5)
        .background(RoundedRectangle(cornerRadius: 10).fill(Color.pfTarjeta))
        .accessibilityElement(children: .combine)
    }
}

// Fila de un alimento o bebida: nombre y su primera ración con sus kcal
struct FilaAlimento: View {
    @EnvironmentObject var tienda: Tienda
    let f: Alim
    let color: Color
    var body: some View {
        let p = f.pors.first ?? Alim.Por(l: "100 g", g: 100)
        HStack(spacing: 6) {
            VStack(alignment: .leading, spacing: 0) {
                Text(f.n).font(.system(size: 14, weight: .semibold)).foregroundStyle(.white).lineLimit(2).minimumScaleFactor(0.8)
                Text(tienda.habitos ? p.l : "\(p.l) · \(numero(Int((f.k * p.g / 100).rounded()))) kcal").font(.system(size: 11)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.8)
            }
            Spacer(minLength: 0)
            Image(systemName: "plus.circle.fill").font(.system(size: 16)).foregroundStyle(color)
        }
        .tarjeta()
        .accessibilityElement(children: .combine)
    }
}

// Premium: favoritas, recientes y más usadas (cada alimento sale una sola vez)
struct AlimentosView: View {
    @EnvironmentObject var tienda: Tienda
    var body: some View {
        let n = tienda.nutri
        let todos = Dictionary((n?.alimentos ?? []).map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        let grupos = agrupar(todos, [(L("Favoritas", "Favorites", "Favoritas"), n?.fav ?? []), (L("Recientes", "Recent", "Recentes"), n?.rec ?? []), (L("Más usadas", "Most used", "Mais usadas"), n?.mas ?? [])])
        ScrollView {
            VStack(spacing: 5) {
                ForEach(grupos) { g in
                    Rotulo(t: g.titulo)
                    ForEach(g.alims) { f in
                        NavigationLink(value: PasoNutri.cantidad(f)) { FilaAlimento(f: f, color: .pfNutricion) }.buttonStyle(.plain)
                    }
                }
            }
            .padding(.horizontal, 2)
        }
        .background(Color.pfFondo.ignoresSafeArea())
        .navigationTitle(L("Apuntar", "Log", "Registrar"))
    }
    struct Grupo: Identifiable { let titulo: String; let alims: [Alim]; var id: String { titulo } }
    func agrupar(_ todos: [String: Alim], _ L0: [(String, [String])]) -> [Grupo] {
        var vistos = Set<String>(), out: [Grupo] = []
        for (t, ids) in L0 {
            var v: [Alim] = []
            for id in ids where !vistos.contains(id) { if let f = todos[id] { vistos.insert(id); v.append(f) } }
            if !v.isEmpty { out.append(Grupo(titulo: t, alims: v)) }
        }
        return out
    }
}

// Cantidad: ración (o gramos) con la corona, comida del día y Guardar. También para las bebidas (cuentan como agua).
struct CantidadView: View {
    @EnvironmentObject var tienda: Tienda
    let f: Alim
    let bebida: Bool
    @State private var pi = 0
    @State private var q = 1.0
    @State private var gr = 100.0
    @State private var m = ""
    @FocusState private var foco: Bool

    var por: Alim.Por { f.pors.indices.contains(pi) ? f.pors[pi] : Alim.Por(l: "100 g", g: 100) }
    var gramos: Double { por.es100 ? gr : q * por.g }
    var color: Color { bebida ? .pfAgua : .pfNutricion }

    var body: some View {
        ScrollView {
            VStack(spacing: 6) {
                Text(f.n).font(.system(size: 13, weight: .semibold)).lineLimit(1).multilineTextAlignment(.center).minimumScaleFactor(0.7)
                if f.pors.count > 1 {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 4) {
                            ForEach(Array(f.pors.enumerated()), id: \.offset) { par in
                                Button { pi = par.offset; foco = true } label: {
                                    Text(par.element.l).font(.system(size: 12, weight: .semibold)).lineLimit(1)
                                        .padding(.horizontal, 9).padding(.vertical, 5)
                                        .foregroundStyle(pi == par.offset ? Color.black : .white)
                                        .background(Capsule().fill(pi == par.offset ? color : Color.pfTarjeta2))
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
                VStack(spacing: 0) {
                    Text(por.es100 ? "\(Int(gr.rounded())) g" : "\(decimal(q)) ×").font(.system(size: 28, weight: .semibold, design: .rounded)).monospacedDigit()
                    Text(por.es100 ? L("Gira la corona", "Turn the crown", "Gire a coroa") : "\(por.l) · \(Int(gramos.rounded())) g")
                        .font(.system(size: 11)).foregroundStyle(color).lineLimit(1).minimumScaleFactor(0.7)
                }
                .frame(maxWidth: .infinity).padding(.vertical, 6)
                .background(RoundedRectangle(cornerRadius: 12).fill(Color.pfTarjeta2))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(color, lineWidth: foco ? 1.5 : 0.5))
                .focusable()
                .focused($foco)
                .digitalCrownRotation(por.es100 ? $gr : $q, from: por.es100 ? 5 : 0.25, through: por.es100 ? 1500 : 20, by: por.es100 ? 5 : 0.25,
                                      sensitivity: .low, isContinuous: false, isHapticFeedbackEnabled: true)
                Text(tienda.habitos ? (bebida ? textoML(aguaDe(gramos)) + " " + L("de agua", "of water", "de água") : "\(Int(gramos.rounded())) g")
                     : "≈ \(numero(Int((f.k * gramos / 100).rounded()))) kcal" + (bebida ? " · " + textoML(aguaDe(gramos)) + " " + L("de agua", "of water", "de água") : ""))
                    .font(.system(size: 12, weight: .semibold)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                // Guardar antes que la comida del día: ya viene la de esta hora y así cabe sin desplazar en 40 mm
                BotonPrincipal(texto: L("Guardar", "Save", "Salvar"), icono: "checkmark", color: color) { guardar() }
                if !bebida, let comidas = tienda.nutri?.comidas, !comidas.isEmpty {
                    Picker(L("Comida", "Meal", "Refeição"), selection: $m) {
                        ForEach(comidas) { c in Text(c.n).tag(c.k) }
                    }
                    .pickerStyle(.navigationLink)
                }
            }
            .padding(.horizontal, 2)
        }
        .defaultScrollAnchor(capturaAbajo ? UnitPoint.bottom : UnitPoint.top)
        .navigationTitle(bebida ? L("Bebida", "Drink", "Bebida") : L("Cantidad", "Amount", "Quantidade"))
        .onAppear {
            if m.isEmpty { m = tienda.nutri?.ahora ?? "almuerzo" }
            foco = true
        }
    }

    // agua que aporta una bebida: su peso menos lo que no es agua (igual que el iPhone)
    func aguaDe(_ g: Double) -> Double { max(0, g * (1 - (f.c + f.p + f.g) / 100)) }

    func guardar() {
        let g = gramos
        guard g > 0 else { return }
        tienda.apuntar(f, por: por.k ?? por.l, q: por.es100 ? 1 : q, gr: g, m: bebida ? (tienda.nutri?.ahora ?? m) : m, agua: bebida ? aguaDe(g) : 0)
        // vuelve a la pantalla de la sección (agua o nutrición)
        let quitar = min(2, max(0, tienda.ruta.count - 1))
        if quitar > 0 { tienda.ruta.removeLast(quitar) }
    }
}
