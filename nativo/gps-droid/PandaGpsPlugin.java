package com.pandaria.fit;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.location.LocationManager;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;

/** Puente de las salidas con GPS (ronda 3). Mismos métodos que en iPhone: estado, permiso, empezar, pausar, seguir, texto, leer, parar, borrar, ajustes. */
@CapacitorPlugin(name = "PFGps", permissions = {
    @Permission(alias = "ubicacion", strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }),
    @Permission(alias = "pasos", strings = { "android.permission.ACTIVITY_RECOGNITION" }) })
public class PandaGpsPlugin extends Plugin {
    private static WeakReference<PandaGpsPlugin> yo = new WeakReference<>(null);
    static volatile boolean visible = false;   // con la app delante, la pregunta de los 5 minutos la hace ella
    @Override public void load() { yo = new WeakReference<>(this); visible = true; }
    @Override protected void handleOnResume() { super.handleOnResume(); visible = true; }
    @Override protected void handleOnPause() { visible = false; super.handleOnPause(); }
    @Override protected void handleOnDestroy() { visible = false; super.handleOnDestroy(); }

    static void punto(String s, int i) { PandaGpsPlugin p = yo.get(); if (p == null) return; JSObject d = new JSObject(); d.put("l", s); d.put("i", i); p.notifyListeners("punto", d, false); }

    /** permiso: si · aprox (solo zona aproximada) · no · preguntar */
    private String perm() {
        Context c = getContext();
        if (c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED) return "si";
        if (c.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED) return "aprox";
        return getPermissionState("ubicacion") == PermissionState.DENIED ? "no" : "preguntar";
    }
    private boolean encendida() { LocationManager lm = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE); try { return lm != null && lm.isProviderEnabled(LocationManager.GPS_PROVIDER); } catch (Exception e) { return false; } }
    private JSObject est() {
        JSObject r = new JSObject(); boolean hay = getContext().getPackageManager().hasSystemFeature("android.hardware.location.gps");
        r.put("hay", hay); r.put("permiso", perm()); r.put("encendida", encendida()); r.put("viva", SalidaService.viva);
        r.put("activa", SalidaService.prefs(getContext()).getBoolean("activa", false)); r.put("pausa", SalidaService.prefs(getContext()).getBoolean("pausa", false));
        r.put("ini", SalidaService.prefs(getContext()).getLong("ini", 0)); r.put("id", SalidaService.prefs(getContext()).getString("id", "")); return r;
    }
    @PluginMethod public void estado(PluginCall call) { call.resolve(est()); }
    @PluginMethod public void permiso(PluginCall call) { if ("si".equals(perm())) { call.resolve(est()); return; } requestPermissionForAlias("ubicacion", call, "trasPermiso"); }
    @PermissionCallback private void trasPermiso(PluginCall call) { if (call != null) call.resolve(est()); }

    private boolean conPasos() { return Build.VERSION.SDK_INT < 29 || getContext().checkSelfPermission("android.permission.ACTIVITY_RECOGNITION") == android.content.pm.PackageManager.PERMISSION_GRANTED; }
    /** Contar los pasos de la salida: ayuda a medir bien la distancia. Es opcional; sin él se mide solo con el GPS. */
    @PluginMethod public void permisoPasos(PluginCall call) { if (conPasos()) { JSObject r = new JSObject(); r.put("pasos", true); call.resolve(r); return; } requestPermissionForAlias("pasos", call, "trasPasos"); }
    @PermissionCallback private void trasPasos(PluginCall call) { if (call != null) { JSObject r = new JSObject(); r.put("pasos", conPasos()); call.resolve(r); } }

    private void manda(String a) throws Exception {
        Intent i = new Intent(getContext(), SalidaService.class).setAction(a);
        if (SalidaService.ACT_EMPEZAR.equals(a) && Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i); else getContext().startService(i);
    }
    @PluginMethod public void empezar(PluginCall call) {
        if (!"si".equals(perm())) { call.reject("permiso"); return; }
        if (!encendida()) { call.reject("apagada"); return; }
        try {
            SalidaService.prefs(getContext()).edit().clear().putBoolean("activa", true).putString("id", call.getString("id", "")).putLong("ini", System.currentTimeMillis()).putString("cfg", call.getObject("textos", new JSObject()).toString()).commit();
            manda(SalidaService.ACT_EMPEZAR); call.resolve(est());
        } catch (Exception e) { SalidaService.prefs(getContext()).edit().clear().commit(); call.reject("servicio: " + e.getMessage()); }
    }
    /** La app se abrió y la salida seguía marcada, pero el servicio no está: se levanta otra vez con el mismo archivo. */
    @PluginMethod public void volver(PluginCall call) {
        if (!SalidaService.prefs(getContext()).getBoolean("activa", false)) { call.reject("nada"); return; }
        if (SalidaService.viva) { call.resolve(est()); return; }
        try { Intent i = new Intent(getContext(), SalidaService.class).setAction("pf.GPS_VOLVER"); if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i); else getContext().startService(i); call.resolve(est()); } catch (Exception e) { call.reject("servicio: " + e.getMessage()); }
    }
    @PluginMethod public void pausar(PluginCall call) { try { manda(SalidaService.ACT_PAUSA); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); } }
    @PluginMethod public void seguir(PluginCall call) { try { manda(SalidaService.ACT_SEGUIR); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); } }
    @PluginMethod public void texto(PluginCall call) { SalidaService.prefs(getContext()).edit().putString("texto", call.getString("texto", "")).apply(); if (SalidaService.viva) try { manda(SalidaService.ACT_TEXTO); } catch (Exception ignored) { } call.resolve(); }

    /** Líneas del archivo desde la número «desde» (como mucho 4.000 por vez). */
    @PluginMethod public void leer(PluginCall call) {
        int desde = call.getInt("desde", 0), n = 0; JSArray L = new JSArray(); boolean mas = false;
        try (BufferedReader b = new BufferedReader(new InputStreamReader(new FileInputStream(SalidaService.archivo(getContext())), StandardCharsets.UTF_8))) {
            String s; while ((s = b.readLine()) != null) { if (n++ < desde) continue; if (L.length() >= 4000) { mas = true; n--; break; } L.put(s); }
        } catch (Exception ignored) { }
        JSObject r = new JSObject(); r.put("l", L); r.put("n", Math.max(n, desde)); r.put("mas", mas); call.resolve(r);
    }
    /** Para de medir. El archivo se queda hasta que la app confirme que guardó la salida («borrar»). */
    @PluginMethod public void parar(PluginCall call) { SalidaService.prefs(getContext()).edit().putBoolean("activa", false).commit(); try { if (SalidaService.viva) manda(SalidaService.ACT_PARAR); } catch (Exception ignored) { } call.resolve(); }
    @PluginMethod public void borrar(PluginCall call) { if (!SalidaService.viva) { SalidaService.archivo(getContext()).delete(); SalidaService.prefs(getContext()).edit().clear().commit(); } call.resolve(); }
    @PluginMethod public void ajustes(PluginCall call) {
        try { Intent i = "ubicacion".equals(call.getString("cual", "app")) ? new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS) : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.fromParts("package", getContext().getPackageName(), null)); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) { } call.resolve();
    }
}
