package app.ritmia.movil;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Rect;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.widget.Toast;
import java.util.List;
import java.util.Set;

/** Servicio de accesibilidad: cierra las apps y los vídeos cortos elegidos durante su horario. Android solo le avisa de las apps elegidas; no lee textos, no guarda nada y no envía nada. */
public class Vigia extends AccessibilityService {
    private static final long ESPERA = 900; // lo que tarda la app en cerrar la pantalla tras «atrás»; antes de eso, otro «atrás» sacaría de más
    private final Handler reloj = new Handler(Looper.getMainLooper());
    private final Runnable mira = this::mira;
    private final SharedPreferences.OnSharedPreferenceChangeListener cambia = (p, k) -> escucha();
    private long ultimo;
    private int intentos;
    private boolean pendiente;

    static boolean encendido(Context x) {
        String s = Settings.Secure.getString(x.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        if (s != null) for (String c : s.split(":")) if (new ComponentName(x, Vigia.class).equals(ComponentName.unflattenFromString(c))) return true;
        return false;
    }

    @Override protected void onServiceConnected() { Reglas.datos(this).registerOnSharedPreferenceChangeListener(cambia); escucha(); }
    @Override public void onDestroy() { Reglas.datos(this).unregisterOnSharedPreferenceChangeListener(cambia); reloj.removeCallbacks(mira); super.onDestroy(); }
    @Override public void onInterrupt() { }

    /** Limita los avisos a las apps elegidas. La lista vacía significaría «todas», así que Ritmia va siempre. */
    private void escucha() {
        AccessibilityServiceInfo i = getServiceInfo();
        if (i == null) return;
        Set<String> s = Reglas.elegidas(this, Reglas.APPS);
        s.addAll(Reglas.elegidas(this, Reglas.REELS));
        s.add(getPackageName());
        i.packageNames = s.toArray(new String[0]);
        setServiceInfo(i);
    }

    @Override public void onAccessibilityEvent(AccessibilityEvent e) { if (!getPackageName().contentEquals(String.valueOf(e.getPackageName())) && !pendiente) mira(); }

    private void luego(long ms) { pendiente = true; reloj.postDelayed(mira, ms); }

    private void mira() {
        pendiente = false;
        long falta = ultimo + ESPERA - SystemClock.uptimeMillis();
        if (falta > 0) { luego(falta); return; }
        AccessibilityNodeInfo raiz = getRootInActiveWindow();
        String app = raiz == null || raiz.getPackageName() == null ? "" : raiz.getPackageName().toString();
        boolean entera = Reglas.bloquea(this, Reglas.APPS, app);
        if (!entera && !(Reglas.bloquea(this, Reglas.REELS, app) && enCortos(raiz, app))) { intentos = 0; return; }
        ultimo = SystemClock.uptimeMillis();
        if (entera) { startActivity(new Intent(this, Parada.class).putExtra(Parada.APP, app).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; }
        if (intentos == 0) Toast.makeText(this, Reglas.PANTALLAS.get(app)[0].startsWith("clips") ? "Reels en pausa " + Reglas.hasta(this, Reglas.REELS) : "Shorts en pausa " + Reglas.hasta(this, Reglas.REELS), Toast.LENGTH_SHORT).show();
        performGlobalAction(++intentos > 3 ? GLOBAL_ACTION_HOME : GLOBAL_ACTION_BACK); // si «atrás» no la cierra, a la pantalla de inicio
        luego(ESPERA); // puede no llegar otro aviso si la pantalla se queda quieta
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
