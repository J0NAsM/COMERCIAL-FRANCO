package py.comercialfranco.admin;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.http.SslError;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.SslErrorHandler;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.ByteArrayInputStream;

/** Native Android client. Business data, sessions and permissions stay on the server. */
public final class MainActivity extends Activity {
    private WebView web;
    private TextView status;
    private volatile String origin;
    private boolean debug;

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        debug = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        getWindow().setStatusBarColor(Color.rgb(20, 44, 52));
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setBackgroundColor(Color.WHITE);
        // Android 15 enforces edge-to-edge for target 35. Keep native controls and
        // the shared web workspace outside system bars on every supported API.
        layout.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        LinearLayout toolbar = new LinearLayout(this);
        Button settings = new Button(this);
        settings.setText("Servidor");
        settings.setOnClickListener(v -> configure());
        Button reload = new Button(this);
        reload.setText("Reconectar");
        reload.setOnClickListener(v -> connect());
        toolbar.addView(settings);
        toolbar.addView(reload);
        layout.addView(toolbar);
        status = new TextView(this);
        status.setPadding(16, 8, 16, 8);
        status.setTextColor(Color.rgb(20, 44, 52));
        layout.addView(status);
        web = new WebView(this);
        layout.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        setContentView(layout);
        hardenWebView();
        origin = getPreferences(MODE_PRIVATE).getString("server_origin", "");
        if (origin.isEmpty()) configure(); else connect();
    }

    private void hardenWebView() {
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        // The shared web UI needs session storage. It never persists passwords or bearer tokens.
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        WebView.setWebContentsDebuggingEnabled(debug);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !ServerPolicy.sameOrigin(origin, request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !ServerPolicy.sameOrigin(origin, url);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!ServerPolicy.sameOrigin(origin, request.getUrl().toString())) {
                    return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null,
                            new ByteArrayInputStream(new byte[0]));
                }
                return null;
            }
            @Override public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
                handler.cancel();
                status.setText("Certificado rechazado. Revise HTTPS con el administrador.");
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) status.setText("Sin conexión. Verifique red, servidor y VPN; luego Reconectar.");
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (ServerPolicy.sameOrigin(origin, url)) status.setText((debug ? "VALIDACIÓN · " : "") + origin);
            }
        });
    }

    private void configure() {
        EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_URI);
        input.setHint("https://gestion.empresa.example");
        input.setText(origin == null ? "" : origin);
        AlertDialog dialog = new AlertDialog.Builder(this)
                .setTitle("Servidor Comercial Franco")
                .setMessage("Use el origen HTTPS del servidor. Inicie sesión con su usuario dentro del sistema."
                        + (debug ? "\nValidación local: http://10.0.2.2:3080" : ""))
                .setView(input).setPositiveButton("Conectar", null).setNegativeButton("Cancelar", null).create();
        dialog.setOnShowListener(v -> dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(button -> {
            try {
                String next = ServerPolicy.normalize(input.getText().toString(), debug);
                boolean changed = !next.equals(origin);
                origin = next;
                getPreferences(MODE_PRIVATE).edit().putString("server_origin", origin).apply();
                if (changed) {
                    web.stopLoading();
                    web.clearCache(true);
                    web.clearHistory();
                    android.webkit.WebStorage.getInstance().deleteAllData();
                    CookieManager.getInstance().removeAllCookies(done -> connect());
                } else connect();
                dialog.dismiss();
            } catch (IllegalArgumentException error) { input.setError(error.getMessage()); }
        }));
        dialog.show();
    }

    private void connect() {
        if (origin == null || origin.isEmpty()) { status.setText("Configure la dirección del servidor."); return; }
        try {
            origin = ServerPolicy.normalize(origin, debug);
            status.setText("Conectando a " + origin);
            web.loadUrl(origin);
        } catch (IllegalArgumentException error) { status.setText(error.getMessage()); }
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        web.stopLoading();
        web.destroy();
        super.onDestroy();
    }
}
