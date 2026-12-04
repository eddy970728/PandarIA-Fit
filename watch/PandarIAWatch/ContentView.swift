import SwiftUI

// Colores de la app (los mismos del iPhone)
extension Color {
    static let pfNaranja = Color(red: 1.0, green: 0.478, blue: 0.102)
    static let pfFondo = Color(red: 0.071, green: 0.082, blue: 0.102)
}

struct ContentView: View {
    @State private var latido = false
    private var version: String {
        let v = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? ""
        let b = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? ""
        return "\(v) (\(b))"
    }
    var body: some View {
        ScrollView {
            VStack(spacing: 8) {
                Image("Logo")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 64, height: 64)
                    .scaleEffect(latido ? 1.06 : 1.0)
                    .animation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true), value: latido)
                (Text("PandarIA ").foregroundColor(.white) + Text("Fit").foregroundColor(.pfNaranja))
                    .font(.system(.headline, design: .rounded).weight(.bold))
                Text("¡Hola! 👋")
                    .font(.title3.weight(.semibold))
                Label {
                    Text("Abre un entreno en tu iPhone")
                } icon: {
                    Image(systemName: "iphone.gen3")
                }
                .font(.footnote)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                Text(version)
                    .font(.system(size: 10, design: .monospaced))
                    .foregroundStyle(.tertiary)
                    .padding(.top, 4)
            }
            .frame(maxWidth: .infinity)
        }
        .background(Color.pfFondo.ignoresSafeArea())
        .onAppear { latido = true }
    }
}

#Preview { ContentView() }
