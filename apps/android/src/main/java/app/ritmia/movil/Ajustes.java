package app.ritmia.movil;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;

/** ritmia://ajustes/permiso y ritmia://ajustes/ficha: los abre Ritmia, porque Android solo deja cambiar de pantalla a la app que está delante, que es Chrome. */
public class Ajustes extends Activity {
    static Intent permiso() { return new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS); }
    static Intent ficha(Context c) { return new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", c.getPackageName(), null)); }
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Uri u = getIntent().getData();
        startActivity(u != null && "ficha".equals(u.getLastPathSegment()) ? ficha(this) : permiso());
        finish();
    }
}
