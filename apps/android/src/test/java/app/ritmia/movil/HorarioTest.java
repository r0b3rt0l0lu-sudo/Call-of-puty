package app.ritmia.movil;

import static org.junit.Assert.*;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import org.junit.Test;

public class HorarioTest {
    private static int m(int dia, int h, int min) { return dia * 1440 + h * 60 + min; }
    private final Horario trabajo = new Horario(31, 540, 840), noche = new Horario(127, 1320, 420);

    @Test public void franjaDeDia() {
        assertTrue(trabajo.cubre(m(0, 9, 0))); assertTrue(trabajo.cubre(m(4, 13, 59)));
        assertFalse(trabajo.cubre(m(0, 8, 59))); assertFalse(trabajo.cubre(m(0, 14, 0))); assertFalse(trabajo.cubre(m(5, 10, 0)));
    }
    @Test public void franjaQuePasaDeMedianoche() {
        Horario domingo = new Horario(64, 1320, 420);
        assertTrue(domingo.cubre(m(6, 23, 0))); assertTrue(domingo.cubre(m(0, 6, 59)));
        assertFalse(domingo.cubre(m(0, 7, 0))); assertFalse(domingo.cubre(m(6, 6, 0)));
    }
    @Test public void hastaCuando() {
        List<Horario> l = Arrays.asList(trabajo, noche, new Horario(1, 420, 540));
        assertEquals(m(0, 14, 0), Horario.hasta(l, m(0, 1, 0))); // tres franjas seguidas
        assertEquals(m(6, 22, 0), Horario.desde(l, m(0, 1, 0)));
        assertEquals("hasta las 14:00", Horario.diceHasta(m(0, 1, 0), m(0, 14, 0)));
        assertEquals("hasta mañana a las 7:00", Horario.diceHasta(m(6, 23, 0), Horario.hasta(l, m(1, 23, 0)) - 2 * 1440 + 0));
        assertEquals(-1, Horario.hasta(Collections.singletonList(new Horario(127, 0, 0)), 5));
        assertEquals("siempre", Horario.diceHasta(5, -1));
        assertEquals("hasta mañana a la 1:00", Horario.diceHasta(m(2, 20, 0), m(3, 1, 0)));
        assertEquals("hasta el lunes a las 9:00", Horario.diceHasta(m(4, 20, 0), m(0, 9, 0)));
    }
    @Test public void vaYVuelve() {
        assertEquals("31,540,840", Horario.lee("31,540,840").toString());
        assertThrows(IllegalArgumentException.class, () -> Horario.lee("0,540,840"));
        assertEquals("De 22:00 a 7:00 del día siguiente", noche.diceHoras());
        assertEquals("Lun, mié", new Horario(5, 0, 60).diceDias());
    }
}
