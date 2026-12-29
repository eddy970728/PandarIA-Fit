package com.pandaria.fit;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.ParcelUuid;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.DataInputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.*;

/** 2.0 · Radio de «En el gym»: Bluetooth y wifi local. Solo mueve paquetes ya hechos por www/gym.js; aquí no se lee ni se guarda nada.
    Todo corre en un solo hilo («h»), así no hay choques entre avisos del sistema. Con la app minimizada la mantiene viva GymService; si Android cierra la app o la persona la quita de recientes, vuelve al abrirla. */
@SuppressLint("MissingPermission")
@CapacitorPlugin(name = "PFGym", permissions = {
    @Permission(alias = "cerca", strings = { "android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_ADVERTISE", "android.permission.BLUETOOTH_CONNECT" }),
    @Permission(alias = "antiguo", strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }) })
public class PandaGymPlugin extends Plugin {
    static final UUID SRV = UUID.fromString("7a1e5b0c-26d2-4c0e-9d55-50414e444131"), CAR = UUID.fromString("7a1e5b0c-26d2-4c0e-9d55-50414e444132"), CCC = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    static final String BONJOUR = "_pandariagym._tcp."; static final int TAM = 160, MAX = 6;
    private Handler h; private boolean on = false, wifi = false; private BluetoothManager bm; private BluetoothAdapter ba;
    private BluetoothGattServer srv; private BluetoothGattCharacteristic car; private BluetoothLeAdvertiser adv; private BluetoothLeScanner esc;
    private static class Via { final String id; BluetoothGatt g; BluetoothGattCharacteristic c; BluetoothDevice d; Socket s; OutputStream o; int mtu = 23, turno = 0; boolean ocupada = false, lista = false, late = false; long rx = System.currentTimeMillis(); final ArrayDeque<byte[]> cola = new ArrayDeque<>(); Via(String i) { id = i; } }
    private final Map<String, Via> vias = new HashMap<>(); private final Map<String, Long> espera = new HashMap<>(); private int sec = 0;
    private NsdManager nsd; private ServerSocket oye; private String nombre = ""; private NsdManager.RegistrationListener reg; private NsdManager.DiscoveryListener bus; private boolean resolviendo = false; private final Map<String, NsdServiceInfo> hallados = new HashMap<>(); private int vuelta = 0; private final ArrayDeque<NsdServiceInfo> porResolver = new ArrayDeque<>(); private BroadcastReceiver rx;

