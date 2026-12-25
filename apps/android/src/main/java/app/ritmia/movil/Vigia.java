package app.ritmia.movil;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Rect;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.widget.Toast;
import java.util.ArrayDeque;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Servicio de accesibilidad: cierra las apps y los vídeos cortos elegidos durante su horario o al agotar su tiempo del día. Android solo le avisa de las apps elegidas; en el navegador lee la dirección de la página, y nada más. Solo guarda, en el móvil, los segundos de uso de hoy de las apps con tope. */
public class Vigia extends AccessibilityService {
    private static final long ESPERA = 900; // lo que tarda la app en cerrar la pantalla tras «atrás»; antes de eso, otro «atrás» sacaría de más
    private final Handler reloj = new Handler(Looper.getMainLooper());
    private final Runnable mira = this::mira;
    private final SharedPreferences.OnSharedPreferenceChangeListener cambia = (p, k) -> escucha();
    private final BroadcastReceiver instala = new BroadcastReceiver() { @Override public void onReceive(Context x, Intent i) { escucha(); } }; // puede ser un navegador nuevo
    private Set<String> navegadores = Collections.emptySet();
    /** Hasta este momento no se mira el navegador: se está abriendo una página nueva y aún se ve la bloqueada. */
    static long tregua;
    private static final long PASO = 5000; // cada cuánto se cuenta
    private final Runnable cuenta = this::cuenta;
    /** Lo que se veía en la última cuenta, con tope: «lista app». */
    private Set<String> visto = Collections.emptySet();
    private String appVista = "";
    private long desde;
    private int fuera;
    private boolean conTope, contando;
    private long ultimo;
    private int intentos;
    private boolean pendiente;

