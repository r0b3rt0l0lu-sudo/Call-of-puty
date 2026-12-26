package app.ritmia.movil;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import org.json.JSONException;
import org.json.JSONObject;

/** Enseña web/bloqueo.tsx, que va dentro de la app, y le da los datos. No carga nada de internet: por eso puede tener el puente `Android`. */
abstract class Pantalla extends Activity {
    WebView web;

    /** Lo que está en pausa, o null en la pantalla de elegir. */
    abstract JSONObject enPausa() throws JSONException;
    abstract void sal();
    void sigue() { }
    private void falla() { Toast.makeText(this, "No se ha podido abrir. Actualice «Android System WebView» en Google Play.", Toast.LENGTH_LONG).show(); sal(); }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"}) @SuppressWarnings("deprecation")
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        try { web = new WebView(this); } catch (RuntimeException e) { falla(); return; } // el motor web de Android falta o se está actualizando
        web.setBackgroundColor(Color.TRANSPARENT); // hasta que pinta se ve el degradado de la ventana
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setBlockNetworkLoads(true);
        web.getSettings().setTextZoom(Math.round(100 * getResources().getConfiguration().fontScale));
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            /** Sin esto, un fallo del motor web cerraría la aplicación entera, y con ella el servicio que bloquea. */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { falla(); return true; }
            @Override public void onPageFinished(WebView v, String u) { v.requestApplyInsets(); }
        });
        web.addJavascriptInterface(new Puente(), "Android");
        int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
        web.setSystemUiVisibility(getResources().getBoolean(R.bool.claro) ? f | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : f);
        web.setOnApplyWindowInsetsListener((v, i) -> {
            float d = getResources().getDisplayMetrics().density;
            int teclado = android.os.Build.VERSION.SDK_INT >= 30 ? i.getInsets(android.view.WindowInsets.Type.ime()).bottom : 0;
            v.setPadding(0, 0, 0, 0);
            ((android.widget.FrameLayout.LayoutParams) v.getLayoutParams()).bottomMargin = teclado; v.requestLayout();
            js("window.barras&&barras(" + Math.round(i.getSystemWindowInsetTop() / d) + "," + (teclado > 0 ? 0 : Math.round(i.getSystemWindowInsetBottom() / d)) + ")");
            return i.consumeSystemWindowInsets();
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/bloqueo.html");
    }
    @Override protected void onResume() { super.onResume(); if (web == null) return; web.onResume(); js("window.refresca&&refresca()"); }
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { if (web != null) web.destroy(); web = null; super.onDestroy(); }
    void js(String s) { if (web != null) web.evaluateJavascript(s, null); }
    /** En el manifiesto se pide el aviso antiguo de «atrás», que vale desde Android 8. */
    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { if (web == null) sal(); else web.evaluateJavascript("!!window.atras&&atras()", r -> { if (!"true".equals(r)) sal(); }); }

    /** Lo que la página puede pedir. Android lo llama fuera del hilo de la pantalla. */
    private final class Puente {
        @JavascriptInterface public String estado() throws JSONException {
            return Datos.estado(Pantalla.this).put("oscuro", (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES).putOpt("app", enPausa()).toString();
        }
        @JavascriptInterface public String elige(String l, String app, boolean on) throws JSONException { Datos.elige(Pantalla.this, l, app, on); return estado(); }
        @JavascriptInterface public String horario(String l, String viejo, String nuevo) throws JSONException { Datos.horario(Pantalla.this, l, viejo, nuevo); return estado(); }
        @JavascriptInterface public String tope(String l, String app, int min) throws JSONException { Datos.tope(Pantalla.this, l, app, min); return estado(); }
        @JavascriptInterface public String estudio(String l, boolean on) throws JSONException { Datos.estudio(Pantalla.this, l, on); return estado(); }
        @JavascriptInterface public void suena() { Voz.toca(Pantalla.this); }
        @JavascriptInterface public void pideApps() {
            new Thread(() -> { try { String r = Datos.instaladas(Pantalla.this).toString(); runOnUiThread(() -> js("apps(" + r + ")")); } catch (JSONException e) { throw new IllegalStateException(e); } }).start();
        }
        @JavascriptInterface public void permiso() { startActivity(Ajustes.permiso()); }
        @JavascriptInterface public void ficha() { startActivity(Ajustes.ficha(Pantalla.this)); }
        @JavascriptInterface public void sal() { runOnUiThread(Pantalla.this::sal); }
        @JavascriptInterface public void sigue() { runOnUiThread(Pantalla.this::sigue); }
        @JavascriptInterface public void ritmia() { runOnUiThread(() -> { startActivity(new Intent(Pantalla.this, Inicio.class).putExtra(Inicio.RUTA, "/bloqueo")); finish(); }); }
    }
}
