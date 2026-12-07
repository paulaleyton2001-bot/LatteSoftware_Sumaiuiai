package com.suma.lattesoftware;

/*
 * ============================================================
 * ARCHIVO: MainActivity.java  (la unica parte Java de la app)
 * ------------------------------------------------------------
 * La app de caja es HTML/CSS/JavaScript (carpeta assets/www).
 * Android no puede abrir una web directamente, por eso este
 * archivo solo hace de "puente": abre un WebView (un mini
 * navegador dentro de la app) y carga index.html.
 *
 * Normalmente NO tienes que tocar este archivo: todo el
 * trabajo diario es en index.html, css/styles.css y js/.
 * ============================================================
 */

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintJob;
import android.print.PrintManager;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {

    private WebView webView;

    // Puente de impresion: cuando la web pulsa "Imprimir",
    // llama a AndroidPOS.print(...) y aqui abrimos el
    // dialogo de impresion de Android (PrintManager).
    private class AndroidBridge {
        @JavascriptInterface
        public void print(final String html) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    printWebView(html);
                }
            });
        }
    }

    private void printWebView(String html) {
        // WebView temporal e invisible con el recibo en texto
        WebView printView = new WebView(this);
        printView.setLayoutParams(new android.view.ViewGroup.LayoutParams(
                android.view.ViewGroup.LayoutParams.MATCH_PARENT,
                android.view.ViewGroup.LayoutParams.MATCH_PARENT));
        String completo = "<html><head><meta charset='utf-8'><style>"
                + "body{font-family:monospace;font-size:13px;margin:16px;color:#000}"
                + ".c{text-align:center}.row{display:flex;justify-content:space-between;gap:12px;padding:3px 0}"
                + ".sep{border-top:1px dashed #000;margin:8px 0}</style></head><body>"
                + html + "</body></html>";
        printView.getSettings().setJavaScriptEnabled(false);
        printView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                String nombreTrabajo = "LatteSoftware - Suma iuiai cafe";
                PrintJob job = pm.print(nombreTrabajo,
                        view.createPrintDocumentAdapter(nombreTrabajo),
                        new PrintAttributes.Builder().build());
                if (job == null) {
                    pm.print(nombreTrabajo, view.createPrintDocumentAdapter(nombreTrabajo),
                            new PrintAttributes.Builder().build());
                }
            }
        });
        printView.loadDataWithBaseURL(null, completo, "text/html", "UTF-8", null);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Pantalla siempre encendida en la caja + barra verde de la marca
        Window window = getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        window.setStatusBarColor(Color.parseColor("#5F8F6E"));
        window.setNavigationBarColor(Color.parseColor("#5F8F6E"));

        // Creamos el WebView (el "navegador" de la app)
        webView = new WebView(this);
        webView.setBackgroundColor(Color.WHITE);

        WebSettings ajustes = webView.getSettings();
        ajustes.setJavaScriptEnabled(true);      // activa el JS de la caja
        ajustes.setDomStorageEnabled(true);      // activa localStorage (datos guardados)
        ajustes.setDatabaseEnabled(true);
        ajustes.setAllowFileAccess(true);        // leer index.html, css y js locales
        ajustes.setAllowContentAccess(true);
        ajustes.setLoadWithOverviewMode(true);
        ajustes.setUseWideViewPort(true);
        ajustes.setBuiltInZoomControls(true);    // permitir zoom con los dedos
        ajustes.setDisplayZoomControls(false);
        ajustes.setSupportZoom(true);
        ajustes.setCacheMode(WebSettings.LOAD_NO_CACHE);

        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidPOS");

        // Ocultar la barra de navegacion del sistema (modo inmersivo suave)
        webView.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);

        setContentView(webView);
        // Cargar la app guardada dentro del APK (sin internet)
        webView.loadUrl("file:///android_asset/www/index.html");
    }

    // Boton atras del celular/tablet: vuelve en la web si se puede
    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) webView.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }
}
