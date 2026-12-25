package app.ritmia.movil;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

/** Qué se bloquea y cuándo. Dos listas independientes, `REELS` y `APPS`, cada una con sus franjas. Todo se queda en el móvil. */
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
    static boolean bloquea(Context x, String lista, String app) { return elegidas(x, lista).contains(app) && enHorario(x, lista); }
    static boolean enHorario(Context x, String lista) { return Horario.cubre(horas(x, lista), ahora()); }
    /** Las apps que abren cualquier página web. */
    static Set<String> navegadores(Context x) {
        Set<String> s = new HashSet<>();
        for (ResolveInfo i : x.getPackageManager().queryIntentActivities(new Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com")).addCategory(Intent.CATEGORY_BROWSABLE), PackageManager.MATCH_ALL)) s.add(i.activityInfo.packageName);
        s.remove(x.getPackageName());
        return s;
    }
    static String hasta(Context x, String lista) { int m = ahora(); return Horario.diceHasta(m, Horario.hasta(horas(x, lista), m)); }
}
