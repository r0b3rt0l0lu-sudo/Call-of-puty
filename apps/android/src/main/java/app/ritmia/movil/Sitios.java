package app.ritmia.movil;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Las webs de las apps que se bloquean, para que no se pueda entrar por el navegador. Sin nada de Android, para poder probarlo. */
final class Sitios {
    private static final String IG = "com.instagram.android", YT = "com.google.android.youtube";
    private static final Map<String, String[]> DE = new HashMap<>();
    static {
        DE.put(IG, new String[]{"instagram.com"});
        DE.put(YT, new String[]{"youtube.com", "youtu.be"});
        for (String a : new String[]{"com.zhiliaoapp.musically", "com.ss.android.ugc.trill"}) DE.put(a, new String[]{"tiktok.com"});
        for (String a : new String[]{"com.facebook.katana", "com.facebook.lite"}) DE.put(a, new String[]{"facebook.com", "fb.watch"});
        DE.put("com.twitter.android", new String[]{"x.com", "twitter.com"});
        DE.put("com.instagram.barcelona", new String[]{"threads.com", "threads.net"});
        DE.put("com.snapchat.android", new String[]{"snapchat.com"});
        DE.put("com.reddit.frontpage", new String[]{"reddit.com"});
        DE.put("com.pinterest", new String[]{"pinterest.com", "pinterest.es"});
        DE.put("com.tumblr", new String[]{"tumblr.com"});
        DE.put("com.linkedin.android", new String[]{"linkedin.com"});
        DE.put("com.discord", new String[]{"discord.com"});
        DE.put("com.whatsapp", new String[]{"web.whatsapp.com"});
        DE.put("org.telegram.messenger", new String[]{"web.telegram.org"});
        DE.put("tv.twitch.android.app", new String[]{"twitch.tv"});
        DE.put("com.netflix.mediaclient", new String[]{"netflix.com"});
        DE.put("com.amazon.avod.thirdpartyclient", new String[]{"primevideo.com"});
        DE.put("com.disney.disneyplus", new String[]{"disneyplus.com"});
        DE.put("com.spotify.music", new String[]{"open.spotify.com"});
    }
    /** Otras apps que comparten dominio con una de las de arriba. */
    private static final Pattern APARTE = Pattern.compile("(music|studio)\\.youtube\\.com(/.*)?");
    private static final Pattern REELS = Pattern.compile("[^/]+/(reels?(/.*)?|[^/]+/reel/.*)"), SHORTS = Pattern.compile("[^/]+/shorts(/.*)?");
    private static final Pattern URL = Pattern.compile("(?:https?://)?((?:[a-z0-9-]+\\.)+[a-z]{2,})(?::\\d+)?(/[^\\s?#]*)?(?:[?#]\\S*)?(?=$|[.,]?\\s)", Pattern.CASE_INSENSITIVE);

    /** El dominio principal de la app, o null si no tiene web conocida. */
    static String de(String app) { String[] l = DE.get(app); return l == null ? null : l[0]; }

    /** «dominio/ruta» si el texto es una dirección; si no, null. Los navegadores añaden marcas invisibles, y algunos una frase detrás. */
    static String direccion(CharSequence t) {
        if (t == null || t.length() > 4000) return null;
        Matcher m = URL.matcher(t.toString().replaceAll("\\p{Cf}", "").trim());
        return m.lookingAt() ? m.group(1).toLowerCase() + (m.group(2) == null ? "" : m.group(2)) : null;
    }
    static boolean esDe(String dir, String app) {
        String[] l = DE.get(app);
        if (l == null || APARTE.matcher(dir).matches()) return false;
        String host = dir.split("/", 2)[0];
        for (String d : l) if (host.equals(d) || host.endsWith("." + d)) return true;
        return false;
    }
    /** Si es un Reel o un Short. */
    static boolean corto(String dir, String app) { return esDe(dir, app) && (app.equals(IG) ? REELS : SHORTS).matcher(dir).matches(); }
}
