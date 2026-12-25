package app.ritmia.movil;

import static org.junit.Assert.*;
import org.junit.Test;

public class SitiosTest {
    private static final String IG = "com.instagram.android", YT = "com.google.android.youtube";

    @Test public void leeLaDireccion() {
        assertEquals("m.youtube.com/shorts/aB1", Sitios.direccion("\u200Ehttps://m.youtube.com/shorts/aB1?si=2"));
        assertEquals("youtube.com", Sitios.direccion("youtube.com. Buscar o escribir dirección"));
        assertEquals("instagram.com/reels/", Sitios.direccion("Instagram.com/reels/"));
        for (String s : new String[]{"youtube", "Buscar o escribir URL", "", "ver youtube.com", "youtube.com-falso", "a@youtube.com"}) assertNull(s, Sitios.direccion(s));
        assertNull(Sitios.direccion(null));
    }
    @Test public void reconoceLaWebDeCadaApp() {
        assertTrue(Sitios.esDe("m.youtube.com/watch", YT)); assertTrue(Sitios.esDe("youtu.be/x", YT)); assertTrue(Sitios.esDe("es-es.facebook.com", "com.facebook.katana")); assertTrue(Sitios.esDe("x.com/home", "com.twitter.android"));
        assertFalse(Sitios.esDe("music.youtube.com/watch", YT)); assertFalse(Sitios.esDe("netflix.com", "com.twitter.android")); assertFalse(Sitios.esDe("noyoutube.com", YT)); assertFalse(Sitios.esDe("google.com/youtube.com", YT)); assertFalse(Sitios.esDe("youtube.com", "otra.app"));
    }
    @Test public void distingueLosCortos() {
        for (String s : new String[]{"www.instagram.com/reel/C1/", "instagram.com/reels", "instagram.com/reels/C1/", "instagram.com/ana/reel/C1/"}) assertTrue(s, Sitios.corto(s, IG));
        for (String s : new String[]{"instagram.com", "instagram.com/direct/inbox/", "instagram.com/p/C1/", "instagram.com/reelsdeana/"}) assertFalse(s, Sitios.corto(s, IG));
        assertTrue(Sitios.corto("m.youtube.com/shorts/x", YT)); assertFalse(Sitios.corto("m.youtube.com/watch", YT)); assertFalse(Sitios.corto("youtube.com/@canal/shorts", YT));
    }
}
