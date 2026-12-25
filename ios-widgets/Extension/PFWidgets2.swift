import SwiftUI
import WidgetKit
import AppIntents

// ---------- Mi PandarIA (gratis: rango y puntos) y Mi PandarIA completo (Premium: liga, racha, retos y actividades) ----------
struct VistaMiPandaria: View {
    @Environment(\.widgetFamily) var familia
    let e: PFEntrada
    var pro = false
    var d: PFWidgetDatos { e.d }
    var m: WMP { d.mp ?? WMP() }
    var col: Color { pfColor(m.color) }
    var ligaTxt: String? {
        guard let p = m.liga?.pct else { return nil }
        // como en la app: con porcentajes enormes, «más del doble» en vez de «+1900 %»
        if p >= 100 { return d.t("Más del doble de tu media", "More than double your average", "Mais do dobro da sua média") }
        return (p >= 0 ? "+" : "") + "\(Int(p)) %" + d.t(" sobre tu media", " vs your average", " sobre sua média")
    }
    var body: some View {
        if pro && !d.premium && familia != .accessoryRectangular { PFBloqueado(d: d, titulo: "Mi PandarIA").pfFondo(pfDorado) }
        else if !d.mpAbierta { cerrada }
        else {
            switch familia {
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    Label(d.premium ? d.t("MI LIGA", "MY LEAGUE", "MINHA LIGA") : "PANDARIA", systemImage: d.premium ? "shield.fill" : "lock.fill").font(.system(size: 11, weight: .bold)).widgetAccentable()
                    Text(m.rango ?? "").font(.headline).lineLimit(1)
                    Text(d.premium ? (ligaTxt ?? "+\(Int(m.puntos ?? 0)) " + d.t("hoy", "today", "hoje")) : "Premium").font(.caption2).foregroundStyle(.secondary).lineLimit(1)
                }
                .frame(maxWidth: .infinity, alignment: .leading).pfFondoAccesorio().widgetURL(pfURL(d.premium ? "mipandaria" : "premium"))
            case .systemLarge: grande
            case .systemMedium: pro ? AnyView(medianoPro) : AnyView(medianoGratis)
            default: pro ? AnyView(pequenoPro) : AnyView(pequenoGratis)
            }
        }
    }
    var cerrada: some View {
        VStack(alignment: .leading, spacing: 4) {
            PFEtiqueta(texto: "Mi PandarIA", icono: "shield.fill", color: pfNaranjaT)
            Spacer(minLength: 0)
            if m.vis == false { Text(d.t("Mi PandarIA está oculta", "Mi PandarIA is hidden", "Mi PandarIA está oculta")).font(.system(size: 13, weight: .semibold)) }
            else if m.terminada == true { Text(d.t("Temporada terminada", "Season over", "Temporada encerrada")).font(.system(size: 15, weight: .heavy)) }
            else {
                Text(d.t("Se abre con 3 entrenos o 7 días de uso", "Opens after 3 workouts or 7 days", "Abre com 3 treinos ou 7 dias de uso")).font(.system(size: 13, weight: .semibold)).lineLimit(3)
                Text("\(Int(m.ent ?? 0))/3 · \(Int(m.dias ?? 0))/7").font(.system(size: 12)).foregroundStyle(.secondary)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .pfFondo(pfNaranja).widgetURL(pfURL("mipandaria"))
    }
    var barraNivel: some View {
        VStack(spacing: 4) {
            HStack { Text("\(Int(m.pct ?? 0)) %"); Spacer(); Text(m.sig ?? "") }.font(.system(size: 10.5)).foregroundStyle(.secondary)
            PFBarra(progreso: (m.pct ?? 0) / 100, colores: [col.opacity(0.75), col], alto: 6)
        }
    }
    /// 2.0 · «RANGO 3 DE 7» y el rango con su escudo al lado (el anillo lleva los puntos de hoy)
    /// «doble»: en huecos estrechos el nombre y el nivel van en dos líneas (Explorador / III) para que nunca se corten
    func rangoTxt(_ tam: CGFloat, doble: Bool = false) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            if let r = m.r { Text(d.t("RANGO \(Int(r)) DE 7", "RANK \(Int(r)) OF 7", "NÍVEL \(Int(r)) DE 7")).font(.system(size: 9.5, weight: .bold)).tracking(0.6).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.55) }
            if doble { Text(m.nombre ?? m.rango ?? "").font(.system(size: tam, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.45) }
            HStack(spacing: 5) {
                Text(doble ? (m.nombre == nil ? "" : m.nivel ?? "") : m.rango ?? "").font(.system(size: tam, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6)
                PFEscudo(texto: "", color: col, ancho: tam * 0.95)
            }
        }
        .fixedSize(horizontal: false, vertical: true)   // sin esto, el texto encogía aunque hubiera sitio
    }
    var pequenoGratis: some View {
        VStack(alignment: .leading, spacing: 4) {
            PFEtiqueta(texto: "Mi PandarIA", icono: "shield.fill", color: pfNaranjaT)
            HStack(spacing: 8) { PFAnilloPuntos(m: m, d: d, tam: 58); rangoTxt(15, doble: true) }.padding(.top, 5)
            Spacer(minLength: 0)
            barraNivel
        }
        .pfFondo(pfNaranja).widgetURL(pfURL("mipandaria"))
    }
    func mini(_ a: String, _ b: String) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(a).font(.system(size: 10)).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.6)
            Text(b).font(.system(size: 12.5, weight: .bold)).lineLimit(1).minimumScaleFactor(0.5)
        }
        .padding(.horizontal, 9).padding(.vertical, 5).frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 12).fill(Color.white.opacity(0.07)))
    }
    var medianoGratis: some View {
        VStack(alignment: .leading, spacing: 5) {
        PFEtiqueta(texto: "Mi PandarIA", icono: "shield.fill", color: pfNaranjaT)
        HStack(spacing: 14) {
            PFAnilloPuntos(m: m, d: d, tam: 86)
            VStack(alignment: .leading, spacing: 6) {
                rangoTxt(18)
                barraNivel
                HStack(spacing: 8) {
                    // 2.0 · ronda 2: con pasos de hoy, van en el sitio de la temporada
                    if let p = m.pasos, p.day == PFWidgetDatos.hoyClave(), let t = p.t { mini(d.t("Pasos", "Steps", "Passos"), t) }
                    else { mini(m.temp ?? d.t("Temporada", "Season", "Temporada"), d.t("quedan \(Int(m.tempDias ?? 0)) días", "\(Int(m.tempDias ?? 0)) days left", "faltam \(Int(m.tempDias ?? 0)) dias")) }
                    mini(d.t("Racha", "Streak", "Sequência"), "\(Int(m.racha ?? 0)) " + d.t("días", "days", "dias"))
                }
            }
        }
        }
        .pfFondo(pfNaranja).widgetURL(pfURL("mipandaria"))
    }
    var pequenoPro: some View {
        VStack(alignment: .leading, spacing: 4) {
            PFEtiqueta(texto: d.t("Mi liga", "My league", "Minha liga"), icono: "shield.fill", color: pfDorado)
            HStack(spacing: 8) { PFAnilloPuntos(m: m, d: d, tam: 58); rangoTxt(14, doble: true) }.padding(.top, 4)
            Spacer(minLength: 0)
            if let p = m.liga?.pct, p >= 100 {
                Text(d.t("Más del doble de tu media", "More than double your average", "Mais do dobro da média")).font(.system(size: 11.5, weight: .bold)).foregroundStyle(pfVerde).lineLimit(1).minimumScaleFactor(0.7)
            } else if let p = m.liga?.pct {
                (Text((p >= 0 ? "+" : "") + "\(Int(p)) %").bold().foregroundColor(p >= 0 ? pfVerde : pfNaranjaT) + Text(d.t(" sobre tu media", " vs average", " sobre a média")).foregroundColor(.secondary)).font(.system(size: 11.5)).lineLimit(1).minimumScaleFactor(0.7)
            } else { Text(d.t("Tu liga empieza tras tu primera semana completa", "Your league starts after a full week", "Sua liga começa após uma semana completa")).font(.system(size: 10.5)).foregroundStyle(.secondary).lineLimit(2) }
            PFBarra(progreso: (m.pct ?? 0) / 100, colores: [Color(red: 1, green: 0.7, blue: 0), Color(red: 1, green: 0.88, blue: 0.54)], alto: 5)
        }
        .pfFondo(pfDorado).widgetURL(pfURL("mipandaria"))
    }
    var actividad: WAct? { (m.acts ?? []).first { $0.k != "checkin" && $0.k != "contenido" } }
    var medianoPro: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 8) {
                PFEtiqueta(texto: "Mi PandarIA", icono: "shield.fill", color: pfDorado)
                HStack(spacing: 10) {
                    PFAnilloPuntos(m: m, d: d, tam: 66)
                    VStack(alignment: .leading, spacing: 2) {
                        rangoTxt(14, doble: true)
                        if let l = ligaTxt { Text(l).font(.system(size: 10.5)).foregroundStyle(pfVerde).lineLimit(2).minimumScaleFactor(0.55).fixedSize(horizontal: false, vertical: true) }
                    }
                }
                Spacer(minLength: 0)
                Label { Text("\(Int(m.racha ?? 0)) " + d.t("días de racha", "day streak", "dias de sequência")).font(.system(size: 12, weight: .semibold)) } icon: { Image(systemName: "flame.fill").foregroundStyle(pfDorado) }
            }
            .frame(width: 150, alignment: .leading)
            VStack(alignment: .leading, spacing: 6) {
                Text(d.t("ACTIVIDAD DE HOY", "TODAY’S ACTIVITY", "ATIVIDADE DE HOJE")).font(.system(size: 10.5, weight: .bold)).tracking(0.8).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.6)
                if let a = actividad {
                    Text((a.n ?? "") + (a.min != nil ? " · \(Int(a.min ?? 0)) min" : "")).font(.system(size: 14, weight: .bold)).lineLimit(2).minimumScaleFactor(0.6).layoutPriority(1)
                    Text("+\(Int(a.pts ?? 15)) " + d.t("puntos", "points", "pontos")).font(.system(size: 12, weight: .bold)).foregroundStyle(pfNaranjaT)
                    Spacer(minLength: 0)
                    if a.ok == true { PFBotonEstilo(texto: d.t("Hecha", "Done", "Feita"), icono: "checkmark", fondo: pfVerde.opacity(0.18), tinta: pfVerde) }
                    else { PFBotonLink(url: pfURL("mipandaria"), texto: d.t("Empezar", "Start", "Começar"), icono: "play.fill", fondo: pfNaranja, tinta: .black) }
                } else {
                    Text("+\(Int(m.puntos ?? 0)) / \(Int(m.max ?? 150)) " + d.t("puntos hoy", "points today", "pontos hoje")).font(.system(size: 14, weight: .bold))
                    Spacer(minLength: 0)
                }
            }
            .padding(.top, 18)
        }
        .pfFondo(pfDorado).widgetURL(pfURL("mipandaria"))
    }
    var grande: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                PFEtiqueta(texto: "Mi PandarIA", icono: "shield.fill", color: pfDorado)
                Spacer()
                if let t = m.temp { Text(t + " · " + d.t("\(Int(m.tempDias ?? 0)) días", "\(Int(m.tempDias ?? 0)) days", "\(Int(m.tempDias ?? 0)) dias")).font(.system(size: 11, weight: .semibold)).foregroundStyle(.secondary) }
            }
            HStack(spacing: 14) {
                PFAnilloPuntos(m: m, d: d, tam: 72)
                VStack(alignment: .leading, spacing: 4) {
                    rangoTxt(18)
                    Text(d.t("Faltan \(Int(m.falta ?? 0)) puntos para ", "\(Int(m.falta ?? 0)) points to ", "Faltam \(Int(m.falta ?? 0)) pontos para ") + (m.sig ?? "")).font(.system(size: 11.5)).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.6)
                    PFBarra(progreso: (m.pct ?? 0) / 100, colores: [Color(red: 1, green: 0.7, blue: 0), Color(red: 1, green: 0.88, blue: 0.54)], alto: 6)
                    if let l = ligaTxt { Text(l).font(.system(size: 11.5, weight: .heavy)).foregroundStyle(pfVerde).lineLimit(1).minimumScaleFactor(0.6) }
                }
            }
            HStack(spacing: 8) {
                mini(d.t("Racha", "Streak", "Sequência"), "\(Int(m.racha ?? 0)) " + d.t("días", "days", "dias"))
                mini(d.t("Hoy", "Today", "Hoje"), "+\(Int(m.puntos ?? 0)) pts")
                mini(d.t("Semana", "Week", "Semana"), m.semana.map { "\(Int($0.ent ?? 0))" + (($0.meta ?? 0) > 0 ? d.t(" de ", " of ", " de ") + "\(Int($0.meta ?? 0))" : "") } ?? "–")
            }
            if let R = m.retos, !R.isEmpty {
                VStack(alignment: .leading, spacing: 7) {
                    Text(d.t("RETOS", "CHALLENGES", "DESAFIOS")).font(.system(size: 10.5, weight: .bold)).tracking(0.8).foregroundStyle(.secondary)
                    ForEach(Array(R.prefix(2).enumerated()), id: \.offset) { _, r in
                        VStack(spacing: 4) {
                            HStack { Text(r.t ?? "").lineLimit(1); Spacer(); Text("\(Int(r.v ?? 0))/\(Int(r.meta ?? 0))").foregroundStyle(.secondary) }.font(.system(size: 12))
                            PFBarra(progreso: (r.v ?? 0) / max(1, r.meta ?? 1), colores: [pfNaranja, Color(red: 1, green: 0.7, blue: 0.42)], alto: 5)
                        }
                    }
                }
            }
            Spacer(minLength: 0)
            if let A = m.acts, !A.isEmpty {
                VStack(alignment: .leading, spacing: 6) {
                    Text(d.t("ACTIVIDADES DE HOY", "TODAY’S ACTIVITIES", "ATIVIDADES DE HOJE")).font(.system(size: 10.5, weight: .bold)).tracking(0.8).foregroundStyle(.secondary)
                    ForEach(Array(A.prefix(3).enumerated()), id: \.offset) { _, a in
                        HStack(spacing: 9) {
                            ZStack {
                                if a.ok == true { Circle().fill(pfNaranja); Image(systemName: "checkmark").font(.system(size: 9, weight: .heavy)).foregroundStyle(.black) }
                                else { Circle().strokeBorder(Color.white.opacity(0.35), lineWidth: 1.8) }
                            }
                            .frame(width: 18, height: 18)
                            Text(a.n ?? "").font(.system(size: 12.5)).lineLimit(1).strikethrough(a.ok == true).opacity(a.ok == true ? 0.55 : 1)
                        }
                    }
                }
            }
        }
        .pfFondo(pfDorado).widgetURL(pfURL("mipandaria"))
    }
}

