import Foundation
import UIKit
import Capacitor

// PandarIA Fit · Liquid Glass nativo (iOS 26 o posterior)
// - Barra de pestañas flotante hecha con el material de vidrio real de Apple (UIGlassEffect), encima de la vista web.
// - Avisos y menús nativos (UIAlertController), que en iOS 26 salen con Liquid Glass.
// En iOS anteriores, info() devuelve glass=false y la app sigue con su barra y sus ventanas HTML de siempre.
@objc(PFGlassPlugin)
public class PFGlassPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PFGlassPlugin"
    public let jsName = "PFGlass"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "info", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "icono", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setBar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setBarVisible", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "alert", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "actions", returnType: CAPPluginReturnPromise),
        // solo para la prueba visual automática (simulador): tocar y deslizar por la barra y contestar avisos sin dedo
        CAPPluginMethod(name: "debugTap", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "debugDrag", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "debugAnswer", returnType: CAPPluginReturnPromise)
    ]

    private var barHost: UIView?
    private var barStack: UIStackView?
    private var barIds: [String] = []
    private var barButtons: [UIButton] = []
    private var barTitles: [String] = []
    private var barPill: UIView?
    private var barAccent: UIColor = .systemOrange
    // 2.0 · con 6 pestañas (Mi PandarIA, Rutinas, Nutrición, Agua, Ayuno y Más) la letra es algo menor para que «Mi PandarIA» no salga cortado
    private var barFont: CGFloat = 10.5
    private var barPad: CGFloat = 2
    private var selIndex = -1
    private var dragIndex = -1
    private var barVisible = false
    private var barSig = ""
    private var pendingAlert: (UIAlertController, CAPPluginCall)?
    private let barHeight: CGFloat = 56

    private func glassOK() -> Bool {
        if #available(iOS 26.0, *) { return true }
        return false
    }

    private func hexColor(_ hex: String?, _ fallback: UIColor) -> UIColor {
        guard var h = hex?.trimmingCharacters(in: .whitespaces), h.hasPrefix("#") else { return fallback }
        h.removeFirst()
        guard h.count == 6, let v = UInt32(h, radix: 16) else { return fallback }
        return UIColor(red: CGFloat((v >> 16) & 0xff) / 255, green: CGFloat((v >> 8) & 0xff) / 255, blue: CGFloat(v & 0xff) / 255, alpha: 1)
    }

    @objc func info(_ call: CAPPluginCall) {
        // 1.13: región y separador decimal del teléfono (Ajustes › General › Idioma y región), para mostrar y escribir números como el iPhone
        call.resolve(["glass": glassOK(), "os": UIDevice.current.systemVersion, "barHeight": barHeight,
                      "region": (Locale.current as NSLocale).countryCode ?? "", "decimal": Locale.current.decimalSeparator ?? ""])
    }

    // 2.0 · icono de la app según la categoría (fundador, profesional o los dos) y el idioma; nil = el básico.
    // iOS enseña su propio aviso al cambiarlo (no se puede quitar): solo se llama cuando cambia.
    @objc func icono(_ call: CAPPluginCall) {
        let n = call.getString("nombre")
        let nombre: String? = (n == nil || n == "" || n == "basico") ? nil : n
        DispatchQueue.main.async {
            let app = UIApplication.shared
            guard app.supportsAlternateIcons else { call.resolve(["ok": false, "motivo": "sin iconos alternativos"]); return }
            if app.alternateIconName == nombre { call.resolve(["ok": true, "igual": true]); return }
            guard app.applicationState == .active else { call.resolve(["ok": false, "motivo": "en segundo plano"]); return }
            app.setAlternateIconName(nombre) { err in
                call.resolve(err == nil ? ["ok": true] : ["ok": false, "motivo": err!.localizedDescription])
            }
        }
    }

    // ---------- Barra de pestañas ----------

    private func ensureBar() -> Bool {
        if barHost != nil { return true }
        guard glassOK(), let root = bridge?.viewController?.view else { return false }
        let host = UIView()
        host.translatesAutoresizingMaskIntoConstraints = false
        host.backgroundColor = .clear
        host.alpha = 0
        host.isHidden = true
        host.layer.shadowColor = UIColor.black.cgColor
        host.layer.shadowOpacity = 0.25
        host.layer.shadowRadius = 18
        host.layer.shadowOffset = CGSize(width: 0, height: 6)
        host.accessibilityIdentifier = "pfGlassBar"

        let fx = UIVisualEffectView()
        if #available(iOS 26.0, *) {
            let g = UIGlassEffect()
            g.isInteractive = true
            fx.effect = g
        }
        fx.translatesAutoresizingMaskIntoConstraints = false
        fx.layer.cornerRadius = barHeight / 2
        fx.layer.cornerCurve = .continuous
        fx.clipsToBounds = true
        host.addSubview(fx)

        let stack = UIStackView()
        stack.axis = .horizontal
        stack.distribution = .fillEqually
        stack.alignment = .fill
        stack.spacing = 0
        stack.translatesAutoresizingMaskIntoConstraints = false
        let pill = UIView()
        pill.isUserInteractionEnabled = false
        pill.layer.cornerRadius = (56 - 8) / 2
        pill.layer.cornerCurve = .continuous
        pill.alpha = 0
        fx.contentView.addSubview(pill)
        fx.contentView.addSubview(stack)
        // deslizar el dedo por la barra: el resaltado sigue al dedo y al soltar se abre esa sección
        let pan = UIPanGestureRecognizer(target: self, action: #selector(barPan(_:)))
        pan.maximumNumberOfTouches = 1
        host.addGestureRecognizer(pan)

        root.addSubview(host)
        let g = root.safeAreaLayoutGuide
        // 1.13 · como la barra de WhatsApp/Apple: 20 pt a cada lado y metida hacia la raya de inicio (≈20 pt del borde).
        // En iPhone con botón de inicio (sin zona segura abajo) se queda siempre a 8 pt del borde.
        let width = host.widthAnchor.constraint(equalTo: root.widthAnchor, constant: -40)
        width.priority = .defaultHigh
        let abajo = host.bottomAnchor.constraint(equalTo: g.bottomAnchor, constant: 13)
        abajo.priority = .defaultHigh
        NSLayoutConstraint.activate([
            host.centerXAnchor.constraint(equalTo: root.centerXAnchor),
            abajo,
            host.bottomAnchor.constraint(lessThanOrEqualTo: root.bottomAnchor, constant: -8),
            host.heightAnchor.constraint(equalToConstant: barHeight),
            width,
            host.widthAnchor.constraint(lessThanOrEqualToConstant: 520),
            fx.leadingAnchor.constraint(equalTo: host.leadingAnchor),
            fx.trailingAnchor.constraint(equalTo: host.trailingAnchor),
            fx.topAnchor.constraint(equalTo: host.topAnchor),
            fx.bottomAnchor.constraint(equalTo: host.bottomAnchor),
            stack.leadingAnchor.constraint(equalTo: fx.contentView.leadingAnchor, constant: 6),
            stack.trailingAnchor.constraint(equalTo: fx.contentView.trailingAnchor, constant: -6),
            stack.topAnchor.constraint(equalTo: fx.contentView.topAnchor, constant: 4),
            stack.bottomAnchor.constraint(equalTo: fx.contentView.bottomAnchor, constant: -4)
        ])
        barHost = host
        barStack = stack
        barPill = pill
        return true
    }

    private func makeButton(id: String, title: String, symbol: String, on: Bool, dot: Bool, accent: UIColor) -> UIButton {
        var cfg = UIButton.Configuration.plain()
        let weight: UIImage.SymbolWeight = on ? .semibold : .regular
        cfg.image = UIImage(systemName: symbol, withConfiguration: UIImage.SymbolConfiguration(pointSize: 19, weight: weight))
        cfg.imagePlacement = .top
        cfg.imagePadding = 3
        cfg.contentInsets = NSDirectionalEdgeInsets(top: 4, leading: barPad, bottom: 2, trailing: barPad)
        var t = AttributedString(title)
        t.font = UIFont.systemFont(ofSize: barFont, weight: on ? .semibold : .medium)
        cfg.attributedTitle = t
        cfg.titleLineBreakMode = .byTruncatingTail
        cfg.baseForegroundColor = on ? accent : UIColor.label.withAlphaComponent(0.72)
        let b = UIButton(configuration: cfg)
        b.accessibilityIdentifier = "pfTab-" + id
        b.accessibilityLabel = title
        b.accessibilityTraits = on ? [.button, .selected] : [.button]
        if dot {
            let d = UIView()
            d.isUserInteractionEnabled = false
            d.backgroundColor = accent
            d.layer.cornerRadius = 4
            d.translatesAutoresizingMaskIntoConstraints = false
            b.addSubview(d)
            NSLayoutConstraint.activate([
                d.widthAnchor.constraint(equalToConstant: 8),
                d.heightAnchor.constraint(equalToConstant: 8),
                d.topAnchor.constraint(equalTo: b.topAnchor, constant: 6),
                d.centerXAnchor.constraint(equalTo: b.centerXAnchor, constant: 14)
            ])
        }
        b.addAction(UIAction { [weak self] _ in
            guard let self = self, let i = self.barIds.firstIndex(of: id) else { return }
            UISelectionFeedbackGenerator().selectionChanged()
            self.choose(i)
        }, for: .touchUpInside)
        return b
    }

    // items: [{id, title, symbol, dot}], selected: id, accent: "#rrggbb", visible: Bool
    @objc func setBar(_ call: CAPPluginCall) {
        let items = call.getArray("items", JSObject.self) ?? []
        let selected = call.getString("selected") ?? ""
        let accentHex = call.getString("accent")
        let visible = call.getBool("visible") ?? true
        DispatchQueue.main.async {
            guard self.ensureBar(), let stack = self.barStack else { call.resolve(["shown": false]); return }
            let accent = self.hexColor(accentHex, UIColor.systemOrange)
            // mismas pestañas (textos, símbolos, avisos y color): no se rehace la barra, solo se mueve el resaltado
            let sig = items.map { it -> String in
                let a = (it["id"] as? String) ?? "", b = (it["title"] as? String) ?? "", c = (it["symbol"] as? String) ?? ""
                return a + "|" + b + "|" + c + "|" + (((it["dot"] as? Bool) ?? false) ? "1" : "0")
            }.joined(separator: ";") + "#" + (accentHex ?? "")
            if sig == self.barSig && !self.barButtons.isEmpty {
                let i = self.barIds.firstIndex(of: selected) ?? -1
                if self.dragIndex < 0 {
                    let cambia = i != self.selIndex
                    self.selIndex = i
                    self.tint(i)
                    self.barHost?.layoutIfNeeded()
                    self.movePill(to: i, animated: cambia, grow: false)
                }
                self.applyVisible(visible, animated: true)
                call.resolve(["shown": self.barVisible, "height": self.barHeight])
                return
            }
            self.barSig = sig
            stack.arrangedSubviews.forEach { $0.removeFromSuperview() }
            self.barIds = []
            self.barButtons = []
            self.barTitles = []
            self.barAccent = accent
            self.dragIndex = -1
            let seis = items.count > 5
            self.barFont = seis ? (UIScreen.main.bounds.width < 390 ? 9 : 9.5) : 10.5
            self.barPad = seis ? 0 : 2
            for it in items {
                guard let id = it["id"] as? String else { continue }
                let title = (it["title"] as? String) ?? id
                let symbol = (it["symbol"] as? String) ?? "circle"
                let dot = (it["dot"] as? Bool) ?? false
                let b = self.makeButton(id: id, title: title, symbol: symbol, on: id == selected, dot: dot, accent: accent)
                stack.addArrangedSubview(b)
                self.barIds.append(id)
                self.barButtons.append(b)
                self.barTitles.append(title)
            }
            self.selIndex = self.barIds.firstIndex(of: selected) ?? -1
            self.barPill?.backgroundColor = accent.withAlphaComponent(0.16)
            self.barHost?.layoutIfNeeded()
            self.movePill(to: self.selIndex, animated: false, grow: false)
            self.applyVisible(visible && !self.barIds.isEmpty, animated: true)
            call.resolve(["shown": self.barVisible, "height": self.barHeight])
        }
    }

    private func applyVisible(_ v: Bool, animated: Bool) {
        guard let host = barHost else { return }
        if let root = host.superview { root.bringSubviewToFront(host) }
        if v == barVisible && host.isHidden == !v { return }
        barVisible = v
        if v { host.isHidden = false }
        let change = {
            host.alpha = v ? 1 : 0
            host.transform = v ? .identity : CGAffineTransform(translationX: 0, y: 24)
        }
        if animated {
            UIView.animate(withDuration: 0.28, delay: 0, usingSpringWithDamping: 0.86, initialSpringVelocity: 0, options: [.beginFromCurrentState, .allowUserInteraction], animations: change) { _ in
                if !self.barVisible { host.isHidden = true }
            }
        } else {
            change()
            host.isHidden = !v
        }
    }

    // ---------- Resaltado y deslizar el dedo ----------

    private func tint(_ index: Int) {
        for (i, b) in barButtons.enumerated() {
            guard var c = b.configuration else { continue }
            let on = i == index
            c.baseForegroundColor = on ? barAccent : UIColor.label.withAlphaComponent(0.72)
            if i < barTitles.count {
                var t = AttributedString(barTitles[i])
                t.font = UIFont.systemFont(ofSize: barFont, weight: on ? .semibold : .medium)
                c.attributedTitle = t
            }
            b.configuration = c
            b.accessibilityTraits = on ? [.button, .selected] : [.button]
        }
    }

    private func movePill(to index: Int, animated: Bool, grow: Bool) {
        guard let pill = barPill, let stack = barStack, let content = pill.superview else { return }
        guard index >= 0, index < barButtons.count else { pill.alpha = 0; return }
        stack.layoutIfNeeded()
        let f = stack.convert(barButtons[index].frame, to: content).insetBy(dx: 2, dy: 0)
        let target = CGRect(x: f.minX, y: (content.bounds.height - 50) / 2, width: f.width, height: 50)
        let change = {
            pill.transform = .identity
            pill.frame = target
            pill.alpha = 1
            if grow { pill.transform = CGAffineTransform(scaleX: 1.08, y: 1.08) }
        }
        if animated {
            UIView.animate(withDuration: 0.32, delay: 0, usingSpringWithDamping: 0.78, initialSpringVelocity: 0.4, options: [.beginFromCurrentState, .allowUserInteraction], animations: change)
        } else { change() }
    }

    private func indexAt(_ x: CGFloat) -> Int {
        guard let stack = barStack, !barButtons.isEmpty else { return -1 }
        let p = stack.convert(CGPoint(x: x, y: 0), from: barHost)
        let w = stack.bounds.width / CGFloat(barButtons.count)
        guard w > 0 else { return -1 }
        return max(0, min(barButtons.count - 1, Int(floor(p.x / w))))
    }

    private func choose(_ i: Int) {
        guard i >= 0, i < barIds.count else { return }
        selIndex = i
        tint(i)
        movePill(to: i, animated: true, grow: false)
        notifyListeners("barTap", data: ["id": barIds[i]])
    }

    @objc private func barPan(_ g: UIPanGestureRecognizer) {
        guard let host = barHost, !barButtons.isEmpty else { return }
        let pt = g.location(in: host)
        let i = indexAt(pt.x)
        switch g.state {
        case .began:
            dragIndex = i
            UISelectionFeedbackGenerator().selectionChanged()
            tint(i)
            movePill(to: i, animated: true, grow: true)
        case .changed:
            if i != dragIndex && i >= 0 {
                dragIndex = i
                UISelectionFeedbackGenerator().selectionChanged()
                tint(i)
                movePill(to: i, animated: true, grow: true)
            }
        case .ended:
            // al soltar dentro de la barra (o cerca, hasta 60 puntos por encima o por debajo) se abre esa sección
            let dentro = pt.y > -60 && pt.y < host.bounds.height + 60
            if dentro && dragIndex >= 0 { choose(dragIndex) } else { tint(selIndex); movePill(to: selIndex, animated: true, grow: false) }
            dragIndex = -1
        default:
            tint(selIndex)
            movePill(to: selIndex, animated: true, grow: false)
            dragIndex = -1
        }
    }

    @objc func setBarVisible(_ call: CAPPluginCall) {
        let v = call.getBool("visible") ?? true
        DispatchQueue.main.async {
            self.applyVisible(v && !self.barIds.isEmpty, animated: call.getBool("animated") ?? true)
            call.resolve(["shown": self.barVisible])
        }
    }

    // ---------- Avisos y menús nativos ----------

    private func presenter() -> UIViewController? {
        // la vista de más arriba que no se esté cerrando (si un aviso se está yendo, no se puede presentar encima de él)
        var vc = bridge?.viewController
        while let p = vc?.presentedViewController, !p.isBeingDismissed { vc = p }
        return vc
    }

    // title, message, buttons: [{title, style: "default"|"cancel"|"destructive"}] → {index}
    @objc func alert(_ call: CAPPluginCall) {
        present(call, style: .alert)
    }

    // title, message, buttons → {index} (hoja de acciones desde abajo; en iPad, aviso centrado)
    @objc func actions(_ call: CAPPluginCall) {
        // En iPad la hoja sale como globo y se puede cerrar tocando fuera sin elegir: allí se usa un aviso centrado
        present(call, style: UIDevice.current.userInterfaceIdiom == .pad ? .alert : .actionSheet)
    }

    private func present(_ call: CAPPluginCall, style: UIAlertController.Style) {
        let title = call.getString("title")
        let message = call.getString("message")
        let buttons = call.getArray("buttons", JSObject.self) ?? []
        DispatchQueue.main.async {
            guard let vc = self.presenter() else { call.reject("sin vista"); return }
            let ac = UIAlertController(title: (title?.isEmpty ?? true) ? nil : title, message: (message?.isEmpty ?? true) ? nil : message, preferredStyle: style)
            var answered = false
            for (i, b) in buttons.enumerated() {
                let s: UIAlertAction.Style
                switch (b["style"] as? String) ?? "default" {
                case "cancel": s = .cancel
                case "destructive": s = .destructive
                default: s = .default
                }
                ac.addAction(UIAlertAction(title: (b["title"] as? String) ?? "OK", style: s) { _ in
                    if answered { return }
                    answered = true
                    self.pendingAlert = nil
                    call.resolve(["index": i])
                })
            }
            if ac.actions.isEmpty {
                ac.addAction(UIAlertAction(title: "OK", style: .cancel) { _ in call.resolve(["index": 0]) })
            }
            if style == .actionSheet, let pop = ac.popoverPresentationController {
                // 1.13 · el menú sale pegado al botón que lo abrió (la app manda su posición en «ancla»); sin ancla, en el centro
                if let a = call.getObject("ancla"), let x = a["x"] as? Double, let y = a["y"] as? Double,
                   let w = a["w"] as? Double, let h = a["h"] as? Double, let web = self.bridge?.webView {
                    pop.sourceView = web
                    pop.sourceRect = CGRect(x: x, y: y, width: max(w, 1), height: max(h, 1))
                    pop.permittedArrowDirections = [.up, .down]
                } else {
                    pop.sourceView = vc.view
                    pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.midY, width: 0, height: 0)
                    pop.permittedArrowDirections = []
                }
            }
            self.pendingAlert = (ac, call)
            self.show(ac, call: call, from: vc, tries: 0)
        }
    }

    // Si iOS no lo muestra (otro aviso todavía cerrándose), se reintenta; si sigue sin salir, se rechaza y la app
    // usa su propio aviso, así nunca se queda una pregunta sin mostrar
    private func show(_ ac: UIAlertController, call: CAPPluginCall, from vc: UIViewController, tries: Int) {
        if vc.presentedViewController == nil || vc.presentedViewController?.isBeingDismissed == true {
            vc.present(ac, animated: true)
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) {
            if ac.presentingViewController != nil || self.pendingAlert?.0 !== ac { return }
            if tries < 4, let v = self.presenter(), v !== ac {
                self.show(ac, call: call, from: v, tries: tries + 1)
            } else {
                self.pendingAlert = nil
                call.reject("no se pudo mostrar")
            }
        }
    }

    // ---------- Prueba visual automática ----------

    @objc func debugTap(_ call: CAPPluginCall) {
        let i = call.getInt("index") ?? 0
        DispatchQueue.main.async { UISelectionFeedbackGenerator().selectionChanged(); self.choose(i); call.resolve() }
    }

    // Recorre la barra como un dedo: de «from» a «to», una pestaña cada «step» segundos; al final suelta (abre) o cancela
    @objc func debugDrag(_ call: CAPPluginCall) {
        let from = call.getInt("from") ?? 0, to = call.getInt("to") ?? 0
        let release = call.getBool("release") ?? true, step = call.getDouble("step") ?? 0.45
        DispatchQueue.main.async {
            guard !self.barButtons.isEmpty else { call.resolve(); return }
            let dir = to >= from ? 1 : -1
            var seq: [Int] = []
            var i = from
            while true { seq.append(i); if i == to { break }; i += dir }
            for (k, idx) in seq.enumerated() {
                DispatchQueue.main.asyncAfter(deadline: .now() + step * Double(k)) {
                    self.dragIndex = idx
                    UISelectionFeedbackGenerator().selectionChanged()
                    self.tint(idx)
                    self.movePill(to: idx, animated: true, grow: true)
                }
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + step * Double(seq.count) + 0.2) {
                if release { self.choose(self.dragIndex) } else { self.tint(self.selIndex); self.movePill(to: self.selIndex, animated: true, grow: false) }
                self.dragIndex = -1
                call.resolve()
            }
        }
    }

    @objc func debugAnswer(_ call: CAPPluginCall) {
        let i = call.getInt("index") ?? 0
        DispatchQueue.main.async {
            guard let p = self.pendingAlert else { call.resolve(["answered": false]); return }
            let ac = p.0, pending = p.1
            self.pendingAlert = nil
            ac.dismiss(animated: true) { pending.resolve(["index": i]); call.resolve(["answered": true]) }
        }
    }
}
