package com.pandaria.fit;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;

/** 27 dic 2026 (Eddy) · Mantiene viva la radio de «En el gym» con la app minimizada o la pantalla apagada, con su aviso fijo a la vista.
    Se enciende con la app abierta y se apaga con la radio. No mira ni guarda nada: solo evita que Android duerma el Bluetooth. */
public class GymService extends Service {
    static final String CANAL = "pf_gym"; static final int NID = 2120;
    static volatile boolean viva = false;
    private PowerManager.WakeLock wl;

    static void pon(Context c, boolean on, String canal, String titulo, String texto) { pon(c, on, canal, titulo, texto, false); }
    /** reposo (29 dic): encendida sin entrenar. El aviso sigue, pero sin impedir que el teléfono duerma: así no gasta batería todo el día. */
    static void pon(Context c, boolean on, String canal, String titulo, String texto, boolean reposo) {
        try {
            Intent i = new Intent(c, GymService.class);
            if (!on) { c.stopService(i); return; }
            i.putExtra("canal", canal).putExtra("titulo", titulo).putExtra("texto", texto).putExtra("reposo", reposo);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception e) { android.util.Log.w("PandarIA", "gym: sin servicio", e); }
    }
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int flags, int id) {
        try { ServiceCompat.startForeground(this, NID, nota(i), Build.VERSION.SDK_INT >= 29 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE : 0); }
        catch (Exception e) { android.util.Log.w("PandarIA", "gym: sin primer plano", e); stopSelf(); return START_NOT_STICKY; }
        viva = true;
        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (i != null && i.getBooleanExtra("reposo", false)) { if (wl != null && wl.isHeld()) try { wl.release(); } catch (Exception ignored) { } wl = null; }
        else if (pm != null && wl == null) { wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "pandaria:gym"); wl.setReferenceCounted(false); wl.acquire(5 * 3600000L); }
        return START_NOT_STICKY;   // si el sistema cierra la app, la radio ya no existe: no se vuelve a levantar sola
    }
    private Notification nota(Intent i) {
        String canal = i == null ? null : i.getStringExtra("canal"), ti = i == null ? null : i.getStringExtra("titulo"), te = i == null ? null : i.getStringExtra("texto");
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm != null) { NotificationChannel c = new NotificationChannel(CANAL, canal == null ? "PandarIA Fit" : canal, NotificationManager.IMPORTANCE_LOW); c.setShowBadge(false); nm.createNotificationChannel(c); }
        int ic = getResources().getIdentifier("ic_stat_pandaria", "drawable", getPackageName());
        Intent abrir = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CANAL).setSmallIcon(ic != 0 ? ic : getApplicationInfo().icon).setContentTitle(ti == null ? "PandarIA Fit" : ti).setContentText(te).setStyle(new NotificationCompat.BigTextStyle().bigText(te))
            .setContentIntent(PendingIntent.getActivity(this, 2120, abrir, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0))).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false);
        return b.build();
    }
    // la persona quitó la app de recientes: la radio se va con ella hasta que la abra otra vez, igual que en el iPhone
    @Override public void onTaskRemoved(Intent i) { PandaGymPlugin.quita(); stopSelf(); super.onTaskRemoved(i); }
    @Override public void onDestroy() { viva = false; if (wl != null && wl.isHeld()) try { wl.release(); } catch (Exception ignored) { } wl = null; super.onDestroy(); }
}
