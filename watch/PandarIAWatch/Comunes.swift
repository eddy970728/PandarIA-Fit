import SwiftUI

// Piezas comunes de las pantallas de agua, ayuno y nutrición (1.13)

// Anillo de progreso: pista gris y arco de color (se pasa de 1 con una segunda vuelta más clara)
struct Anillo: View {
    let progreso: Double
    let color: Color
    var grosor: CGFloat = 8
    @Environment(\.isLuminanceReduced) private var aodAnillo
    var body: some View {
        let p = max(0, progreso)
        ZStack {
            Circle().stroke(Color.pfTarjeta2, lineWidth: grosor)
            Circle().trim(from: 0, to: CGFloat(min(1, p)))
                .stroke(color, style: StrokeStyle(lineWidth: grosor, lineCap: .round))
                .rotationEffect(.degrees(-90))
            if p > 1 {
                Circle().trim(from: 0, to: CGFloat(min(1, p - 1)))
                    .stroke(color.opacity(0.55), style: StrokeStyle(lineWidth: grosor, lineCap: .round))
                    .rotationEffect(.degrees(-90))
            }
        }
        // 2.0 (fluidez): con la pantalla atenuada (muñeca bajada) el anillo no se anima: ahorra batería
        .animation(aodAnillo ? nil : .easeOut(duration: 0.35), value: p)
    }
}

// Fila de acción en tarjeta. Bloqueada (gratis): candado dorado y, al tocar, el aviso de Premium.
struct FilaAccion<V: Hashable>: View {
    let icono: String
    let texto: String
    var detalle: String? = nil
    let color: Color
    let bloqueada: Bool
    let valor: V
    var alBloqueada: () -> Void = {}
    var body: some View {
        if bloqueada {
            Button(action: alBloqueada) { contenido }.buttonStyle(.plain)
        } else {
            NavigationLink(value: valor) { contenido }.buttonStyle(.plain)
        }
    }
    var contenido: some View {
        HStack(spacing: 8) {
            Image(systemName: icono).font(.system(size: 13, weight: .semibold)).foregroundStyle(bloqueada ? Color.pfGris : color)
                .frame(width: 26, height: 26).background(Circle().fill((bloqueada ? Color.pfGris : color).opacity(0.16)))
            VStack(alignment: .leading, spacing: 0) {
                Text(texto).font(.system(size: 14, weight: .semibold)).foregroundStyle(bloqueada ? Color.pfGris : .white).lineLimit(2).minimumScaleFactor(0.8)
                if let d = detalle { Text(d).font(.system(size: 11)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.8) }
            }
            Spacer(minLength: 0)
            if bloqueada { Image(systemName: "lock.fill").font(.system(size: 11)).foregroundStyle(Color.pfDorado) }
            else { Image(systemName: "chevron.right").font(.system(size: 10, weight: .semibold)).foregroundStyle(Color.pfBorde) }
        }
        .tarjeta()
        .accessibilityElement(children: .combine)
        .accessibilityHint(bloqueada ? Text("Premium") : Text(""))
    }
}

// Botón principal de cada pantalla: ancho completo, color de la sección y texto oscuro
struct BotonPrincipal: View {
    let texto: String
    let icono: String
    let color: Color
    let accion: () -> Void
    var body: some View {
        Button(action: accion) {
            Label(texto, systemImage: icono).frame(maxWidth: .infinity).fontWeight(.semibold).lineLimit(1).minimumScaleFactor(0.7)
        }
        .buttonStyle(.borderedProminent).tint(color).foregroundStyle(Color.black)
    }
}

// Sin datos de esta sección (iPhone con una versión anterior o todavía sin contacto)
struct SinDatos: View {
    let s: Seccion
    var body: some View {
        VStack(spacing: 6) {
            Image(systemName: s.simbolo).font(.system(size: 30)).foregroundStyle(colorSeccion(s))
            Text(L("Abre PandarIA en el iPhone para ver esto aquí", "Open PandarIA on your iPhone to see this here", "Abra o PandarIA no iPhone para ver isto aqui"))
                .font(.footnote).multilineTextAlignment(.center).foregroundStyle(Color.pfGris)
        }
        .frame(maxWidth: .infinity).padding(.top, 10)
    }
}

// Título pequeño en mayúsculas para separar bloques
struct Rotulo: View {
    let t: String
    var body: some View {
        Text(t.uppercased()).font(.system(size: 10, weight: .bold)).foregroundStyle(Color.pfGris).kerning(0.6)
            .frame(maxWidth: .infinity, alignment: .leading).padding(.leading, 4).padding(.top, 2)
    }
}

// Barra de «Deshacer» con cuenta atrás (se va sola)
struct BarraDeshacer: View {
    let texto: String
    let hasta: Date
    let color: Color
    let deshacer: () -> Void
    var body: some View {
        Button(action: deshacer) {
            HStack(spacing: 6) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(texto).font(.system(size: 11)).foregroundStyle(Color.pfGris).lineLimit(1).minimumScaleFactor(0.7)
                    Label(L("Deshacer", "Undo", "Desfazer"), systemImage: "arrow.uturn.backward").font(.system(size: 14, weight: .semibold)).foregroundStyle(color)
                }
                Spacer(minLength: 0)
                TimelineView(.periodic(from: .now, by: 0.5)) { c in
                    Text("\(max(0, Int(hasta.timeIntervalSince(c.date).rounded(.up)))) s").font(.system(size: 12)).monospacedDigit().foregroundStyle(Color.pfGris)
                }
            }
            .tarjeta(borde: color.opacity(0.6))
        }
        .buttonStyle(.plain)
    }
}

// Capturas automáticas: «-abajo» abre las pantallas desplazadas hasta el final
let capturaAbajo = ProcessInfo.processInfo.arguments.contains("-abajo")

// 1.13 · Siempre activa: con la muñeca bajada (luminancia reducida) se atenúan los colores fuertes y el muñeco se queda
// quieto. El sistema además baja el brillo y el ritmo de refresco.
// 1.15 (Eddy): los botones ya no se esconden: se quedan en su sitio, en gris y con poca luz, para que al levantar la muñeca
// estén donde va el dedo. watchOS no deja tocarlos con la muñeca bajada: el primer toque solo despierta la pantalla.
struct SoloDespierto: ViewModifier {
    @Environment(\.isLuminanceReduced) private var aod
    // 1.15: en el reloj pequeño los botones con estilo .bordered se dibujaban en su propia capa y no se apagaban.
    // compositingGroup los junta en una sola capa, y el velo negro encima los apaga aunque el sistema los dibuje aparte.
    func body(content: Content) -> some View {
        content.compositingGroup().saturation(aod ? 0 : 1)
            .overlay { if aod { Color.black.opacity(0.68).allowsHitTesting(false) } }
            .allowsHitTesting(!aod)
    }
}
extension View { func soloDespierto() -> some View { modifier(SoloDespierto()) } }

// Capturas: «-aod» simula la pantalla siempre activa
struct ForzarAOD: ViewModifier {
    func body(content: Content) -> some View {
        Group {
            if ProcessInfo.processInfo.arguments.contains("-aod") { content.environment(\.isLuminanceReduced, true) } else { content }
        }
    }
}
