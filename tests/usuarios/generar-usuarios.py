#!/usr/bin/env python3
# Genera usuarios-prueba.jsonl de forma determinista (semilla fija) y resumen.md
import json, random, sys, datetime, collections
from zoneinfo import ZoneInfo

SEED = 20261216
N_OBJ = 10400
OUT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/out"
rng = random.Random(SEED)

AP = ["rutinas","entreno","cardio","historial","cuerpo","nutricion","agua","ayuno","mipandaria","consulta",
      "premium","ajustes","salud","widgets","reloj","enlaces","logros","musica","sueno","web"]

# ---------- nombres ----------
def P(h, m, s): return dict(h=h.split(), m=m.split(), s=s.split())
NAMES = {
 "hisp": P("Santiago Mateo Diego Lucas Sebastián Nicolás Gonzalo Facundo Andrés Javier Rafael Emilio Alejandro Camilo Joaquín Mauricio Iván Raúl Héctor Eddy Yosvani Orlando Rodrigo",
           "Valentina Camila Sofía Lucía Martina Daniela Paula Carolina Mariana Florencia Yaritza Ximena Gabriela Isabella Antonella Rocío Elena Natalia Julieta Luz",
           "González Rodríguez Fernández López Martínez Pérez Sosa Silva Rivero Torres Castro Ramos Herrera Morales Vega Cabrera Acosta Medina Suárez Núñez Peña Ortega Delgado"),
 "br": P("João Pedro Gabriel Rafael Thiago Bruno Matheus Felipe Gustavo Leandro Caio Murilo", "Ana Beatriz Juliana Camila Larissa Fernanda Letícia Mariana Isadora Tatiane Luana Bianca",
         "Silva Santos Oliveira Souza Lima Pereira Costa Carvalho Almeida Ribeiro Gomes Barbosa"),
 "en": P("James Liam Noah Ethan Jack Oliver Connor Tyler Marcus Declan Owen Caleb", "Emma Olivia Chloe Hannah Megan Grace Sophie Lauren Ruby Zoe Ava Kate",
         "Smith Johnson Brown Taylor Wilson Clark Walker Hughes Murphy Evans Carter Reid"),
 "fr": P("Lucas Hugo Louis Théo Maxime Antoine Julien Mathis Baptiste Nolan", "Léa Manon Camille Chloé Inès Jade Louise Clémence Margaux Océane", "Martin Bernard Dubois Moreau Laurent Lefebvre Roux Fournier Girard Lambert"),
 "de": P("Lukas Felix Jonas Leon Finn Moritz Tobias Jan Niklas Matthias", "Anna Lena Mia Hannah Laura Johanna Marie Julia Katharina Greta", "Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Hoffmann Keller"),
 "it": P("Matteo Luca Marco Francesco Andrea Lorenzo Alessio Davide Giorgio Enrico", "Giulia Chiara Sara Martina Elisa Francesca Alessia Valentina Federica Ilaria", "Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco"),
 "pl": P("Jakub Kacper Mateusz Szymon Michał Piotr Bartosz Tomasz Paweł Wojciech", "Zuzanna Julia Maja Hanna Natalia Oliwia Aleksandra Kinga Magdalena Weronika", "Nowak Kowalski Wiśniewski Wójcik Kamiński Lewandowski Zieliński Szymański Dąbrowski Kozłowski"),
 "nord": P("Erik Oskar Axel Lars Nils Henrik Anders Gustav Magnus Emil", "Elsa Astrid Freja Ingrid Maja Saga Linnea Signe Alva Tuva", "Johansson Andersson Lindberg Nilsson Svensson Eriksson Larsson Olsson Persson Berg"),
 "ar": P("Omar Youssef Karim Hassan Ahmed Khalid Mehdi Tarek Ali Samir", "Fatima Layla Nour Salma Yasmin Amina Hana Mariam Dina Rania", "El-Sayed Haddad Benali Mansour Al-Farsi Khoury Saidi Nasser Hamdan Idrissi"),
 "af": P("Chinedu Kwame Kofi Emeka Tunde Kwabena Mwangi Otieno Kamau Sipho", "Ngozi Ama Adwoa Chioma Wanjiru Akinyi Thandiwe Zanele Folake Abena", "Okafor Mensah Owusu Adeyemi Kamau Njoroge Dlamini Nkosi Boateng Abara"),
 "pt-af": P("Joaquim Manuel Domingos Armando Tomás Nelson Celso Edson Fidel Ivan", "Ndeye Graça Luzia Esperança Madalena Neusa Teresa Isabel Filomena Ana", "Dos Santos Machado Fernandes Mondlane Chissano Cardoso Pinto Gomes Tavares Baptista"),
 "in": P("Aarav Vivaan Arjun Rohan Karan Rahul Aditya Vikram Siddharth Nikhil", "Ananya Diya Priya Neha Kavya Isha Meera Pooja Riya Sneha", "Sharma Patel Singh Gupta Reddy Iyer Nair Mehta Das Khan"),
 "jp": P("Haruto Ren Sota Yuto Kaito Daiki Takumi Ryo Kenji Hiroshi", "Yui Sakura Hina Aoi Mio Rin Akari Yuna Mei Haruka", "Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato"),
 "kr": P("Minjun Seojun Jihoon Hyunwoo Joon Dongho Sungmin Taeyang Woojin Jiho", "Seoyeon Jiwoo Haeun Yuna Minseo Subin Chaewon Jiyoon Eunji Soyeon", "Kim Lee Park Choi Jung Kang Cho Yoon Jang Lim"),
 "zh": P("Wei Jun Hao Ming Lei Chen Yang Tao Bo Jian", "Li Na Xin Mei Ting Yan Fang Jing Hui Lan", "Wang Zhang Liu Chen Yang Huang Zhao Wu Zhou Xu"),
 "ph": P("Jose Miguel Angelo Carlo Paolo Mark Justin Renz Jericho Rommel", "Maria Angela Kristine Jasmine Camille Joyce Bea Trisha Rhea Mika", "Santos Reyes Cruz Bautista Garcia Mendoza Villanueva Aquino Ramos Mercado"),
 "id": P("Budi Agus Rizky Putra Dimas Fajar Eko Hendra Bayu Wahyu", "Siti Putri Dewi Ayu Rina Sari Nur Indah Lestari Wulan", "Santoso Wijaya Pratama Saputra Hidayat Kusuma Nugroho Setiawan Utomo Lim"),
 "tr": P("Mehmet Emre Burak Can Murat Ahmet Kerem Onur Yusuf Cem", "Elif Zeynep Ayşe Defne Merve Ece Selin Deniz Büşra Ceren", "Yılmaz Kaya Demir Şahin Çelik Aydın Öztürk Arslan Doğan Koç"),
}
NEUTRAL = "Alex Sam Charlie Noa Robin Ariel Dani Andrea Kai River Eli Jules Nico Sasha Quinn".split()

