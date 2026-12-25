package app.ritmia.movil;

import org.json.JSONObject;

/** Para elegir qué se bloquea y a qué horas. */
public class Bloqueo extends Pantalla {
    @Override JSONObject enPausa() { return null; }
    @Override void sal() { finish(); }
}
