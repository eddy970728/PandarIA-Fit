package com.pandaria.fit;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.JSONObject;

/**
 * Ronda 3 (26 dic 2026): salidas con GPS, también con la pantalla apagada.
 * Solo funciona mientras dura una salida que la persona empezó, con su notificación fija a la vista.
 * Cada punto se escribe en un archivo del teléfono (salida.csv) en cuanto llega: si el sistema cierra la app, no se pierde nada.
 * Las cuentas (distancia, ritmo, paradas) las hace la app con www/gps.js; aquí no sale nada del teléfono.
 */
public class SalidaService extends Service implements LocationListener, SensorEventListener {
    static final String ACT_EMPEZAR = "pf.GPS_EMPEZAR", ACT_PAUSA = "pf.GPS_PAUSA", ACT_SEGUIR = "pf.GPS_SEGUIR", ACT_TEXTO = "pf.GPS_TEXTO", ACT_PARAR = "pf.GPS_PARAR";
    static final String CANAL = "pf_salida", PREFS = "pf_salida";
    static final int NID = 2110;
    static volatile boolean viva = false;

    private LocationManager lm;
    private SensorManager sm;
    private PowerManager.WakeLock wl;
    private BufferedWriter out;
    private final Handler h = new Handler(Looper.getMainLooper());
    private JSONObject cfg = new JSONObject();
    private boolean pausa = false, arrancada = false;
    private float presion0 = 0, alturaBar = Float.NaN, suave = 0;
    private int n = 0;   // línea del archivo
    private long pausaDesde = 0, pausado = 0;