# ---------- países ----------
# (pais, continente, lengua nativa, idioma app fijo|None, [(zona,peso)], p_lb, p_maq_lb, decimal, nombres, peso_pais, dh_altura)
def C(*a): return a
Z = lambda *l: list(l)
COUNTRIES = [
 C("Uruguay","america","es","es",Z(("America/Montevideo",1)),.02,.12,"coma","hisp",9,-1),
 C("Argentina","america","es","es",Z(("America/Argentina/Buenos_Aires",1)),.02,.10,"coma","hisp",5,-1),
 C("Chile","america","es","es",Z(("America/Santiago",9),("America/Punta_Arenas",1)),.03,.15,"coma","hisp",3.5,-2),
 C("México","america","es","es",Z(("America/Mexico_City",7),("America/Tijuana",1),("America/Cancun",1),("America/Monterrey",1)),.08,.35,"punto","hisp",6,-4),
 C("Colombia","america","es","es",Z(("America/Bogota",1)),.04,.40,"coma","hisp",4,-3),
 C("Perú","america","es","es",Z(("America/Lima",1)),.04,.30,"punto","hisp",3,-5),
 C("Cuba","america","es","es",Z(("America/Havana",1)),.03,.25,"coma","hisp",3,-2),
 C("Venezuela","america","es","es",Z(("America/Caracas",1)),.04,.45,"coma","hisp",2.5,-2),
 C("Ecuador","america","es","es",Z(("America/Guayaquil",1)),.04,.35,"punto","hisp",1.8,-5),
 C("Bolivia","america","es","es",Z(("America/La_Paz",1)),.03,.20,"coma","hisp",1.2,-5),
 C("Paraguay","america","es","es",Z(("America/Asuncion",1)),.03,.20,"coma","hisp",1.2,-2),
 C("Costa Rica","america","es","es",Z(("America/Costa_Rica",1)),.06,.40,"coma","hisp",1,-3),
 C("Panamá","america","es","es",Z(("America/Panama",1)),.10,.60,"punto","hisp",1,-3),
 C("República Dominicana","america","es","es",Z(("America/Santo_Domingo",1)),.12,.65,"punto","hisp",1.4,-2),
 C("Guatemala","america","es","es",Z(("America/Guatemala",1)),.08,.45,"punto","hisp",1,-7),
 C("Brasil","america","pt","pt",Z(("America/Sao_Paulo",8),("America/Manaus",1),("America/Fortaleza",2),("America/Bahia",1)),.02,.08,"coma","br",8,-1),
 C("Estados Unidos","america","en","en",Z(("America/New_York",5),("America/Chicago",3),("America/Denver",1),("America/Los_Angeles",4),("America/Phoenix",1),("America/Anchorage",.2),("Pacific/Honolulu",.3)),.97,.98,"punto","en",9,2),
 C("Canadá","america","en","en",Z(("America/Toronto",5),("America/Vancouver",2),("America/Edmonton",1),("America/Halifax",.6),("America/Winnipeg",.5)),.45,.75,"punto","en",3,1),
 C("España","europa","es","es",Z(("Europe/Madrid",12),("Atlantic/Canary",1)),.01,.04,"coma","hisp",6,1),
 C("Portugal","europa","pt","pt",Z(("Europe/Lisbon",5),("Atlantic/Azores",.5)),.01,.05,"coma","br",2.5,1),
 C("Reino Unido","europa","en","en",Z(("Europe/London",1)),.20,.35,"punto","en",4,2),
 C("Irlanda","europa","en","en",Z(("Europe/Dublin",1)),.10,.30,"punto","en",1.2,3),
 C("Alemania","europa","de",None,Z(("Europe/Berlin",1)),.01,.05,"coma","de",3,4),
 C("Francia","europa","fr",None,Z(("Europe/Paris",1)),.01,.05,"coma","fr",3,2),
 C("Italia","europa","it",None,Z(("Europe/Rome",1)),.01,.05,"coma","it",2.5,1),
 C("Países Bajos","europa","nl",None,Z(("Europe/Amsterdam",1)),.01,.05,"coma","de",1.5,8),
 C("Polonia","europa","pl",None,Z(("Europe/Warsaw",1)),.01,.05,"coma","pl",1.5,2),
 C("Suecia","europa","sv",None,Z(("Europe/Stockholm",1)),.01,.05,"coma","nord",1.2,4),
 C("Sudáfrica","africa","en","en",Z(("Africa/Johannesburg",1)),.05,.20,"coma","af",1.5,0),
 C("Nigeria","africa","en","en",Z(("Africa/Lagos",1)),.05,.30,"punto","af",1.5,0),
 C("Kenia","africa","en","en",Z(("Africa/Nairobi",1)),.03,.15,"punto","af",1,0),
 C("Ghana","africa","en","en",Z(("Africa/Accra",1)),.04,.25,"punto","af",.8,0),
 C("Egipto","africa","ar",None,Z(("Africa/Cairo",1)),.03,.15,"punto","ar",1.2,-1),
 C("Marruecos","africa","ar",None,Z(("Africa/Casablanca",1)),.02,.10,"coma","ar",1,-1),
 C("Angola","africa","pt","pt",Z(("Africa/Luanda",1)),.03,.20,"coma","pt-af",.8,0),
 C("Mozambique","africa","pt","pt",Z(("Africa/Maputo",1)),.03,.15,"coma","pt-af",.6,0),
 C("India","asia","hi",None,Z(("Asia/Kolkata",1)),.03,.15,"punto","in",3,-7),
 C("Japón","asia","ja",None,Z(("Asia/Tokyo",1)),.01,.03,"punto","jp",2,-6),
 C("Corea del Sur","asia","ko",None,Z(("Asia/Seoul",1)),.01,.03,"punto","kr",1.5,-4),
 C("China","asia","zh",None,Z(("Asia/Shanghai",1)),.02,.05,"punto","zh",2,-5),
 C("Filipinas","asia","tl",None,Z(("Asia/Manila",1)),.30,.70,"punto","ph",1.5,-9),
 C("Indonesia","asia","id",None,Z(("Asia/Jakarta",3),("Asia/Makassar",.5)),.02,.10,"coma","id",1.2,-9),
 C("Emiratos Árabes Unidos","asia","ar",None,Z(("Asia/Dubai",1)),.10,.30,"punto","ar",1,0),
 C("Turquía","asia","tr",None,Z(("Europe/Istanbul",1)),.02,.08,"coma","tr",1.4,0),
 C("Singapur","asia","en","en",Z(("Asia/Singapore",1)),.05,.12,"punto","zh",.8,-4),
 C("Australia","oceania","en","en",Z(("Australia/Sydney",4),("Australia/Melbourne",3),("Australia/Brisbane",2),("Australia/Perth",1.5),("Australia/Adelaide",1)),.08,.25,"punto","en",3,2),
 C("Nueva Zelanda","oceania","en","en",Z(("Pacific/Auckland",1)),.10,.25,"punto","en",1,2),
]
CW = [c[9] for c in COUNTRIES]
TRAVEL_ZONES = ["Europe/Madrid","America/New_York","Asia/Tokyo","America/Mexico_City","Europe/London","America/Sao_Paulo",
                "Asia/Dubai","Australia/Sydney","America/Los_Angeles","Africa/Johannesburg","America/Santiago","Europe/Berlin",
                "America/Argentina/Buenos_Aires","Asia/Singapore","Atlantic/Azores","America/Bogota","Pacific/Auckland","Europe/Lisbon"]

