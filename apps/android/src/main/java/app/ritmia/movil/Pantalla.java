package app.ritmia.movil;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.telecom.TelecomManager;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.text.Collator;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import org.json.JSONArray;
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

    JSONObject app(String id, boolean icono) throws JSONException {
        PackageManager p = getPackageManager();
        JSONObject o = new JSONObject().put("id", id);
        try { o.put("n", p.getApplicationInfo(id, 0).loadLabel(p).toString()); if (icono) o.put("i", imagen(p.getApplicationIcon(id))); } catch (PackageManager.NameNotFoundException e) { o.put("n", id); }
        return o.putOpt("web", Sitios.de(id));
    }
    private static String imagen(Drawable d) {
        Bitmap b = Bitmap.createBitmap(120, 120, Bitmap.Config.ARGB_8888);
        d.setBounds(0, 0, 120, 120); d.draw(new Canvas(b));
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.PNG, 100, o);
        return "data:image/png;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    }
    private JSONObject lista(String l, int m) throws JSONException {
        JSONArray on = new JSONArray(), horas = new JSONArray();
        for (String id : Reglas.elegidas(this, l)) on.put(app(id, l.equals(Reglas.APPS)));
        TreeSet<Horario> h = Reglas.horas(this, l);
        for (Horario x : h) horas.put(new JSONObject().put("id", x.toString()).put("dias", x.dias).put("de", x.de).put("a", x.a).put("tDias", x.diceDias()).put("tHoras", x.diceHoras()).put("activa", x.cubre(m)));
        boolean ya = Horario.cubre(h, m);
        int fin = ya ? Horario.hasta(h, m) : -1, ini = ya ? Horario.desde(h, m) : -1, falta = fin < 0 ? 0 : Math.floorMod(fin - m, Horario.SEMANA);
        return new JSONObject().put("on", on).put("horas", horas).put("hasta", ya ? Horario.diceHasta(m, fin) : JSONObject.NULL).put("falta", falta).put("parte", fin < 0 ? 1 : 1 - falta / (double) (Math.floorMod(m - ini, Horario.SEMANA) + falta));
    }
    /** Las apps con icono, menos las que dejarían el móvil sin salida: Ritmia, Ajustes, el teléfono y la pantalla de inicio. */
    private JSONArray instaladas() throws JSONException {
        PackageManager p = getPackageManager();
        Set<String> fuera = new HashSet<>();
        fuera.add(getPackageName()); fuera.add("com.android.settings");
        TelecomManager tel = getSystemService(TelecomManager.class);
        if (tel != null) fuera.add(String.valueOf(tel.getDefaultDialerPackage()));
        for (ResolveInfo i : p.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)) fuera.add(i.activityInfo.packageName);
        Map<String, String> l = new TreeMap<>((x, y) -> { int c = Collator.getInstance().compare(x, y); return c != 0 ? c : x.compareTo(y); }); // «nombre\nid»: puede haber dos apps con el mismo nombre
        for (ResolveInfo i : p.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)) if (!fuera.contains(i.activityInfo.packageName)) l.put(i.activityInfo.applicationInfo.loadLabel(p) + "\n" + i.activityInfo.packageName, i.activityInfo.packageName);
        JSONArray r = new JSONArray();
        for (String id : l.values()) r.put(app(id, true));
        return r;
    }

    /** Lo que la página puede pedir. Android lo llama fuera del hilo de la pantalla. */
    private final class Puente {
        private String cual(String l) { if (!l.equals(Reglas.REELS) && !l.equals(Reglas.APPS)) throw new IllegalArgumentException(l); return l; }
        @JavascriptInterface public String estado() throws JSONException {
            int m = Reglas.ahora();
            JSONObject o = new JSONObject().put("permiso", Vigia.encendido(Pantalla.this)).put("oscuro", (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES).put("dia", m / Horario.DIA).put("minuto", m % Horario.DIA).put("reels", lista(Reglas.REELS, m)).put("apps", lista(Reglas.APPS, m));
            return o.putOpt("app", enPausa()).toString();
        }
        @JavascriptInterface public String elige(String l, String app, boolean on) throws JSONException {
            Set<String> s = Reglas.elegidas(Pantalla.this, cual(l));
            if (on) s.add(app); else s.remove(app);
            Reglas.ponElegidas(Pantalla.this, l, s);
            return estado();
        }
        /** Cambia una franja por otra. `viejo` vacío añade y `nuevo` vacío quita. */
        @JavascriptInterface public String horario(String l, String viejo, String nuevo) throws JSONException {
            TreeSet<Horario> h = Reglas.horas(Pantalla.this, cual(l));
            if (!viejo.isEmpty()) h.remove(Horario.lee(viejo));
            if (!nuevo.isEmpty()) h.add(Horario.lee(nuevo));
            Reglas.ponHoras(Pantalla.this, l, h);
            return estado();
        }
        @JavascriptInterface public String dice(String f) { Horario h = Horario.lee(f); return h.diceDias() + ". " + h.diceHoras() + "."; }
        @JavascriptInterface public void pideApps() {
            new Thread(() -> { try { String r = instaladas().toString(); runOnUiThread(() -> js("apps(" + r + ")")); } catch (JSONException e) { throw new IllegalStateException(e); } }).start();
        }
        @JavascriptInterface public void permiso() { startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)); }
        @JavascriptInterface public void ficha() { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null))); }
        @JavascriptInterface public void sal() { runOnUiThread(Pantalla.this::sal); }
        @JavascriptInterface public void sigue() { runOnUiThread(Pantalla.this::sigue); }
        @JavascriptInterface public void ritmia() { runOnUiThread(() -> { startActivity(new Intent(Pantalla.this, Inicio.class)); finish(); }); }
    }
}
