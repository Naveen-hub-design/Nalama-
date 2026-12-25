package com.nalamai.app;

import android.content.Context;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "NalamNative";
    private WebView mPrintWebView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new PdfPrintBridge(), "NalamAndroidPdf");
        }
    }

    @Override
    public void onDestroy() {
        if (mPrintWebView != null) {
            mPrintWebView.destroy();
            mPrintWebView = null;
        }
        super.onDestroy();
    }

    private class PdfPrintBridge {
        @JavascriptInterface
        public boolean printHtml(final String jobName, final String htmlContent) {
            try {
                runOnUiThread(() -> {
                    try {
                        if (mPrintWebView != null) {
                            mPrintWebView.destroy();
                            mPrintWebView = null;
                        }
                        WebView webView = new WebView(MainActivity.this);
                        webView.getSettings().setJavaScriptEnabled(false);
                        webView.setWebViewClient(new WebViewClient() {
                            @Override
                            public void onPageFinished(WebView view, String url) {
                                try {
                                    PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                                    if (printManager == null) {
                                        Log.e(TAG, "PrintManager service unavailable");
                                        return;
                                    }
                                    String safeName = (jobName != null && !jobName.trim().isEmpty())
                                        ? jobName.trim()
                                        : "Nalam-AI-Scheme";
                                    PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(safeName);
                                    PrintAttributes attrs = new PrintAttributes.Builder()
                                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                        .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                        .build();
                                    printManager.print(safeName, adapter, attrs);
                                } catch (Exception e) {
                                    Log.e(TAG, "Failed to launch Android PrintManager", e);
                                }
                            }
                        });
                        mPrintWebView = webView;
                        webView.loadDataWithBaseURL(
                            "https://localhost/",
                            htmlContent != null ? htmlContent : "",
                            "text/html",
                            "UTF-8",
                            null
                        );
                    } catch (Exception e) {
                        Log.e(TAG, "Error preparing print WebView", e);
                    }
                });
                return true;
            } catch (Exception e) {
                Log.e(TAG, "printHtml failed", e);
                return false;
            }
        }
    }
}
