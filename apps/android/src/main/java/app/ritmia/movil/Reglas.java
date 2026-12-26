package app.ritmia.movil;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

/** Qué se bloquea y cuándo. Dos listas independientes, `REELS` y `APPS`, cada una con sus franjas; además, cada app puede tener un tope de minutos al día. Todo se queda en el móvil. */
final class Reglas {
    static final String REELS = "reels", APPS = "apps";
    /** Las pantallas de vídeo corto que se reconocen, por el nombre interno que les da cada app. Si una app lo cambia, hay que cambiarlo aquí. */
    static final Map<String, String[]> PANTALLAS = new LinkedHashMap<>();
    static {
        PANTALLAS.put("com.instagram.android", new String[]{"clips_viewer_view_pager"});
        PANTALLAS.put("com.google.android.youtube", new String[]{"reel_recycler", "reel_player_page_container", "reel_watch_player"});
    }

    static SharedPreferences datos(Context x) { return x.getSharedPreferences("bloqueo", Context.MODE_PRIVATE); }
    static Set<String> elegidas(Context x, String lista) { return new TreeSet<>(datos(x).getStringSet(lista, Collections.emptySet())); }
    static void ponElegidas(Context x, String lista, Set<String> s) { datos(x).edit().putStringSet(lista, new HashSet<>(s)).apply(); }
    /** De entrada, de lunes a viernes de 9:00 a 14:00 y todas las noches de 22:00 a 7:00. */
    static TreeSet<Horario> horas(Context x, String lista) {
        TreeSet<Horario> l = new TreeSet<>();
        for (String s : datos(x).getStringSet(lista + ".horas", new HashSet<>(Arrays.asList("31,540,840", "127,1320,420")))) l.add(Horario.lee(s));
        return l;
    }
    static void ponHoras(Context x, String lista, Set<Horario> l) {
        Set<String> s = new HashSet<>();
        for (Horario h : l) s.add(h.toString());
        datos(x).edit().putStringSet(lista + ".horas", s).apply();
    }
    static int ahora() { LocalDateTime t = LocalDateTime.now(); return (t.getDayOfWeek().getValue() - 1) * Horario.DIA + t.getHour() * 60 + t.getMinute(); }
    static boolean bloquea(Context x, String lista, String app) { return elegidas(x, lista).contains(app) && (enHorario(x, lista) || agotado(x, lista, app) || enSesion(x, lista)); }

    /** ¿Se bloquea también mientras corre el cronómetro de Ritmia? */
    static boolean estudio(Context x, String lista) { return datos(x).getBoolean(lista + ".estudio", false); }
    static void ponEstudio(Context x, String lista, boolean on) { datos(x).edit().putBoolean(lista + ".estudio", on).apply(); }
    /** Cuándo empezó la sesión del cronómetro; 0 si no hay. Las pausas no la acaban. */
    static void ponSesion(Context x, long ini) { if (ini != datos(x).getLong("sesion", 0)) datos(x).edit().putLong("sesion", ini).apply(); }
    /** A las doce horas se da por olvidada: sin esto, un cronómetro sin parar dejaría las apps cerradas para siempre. */
    static boolean sesion(Context x) { long d = System.currentTimeMillis() - datos(x).getLong("sesion", 0); return d >= 0 && d < 12 * 3_600_000L; }
    static boolean enSesion(Context x, String lista) { return estudio(x, lista) && sesion(x); }
    static final String FIN_SESION = "hasta que termine la sesión";

