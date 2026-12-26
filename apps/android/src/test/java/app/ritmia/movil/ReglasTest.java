package app.ritmia.movil;

import static org.junit.Assert.*;
import java.util.HashMap;
import java.util.Map;
import org.junit.Test;

public class ReglasTest {
    @Test public void totalDelDia() {
        Map<String, Object> uso = new HashMap<>();
        assertEquals(0, Reglas.total(uso));
        uso.put("dia", 20448L); uso.put("reels.com.instagram.android", 600); uso.put("apps.com.instagram.android", 900); uso.put("apps.com.netflix.mediaclient", 60);
        assertEquals(960, Reglas.total(uso)); // los Reels ya van dentro de Instagram
    }
}
