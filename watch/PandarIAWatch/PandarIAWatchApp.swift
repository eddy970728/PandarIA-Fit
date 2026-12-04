// PandarIA Fit · App del Apple Watch (rama apple-watch)
// App nativa de watchOS 10+ en SwiftUI. Va dentro de la app de iPhone (com.pandaria.fit) y se instala sola en el reloj.
import SwiftUI
import WatchKit
import HealthKit

// Cuando el iPhone abre el reloj al empezar un entreno (HealthKit startWatchApp), empieza la sesión de entreno del reloj
final class Delegado: NSObject, WKApplicationDelegate {
    func handle(_ workoutConfiguration: HKWorkoutConfiguration) {
        let t = Tienda.compartida
        if t.pulsoActivo { t.salud.empezar(workoutConfiguration) }
    }
}

@main
struct PandarIAWatchApp: App {
    @WKApplicationDelegateAdaptor(Delegado.self) var delegado
    @StateObject private var tienda = Tienda.compartida
    var body: some Scene {
        WindowGroup {
            ContentView().environmentObject(tienda)
        }
    }
}
