import Foundation
import UIKit
import AVFoundation
import Capacitor

// PandarIA Fit · 2.0 · Lector de códigos de barras del iPhone hecho con la cámara de Apple (AVFoundation).
// Sustituye a ML Kit de Google en iPhone: la imagen se lee en el teléfono y no sale ningún dato técnico a Google.
// Contesta como el complemento de Android: { barcodes: [ { rawValue } ] }. Errores: «canceled» y «camera permission denied».
@objc(PFScanPlugin)
public class PFScanPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PFScanPlugin"
    public let jsName = "PFScan"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "scan", returnType: CAPPluginReturnPromise)
    ]
    private var abierto = false

    @objc func scan(_ call: CAPPluginCall) {
        let qr = (call.getArray("formats") ?? []).contains { $0 as? String == "QR_CODE" }   // 28 dic: añadir un amigo de «En el gym»
        let titulo = call.getString("titulo") ?? "", cerrar = call.getString("cerrar") ?? "Cerrar"
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized:
            DispatchQueue.main.async { self.abrir(call, titulo, cerrar, qr) }
        case .notDetermined:
            AVCaptureDevice.requestAccess(for: .video) { si in
                DispatchQueue.main.async { if si { self.abrir(call, titulo, cerrar, qr) } else { call.reject("camera permission denied") } }
            }
        default:
            call.reject("camera permission denied")
        }
    }

    private func abrir(_ call: CAPPluginCall, _ titulo: String, _ cerrar: String, _ qr: Bool) {
        guard !abierto else { call.reject("canceled"); return }
        guard let base = bridge?.viewController else { call.reject("no view"); return }
        let v = PFScanController()
        v.titulo = titulo; v.qr = qr
        v.cerrar = cerrar
        v.modalPresentationStyle = .fullScreen
        v.alTerminar = { [weak self] codigo, fallo in
            self?.abierto = false
            if let c = codigo { call.resolve(["barcodes": [["rawValue": c]]]) } else { call.reject(fallo ?? "canceled") }
        }
        abierto = true
        (base.presentedViewController ?? base).present(v, animated: true)
    }
}

final class PFScanController: UIViewController, AVCaptureMetadataOutputObjectsDelegate {
    var titulo = "", qr = false
    var cerrar = "Cerrar"
    var alTerminar: ((String?, String?) -> Void)?
    private let sesion = AVCaptureSession()
    private let cola = DispatchQueue(label: "pandaria.scan")
    private var vista: AVCaptureVideoPreviewLayer?
    private var listo = false

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        guard let cam = camara(), let entrada = try? AVCaptureDeviceInput(device: cam), sesion.canAddInput(entrada) else { return fallar() }
        sesion.beginConfiguration()
        sesion.addInput(entrada)
        let salida = AVCaptureMetadataOutput()
        guard sesion.canAddOutput(salida) else { sesion.commitConfiguration(); return fallar() }
        sesion.addOutput(salida)
        salida.setMetadataObjectsDelegate(self, queue: .main)
        let quiero: [AVMetadataObject.ObjectType] = qr ? [.qr] : [.ean13, .ean8, .upce]
        salida.metadataObjectTypes = quiero.filter { salida.availableMetadataObjectTypes.contains($0) }
        sesion.commitConfiguration()
        let p = AVCaptureVideoPreviewLayer(session: sesion)
        p.videoGravity = .resizeAspectFill
        view.layer.addSublayer(p)
        vista = p
        pintar()
        cola.async { [sesion] in sesion.startRunning() }
    }

    // con varias lentes, la que enfoca de cerca (un código se mira a un palmo)
    private func camara() -> AVCaptureDevice? {
        let tipos: [AVCaptureDevice.DeviceType] = [.builtInTripleCamera, .builtInDualWideCamera, .builtInWideAngleCamera]
        return AVCaptureDevice.DiscoverySession(deviceTypes: tipos, mediaType: .video, position: .back).devices.first ?? AVCaptureDevice.default(for: .video)
    }

    private func fallar() { DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) { self.terminar(nil, "camera not available") } }   // cuando ya terminó de abrirse

    private func pintar() {
        let marco = UIView()
        marco.layer.borderColor = UIColor(red: 1, green: 0.478, blue: 0.102, alpha: 1).cgColor
        marco.layer.borderWidth = 3
        marco.layer.cornerRadius = 18
        marco.isUserInteractionEnabled = false
        let texto = UILabel()
        texto.text = titulo
        texto.textColor = .white
        texto.font = .preferredFont(forTextStyle: .headline)
        texto.adjustsFontForContentSizeCategory = true
        texto.numberOfLines = 0
        texto.textAlignment = .center
        let boton = UIButton(type: .system)
        boton.setTitle(cerrar, for: .normal)
        boton.setTitleColor(.white, for: .normal)
        boton.titleLabel?.font = .preferredFont(forTextStyle: .headline)
        boton.backgroundColor = UIColor(white: 0, alpha: 0.6)
        boton.layer.cornerRadius = 24
        boton.addTarget(self, action: #selector(salir), for: .touchUpInside)
        for v in [marco, texto, boton] { v.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(v) }
        let ancho = marco.widthAnchor.constraint(equalTo: view.widthAnchor, multiplier: 0.8)
        ancho.priority = .defaultHigh
        NSLayoutConstraint.activate([
            marco.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            marco.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            ancho,
            marco.widthAnchor.constraint(lessThanOrEqualToConstant: 420),
            marco.heightAnchor.constraint(equalTo: marco.widthAnchor, multiplier: qr ? 1 : 0.55),
            texto.bottomAnchor.constraint(equalTo: marco.topAnchor, constant: -20),
            texto.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor, constant: 24),
            texto.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor, constant: -24),
            boton.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            boton.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -28),
            boton.heightAnchor.constraint(greaterThanOrEqualToConstant: 48),
            boton.widthAnchor.constraint(greaterThanOrEqualToConstant: 160)
        ])
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        vista?.frame = view.bounds
        // iPad y iPhone girados: la imagen acompaña a la pantalla
        if let c = vista?.connection, c.isVideoOrientationSupported {
            switch view.window?.windowScene?.interfaceOrientation {
            case .landscapeLeft: c.videoOrientation = .landscapeLeft
            case .landscapeRight: c.videoOrientation = .landscapeRight
            case .portraitUpsideDown: c.videoOrientation = .portraitUpsideDown
            default: c.videoOrientation = .portrait
            }
        }
    }

    func metadataOutput(_ output: AVCaptureMetadataOutput, didOutput metadataObjects: [AVMetadataObject], from connection: AVCaptureConnection) {
        guard !listo, let o = metadataObjects.first as? AVMetadataMachineReadableCodeObject, var c = o.stringValue, !c.isEmpty else { return }
        // Apple da un UPC-A de 12 números como EAN-13 con un 0 delante; ML Kit daba los 12. Se deja igual para encontrar los productos ya guardados.
        if o.type == .ean13, c.count == 13, c.hasPrefix("0") { c.removeFirst() }
        UINotificationFeedbackGenerator().notificationOccurred(.success)
        terminar(c, nil)
    }

    @objc private func salir() { terminar(nil, "canceled") }

    private func terminar(_ codigo: String?, _ fallo: String?) {
        guard !listo else { return }
        listo = true
        cola.async { [sesion] in if sesion.isRunning { sesion.stopRunning() } }
        let fin = alTerminar
        alTerminar = nil
        if presentingViewController != nil { dismiss(animated: true) { fin?(codigo, fallo) } } else { fin?(codigo, fallo) }
    }
}
