package com.omniflowlite.app

import android.annotation.SuppressLint
import android.graphics.Color
import android.view.View
import android.view.ViewGroup
import android.webkit.*
import android.widget.FrameLayout
import com.getcapacitor.*
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "EmbeddedBrowser")
class EmbeddedBrowserPlugin : Plugin() {

    private var webView: WebView? = null
    private var container: FrameLayout? = null

    @SuppressLint("SetJavaScriptEnabled")
@PluginMethod
fun open(call: PluginCall) {
    val url = call.getString("url") ?: return call.reject("url required")
    val x = call.getInt("x", 0)!!
    val y = call.getInt("y", 0)!!
    val width = call.getInt("width", -1)!!
    val height = call.getInt("height", -1)!!

    activity.runOnUiThread {
        val density = activity.resources.displayMetrics.density

        val pxX = (x * density).toInt()
        val pxY = (y * density).toInt()
        val pxW = if (width > 0) (width * density).toInt() 
                  else activity.window.decorView.width
        val pxH = if (height > 0) (height * density).toInt() 
                  else activity.window.decorView.height

        if (webView != null) {
            // 更新位置
            container!!.layoutParams = FrameLayout.LayoutParams(pxW, pxH).apply {
                leftMargin = pxX
                topMargin = pxY
            }
            (container!!.layoutParams as FrameLayout.LayoutParams).let {
                it.leftMargin = pxX
                it.topMargin = pxY
                it.width = pxW
                it.height = pxH
            }
            container!!.requestLayout()
            webView!!.loadUrl(url)
            container!!.visibility = View.VISIBLE
            call.resolve()
            return@runOnUiThread
        }

        val root = activity.findViewById<ViewGroup>(android.R.id.content)

        container = FrameLayout(activity).apply {
            layoutParams = FrameLayout.LayoutParams(pxW, pxH).apply {
                leftMargin = pxX
                topMargin = pxY
            }
            setBackgroundColor(Color.parseColor("#0e0f11"))
        }

        webView = WebView(activity).apply {
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                useWideViewPort = true
                loadWithOverviewMode = true
                setSupportZoom(true)
                builtInZoomControls = true
                displayZoomControls = false
                userAgentString = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36"
            }
            webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                    notifyListeners("pageLoaded", JSObject().apply { put("url", url) })
                }
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    notifyListeners("urlChanged", JSObject().apply { put("url", request?.url?.toString()) })
                    return false
                }
            }
            webChromeClient = WebChromeClient()
            loadUrl(url)
        }

        container!!.addView(webView)
        root.addView(container)
        call.resolve()
    }
}

@PluginMethod
fun updateBounds(call: PluginCall) {
    val x = call.getInt("x", 0)!!
    val y = call.getInt("y", 0)!!
    val width = call.getInt("width", -1)!!
    val height = call.getInt("height", -1)!!

    activity.runOnUiThread {
        val density = activity.resources.displayMetrics.density
        container?.let {
            val lp = it.layoutParams as FrameLayout.LayoutParams
            lp.leftMargin = (x * density).toInt()
            lp.topMargin = (y * density).toInt()
            lp.width = (width * density).toInt()
            lp.height = (height * density).toInt()
            it.layoutParams = lp
        }
        call.resolve()
    }
}

    @PluginMethod
    fun close(call: PluginCall) {
        activity.runOnUiThread {
            container?.let {
                val root = activity.findViewById<ViewGroup>(android.R.id.content)
                root.removeView(it)
            }
            webView?.destroy()
            webView = null
            container = null
            notifyListeners("closed", JSObject())
            call.resolve()
        }
    }

    @PluginMethod
    fun goBack(call: PluginCall) {
        activity.runOnUiThread {
            if (webView?.canGoBack() == true) webView?.goBack()
            call.resolve(JSObject().apply { put("canGoBack", webView?.canGoBack() ?: false) })
        }
    }

    @PluginMethod
    fun goForward(call: PluginCall) {
        activity.runOnUiThread {
            if (webView?.canGoForward() == true) webView?.goForward()
            call.resolve(JSObject().apply { put("canGoForward", webView?.canGoForward() ?: false) })
        }
    }

    @PluginMethod
    fun reload(call: PluginCall) {
        activity.runOnUiThread {
            webView?.reload()
            call.resolve()
        }
    }

    @PluginMethod
    fun loadUrl(call: PluginCall) {
        val url = call.getString("url") ?: return call.reject("url required")
        activity.runOnUiThread {
            webView?.loadUrl(url)
            call.resolve()
        }
    }

    @PluginMethod
    fun getUrl(call: PluginCall) {
        activity.runOnUiThread {
            call.resolve(JSObject().apply { put("url", webView?.url ?: "") })
        }
    }
}