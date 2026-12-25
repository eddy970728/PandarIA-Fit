import Foundation
import Security

// 1.14 · Datos que la app de iPhone comparte con sus widgets, Controles y actividades en vivo.
// Este archivo va en la app y en la extensión de widgets (scripts/widgets-iphone.rb).
// Igual que en el reloj, los datos pasan por el llavero compartido (grupo B7QA53SPD9.com.pandaria.fit.widgets): no hace falta un App Group.

enum PFLlavero {
    static let grupo = "B7QA53SPD9.com.pandaria.fit.widgets"
    static let servicio = "pandaria.widgets"
    private static func base(_ cuenta: String) -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: servicio, kSecAttrAccount as String: cuenta, kSecAttrAccessGroup as String: grupo]
    }
    static func guardar(_ datos: Data, cuenta: String) { _ = guardarEstado(datos, cuenta: cuenta) }
    /// Devuelve el código de iOS (0 = bien; -34018 = falta el permiso del llavero compartido)
    @discardableResult static func guardarEstado(_ datos: Data, cuenta: String) -> OSStatus {
        let cambios: [String: Any] = [kSecValueData as String: datos, kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock]
        var st = SecItemUpdate(base(cuenta) as CFDictionary, cambios as CFDictionary)
        if st == errSecItemNotFound {
            var nuevo = base(cuenta); cambios.forEach { nuevo[$0.key] = $0.value }
            st = SecItemAdd(nuevo as CFDictionary, nil)
        }
        return st
    }
    static func leer(_ cuenta: String) -> Data? {
        var q = base(cuenta); q[kSecReturnData as String] = true; q[kSecMatchLimit as String] = kSecMatchLimitOne
        var r: CFTypeRef?
        guard SecItemCopyMatching(q as CFDictionary, &r) == errSecSuccess, let d = r as? Data else { return nil }
        return d
    }
}

// ---------- Lo que manda la app (widgetData() en native.js) ----------
struct WDia: Codable { var day: String?; var label: String?; var title: String?; var sub: String?; var rid: String? }
struct WToday: Codable { var label: String?; var title: String?; var sub: String?; var rid: String?; var done: Bool?; var estado: String?; var day: String?; var luego: [WDia]? }
struct WFase: Codable { var h: Double?; var n: String? }
struct WFast: Codable { var active: Bool?; var start: Double?; var goalH: Double?; var plan: String?; var canStart: Bool?; var planH: Double?; var phases: [WFase]?; var desde: Double? }
struct WVaso: Codable { var n: String?; var ml: Double? }
struct WWater: Codable { var ml: Double?; var goal: Double?; var day: String?; var v1: WVaso?; var v2: WVaso?; var lastMl: Double? }
struct WStreak: Codable { var weeks: Double?; var done: Double?; var target: Double? }
struct WKcal: Codable { var locked: Bool?; var day: String?; var k: Double?; var kGoal: Double?; var p: Double?; var pGoal: Double?; var c: Double?; var cGoal: Double?; var g: Double?; var gGoal: Double?; var hab: Bool? }
struct WRutina: Codable { var ej: [String]?; var mas: Double?; var n: Double?; var min: Double?; var ultima: Double? }
struct WAguaUlt: Codable { var t: Double?; var n: String? }
struct WLiga: Codable { var pct: Double?; var pts: Double?; var media: Double? }
struct WSemana: Codable { var ent: Double?; var meta: Double? }
struct WReto: Codable { var t: String?; var v: Double?; var meta: Double?; var ok: Bool? }
struct WAct: Codable { var n: String?; var min: Double?; var ok: Bool?; var k: String?; var pts: Double? }
struct WPasos: Codable { var day: String?; var n: Double?; var meta: Double?; var ok: Bool?; var t: String? }   // 2.0 · ronda 2
struct WMP: Codable {
    var pasos: WPasos? = nil
    var vis: Bool?; var abierta: Bool?; var ent: Double?; var dias: Double?; var terminada: Bool?
    var rango: String?; var nombre: String?; var nivel: String?; var color: String?; var pct: Double?; var falta: Double?; var sig: String?
    var r: Double?; var base: Double?
    var total: Double?; var puntos: Double?; var max: Double?; var racha: Double?; var mejor: Double?; var temp: String?; var tempDias: Double?
    var liga: WLiga?; var semana: WSemana?; var retos: [WReto]?; var acts: [WAct]?
}
struct WSem4: Codable { var k: Double?; var vol: Double? }
struct WUlt: Codable { var t: Double?; var n: String?; var min: Double?; var pr: String? }
struct WHist: Codable { var n: Double?; var min: Double?; var vol: Double?; var prs: Double?; var pct: Double?; var dias: [Double]?; var s4: [WSem4]?; var ult: [WUlt]?; var unidad: String? }