    static File archivo(Context c) { return new File(c.getFilesDir(), "salida.csv"); }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String a = intent == null ? null : intent.getAction();
        SharedPreferences p = prefs(this);
        // sin intent: el sistema cerró la app y la vuelve a levantar; se sigue con la misma salida
        if (a == null) { if (!p.getBoolean("activa", false)) { fin(); return START_NOT_STICKY; } a = "pf.GPS_VOLVER"; }
        if (ACT_PARAR.equals(a)) { fin(); return START_NOT_STICKY; }
        try { cfg = new JSONObject(p.getString("cfg", "{}")); } catch (Exception e) { cfg = new JSONObject(); }
        pausa = p.getBoolean("pausa", false); pausado = p.getLong("pausado", 0); pausaDesde = p.getLong("pausaDesde", 0);
        if (!primerPlano()) { fin(); return START_NOT_STICKY; }
        if (!arrancada) arrancar(ACT_EMPEZAR.equals(a));
        if (ACT_PAUSA.equals(a) && !pausa) { pausa = true; pausaDesde = System.currentTimeMillis(); marca("P"); guardarPausa(); ancla = null; avanza(null); }
        else if (ACT_SEGUIR.equals(a) && pausa) { pausa = false; pausado += Math.max(0, System.currentTimeMillis() - pausaDesde); pausaDesde = 0; marca("S"); guardarPausa(); ancla = null; avanza(null); }
        else if (ACT_TEXTO.equals(a)) { }
        avisar();
        return START_STICKY;
    }

    private void guardarPausa() { prefs(this).edit().putBoolean("pausa", pausa).putLong("pausado", pausado).putLong("pausaDesde", pausaDesde).apply(); }

    private boolean primerPlano() {
        try {
            ServiceCompat.startForeground(this, NID, nota(), Build.VERSION.SDK_INT >= 29 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION : 0);
            return true;
        } catch (Exception e) { android.util.Log.w("PandarIA", "salida: sin primer plano", e); return false; }
    }

    private void arrancar(boolean nueva) {
        arrancada = true; viva = true;
        lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
        sm = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (pm != null) { wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "pandaria:salida"); wl.setReferenceCounted(false); wl.acquire(12 * 3600000L); }
        try { out = new BufferedWriter(new OutputStreamWriter(new FileOutputStream(archivo(this), !nueva), StandardCharsets.UTF_8)); } catch (Exception e) { out = null; }
        n = 0; if (!nueva) { try (java.io.BufferedReader b = new java.io.BufferedReader(new java.io.FileReader(archivo(this)))) { while (b.readLine() != null) n++; } catch (Exception ignored) { } marca("R"); }
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED && lm != null) {
            // el GPS del teléfono, un punto por segundo: da la rapidez medida por el propio sensor, que es lo más fiable
            try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 0f, this, Looper.getMainLooper()); } catch (Exception e) { marca("E"); }
        } else marca("E");
        if (sm != null) { Sensor b = sm.getDefaultSensor(Sensor.TYPE_PRESSURE); if (b != null) sm.registerListener(this, b, SensorManager.SENSOR_DELAY_NORMAL); }
        // pasos del propio teléfono, si la persona dio el permiso: comprueban lo que dice el GPS
        if (nueva) { pasos = 0; } else pasos = prefs(this).getInt("pasos", 0);
        if (sm != null && (Build.VERSION.SDK_INT < 29 || checkSelfPermission("android.permission.ACTIVITY_RECOGNITION") == PackageManager.PERMISSION_GRANTED)) {
            Sensor c = sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
            if (c != null) { cuenta0 = -1; pasosU = pasos; try { if (sm.registerListener(this, c, SensorManager.SENSOR_DELAY_NORMAL, 0)) escribir("#T," + System.currentTimeMillis() + "," + pasos + ",0"); } catch (Exception ignored) { } }
        }
        ancla = null; avanza(null); h.removeCallbacks(vigila); h.postDelayed(vigila, 15000);
    }
    // 2 ene 2027 (Eddy) · 5 minutos sin avanzar: un aviso «¿Terminaste?», también con la pantalla apagada. Uno por parada.
    // Avanza si se aleja de donde estaba o si da pasos de verdad; en pausa a mano cuenta el tiempo de la pausa.
    static final String CANAL_P = "pf_salida_parada"; static final int NID_P = 2113;
    private Location ancla = null; private long anclaT = 0; private int anclaPasos = 0; private boolean avisado = false;
    private void avanza(Location l) { if (l != null) ancla = l; anclaT = SystemClock.elapsedRealtime(); anclaPasos = pasos; if (avisado) { avisado = false; quitaParada(); } }
    private void quitaParada() { NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE); if (nm != null) try { nm.cancel(NID_P); } catch (Exception ignored) { } }
    private void miraParada() {
        if (!arrancada || avisado || anclaT == 0 || SystemClock.elapsedRealtime() - anclaT < 300000L) return;
        avisado = true; String t = cfg.optString("paradoT", ""); NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (t.isEmpty() || nm == null || PandaGpsPlugin.visible) return;   // con la app delante lo pregunta ella
        try {
            if (Build.VERSION.SDK_INT >= 26) { NotificationChannel c = new NotificationChannel(CANAL_P, t, NotificationManager.IMPORTANCE_HIGH); c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); nm.createNotificationChannel(c); }
            int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0), ic = getResources().getIdentifier("ic_stat_pandaria", "drawable", getPackageName());
            Intent abrir = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse("pandariafit://salida"), this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            nm.notify(NID_P, new NotificationCompat.Builder(this, CANAL_P).setSmallIcon(ic != 0 ? ic : getApplicationInfo().icon).setContentTitle(t).setContentText(cfg.optString("paradoX", "")).setStyle(new NotificationCompat.BigTextStyle().bigText(cfg.optString("paradoX", "")))
                .setContentIntent(PendingIntent.getActivity(this, 2113, abrir, f)).setAutoCancel(true).setPriority(NotificationCompat.PRIORITY_HIGH).setDefaults(NotificationCompat.DEFAULT_ALL).setVisibility(NotificationCompat.VISIBILITY_PUBLIC).build());
        } catch (Exception ignored) { }
    }
    private int pasos = 0, pasosU = 0; private float cuenta0 = -1; private long pasoT = 0;
    // línea «#T,hora ms,pasos,0»: acumulado desde que empezó la salida, como mucho una por segundo. El sensor cuenta desde que se encendió el teléfono
    private void paso(SensorEvent e) {
        float c = e.values[0]; if (cuenta0 < 0 || c < cuenta0) { cuenta0 = c; return; }
        pasos += Math.round(c - cuenta0); cuenta0 = c; if (pasos == pasosU) return; if (!pausa && pasos - anclaPasos >= 20) avanza(null);
        long t = System.currentTimeMillis() - Math.max(0, Math.min(15000, (SystemClock.elapsedRealtimeNanos() - e.timestamp) / 1000000L));
        if (t - pasoT < 1000) return;
        pasoT = t; pasosU = pasos; prefs(this).edit().putInt("pasos", pasos).apply(); escribir("#T," + t + "," + pasos + ",0");
    }

    private final Runnable vigila = new Runnable() { @Override public void run() { vaciar(); miraParada(); if (arrancada) h.postDelayed(this, 15000); } };

    @Override
    public void onSensorChanged(SensorEvent e) {
        if (e.sensor.getType() == Sensor.TYPE_STEP_COUNTER) { paso(e); return; }
        float p = e.values[0]; if (!(p > 300 && p < 1100)) return;
        suave = suave == 0 ? p : suave + (p - suave) * .12f;
        if (presion0 == 0) { presion0 = prefs(this).getFloat("p0", 0); if (presion0 == 0) { presion0 = suave; prefs(this).edit().putFloat("p0", presion0).apply(); } }
        alturaBar = SensorManager.getAltitude(presion0, suave);
    }
    @Override public void onAccuracyChanged(Sensor s, int a) { }

    // línea: hora ms, latitud, longitud, precisión, rapidez (−1 si no hay), altitud, precisión de la altitud, altura del barómetro
    @Override
    public void onLocationChanged(Location l) {
        if (pausa || l == null) return;
        long edad = (SystemClock.elapsedRealtimeNanos() - l.getElapsedRealtimeNanos()) / 1000000L; if (edad > 10000) return;   // un punto viejo guardado por el teléfono no vale
        long t = System.currentTimeMillis() - Math.max(0, edad); float pr = l.hasAccuracy() ? l.getAccuracy() : 25f;
        if (pr <= 40) { if (ancla == null) ancla = l; else if (l.distanceTo(ancla) > Math.max(30f, 2 * pr)) avanza(l); }
        String v = l.hasSpeed() && !(Build.VERSION.SDK_INT >= 26 && l.hasSpeedAccuracy() && l.getSpeedAccuracyMetersPerSecond() > 1.5f) ? String.format(Locale.US, "%.2f", l.getSpeed()) : "-1";
        String va = Build.VERSION.SDK_INT >= 26 && l.hasVerticalAccuracy() ? String.format(Locale.US, "%.1f", l.getVerticalAccuracyMeters()) : "";
        String s = String.format(Locale.US, "%d,%.7f,%.7f,%.1f,%s,%s,%s,%s", t, l.getLatitude(), l.getLongitude(), l.hasAccuracy() ? l.getAccuracy() : 25f, v,
            l.hasAltitude() ? String.format(Locale.US, "%.1f", l.getAltitude()) : "", va, Float.isNaN(alturaBar) ? "" : String.format(Locale.US, "%.2f", alturaBar));
        escribir(s);
    }
    @Override public void onStatusChanged(String p, int s, Bundle b) { }
    @Override public void onProviderEnabled(String p) { marca("A"); }
    @Override public void onProviderDisabled(String p) { marca("X"); }

    private void escribir(String s) { try { if (out != null) { out.write(s); out.write('\n'); out.flush(); PandaGpsPlugin.punto(s, n++); } } catch (Exception ignored) { } }
    private void vaciar() { try { if (out != null) out.flush(); } catch (Exception ignored) { } }
    /** P pausa · S sigue · R la levantó el sistema · X ubicación apagada · A encendida · E sin permiso */
    private void marca(String m) { String s = "#" + m + "," + System.currentTimeMillis(); escribir(s); }

    private Notification nota() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            NotificationChannel c = new NotificationChannel(CANAL, cfg.optString("canal", "Salidas con GPS"), NotificationManager.IMPORTANCE_LOW);
            c.setShowBadge(false); c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); nm.createNotificationChannel(c);
        }
        int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        Intent abrir = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse("pandariafit://salida"), this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        long ini = prefs(this).getLong("ini", System.currentTimeMillis());
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CANAL)
            .setSmallIcon(getResources().getIdentifier("ic_stat_pandaria", "drawable", getPackageName()) != 0 ? getResources().getIdentifier("ic_stat_pandaria", "drawable", getPackageName()) : getApplicationInfo().icon)
            .setContentTitle(cfg.optString("titulo", "Salida en marcha")).setContentText(pausa ? cfg.optString("enPausa", "En pausa") : prefs(this).getString("texto", cfg.optString("midiendo", "Midiendo tu salida")))
            .setContentIntent(PendingIntent.getActivity(this, 2110, abrir, f)).setOngoing(true).setOnlyAlertOnce(true).setCategory(NotificationCompat.CATEGORY_WORKOUT)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setShowWhen(!pausa).setUsesChronometer(!pausa).setWhen(ini + pausado)
            .addAction(0, pausa ? cfg.optString("seguir", "Seguir") : cfg.optString("pausar", "Pausar"), PendingIntent.getService(this, pausa ? 2112 : 2111, new Intent(this, SalidaService.class).setAction(pausa ? ACT_SEGUIR : ACT_PAUSA), f));
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }
    private void avisar() { NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE); if (nm != null && arrancada) try { nm.notify(NID, nota()); } catch (Exception ignored) { } }

    private void fin() {
        arrancada = false; viva = false; h.removeCallbacks(vigila); quitaParada();
        try { if (lm != null) lm.removeUpdates(this); } catch (Exception ignored) { }
        try { if (sm != null) sm.unregisterListener(this); } catch (Exception ignored) { }
        try { if (out != null) out.close(); } catch (Exception ignored) { } out = null;
        if (wl != null && wl.isHeld()) try { wl.release(); } catch (Exception ignored) { }
        try { ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE); } catch (Exception ignored) { }
        stopSelf();
    }
    @Override public void onDestroy() { if (arrancada) { vaciar(); try { if (lm != null) lm.removeUpdates(this); if (sm != null) sm.unregisterListener(this); if (out != null) out.close(); } catch (Exception ignored) { } if (wl != null && wl.isHeld()) wl.release(); } viva = false; super.onDestroy(); }
}