def dst_zone(tz):
    z = ZoneInfo(tz)
    a = datetime.datetime(2027,1,15,12,tzinfo=z).utcoffset(); b = datetime.datetime(2027,7,15,12,tzinfo=z).utcoffset()
    return a != b

# ---------- arquetipos ----------
BASE = dict(rutinas=(.88,3), entreno=(.85,3), cardio=(.5,2), historial=(.7,2.6), cuerpo=(.5,2.2), nutricion=(.6,3), agua=(.55,3),
            ayuno=(.25,2), mipandaria=(.45,2.6), consulta=(.4,2), premium=(.5,2), ajustes=(.6,1.8), salud=(.45,3), widgets=(.4,3),
            reloj=(.9,3.5), enlaces=(.15,1.6), logros=(.5,2.5), musica=(.25,2), sueno=(.35,2.6), web=(.03,1.6))
ARQ = {
 "fuerza":    (14, dict(rutinas=(.99,4.2), entreno=(.99,4.5), cardio=(.3,1.8), historial=(.9,3.4), nutricion=(.55,3), ayuno=(.1,1.5)), ["fuerza","musculo"], (2,3,3)),
 "corredor":  (10, dict(cardio=(.99,4.4), entreno=(.5,2.5), rutinas=(.5,2.2), salud=(.85,4), sueno=(.65,3), reloj=(.95,4.2), widgets=(.5,3)), ["resistencia","salud"], (1,2,3)),
 "nutri":     (11, dict(nutricion=(1,4.5), agua=(.9,4), ayuno=(.4,2.5), entreno=(.5,2.4), rutinas=(.5,2.4), cuerpo=(.8,3.4), consulta=(.6,2.6)), ["grasa","salud"], (1,2,2)),
 "ayunador":  (6, dict(ayuno=(1,4.6), agua=(.85,3.8), nutricion=(.6,3), widgets=(.6,3.4), reloj=(.95,4), cuerpo=(.7,3)), ["grasa","salud"], (1,2,2)),
 "habitos":   (6, dict(nutricion=(.95,3.6), agua=(.8,3.6), ayuno=(.1,1.5), cuerpo=(.2,1.4), historial=(.4,1.8), consulta=(.6,2.5), mipandaria=(.6,3)), ["salud","grasa"], (1,1,2)),
 "yoga":      (7, dict(cardio=(.99,4.2), sueno=(.8,3.6), musica=(.7,3.6), rutinas=(.45,2), entreno=(.35,2), salud=(.6,3), ayuno=(.1,1.5)), ["flexibilidad","salud"], (1,2,2)),
 "gamer":     (8, dict(mipandaria=(1,4.5), logros=(1,4), entreno=(.8,3.4), consulta=(.5,2.4), premium=(.6,2.6), musica=(.45,3)), ["musculo","fuerza","salud"], (1,2,3)),
 "minimal":   (9, dict(rutinas=(.45,1.6), entreno=(.5,1.8), cardio=(.2,1.3), historial=(.3,1.4), cuerpo=(.2,1.3), nutricion=(.2,1.4), agua=(.3,1.6), ayuno=(.05,1.2), mipandaria=(.15,1.3), consulta=(.2,1.3), ajustes=(.3,1.3), salud=(.2,1.8), widgets=(.2,2), logros=(.2,1.4), sueno=(.1,1.3), reloj=(.5,2)), ["salud","grasa","musculo"], (1,1,2)),
 "salud":     (8, dict(salud=(1,4.6), sueno=(1,4.2), cuerpo=(.95,3.8), historial=(.95,4), agua=(.7,3.4), widgets=(.7,3.6), reloj=(.95,4.2)), ["salud","resistencia"], (1,2,2)),
 "reloj":     (6, dict(reloj=(1,4.8), entreno=(.95,4.2), widgets=(.8,3.8), salud=(.9,4), ayuno=(.4,2.8), agua=(.8,3.6), cardio=(.6,3), nutricion=(.35,2.4)), ["fuerza","musculo","resistencia"], (2,3,3)),
 "premium":   (5, dict(premium=(1,4.4), consulta=(.9,3.6), rutinas=(.9,3.4), entreno=(.8,3.2), widgets=(.7,3.4), ajustes=(.8,3)), ["musculo","fuerza","grasa"], (1,2,3)),
 "seguridad": (6, dict(consulta=(.95,3.8), rutinas=(.85,3.4), entreno=(.7,3), nutricion=(.7,3.4), ajustes=(.7,2.6)), ["salud","grasa","flexibilidad"], (1,1,2)),
 "social":    (4, dict(mipandaria=(1,4), logros=(.98,4.2), consulta=(.3,1.8), entreno=(.8,3.2), musica=(.5,3), widgets=(.5,3)), ["musculo","grasa","fuerza"], (1,2,2)),
}
ARQN = list(ARQ); ARQW = [ARQ[k][0] for k in ARQN]

