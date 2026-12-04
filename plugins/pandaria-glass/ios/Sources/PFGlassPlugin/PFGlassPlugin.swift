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
        CAPPluginMethod(name: "setBar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setBarVisible", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "alert", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "actions", returnType: CAPPluginReturnPromise)
    ]

    private var barHost: UIView?
    private var barStack: UIStackView?
    private var barIds: [String] = []
    private var barVisible = false
    private let barHeight: CGFloat = 62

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
        call.resolve(["glass": glassOK(), "os": UIDevice.current.systemVersion, "barHeight": barHeight])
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
        fx.contentView.addSubview(stack)

        root.addSubview(host)
        let g = root.safeAreaLayoutGuide
        let width = host.widthAnchor.constraint(equalTo: root.widthAnchor, constant: -24)
        width.priority = .defaultHigh
        NSLayoutConstraint.activate([
            host.centerXAnchor.constraint(equalTo: root.centerXAnchor),
            host.bottomAnchor.constraint(equalTo: g.bottomAnchor, constant: -2),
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
        return true
    }

    private func makeButton(id: String, title: String, symbol: String, on: Bool, dot: Bool, accent: UIColor) -> UIButton {
        var cfg = UIButton.Configuration.plain()
        let weight: UIImage.SymbolWeight = on ? .semibold : .regular
        cfg.image = UIImage(systemName: symbol, withConfiguration: UIImage.SymbolConfiguration(pointSize: 19, weight: weight))
        cfg.imagePlacement = .top
        cfg.imagePadding = 3
        cfg.contentInsets = NSDirectionalEdgeInsets(top: 4, leading: 2, bottom: 2, trailing: 2)
        var t = AttributedString(title)
        t.font = UIFont.systemFont(ofSize: 10.5, weight: on ? .semibold : .medium)
        cfg.attributedTitle = t
        cfg.titleLineBreakMode = .byTruncatingTail
        cfg.baseForegroundColor = on ? accent : UIColor.label.withAlphaComponent(0.72)
        let b = UIButton(configuration: cfg)
        b.accessibilityIdentifier = "pfTab-" + id
        b.accessibilityLabel = title
        b.accessibilityTraits = on ? [.button, .selected] : [.button]
        if on {
            let pill = UIView()
            pill.isUserInteractionEnabled = false
            pill.backgroundColor = accent.withAlphaComponent(0.16)
            pill.layer.cornerRadius = 25
            pill.layer.cornerCurve = .continuous
            pill.translatesAutoresizingMaskIntoConstraints = false
            b.insertSubview(pill, at: 0)
            NSLayoutConstraint.activate([
                pill.centerXAnchor.constraint(equalTo: b.centerXAnchor),
                pill.centerYAnchor.constraint(equalTo: b.centerYAnchor),
                pill.heightAnchor.constraint(equalToConstant: 50),
                pill.widthAnchor.constraint(equalTo: b.widthAnchor, constant: -4)
            ])
        }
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
            UISelectionFeedbackGenerator().selectionChanged()
            self?.notifyListeners("barTap", data: ["id": id])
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
            stack.arrangedSubviews.forEach { $0.removeFromSuperview() }
            self.barIds = []
            for it in items {
                guard let id = it["id"] as? String else { continue }
                let title = (it["title"] as? String) ?? id
                let symbol = (it["symbol"] as? String) ?? "circle"
                let dot = (it["dot"] as? Bool) ?? false
                stack.addArrangedSubview(self.makeButton(id: id, title: title, symbol: symbol, on: id == selected, dot: dot, accent: accent))
                self.barIds.append(id)
            }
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

    @objc func setBarVisible(_ call: CAPPluginCall) {
        let v = call.getBool("visible") ?? true
        DispatchQueue.main.async {
            self.applyVisible(v && !self.barIds.isEmpty, animated: call.getBool("animated") ?? true)
            call.resolve(["shown": self.barVisible])
        }
    }

    // ---------- Avisos y menús nativos ----------

    private func presenter() -> UIViewController? {
        var vc = bridge?.viewController
        while let p = vc?.presentedViewController { vc = p }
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
                    call.resolve(["index": i])
                })
            }
            if ac.actions.isEmpty {
                ac.addAction(UIAlertAction(title: "OK", style: .cancel) { _ in call.resolve(["index": 0]) })
            }
            if style == .actionSheet, let pop = ac.popoverPresentationController {
                pop.sourceView = vc.view
                pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.midY, width: 0, height: 0)
                pop.permittedArrowDirections = []
            }
            vc.present(ac, animated: true)
        }
    }
}
