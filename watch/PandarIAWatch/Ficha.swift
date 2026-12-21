import SwiftUI
import AVKit
import AVFoundation

// Ficha de cada ejercicio, sacada de la app del iPhone (scripts/watch-ejercicios.mjs → ejercicios.json)
struct TextoFicha: Codable { let n: String; let tip: String; let steps: [String]; let err: [String] }

enum Fichas {
    static let todas: [String: [String: TextoFicha]] = {
        guard let u = Bundle.main.url(forResource: "ejercicios", withExtension: "json"),
              let d = try? Data(contentsOf: u),
              let x = try? JSONDecoder().decode([String: [String: TextoFicha]].self, from: d) else { return [:] }
        return x
    }()
    static func de(_ id: String, _ idioma: String) -> TextoFicha? {
        guard let f = todas[id] else { return nil }
        return f[idioma] ?? f["es"]
    }
}

// El monigote del iPhone: un vídeo corto en bucle por ejercicio (scripts/watch-anims.mjs → Anims/<id>.mp4)
final class Bucle: ObservableObject {
    let player: AVPlayer?
    private var fin: NSObjectProtocol?
    init(_ id: String) {
        if let u = Bundle.main.url(forResource: id, withExtension: "mp4", subdirectory: "Anims") {
            let p = AVPlayer(url: u)
            p.isMuted = true
            p.actionAtItemEnd = .none
            player = p
            fin = NotificationCenter.default.addObserver(forName: .AVPlayerItemDidPlayToEndTime, object: p.currentItem, queue: .main) { [weak p] _ in
                p?.seek(to: .zero); p?.play()
            }
        } else { player = nil }
    }
    deinit { if let f = fin { NotificationCenter.default.removeObserver(f) } }
}

// 1.13: animado (Premium y la ficha) o imagen quieta (gratis, y las miniaturas de las listas, que gastan menos batería)
struct Monigote: View {
    let id: String
    var animado = true
    var body: some View {
        // 2.0 (Eddy, 21 dic): .id(id) para que el vídeo cambie con el ejercicio (el @StateObject se quedaba con el primero)
        if animado { MonigoteVideo(id: id).id(id) } else { MonigoteQuieto(id: id).id(id) }
    }
}

struct MonigoteQuieto: View {
    let id: String
    private static var cache: [String: UIImage] = [:]
    private var imagen: UIImage? {
        if let i = Self.cache[id] { return i }
        guard let u = Bundle.main.url(forResource: id, withExtension: "jpg", subdirectory: "Anims"), let i = UIImage(contentsOfFile: u.path) else { return nil }
        Self.cache[id] = i
        return i
    }
    var body: some View {
        Group {
            if let i = imagen { Image(uiImage: i).resizable().scaledToFill() }
            else { Image(systemName: "figure.strengthtraining.traditional").resizable().scaledToFit().padding(8).foregroundStyle(Color.pfNaranja) }
        }
        .aspectRatio(1, contentMode: .fit)
        .background(Color(red: 0.07, green: 0.09, blue: 0.11))
    }
}

struct MonigoteVideo: View {
    let id: String
    @StateObject private var b: Bucle
    init(id: String) { self.id = id; _b = StateObject(wrappedValue: Bucle(id)) }
    var body: some View {
        Group {
            if let p = b.player {
                VideoPlayer(player: p)
                    .allowsHitTesting(false)
                    .onAppear { p.play() }
                    .onDisappear { p.pause() }
            } else {
                Image(systemName: "figure.strengthtraining.traditional").resizable().scaledToFit().padding(8).foregroundStyle(Color.pfNaranja)
            }
        }
        .aspectRatio(1, contentMode: .fit)
        .background(Color(red: 0.07, green: 0.09, blue: 0.11))
    }
}

// Pantalla completa: el monigote grande y, girando la corona, cómo se hace y los errores a evitar
struct FichaView: View {
    @EnvironmentObject var tienda: Tienda
    let ejercicio: Ejercicio
    var body: some View {
        let f = Fichas.de(ejercicio.ex, tienda.idioma)
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                Monigote(id: ejercicio.ex).clipShape(RoundedRectangle(cornerRadius: 16))
                Text(f?.n ?? ejercicio.nombre).font(.headline)
                if let tip = f?.tip, !tip.isEmpty {
                    Label { Text(tip).font(.footnote) } icon: { Image(systemName: "sparkles").foregroundStyle(Color.pfNaranja) }
                }
                if let pasos = f?.steps, !pasos.isEmpty {
                    Text(tienda.t("Cómo se hace", "How to do it", "Como fazer")).font(.caption).foregroundStyle(Color.pfNaranja).padding(.top, 4)
                    ForEach(Array(pasos.enumerated()), id: \.offset) { par in
                        HStack(alignment: .top, spacing: 6) {
                            Text("\(par.offset + 1)").font(.caption2.weight(.bold)).frame(width: 18, height: 18)
                                .background(Circle().fill(Color.pfNaranja.opacity(0.25)))
                            Text(par.element).font(.footnote)
                        }
                    }
                }
                if let errores = f?.err, !errores.isEmpty {
                    Text(tienda.t("Errores comunes", "Common mistakes", "Erros comuns")).font(.caption).foregroundStyle(.red).padding(.top, 4)
                    ForEach(Array(errores.enumerated()), id: \.offset) { par in
                        HStack(alignment: .top, spacing: 6) {
                            Image(systemName: "xmark").font(.caption2.weight(.bold)).foregroundStyle(.red).frame(width: 18)
                            Text(par.element).font(.footnote)
                        }
                    }
                }
            }
        }
        .navigationTitle(tienda.t("Técnica", "Technique", "Técnica"))
    }
}