// ---------- Historial (Premium) ----------
struct VistaHistorial: View {
    @Environment(\.widgetFamily) var familia
    let e: PFEntrada
    var d: PFWidgetDatos { e.d }
    var h: WHist { d.hist ?? WHist() }
    var vol: String { let v = h.vol ?? 0; return v >= 1000 ? String(format: "%.1f t", v / 1000).replacingOccurrences(of: ".", with: d.L?["dec"] ?? ",") : "\(Int(v)) \(h.unidad ?? "kg")" }
    var cifras: [(String, String)] { [(d.t("Entrenos", "Workouts", "Treinos"), "\(Int(h.n ?? 0))"), (d.t("Minutos", "Minutes", "Minutos"), "\(Int(h.min ?? 0))"), (d.t("Volumen", "Volume", "Volume"), vol), (d.t("Récords", "Records", "Recordes"), "\(Int(h.prs ?? 0))")] }
    var comparacion: some View {
        Group {
            if let p = h.pct { (Text((p >= 0 ? "+" : "") + "\(Int(p)) %").bold().foregroundColor(p >= 0 ? pfVerde : pfNaranjaT) + Text(d.t(" frente a la semana pasada", " vs last week", " em relação à semana passada")).foregroundColor(.secondary)) }
            else { Text(d.t("Primera semana con datos", "First week with data", "Primeira semana com dados")).foregroundColor(.secondary) }
        }
        .font(.system(size: 11.5)).lineLimit(1).minimumScaleFactor(0.7)
    }
    var body: some View {
        if !d.premium { PFBloqueado(d: d, titulo: d.t("Historial", "History", "Histórico")).pfFondo(pfVerde) }
        else if familia == .systemLarge { grande }
        else { mediano }
    }
    var barras: some View {
        let D = h.dias ?? Array(repeating: 0, count: 7), mx = max(30, D.max() ?? 0)
        let letras = d.idioma == "en" ? ["M", "T", "W", "T", "F", "S", "S"] : (d.idioma == "pt" ? ["S", "T", "Q", "Q", "S", "S", "D"] : ["L", "M", "X", "J", "V", "S", "D"])
        return HStack(alignment: .bottom, spacing: 6) {
            ForEach(0..<7, id: \.self) { i in
                VStack(spacing: 4) {
                    RoundedRectangle(cornerRadius: 4).fill(i < D.count && D[i] > 0 ? AnyShapeStyle(LinearGradient(colors: [Color(red: 0.49, green: 0.94, blue: 0.7), Color(red: 0.18, green: 0.72, blue: 0.45)], startPoint: .top, endPoint: .bottom)) : AnyShapeStyle(Color.white.opacity(0.1)))
                        .frame(height: 8 + 80 * CGFloat((i < D.count ? D[i] : 0) / mx))
                    Text(letras[i]).font(.system(size: 9)).foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity)
            }
        }
    }
    var mediano: some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 6) {
                PFEtiqueta(texto: d.t("Esta semana", "This week", "Esta semana"), icono: "dumbbell.fill", color: pfVerde)
                LazyVGrid(columns: [GridItem(.flexible(), alignment: .leading), GridItem(.flexible(), alignment: .leading)], spacing: 8) {
                    ForEach(Array(cifras.enumerated()), id: \.offset) { _, c in
                        VStack(alignment: .leading, spacing: 1) { Text(c.1).font(.system(size: 20, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6); Text(c.0).font(.system(size: 10)).foregroundStyle(.secondary) }
                    }
                }
                .padding(.top, 2)
                Spacer(minLength: 0)
                comparacion
            }
            barras.frame(width: 112).padding(.bottom, 14)
        }
        .pfFondo(pfVerde).widgetURL(pfURL("historial"))
    }
    var grande: some View {
        VStack(alignment: .leading, spacing: 12) {
            PFEtiqueta(texto: d.t("Mi historial", "My history", "Meu histórico"), icono: "dumbbell.fill", color: pfVerde)
            HStack(spacing: 8) {
                ForEach(Array(cifras.enumerated()), id: \.offset) { _, c in
                    VStack(alignment: .leading, spacing: 2) { Text(c.1).font(.system(size: 18, weight: .heavy)).lineLimit(1).minimumScaleFactor(0.6); Text(c.0).font(.system(size: 9.5)).foregroundStyle(.secondary).lineLimit(1) }
                        .padding(.horizontal, 9).padding(.vertical, 8).frame(maxWidth: .infinity, alignment: .leading)
                        .background(RoundedRectangle(cornerRadius: 12).fill(Color.white.opacity(0.07)))
                }
            }
            VStack(alignment: .leading, spacing: 8) {
                HStack { Text(d.t("VOLUMEN · 4 SEMANAS", "VOLUME · 4 WEEKS", "VOLUME · 4 SEMANAS")).font(.system(size: 10.5, weight: .bold)).tracking(0.8).foregroundStyle(.secondary); Spacer(); comparacion.fixedSize() }
                let S4 = h.s4 ?? [], mx = max(1, S4.compactMap { $0.vol }.max() ?? 1)
                HStack(alignment: .bottom, spacing: 12) {
                    ForEach(Array(S4.enumerated()), id: \.offset) { i, s in
                        VStack(spacing: 4) {
                            RoundedRectangle(cornerRadius: 7).fill(i == S4.count - 1 ? AnyShapeStyle(LinearGradient(colors: [Color(red: 0.49, green: 0.94, blue: 0.7), Color(red: 0.18, green: 0.72, blue: 0.45)], startPoint: .top, endPoint: .bottom)) : AnyShapeStyle(pfVerde.opacity(0.28)))
                                .frame(height: 8 + 84 * CGFloat((s.vol ?? 0) / mx))
                            Text(i == S4.count - 1 ? d.t("Esta", "This", "Esta") : d.t("−\(S4.count - 1 - i) sem", "−\(S4.count - 1 - i) wk", "−\(S4.count - 1 - i) sem")).font(.system(size: 9)).foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
                .frame(height: 112, alignment: .bottom)
            }
            Spacer(minLength: 0)
            if let U = h.ult, !U.isEmpty {
                VStack(alignment: .leading, spacing: 4) {
                    Text(d.t("ÚLTIMOS ENTRENOS", "LATEST WORKOUTS", "ÚLTIMOS TREINOS")).font(.system(size: 10.5, weight: .bold)).tracking(0.8).foregroundStyle(.secondary)
                    ForEach(Array(U.prefix(3).enumerated()), id: \.offset) { _, u in
                        HStack(spacing: 10) {
                            Text(Date(timeIntervalSince1970: (u.t ?? 0) / 1000), format: .dateTime.weekday(.abbreviated)).foregroundStyle(.secondary).frame(width: 34, alignment: .leading)
                            Text(u.n ?? "").bold().lineLimit(1)
                            Text("\(Int(u.min ?? 0)) min").foregroundStyle(.secondary)
                            Spacer(minLength: 0)
                            if let p = u.pr, !p.isEmpty { Text(d.t("Récord en ", "Record: ", "Recorde: ") + p).font(.system(size: 10.5, weight: .bold)).foregroundStyle(pfDorado).lineLimit(1) }
                        }
                        .font(.system(size: 12))
                    }
                }
            }
        }
        .pfFondo(pfVerde).widgetURL(pfURL("historial"))
    }
}

// ---------- Mi día (Premium, grande) ----------
struct VistaMiDia: View {
    let e: PFEntrada
    var d: PFWidgetDatos { e.d }
    var body: some View {
        if !d.premium { PFBloqueado(d: d, titulo: d.t("Mi día", "My day", "Meu dia")).pfFondo(pfNaranja) } else { contenido }
    }
    var contenido: some View {
        let rid = d.today?.rid ?? "", hecho = d.today?.done ?? false
        let urlE = rid.isEmpty ? pfURL("rutinas") : pfURL("entreno?rid=" + (rid.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? rid))
        let v1 = d.water?.v1 ?? WVaso(n: "", ml: 250)
        return VStack(alignment: .leading, spacing: 11) {
            HStack {
                Text(d.t("MI DÍA", "MY DAY", "MEU DIA")).font(.system(size: 11.5, weight: .bold)).tracking(0.8)
                Spacer()
                if d.mpAbierta { Label("\(Int(d.mp?.racha ?? 0)) " + d.t("días de racha", "day streak", "dias de sequência"), systemImage: "flame.fill").font(.system(size: 11, weight: .semibold)).foregroundStyle(.secondary) }
            }
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 2) {
                    PFEtiqueta(texto: d.today?.label ?? d.t("Hoy toca", "Up today", "Hoje"), icono: "dumbbell.fill", color: pfNaranjaT)
                    Text(d.today?.title ?? "").font(.system(size: 17, weight: .heavy)).lineLimit(1).padding(.top, 2)
                    Text(d.rutina.map { "\(Int($0.n ?? 0)) " + d.t("ejercicios", "exercises", "exercícios") + " · \(Int($0.min ?? 0)) min" } ?? (d.today?.sub ?? "")).font(.system(size: 11.5)).foregroundStyle(.secondary).lineLimit(1)
                }
                Spacer(minLength: 0)
                if !hecho && !rid.isEmpty { PFBotonLink(url: urlE, texto: d.t("Empezar", "Start", "Começar"), icono: "play.fill", fondo: pfNaranja, tinta: .black).frame(width: 118) }
            }
            .padding(12).background(RoundedRectangle(cornerRadius: 16).fill(pfNaranja.opacity(0.14)))
            HStack(spacing: 10) {
                VStack(spacing: 7) {
                    PFEtiqueta(texto: d.t("Agua", "Water", "Água"), icono: "drop.fill", color: pfAgua).frame(maxWidth: .infinity, alignment: .leading)
                    PFAnillo(progreso: d.aguaHoy / d.aguaMeta, color: pfAgua, grosor: 7) { Text(pfLitros(d.aguaHoy, d)).font(.system(size: 13, weight: .heavy)) }.frame(width: 64, height: 64)
                    PFBotonAccion(intent: PFAguaIntent(ml: Int(v1.ml ?? 250), nombre: v1.n ?? ""), url: pfURL("agua"), texto: "\(Int(v1.ml ?? 250)) ml", icono: "plus", fondo: pfAgua.opacity(0.2), tinta: pfAgua, alto: 30)
                }
                .padding(10).background(RoundedRectangle(cornerRadius: 16).fill(pfAgua.opacity(0.12)))
                VStack(spacing: 7) {
                    PFEtiqueta(texto: d.t("Ayuno", "Fast", "Jejum"), icono: "moon.fill", color: pfVioleta).frame(maxWidth: .infinity, alignment: .leading)
                    if let i = d.ayunoInicio {
                        PFAnillo(progreso: d.ayunoMetaH > 0 ? e.date.timeIntervalSince(i) / (d.ayunoMetaH * 3600) : 0, color: pfVioleta, grosor: 7) { Text(i, style: .timer).font(.system(size: 12, weight: .heavy)).monospacedDigit().multilineTextAlignment(.center).padding(.horizontal, 6) }.frame(width: 64, height: 64)
                        PFBotonLink(url: pfURL("ayuno/terminar"), texto: d.t("Terminar", "End", "Terminar"), icono: "stop.fill", fondo: pfVioleta.opacity(0.2), tinta: pfVioleta, alto: 30)
                    } else {
                        PFAnillo(progreso: 0, color: pfVioleta, grosor: 7) { Text("–").font(.system(size: 14, weight: .heavy)) }.frame(width: 64, height: 64)
                        PFBotonAccion(intent: PFAyunoEmpezarIntent(), url: pfURL("ayuno/empezar"), texto: d.t("Empezar", "Start", "Começar"), icono: "play.fill", fondo: pfVioleta.opacity(0.2), tinta: pfVioleta, alto: 30)
                    }
                }
                .padding(10).background(RoundedRectangle(cornerRadius: 16).fill(pfVioleta.opacity(0.12)))
            }
            Spacer(minLength: 0)
            if let k = d.kcal, k.locked != true, (k.kGoal ?? 0) > 0, k.day == PFWidgetDatos.hoyClave() {
                VStack(spacing: 7) {
                    HStack(alignment: .firstTextBaseline) {
                        Text(d.t("Calorías", "Calories", "Calorias")).font(.system(size: 12, weight: .bold))
                        Spacer()
                        Text("\(Int(max(0, (k.kGoal ?? 0) - (k.k ?? 0))))").font(.system(size: 16, weight: .heavy))
                        Text(d.t("quedan de ", "left of ", "restam de ") + "\(Int(k.kGoal ?? 0))").font(.system(size: 11.5)).foregroundStyle(.secondary)
                    }
                    HStack(spacing: 6) {
                        ForEach(Array([(d.t("Prot.", "Prot.", "Prot."), (k.p ?? 0) / max(1, k.pGoal ?? 1), pfNaranja), (d.t("Carb.", "Carb.", "Carb."), (k.c ?? 0) / max(1, k.cGoal ?? 1), pfDorado), (d.t("Grasa", "Fat", "Gord."), (k.g ?? 0) / max(1, k.gGoal ?? 1), pfVerde)].enumerated()), id: \.offset) { _, x in
                            VStack(alignment: .leading, spacing: 3) { PFBarra(progreso: x.1, colores: [x.2, x.2], alto: 5); Text(x.0).font(.system(size: 9.5)).foregroundStyle(.secondary) }
                        }
                    }
                }
                .padding(.horizontal, 12).padding(.vertical, 10).background(RoundedRectangle(cornerRadius: 16).fill(Color.white.opacity(0.07)))
            }
        }
        .pfFondo(pfNaranja)
    }
}
