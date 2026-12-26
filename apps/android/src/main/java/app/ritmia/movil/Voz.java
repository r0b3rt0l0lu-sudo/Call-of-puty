package app.ritmia.movil;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Base64;
import android.util.Log;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;

/** El mensaje que la persona se graba en Ritmia y oye al abrir algo en pausa. No sale del móvil. Se usa desde varios hilos: todo pasa al principal. */
final class Voz {
    private static final int MAX = 400_000;
    private static final Handler HILO = new Handler(Looper.getMainLooper());
    private static MediaPlayer suena;
    private static AudioFocusRequest foco;
    private static long ultima = -60_000;

    private Voz() { }
    private static File archivo(Context x) { return new File(x.getFilesDir(), "voz.webm"); }
    /** Lo que dura, en segundos; 0 si no hay mensaje. */
    static int segundos(Context x) { return archivo(x).exists() ? Reglas.datos(x).getInt("voz", 0) : 0; }
    /** `audio` en base64; vacío lo borra. */
    static void guarda(Context x, String audio, int seg) {
        HILO.post(() -> calla(x));
        if (audio.isEmpty()) { archivo(x).delete(); return; }
        byte[] b = Base64.decode(audio, Base64.DEFAULT);
        if (b.length == 0 || b.length > MAX || seg < 1 || seg > 60) throw new IllegalArgumentException("voz " + b.length + " " + seg);
        try { Files.write(archivo(x).toPath(), b); } catch (IOException e) { throw new IllegalStateException(e); }
        Reglas.datos(x).edit().putInt("voz", seg).apply();
    }
    /** Sin pedirlo: nunca con el móvil en silencio o en vibración, ni desde el principio si ya está sonando (el servicio puede pedir la pausa varias veces seguidas). */
    static void sola(Context x) { if (x.getSystemService(AudioManager.class).getRingerMode() == AudioManager.RINGER_MODE_NORMAL) HILO.post(() -> { if (suena == null) empieza(x.getApplicationContext()); }); }
    /** Al cerrar un vídeo corto: una vez por minuto, porque se puede cerrar varias veces seguidas. */
    static void deVezEnCuando(Context x) { if (SystemClock.uptimeMillis() - ultima >= 60_000) sola(x); }
    static void toca(Context c) { HILO.post(() -> empieza(c.getApplicationContext())); }
    private static void empieza(Context x) {
        calla(x);
        if (segundos(x) == 0) return;
        AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
        MediaPlayer m = new MediaPlayer();
        try { m.setAudioAttributes(a); m.setDataSource(archivo(x).getPath()); m.prepare(); } catch (IOException | IllegalStateException e) { m.release(); Log.w("Ritmia", "No se puede oír la grabación", e); return; }
        foco = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(a).build(); // pausa la música o el vídeo que estuviera sonando
        x.getSystemService(AudioManager.class).requestAudioFocus(foco);
        m.setOnCompletionListener(p -> calla(x));
        suena = m; ultima = SystemClock.uptimeMillis(); m.start();
    }
    static void calla(Context x) {
        if (suena == null) return;
        suena.release(); suena = null;
        x.getSystemService(AudioManager.class).abandonAudioFocusRequest(foco);
    }
}