// 2.0 · la mascota de Agua (se llena por capas del color de cada bebida) y la receta del día (hoy y los 6 días siguientes)
struct WCapa: Codable { var ml: Double?; var c: String? }
struct WMasc: Codable { var id: String?; var n: String?; var oro: Bool?; var lvl: [Double]?; var capas: [WCapa]?; var day: String? }
struct WRecetaDia: Codable { var day: String?; var id: String?; var n: String?; var sub: String?; var kcal: String? }
struct WReceta: Codable { var dias: [WRecetaDia]? }

// 2.0 · lo que contesta Siri, ya escrito por la app en su idioma (vozDatos en www/index.html)
struct WVozComida: Codable { var n: String?; var t: String? }
struct WVozUlt: Codable { var t: Double?; var x: String? }
struct WVoz: Codable {
    var puntos: String?; var ult: WVozUlt?; var beb: [String: WVozComida]?; var recu: String?; var prot: String?   // 25 dic
    var day: String?; var lun: String?; var prem: Bool?; var bloq: Bool?; var riesgo: Bool?
    var comidas: [String: WVozComida]?; var semana: String?; var deficit: String?; var comer: [String: String]?; var resta: String?
}

struct PFWidgetDatos: Codable {
    var prem: Bool?; var lang: String?; var ts: Double?
    var today: WToday?; var fast: WFast?; var water: WWater?; var streak: WStreak?; var kcal: WKcal?
    var semDias: [Bool]?
    var rutina: WRutina?; var bebidas: [WVaso]?; var calor: Double?; var aguaUlt: WAguaUlt?; var mp: WMP?; var hist: WHist?
    var masc: WMasc?; var receta: WReceta?; var voz: WVoz?
    var L: [String: String]?