    /** Minutos al día; 0 es sin tope. */
    static int tope(Context x, String lista, String app) { return datos(x).getInt(lista + ".tope." + app, 0); }
    static void ponTope(Context x, String lista, String app, int min) {
        if (min < 0 || min >= Horario.DIA) throw new IllegalArgumentException(app + " " + min);
        datos(x).edit().putInt(lista + ".tope." + app, min).apply();
    }
    /** Lo usado hoy. Aparte de los ajustes, porque cambia cada pocos segundos; al empezar otro día solo queda el total, en `historia`. */
    private static SharedPreferences usos(Context x) { return x.getSharedPreferences("uso", Context.MODE_PRIVATE); }
    static int segundos(Context x, String lista, String app) { SharedPreferences u = usos(x); return u.getLong("dia", 0) == LocalDate.now().toEpochDay() ? u.getInt(lista + "." + app, 0) : 0; }
    static void suma(Context x, String lista, String app, int seg) {
        int n = segundos(x, lista, app) + seg;
        long hoy = LocalDate.now().toEpochDay();
        SharedPreferences.Editor e = usos(x).edit();
        if (usos(x).getLong("dia", 0) != hoy) { archiva(x, hoy); e.clear().putLong("dia", hoy); }
        e.putInt(lista + "." + app, n).apply();
    }
    /** Segundos de cada día (días desde 1970) en las apps elegidas. `ini` es el primero que se contó: desde entonces, un día que falta es un día sin usarlas.
        shortcut: también si el permiso estuvo quitado; apuntar los días con el servicio encendido si alguien lo nota. */
    private static SharedPreferences historia(Context x) { return x.getSharedPreferences("historia", Context.MODE_PRIVATE); }
    static void empiezaHistoria(Context x) { if (!historia(x).contains("ini")) historia(x).edit().putLong("ini", LocalDate.now().toEpochDay()).apply(); }
    private static void archiva(Context x, long hoy) {
        SharedPreferences.Editor e = historia(x).edit();
        long dia = usos(x).getLong("dia", 0);
        if (dia > 0) e.putInt("d" + dia, total(usos(x).getAll()));
        for (String k : historia(x).getAll().keySet()) if (k.startsWith("d") && Long.parseLong(k.substring(1)) < hoy - 70) e.remove(k);
        e.apply();
    }
    /** Los Reels también son tiempo de Instagram: si se cuentan los dos, vale el mayor. */
    static int total(Map<String, ?> uso) {
        Map<String, Integer> l = new HashMap<>();
        for (Map.Entry<String, ?> e : uso.entrySet()) if (e.getValue() instanceof Integer) l.merge(e.getKey().substring(e.getKey().indexOf('.') + 1), (Integer) e.getValue(), Math::max);
        int n = 0;
        for (int v : l.values()) n += v;
        return n;
    }
    /** Primer día contado, o null, y los segundos de cada uno. */
    static LocalDate historia(Context x, Map<LocalDate, Integer> dias) {
        for (Map.Entry<String, ?> e : historia(x).getAll().entrySet()) if (e.getKey().startsWith("d")) dias.put(LocalDate.ofEpochDay(Long.parseLong(e.getKey().substring(1))), (Integer) e.getValue());
        long dia = usos(x).getLong("dia", 0), ini = historia(x).getLong("ini", 0);
        if (dia > 0) dias.put(LocalDate.ofEpochDay(dia), total(usos(x).getAll()));
        return ini == 0 ? null : LocalDate.ofEpochDay(ini);
    }
    static boolean agotado(Context x, String lista, String app) { int t = tope(x, lista, app); return t > 0 && segundos(x, lista, app) >= t * 60; }
    static boolean enHorario(Context x, String lista) { return Horario.cubre(horas(x, lista), ahora()); }
    /** Las apps que abren cualquier página web. */
    static Set<String> navegadores(Context x) {
        Set<String> s = new HashSet<>();
        for (ResolveInfo i : x.getPackageManager().queryIntentActivities(new Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com")).addCategory(Intent.CATEGORY_BROWSABLE), PackageManager.MATCH_ALL)) s.add(i.activityInfo.packageName);
        s.remove(x.getPackageName());
        return s;
    }
    static String hasta(Context x, String lista, String app) { int m = ahora(); Set<Horario> h = horas(x, lista); return !agotado(x, lista, app) && !enHorario(x, lista) ? FIN_SESION : Horario.diceHasta(m, agotado(x, lista, app) ? Horario.trasMedianoche(h, m) : Horario.hasta(h, m)); }
}
