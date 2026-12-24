package com.pandaria.fit;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import java.io.*;
import java.lang.reflect.Method;
import org.json.*;

/** Solo en la APK de prueba (src/debug): pinta los widgets con su código de verdad y los guarda como imagen. */
public class PruebaWidgets extends Activity {
    JSONObject datos(String l) throws Exception {
        InputStream in = getAssets().open("widgets-" + l + ".json");
        ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; int n;
        while ((n = in.read(b)) > 0) o.write(b, 0, n);
        JSONObject d = new JSONObject(o.toString("UTF-8").replace("@HOY@", Widgets.today()));
        return d;
    }
    void foto(String n, RemoteViews v, int w, int h) throws Exception {
        float k = getResources().getDisplayMetrics().density;
        FrameLayout f = new FrameLayout(this);
        View x = v.apply(this, f);
        f.addView(x, new FrameLayout.LayoutParams(-1, -1));
        int W = (int) (w * k), H = (int) (h * k);
        for (int i = 0; i < 2; i++) { f.measure(View.MeasureSpec.makeMeasureSpec(W, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(H, View.MeasureSpec.EXACTLY)); f.layout(0, 0, W, H); }
        Bitmap b = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888); f.draw(new Canvas(b));
        FileOutputStream o = new FileOutputStream(new File(getFilesDir(), "w-" + n + ".png")); b.compress(Bitmap.CompressFormat.PNG, 100, o); o.close();
    }
    RemoteViews pinta(String m, JSONObject d, int... x) throws Exception {
        for (Method q : Widgets.class.getDeclaredMethods()) if (q.getName().equals(m) && q.getReturnType() == RemoteViews.class) {
            q.setAccessible(true);
            Object[] a = new Object[2 + x.length]; a[0] = this; a[1] = d; for (int i = 0; i < x.length; i++) a[2 + i] = x[i];
            return (RemoteViews) q.invoke(null, a);
        }
        throw new Exception("no está " + m);
    }
    @Override protected void onCreate(Bundle s) {
        super.onCreate(s);
        int mal = 0;
        for (String l : new String[]{"es", "en", "pt"}) try {
            JSONObject d = datos(l), g = datos(l), lleno = datos(l);
            g.put("prem", false); g.getJSONObject("mp").remove("liga"); lleno.getJSONObject("water").put("ml", 9000);
            for (int[] t : new int[][]{{150, 150}, {168, 190}}) {
                String z = l + "-" + t[0];
                foto(z + "-agua", pinta("water", d, t[0], t[1]), t[0], t[1]);
                foto(z + "-aguallena", pinta("water", lleno, t[0], t[1]), t[0], t[1]);
                foto(z + "-mp", pinta("mp", d, t[1]), t[0], t[1]);
                foto(z + "-mpgratis", pinta("mp", g, t[1]), t[0], t[1]);
                foto(z + "-receta", pinta("receta", d), t[0], t[1]);
            }
            foto(l + "-fila", pinta("water", d, 330, 75), 330, 75);
            foto(l + "-fila2", pinta("water", d, 150, 75), 150, 75);
            foto(l + "-recetagr", pinta("receta", d), 330, 150);
            JSONObject sin = datos(l); sin.remove("receta"); sin.remove("masc");
            foto(l + "-sinreceta", pinta("receta", sin), 150, 150);
            foto(l + "-sinmasc", pinta("water", sin, 150, 150), 150, 150);
        } catch (Throwable e) { mal++; Log.e("PRUEBAW", l, e); }
        Log.i("PRUEBAW", "FIN mal=" + mal);
    }
}
