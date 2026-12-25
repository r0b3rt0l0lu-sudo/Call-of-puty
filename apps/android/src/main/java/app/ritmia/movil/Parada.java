package app.ritmia.movil;

import android.content.Intent;

/** Lo que se ve al abrir una app en pausa. */
public class Parada extends Pantalla {
    static final String APP = "app";

    @Override String enPausa() { return getIntent().getStringExtra(APP); }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); } // el servicio puede pedirla otra vez, con la misma app u otra; onResume la repinta
    /** A la pantalla de inicio: cerrar a secas devolvería a la app en pausa. */
    @Override void sal() { startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); }
}
