package py.comercialfranco.admin;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;

/** URL boundary shared by the native shell and device-independent tests. */
public final class ServerPolicy {
    private ServerPolicy() {}

    public static String normalize(String value, boolean debug) {
        try {
            URI uri = new URI(value.trim());
            String scheme = uri.getScheme();
            String host = uri.getHost();
            int port = uri.getPort();
            if (host == null || uri.getRawUserInfo() != null || uri.getRawQuery() != null
                    || uri.getRawFragment() != null || port < -1 || port == 0 || port > 65535
                    || !(uri.getRawPath() == null || uri.getRawPath().isEmpty() || uri.getRawPath().equals("/"))) {
                throw new IllegalArgumentException("Indique solo el origen del servidor, sin usuario, ruta ni parámetros.");
            }
            host = host.toLowerCase(Locale.ROOT);
            boolean developmentHost = host.equals("10.0.2.2") || host.equals("127.0.0.1") || host.equals("localhost");
            boolean https = "https".equalsIgnoreCase(scheme);
            if (!https && !(debug && "http".equalsIgnoreCase(scheme) && developmentHost)) {
                throw new IllegalArgumentException("La conexión requiere HTTPS con certificado válido.");
            }
            if ((https && port == 443) || (!https && port == 80)) port = -1;
            return new URI(https ? "https" : "http", null, host, port, "/", null, null).toASCIIString();
        } catch (URISyntaxException | NullPointerException error) {
            throw new IllegalArgumentException("Dirección del servidor inválida.", error);
        }
    }

    public static boolean sameOrigin(String origin, String target) {
        try {
            URI a = new URI(origin), b = new URI(target);
            return b.getRawUserInfo() == null && a.getHost() != null && b.getHost() != null
                    && a.getScheme().equalsIgnoreCase(b.getScheme())
                    && a.getHost().equalsIgnoreCase(b.getHost()) && effectivePort(a) == effectivePort(b);
        } catch (URISyntaxException | NullPointerException error) {
            return false;
        }
    }

    private static int effectivePort(URI uri) {
        return uri.getPort() == -1 ? ("https".equalsIgnoreCase(uri.getScheme()) ? 443 : 80) : uri.getPort();
    }
}
