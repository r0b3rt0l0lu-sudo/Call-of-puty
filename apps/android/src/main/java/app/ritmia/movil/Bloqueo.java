package app.ritmia.movil;

/** Para elegir qué se bloquea y a qué horas. */
public class Bloqueo extends Pantalla {
    @Override String enPausa() { return null; }
    @Override void sal() { finish(); }
}
