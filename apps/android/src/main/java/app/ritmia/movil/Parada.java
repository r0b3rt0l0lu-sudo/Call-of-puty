package app.ritmia.movil;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import org.json.JSONException;
import org.json.JSONObject;

/** Lo que se ve al abrir una app en pausa, o su web en un navegador. */
public class Parada extends Pantalla {
    static final String APP = "app", LISTA = "lista", WEB = "web"; // WEB: el navegador; sin él, es la propia app

    @Override JSONObject enPausa() throws JSONException { return Datos.app(this, getIntent().getStringExtra(APP)).put("lista", lista()).put("nav", getIntent().hasExtra(WEB)); }
    private String lista() { String l = getIntent().getStringExtra(LISTA); return l == null ? Reglas.APPS : l; }
    @Override protected void onCreate(Bundle b) { super.onCreate(b); if (b == null) Voz.sola(this); }
    @Override protected void onStop() { Voz.calla(this); super.onStop(); }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); Voz.sola(this); } // el servicio puede pedirla otra vez, con la misma app u otra; onResume la repinta
    /** A la pantalla de inicio: cerrar a secas devolvería a la app en pausa. */
    @Override void sal() { startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); }
    /** Una pestaña nueva: la bloqueada sigue delante en el navegador y, sin esto, no se podría usar para nada más. */
    @Override void sigue() {
        if (Reglas.bloquea(this, lista(), getIntent().getStringExtra(APP))) {
            Vigia.tregua = SystemClock.uptimeMillis() + 3000;
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://www.google.com")).addCategory(Intent.CATEGORY_BROWSABLE).setPackage(getIntent().getStringExtra(WEB)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { sal(); return; }
        }
        finish();
    }
}
