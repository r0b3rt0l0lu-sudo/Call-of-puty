package app.ritmia.movil;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.os.Bundle;

/** ritmia://poner/<id>: Android pregunta si se quiere el widget en la pantalla de inicio. */
public class Poner extends Activity {
    private boolean pedido;
    @Override protected void onCreate(Bundle b) { super.onCreate(b); pedido = b != null; }
    @Override protected void onResume() {
        super.onResume();
        if (pedido) { finish(); return; } // ya ha contestado al aviso
        pedido = true;
        String id = getIntent().getData() == null ? null : getIntent().getData().getLastPathSegment();
        Class<?> clase = Widget.CLASES.get(id);
        AppWidgetManager w = getSystemService(AppWidgetManager.class);
        if (clase == null || !w.isRequestPinAppWidgetSupported()) { finish(); return; }
        Bundle muestra = new Bundle();
        muestra.putParcelable(AppWidgetManager.EXTRA_APPWIDGET_PREVIEW, Widget.vista(this, id));
        if (!w.requestPinAppWidget(new ComponentName(this, clase), muestra, null)) finish();
    }
}