    @Override public void load() { HandlerThread t = new HandlerThread("pf-gym"); t.start(); h = new Handler(t.getLooper()); bm = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE); ba = bm == null ? null : bm.getAdapter();
        final PandaGymPlugin otra = viva; viva = this; if (otra != null && otra != this) otra.h.post(() -> otra.apaga(false)); }   // 29 dic: si la app se reabre con la radio de antes encendida, manda la nueva
    private static volatile PandaGymPlugin viva = null;
    static void quita() { final PandaGymPlugin p = viva; if (p != null) p.h.post(() -> p.apaga()); }
    @Override protected void handleOnDestroy() { h.post(() -> { if (!dormida || !tiene()) apaga(); }); }   // dormida: sigue con su aviso fijo
    private String alias() { return Build.VERSION.SDK_INT >= 31 ? "cerca" : "antiguo"; }
    private boolean tiene() { String[] P = Build.VERSION.SDK_INT >= 31 ? new String[] { "android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_ADVERTISE", "android.permission.BLUETOOTH_CONNECT" } : new String[] { Manifest.permission.ACCESS_FINE_LOCATION }; for (String p : P) if (getContext().checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) return false; return true; }
    private JSObject est() { JSObject r = new JSObject(); r.put("hay", ba != null && getContext().getPackageManager().hasSystemFeature(PackageManager.FEATURE_BLUETOOTH_LE)); r.put("permiso", tiene() ? "si" : getPermissionState(alias()) == PermissionState.DENIED ? "no" : "preguntar"); r.put("encendido", ba != null && ba.isEnabled()); r.put("activo", on); int b = 0, w = 0; synchronized (vias) { for (Via v : vias.values()) if (v.lista) { if (v.s != null) w++; else b++; } } r.put("bt", b); r.put("wifi", w); return r; }
    private void cambia() { notifyListeners("estado", est(), false); }
    @PluginMethod public void estado(PluginCall c) { c.resolve(est()); }
    @PluginMethod public void permiso(PluginCall c) { if (tiene()) { c.resolve(est()); return; } requestPermissionForAlias(alias(), c, "tras"); }
    @PermissionCallback private void tras(PluginCall c) { if (c != null) c.resolve(est()); }
    @PluginMethod public void ajustes(PluginCall c) { try { Intent i = "bluetooth".equals(c.getString("cual", "app")) ? new Intent(android.provider.Settings.ACTION_BLUETOOTH_SETTINGS) : new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.fromParts("package", getContext().getPackageName(), null)); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) { } c.resolve(); }
    @PluginMethod public void empezar(PluginCall c) { final boolean w = Boolean.TRUE.equals(c.getBoolean("wifi", true)); h.post(() -> { if (!on) { on = true; wifi = w; oyeApagado(); if (tiene()) prendeBt(); if (wifi) prendeWifi(); repasa(++vuelta); bucle(vuelta); } c.resolve(est()); }); }
    @PluginMethod public void parar(PluginCall c) { h.post(() -> { apaga(); c.resolve(est()); }); }
    @PluginMethod public void emitir(PluginCall c) { final byte[] b; try { b = Base64.decode(c.getString("b", ""), Base64.NO_WRAP); } catch (Exception e) { c.reject("b"); return; } final String menos = c.getString("menos", ""); if (b.length < 16 || b.length > TAM) { c.reject("tam"); return; } h.post(() -> { if (on) for (Via v : copia()) if (v.lista && !v.id.equals(menos)) { if (v.cola.size() < 60) v.cola.add(b); sigue(v); } }); c.resolve(); }
    /** AES-256-GCM del sistema para lo de amigos. */
    private void aes(PluginCall c, int modo) { try { javax.crypto.Cipher x = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding"); x.init(modo, new javax.crypto.spec.SecretKeySpec(Base64.decode(c.getString("k", ""), Base64.NO_WRAP), "AES"), new javax.crypto.spec.GCMParameterSpec(128, Base64.decode(c.getString("n", ""), Base64.NO_WRAP))); x.updateAAD(Base64.decode(c.getString("a", ""), Base64.NO_WRAP)); JSObject r = new JSObject(); r.put("d", Base64.encodeToString(x.doFinal(Base64.decode(c.getString("d", ""), Base64.NO_WRAP)), Base64.NO_WRAP)); c.resolve(r); } catch (Exception e) { c.reject("aes"); } }
    /** Muchos de una vez: [clave, nonce, datos, cabecera] en base64. */
    @PluginMethod public void cifrarLote(PluginCall c) { final com.getcapacitor.JSArray L = c.getArray("l", new com.getcapacitor.JSArray()); new Thread(() -> { com.getcapacitor.JSArray r = new com.getcapacitor.JSArray(); try { javax.crypto.Cipher x = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding"); for (int i = 0; i < L.length(); i++) { String s = ""; try { org.json.JSONArray a = L.getJSONArray(i); x.init(javax.crypto.Cipher.ENCRYPT_MODE, new javax.crypto.spec.SecretKeySpec(de64(a.getString(0)), "AES"), new javax.crypto.spec.GCMParameterSpec(128, de64(a.getString(1)))); x.updateAAD(de64(a.getString(3))); s = Base64.encodeToString(x.doFinal(de64(a.getString(2))), Base64.NO_WRAP); } catch (Exception ignored) { } r.put(s); } } catch (Exception ignored) { } JSObject o = new JSObject(); o.put("d", r); c.resolve(o); }).start(); }
    private static byte[] de64(String s) { return Base64.decode(s, Base64.NO_WRAP); }
    @PluginMethod public void cifrar(PluginCall c) { aes(c, javax.crypto.Cipher.ENCRYPT_MODE); }
    @PluginMethod public void descifrar(PluginCall c) { aes(c, javax.crypto.Cipher.DECRYPT_MODE); }
    private List<Via> copia() { synchronized (vias) { return new ArrayList<>(vias.values()); } }
    private void pon(Via v) { synchronized (vias) { vias.put(v.id, v); } }
    private Via saca(String id) { Via v; synchronized (vias) { v = vias.remove(id); } if (v != null) { v.lista = false; try { if (v.g != null) { v.g.disconnect(); v.g.close(); } } catch (Exception ignored) { } try { if (v.s != null) v.s.close(); } catch (Exception ignored) { } cambia(); } return v; }
    private void llega(String de, byte[] b) { if (b == null) return; h.post(() -> llega0(de, b)); }

    // ---------- 27 dic (Eddy) · con la app minimizada o la pantalla apagada
    // La parte web duerme: aquí se repiten latidos ya hechos, se reenvía lo de los demás y se reconoce el aviso de un amigo para poner la notificación. Lo que llega se guarda en memoria hasta volver. Igual que en el iPhone.
    private static class Amigo { String cod, mote; byte[] cif; final List<byte[]> yo = new ArrayList<>(); long acuse = 0; boolean lle; long vi; final Set<String> m = new HashSet<>(); }
    private final ArrayDeque<Object[]> paso = new ArrayDeque<>(); private final Set<String> esperan = new HashSet<>(), llegados = new LinkedHashSet<>(); private long h0 = 0; private boolean reposo = false; private int sueno = 0;
    private boolean nomol = false; private long llegaDesde = 0;
    private boolean dormida = false; private long hasta = Long.MAX_VALUE, ultTic = 0; private double ultLatido = 0; private final List<Object[]> latidos = new ArrayList<>(); private final List<Amigo> amigos = new ArrayList<>();
    private JSObject nombres = new JSObject(), textos = new JSObject(); private final LinkedHashSet<String> vistos = new LinkedHashSet<>(); private final ArrayDeque<JSObject> guardados = new ArrayDeque<>(), avisos = new ArrayDeque<>(); private final Map<String, Long> dados = new HashMap<>(); private int nid = 2130;
    private static String clave(byte[] b, int a, int z) { return Base64.encodeToString(Arrays.copyOfRange(b, a, z), Base64.NO_WRAP); }
    /** Aviso fijo que mantiene viva la radio. Se pide con la app a la vista. */
    @PluginMethod public void fondo(PluginCall c) { GymService.pon(getContext(), Boolean.TRUE.equals(c.getBoolean("on", false)) && tiene(), c.getString("canal"), c.getString("titulo"), c.getString("texto"), Boolean.TRUE.equals(c.getBoolean("reposo", false))); c.resolve(); }
    @PluginMethod public void dormir(PluginCall c) {
        h.post(() -> { if (on) try {
            latidos.clear(); amigos.clear(); com.getcapacitor.JSArray L = c.getArray("latidos", new com.getcapacitor.JSArray()), A = c.getArray("amigos", new com.getcapacitor.JSArray());
            for (int i = 0; i < L.length(); i++) { org.json.JSONObject o = L.getJSONObject(i); org.json.JSONArray p = o.getJSONArray("b"); List<byte[]> B = new ArrayList<>(); for (int j = 0; j < p.length(); j++) B.add(de64(p.getString(j))); latidos.add(new Object[] { o.getDouble("t"), B }); }
            for (int i = 0; i < A.length(); i++) { org.json.JSONObject o = A.getJSONObject(i); Amigo a = new Amigo(); a.cod = o.getString("cod"); a.mote = o.optString("mote"); a.cif = de64(o.getString("cif")); a.lle = o.optBoolean("lle", false); a.vi = o.optLong("vi", 0); org.json.JSONArray m = o.getJSONArray("m"); for (int j = 0; j < m.length(); j++) a.m.add(clave(de64(m.getString(j)), 0, 8)); org.json.JSONArray yo = o.optJSONArray("yo"); for (int j = 0; yo != null && j < yo.length(); j++) a.yo.add(de64(yo.getString(j))); amigos.add(a); }
            h0 = c.getData().optLong("h0", 0); reposo = Boolean.TRUE.equals(c.getBoolean("reposo", false)); esperan.clear(); final int s0 = ++sueno; com.getcapacitor.JSArray Q = c.getArray("ped", new com.getcapacitor.JSArray());
            // «Necesito tu ayuda» sin confirmar: se sigue insistiendo con los paquetes ya hechos, hasta que el otro teléfono confirme
            for (int i = 0; i < Q.length(); i++) { org.json.JSONObject o = Q.getJSONObject(i); final String cod = o.getString("cod"); org.json.JSONArray p = o.getJSONArray("b"); esperan.add(cod); for (int k = 0; k < p.length() && k < 10; k++) { final byte[] b = de64(p.getString(k)); h.postDelayed(() -> { if (on && dormida && s0 == sueno && esperan.contains(cod)) { apunta(clave(b, 2, b.length)); manda(b, ""); } }, k * 2400L); } }
            if (c.getObject("nombres") != null) nombres = c.getObject("nombres"); if (c.getObject("textos") != null) textos = c.getObject("textos");
            nomol = Boolean.TRUE.equals(c.getBoolean("nomol", false)); llegaDesde = c.getData().optLong("llegaDesde", Long.MAX_VALUE); hasta = c.getData().optLong("hasta", Long.MAX_VALUE);   // 28 dic: getDouble no lee enteros largos y «hasta» no se cumplía en Android
            ultLatido = 0; ultTic = 0; dormida = true; android.util.Log.i("PandarIA", "gym: dormida, " + latidos.size() + " latidos, " + amigos.size() + " amigos"); modoBusca(); tic();
        } catch (Exception e) { android.util.Log.w("PandarIA", "gym: dormir", e); } c.resolve(est()); });
    }
    @PluginMethod public void despertar(PluginCall c) { h.post(() -> { android.util.Log.i("PandarIA", "gym: despierta, " + guardados.size() + " guardados, " + avisos.size() + " avisos"); JSObject r = est(); com.getcapacitor.JSArray p = new com.getcapacitor.JSArray(), a = new com.getcapacitor.JSArray(); for (JSObject x : guardados) p.put(x); for (JSObject x : avisos) a.put(x); r.put("paquetes", p); r.put("avisos", a); com.getcapacitor.JSArray z = new com.getcapacitor.JSArray(); for (String x : llegados) z.put(x); r.put("llegados", z); olvidaDormida(); modoBusca(); c.resolve(r); }); }
    private void olvidaDormida() { dormida = false; reposo = false; sueno++; esperan.clear(); llegados.clear(); paso.clear(); hasta = Long.MAX_VALUE; latidos.clear(); amigos.clear(); guardados.clear(); avisos.clear(); vistos.clear(); dados.clear(); }
    private boolean apunta(String k) { if (!vistos.add(k)) return false; if (vistos.size() > 600) { Iterator<String> it = vistos.iterator(); for (int i = 0; i < 200; i++) { it.next(); it.remove(); } } return true; }
    private void manda(byte[] b, String menos) { for (Via v : copia()) if (v.lista && !v.id.equals(menos)) { if (v.cola.size() < 60) v.cola.add(b); sigue(v); } }
    private void llega0(String de, byte[] b) {
        Via v; synchronized (vias) { v = vias.get(de); } if (v != null) { v.rx = System.currentTimeMillis(); if (b.length == 1) v.late = true; }
        if (b.length < 16 || b.length > TAM) return; if (dormida) { recibeDormida(de, b); return; } JSObject d = new JSObject(); d.put("b", Base64.encodeToString(b, Base64.NO_WRAP)); d.put("de", de); notifyListeners("paquete", d, false); }
    private void recibeDormida(String de, byte[] b) {
        if (b[0] != 1 || !apunta(clave(b, 2, b.length))) return;
        if (b.length == 151 && b[2] == 2) { String m = clave(b, 3, 11); for (Amigo a : amigos) if (a.m.contains(m)) {
            try { javax.crypto.Cipher x = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding"); x.init(javax.crypto.Cipher.DECRYPT_MODE, new javax.crypto.spec.SecretKeySpec(a.cif, "AES"), new javax.crypto.spec.GCMParameterSpec(128, Arrays.copyOfRange(b, 11, 23))); x.updateAAD(b, 2, 21); byte[] c = x.doFinal(b, 23, 128);
                String que = c[0] == 2 ? "ayuda" : c[0] == 3 ? "fin" : c[0] == 4 ? "voy" : c[0] == 5 ? "no" : c[0] == 7 ? "dos" : null; long t = ((c[1] & 255L) << 24) | ((c[2] & 255L) << 16) | ((c[3] & 255L) << 8) | (c[4] & 255L), ya = System.currentTimeMillis();
                if (que != null && nomol && (c[0] == 2 || c[0] == 3)) return;   // «No molestar»
                // 28 dic (Eddy) · «llegó al gym»: un amigo que entrena cerca y al que no se veía desde hacía 3 horas. Mismas reglas que www/gimnasio.js
                if (c[0] == 1 && Math.abs(ya / 1000 - t) <= 180) { int series = 0; try { series = new org.json.JSONObject(new String(c, 6, Math.min(106, c[5] & 255), java.nio.charset.StandardCharsets.UTF_8)).optInt("d", 0); } catch (Exception ignored) { }
                    if (series > 0) { boolean nuevo = ya - a.vi >= 3 * 3600000L; a.vi = ya; if (nuevo) { JSObject o = new JSObject(); o.put("cod", a.cod); o.put("tipo", "llego"); o.put("ej", ""); o.put("t", ya); avisos.add(o); if (avisos.size() > 30) avisos.poll(); if (a.lle && !nomol && ya >= llegaDesde) avisa("llego", a.mote, ""); } } }
                if (c[0] == 8) { if (Math.abs(ya / 1000 - t) <= 180 && esperan.remove(a.cod)) llegados.add(a.cod); return; }
                if (c[0] == 2 && Math.abs(ya / 1000 - t) <= 180) acusa(a, ya);
                if (que != null) { Long u = dados.get(a.cod + que); if (Math.abs(ya / 1000 - t) <= 180 && (u == null || ya - u >= 110000)) { dados.put(a.cod + que, ya); String ej = ""; try { ej = new org.json.JSONObject(new String(c, 6, Math.min(106, c[5] & 255), java.nio.charset.StandardCharsets.UTF_8)).optString("e", ""); } catch (Exception ignored) { }
                        JSObject o = new JSObject(); o.put("cod", a.cod); o.put("tipo", que); o.put("ej", ej); o.put("t", ya); avisos.add(o); if (avisos.size() > 30) avisos.poll(); avisa(que, a.mote, nombres.optString(ej, "")); } return; }
            } catch (Exception e) { android.util.Log.w("PandarIA", "gym: paquete " + e.getClass().getSimpleName()); }
            guarda(de, b); return; } }
        guarda(de, b); if (b[1] > 0 && b[1] <= 7) { byte[] r = b.clone(); r[1]--; manda(r, de); if (b.length == 151) { paso.add(new Object[] { System.currentTimeMillis(), r, de }); if (paso.size() > 60) paso.poll(); } }
    }
    /** «Me llegó»: contesta a una petición de ayuda con la clave de esa pareja, igual que www/gym.js (tipo 8). */
    private void acusa(Amigo a, long ya) {
        int k = (int) (ya / 3600000L - h0); if (ya - a.acuse < 2000 || k < 0 || k >= a.yo.size() || a.yo.get(k).length != 8) return; a.acuse = ya;
        try { byte[] n = new byte[12], cab = new byte[21], claro = new byte[112]; new java.security.SecureRandom().nextBytes(n); cab[0] = 2; System.arraycopy(a.yo.get(k), 0, cab, 1, 8); System.arraycopy(n, 0, cab, 9, 12);
            long s = ya / 1000; claro[0] = 8; for (int i = 0; i < 4; i++) claro[1 + i] = (byte) (s >> (24 - 8 * i)); claro[5] = 2; claro[6] = '{'; claro[7] = '}';
            javax.crypto.Cipher x = javax.crypto.Cipher.getInstance("AES/GCM/NoPadding"); x.init(javax.crypto.Cipher.ENCRYPT_MODE, new javax.crypto.spec.SecretKeySpec(a.cif, "AES"), new javax.crypto.spec.GCMParameterSpec(128, n)); x.updateAAD(cab); byte[] z = x.doFinal(claro), b = new byte[2 + 21 + z.length];
            b[0] = 1; b[1] = 7; System.arraycopy(cab, 0, b, 2, 21); System.arraycopy(z, 0, b, 23, z.length); apunta(clave(b, 2, b.length)); manda(b, ""); android.util.Log.i("PandarIA", "gym: confirmo ayuda");
        } catch (Exception e) { android.util.Log.w("PandarIA", "gym: confirmar " + e.getClass().getSimpleName()); }
    }
    private void guarda(String de, byte[] b) { JSObject d = new JSObject(); d.put("b", Base64.encodeToString(b, Base64.NO_WRAP)); d.put("de", de); guardados.add(d); if (guardados.size() > 250) guardados.poll(); }
    private void avisa(String que, String mote, String ej) {
        try { String t = textos.optString("ayuda".equals(que) && !ej.isEmpty() ? "ayudaCon" : que, ""); android.util.Log.i("PandarIA", "gym: aviso " + que + (t.isEmpty() ? " sin texto" : "")); if (t.isEmpty()) return; t = t.replace("{e}", ej).replace("{m}", mote); Context c = getContext(); android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); if (nm == null) return;
            if (Build.VERSION.SDK_INT >= 26) { android.app.NotificationChannel k = new android.app.NotificationChannel("pf_gym_avisos", textos.optString("canal", "PandarIA Fit"), android.app.NotificationManager.IMPORTANCE_HIGH); k.enableVibration(true); nm.createNotificationChannel(k); }
            int ic = c.getResources().getIdentifier("ic_stat_pandaria", "drawable", c.getPackageName()); Intent i = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            nm.notify(nid = nid >= 2160 ? 2130 : nid + 1, new androidx.core.app.NotificationCompat.Builder(c, "pf_gym_avisos").setSmallIcon(ic != 0 ? ic : c.getApplicationInfo().icon).setContentTitle(textos.optString("titulo", "PandarIA Fit")).setContentText(t).setPriority(androidx.core.app.NotificationCompat.PRIORITY_HIGH).setDefaults(android.app.Notification.DEFAULT_ALL).setAutoCancel(true).setContentIntent(android.app.PendingIntent.getActivity(c, 2130, i, android.app.PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0))).build()); } catch (Exception e) { android.util.Log.w("PandarIA", "gym: aviso", e); }
    }
    /** Cada 10 s: un toque de un byte a cada teléfono unido por Bluetooth (eso despierta a un iPhone bloqueado). El que lleva 75 s sin contestar ya no está, aunque el sistema diga que sí: se suelta y se vuelve a buscar. */
    private void tic() {
        if (!on) return; long ya = System.currentTimeMillis(); if (ya - ultTic < 4000) return; ultTic = ya; if (dormida && ya > hasta) { apaga(); return; }
        for (Via v : copia()) if (v.lista && v.s == null) { if (v.late && ya - v.rx > 75000) { suelta(v); continue; } if (v.cola.size() < 5) v.cola.add(new byte[] { 0 }); sigue(v); }
        if (dormida) { Object[] l = null; for (Object[] x : latidos) if ((double) x[0] <= ya / 1000.0) l = x; if (l != null && (double) l[0] > ultLatido && ya / 1000.0 - (double) l[0] < 170) { ultLatido = (double) l[0]; @SuppressWarnings("unchecked") List<byte[]> B = (List<byte[]>) l[1]; for (byte[] b : B) { apunta(clave(b, 2, b.length)); manda(b, ""); } } }
        modoBusca();
    }
    private void bucle(int n) { h.postDelayed(() -> { if (!on || n != vuelta) return; tic(); bucle(n); }, 10000); }
    private void suelta(Via v) { espera.remove("c" + v.d.getAddress()); try { if (v.g == null && srv != null) srv.cancelConnection(v.d); } catch (Exception ignored) { } saca(v.id); }
    /** Se acaba de unir un teléfono con la app dormida: que nos vea ya, sin esperar al próximo minuto. */
    private void unido(Via v) { v.rx = System.currentTimeMillis(); cambia(); if (dormida) { long t = System.currentTimeMillis(); for (Object[] x : paso) if (t - (long) x[0] < 60000 && !v.id.equals(x[2]) && v.cola.size() < 60) v.cola.add((byte[]) x[1]); ultLatido = 0; ultTic = 0; tic(); } }
    // Con la app a la vista y nadie unido, se busca y se anuncia a toda potencia; con alguien unido o en segundo plano, con menos gasto
    private int modoB = -1; private long busT = 0;
    private void modoBusca() { if (esc == null || ba == null || !ba.isEnabled()) return; int n = 0; for (Via v : copia()) if (v.lista && v.s == null) n++; int m = !dormida && n == 0 ? ScanSettings.SCAN_MODE_LOW_LATENCY : dormida && reposo ? ScanSettings.SCAN_MODE_LOW_POWER : ScanSettings.SCAN_MODE_BALANCED; long ya = System.currentTimeMillis();
        if (m == modoB && ya - busT < 600000 || ya - busT < 15000 && busT > 0) return;   // Android deja de buscar en serio a los 30 minutos: se reinicia cada 10; y no admite más de 5 arranques en 30 s
        boolean cambio = m != modoB; modoB = m; busT = ya; try { esc.stopScan(escaner); } catch (Exception ignored) { } try { esc.startScan(Collections.singletonList(new ScanFilter.Builder().setServiceUuid(new ParcelUuid(SRV)).build()), new ScanSettings.Builder().setScanMode(m).setCallbackType(ScanSettings.CALLBACK_TYPE_ALL_MATCHES).setMatchMode(ScanSettings.MATCH_MODE_AGGRESSIVE).build(), escaner); } catch (Exception ignored) { } if (cambio) anuncia(); }
    private void anuncia() { if (adv == null || ba == null || !ba.isEnabled()) return; try { adv.stopAdvertising(anuncio); } catch (Exception ignored) { } try { adv.startAdvertising(new AdvertiseSettings.Builder().setAdvertiseMode(modoB == ScanSettings.SCAN_MODE_LOW_LATENCY ? AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY : AdvertiseSettings.ADVERTISE_MODE_BALANCED).setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH).setConnectable(true).setTimeout(0).build(), new AdvertiseData.Builder().setIncludeDeviceName(false).setIncludeTxPowerLevel(false).addServiceUuid(new ParcelUuid(SRV)).build(), anuncio); } catch (Exception ignored) { } }

    /** Un paquete a la vez por cada conexión: si se mandan dos seguidos, Android tira el segundo sin avisar. */
    private void sigue(Via v) {
        if (v.ocupada || !v.lista) return; byte[] b = v.cola.poll(); if (b == null) return;
        try {
            if (v.s != null) { final byte[] f = new byte[b.length + 1]; f[0] = (byte) b.length; System.arraycopy(b, 0, f, 1, b.length); v.ocupada = true; new Thread(() -> { boolean ok; try { v.o.write(f); v.o.flush(); ok = true; } catch (Exception e) { ok = false; } final boolean k = ok; h.post(() -> { v.ocupada = false; if (k) sigue(v); else saca(v.id); }); }).start(); return; }
            if (b.length > v.mtu - 3) { sigue(v); return; }
            boolean ok;
            if (v.g != null) { v.c.setWriteType(BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE); if (Build.VERSION.SDK_INT >= 33) ok = v.g.writeCharacteristic(v.c, b, BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE) == BluetoothStatusCodes.SUCCESS; else { v.c.setValue(b); ok = v.g.writeCharacteristic(v.c); } }
            else { if (Build.VERSION.SDK_INT >= 33) ok = srv.notifyCharacteristicChanged(v.d, car, false, b) == BluetoothStatusCodes.SUCCESS; else { car.setValue(b); ok = srv.notifyCharacteristicChanged(v.d, car, false); } }
            v.ocupada = ok; if (ok) { final int n = ++v.turno; h.postDelayed(() -> { if (v.ocupada && n == v.turno) { v.ocupada = false; sigue(v); } }, 3000); } else h.postDelayed(() -> sigue(v), 400);
        } catch (Exception e) { saca(v.id); }
    }
    private void libre(String id) { Via v; synchronized (vias) { v = vias.get(id); } if (v != null) { v.ocupada = false; sigue(v); } }

    // ---------- Bluetooth
    private void prendeBt() {
        if (ba == null || !ba.isEnabled()) return;
        try {
            car = new BluetoothGattCharacteristic(CAR, BluetoothGattCharacteristic.PROPERTY_NOTIFY | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE, BluetoothGattCharacteristic.PERMISSION_WRITE);
            car.addDescriptor(new BluetoothGattDescriptor(CCC, BluetoothGattDescriptor.PERMISSION_READ | BluetoothGattDescriptor.PERMISSION_WRITE));
            srv = bm.openGattServer(getContext(), servidor); BluetoothGattService s = new BluetoothGattService(SRV, BluetoothGattService.SERVICE_TYPE_PRIMARY); s.addCharacteristic(car); if (srv != null) srv.addService(s);
            adv = ba.getBluetoothLeAdvertiser(); esc = ba.getBluetoothLeScanner(); modoB = -1; busT = 0; if (esc != null) modoBusca(); else anuncia();
        } catch (Exception e) { apagaBt(); }
        cambia();
    }
    private void apagaBt() {
        try { if (esc != null && ba != null && ba.isEnabled()) esc.stopScan(escaner); } catch (Exception ignored) { } try { if (adv != null && ba != null && ba.isEnabled()) adv.stopAdvertising(anuncio); } catch (Exception ignored) { }
        for (Via v : copia()) if (v.s == null) saca(v.id); try { if (srv != null) { srv.clearServices(); srv.close(); } } catch (Exception ignored) { } esc = null; adv = null; srv = null; modoB = -1; busT = 0; espera.clear();
    }
    private void oyeApagado() { if (rx != null) return; rx = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { int s = i.getIntExtra(BluetoothAdapter.EXTRA_STATE, 0); h.post(() -> { if (!on) return; if (s == BluetoothAdapter.STATE_ON && tiene()) prendeBt(); else if (s == BluetoothAdapter.STATE_OFF) { apagaBt(); cambia(); } }); } }; IntentFilter f = new IntentFilter(BluetoothAdapter.ACTION_STATE_CHANGED); if (Build.VERSION.SDK_INT >= 33) getContext().registerReceiver(rx, f, Context.RECEIVER_NOT_EXPORTED); else getContext().registerReceiver(rx, f); }
    private final AdvertiseCallback anuncio = new AdvertiseCallback() { @Override public void onStartFailure(int e) { if (e != ADVERTISE_FAILED_ALREADY_STARTED && e != ADVERTISE_FAILED_FEATURE_UNSUPPORTED) h.postDelayed(() -> { if (on) anuncia(); }, 8000); } };
    private final ScanCallback escaner = new ScanCallback() { @Override public void onScanResult(int t, ScanResult r) { final BluetoothDevice d = r.getDevice(); h.post(() -> conecta(d)); } };
    private void conecta(BluetoothDevice d) {
        if (!on || srv == null) return; String id = "c" + d.getAddress(); int n = 0; for (Via v : copia()) { if (v.id.equals(id) || v.id.equals("p" + d.getAddress())) return; if (v.g != null) n++; } if (n >= MAX) return; Long u = espera.get(id); if (u != null && System.currentTimeMillis() - u < 8000) return; espera.put(id, System.currentTimeMillis()); if (espera.size() > 300) espera.clear();
        final Via v = new Via(id); v.d = d; pon(v); v.g = d.connectGatt(getContext(), false, new Cliente(v), BluetoothDevice.TRANSPORT_LE); if (v.g == null) { saca(id); return; }
        h.postDelayed(() -> { Via x; synchronized (vias) { x = vias.get(id); } if (x == v && !v.lista) saca(id); }, 15000);
    }
    private class Cliente extends BluetoothGattCallback {
        final Via v; Cliente(Via v) { this.v = v; }
        @Override public void onConnectionStateChange(BluetoothGatt g, int st, int ns) { h.post(() -> { if (ns == BluetoothProfile.STATE_CONNECTED && st == 0) { if (!g.requestMtu(247)) g.discoverServices(); } else if (ns == BluetoothProfile.STATE_DISCONNECTED) { try { g.close(); } catch (Exception ignored) { } Via x; synchronized (vias) { x = vias.get(v.id); } if (x == v) saca(v.id); } }); }
        @Override public void onMtuChanged(BluetoothGatt g, int m, int st) { h.post(() -> { if (st == 0) v.mtu = m; try { g.discoverServices(); } catch (Exception ignored) { } }); }
        @Override public void onServicesDiscovered(BluetoothGatt g, int st) { h.post(() -> { try { BluetoothGattService s = g.getService(SRV); v.c = s == null ? null : s.getCharacteristic(CAR); if (v.c == null) { saca(v.id); return; } g.setCharacteristicNotification(v.c, true); BluetoothGattDescriptor d = v.c.getDescriptor(CCC); if (d == null) { saca(v.id); return; } if (Build.VERSION.SDK_INT >= 33) g.writeDescriptor(d, BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE); else { d.setValue(BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE); g.writeDescriptor(d); } } catch (Exception e) { saca(v.id); } }); }
        @Override public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int st) { h.post(() -> { if (st == 0) { v.lista = true; if (Build.VERSION.SDK_INT >= 26) try { g.setPreferredPhy(BluetoothDevice.PHY_LE_1M_MASK, BluetoothDevice.PHY_LE_1M_MASK, BluetoothDevice.PHY_OPTION_NO_PREFERRED); } catch (Exception ignored) { } unido(v); sigue(v); } else saca(v.id); }); }
        @Override public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int st) { h.post(() -> libre(v.id)); }
        @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) { if (Build.VERSION.SDK_INT < 33) { byte[] b = c.getValue(); llega(v.id, b == null ? null : b.clone()); } }
        @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] b) { llega(v.id, b); }
    }
    private final BluetoothGattServerCallback servidor = new BluetoothGattServerCallback() {
        private Via de(BluetoothDevice d) { synchronized (vias) { return vias.get("p" + d.getAddress()); } }
        @Override public void onConnectionStateChange(BluetoothDevice d, int st, int ns) { h.post(() -> { if (ns == BluetoothProfile.STATE_CONNECTED) { if (de(d) == null) { Via v = new Via("p" + d.getAddress()); v.d = d; pon(v); } } else { Via v = de(d); if (v != null) saca(v.id); } }); }
        @Override public void onMtuChanged(BluetoothDevice d, int m) { h.post(() -> { Via v = de(d); if (v != null) v.mtu = m; }); }
        @Override public void onDescriptorReadRequest(BluetoothDevice d, int q, int o, BluetoothGattDescriptor x) { try { srv.sendResponse(d, q, 0, 0, BluetoothGattDescriptor.DISABLE_NOTIFICATION_VALUE); } catch (Exception ignored) { } }
        @Override public void onDescriptorWriteRequest(BluetoothDevice d, int q, BluetoothGattDescriptor x, boolean p, boolean r, int o, byte[] b) { try { if (r && srv != null) srv.sendResponse(d, q, 0, 0, null); } catch (Exception ignored) { } h.post(() -> { Via v = de(d); if (v == null) { v = new Via("p" + d.getAddress()); v.d = d; pon(v); } v.lista = b != null && b.length > 0 && b[0] != 0; if (v.lista && Build.VERSION.SDK_INT >= 26 && srv != null) try { srv.setPreferredPhy(d, BluetoothDevice.PHY_LE_1M_MASK, BluetoothDevice.PHY_LE_1M_MASK, BluetoothDevice.PHY_OPTION_NO_PREFERRED); } catch (Exception ignored) { } unido(v); sigue(v); }); }
        @Override public void onCharacteristicWriteRequest(BluetoothDevice d, int q, BluetoothGattCharacteristic c, boolean p, boolean r, int o, byte[] b) { try { if (r && srv != null) srv.sendResponse(d, q, 0, 0, null); } catch (Exception ignored) { } if (CAR.equals(c.getUuid()) && !p && o == 0) llega("p" + d.getAddress(), b); }
        @Override public void onNotificationSent(BluetoothDevice d, int st) { h.post(() -> libre("p" + d.getAddress())); }
    };

    // ---------- Wifi local, sin internet: se anuncian en la misma red con un nombre al azar
    private void prendeWifi() {
        try {
            nsd = (NsdManager) getContext().getSystemService(Context.NSD_SERVICE); byte[] z = new byte[6]; new java.security.SecureRandom().nextBytes(z); StringBuilder s = new StringBuilder(); for (byte x : z) s.append(String.format(Locale.ROOT, "%02x", x)); nombre = s.toString();
            oye = new ServerSocket(0); final ServerSocket ss = oye; new Thread(() -> { while (!ss.isClosed()) try { Socket k = ss.accept(); h.post(() -> { int n = 0; for (Via v : copia()) if (v.s != null) n++; if (!on || n >= 12) { try { k.close(); } catch (Exception ignored) { } } else enchufa(k, "w" + (++sec)); }); } catch (Exception e) { break; } }).start();
            NsdServiceInfo i = new NsdServiceInfo(); i.setServiceName(nombre); i.setServiceType(BONJOUR); i.setPort(oye.getLocalPort());
            reg = new NsdManager.RegistrationListener() { public void onRegistrationFailed(NsdServiceInfo a, int e) { } public void onUnregistrationFailed(NsdServiceInfo a, int e) { } public void onServiceRegistered(NsdServiceInfo a) { h.post(() -> nombre = a.getServiceName()); } public void onServiceUnregistered(NsdServiceInfo a) { } };
            nsd.registerService(i, NsdManager.PROTOCOL_DNS_SD, reg);
            bus = new NsdManager.DiscoveryListener() { public void onStartDiscoveryFailed(String t, int e) { } public void onStopDiscoveryFailed(String t, int e) { } public void onDiscoveryStarted(String t) { } public void onDiscoveryStopped(String t) { } public void onServiceLost(NsdServiceInfo a) { h.post(() -> hallados.remove(a.getServiceName())); }
                public void onServiceFound(NsdServiceInfo a) { h.post(() -> { if (on && a.getServiceName().compareTo(nombre) > 0) { hallados.put(a.getServiceName(), a); porResolver.add(a); resuelve(); } }); } };   // solo llama el de nombre menor: una conexión por pareja
            nsd.discoverServices(BONJOUR, NsdManager.PROTOCOL_DNS_SD, bus);
        } catch (Exception e) { apagaWifi(); }
    }
    /** Android avisa una vez de cada teléfono del wifi: si esa conexión falla o se corta, aquí se reintenta. */
    private void repasa(int n) { h.postDelayed(() -> { if (!on || n != vuelta) return; for (Map.Entry<String, NsdServiceInfo> e : hallados.entrySet()) { boolean ya; synchronized (vias) { ya = vias.containsKey("w" + e.getKey()); } if (!ya) porResolver.add(e.getValue()); } resuelve(); repasa(n); }, 25000); }
    private void resuelve() {
        if (resolviendo || !on || nsd == null) return; NsdServiceInfo a = porResolver.poll(); if (a == null) return; String id = "w" + a.getServiceName(); synchronized (vias) { if (vias.containsKey(id)) { h.post(this::resuelve); return; } } resolviendo = true;
        try { nsd.resolveService(a, new NsdManager.ResolveListener() { public void onResolveFailed(NsdServiceInfo x, int e) { h.post(() -> { resolviendo = false; resuelve(); }); }
            public void onServiceResolved(NsdServiceInfo x) { new Thread(() -> { Socket k = null; try { k = new Socket(); k.connect(new InetSocketAddress(x.getHost(), x.getPort()), 5000); } catch (Exception e) { try { if (k != null) k.close(); } catch (Exception ignored) { } k = null; } final Socket f = k; h.post(() -> { resolviendo = false; if (f != null) { if (on) enchufa(f, id); else try { f.close(); } catch (Exception ignored) { } } resuelve(); }); }).start(); } }); } catch (Exception e) { resolviendo = false; }
    }
    private void enchufa(Socket k, String id) {
        try { k.setTcpNoDelay(true); k.setKeepAlive(true); final Via v = new Via(id); v.s = k; v.o = k.getOutputStream(); v.lista = true; pon(v); cambia(); final DataInputStream in = new DataInputStream(k.getInputStream());
            new Thread(() -> { try { while (true) { int n = in.readUnsignedByte(); if (n < 16 || n > TAM) break; byte[] b = new byte[n]; in.readFully(b); llega(id, b); } } catch (Exception ignored) { } h.post(() -> { Via x; synchronized (vias) { x = vias.get(id); } if (x == v) saca(id); }); }).start();
        } catch (Exception e) { try { k.close(); } catch (Exception ignored) { } }
    }
    private void apagaWifi() { try { if (nsd != null && bus != null) nsd.stopServiceDiscovery(bus); } catch (Exception ignored) { } try { if (nsd != null && reg != null) nsd.unregisterService(reg); } catch (Exception ignored) { } try { if (oye != null) oye.close(); } catch (Exception ignored) { } for (Via v : copia()) if (v.s != null) saca(v.id); bus = null; reg = null; oye = null; porResolver.clear(); hallados.clear(); resolviendo = false; }
    private void apaga() { apaga(true); }
    private void apaga(boolean aviso) { if (!on) return; on = false; olvidaDormida(); if (aviso) GymService.pon(getContext(), false, null, null, null); apagaBt(); apagaWifi(); try { if (rx != null) getContext().unregisterReceiver(rx); } catch (Exception ignored) { } rx = null; cambia(); }
}
