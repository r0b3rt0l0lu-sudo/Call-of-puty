package app.ritmia.movil;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.Base64;
import android.view.View;
import android.widget.RemoteViews;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Los seis widgets. Cada uno enseña la última imagen que mandó Ritmia; pasada la medianoche, la del día siguiente en blanco. */
public abstract class Widget extends AppWidgetProvider {
    public static class Firma extends Widget { @Override String id() { return "firma"; } }
    public static class Objeto extends Widget { @Override String id() { return "objeto"; } }
    public static class Vacia extends Widget { @Override String id() { return "vacia"; } }
    public static class Dia extends Widget { @Override String id() { return "dia"; } }
    public static class Siguiente extends Widget { @Override String id() { return "siguiente"; } }
    public static class Semana extends Widget { @Override String id() { return "semana"; } }
    static final Map<String, Class<? extends Widget>> CLASES = new LinkedHashMap<>();
    static { CLASES.put("firma", Firma.class); CLASES.put("objeto", Objeto.class); CLASES.put("vacia", Vacia.class); CLASES.put("dia", Dia.class); CLASES.put("siguiente", Siguiente.class); CLASES.put("semana", Semana.class); }

    abstract String id();
    @Override public void onUpdate(Context x, AppWidgetManager w, int[] ids) { w.updateAppWidget(ids, vista(x, id())); }

    private static SharedPreferences datos(Context x) { return x.getSharedPreferences("widgets", Context.MODE_PRIVATE); }
    private static File imagen(Context x, String id, String cual) { return new File(x.getFilesDir(), id + "-" + cual + ".webp"); }
    private static void refresca(Context x, String id) { x.getSystemService(AppWidgetManager.class).updateAppWidget(new ComponentName(x, CLASES.get(id)), vista(x, id)); }

    static JSONArray puestos(Context x) {
        JSONArray l = new JSONArray();
        for (Map.Entry<String, Class<? extends Widget>> e : CLASES.entrySet()) if (x.getSystemService(AppWidgetManager.class).getAppWidgetIds(new ComponentName(x, e.getValue())).length > 0) l.put(e.getKey());
        return l;
    }

    static void guarda(Context x, JSONObject m) throws JSONException {
        String id = m.getString("id"), cual = m.getString("cual"), k = id + "-" + cual;
        if (!CLASES.containsKey(id) || !(cual.equals("hoy") || cual.equals("luego"))) throw new IllegalArgumentException(k);
        File f = imagen(x, id, cual), nuevo = new File(f.getPath() + ".n");
        try (FileOutputStream o = new FileOutputStream(nuevo)) { o.write(Base64.decode(m.getString("img"), Base64.DEFAULT)); } catch (IOException e) { android.util.Log.w("Ritmia", "Sin espacio para el widget", e); return; }
        if (!nuevo.renameTo(f)) return;
        datos(x).edit().putString(id + "-fecha", LocalDate.parse(m.getString("hoy")).toString()).putString(k + "-dice", m.getString("dice")).putString(k + "-hecho", m.getString("hecho")).apply();
        refresca(x, id);
    }

    static void borra(Context x) {
        datos(x).edit().clear().apply();
        for (String id : CLASES.keySet()) { imagen(x, id, "hoy").delete(); imagen(x, id, "luego").delete(); refresca(x, id); }
    }

    private static PendingIntent abre(Context x, String id, String ruta) {
        Intent i = new Intent(x, Inicio.class).setData(Uri.parse("ritmia://widget/" + id + ruta)).putExtra(Inicio.RUTA, ruta).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP); // los datos distinguen un aviso de otro
        return PendingIntent.getActivity(x, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static RemoteViews vista(Context x, String id) {
        SharedPreferences d = datos(x);
        String hoy = LocalDate.now().toString(), cual = hoy.compareTo(d.getString(id + "-fecha", hoy)) > 0 ? "luego" : "hoy", k = id + "-" + cual, hecho = d.getString(k + "-hecho", "");
        RemoteViews v = new RemoteViews(x.getPackageName(), R.layout.widget);
        Bitmap img = BitmapFactory.decodeFile(imagen(x, id, cual).getPath());
        v.setViewVisibility(R.id.vacio, img == null ? View.VISIBLE : View.GONE);
        v.setImageViewBitmap(R.id.imagen, img);
        v.setContentDescription(R.id.imagen, d.getString(k + "-dice", ""));
        v.setOnClickPendingIntent(android.R.id.background, abre(x, id, id.equals("semana") ? "/semana" : "/"));
        v.setViewVisibility(R.id.zona, img != null && !hecho.isEmpty() ? View.VISIBLE : View.GONE);
        if (!hecho.isEmpty()) v.setOnClickPendingIntent(R.id.hecho, abre(x, id, "/?hecho=" + Uri.encode(hecho) + "&d=" + hoy));
        return v;
    }
}
