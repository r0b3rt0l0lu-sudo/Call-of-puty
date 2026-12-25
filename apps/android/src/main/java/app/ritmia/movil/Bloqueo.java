package app.ritmia.movil;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.TimePickerDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.telecom.TelecomManager;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.ToggleButton;
import java.text.Collator;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;

/** Pantalla para elegir qué se bloquea y a qué horas. Los Reels y Shorts van por un lado y las apps enteras por otro, cada lista con su horario. */
public class Bloqueo extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.bloqueo);
        Reglas.aSangre(this, R.id.raiz);
        findViewById(R.id.aceptar).setOnClickListener(v -> startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));
        findViewById(R.id.ficha).setOnClickListener(v -> startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null))));
    }
    @Override protected void onResume() { super.onResume(); pinta(); }

    private void pinta() {
        boolean on = Vigia.encendido(this);
        findViewById(R.id.permiso).setVisibility(on ? View.GONE : View.VISIBLE);
        ((TextView) findViewById(R.id.estado)).setText(on ? estado() : "Elija qué quiere cerrar y a qué horas. Falta dar un permiso para que funcione.");
        LinearLayout r = findViewById(R.id.reels), a = findViewById(R.id.apps);
        r.removeAllViews(); a.removeAllViews();

        titulo(r, "Reels y Shorts", "Se cierra solo el vídeo corto, también el que le manden por mensaje. El resto de la app sigue funcionando.");
        corto(r, "Reels de Instagram", "com.instagram.android");
        corto(r, "Shorts de YouTube", "com.google.android.youtube");
        horas(r, Reglas.REELS);

        titulo(a, "Apps enteras", "No se podrán abrir en su horario.");
        Set<String> puestas = Reglas.elegidas(this, Reglas.APPS);
        for (String p : puestas) app(a, p);
        boton(a, puestas.isEmpty() ? "Elegir apps" : "Cambiar apps", v -> elige());
        horas(a, Reglas.APPS);
    }

    private String estado() {
        boolean r = !Reglas.elegidas(this, Reglas.REELS).isEmpty(), a = !Reglas.elegidas(this, Reglas.APPS).isEmpty();
        if (!r && !a) return "Todavía no ha elegido nada que bloquear.";
        int m = Reglas.ahora();
        r &= Horario.cubre(Reglas.horas(this, Reglas.REELS), m); a &= Horario.cubre(Reglas.horas(this, Reglas.APPS), m);
        String cr = "Vídeos cortos en pausa " + Reglas.hasta(this, Reglas.REELS) + ".", ca = "Apps en pausa " + Reglas.hasta(this, Reglas.APPS) + ".";
        return r && a ? cr + "\n" + ca : r ? cr : a ? ca : "Activado. Ahora mismo no hay nada en pausa.";
    }

    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
    private TextView texto(ViewGroup en, String t, int estilo, int arriba) {
        TextView v = new TextView(this, null, 0, estilo);
        v.setText(t);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2); p.topMargin = dp(arriba);
        en.addView(v, p);
        return v;
    }
    private void titulo(ViewGroup en, String t, String nota) {
        TextView v = texto(en, t, R.style.Titulo, 0);
        if (android.os.Build.VERSION.SDK_INT >= 28) v.setAccessibilityHeading(true);
        texto(en, nota, R.style.Nota, 4);
    }
    private void boton(ViewGroup en, String t, View.OnClickListener f) {
        Button b = new Button(this, null, 0, R.style.Boton2);
        b.setText(t); b.setOnClickListener(f);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2); p.topMargin = dp(12);
        en.addView(b, p);
    }

    private void corto(ViewGroup en, String nombre, String app) {
        Switch s = new Switch(this);
        s.setText(nombre); s.setTextSize(16); s.setTextColor(getColor(R.color.tinta)); s.setMinHeight(dp(56));
        s.setChecked(Reglas.elegidas(this, Reglas.REELS).contains(app));
        s.setOnCheckedChangeListener((v, on) -> { Set<String> l = Reglas.elegidas(this, Reglas.REELS); if (on) l.add(app); else l.remove(app); Reglas.ponElegidas(this, Reglas.REELS, l); pinta(); });
        en.addView(s, new LinearLayout.LayoutParams(-1, -2));
    }
    private void app(ViewGroup en, String id) {
        String nombre = id; Drawable icono = null;
        try { PackageManager p = getPackageManager(); nombre = p.getApplicationInfo(id, 0).loadLabel(p).toString(); icono = p.getApplicationIcon(id); } catch (PackageManager.NameNotFoundException e) { nombre = id + " (ya no está instalada)"; }
        TextView v = texto(en, nombre, R.style.Cuerpo, 0);
        v.setGravity(Gravity.CENTER_VERTICAL); v.setMinHeight(dp(56)); v.setCompoundDrawablePadding(dp(14));
        if (icono != null) { icono = icono.getConstantState() == null ? icono : icono.getConstantState().newDrawable(getResources()).mutate(); icono.setBounds(0, 0, dp(36), dp(36)); v.setCompoundDrawablesRelative(icono, null, null, null); }
    }

    /** Las apps con icono, menos las que dejarían el móvil sin salida: Ritmia, Ajustes, el teléfono y la pantalla de inicio. */
    private void elige() {
        PackageManager p = getPackageManager();
        Set<String> fuera = new HashSet<>();
        fuera.add(getPackageName()); fuera.add("com.android.settings");
        TelecomManager tel = getSystemService(TelecomManager.class);
        if (tel != null) fuera.add(String.valueOf(tel.getDefaultDialerPackage()));
        for (ResolveInfo i : p.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)) fuera.add(i.activityInfo.packageName);
        Map<String, String> l = new TreeMap<>((x, y) -> { int c = Collator.getInstance().compare(x, y); return c != 0 ? c : x.compareTo(y); }); // «nombre\nid»: puede haber dos apps con el mismo nombre
        for (ResolveInfo i : p.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)) {
            String id = i.activityInfo.packageName;
            if (!fuera.contains(id)) l.put(i.activityInfo.applicationInfo.loadLabel(p) + "\n" + id, id);
        }
        Set<String> puestas = Reglas.elegidas(this, Reglas.APPS), quedan = new TreeSet<>();
        List<String> ids = new ArrayList<>(l.values());
        CharSequence[] nombres = new CharSequence[ids.size()]; boolean[] on = new boolean[ids.size()];
        int n = 0;
        for (Map.Entry<String, String> e : l.entrySet()) { nombres[n] = e.getKey().substring(0, e.getKey().lastIndexOf('\n')); if (on[n++] = puestas.contains(e.getValue())) quedan.add(e.getValue()); }
        new AlertDialog.Builder(this).setTitle("Apps que se bloquean")
            .setMultiChoiceItems(nombres, on, (d, i, si) -> { if (si) quedan.add(ids.get(i)); else quedan.remove(ids.get(i)); })
            .setPositiveButton("Guardar", (d, i) -> { Reglas.ponElegidas(this, Reglas.APPS, quedan); pinta(); }).setNegativeButton("Cancelar", null).show();
    }

    private void horas(ViewGroup en, String lista) {
        TextView t = texto(en, "Horario", R.style.Cuerpo, 20);
        t.setTypeface(t.getTypeface(), android.graphics.Typeface.BOLD);
        TreeSet<Horario> l = Reglas.horas(this, lista);
        if (l.isEmpty()) texto(en, "Sin horario no se bloquea nada.", R.style.Nota, 4);
        for (Horario h : l) {
            TextView v = texto(en, h.diceDias() + "\n" + h.diceHoras(), R.style.Cuerpo, 8);
            v.setBackgroundResource(R.drawable.franja); v.setPadding(dp(16), dp(12), dp(16), dp(12));
            v.setContentDescription(h.diceDias() + ". " + h.diceHoras() + ". Cambiar");
            v.setOnClickListener(x -> edita(lista, h));
        }
        boton(en, "Añadir horario", v -> edita(lista, null));
    }

    private void edita(String lista, Horario viejo) {
        Horario h = viejo == null ? new Horario(127, 960, 1200) : viejo;
        int[] horas = {h.de, h.a};
        LinearLayout caja = new LinearLayout(this); caja.setOrientation(LinearLayout.VERTICAL); caja.setPadding(dp(20), dp(12), dp(20), 0);
        LinearLayout fila = new LinearLayout(this); caja.addView(fila);
        ToggleButton[] dias = new ToggleButton[7];
        String[] letras = {"L", "M", "X", "J", "V", "S", "D"}, enteros = {"Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"};
        for (int d = 0; d < 7; d++) {
            ToggleButton b = dias[d] = new ToggleButton(this);
            b.setTextOn(letras[d]); b.setTextOff(letras[d]); b.setChecked((h.dias >> d & 1) == 1); b.setContentDescription(enteros[d]);
            b.setBackgroundResource(R.drawable.dia); b.setTextColor(getColorStateList(R.color.dia_letra)); b.setStateListAnimator(null);
            b.setPadding(0, 0, 0, 0); b.setMinWidth(0); b.setMinimumWidth(0); b.setMinHeight(0); b.setMinimumHeight(0);
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, dp(38), 1); p.setMargins(dp(2), 0, dp(2), 0);
            fila.addView(b, p);
        }
        String[] dice = {"Empieza a las ", "Termina a las "};
        for (int i = 0; i < 2; i++) {
            int k = i;
            boton(caja, dice[k] + Horario.hora(horas[k]), v -> new TimePickerDialog(this, (t, hh, mm) -> { horas[k] = hh * 60 + mm; ((Button) v).setText(dice[k] + Horario.hora(horas[k])); }, horas[k] / 60, horas[k] % 60, true).show());
        }
        texto(caja, "Si termina antes de la hora de inicio, acaba al día siguiente. Con la misma hora en las dos, dura 24 horas.", R.style.Nota, 12);
        AlertDialog.Builder d = new AlertDialog.Builder(this).setTitle(viejo == null ? "Añadir horario" : "Cambiar horario").setView(caja).setNegativeButton("Cancelar", null).setPositiveButton("Guardar", (x, i) -> {
            int suma = 0;
            for (int n = 0; n < 7; n++) if (dias[n].isChecked()) suma |= 1 << n;
            TreeSet<Horario> l = Reglas.horas(this, lista);
            if (viejo != null) l.remove(viejo);
            if (suma > 0) l.add(new Horario(suma, horas[0], horas[1])); // sin ningún día es lo mismo que quitarlo
            Reglas.ponHoras(this, lista, l); pinta();
        });
        if (viejo != null) d.setNeutralButton("Quitar", (x, i) -> { TreeSet<Horario> l = Reglas.horas(this, lista); l.remove(viejo); Reglas.ponHoras(this, lista, l); pinta(); });
        d.show();
    }
}
