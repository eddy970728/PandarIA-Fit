import SwiftUI
import WatchKit
import HealthKit
import WidgetKit
import Combine

// Estado de la app del reloj. Paso 1: datos de demostración; en el siguiente paso llegan del iPhone.
final class Tienda: ObservableObject {
    static let compartida = Tienda()
    @Published var conectado = false
    @Published var premium = false
    @Published var hoy: Rutina?
    @Published var rutinas: [Rutina] = []
    @Published var resumen = Resumen(kcalQuedan: nil, agua: 0, aguaObjetivo: 8, ayunoInicio: nil, ayunoHoras: nil, puntos: 0, puntosObjetivo: 150, racha: 0)
    @Published var secciones: [Seccion] = Seccion.allCases
    @Published var numerosGrandes = false
    @Published var enCurso: EntrenoEnCurso?
    @Published var ruta = NavigationPath()
    @Published var idioma = "es" { didSet { Idioma.actual = idioma } }   // lo manda el iPhone (es, en, pt)
    @Published var conectando: Rutina?
    var paginaDemo = 1
    @Published var iphoneCerca = true     // estado discreto en el inicio
    @Published var pendientesN = 0        // entrenos hechos sin iPhone esperando a sincronizar

    // 1.13 · Agua, ayuno y nutrición. Lo que se toca en el reloj se ve al momento (cambios «locales») y se manda al iPhone,
    // que es quien guarda; cuando el iPhone confirma (su id aparece en «hechos») el cambio local se retira.
    @Published var agua: AguaIPhone?
    @Published var ayuno: AyunoIPhone?
    var voz: VozIPhone?
    @Published var nutri: NutriIPhone?
    struct Op: Codable, Equatable {
        var id: String
        var ml: Double = 0            // agua (o el agua que aporta una bebida)
        var kcal: Double = 0
        var p: Double = 0, c: Double = 0, g: Double = 0
        var m: String = ""            // comida del día
        var nombre: String = ""
        var t: Date
        var deshecha = false
        var vista = false             // el iPhone ya la confirmó alguna vez
    }
    struct AyunoLocal: Codable, Equatable { var empezar: Bool; var t: Date; var metaH: Double; var id: String? }
    @Published var opsAgua: [Op] = [] { didSet { guardarOps() } }
    @Published var opsComida: [Op] = [] { didSet { guardarOps() } }
    @Published var ayunoLocal: AyunoLocal? { didSet { guardarOps() } }
    private var planId: String?, calorId: String?
    @Published var planLocal: String? { didSet { guardarOps() } }
    @Published var calorLocal: Bool? { didSet { guardarOps() } }
    @Published var ultimaComida: Op?       // para «Deshacer» unos segundos después de apuntar

    // 1.13 · Mi PandarIA, zonas de pulso, resumen al terminar y aviso del candado
    @Published var mp: MPIPhone?
    @Published var ultimos: [Ultimo] = []
    @Published var prueba = true                 // ¿ofrecer «Pruébalo 7 días gratis»?
    @Published var zonas: ZonasIPhone? { didSet { salud.limites = zonas?.lim; salud.avisarZona = premium && zonas != nil } }
    @Published var celebracion: MPIPhone.Rango?  // al subir de rango
    @Published var resumenFin: ResumenFin?
    @Published var intervalos: SesionIntervalos? // actividad de Mi PandarIA hecha en el reloj (Premium)
    @Published var salTermina: Date?             // se pidió terminar la salida desde el reloj
    private var salPendiente: (pausa: Bool, hasta: Date)?
    /// 2 ene (Eddy): «guardar» o «descartar» ya mandado al iPhone al terminar una salida o unos intervalos (fase, qué se pidió y esfuerzo)
    @Published var finMandado: (fase: String, orden: String, esf: Int?)?
    let pasosReloj = PasosReloj()
    @Published var fasesVivo: FasesIPhone? {     // 1.13: intervalos o clase guiada que se hacen en el iPhone
        didSet {
            let f = fasesVivo, pie = f?.gps != nil && f?.clase.hasSuffix(":bici") != true && !esDemo
            pasosReloj.sigue(pie ? f?.id : nil, desde: Date(timeIntervalSince1970: f?.inicio ?? Date().timeIntervalSince1970)) { [weak self] o in self?.conexion.enviarSuelto(o) }
        }
    }
    private var ivNombre = "", ivInicio = Date()
    private var vigilar: AnyCancellable?
    private var repetidor: Timer?
    private var ultimaComp: DatosComplicacion?
    private var ultimaRecarga = Date.distantPast
    var forzarComplicacion = false
    struct ResumenFin: Equatable {
        var nombre: String
        var segundos: Int
        var series: Int? = nil        // entreno de rutina
        var trabajo: Int? = nil       // actividad de Mi PandarIA: segundos de trabajo
        var kcal: Int
        var pulsoMedio: Int
        var zonas: [Double]? = nil    // Premium con zonas
        var res: ResIPhone? = nil     // lo que manda el iPhone al guardar (Premium)
        var espera: String? = nil     // de quién esperamos ese resumen («rutina» o el id de la actividad)
        var local = false             // 1.13.2: entreno hecho solo con el reloj (pregunta el esfuerzo para Fitness)
        var t = Date()
    }
    private var planLocalT = Date.distantPast, calorLocalT = Date.distantPast
    func nuevoId(_ p: String) -> String { p + String(UUID().uuidString.prefix(10)) }

    func t(_ es: String, _ en: String, _ pt: String) -> String { L(es, en, pt) }

    let conexion = Conexion()
    let salud = Salud()
    @Published var aviso: String?
    var aviso10 = true
    var pulsoActivo = true

