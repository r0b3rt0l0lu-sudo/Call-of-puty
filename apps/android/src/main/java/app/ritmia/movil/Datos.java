package app.ritmia.movil;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.telecom.TelecomManager;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.text.Collator;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** El estado de Bloqueo como lo leen las pantallas (packages/ui/src/components/Bloqueo.tsx) y los cambios que piden, desde la app sin conexión (Pantalla) o desde Ritmia (Inicio). */
final class Datos {
    private Datos() { }
    private static String cual(String l) { if (!l.equals(Reglas.REELS) && !l.equals(Reglas.APPS)) throw new IllegalArgumentException(l); return l; }
    static JSONObject estado(Context c) throws JSONException {
        int m = Reglas.ahora();
        JSONArray cortos = new JSONArray();
        for (String id : Reglas.PANTALLAS.keySet()) { JSONObject a = app(c, id); if (a.has("i")) cortos.put(a); }
        return new JSONObject().put("cortos", cortos).put("permiso", Vigia.encendido(c)).put("dia", m / Horario.DIA).put("minuto", m % Horario.DIA).put("reels", lista(c, Reglas.REELS, m)).put("apps", lista(c, Reglas.APPS, m)).put("sesion", Reglas.sesion(c)).put("voz", Voz.segundos(c)).putOpt("historia", historia(c));
    }
    private static JSONObject historia(Context c) throws JSONException {
        Map<LocalDate, Integer> l = new TreeMap<>();
        LocalDate ini = Reglas.historia(c, l);
        if (ini == null) return null;
        JSONObject d = new JSONObject();
        for (Map.Entry<LocalDate, Integer> e : l.entrySet()) d.put(e.getKey().toString(), e.getValue());
        return new JSONObject().put("ini", ini.toString()).put("dias", d);
    }
    static void elige(Context c, String l, String app, boolean on) {
        Set<String> s = Reglas.elegidas(c, cual(l));
        if (on) s.add(app); else s.remove(app);
        Reglas.ponElegidas(c, l, s);
    }
    /** Cambia una franja por otra. `viejo` vacío añade y `nuevo` vacío quita. */
    static void horario(Context c, String l, String viejo, String nuevo) {
        TreeSet<Horario> h = Reglas.horas(c, cual(l));
        if (!viejo.isEmpty()) h.remove(Horario.lee(viejo));
        if (!nuevo.isEmpty()) h.add(Horario.lee(nuevo));
        Reglas.ponHoras(c, l, h);
    }

    static void estudio(Context c, String l, boolean on) { Reglas.ponEstudio(c, cual(l), on); }
    /** Minutos al día para una app; 0 lo quita. */
    static void tope(Context c, String l, String app, int min) { Reglas.ponTope(c, cual(l), app, min); }

    static JSONObject app(Context c, String id) throws JSONException {
        PackageManager p = c.getPackageManager();
        JSONObject o = new JSONObject().put("id", id);
        try { o.put("n", p.getApplicationInfo(id, 0).loadLabel(p).toString()); o.put("i", imagen(p.getApplicationIcon(id))); } catch (PackageManager.NameNotFoundException e) { o.put("n", id); }
        return o.putOpt("web", Sitios.de(id));
    }
    @SuppressWarnings("deprecation") // WEBP a secas vale desde Android 8
    private static String imagen(Drawable d) {
        Bitmap b = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888);
        d.setBounds(0, 0, 96, 96); d.draw(new Canvas(b));
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.WEBP, 80, o); // pequeño: el estado entero viaja a Ritmia en un mensaje
        return "data:image/webp;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    }
    private static JSONObject lista(Context c, String l, int m) throws JSONException {
        JSONArray on = new JSONArray(), horas = new JSONArray();
        for (String id : Reglas.elegidas(c, l)) on.put(app(c, id).put("tope", Reglas.tope(c, l, id)).put("uso", Reglas.segundos(c, l, id)).put("fin", Reglas.agotado(c, l, id)));
        TreeSet<Horario> h = Reglas.horas(c, l);
        for (Horario x : h) horas.put(new JSONObject().put("id", x.toString()).put("dias", x.dias).put("de", x.de).put("a", x.a).put("activa", x.cubre(m)));
        boolean ya = Horario.cubre(h, m), ses = !ya && Reglas.enSesion(c, l);
        int fin = ya ? Horario.hasta(h, m) : -1, ini = ya ? Horario.desde(h, m) : -1, falta = fin < 0 ? 0 : Math.floorMod(fin - m, Horario.SEMANA);
        int z = Horario.trasMedianoche(h, m), luego = Math.floorMod(z - m, Horario.SEMANA); // «tras»: la pausa de las apps que han agotado su tiempo de hoy
        JSONObject tras = new JSONObject().put("hasta", Horario.diceHasta(m, z)).put("falta", z < 0 ? 0 : luego).put("parte", z < 0 ? 1 : m % Horario.DIA / (double) (m % Horario.DIA + luego));
        return new JSONObject().put("tras", tras).put("on", on).put("horas", horas).put("hasta", ya ? Horario.diceHasta(m, fin) : ses ? Reglas.FIN_SESION : JSONObject.NULL).put("estudio", Reglas.estudio(c, l)).put("falta", falta).put("parte", fin < 0 ? 1 : 1 - falta / (double) (Math.floorMod(m - ini, Horario.SEMANA) + falta));
    }
    /** Las apps con icono, menos las que dejarían el móvil sin salida: Ritmia, Ajustes, el teléfono y la pantalla de inicio. */
    static JSONArray instaladas(Context c) throws JSONException {
        PackageManager p = c.getPackageManager();
        Set<String> fuera = new HashSet<>();
        fuera.add(c.getPackageName()); fuera.add("com.android.settings");
        TelecomManager tel = c.getSystemService(TelecomManager.class);
        if (tel != null) fuera.add(String.valueOf(tel.getDefaultDialerPackage()));
        for (ResolveInfo i : p.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)) fuera.add(i.activityInfo.packageName);
        Map<String, String> l = new TreeMap<>((x, y) -> { int n = Collator.getInstance().compare(x, y); return n != 0 ? n : x.compareTo(y); }); // «nombre\nid»: puede haber dos apps con el mismo nombre
        for (ResolveInfo i : p.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)) if (!fuera.contains(i.activityInfo.packageName)) l.put(i.activityInfo.applicationInfo.loadLabel(p) + "\n" + i.activityInfo.packageName, i.activityInfo.packageName);
        JSONArray r = new JSONArray();
        for (String id : l.values()) r.put(app(c, id));
        return r;
    }
}
