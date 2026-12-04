// PandarIA Fit · App del Apple Watch (rama apple-watch)
// App nativa de watchOS 10+ en SwiftUI. Va dentro de la app de iPhone (com.pandaria.fit) y se instala sola en el reloj.
import SwiftUI

@main
struct PandarIAWatchApp: App {
    @StateObject private var tienda = Tienda()
    var body: some Scene {
        WindowGroup {
            ContentView().environmentObject(tienda)
        }
    }
}
