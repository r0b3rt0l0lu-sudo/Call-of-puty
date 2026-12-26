package app.ritmia.movil;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsService;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Abre Ritmia a pantalla completa con Chrome (Trusted Web Activity) y recibe por postMessage las imágenes de los widgets. La otra mitad está en apps/saas/lib/puente.ts. */
public class Inicio extends Activity {
    static final String RUTA = "ruta";
    private static final Uri ORIGEN = Uri.parse(BuildConfig.ORIGEN);
    private CustomTabsServiceConnection conexion;
    private CustomTabsSession sesion;
    private boolean lanzada, verificada, cargada;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        String ruta = getIntent().getStringExtra(RUTA);
        Uri url = Uri.parse(BuildConfig.ORIGEN + (ruta == null ? "/" : ruta)).buildUpon().appendQueryParameter("app", BuildConfig.VERSION_NAME).build(); // así Ritmia sabe desde el principio que aquí hay Bloqueo
        String navegador = CustomTabsClient.getPackageName(this, null);
        conexion = new CustomTabsServiceConnection() {
            @Override public void onCustomTabsServiceConnected(ComponentName n, CustomTabsClient c) {
                if (lanzada || isFinishing()) return;
                c.warmup(0);
                sesion = c.newSession(new Puente(getApplicationContext()));
                if (sesion == null) { sinChrome(url); return; }
                sesion.validateRelationship(CustomTabsService.RELATION_USE_AS_ORIGIN, ORIGEN, null);
                lanzada = true;
                new TrustedWebActivityIntentBuilder(url).setDefaultColorSchemeParams(new CustomTabColorSchemeParams.Builder().setToolbarColor(getColor(R.color.cielo)).setNavigationBarColor(getColor(R.color.cielo)).build()).build(sesion).launchTrustedWebActivity(Inicio.this);
            }
            @Override public void onServiceDisconnected(ComponentName n) { sesion = null; }
        };
        if (navegador == null || !CustomTabsClient.bindCustomTabsService(this, navegador, conexion)) { conexion = null; sinChrome(url); }
    }

    /** Sin un navegador compatible se abre la página normal: funciona todo menos poner los widgets al día. */
    private void sinChrome(Uri url) { lanzada = true; try { startActivity(new Intent(Intent.ACTION_VIEW, url)); } catch (android.content.ActivityNotFoundException e) { /* móvil sin navegador */ } finish(); }

    /** Al volver aquí es que se ha cerrado Ritmia. No se cierra antes: mientras esté debajo, sigue viva la conexión que recibe los widgets. */
    @Override protected void onRestart() { super.onRestart(); if (lanzada) finish(); }
    @Override protected void onDestroy() { if (conexion != null) unbindService(conexion); super.onDestroy(); }

    private class Puente extends CustomTabsCallback {
        private final Context x;
        Puente(Context x) { this.x = x; }
        private void canal() { if (verificada && cargada && sesion != null) sesion.requestPostMessageChannel(ORIGEN, ORIGEN, new Bundle()); }
        @Override public void onRelationshipValidationResult(int relacion, Uri origen, boolean vale, Bundle e) { verificada = vale; canal(); }
        @Override public void onNavigationEvent(int suceso, Bundle e) { if (suceso == NAVIGATION_FINISHED) { cargada = true; canal(); } } // cada página cargada de nuevo necesita su canal
        private void manda(JSONObject o) { CustomTabsSession s = sesion; if (s != null) s.postMessage(o.toString(), null); }
        private void mandaEstado() throws JSONException { manda(new JSONObject().put("estado", Datos.estado(x))); }
        /** Por tandas: con los iconos, todas juntas no caben en un mensaje entre aplicaciones (1 MB). */
        private void mandaApps() {
            try {
                JSONArray l = Datos.instaladas(x), t = new JSONArray();
                for (int i = 0; i < l.length(); i++) { t.put(l.get(i)); if (t.length() == 12 || i == l.length() - 1) { manda(new JSONObject().put("apps", t)); t = new JSONArray(); } }
            } catch (JSONException e) { throw new IllegalStateException(e); }
        }
        @Override public void onPostMessage(String texto, Bundle e) {
            try {
                JSONObject m = new JSONObject(texto);
                switch (m.getString("t")) {
                    case "hola": manda(new JSONObject().put("puestos", Widget.puestos(x))); break;
                    case "img": Widget.guarda(x, m); break;
                    case "borra": Widget.borra(x); Voz.guarda(x, "", 0); Reglas.ponSesion(x, 0); break;
                    case "elige": Datos.elige(x, m.getString("lista"), m.getString("app"), m.getBoolean("on")); mandaEstado(); break;
                    case "horario": Datos.horario(x, m.getString("lista"), m.getString("viejo"), m.getString("nuevo")); mandaEstado(); break;
                    case "tope": Datos.tope(x, m.getString("lista"), m.getString("app"), m.getInt("min")); mandaEstado(); break;
                    case "estudio": Datos.estudio(x, m.getString("lista"), m.getBoolean("on")); mandaEstado(); break;
                    case "sesion": Reglas.ponSesion(x, m.getLong("ini")); mandaEstado(); break;
                    case "voz": Voz.guarda(x, m.getString("audio"), m.getInt("seg")); mandaEstado(); break;
                    case "suena": Voz.toca(x); break;
                    case "estado": mandaEstado(); break;
                    case "apps": new Thread(this::mandaApps).start(); break;
                }
            } catch (JSONException | IllegalArgumentException fallo) { android.util.Log.w("Ritmia", "Mensaje no válido", fallo); }
        }
    }
}