    var premium: Bool { prem ?? false }
    var idioma: String { lang ?? PFDatos.idiomaSistema }
    func t(_ es: String, _ en: String, _ pt: String) -> String { idioma == "en" ? en : (idioma == "pt" ? pt : es) }
    static func hoyClave(_ d: Date = Date()) -> String { let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"; return f.string(from: d) }
    /// Agua de hoy (a medianoche vuelve a cero hasta que la app mande lo nuevo)
    var aguaHoy: Double { (water?.day == PFWidgetDatos.hoyClave()) ? (water?.ml ?? 0) : 0 }
    var aguaMeta: Double { max(1, water?.goal ?? 2500) }
    var ayunoActivo: Bool { fast?.active ?? false }
    var ayunoInicio: Date? { (ayunoActivo && (fast?.start ?? 0) > 0) ? Date(timeIntervalSince1970: (fast?.start ?? 0) / 1000) : nil }
    var ayunoMetaH: Double { fast?.goalH ?? fast?.planH ?? 0 }
    func faseAyuno(_ ahora: Date = Date()) -> String {
        guard let i = ayunoInicio else { return "" }
        let h = ahora.timeIntervalSince(i) / 3600
        var n = ""
        for f in fast?.phases ?? [] where h >= (f.h ?? 0) { n = f.n ?? n }
        return n
    }
    var mpAbierta: Bool { (mp?.vis ?? false) && (mp?.abierta ?? false) && !(mp?.terminada ?? false) && mp?.rango != nil }

    /// Lo que se ve en una fecha aunque la app no se haya abierto ese día: lo del día empieza de cero y «Hoy toca» es el de esa fecha
    func para(_ fecha: Date) -> PFWidgetDatos {
        var d = self
        let c = PFWidgetDatos.hoyClave(fecha), ahora = PFWidgetDatos.hoyClave()
        if let w = d.water?.day, w != c { d.water?.ml = 0; d.water?.day = ahora }
        if let k = d.kcal?.day, k != c { d.kcal?.k = 0; d.kcal?.p = 0; d.kcal?.c = 0; d.kcal?.g = 0; d.kcal?.day = ahora }
        guard let dia = d.today?.day, dia != c else { return d }
        let luego = d.today?.luego ?? []
        if let n = luego.first(where: { $0.day == c }) {
            if n.rid != d.today?.rid { d.rutina = nil }
            d.today = WToday(label: n.label, title: n.title, sub: n.sub, rid: n.rid, done: false, estado: "", day: c, luego: luego)
        } else {
            d.rutina = nil
            d.today = WToday(label: t("HOY TOCA", "UP TODAY", "HOJE"), title: t("Abre la app", "Open the app", "Abra o app"), sub: "", rid: "", done: false, estado: "", day: c, luego: luego)
        }
        d.calor = 0; d.aguaUlt = nil
        d.mp?.puntos = 0; d.mp?.base = 0
        if let acts = d.mp?.acts { d.mp?.acts = acts.map { (x: WAct) -> WAct in var a = x; a.ok = false; return a } }
        let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd"
        var cal = Calendar(identifier: .gregorian); cal.firstWeekday = 2; cal.minimumDaysInFirstWeek = 4
        if let antes = f.date(from: dia), !cal.isDate(antes, equalTo: fecha, toGranularity: .weekOfYear) {
            d.streak?.done = 0; d.semDias = [false, false, false, false, false, false, false]
        }
        return d
    }

    /// La receta de una fecha (lo que se enseña siempre es la de ese día, aunque la app no se haya abierto)
    func recetaDe(_ fecha: Date) -> WRecetaDia? { let c = PFWidgetDatos.hoyClave(fecha); return (receta?.dias ?? []).first { $0.day == c } }
    static let lvlEjemplo: [Double] = [970,907,870,833,797,763,723,683,647,613,577,537,497,450,393,333,277,220,163,107,30]
    static var ejemplo: PFWidgetDatos {
        let i = PFDatos.idiomaSistema, ahora = Date().timeIntervalSince1970 * 1000
        func t(_ es: String, _ en: String, _ pt: String) -> String { i == "en" ? en : (i == "pt" ? pt : es) }
        var d = PFWidgetDatos()
        d.prem = true; d.lang = i; d.ts = ahora
        d.today = WToday(label: t("HOY TOCA", "UP TODAY", "HOJE"), title: t("Empuje", "Push", "Empurrar"), sub: "~50 min · 6 " + t("ejercicios", "exercises", "exercícios"), rid: "x", done: false, estado: "")
        d.rutina = WRutina(ej: [t("Press de banca", "Bench press", "Supino"), t("Press militar", "Overhead press", "Desenvolvimento"), t("Fondos", "Dips", "Paralelas"), t("Aperturas", "Flyes", "Crucifixo")], mas: 2, n: 6, min: 50, ultima: ahora - 3 * 86400000)
        d.fast = WFast(active: true, start: ahora - (11 * 3600 + 24 * 60) * 1000, goalH: 16, plan: "16:8", canStart: true, planH: 16, phases: [WFase(h: 0, n: t("Digestión", "Digestion", "Digestão")), WFase(h: 4, n: t("Glucosa baja", "Low glucose", "Glicose baixa")), WFase(h: 10, n: t("Quema de grasa", "Fat burning", "Queima de gordura")), WFase(h: 16, n: t("Cetonas", "Ketones", "Cetonas"))], desde: 0)
        d.water = WWater(ml: 1500, goal: 2400, day: hoyClave(), v1: WVaso(n: t("Vaso", "Glass", "Copo"), ml: 250), v2: WVaso(n: t("Botella", "Bottle", "Garrafa"), ml: 500), lastMl: 250)
        d.bebidas = [WVaso(n: t("Agua", "Water", "Água"), ml: 250), WVaso(n: t("Café", "Coffee", "Café"), ml: 150), WVaso(n: "Mate", ml: 300)]
        d.masc = WMasc(id: "bao-sediento", n: "Bao", oro: false, lvl: PFWidgetDatos.lvlEjemplo, capas: [WCapa(ml: 1000, c: "#4AA8FF"), WCapa(ml: 150, c: "#8A5A44"), WCapa(ml: 350, c: "#4AA8FF")], day: hoyClave())
        d.receta = WReceta(dias: [WRecetaDia(day: hoyClave(), id: "x", n: t("Pollo al limón con arroz", "Lemon chicken with rice", "Frango ao limão com arroz"), sub: "35 min", kcal: "480 kcal " + t("por ración", "per serving", "por porção"))])
        d.streak = WStreak(weeks: 6, done: 4, target: 5)
        d.semDias = [true, true, true, true, false, false, false]
        d.kcal = WKcal(locked: false, day: hoyClave(), k: 860, kGoal: 2100, p: 70, pGoal: 150, c: 90, cGoal: 230, g: 30, gGoal: 70, hab: false)
        d.mp = WMP(vis: true, abierta: true, rango: t("Plata II", "Silver II", "Prata II"), nombre: t("Plata", "Silver", "Prata"), nivel: "II", color: "#c9d1db", pct: 64, falta: 180, sig: t("Plata III", "Silver III", "Prata III"), r: 2, base: 45, total: 2320, puntos: 45, max: 150, racha: 12, mejor: 21, temp: t("Temporada 0", "Season 0", "Temporada 0"), tempDias: 51,
                   liga: WLiga(pct: 12, pts: 520, media: 464), semana: WSemana(ent: 4, meta: 5), retos: [WReto(t: t("4 entrenos", "4 workouts", "4 treinos"), v: 3, meta: 4, ok: false), WReto(t: t("Días con tu meta de agua", "Days with your water goal", "Dias com sua meta de água"), v: 7, meta: 15, ok: false)],
                   acts: [WAct(n: t("Check-in del día", "Daily check-in", "Check-in do dia"), min: nil, ok: true, k: "checkin", pts: nil), WAct(n: t("Movilidad de cadera", "Hip mobility", "Mobilidade de quadril"), min: 10, ok: false, k: "m", pts: 15)])
        d.hist = WHist(n: 4, min: 186, vol: 12400, prs: 2, pct: 18, dias: [52, 0, 45, 48, 41, 0, 0], s4: [WSem4(k: 0, vol: 9800), WSem4(k: 0, vol: 10900), WSem4(k: 0, vol: 11600), WSem4(k: 0, vol: 12400)],
                       ult: [WUlt(t: ahora - 86400000, n: t("Empuje", "Push", "Empurrar"), min: 52, pr: t("Press de banca", "Bench press", "Supino")), WUlt(t: ahora - 2 * 86400000, n: t("Piernas", "Legs", "Pernas"), min: 48, pr: "")], unidad: "kg")
        return d
    }
}

enum PFDatos {
    static var idiomaSistema: String { let l = (Locale.preferredLanguages.first ?? "es").prefix(2); return l == "en" ? "en" : (l == "pt" ? "pt" : "es") }
    static func leer() -> PFWidgetDatos? {
        guard let d = PFLlavero.leer("datos") else { return nil }
        return try? JSONDecoder().decode(PFWidgetDatos.self, from: d)
    }
    static func guardarJSON(_ s: String) { if let d = s.data(using: .utf8) { PFLlavero.guardar(d, cuenta: "datos") } }