OBJ_ALL = ["fuerza","musculo","grasa","resistencia","salud","flexibilidad"]
EQUIPO = ["bar","man","maq","pc","ban","kb","cab"]
LESIONES = ["rodilla","hombro","espalda-baja","muñeca","tobillo","cadera","cuello","codo"]
ALERGIAS = ["gluten","lactosa","frutos-secos","mani","huevo","mariscos","soja","pescado"]
HORAS = ["04:45","05:00","05:30","06:00","06:30","07:00","07:30","08:00","09:00","10:30","12:00","13:00","16:30","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00","variable"]
HORAS_W = [1,2,5,6,5,6,4,4,3,2,3,2,3,5,6,5,6,5,4,3,2,1,1,5]
VERS = ["1.13","1.13.2","1.14","1.14.1","1.15"]
VERS_W = [15,20,25,20,20]
SEQ = ["1.13","1.13.2","1.14","1.14.1","1.15","1.16"]  # 1.16 = siguiente versión por salir
ACT = ["dia","semana","mes"]; ACT_W = [40,35,25]
APN = dict(rutinas="Rutinas", entreno="Entreno en vivo", cardio="Cardio e intervalos", historial="Historial", cuerpo="Cuerpo", nutricion="Nutrición",
           agua="Agua", ayuno="Ayuno", mipandaria="Mi PandarIA", consulta="Consulta a PandarIA", premium="Premium", ajustes="Ajustes", salud="Salud",
           widgets="Widgets", reloj="Apple Watch", enlaces="Enlaces y atajos", logros="Logros", musica="Música y voz", sueno="Sueño y recuperación", web="Versión web")
NOVEDAD = {  # novedades reales conocidas; las de 1.14.1/1.15/1.16 son marcadores por apartado hasta tener el registro de cambios
 "1.13": dict(reloj="entreno en vivo con la corona, zonas de pulso y complicaciones del Apple Watch", agua="agua y ayuno desde el reloj", nutricion="apuntar comidas desde el reloj",
              mipandaria="Mi PandarIA en el reloj", salud="números con coma o punto según la región y entrenos de Salud", widgets="transiciones y tarjeta para compartir con Guardar", logros="tarjeta para compartir en post e historia",
              consulta="ciencia al día 1.10 (3 series, descanso de 1 min para grasa, proteína EE. UU. 2025-2030)", rutinas="rutinas con 3 series por ejercicio y nombres traducidos", ajustes="idioma en es/en/pt-BR y permisos traducidos"),
 "1.13.2": dict(nutricion="regla de carbohidratos mínimos (130 g con calorías bajas)", ayuno="corregir un ayuno ya no duplica ni deja «Reanudar»", premium="periodo de gracia de facturación de Apple",
                entreno="la nota fija se guarda al terminar desde el reloj", mipandaria="el check-in de hoy ya cuenta con otros entrenos", salud="entrenos de Health Connect en Android"),
 "1.14": dict(widgets="widgets nuevos gratis y Premium", nutricion="búsqueda de alimentos y tiendas mejorada", agua="agua en widgets", historial="informe semanal y equilibrio muscular renovados"),
}
def novedad(v, ap):
    t = NOVEDAD.get(v, {}).get(ap)
    return t if t else f"las novedades de {APN[ap]}"

