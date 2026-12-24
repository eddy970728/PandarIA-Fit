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
    // 2.0 · complicaciones al día: refresco de fondo cada ~30 min y al recibir datos del iPhone con la app cerrada
    func applicationDidFinishLaunching() { programarRefresco() }
    func handle(_ backgroundTasks: Set<WKRefreshBackgroundTask>) {
        for tarea in backgroundTasks {
            if let t = tarea as? WKApplicationRefreshBackgroundTask {
                DispatchQueue.main.async {
                    Tienda.compartida.refrescoFondo()
                    self.programarRefresco()
                    DispatchQueue.main.asyncAfter(deadline: .now() + 3) { t.setTaskCompletedWithSnapshot(false) }
                }
            } else if let w = tarea as? WKWatchConnectivityRefreshBackgroundTask {
                // hay que mantenerla viva hasta que lleguen los datos (los recibe la Conexion)
                DispatchQueue.main.async { _ = Tienda.compartida }
                DispatchQueue.main.asyncAfter(deadline: .now() + 5) { Tienda.compartida.forzarComplicacion = true; Tienda.compartida.actualizarComplicaciones(); w.setTaskCompletedWithSnapshot(false) }
            } else {
                tarea.setTaskCompletedWithSnapshot(false)
            }
        }
    }
    private func programarRefresco() {
        WKApplication.shared().scheduleBackgroundRefresh(withPreferredDate: Date().addingTimeInterval(PendientesReloj.leer().isEmpty ? 30 * 60 : 15 * 60), userInfo: nil) { _ in }
    }
}

@main
struct PandarIAWatchApp: App {
    @WKApplicationDelegateAdaptor(Delegado.self) var delegado
    @StateObject private var tienda = Tienda.compartida
    @Environment(\.scenePhase) private var fase
    var body: some Scene {
        WindowGroup {
            ContentView().environmentObject(tienda)
        }
        // 1.14 · lo tocado en el Smart Stack con la app cerrada se manda al iPhone al volver
        .onChange(of: fase) { _, f in if f == .active { aplicarPendientesReloj(tienda); tienda.conexion.repetir() } }
    }
}