    /// Toques de los widgets que la app aplica al abrirse (mismo formato que Android: widgetApply en native.js)
    static func anotar(_ accion: [String: Any]) {
        var L = pendientes()
        var a = accion; a["at"] = Date().timeIntervalSince1970 * 1000
        L.append(a)
        if let d = try? JSONSerialization.data(withJSONObject: L) { PFLlavero.guardar(d, cuenta: "pend") }
    }
    static func pendientes() -> [[String: Any]] {
        guard let d = PFLlavero.leer("pend"), let L = try? JSONSerialization.jsonObject(with: d) as? [[String: Any]] else { return [] }
        return L
    }
    static func vaciarPendientes() -> [[String: Any]] {
        let L = pendientes()
        if let d = try? JSONSerialization.data(withJSONObject: [Any]()) { PFLlavero.guardar(d, cuenta: "pend") }
        return L
    }
    /// El widget se ve al momento con el toque aplicado, aunque la app siga cerrada
    static func retocar(_ cambio: (inout [String: Any]) -> Void) {
        guard let d = PFLlavero.leer("datos"), var o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] else { return }
        cambio(&o)
        if let n = try? JSONSerialization.data(withJSONObject: o) { PFLlavero.guardar(n, cuenta: "datos") }
    }
    static func sumarAgua(ml: Double, nombre: String) {
        anotar(["type": "water", "ml": ml, "n": nombre])
        retocar { o in
            var w = o["water"] as? [String: Any] ?? [:]
            let hoy = PFWidgetDatos.hoyClave()
            let prev = (w["day"] as? String) == hoy ? ((w["ml"] as? Double) ?? Double((w["ml"] as? Int) ?? 0)) : 0
            w["ml"] = prev + ml; w["day"] = hoy; w["lastMl"] = ml
            o["water"] = w
            o["aguaUlt"] = ["t": Date().timeIntervalSince1970 * 1000, "n": nombre]
        }
    }
    /// 2.0 · «termina mi ayuno», por voz: devuelve cuánto duró (segundos)
    static func terminarAyuno() -> Double? {
        guard let i = leer()?.ayunoInicio else { return nil }
        anotar(["type": "fastEnd"])
        retocar { o in var f = o["fast"] as? [String: Any] ?? [:]; f["active"] = false; f["start"] = 0; o["fast"] = f }
        return Date().timeIntervalSince(i)
    }
    /// 2.0 · «añade mi desayuno», por voz: la app la apunta al abrirse, con la hora en que se pidió
    static func anotarComida(_ m: String) -> Bool {
        guard let d = PFLlavero.leer("datos"), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any],
              let c = ((o["voz"] as? [String: Any])?["comidas"] as? [String: Any])?[m] as? [String: Any], let it = c["it"] as? [Any], !it.isEmpty else { return false }
        anotar(["type": "comida", "m": m, "it": it])
        return true
    }
    static func empezarAyuno() {
        anotar(["type": "fastStart"])
        retocar { o in
            var f = o["fast"] as? [String: Any] ?? [:]
            f["active"] = true; f["start"] = Date().timeIntervalSince1970 * 1000
            if f["goalH"] == nil { f["goalH"] = f["planH"] }
            o["fast"] = f
        }
    }
}

// Nombre corto para «hace 3 días» en el idioma de la app
func pfHace(_ ms: Double?, _ d: PFWidgetDatos) -> String {
    guard let ms, ms > 0 else { return d.t("nunca", "never", "nunca") }
    let dias = Int((Date().timeIntervalSince1970 * 1000 - ms) / 86400000)
    if dias <= 0 { return d.t("hoy", "today", "hoje") }
    if dias == 1 { return d.t("ayer", "yesterday", "ontem") }
    return d.t("hace \(dias) días", "\(dias) days ago", "há \(dias) dias")
}