    static boolean encendido(Context x) {
        String s = Settings.Secure.getString(x.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        if (s != null) for (String c : s.split(":")) if (new ComponentName(x, Vigia.class).equals(ComponentName.unflattenFromString(c))) return true;
        return false;
    }

    @Override public void onCreate() { super.onCreate(); Reglas.datos(this).registerOnSharedPreferenceChangeListener(cambia); IntentFilter f = new IntentFilter(Intent.ACTION_PACKAGE_ADDED); f.addDataScheme("package"); registerReceiver(instala, f); }
    @Override protected void onServiceConnected() { escucha(); }
    @Override public void onDestroy() { unregisterReceiver(instala); Reglas.datos(this).unregisterOnSharedPreferenceChangeListener(cambia); reloj.removeCallbacks(mira); reloj.removeCallbacks(cuenta); super.onDestroy(); }
    @Override public void onInterrupt() { }

    /** Limita los avisos a las apps elegidas. La lista vacía significaría «todas», así que Ritmia va siempre. */
    private void escucha() {
        AccessibilityServiceInfo i = getServiceInfo();
        if (i == null) return;
        Set<String> s = Reglas.elegidas(this, Reglas.APPS);
        s.addAll(Reglas.elegidas(this, Reglas.REELS));
        conTope = false;
        for (String l : new String[]{Reglas.APPS, Reglas.REELS}) for (String a : Reglas.elegidas(this, l)) conTope |= Reglas.tope(this, l, a) > 0;
        boolean web = false;
        for (String a : s) web |= Sitios.de(a) != null;
        navegadores = web ? Reglas.navegadores(this) : Collections.emptySet();
        s.addAll(navegadores);
        s.add(getPackageName());
        i.packageNames = s.toArray(new String[0]);
        setServiceInfo(i);
    }

    @Override public void onAccessibilityEvent(AccessibilityEvent e) {
        if (getPackageName().contentEquals(String.valueOf(e.getPackageName()))) return;
        if (!pendiente) mira();
        if (conTope && !contando) { contando = true; fuera = 0; visto = Collections.emptySet(); cuenta(); }
    }

    /** Suma el tiempo de lo que sigue en pantalla. Se repite sola, porque un vídeo puede no dar avisos, y para medio minuto después de salir. */
    private void cuenta() {
        long ahora = SystemClock.uptimeMillis();
        int seg = Math.round(Math.min(ahora - desde, 2 * PASO) / 1000f);
        Set<String> v = viendo();
        boolean ya = false;
        for (String k : v) if (visto.contains(k)) {
            String[] p = k.split(" ");
            int tope = Reglas.tope(this, p[0], p[1]) * 60, antes = Reglas.segundos(this, p[0], p[1]);
            Reglas.suma(this, p[0], p[1], seg);
            if (antes < tope - 60 && antes + seg >= tope - 60) avisa("Queda 1 min de " + nombre(p[0], p[1]) + " por hoy");
            ya |= antes + seg >= tope;
        }
        visto = v; desde = ahora;
        if (ya && !pendiente) mira();
        fuera = v.isEmpty() ? fuera + 1 : 0;
        contando = conTope && fuera < 6;
        if (contando) reloj.postDelayed(cuenta, PASO);
    }
    private Set<String> viendo() {
        AccessibilityNodeInfo raiz = getSystemService(PowerManager.class).isInteractive() ? getRootInActiveWindow() : null;
        String app = raiz == null || raiz.getPackageName() == null ? "" : raiz.getPackageName().toString(), d = navegadores.contains(app) ? direccion(raiz) : null;
        if ("".equals(d) && app.equals(appVista)) return visto; // la barra se esconde al bajar por la página: sigue siendo la misma
        appVista = app;
        Set<String> v = new HashSet<>();
        for (String a : Reglas.elegidas(this, Reglas.APPS)) if (Reglas.tope(this, Reglas.APPS, a) > 0 && (a.equals(app) || d != null && Sitios.esDe(d, a))) v.add(Reglas.APPS + " " + a);
        for (String a : Reglas.elegidas(this, Reglas.REELS)) if (Reglas.tope(this, Reglas.REELS, a) > 0 && (a.equals(app) ? enCortos(raiz, app) : d != null && Sitios.corto(d, a))) v.add(Reglas.REELS + " " + a);
        return v;
    }
    private String nombre(String lista, String app) {
        if (lista.equals(Reglas.REELS)) return Reglas.PANTALLAS.get(app)[0].startsWith("clips") ? "Reels" : "Shorts";
        try { return getPackageManager().getApplicationInfo(app, 0).loadLabel(getPackageManager()).toString(); } catch (PackageManager.NameNotFoundException e) { return app; }
    }
    private void avisa(String t) { Toast.makeText(this, t, Toast.LENGTH_SHORT).show(); }

    private void luego(long ms) { pendiente = true; reloj.postDelayed(mira, ms); }

    private void mira() {
        pendiente = false;
        long falta = ultimo + ESPERA - SystemClock.uptimeMillis();
        if (falta > 0) { luego(falta); return; }
        AccessibilityNodeInfo raiz = getRootInActiveWindow();
        String app = raiz == null || raiz.getPackageName() == null ? "" : raiz.getPackageName().toString();
        boolean entera = Reglas.bloquea(this, Reglas.APPS, app);
        String[] web = entera || !navegadores.contains(app) || SystemClock.uptimeMillis() < tregua ? null : enWeb(raiz);
        if (web != null) {
            ultimo = SystemClock.uptimeMillis();
            startActivity(new Intent(this, Parada.class).putExtra(Parada.APP, web[1]).putExtra(Parada.LISTA, web[0]).putExtra(Parada.WEB, app).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            return;
        }
        if (!entera && !(Reglas.bloquea(this, Reglas.REELS, app) && enCortos(raiz, app))) { intentos = 0; return; }
        ultimo = SystemClock.uptimeMillis();
        if (entera) { startActivity(new Intent(this, Parada.class).putExtra(Parada.APP, app).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; }
        if (intentos == 0) avisa(nombre(Reglas.REELS, app) + " en pausa " + Reglas.hasta(this, Reglas.REELS, app));
        performGlobalAction(++intentos > 3 ? GLOBAL_ACTION_HOME : GLOBAL_ACTION_BACK); // si «atrás» no la cierra, a la pantalla de inicio
        luego(ESPERA); // puede no llegar otro aviso si la pantalla se queda quieta
    }

    /** La lista y la app a las que pertenece la página abierta, si ahora están en pausa. Si no hay nada en pausa ni siquiera se lee la dirección. */
    private String[] enWeb(AccessibilityNodeInfo raiz) {
        String d = null;
        for (String l : new String[]{Reglas.APPS, Reglas.REELS}) for (String a : Reglas.elegidas(this, l)) {
            if (!Reglas.bloquea(this, l, a)) continue;
            if (d == null && (d = direccion(raiz)) == null) return null;
            if (l.equals(Reglas.APPS) ? Sitios.esDe(d, a) : Sitios.corto(d, a)) return new String[]{l, a};
        }
        return null;
    }
    /** Busca la barra de direcciones: lo primero que parece una dirección fuera de la página y de las listas (historial, marcadores). Así vale para cualquier navegador. Mientras se escribe en ella no cuenta. Vacía si hay una página pero no se ve su dirección. */
    private static String direccion(AccessibilityNodeInfo raiz) {
        ArrayDeque<AccessibilityNodeInfo> cola = new ArrayDeque<>();
        cola.add(raiz);
        String nada = null;
        for (int i = 0; i < 300 && !cola.isEmpty(); i++) {
            AccessibilityNodeInfo n = cola.remove();
            if ("android.webkit.WebView".contentEquals(String.valueOf(n.getClassName()))) { nada = ""; continue; }
            if (n.isEditable() && n.isFocused()) return null;
            String d = Sitios.direccion(n.getText());
            if (d == null) d = Sitios.direccion(n.getContentDescription());
            if (d != null) return d;
            if (n.getCollectionInfo() != null || n.isScrollable()) continue;
            for (int k = 0; k < n.getChildCount(); k++) { AccessibilityNodeInfo h = n.getChild(k); if (h != null) cola.add(h); }
        }
        return nada;
    }

    /** Solo cuenta si ocupa la mayor parte de la pantalla: Instagram y YouTube guardan estas vistas escondidas al salir. */
    private static boolean enCortos(AccessibilityNodeInfo raiz, String app) {
        Rect todo = new Rect(), r = new Rect();
        raiz.getBoundsInScreen(todo);
        for (String id : Reglas.PANTALLAS.get(app)) {
            List<AccessibilityNodeInfo> l = raiz.findAccessibilityNodeInfosByViewId(app + ":id/" + id);
            for (AccessibilityNodeInfo n : l) { n.getBoundsInScreen(r); if (n.isVisibleToUser() && r.intersect(todo) && r.height() * 2 > todo.height() && r.width() * 2 > todo.width()) return true; }
        }
        return false;
    }
}