    init() {
        let args = ProcessInfo.processInfo.arguments
        conexion.alRecibirDatos = { [weak self] d in self?.aplicarDatos(d) }
        conexion.alRecibirVivo = { [weak self] d in self?.aplicarVivo(d) }
        salud.alEmpezar = { [weak self] in self?.conexion.enviar(["c": "sesion", "on": true]) }
        conexion.alActivar = { [weak self] in self?.mandarPendientes(); self?.conexion.repetir() }
        conexion.alComplicacion = { [weak self] in self?.forzarComplicacion = true }
        conexion.alCambiar = { [weak self] ok in self?.iphoneCerca = ok; if ok { self?.mandarPendientes(); self?.conexion.repetir() } }
        // lo que el iPhone aún no confirmó se repite mientras la app está abierta
        repetidor = Timer.scheduledTimer(withTimeInterval: 10, repeats: true) { [weak self] _ in self?.conexion.repetir() }
        // complicaciones: tras cualquier cambio (2 s de calma) se guarda el resumen para la esfera
        vigilar = objectWillChange.debounce(for: .seconds(2), scheduler: RunLoop.main).sink { [weak self] _ in self?.actualizarComplicaciones() }
        // hasta que el iPhone mande el idioma de la app, el del reloj (antes, español siempre)
        idioma = UserDefaults.standard.string(forKey: "idioma") ?? DatosComplicacion.idiomaSistema
        premium = UserDefaults.standard.bool(forKey: "premium")
        if !args.contains("-demo") { conexion.activar() }
        // Para las capturas automáticas: -ir entreno|rutina, -empezar, -hecha, -descanso, -ficha
        // El idioma va ANTES de los datos de prueba: antes se creaban en español y las capturas en inglés y portugués salían mezcladas
        if args.contains("-en") { idioma = "en" }
        else if args.contains("-pt") { idioma = "pt" }
        else if args.contains("-demo") { idioma = "es" }   // capturas: español si no se pide otro idioma (el simulador está en inglés)
        Idioma.actual = idioma
        if args.contains("-demo") { cargarDemo(premium: args.contains("-premium")) }
        if args.contains("-sinIphone") { iphoneCerca = false }
        Idioma.actual = idioma
        pendientesN = pendientes
        if args.contains("-pendiente") { pendientesN = 1 }   // después de leer los guardados (antes se pisaba)
        if !args.contains("-demo") { cargarOps() }
        // las rutinas del último contacto con el iPhone se guardan: así Premium puede entrenar sin el iPhone cerca
        if !args.contains("-demo"), let d = UserDefaults.standard.data(forKey: "datos") { aplicarDatos(d, guardar: false) }
        if esDemo, let i = args.firstIndex(of: "-secciones"), i + 1 < args.count {
            let v = args[i + 1].split(separator: ",").compactMap { Seccion(rawValue: String($0)) }
            if !v.isEmpty { secciones = v }
        }
        if esDemo && args.contains("-celebrar"), let r = mp?.rango { celebracion = MPIPhone.Rango(r: r.r, nivel: r.nivel + 1, txt: r.sig, color: r.color, pct: 0, falta: 0, sig: "") }
        if esDemo && args.contains("-actividad"), let a = mp?.actividades?.first { empezarActividad(a) }
        // 1.13 · capturas: intervalos y clase guiada del iPhone en el reloj
        if esDemo && (args.contains("-fasesHiit") || args.contains("-fasesYoga") || args.contains("-fasesSalida") || args.contains("-fasesFin")) {
            let ahora = Date().timeIntervalSince1970, pausa = args.contains("-pausa")
            if args.contains("-fasesHiit") {
                fasesVivo = FasesIPhone(tipo: "intervalos", clase: "hiit", id: "d1", nombre: "Tabata", fase: args.contains("-descanso") ? "rest" : "work",
                    etiqueta: args.contains("-descanso") ? L("DESCANSO", "REST", "DESCANSO") : L("TRABAJO", "WORK", "TRABALHO"),
                    sub: L("Ronda 3 de 8", "Round 3 of 8", "Rodada 3 de 8"), ex: "burpees", ejercicio: L("Burpees", "Burpees", "Burpees"),
                    ahora: !args.contains("-descanso"), sig: L("Sentadilla con salto", "Jump squat", "Agachamento com salto"),
                    fin: pausa ? nil : ahora + 14, dur: 20, pausa: pausa ? 14 : nil, inicio: ahora - 95, amrap: false, hecho: false, saltar: true)
            } else if args.contains("-fasesYoga") {
                fasesVivo = FasesIPhone(tipo: "guiada", clase: "yoga", id: "d2", nombre: L("Yoga para empezar el día", "Morning yoga", "Yoga para começar o dia"), fase: "work",
                    etiqueta: L("POSTURA 4 DE 12", "POSE 4 OF 12", "POSTURA 4 DE 12"), sub: L("Vuelta 1 de 2", "Round 1 of 2", "Volta 1 de 2"),
                    ex: "yoga_perro", ejercicio: L("Perro boca abajo", "Downward dog", "Cachorro olhando para baixo"), ahora: true, sig: L("Cobra", "Cobra", "Cobra"),
                    fin: ahora + 24, dur: 40, pausa: nil, inicio: ahora - 300, amrap: false, hecho: false, saltar: true)
            } else if args.contains("-fasesSalida") {
                fasesVivo = FasesIPhone(tipo: "intervalos", clase: "cardio:correr", id: "sal-1", nombre: L("Correr", "Running", "Correr"), fase: "work",
                    etiqueta: L("Correr", "Running", "Correr"), sub: "", ex: nil, ejercicio: "", ahora: true, sig: "", fin: nil, dur: 0, pausa: pausa ? 0 : nil,
                    inicio: ahora - 1500, amrap: nil, hecho: nil, saltar: false,
                    gps: .init(km: args.contains("-larga") ? "12.48" : "4.37", uni: "km", vuelta: 4, mov: args.contains("-larga") ? 4391 : 1427, t: ahora, corre: !pausa, medio: "5:27", medioU: "/km",
                               ahora: premium ? "5:12" : nil, est: pausa ? L("En pausa", "Paused", "Em pausa") : L("Midiendo", "Measuring", "Medindo")))
            } else {
                fasesVivo = FasesIPhone(tipo: "intervalos", clase: "hiit", id: "d3", nombre: "Tabata", fase: "fin", etiqueta: L("TERMINADO", "DONE", "CONCLUÍDO"),
                    sub: L("Guarda o descarta en el iPhone", "Save or discard on your iPhone", "Salve ou descarte no iPhone"), ex: nil, ejercicio: "", ahora: false, sig: "",
                    fin: nil, dur: 0, pausa: nil, inicio: ahora - 480, amrap: nil, hecho: nil, saltar: nil)
            }
        }
        if esDemo && (args.contains("-resumen") || args.contains("-resumenGratis")) {
            resumenFin = ResumenFin(nombre: hoy?.nombre ?? L("Cuerpo completo A", "Full body A", "Corpo inteiro A"), segundos: 52 * 60 + 14, series: 18, kcal: 312, pulsoMedio: 128,
                                    zonas: premium ? [180, 640, 1020, 960, 330] : nil,
                                    res: premium ? ResIPhone(para: "rutina", puntos: 40, ok: true, prs: [.init(n: L("Press de banca con barra", "Barbell bench press", "Supino reto com barra"), kg: 62.5, reps: 8, s: 0), .init(n: L("Sentadilla con barra", "Barbell back squat", "Agachamento livre com barra"), kg: 80, reps: 6, s: 0)],
                                                             comp: .init(vol: 4250, min: 52, volAntes: 3930, minAntes: 55)) : nil)
        }
        if let i = args.firstIndex(of: "-ir"), i + 1 < args.count {
            let a = args[i + 1]
            if let sec = Seccion(rawValue: a) { ruta.append(sec) }
            else if let hoy = hoy { ruta.append(Seccion.entreno); if a == "rutina" { ruta.append(hoy) } }
            // capturas de los pasos de agua y nutrición
            if a == "entreno" && args.contains("-ultimo"), let u = ultimos.first { ruta.append(u) }
            if a == "agua" && args.contains("-otraCantidad") { ruta.append(PasoAgua.otra) }
            if a == "agua" && args.contains("-bebidas") { ruta.append(PasoAgua.bebidas) }
            if a == "nutricion" && (args.contains("-apuntar") || args.contains("-cantidad")) { ruta.append(PasoNutri.alimentos) }
            if a == "nutricion" && args.contains("-cantidad"), let f = nutri?.alimentos?.first { ruta.append(PasoNutri.cantidad(f)) }
            if a == "nutricion" && args.contains("-deshacerComida"), let f = nutri?.alimentos?.first {
                apuntar(f, por: f.pors.first?.l ?? "100 g", q: 1, gr: f.pors.first?.g ?? 100, m: nutri?.ahora ?? "almuerzo")
            }
        }
        if esDemo && args.contains("-semDesc") {   // capturas: semana de recuperación
            let d = L("Semana de descarga · 4 días", "Deload week · 4 days", "Semana de deload · 4 dias")
            hoy?.desc = d; for i in rutinas.indices { rutinas[i].desc = d }
        }
        if args.contains("-empezar"), let hoy = hoy {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                // capturas: un entreno en marcha como si lo hubiera empezado el iPhone (en gratis no se empieza desde el reloj)
                self.enCurso = EntrenoEnCurso(rutina: hoy, premium: self.premium)
                guard let e = self.enCurso else { return }
                e.ej = 2; e.serie = 1
                if args.contains("-tiempo") || args.contains("-crono") { e.ej = 0; e.serie = 0 }
                if args.contains("-crono") { e.empezarCrono() }
                if args.contains("-terminar") { e.preguntarFin = true }
                if args.contains("-lista") { self.paginaDemo = 2 }
                if args.contains("-controles") { self.paginaDemo = 0 }
                if args.contains("-amigos") { e.amigos = [AmigoGym(c: "a", m: "Berta"), AmigoGym(c: "b", m: "Carlos")] }
                if args.contains("-hecha") || args.contains("-descanso") { e.serieHecha() }
                if args.contains("-descanso") { e.empezarDescanso() }
                if args.contains("-ficha") { e.verFicha = true }
                if args.contains("-borrar") { e.pedirBorrar(ej: 1, 1) }
            }
        }
    }

    func cargarDemo(premium: Bool) {
        self.premium = premium
        conectado = true
        let a = Rutina(id: "a", nombre: L("Cuerpo completo A", "Full body A", "Corpo inteiro A"), minutos: 58, ultima: L("Hace 2 días", "2 days ago", "Há 2 dias"), ejercicios: [
            Ejercicio(id: "mov", ex: "mov_articular", nombre: L("Movilidad articular general", "Joint mobility warm-up", "Mobilidade articular geral"), series: [Serie(kg: 0, reps: 300)], descanso: 10, porTiempo: true),
            Ejercicio(id: "sen", ex: "sentadilla", nombre: L("Sentadilla con barra", "Barbell back squat", "Agachamento livre com barra"), series: Array(repeating: Serie(kg: 60, reps: 8), count: 3).map { var s = $0; s.id = UUID(); return s }, descanso: 90),
            Ejercicio(id: "pb", ex: "press_banca", nombre: L("Press de banca con barra", "Barbell bench press", "Supino reto com barra"), series: Array(repeating: Serie(kg: 50, reps: 8), count: 4).map { var s = $0; s.id = UUID(); return s }, descanso: 90),
            Ejercicio(id: "rem", ex: "remo_man", nombre: L("Remo con mancuerna a una mano", "One-arm dumbbell row", "Remada unilateral com halter"), series: Array(repeating: Serie(kg: 22.5, reps: 10), count: 3).map { var s = $0; s.id = UUID(); return s }, descanso: 75)
        ])
        hoy = a
        rutinas = [a,
                   Rutina(id: "b", nombre: L("Cuerpo completo B", "Full body B", "Corpo inteiro B"), minutos: 55, ultima: L("Hace 3 días", "3 days ago", "Há 3 dias"), ejercicios: a.ejercicios),
                   Rutina(id: "c", nombre: L("Glúteos y piernas", "Glutes and legs", "Glúteos e pernas"), minutos: 50, ultima: L("Hace 6 días", "6 days ago", "Há 6 dias"), ejercicios: a.ejercicios)]
        resumen = Resumen(kcalQuedan: premium ? 860 : nil, kcalHoy: 1240, agua: 5, aguaObjetivo: 8, ayunoInicio: Date().addingTimeInterval(-14 * 3600 - 22 * 60), ayunoHoras: 16, puntos: 85, puntosObjetivo: 150, racha: 5)
        let args = ProcessInfo.processInfo.arguments
        let rec: [AguaIPhone.Rec] = [.init(n: L("Vaso", "Glass", "Copo"), ml: 250), .init(n: L("Botella", "Bottle", "Garrafa"), ml: 500)]
        let bebidas: [Alim] = [
            Alim(id: "14209", n: L("Café negro", "Black coffee", "Café preto"), pors: [.init(l: L("1 taza", "1 cup", "1 xícara"), g: 240), .init(l: "100 g", g: 100)], k: 1, p: 0.1, c: 0, g: 0),
            Alim(id: "14355", n: L("Té", "Tea", "Chá"), pors: [.init(l: L("1 taza", "1 cup", "1 xícara"), g: 240), .init(l: "100 g", g: 100)], k: 1, p: 0, c: 0.3, g: 0),
            Alim(id: "01077", n: L("Leche entera", "Whole milk", "Leite integral"), pors: [.init(l: L("1 vaso", "1 glass", "1 copo"), g: 244), .init(l: "100 g", g: 100)], k: 61, p: 3.2, c: 4.8, g: 3.3),
            Alim(id: "09206", n: L("Jugo de naranja natural", "Fresh orange juice", "Suco de laranja natural"), pors: [.init(l: L("1 vaso", "1 glass", "1 copo"), g: 248), .init(l: "100 g", g: 100)], k: 45, p: 0.7, c: 10.4, g: 0.2)]
        agua = AguaIPhone(ml: 1250, meta: 2500, vaso: rec[0], recipientes: rec, calor: false, hechos: [], bebidas: premium ? bebidas : nil,
                           masc: .init(id: "bao-sediento", n: "Bao", oro: false, lvl: [970,907,870,833,797,763,723,683,647,613,577,537,497,450,393,333,277,220,163,107,30], capas: [.init(ml: 750, c: "#4AA8FF"), .init(ml: 150, c: "#8A5A44"), .init(ml: 350, c: "#4AA8FF")]))
        let planes: [AyunoIPhone.Plan] = [.init(k: "libre", n: L("Libre", "Free", "Livre"), h: 0), .init(k: "12:12", n: "12:12", h: 12), .init(k: "14:10", n: "14:10", h: 14), .init(k: "16:8", n: "16:8", h: 16), .init(k: "18:6", n: "18:6", h: 18)]
        ayuno = AyunoIPhone(puede: !args.contains("-ayunoSinConfigurar"), plan: "16:8", planN: "16:8",
                            inicio: args.contains("-sinAyuno") || args.contains("-ayunoSinConfigurar") ? nil : Date().addingTimeInterval(-14 * 3600 - 22 * 60).timeIntervalSince1970, metaH: 16, planes: planes)
        let alim: [Alim] = [
            Alim(id: "09040", n: L("Banana", "Banana", "Banana"), pors: [.init(l: L("1 unidad", "1 unit", "1 unidade"), g: 118), .init(l: "100 g", g: 100)], k: 89, p: 1.1, c: 22.8, g: 0.3),
            Alim(id: "01123", n: L("Huevo", "Egg", "Ovo"), pors: [.init(l: L("1 unidad", "1 unit", "1 unidade"), g: 50), .init(l: "100 g", g: 100)], k: 143, p: 12.6, c: 0.7, g: 9.5),
            Alim(id: "08121", n: L("Avena", "Oats", "Aveia"), pors: [.init(l: L("1/2 taza", "1/2 cup", "1/2 xícara"), g: 40), .init(l: "100 g", g: 100)], k: 379, p: 13.2, c: 67.7, g: 6.5),
            Alim(id: "05062", n: L("Pechuga de pollo", "Chicken breast", "Peito de frango"), pors: [.init(l: L("1 filete", "1 fillet", "1 filé"), g: 120), .init(l: "100 g", g: 100)], k: 165, p: 31, c: 0, g: 3.6),
            Alim(id: "20044", n: L("Arroz blanco cocido", "Cooked white rice", "Arroz branco cozido"), pors: [.init(l: L("1 taza", "1 cup", "1 xícara"), g: 158), .init(l: "100 g", g: 100)], k: 130, p: 2.7, c: 28.2, g: 0.3),
            Alim(id: "01256", n: L("Yogur griego", "Greek yogurt", "Iogurte grego"), pors: [.init(l: L("1 pote", "1 cup", "1 pote"), g: 170), .init(l: "100 g", g: 100)], k: 59, p: 10.2, c: 3.6, g: 0.4)]
        let comidas: [NutriIPhone.Comida] = [
            .init(k: "desayuno", n: L("Desayuno", "Breakfast", "Café da manhã"), kcal: 420, num: 3), .init(k: "almuerzo", n: L("Almuerzo", "Lunch", "Almoço"), kcal: 690, num: 4),
            .init(k: "merienda", n: L("Merienda", "Afternoon snack", "Lanche da tarde"), kcal: 130, num: 1), .init(k: "cena", n: L("Cena", "Dinner", "Jantar"), kcal: 0, num: 0),
            .init(k: "snack", n: L("Snacks", "Snacks", "Lanches"), kcal: 0, num: 0)]
        // Mi PandarIA, zonas y prueba (capturas)
        var fasesCore: [MPIPhone.Fase] = [MPIPhone.Fase(t: "prep", s: 10, ex: nil, n: "", reps: nil)]
        let exsCore: [(String, String)] = [("plancha", L("Plancha", "Plank", "Prancha")), ("dead_bug", "Dead bug"), ("bird_dog", "Bird dog")]
        for i in 0..<6 {
            fasesCore.append(MPIPhone.Fase(t: "work", s: 40, ex: exsCore[i % 3].0, n: exsCore[i % 3].1, reps: nil))
            if i < 5 { fasesCore.append(MPIPhone.Fase(t: "rest", s: 20, ex: nil, n: "", reps: nil)) }
        }
        var acts: [MPIPhone.Actividad] = [.init(k: "core", n: L("Core exprés", "Express core", "Core expresso"), min: 6, hecha: false, fases: premium ? fasesCore : nil)]
        if premium { acts.append(.init(k: "movilidad", n: L("Movilidad completa", "Full mobility", "Mobilidade completa"), min: 7, hecha: true, fases: fasesCore)) }
        mp = MPIPhone(visible: !args.contains("-mpOculta"), abierta: !args.contains("-mpCerrada"), prog: .init(ent: 2, dias: 5), terminada: nil,
                      rango: .init(r: 1, nivel: 1, txt: L("Explorador II", "Explorer II", "Explorador II"), color: "#3ecf8e", pct: 64, falta: 214, sig: L("Explorador III", "Explorer III", "Explorador III")),
                      total: 1186, puntos: 85, max: 150, racha: 5, mejor: 9, temporada: .init(n: L("Temporada 0", "Season 0", "Temporada 0"), dias: 56), actividades: acts,
                      hoy: premium ? [.init(k: "moverte", n: L("Moverte", "Move", "Mexer-se"), pts: 50, ok: true), .init(k: "agua", n: L("Agua", "Water", "Água"), pts: 10, ok: false),
                                      .init(k: "comida", n: L("Comida", "Food", "Comida"), pts: 10, ok: true), .init(k: "extra", n: "Extra", pts: 20, ok: true)] : nil,
                      otros: premium ? "Check-in +5" : nil,
                      retos: premium ? [.init(id: "sem", tipo: "semana", t: L("3 entrenos", "3 workouts", "3 treinos"), v: 2, meta: 3, ok: false, bono: 20),
                                        .init(id: "mes", tipo: "mes", t: L("Días con tu meta de agua", "Days with your water goal", "Dias com sua meta de água"), v: 4, meta: 15, ok: false, bono: 30),
                                        .init(id: "tem", tipo: "temporada", t: L("20 entrenos en la temporada", "20 workouts this season", "20 treinos na temporada"), v: 7, meta: 20, ok: false, bono: 50)] : nil)
        let ahora = Date().timeIntervalSince1970
        let ejsDemo: [Ultimo.Ej] = [.init(n: L("Press de banca con barra", "Barbell bench press", "Supino reto com barra"), s: [[60, 8, 0], [60, 8, 0], [62.5, 6, 0]]),
                                    .init(n: L("Sentadilla con barra", "Barbell back squat", "Agachamento livre com barra"), s: [[80, 6, 0], [80, 6, 0], [80, 5, 0]]),
                                    .init(n: L("Plancha", "Plank", "Prancha"), s: [[0, 0, 45], [0, 0, 40]])]
        ultimos = premium ? [
            Ultimo(id: "d1", n: L("Cuerpo completo A", "Full body A", "Corpo inteiro A"), t: ahora - 86400 * 2, min: 52, series: 18, vol: 4250, kcal: 312, pulso: 128,
                   zonas: [180, 640, 1020, 960, 330], prs: [.init(n: L("Press de banca con barra", "Barbell bench press", "Supino reto com barra"), kg: 62.5, reps: 6, s: 0)], ej: ejsDemo, reloj: true),
            Ultimo(id: "d2", n: "Mi PandarIA · " + L("Core exprés", "Express core", "Core expresso"), t: ahora - 86400 * 3, min: 7, series: 6, vol: 0, kcal: 41, pulso: 112, ej: [ejsDemo[2]]),
            Ultimo(id: "d3", n: L("Cuerpo completo B", "Full body B", "Corpo inteiro B"), t: ahora - 86400 * 4, min: 58, series: 20, vol: 4630, ej: ejsDemo)
        ] : [Ultimo(id: "d1", n: L("Cuerpo completo A", "Full body A", "Corpo inteiro A"), t: ahora - 86400 * 2, min: 52)]
        prueba = !args.contains("-sinPrueba")
        zonas = premium ? ZonasIPhone(lim: [94, 113, 132, 150, 169], max: 188) : nil
        if args.contains("-zona") { salud.demo(pulso: 141) }
        nutri = NutriIPhone(kcal: 1240, p: 86, c: 132, g: 41, comidas: comidas, ahora: "merienda", hechos: [],
                            meta: premium ? 2100 : nil, metaP: premium ? 150 : nil, metaC: premium ? 230 : nil, metaG: premium ? 65 : nil,
                            alimentos: premium ? alim : nil, fav: premium ? ["09040", "01123"] : nil, rec: premium ? ["08121", "05062", "09040"] : nil, mas: premium ? ["20044", "01256", "01123"] : nil)
    }

    func dato(_ s: Seccion) -> String {
        switch s {
        case .entreno: return hoy.map { L("Hoy", "Today", "Hoje") + ": \($0.nombre)" } ?? L("Tus rutinas", "Your routines", "Suas rotinas")
        case .nutricion:
            if let n = nutri {
                if n.habitos == true { let c = numHoy; return c == 0 ? L("Diario de hoy", "Today’s diary", "Diário de hoje") : "\(c) " + (c == 1 ? L("alimento hoy", "item today", "alimento hoje") : L("alimentos hoy", "items today", "alimentos hoje")) }
                let k = kcalHoy
                if let m = n.meta { return m >= k ? L("Quedan", "Left:", "Restam") + " \(numero(m - k)) kcal" : "\(numero(k - m)) kcal " + L("de más", "over", "a mais") }
                return "\(numero(k)) kcal " + L("hoy", "today", "hoje")
            }
            if let q = resumen.kcalQuedan { return L("Quedan", "Left:", "Restam") + " \(numero(q)) kcal" }
            return resumen.kcalHoy.map { "\(numero($0)) kcal " + L("hoy", "today", "hoje") } ?? L("Diario de hoy", "Today’s diary", "Diário de hoje")
        case .agua:
            if let a = agua { return textoML(aguaML) + " " + L("de", "of", "de") + " " + textoML(a.meta) }
            return "\(resumen.agua) " + L("de", "of", "de") + " \(resumen.aguaObjetivo) " + L("vasos", "glasses", "copos")
        case .ayuno:
            if let a = ayuno, !a.puede { return L("Configúralo en el iPhone", "Set it up on your iPhone", "Configure no iPhone") }
            guard let ini = ayunoInicio else { return L("Sin ayuno en curso", "No fast in progress", "Sem jejum em curso") + (ayuno.map { " · " + $0.planN } ?? "") }
            let s = Int(Date().timeIntervalSince(ini)), h = ayunoMetaH
            return String(format: "%d:%02d", s / 3600, (s % 3600) / 60) + (h > 0 ? " " + L("de", "of", "de") + " \(decimal(h)) h" : " h")
        case .mipandaria:
            if let m = mp {
                if !m.visible { return L("Oculta en el iPhone", "Hidden on iPhone", "Oculta no iPhone") }
                if !m.abierta { return L("Se abre con 3 entrenos", "Opens after 3 workouts", "Abre com 3 treinos") }
                if let r = m.rango { return r.txt + " · \(m.puntos ?? 0)/\(m.max ?? 150) " + L("puntos", "points", "pontos") }
            }
            return "\(resumen.puntos) " + L("de", "of", "de") + " \(resumen.puntosObjetivo) " + L("puntos", "points", "pontos") + " · " + L("racha", "streak", "sequência") + " \(resumen.racha)"
        }
    }

    // ---------- Agua ----------
    var aguaML: Double {
        guard let a = agua else { return 0 }
        let deAgua = opsAgua.reduce(0.0) { r, o in
            let hecho = a.hechos.contains(o.id)
            if o.deshecha { return hecho ? r - o.ml : r }
            return hecho ? r : r + o.ml
        }
        let deBebidas = opsComida.reduce(0.0) { r, o in
            let hecho = (nutri?.hechos ?? []).contains(o.id)
            if o.deshecha { return hecho ? r - o.ml : r }
            return hecho ? r : r + o.ml
        }
        return max(0, a.ml + deAgua + deBebidas)
    }
    var calorHoy: Bool { calorLocal ?? (agua?.calor ?? false) }
    // lo último que se apuntó desde el reloj hoy (para «Deshacer»)
    var ultimoAgua: Op? { opsAgua.last { !$0.deshecha && Calendar.current.isDateInToday($0.t) } }

    func tomarAgua(_ ml: Double, nombre: String? = nil, t: Date = Date()) {
        guard ml > 0 else { return }
        let id = nuevoId("wa")
        opsAgua.append(Op(id: id, ml: ml, nombre: nombre ?? "", t: t))
        var o: [String: Any] = ["c": "agua", "ml": ml, "id": id]
        if let nombre { o["nom"] = nombre }
        conexion.enviarSegura(o, t: t)
        WKInterfaceDevice.current().play(.success)
        if let a = agua, aguaML >= a.meta, aguaML - ml < a.meta { WKInterfaceDevice.current().play(.notification) }
    }
    func deshacerAgua() {
        guard let u = ultimoAgua, let i = opsAgua.firstIndex(of: u) else { return }
        opsAgua[i].deshecha = true
        conexion.enviarSegura(["c": "aguaDeshacer", "ref": u.id, "id": nuevoId("wd")])
        WKInterfaceDevice.current().play(.click)
    }
    func diaCalor(_ on: Bool) {
        guard premium else { return }
        calorLocal = on; calorLocalT = Date()
        let id = nuevoId("wq"); calorId = id
        conexion.enviarSegura(["c": "diaCalor", "on": on, "id": id])
        WKInterfaceDevice.current().play(.click)
    }

    // ---------- Ayuno ----------
    var ayunoInicio: Date? {
        let ctx = ayuno?.inicio.map { Date(timeIntervalSince1970: $0) }
        guard let l = ayunoLocal else { return ctx }
        return l.empezar ? (ctx ?? l.t) : nil
    }
    var ayunoMetaH: Double {
        if let l = ayunoLocal, l.empezar, ayuno?.inicio == nil { return l.metaH }
        return ayuno?.metaH ?? Double(resumen.ayunoHoras ?? 0)
    }
    var planAyuno: AyunoIPhone.Plan? {
        guard let a = ayuno else { return nil }
        let k = planLocal ?? a.plan
        return a.planes.first { $0.k == k } ?? AyunoIPhone.Plan(k: a.plan, n: a.planN, h: a.metaH)
    }
    func empezarAyuno(t: Date = Date()) {
        guard let a = ayuno, a.puede, ayunoInicio == nil else { return }
        let id = nuevoId("fe")
        ayunoLocal = AyunoLocal(empezar: true, t: t, metaH: planAyuno?.h ?? a.metaH, id: id)
        conexion.enviarSegura(["c": "ayunoEmpezar", "id": id], t: t)
        WKInterfaceDevice.current().play(.start)
    }
    /// 2.0 · «añade mi desayuno» por voz (Premium en el reloj, como el resto de las comidas)
    func anotarBebidaVoz(_ b: String) { conexion.enviarSegura(["c": "comidaVoz", "beb": b, "id": nuevoId("wv")]) }
    func anotarComidaVoz(_ m: String) { conexion.enviarSegura(["c": "comidaVoz", "m": m, "id": nuevoId("wv")]) }
    func terminarAyuno() {
        guard premium, ayunoInicio != nil else { return }
        let id = nuevoId("ft")
        ayunoLocal = AyunoLocal(empezar: false, t: Date(), metaH: 0, id: id)
        conexion.enviarSegura(["c": "ayunoTerminar", "id": id])
        WKInterfaceDevice.current().play(.stop)
    }
    func cambiarPlan(_ k: String) {
        guard premium, ayunoInicio == nil else { return }
        planLocal = k; planLocalT = Date()
        let id = nuevoId("fp"); planId = id
        conexion.enviarSegura(["c": "ayunoPlan", "plan": k, "id": id])
        WKInterfaceDevice.current().play(.click)
    }

    // ---------- Nutrición ----------
    private func sumaComida(_ f: (Op) -> Double) -> Double {
        let h = nutri?.hechos ?? []
        return opsComida.reduce(0.0) { r, o in
            let hecho = h.contains(o.id)
            if o.deshecha { return hecho ? r - f(o) : r }
            return hecho ? r : r + f(o)
        }
    }
    var kcalHoy: Int { max(0, (nutri?.kcal ?? resumen.kcalHoy ?? 0) + Int(sumaComida { $0.kcal }.rounded())) }
    var macrosHoy: (p: Int, c: Int, g: Int) {
        guard let n = nutri else { return (0, 0, 0) }
        return (max(0, n.p + Int(sumaComida { $0.p }.rounded())), max(0, n.c + Int(sumaComida { $0.c }.rounded())), max(0, n.g + Int(sumaComida { $0.g }.rounded())))
    }
    func kcalComida(_ m: String) -> Int {
        let base = nutri?.comidas.first { $0.k == m }?.kcal ?? 0
        return max(0, base + Int(sumaComida { $0.m == m ? $0.kcal : 0 }.rounded()))
    }
    var habitos: Bool { nutri?.habitos == true }
    var numHoy: Int { (nutri?.comidas ?? []).reduce(0) { $0 + numComida($1.k) } }
    func numComida(_ m: String) -> Int {
        let base = nutri?.comidas.first { $0.k == m }?.num ?? 0
        return max(0, base + Int(sumaComida { $0.m == m ? 1 : 0 }.rounded()))
    }
    // Apuntar una comida o bebida (Premium). «agua»: lo que aporta como agua si es bebida.
    func apuntar(_ f: Alim, por: String, q: Double, gr: Double, m: String, agua aguaML: Double = 0) {
        guard premium, gr > 0 else { return }
        let id = nuevoId("wc"), x = gr / 100
        let op = Op(id: id, ml: aguaML, kcal: f.k * x, p: f.p * x, c: f.c * x, g: f.g * x, m: m, nombre: f.n, t: Date())
        opsComida.append(op)
        ultimaComida = op
        conexion.enviarSegura(["c": "comida", "fid": f.id, "gr": (gr * 10).rounded() / 10, "por": por, "q": q, "m": m, "id": id])
        WKInterfaceDevice.current().play(.success)
    }
    func deshacerComida(_ id: String) {
        guard let i = opsComida.firstIndex(where: { $0.id == id }), !opsComida[i].deshecha else { return }
        opsComida[i].deshecha = true
        if ultimaComida?.id == id { ultimaComida = nil }
        conexion.enviarSegura(["c": "comidaDeshacer", "ref": id, "id": nuevoId("wx")])
        WKInterfaceDevice.current().play(.click)
    }

    // Al llegar datos nuevos del iPhone: se retiran los cambios locales ya confirmados (o rechazados)
    private func conciliar(vivo: Bool) {
        let ahora = Date()
        func limpiar(_ L0: [Op], _ hechos: [String]) -> [Op] {
            L0.compactMap { o0 in
                var o = o0
                let hecho = hechos.contains(o.id)
                if hecho { o.vista = true }
                if !Calendar.current.isDateInToday(o.t) { return nil }
                if !o.deshecha && hecho { return nil }                                       // ya está en lo que manda el iPhone
                if o.deshecha && !hecho && (o.vista || ahora.timeIntervalSince(o.t) > 60) { return nil }
                // 2.0: solo se retira si el iPhone ya la contestó (confirmada y no está entre las hechas = no la aceptó). Antes, a los
                // 90 s se olvidaba aunque el iPhone no la hubiera recibido.
                if vivo && !hecho && !o.deshecha && !conexion.espera(o.id) && ahora.timeIntervalSince(o.t) > 5 { return nil }
                return o
            }
        }
        if let a = agua { let n = limpiar(opsAgua, a.hechos); if n != opsAgua { opsAgua = n } }
        if let n0 = nutri { let n = limpiar(opsComida, n0.hechos); if n != opsComida { opsComida = n } }
        if let l = ayunoLocal, let a = ayuno {
            let acuerdo = l.empezar ? a.inicio != nil : a.inicio == nil
            if !conexion.espera(l.id), acuerdo || (vivo && ahora.timeIntervalSince(l.t) > 5) || !a.puede { ayunoLocal = nil }
        }
        if let p = planLocal, let a = ayuno, !conexion.espera(planId), a.plan == p || (vivo && ahora.timeIntervalSince(planLocalT) > 5) { planLocal = nil }
        if let c = calorLocal, let a = agua, !conexion.espera(calorId), a.calor == c || (vivo && ahora.timeIntervalSince(calorLocalT) > 5) { calorLocal = nil }
    }

    private var cargando = false
    private func guardarOps() {
        guard !cargando, !esDemo else { return }
        let d = UserDefaults.standard, enc = JSONEncoder()
        d.set(try? enc.encode(opsAgua), forKey: "opsAgua")
        d.set(try? enc.encode(opsComida), forKey: "opsComida")
        d.set(try? enc.encode(ayunoLocal), forKey: "ayunoLocal")
        d.set(planLocal, forKey: "planLocal")
    }
    private func cargarOps() {
        cargando = true; defer { cargando = false }
        let d = UserDefaults.standard, dec = JSONDecoder()
        if let x = d.data(forKey: "opsAgua"), let v = try? dec.decode([Op].self, from: x) { opsAgua = v }
        if let x = d.data(forKey: "opsComida"), let v = try? dec.decode([Op].self, from: x) { opsComida = v }
        if let x = d.data(forKey: "ayunoLocal"), let v = try? dec.decode(AyunoLocal?.self, from: x) { ayunoLocal = v }
        planLocal = d.string(forKey: "planLocal")
    }

    // Empezar desde el reloj. Con el iPhone al alcance, lo empieza el iPhone y lo devuelve en vivo (gratis: solo con la app
    // abierta en el iPhone). Si el iPhone no está o no contesta en 6 s: Premium entrena solo con el reloj; gratis, un aviso.
    func empezar(_ r: Rutina) {
        // 1.13 (6 dic): empezar desde el reloj es Premium; gratis empieza en el iPhone y el reloj se abre solo
        guard premium else { WKInterfaceDevice.current().play(.failure); return }
        if esDemo { enCurso = EntrenoEnCurso(rutina: r, premium: premium); WKInterfaceDevice.current().play(.start); return }
        WKInterfaceDevice.current().play(.click)
        if conexion.alcanzable {
            conectando = r
            conexion.enviar(["c": "empezar", "rid": r.id])
            DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self] in
                guard let self, self.conectando?.id == r.id, self.enCurso == nil else { return }
                self.conectando = nil
                self.sinIPhone(r)
            }
        } else {
            sinIPhone(r)
        }
    }

    private func sinIPhone(_ r: Rutina) {
        guard premium else {
            aviso = L("Abre PandarIA en el iPhone y tenlo cerca para empezar. Entrenar solo con el reloj es de Premium.",
                      "Open PandarIA on your iPhone and keep it nearby to start. Training with just your watch is Premium.",
                      "Abra o PandarIA no iPhone e mantenha-o perto para começar. Treinar só com o relógio é Premium.")
            WKInterfaceDevice.current().play(.failure)
            return
        }
        let e = EntrenoEnCurso(rutina: r, premium: true)
        e.avisoAntes = aviso10
        e.alTerminarLocal = { [weak self, weak e] modo in
            guard let self, let e else { return }
            let guardar = modo != "descartar"
            if guardar { var x = self.resumenDe(e, espera: nil); x.local = true; self.resumenFin = x }
            if self.salud.activa { self.salud.terminar(guardar: guardar, nombre: e.rutina.nombre) }
            if guardar { self.guardarLocal(e, actualizar: modo == "actualizar") }
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.5) { if self.enCurso === e { self.enCurso = nil } }
        }
        enCurso = e
        ruta = NavigationPath()
        WKInterfaceDevice.current().play(.start)
        if pulsoActivo && !salud.activa { salud.empezar() }
    }

    // ---------- Entrenos hechos sin iPhone: historial del reloj y envío al iPhone cuando se pueda ----------
    private let clavePend = "pendientes"
    func datosSalud() -> [String: Any] {
        ["kcal": salud.kcal, "pulso": salud.pulsoMedio, "zonas": premium && zonas != nil ? salud.segZona : [Double]()]
    }
    private func guardarLocal(_ e: EntrenoEnCurso, actualizar: Bool) {
        var o = e.resumenJSON(id: UUID().uuidString)
        o["actualizar"] = actualizar
        o["datos"] = datosSalud()
        var L0 = (UserDefaults.standard.array(forKey: clavePend) as? [Data]) ?? []
        if let d = try? JSONSerialization.data(withJSONObject: o) { L0.append(d) }
        UserDefaults.standard.set(Array(L0.suffix(30)), forKey: clavePend)
        pendientesN = min(30, L0.count)
        mandarPendientes()
    }

    /// 2.0 (28 dic) · pedir ayuda a un amigo de «En el gym». cod vacío: a todos los que están cerca. false: el iPhone no contesta
    func pedirAyudaGym(_ cod: String) -> Bool {
        if esDemo { return true }
        guard conexion.alcanzable else { return false }
        conexion.enviar(["c": "gymAyuda", "cod": cod]); return true
    }
    func mandarPendientes() {
        guard conexion.activa, var L0 = UserDefaults.standard.array(forKey: clavePend) as? [Data], !L0.isEmpty else { return }
        // transferUserInfo se entrega siempre (aunque la app del iPhone esté cerrada); el iPhone no la guarda dos veces
        while let d = L0.first, let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] {
            guard conexion.enviarSiempre(["c": "sesionReloj", "s": o]) else { break }
            L0.removeFirst()
        }
        UserDefaults.standard.set(L0, forKey: clavePend)
        pendientesN = L0.count
    }
    var pendientes: Int { (UserDefaults.standard.array(forKey: clavePend) as? [Data])?.count ?? 0 }

    var esDemo: Bool { ProcessInfo.processInfo.arguments.contains("-demo") }

    // ---------- 1.13 · Complicaciones (Premium): resumen en el llavero compartido y recarga de la esfera ----------
    func datosComplicacion() -> DatosComplicacion {
        DatosComplicacion(premium: premium, idioma: idioma, entreno: hoy?.nombre, entrenoMin: hoy?.minutos,
                          entrenoHecho: ultimos.first.map { Calendar.current.isDateInToday(Date(timeIntervalSince1970: $0.t)) } ?? false,
                          aguaML: agua != nil ? aguaML : Double(resumen.agua * 250), aguaMeta: agua?.meta ?? Double(resumen.aguaObjetivo * 250),
                          ayunoInicio: (ayuno?.puede ?? true) ? ayunoInicio?.timeIntervalSince1970 : nil, ayunoMetaH: ayunoMetaH,
                          puntos: mp?.puntos ?? resumen.puntos, puntosMax: mp?.max ?? resumen.puntosObjetivo, racha: mp?.racha ?? resumen.racha,
                          fecha: Date().timeIntervalSince1970,
                          kcalQuedan: resumen.kcalQuedan, kcalHoy: resumen.kcalHoy, rango: mp?.rango?.txt, ligaPct: mp?.liga?.pct, ligaHay: mp?.liga != nil,
                          semanaEnt: mp?.semana?.ent, semanaMeta: mp?.semana?.meta, vasoML: agua?.vaso.ml)
    }
    func actualizarComplicaciones() {
        guard conectado, !esDemo else { return }
        let d = datosComplicacion()
        var sinFecha = d
        sinFecha.fecha = 0
        if var u = ultimaComp { u.fecha = 0; if u == sinFecha { return } }
        ultimaComp = d
        LlaveroComplicaciones.guardar(d)
        // con la app delante no gasta del cupo de recargas; en segundo plano, como mucho cada 15 min
        let delante = WKApplication.shared().applicationState == .active
        // 2.0 · si los datos llegaron para las complicaciones (o en un refresco de fondo), se recarga ya
        if delante || forzarComplicacion || Date().timeIntervalSince(ultimaRecarga) > 900 { forzarComplicacion = false; ultimaRecarga = Date(); WidgetCenter.shared.reloadAllTimelines() }
    }
    // 2.0 · refresco de fondo (cada ~30 min y al llegar datos del iPhone): relee el contexto y pone las complicaciones al día
    func refrescoFondo() {
        if #available(watchOS 10.0, *) { MainActor.assumeIsolated { aplicarPendientesReloj(self) } }
        conexion.repetir()
        conexion.releer()
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in self?.forzarComplicacion = true; self?.actualizarComplicaciones() }
    }
    // capturas: lo que mostrarían las complicaciones con los datos de ejemplo
    func datosComplicacionDemo() -> DatosComplicacion {
        var d = datosComplicacion()
        d.fecha = Date().timeIntervalSince1970
        return d
    }
    // tocar una complicación abre su sección
    func abrir(_ url: URL) {
        guard enCurso == nil, intervalos == nil else { return }
        resumenFin = nil
        ruta = NavigationPath()
        if let s = Seccion(rawValue: url.host ?? "") { ruta.append(s) }
    }

    // ---------- 1.13 · Resumen al terminar ----------
    // Gratis: tiempo, series y calorías. Premium además: zonas, puntos ganados, récords y comparación (del iPhone).
    func resumenDe(_ e: EntrenoEnCurso, espera: String?) -> ResumenFin {
        ResumenFin(nombre: e.rutina.nombre, segundos: Int(Date().timeIntervalSince(e.inicio)), series: e.seriesHechas, kcal: salud.kcal,
                   pulsoMedio: salud.pulsoMedio, zonas: premium && zonas != nil ? salud.segZona : nil, espera: espera)
    }

    // ---------- 1.13 · Mi PandarIA: celebración al subir de rango (una vez por rango y nivel) ----------
    private func comprobarRango(_ r: MPIPhone.Rango) {
        let v = r.r * 10 + r.nivel, d = UserDefaults.standard
        if d.object(forKey: "mpRango") != nil, v > d.integer(forKey: "mpRango") {
            celebracion = r
            WKInterfaceDevice.current().play(.success)
        }
        d.set(v, forKey: "mpRango")
    }

    // ---------- 1.13 · Actividades de Mi PandarIA hechas en el reloj (Premium) ----------
    func empezarActividad(_ a: MPIPhone.Actividad) {
        guard premium, let f = a.fases, !f.isEmpty, enCurso == nil, intervalos == nil else { return }
        let s = SesionIntervalos(act: a, fases: f, premium: premium)
        s.alTerminar = { [weak self, weak s] guardar in
            guard let self, let s else { return }
            let nombre = "Mi PandarIA · " + a.n
            if guardar {
                let id = self.nuevoId("mp")
                self.resumenFin = ResumenFin(nombre: nombre, segundos: Int(Date().timeIntervalSince(s.inicio)), trabajo: Int(s.trabajo), kcal: self.salud.kcal,
                                             pulsoMedio: self.salud.pulsoMedio, zonas: self.zonas != nil ? self.salud.segZona : nil, espera: id)
                let ejs: [[String: Any]] = s.porEjercicio.map { ["ex": $0.key, "s": Int($0.value.rounded())] }
                self.conexion.enviarSegura(["c": "mpExtraHecho", "k": a.k, "id": id, "inicio": s.inicio.timeIntervalSince1970,
                                      "fin": Date().timeIntervalSince1970, "work": Int(s.trabajo.rounded()), "ejercicios": ejs, "datos": self.datosSalud()])
                if var m = self.mp, let i = m.actividades?.firstIndex(where: { $0.k == a.k }) { m.actividades?[i].hecha = true; self.mp = m }
            }
            if self.salud.activa { self.salud.terminar(guardar: guardar, nombre: nombre) }
            self.intervalos = nil
        }
        intervalos = s
        ruta = NavigationPath()
        WKInterfaceDevice.current().play(.start)
        if pulsoActivo && !salud.activa && !esDemo {
            let c = HKWorkoutConfiguration()
            let tipos: [String: HKWorkoutActivityType] = ["yoga": .yoga, "movilidad": .flexibility, "estira": .flexibility, "core": .coreTraining]
            c.activityType = tipos[a.k] ?? .highIntensityIntervalTraining
            c.locationType = .indoor
            salud.empezar(c)
        }
    }

    // ---------- 1.13 · Intervalos y clases guiadas del iPhone en el reloj ----------
    // Tipo de entreno de Salud según la clase (para los anillos y el cálculo de calorías)
    func configuracion(_ clase: String?, fuera: Bool = false) -> HKWorkoutConfiguration? {
        guard let clase else { return nil }
        let c = HKWorkoutConfiguration()
        c.locationType = .indoor
        switch clase {
        case "hiit": c.activityType = .highIntensityIntervalTraining
        case "yoga": c.activityType = .yoga
        case "pilates": c.activityType = .pilates
        case "movilidad": c.activityType = .flexibility
        default:
            guard clase.hasPrefix("cardio:") else { return nil }
            let act = String(clase.dropFirst(7))
            let tipos: [String: HKWorkoutActivityType] = [
                "correr": .running, "correr_cinta": .running, "cinta_inclinada": .walking, "cinta_curva": .running,
                "caminar": .walking, "marcha": .walking, "bici": .cycling, "bici_estatica": .cycling, "spinning": .cycling,
                "bici_reclinada": .cycling, "air_bike": .cycling, "eliptica": .elliptical, "arc_trainer": .elliptical,
                "remo_ergometro": .rowing, "escaladora": .stairClimbing, "stepper": .stepTraining, "versaclimber": .stairClimbing,
                "comba": .jumpRope, "boxeo": .boxing, "ergometro_brazos": .handCycling]
            c.activityType = tipos[act] ?? .mixedCardio
            if ["correr", "caminar", "bici"].contains(act) { c.locationType = fuera ? .outdoor : .unknown }
        }
        return c
    }
    // El iPhone manda la fase actual: el reloj la enseña, vibra al cambiar y empieza la sesión de Salud
    func aplicarFases(_ f: FasesIPhone?) {
        guard var f else { if fasesVivo != nil { fasesVivo = nil }; salPendiente = nil; salTermina = nil; finMandado = nil; return }
        if f.id != finMandado?.fase { finMandado = nil }
        // lo que acabas de tocar manda unos segundos: un estado viejo del iPhone no lo deshace
        if f.gps == nil { salPendiente = nil; salTermina = nil }
        else if let p = salPendiente { if (f.pausa != nil) == p.pausa || Date() > p.hasta { salPendiente = nil } else { f.pausa = p.pausa ? 0 : nil; f.gps?.corre = !p.pausa } }
        conectado = true
        conectando = nil
        let antes = fasesVivo
        if antes?.gps == nil || antes?.id != f.id { salPendiente = nil; salTermina = nil }
        fasesVivo = f
        if antes == nil {
            ruta = NavigationPath()
            WKInterfaceDevice.current().play(.start)
        } else if antes?.id != f.id && !(antes?.vigente().fase == f.fase && abs((antes?.vigente().fin ?? 0) - (f.fin ?? -9)) < 2) {   // 2.0: no vibrar dos veces si el reloj ya pasó de fase solo
            WKInterfaceDevice.current().play(f.fase == "fin" ? .success : (f.fase == "work" ? .start : .stop))
        } else if let g = f.gps, let a = antes?.gps, g.vuelta > a.vuelta {   // un kilómetro (o milla) más
            WKInterfaceDevice.current().play(.notification)
        } else if (antes?.pausa == nil) != (f.pausa == nil) {
            WKInterfaceDevice.current().play(.click)
        }
        // intervalos: no hay entreno de rutina, la sesión de Salud la lleva esto
        if f.tipo == "intervalos" && f.fase != "fin" && enCurso == nil {
            if antes == nil || antes?.inicio != f.inicio { ivNombre = f.nombre; ivInicio = Date(timeIntervalSince1970: f.inicio) }
            if pulsoActivo && !salud.activa && !esDemo { salud.empezar(configuracion(f.clase, fuera: f.gps != nil)) }
        }
    }
    // Pausa, saltar, +1 ronda y «Hecho» (son el mando del iPhone, para todos)
    func ordenFases(_ c: String, esf: Int? = nil) {
        guard let f = fasesVivo else { return }
        let iv = f.tipo == "intervalos"
        var o: [String: Any] = ["t": Date().timeIntervalSince1970, "id": f.id]
        switch c {
        case "salSigo" where f.gps != nil:
            o["sal"] = f.id; o["id"] = UUID().uuidString; o["c"] = "salSigo"
            var g = f; g.gps?.preg = false; fasesVivo = g
            conexion.enviarSegura(o); WKInterfaceDevice.current().play(.click)
            return
        case "pausa" where f.gps != nil, "salFin" where f.gps != nil:
            // 27 dic (Eddy): se guarda y se repite hasta que el iPhone la confirma, y aquí se ve en el acto
            o["sal"] = f.id; o["id"] = UUID().uuidString; o["c"] = c == "pausa" ? "salPausa" : "salFin"
            let p = c == "salFin" || f.pausa == nil
            if c == "pausa" { o["pausa"] = p } else { salTermina = Date() }
            salPendiente = (p, Date().addingTimeInterval(20))
            var g = f; g.pausa = p ? 0 : nil; g.gps?.corre = !p; fasesVivo = g
            conexion.enviarSegura(o); WKInterfaceDevice.current().play(.click)
            return
        case "pausa": o["c"] = iv ? "ivPausa" : "guiPausa"; o["pausa"] = f.pausa == nil
        case "saltar": o["c"] = iv ? "ivSaltar" : "guiSaltar"
        case "ronda": o["c"] = "ivRonda"
        case "hecho": o["c"] = "guiHecho"
        // 2.0 (Eddy, 21 dic): al terminar unos intervalos se guarda o descarta también desde el reloj (antes se quedaba esperando al iPhone)
        // 2 ene (Eddy): con el iPhone bloqueado se perdía y volvía a preguntar. Ahora se repite hasta que el iPhone lo confirma y aquí se dice «Enviado»
        case "guardar", "descartar":
            o["c"] = c == "guardar" ? "ivGuardar" : "ivDescartar"; o["fin"] = f.id; o["id"] = UUID().uuidString
            if c == "guardar", let esf { o["esf"] = esf }
            finMandado = (f.id, c, esf)
            conexion.enviarSegura(o); WKInterfaceDevice.current().play(.click)
            return
        default: return
        }
        conexion.enviar(o)
        WKInterfaceDevice.current().play(.click)
    }

    // ---------- Lo que llega del iPhone ----------
    func aplicarDatos(_ d: Data, guardar: Bool = true) {
        guard let x = try? JSONDecoder().decode(DatosIPhone.self, from: d) else { return }
        if guardar { UserDefaults.standard.set(d, forKey: "datos") }
        conectado = true
        idioma = x.idioma
        premium = x.premium
        UserDefaults.standard.set(x.idioma, forKey: "idioma")
        UserDefaults.standard.set(x.premium, forKey: "premium")
        if let u = x.unidades {
            Unidad.lb = u.peso == "lb"; Unidad.oz = u.agua == "oz"
            UserDefaults.standard.set(u.peso ?? "kg", forKey: "uPeso"); UserDefaults.standard.set(u.agua ?? "ml", forKey: "uAgua")
        }
        numerosGrandes = x.numerosGrandes ?? false
        aviso10 = x.aviso10 ?? true
        pulsoActivo = x.pulso ?? true
        if let sc = x.secciones { let v = sc.compactMap { Seccion(rawValue: $0) }; if !v.isEmpty { secciones = v } }
        rutinas = x.rutinas.map(\.rutina)
        hoy = x.hoy.flatMap { id in rutinas.first { $0.id == id } }
        let r = x.resumen
        agua = x.agua
        ayuno = x.ayuno
        voz = x.voz
        nutri = x.nutricion
        mp = x.mipandaria
        ultimos = x.ultimos ?? []
        prueba = x.prueba ?? true
        zonas = x.premium ? x.zonas : nil
        if guardar, let r = x.mipandaria?.rango { comprobarRango(r) }
        // 2.0 · lo confirmado sale de la cola; lo que el iPhone no pudo hacer, con su motivo
        if let c = x.confirmadas {
            if guardar, let r = x.rechazos?.first(where: { conexion.espera($0.id) }) { ayunoLocal = nil; aviso = r.txt; WKInterfaceDevice.current().play(.failure) }
            conexion.confirmadas(c)
        } else if guardar { conexion.soltarEntregadas() }
        conciliar(vivo: guardar)
        if guardar { conexion.repetir() }
        resumen = Resumen(kcalQuedan: r.kcalQuedan, kcalHoy: r.kcalHoy, agua: r.agua, aguaObjetivo: r.aguaObjetivo,
                          ayunoInicio: r.ayunoInicio.map { Date(timeIntervalSince1970: $0) }, ayunoHoras: r.ayunoHoras,
                          puntos: r.puntos, puntosObjetivo: r.puntosObjetivo, racha: r.racha)
    }

    func aplicarVivo(_ d: Data) {
        if String(data: d, encoding: .utf8)?.trimmingCharacters(in: .whitespaces) == "null" {
            // ya no hay entreno en el iPhone (los que el reloj lleva solo siguen)
            if let e = enCurso, e.conIPhone { enCurso = nil }
            if fasesVivo != nil { fasesVivo = nil; if enCurso == nil && intervalos == nil && salud.activa { salud.terminar(guardar: false, nombre: nil) } }
            return
        }
        guard let v = try? JSONDecoder().decode(VivoIPhone.self, from: d) else { return }
        if let a = v.aviso { conectando = nil; ayunoLocal = nil; aviso = a; WKInterfaceDevice.current().play(.failure); return }
        // 1.13 · unos intervalos del iPhone terminaron: «guardado» guarda la sesión de Salud del reloj y enseña el resumen
        if let f = v.fin, v.ivFin == true {
            if enCurso != nil { return }
            if f == "guardado" && (fasesVivo != nil || salud.activa) {
                resumenFin = ResumenFin(nombre: ivNombre, segundos: Int(Date().timeIntervalSince(ivInicio)), kcal: salud.kcal, pulsoMedio: salud.pulsoMedio,
                                        zonas: zonas != nil ? salud.segZona : nil, res: v.res)
                var o = datosSalud(); o["c"] = "sesionDatos"; o["inicio"] = ivInicio.timeIntervalSince1970
                conexion.enviar(o)
            }
            if salud.activa { salud.terminar(guardar: f == "guardado", nombre: ivNombre, esfuerzo: v.esf) }
            fasesVivo = nil
            return
        }
        // resumen Premium de una actividad de Mi PandarIA hecha en el reloj (llega después de guardarla en el iPhone)
        if v.fin == nil, let r = v.res {
            if var x = resumenFin, x.espera != nil, x.espera == r.para { x.res = r; x.espera = nil; resumenFin = x }
            return
        }
        if let f = v.fin {
            if let e = enCurso, !e.conIPhone { return }
            if f == "guardado", let e = enCurso {
                var x = resumenDe(e, espera: nil); x.res = v.res; resumenFin = x
                // el pulso, las calorías y las zonas del reloj se guardan con el entreno en el iPhone (detalle de los últimos entrenos)
                var o = datosSalud(); o["c"] = "sesionDatos"; o["inicio"] = e.inicio.timeIntervalSince1970
                conexion.enviar(o)
            }
            if salud.activa { salud.terminar(guardar: f == "guardado", nombre: enCurso?.rutina.nombre, esfuerzo: v.esf) }
            enCurso = nil
            fasesVivo = nil
            return
        }
        // intervalos del iPhone (sin rutina): solo la fase
        if v.ejercicios == nil, let f = v.fases {
            if let e = enCurso, !e.conIPhone { return }
            aplicarFases(f)
            return
        }
        guard let ejs = v.ejercicios, let rid = v.rid else { return }
        conectado = true
        conectando = nil
        var rutina = Rutina(id: rid, nombre: v.nombre ?? "", minutos: 0, ultima: "", ejercicios: ejs.map { e in
            Ejercicio(id: e.id, ex: e.ex, nombre: e.nombre,
                      series: e.series.map { Serie(kg: $0.kg, reps: $0.reps, hecha: $0.hecha, i: $0.i, calent: $0.calent ?? false, d: $0.d) },
                      descanso: e.descanso, porTiempo: e.porTiempo, lb: e.lb)
        }, desc: v.desc)
        // Un entreno que el reloj lleva solo (sin iPhone) no se pisa con lo que mande el iPhone… salvo que sea el mismo:
        // 1.13.2 (Eddy, 10 dic) · si se empezó en el reloj con la app del iPhone cerrada, el iPhone puede contestar tarde al
        // «empezar» (o la persona lo empieza también en el iPhone) y arrancar la misma rutina. Antes el reloj seguía por su
        // cuenta e ignoraba lo que se cambiaba en el iPhone hasta cerrarlo y abrirlo. Ahora se engancha: le manda al iPhone las
        // series que ya se hicieron en el reloj y desde ahí manda el iPhone, como si se hubiera empezado con él.
        if let e = enCurso, !e.conIPhone {
            let vIni = v.inicio.map { Date(timeIntervalSince1970: $0) } ?? Date()
            guard e.rutina.id == rid, vIni.timeIntervalSince(e.inicio) > -120 else { return }
            if case .fin = e.fase { return }
            // las series del reloj (sin calentamiento) se emparejan por orden con las de trabajo del iPhone
            for ej in e.rutina.ejercicios {
                guard let a = rutina.ejercicios.firstIndex(where: { $0.id == ej.id }) else { continue }
                let trabajo = rutina.ejercicios[a].series.indices.filter { !rutina.ejercicios[a].series[$0].calent }
                for (k, s) in ej.series.filter({ !$0.calent }).enumerated() where s.hecha && k < trabajo.count {
                    let b = trabajo[k]
                    if rutina.ejercicios[a].series[b].hecha { continue }
                    conexion.enviar(["c": "hecha", "uid": ej.id, "i": rutina.ejercicios[a].series[b].i, "kg": s.kg, "reps": s.reps])
                    rutina.ejercicios[a].series[b].hecha = true     // hasta que el iPhone conteste, se ve como ya hecha
                }
            }
            e.alTerminarLocal = nil
            e.enviar = { [weak self] o in self?.conexion.enviar(o) }
        }
        let desc = v.descanso.map { (Date(timeIntervalSince1970: $0.fin), $0.total) }
        defer { aplicarFases(v.fases) }   // 1.13: clase guiada (yoga, pilates, movilidad) encima del entreno
        if let e = enCurso, e.rutina.id == rid {
            e.enViaje = v.viaje ?? false; if e.amigos != (v.gym ?? []) { e.amigos = v.gym ?? [] }
            e.aplicar(rutina, descanso: desc, sig: v.sig.map { ($0.id, $0.i) }, pend: v.pend)
        } else {
            let e = EntrenoEnCurso(rutina: rutina, premium: premium, inicio: v.inicio.map { Date(timeIntervalSince1970: $0) } ?? Date())
            e.enviar = { [weak self] o in self?.conexion.enviar(o) }
            e.avisoAntes = aviso10
            e.enViaje = v.viaje ?? false; if e.amigos != (v.gym ?? []) { e.amigos = v.gym ?? [] }
            e.aplicar(rutina, descanso: desc, sig: v.sig.map { ($0.id, $0.i) }, pend: v.pend)
            enCurso = e
            ruta = NavigationPath()
            WKInterfaceDevice.current().play(.start)
            if pulsoActivo && !salud.activa { salud.empezar(configuracion(v.fases?.clase)) }
        }
    }
}
