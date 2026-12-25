package app.ritmia.movil;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;

/** Lo que se ve al abrir una app en pausa. */
public class Parada extends Activity {
    static final String APP = "app";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.parada);
        Reglas.aSangre(this, R.id.raiz);
        findViewById(R.id.ritmia).setOnClickListener(v -> { startActivity(new Intent(this, Inicio.class)); finish(); });
        findViewById(R.id.salir).setOnClickListener(v -> sal());
        pinta();
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); pinta(); } // el servicio puede pedirla otra vez, con la misma app u otra

    private void pinta() {
        String app = getIntent().getStringExtra(APP), nombre = app;
        try { PackageManager p = getPackageManager(); nombre = p.getApplicationInfo(app, 0).loadLabel(p).toString(); ((ImageView) findViewById(R.id.icono)).setImageDrawable(p.getApplicationIcon(app)); } catch (PackageManager.NameNotFoundException e) { /* recién desinstalada: vale su nombre interno */ }
        ((TextView) findViewById(R.id.titulo)).setText(nombre + " está en pausa");
        String h = Reglas.hasta(this, Reglas.APPS);
        ((TextView) findViewById(R.id.hasta)).setText(h.equals("siempre") ? "Sin hora de fin" : h.substring(0, 1).toUpperCase() + h.substring(1));
    }
    private void sal() { startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); }
    /** «Atrás» a secas devolvería a la app en pausa. En el manifiesto se pide el aviso antiguo, que vale desde Android 8. */
    @SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { sal(); }
}
