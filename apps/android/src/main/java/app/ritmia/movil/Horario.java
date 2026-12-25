package app.ritmia.movil;

import java.util.Collection;

/** Una franja: qué días (bit 0 = lunes) y de qué minuto a qué minuto. Si acaba antes de empezar, termina al día siguiente; si empieza y acaba a la misma hora, dura 24 horas. */
final class Horario implements Comparable<Horario> {
    static final int DIA = 1440, SEMANA = 7 * DIA;
    private static final String[] NOMBRES = {"lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"};
    final int dias, de, a;

    Horario(int dias, int de, int a) {
        if (dias < 1 || dias > 127 || de < 0 || de >= DIA || a < 0 || a >= DIA) throw new IllegalArgumentException(dias + "," + de + "," + a);
        this.dias = dias; this.de = de; this.a = a;
    }
    static Horario lee(String s) { String[] p = s.split(","); return new Horario(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2])); }
    @Override public String toString() { return dias + "," + de + "," + a; }
    @Override public int compareTo(Horario o) { return de != o.de ? de - o.de : a != o.a ? a - o.a : dias - o.dias; }

    /** `m`: minutos desde el lunes a las 0:00. */
    boolean cubre(int m) {
        int dura = a > de ? a - de : a - de + DIA;
        for (int d = 0; d < 7; d++) if ((dias >> d & 1) == 1 && Math.floorMod(m - d * DIA - de, SEMANA) < dura) return true;
        return false;
    }
    static boolean cubre(Collection<Horario> l, int m) { for (Horario h : l) if (h.cubre(m)) return true; return false; }

    /** Minuto de la semana en que se acaba el bloqueo que hay en `m`, contando las franjas que se encadenan; -1 si no se acaba nunca. */
    static int hasta(Collection<Horario> l, int m) {
        for (int i = 1; i <= SEMANA; i++) if (!cubre(l, (m + i) % SEMANA)) return (m + i) % SEMANA;
        return -1;
    }
    /** Minuto de la semana en que empezó el bloqueo que hay en `m`; -1 si no empezó nunca. */
    static int desde(Collection<Horario> l, int m) {
        for (int i = 1; i <= SEMANA; i++) if (!cubre(l, (m - i + SEMANA) % SEMANA)) return (m - i + 1 + SEMANA) % SEMANA;
        return -1;
    }
    static String hora(int m) { return m % DIA / 60 + ":" + (m % 60 < 10 ? "0" : "") + m % 60; }
    /** «hasta las 14:00», «hasta mañana a las 7:00», «hasta el lunes a las 9:00». */
    static String diceHasta(int m, int fin) {
        if (fin < 0) return "siempre";
        int faltan = Math.floorMod(fin / DIA - m / DIA, 7);
        String h = (fin % DIA / 60 == 1 ? "la " : "las ") + hora(fin);
        return faltan == 0 && fin > m ? "hasta " + h : faltan == 1 ? "hasta mañana a " + h : "hasta el " + NOMBRES[fin / DIA] + " a " + h;
    }
}