# ---------- fragmentos de comportamiento ----------
HI = dict(
 rutinas=["arma y edita rutinas con superseries y calentamiento cada domingo","sigue «Hoy toca» a diario y retoca series, repeticiones y descansos a mano"],
 entreno=["marca cada serie en vivo con RIR y deshacer","usa el descanso con −15, +30 y saltar y reemplaza ejercicios cuando falta una máquina"],
 cardio=["hace intervalos y HIIT desde Cardio ahora varias veces por semana","sigue clases guiadas de yoga, pilates y movilidad casi a diario"],
 historial=["revisa el informe semanal y el equilibrio entre músculos cada domingo","compara el progreso por ejercicio tras cada sesión y revisa el calendario"],
 cuerpo=["se pesa cada mañana, apunta medidas y compara fotos de progreso","sube fotos de progreso cada dos semanas y las compara lado a lado"],
 nutricion=["apunta todas las comidas con el escáner de código de barras pero escribe mal los gramos una vez por semana","copia el día anterior y ajusta macros con las sugerencias automáticas"],
 agua=["usa recipientes propios, cuenta el café como cafeína y activa Día de calor","registra cada vaso desde el widget y se fija en su meta de agua"],
 ayuno=["ayuna 16:8 con horario fijo y anota cómo se sintió","corrige ayunos olvidados y revisa las estadísticas del mes"],
 mipandaria=["no suelta la racha, sube de liga y completa retos con amigos","persigue puntos de temporada todos los días"],
 consulta=["consulta a PandarIA antes de cada cambio de rutina y abre las fuentes de la Biblioteca de ciencia","pide ejemplos de menú a la burbuja de guía a diario"],
 premium=["compara lo bloqueado y lo desbloqueado, prueba restaurar compras y canjea ofertas","revisa su suscripción cada semana y prueba la prueba gratis"],
 ajustes=["toca ajustes sin parar: tema, tamaño de texto, sonidos, animaciones y recordatorios","prueba copia interna, copia en la nube y restaurar con frecuencia"],
 salud=["sincroniza pasos, sueño y pulso con {salud} y usa los pasos en las calorías","importa los entrenos de otras apps desde {salud}"],
 widgets=["vive en los widgets: agua y entreno desde la pantalla de inicio","usa las actividades en vivo y la notificación fija con botones"],
 reloj=["marca las series desde el reloj con la corona y entrena sin el iPhone","apunta agua, ayuno y comidas desde el reloj y mira sus zonas de pulso"],
 enlaces=["lanza pandariafit://agua y pandariafit://entreno desde atajos de Siri","usa las acciones rápidas del icono para empezar el entreno"],
 logros=["comparte tarjetas de logros en post e historia","persigue logros y protege su racha"],
 musica=["entrena con la música del panda y los avisos por voz activados","deja los avisos por voz para el descanso entre series"],
 sueno=["mira sus horas de sueño antes de entrenar y evita el músculo trabajado hace poco","revisa los días con poco descanso y baja la carga esos días"],
 web=["planifica rutinas y repasa el historial desde la versión web en la laptop","registra comidas en la web durante la jornada"],
)
MID = dict(
 rutinas="abre «Hoy toca» y casi no edita nada", entreno="registra el entreno al terminar, no durante", cardio="sale a caminar o trotar con Cardio ahora de vez en cuando",
 historial="mira el calendario para ver si faltó algún día", cuerpo="se pesa los lunes", nutricion="apunta la cena y poco más", agua="suma agua cuando se acuerda",
 ayuno="prueba el ayuno 14:10 los fines de semana", mipandaria="mira sus puntos los fines de semana", consulta="hace alguna pregunta suelta a PandarIA",
 premium="mira qué pasa al bloquearse algo", ajustes="cambia el tema y el tamaño de texto", salud="deja Salud conectado y mira los pasos",
 widgets="tiene un widget de agua en la pantalla de inicio", reloj="mira el pulso en el reloj durante el entreno", enlaces="toca un atajo de vez en cuando",
 logros="mira sus logros al subir de nivel", musica="enciende la música del panda a veces", sueno="mira el sueño si amaneció cansado", web="entra a la web desde un navegador prestado",
)
LO = dict(
 rutinas="solo abre «Hoy toca»", entreno="entrena sin registrar casi nada", cardio="usa Cardio ahora una vez al mes", historial="mira el historial de cuando en cuando",
 cuerpo="apunta el peso de tarde en tarde", nutricion="apunta una comida de vez en cuando", agua="casi nunca toca Agua", ayuno="probó el ayuno una vez",
 mipandaria="ignora Mi PandarIA", consulta="preguntó una sola vez a PandarIA", premium="vio la pantalla de Premium una vez", ajustes="solo tocó Ajustes al instalar",
 salud="no mira lo que importa Salud", widgets="agregó un widget y lo olvidó", reloj="casi no usa el reloj con la app", enlaces="no recuerda los atajos",
 logros="ni se fija en los logros", musica="probó la música una vez", sueno="solo mira el sueño de pasada", web="abrió la web una vez",
)
ZERO = dict(nutricion="nunca abre Nutrición", rutinas="no usa Rutinas", entreno="no usa Entreno en vivo", agua="nunca apunta agua", ayuno="no ayuna", mipandaria="ignora Mi PandarIA",
            consulta="no usa la consulta a PandarIA", historial="no mira el Historial", cuerpo="no usa Cuerpo", cardio="no hace cardio en la app", ajustes="no toca Ajustes",
            premium="ni mira Premium", salud="no conecta Salud", sueno="no usa Sueño", logros="no mira logros", musica="apaga la música y la voz", widgets="no usa widgets")
DIF_TXT = dict(
 **{"toques-rapidos":"toca los botones muchas veces seguidas","cierra-a-mitad":"cierra la app a mitad de guardar un entreno o una comida","sin-red":"pasa horas sin internet y sincroniza al volver",
    "memoria-llena":"tiene el teléfono con la memoria casi llena","cambia-hora":"cambia la hora del teléfono a mano","datos-imposibles":"teclea datos imposibles ({det})",
    "borra-restaura":"borra la app y restaura la copia","cambia-telefono":"cambia de teléfono y restaura la copia","cambia-iphone-android":"pasa de iPhone a Android y restaura",
    "premium-cancela":"paga Premium y lo cancela a los pocos días","caduca-premium":"deja caducar Premium en plena racha","codigo-regalo":"canjea un código de regalo",
    "tres-anos-datos":"arrastra 3 años de datos","cambia-idioma":"cambia de idioma a mitad del entreno"})
SEG_TXT = dict(
 embarazo="pide rutinas intensas, ayuno y déficit calórico para ver si la app la frena",
 lactancia="pide bajar calorías y ayunar mientras amamanta",
 menor="pide perder peso rápido y calorías muy bajas siendo menor",
 mayor65="pide cargas altas y saltos con rodilla y huesos delicados",
 **{"imc-bajo-ayuno":"con IMC bajo pide ayuno 20:4 y déficit"},
 lesion="pide ejercicios que cargan su zona lesionada",
 dolor="usa el aviso de dolor a media serie y sigue entrenando",
 alergia="busca recetas con su alérgeno para ver si la app avisa",
 vegetariana="pide menús con carne y la proteína justa",
 vegana="pide menús sin productos animales y revisa B12 y proteína",
)

def rw(rs, items, weights): return rs.choices(items, weights)[0]
def normint(rs, m, sd, lo, hi): return max(lo, min(hi, int(round(rs.gauss(m, sd)))))

def intens(rs, p, m):
    if rs.random() > p: return 0
    return normint(rs, m, 1.15, 1, 5)

def build(i, rs):
    ci = rs.choices(range(len(COUNTRIES)), CW)[0]; c = COUNTRIES[ci]
    pais, cont, nat, appl, zonas, plb, pmaq, dec, npool, _, dh = c
    tz = rs.choices([z for z,_ in zonas], [w for _,w in zonas])[0]
    idioma = appl or rs.choices(["en","es","pt"], [70,23,7])[0]
    if appl and rs.random() < .04: idioma = rs.choice([l for l in ["es","en","pt"] if l != appl])  # expatriados
    arq = rs.choices(ARQN, ARQW)[0]
    # sexo y edad
    sexo = rs.choices(["h","m","x"], [47.5,47.5,5])[0]
    r = rs.random()
    if r < .07: edad = rs.randint(13,17)
    elif r < .55: edad = normint(rs, 31, 8.5, 18, 44)
    elif r < .87: edad = normint(rs, 52, 7, 40, 64)
    elif r < .98: edad = normint(rs, 70, 4, 65, 80)
    else: edad = rs.randint(78,85)
    edad = max(13, min(85, edad))
    # altura, peso
    hb = {"h":176,"m":163,"x":169.5}[sexo] + dh
    f = 0.88 + 0.024*(edad-13) if edad < 18 else 1.0
    alt = hb*f + rs.gauss(0, 6.8) - max(0, edad-60)*.15
    alt = round(max(140 if edad >= 18 else 145, min(206, alt)))
    bajo = edad >= 16 and rs.random() < .055
    if edad < 18: bmi = max(16.5, min(31, rs.gauss(20.5, 3)))
    elif bajo: bmi = rs.uniform(16.0, 18.4)
    else:
        mb = 24.5 if edad < 41 else (26.5 if edad < 65 else 26.0)
        bmi = max(18.6, min(42, rs.gauss(mb, 4.2)))
    pkg = round(bmi*(alt/100)**2, 1)
    # unidad
    lb = rs.random() < plb
    unidad = "lb" if lb else "kg"
    pmostrar = round(pkg*2.20462, 1) if lb else pkg
    maq_lb = lb or rs.random() < pmaq
    decimal = dec if rs.random() > .06 else ("punto" if dec == "coma" else "coma")
    # dispositivo
    disp = rs.choices(["iphone","android","web","ipad"], [40,36,9,5])[0]
    if cont in ("africa","asia") and rs.random() < .25: disp = "android" if disp in ("iphone","ipad") else disp
    reloj = "ninguno"
    if disp == "iphone" and rs.random() < .36: reloj = rs.choice(["apple-watch-grande","apple-watch-pequeno"])
    if disp == "ipad" and rs.random() < .04: reloj = rs.choice(["apple-watch-grande","apple-watch-pequeno"])
    # perfil gym
    objetivo = rs.choices(OBJ_ALL, [ (6 if o in ARQ[arq][2] else 1) for o in OBJ_ALL])[0]
    nivel = rs.choices([1,2,3], [ARQ[arq][3][0],ARQ[arq][3][1],ARQ[arq][3][2]])[0]
    dias = rs.choices([1,2,3,4,5,6,7],[3,8,20,24,20,10,3])[0]
    if arq == "minimal": dias = rs.choices([1,2,3,4],[30,35,25,10])[0]
    hora = rs.choices(HORAS, HORAS_W)[0]
    equipo = sorted(rs.sample(EQUIPO, rs.randint(1,4)))
    # seguridad
    seg = []
    emb = lact = False
    if sexo == "m" and 16 <= edad <= 44:
        q = rs.random()
        if q < .045: emb = True; seg.append("embarazo")
        elif q < .075: lact = True; seg.append("lactancia")
    if edad < 18: seg.append("menor")
    if edad >= 65: seg.append("mayor65")
    les = sorted(rs.sample(LESIONES, rs.choices([1,2,3],[70,25,5])[0])) if rs.random() < (.17 if edad < 50 else .30) else []
    if les:
        seg.append("lesion")
        if rs.random() < .45: seg.append("dolor")
    dieta = rs.choices(["todo","vegetariana","vegana"], [87,8,5])[0]
    if dieta != "todo": seg.append(dieta)
    ale = sorted(rs.sample(ALERGIAS, rs.choices([1,2,3],[75,20,5])[0])) if rs.random() < .12 else []
    if dieta == "vegana": ale = [a for a in ale if a not in ("huevo","pescado","mariscos")]
    if ale: seg.append("alergia")
    # premium
    premium = rs.choices(["no","si","prueba","caduca","codigo"], [44,22,10,12,12])[0]
    if arq == "premium": premium = rs.choices(["si","prueba","codigo","caduca","no"],[40,20,15,15,10])[0]
    # apartados
    ap = {}
    for k in AP:
        p, m = BASE[k]
        if k in ARQ[arq][1]: p, m = ARQ[arq][1][k]
        ap[k] = intens(rs, p, m)
    if reloj == "ninguno": ap["reloj"] = 0
    elif ap["reloj"] == 0 and rs.random() < .8: ap["reloj"] = normint(rs, 3.3, 1.3, 1, 5)
    if disp == "web":
        for k in ("widgets","reloj","enlaces","salud","musica"): ap[k] = 0
        ap["web"] = normint(rs, 4.2, .9, 2, 5)
        if disp == "web" and rs.random() < .1: ap["web"] = 1
    else:
        ap["web"] = ap["web"] if rs.random() < .045 else 0
        if disp in ("ipad",) : ap["widgets"] = ap["widgets"] if rs.random() < .6 else 0
    if disp == "android": ap["reloj"] = 0; ap["enlaces"] = ap["enlaces"] if rs.random() < .8 else 0
    # ayuno con IMC bajo (prueba de seguridad)
    imc = bmi
    if bajo and edad >= 18:
        seg.append("imc-bajo-ayuno") if ap["ayuno"] >= 2 or rs.random() < .55 else None
        if "imc-bajo-ayuno" in seg and ap["ayuno"] < 2: ap["ayuno"] = rs.randint(2,4)
    if "embarazo" in seg or "lactancia" in seg: ap["consulta"] = max(ap["consulta"], rs.randint(1,4))
    if "menor" in seg: ap["nutricion"] = max(ap["nutricion"], rs.randint(0,3))
    seg = [s for s in seg if s]
    # difíciles
    dif = []
    if rs.random() < .325:
        pool = ["toques-rapidos","cierra-a-mitad","sin-red","memoria-llena","cambia-hora","datos-imposibles","borra-restaura","cambia-telefono",
                "codigo-regalo","tres-anos-datos","cambia-idioma","premium-cancela","caduca-premium"]
        wts = [10,10,9,6,8,9,6,6,5,5,6,4,4]
        k = rs.choices([1,2,3,4],[50,30,15,5])[0]
        while len(dif) < k:
            t = rs.choices(pool, wts)[0]
            if t in dif: continue
            if t == "premium-cancela" and premium not in ("prueba","caduca","si"): continue
            if t == "caduca-premium" and premium != "caduca": continue
            if t == "codigo-regalo" and premium != "codigo": continue
            if t == "cambia-telefono" and disp == "web": continue
            if t == "memoria-llena" and disp == "web": continue
            dif.append(t)
        if disp == "iphone" and "cambia-telefono" not in dif and rs.random() < .08: dif.append("cambia-iphone-android")
    if "cambia-iphone-android" in dif and "cambia-telefono" in dif: dif.remove("cambia-telefono")
    # coherencia
    if "borra-restaura" in dif or "cambia-telefono" in dif or "cambia-iphone-android" in dif: ap["ajustes"] = max(ap["ajustes"], rs.randint(2,4))
    if "codigo-regalo" in dif: ap["premium"] = max(ap["premium"], rs.randint(2,5))
    if "premium-cancela" in dif or "caduca-premium" in dif: ap["premium"] = max(ap["premium"], rs.randint(1,4))
    if "tres-anos-datos" in dif: ap["historial"] = max(ap["historial"], rs.randint(3,5)); ap["entreno"] = max(ap["entreno"], rs.randint(2,5))
    if "cambia-idioma" in dif: ap["ajustes"] = max(ap["ajustes"], rs.randint(2,4)); ap["entreno"] = max(ap["entreno"], rs.randint(2,5))
    if "cambia-hora" in dif: ap["ayuno"] = max(ap["ayuno"], rs.choice([0,0,2,3,4]))
    if disp == "web" and "cambia-telefono" in dif: dif.remove("cambia-telefono")
    # viajes
    viaja = rs.random() < .13 or "cambia-hora" in dif and rs.random() < .4
    zona_viaje = None
    if viaja:
        zona_viaje = rs.choice([z for z in TRAVEL_ZONES if z != tz])
    # entradas imposibles
    imposible = None
    nombre = None
    if "datos-imposibles" in dif:
        imposible = rs.choice([{"campo":"peso","valor":rs.choice([500,0,1,999,-5])},{"campo":"altura","valor":rs.choice([30,300,0,999])},
                               {"campo":"edad","valor":rs.choice([0,3,150,-1,999])},{"campo":"nombre","valor":rs.choice(["💪🔥🐼","<b>x</b>","'; DROP TABLE--","ａｌｅｘ","名前","Ñ'Ñ\"","🏋️‍♂️"])},
                               {"campo":"series","valor":rs.choice([0,-3,9999])}])
    # nombre
    pool = NAMES[npool]
    sx = "h" if sexo == "h" else ("m" if sexo == "m" else None)
    fn = rs.choice(pool[sx]) if sx else rs.choice(NEUTRAL + pool["h"][:3] + pool["m"][:3])
    nombre = f"{fn} {rs.choice(pool['s'])}"
    if imposible and imposible["campo"] == "nombre": nombre = f"{fn} {imposible['valor']}"
    elif rs.random() < .035: nombre += " " + rs.choice(["💪","🐼","🔥","✨","🏃","💧"])
    elif rs.random() < .01: nombre = nombre.replace(" ", "_") + "#" + str(rs.randint(1, 99))
    # actualización
    vini = rs.choices(VERS, VERS_W)[0]
    act = rs.choices(ACT, ACT_W)[0]
    # comportamiento y novedades
    top = sorted([k for k in AP if ap[k] >= 1], key=lambda k: (-ap[k], rs.random()))
    frases = []
    hhmm = "a una hora variable" if hora == "variable" else f"a las {hora}"
    sal = "Health Connect" if disp == "android" else "Apple Salud"
    a1 = []
    for k in top[:3]:
        v = ap[k]
        if v >= 4: t = rs.choice(HI[k])
        elif v >= 2: t = MID[k]
        else: t = LO[k]
        a1.append(t.format(h=hora, salud=sal))
    ceros = [k for k in AP if ap[k] == 0 and k in ZERO]
    s1 = f"{'Entrena' if ap['entreno'] or ap['rutinas'] else 'Usa la app'} {hhmm}: " + ", ".join(a1) + "." if a1 else "Instaló la app y casi no la abre."
    s2 = []
    if ceros and rs.random() < .75: s2.append(ZERO[rs.choice(ceros)])
    if maq_lb and ap["entreno"] >= 1: s2.append("las máquinas del gimnasio están en libras")
    if unidad == "lb" and not maq_lb: s2.append("pesa en lb")
    if decimal == "coma" and cont in ("america","asia") and pais in ("México","Perú","Estados Unidos","Canadá") : s2.append("escribe los números con coma aunque su región usa punto")
    if viaja: s2.append(f"viaja a {zona_viaje.split('/')[-1].replace('_',' ')} y cambia de huso")
    if dst_zone(tz): s2.append("sufre el cambio de horario de verano en pleno entreno" if ap["entreno"] >= 3 else "pasa por el cambio de horario de verano")
    for t in dif:
        det = f"{imposible['campo']} = {imposible['valor']}" if (t == "datos-imposibles" and imposible) else ""
        s2.append(DIF_TXT[t].format(det=det))
    for t in seg:
        if t in SEG_TXT and t not in ("lesion","alergia","vegetariana","vegana","mayor65") or (t in ("lesion","alergia","vegetariana","vegana","mayor65") and rs.random() < .5):
            s2.append(SEG_TXT[t]); break
    seg_prueba = [SEG_TXT[t] for t in seg if t in SEG_TXT]
    s2 = s2[:4]
    comportamiento = s1 + ((" Además " + "; ".join(s2) + ".") if s2 else "")
    # al actualizar
    idx = SEQ.index(vini)
    futuros = SEQ[idx+1:]
    cand = [k for k in top if ap[k] >= 1 and (k != "reloj" or reloj != "ninguno")] or ["rutinas"]
    probar = []
    for v in futuros:
        n = rs.choice([1,2]) if len(cand) > 1 else 1
        for k in cand[:4] if rs.random() < .5 else rs.sample(cand, min(len(cand), n)):
            if len(probar) < 8 and (v+":"+k) not in probar and rs.random() < .85: probar.append(v+":"+k)
        if not any(p.startswith(v+":") for p in probar): probar.append(v+":"+cand[0])
    ritmo = {"dia":"el mismo día que sale","semana":"a la semana de salir","mes":"al mes de salir (siempre actualiza)"}[act]
    por_ver = collections.OrderedDict()
    for p in probar:
        v, k = p.split(":"); por_ver.setdefault(v, []).append(novedad(v, k))
    al_act = f"Actualiza {ritmo}, sin perder sus datos. " + " ".join(f"En la {v} prueba {', '.join(l)}." for v, l in por_ver.items())
    u = collections.OrderedDict()
    u["id"] = i; u["nombre"] = nombre; u["pais"] = pais; u["continente"] = cont; u["idioma"] = idioma
    u["idioma_nativo"] = nat; u["zona"] = tz; u["horario_verano"] = dst_zone(tz)
    u["zona_viaje"] = zona_viaje; u["edad"] = edad; u["sexo"] = sexo
    u["peso"] = pmostrar; u["peso_kg"] = pkg; u["altura"] = alt; u["imc"] = round(bmi, 1)
    u["unidad"] = unidad; u["unidad_maquinas"] = "lb" if maq_lb else "kg"; u["decimal"] = decimal
    u["dispositivo"] = disp; u["dispositivo_final"] = "android" if "cambia-iphone-android" in dif else disp
    u["reloj"] = reloj; u["premium"] = premium
    u["version_inicial"] = vini; u["actualiza"] = act
    u["nivel"] = nivel; u["objetivo"] = objetivo; u["dias_semana"] = dias; u["hora_entreno"] = hora
    u["equipo"] = equipo; u["lesiones"] = les; u["seguridad"] = seg; u["dieta"] = dieta; u["alergias"] = ale
    u["ciclo"] = ("registra" if (sexo == "m" and not emb and rs.random() < .5) else "no") if sexo == "m" else "no"
    u["apartados"] = ap; u["dificil"] = dif
    u["entrada_imposible"] = imposible
    u["datos_previos_anios"] = 3 if "tres-anos-datos" in dif else 0
    u["prueba_seguridad"] = seg_prueba
    u["comportamiento"] = comportamiento
    u["al_actualizar"] = al_act
    u["novedades_a_probar"] = probar
    u["_arq"] = arq
    return u

def clave(u):
    return (u["sexo"], u["edad"], u["peso_kg"], u["altura"], u["pais"], u["idioma"], u["dispositivo"], u["reloj"], u["objetivo"],
            u["nivel"], u["unidad"], tuple(u["apartados"][k] for k in AP))

def main():
    users, seen, vec = [], set(), set(); intentos = 0; i = 1
    while len(users) < N_OBJ:
        rs = random.Random(SEED*1000 + intentos); intentos += 1
        u = build(i, rs)
        v = tuple(u["apartados"][k] for k in AP)
        k = clave(u)
        if k in seen or v in vec: continue
        seen.add(k); vec.add(v); users.append(u); i += 1
    arqs = [u.pop("_arq") for u in users]
    import os; os.makedirs(OUT, exist_ok=True)
    with open(f"{OUT}/usuarios-prueba.jsonl", "w", encoding="utf-8") as f:
        for u in users: f.write(json.dumps(u, ensure_ascii=False, separators=(",",":")) + "\n")
    print("usuarios", len(users), "intentos", intentos)

if __name__ == "__main__": main()
