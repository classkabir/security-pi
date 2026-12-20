package com.securitypi.app

import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.util.Base64
import java.io.ByteArrayOutputStream
import android.app.Activity
import android.widget.ImageView
import android.widget.FrameLayout
import android.view.View
import android.graphics.Color
import android.os.Bundle
import java.io.FileInputStream
import java.io.File
import android.provider.Settings
import android.os.Environment
import android.os.Build
import android.os.Handler
import android.os.Looper
import java.util.concurrent.Executors
import java.util.concurrent.RejectedExecutionException
import android.content.Intent
import android.net.Uri
import androidx.documentfile.provider.DocumentFile
import java.security.MessageDigest
import org.json.JSONObject
import java.util.concurrent.atomic.AtomicBoolean
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebSettings
import android.webkit.ValueCallback

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var pendingFileCallback: ValueCallback<Array<Uri>>? = null
    companion object {
        private const val REQUEST_FILE = 1002
        private const val MAX_SCAN_FILES = 10000
        private const val MAX_SCAN_DEPTH = 64
    }

    @Volatile private var activityDestroyed = false
    @Volatile private var pendingScanAfterPermission = false
    private val folderScanRunning = AtomicBoolean(false)
    private val scanExecutor = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())

    inner class StorageBridge {
        @JavascriptInterface
        fun getInstalledApps(): String {
            return try {
                val intent = Intent(Intent.ACTION_MAIN).apply {
                    addCategory(Intent.CATEGORY_LAUNCHER)
                }

                val apps = packageManager.queryIntentActivities(intent, 0)
                    .filter { it.activityInfo.packageName != packageName }
                    .distinctBy { it.activityInfo.packageName }
                    .sortedBy { it.loadLabel(packageManager).toString().lowercase() }
                    .take(250)

                val result = org.json.JSONArray()

                for (info in apps) {
                    try {
                        val appName = info.loadLabel(packageManager).toString()
                        val appPackage = info.activityInfo.packageName
                        val drawable = info.loadIcon(packageManager)

                        val bitmap = Bitmap.createBitmap(
                            96, 96, Bitmap.Config.ARGB_8888
                        )
                        val canvas = Canvas(bitmap)
                        drawable.setBounds(0, 0, 96, 96)
                        drawable.draw(canvas)

                        val output = ByteArrayOutputStream()
                        bitmap.compress(Bitmap.CompressFormat.PNG, 100, output)
                        bitmap.recycle()

                        val icon = Base64.encodeToString(
                            output.toByteArray(), Base64.NO_WRAP
                        )

                        result.put(JSONObject().apply {
                            put("name", appName)
                            put("packageName", appPackage)
                            put("icon", icon)
                        })
                    } catch (_: Exception) {
                        // Skip apps whose metadata or icon cannot be loaded.
                    }
                }

                result.toString()
            } catch (_: Exception) {
                "[]"
            }
        }
        @JavascriptInterface
        fun startStorageScan(): Boolean {
            if (folderScanRunning.get()) return false

            if (!hasStorageAccess()) {
                runOnUiThread {
                    val opened = requestStorageAccess()
                    if (!opened) {
                        sendScanEvent(
                            "window.SECURITYPiStoragePermissionResult && " +
                                "window.SECURITYPiStoragePermissionResult(false, false);"
                        )
                    }
                }
                return true
            }

            return startStorageScanWorker()
        }
    }

    private fun startStorageScanWorker(): Boolean {
        if (!hasStorageAccess()) return false
        if (!folderScanRunning.compareAndSet(false, true)) return false

        return try {
            scanExecutor.execute {
                runStorageScan()
            }
            true
        } catch (_: RejectedExecutionException) {
            folderScanRunning.set(false)
            false
        }
    }

    private fun hasStorageAccess(): Boolean {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.R ||
            Environment.isExternalStorageManager()
    }

    private fun requestStorageAccess(): Boolean {
        if (hasStorageAccess()) return true

        pendingScanAfterPermission = true
        return try {
            val intent = Intent(
                Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                Uri.parse("package:$packageName")
            )
            startActivity(intent)
            true
        } catch (_: Exception) {
            pendingScanAfterPermission = false
            false
        }
    }

    override fun onResume() {
        super.onResume()

        if (!pendingScanAfterPermission) return

        pendingScanAfterPermission = false
        val granted = hasStorageAccess()

        if (granted && !activityDestroyed) {
            val started = startStorageScanWorker()
            if (!started) {
                sendScanEvent(
                    "window.SECURITYPiStoragePermissionResult && " +
                        "window.SECURITYPiStoragePermissionResult(true, false);"
                )
            }
        } else if (!activityDestroyed) {
            sendScanEvent(
                "window.SECURITYPiStoragePermissionResult && " +
                    "window.SECURITYPiStoragePermissionResult(false, false);"
            )
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)

        val splashView = ImageView(this).apply {
            setImageResource(R.drawable.spider_antivirus_splash)
            scaleType = ImageView.ScaleType.FIT_CENTER
            setBackgroundColor(Color.rgb(5, 8, 7))
            contentDescription = "SECURITY Pi"
        }

        webView = WebView(this).apply {
            addJavascriptInterface(StorageBridge(), "SecurityPiAndroid")
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccessFromFileURLs = false
            settings.allowUniversalAccessFromFileURLs = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.setSupportMultipleWindows(false)
            settings.safeBrowsingEnabled = true
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    if (request == null) return true
                    if (!request.isForMainFrame) return true
                    return request.url.toString().substringBefore("#") !=
                        "file:///android_asset/index.html"
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    if (url?.substringBefore("#") == "file:///android_asset/index.html") {
                        splashView.animate().cancel()
                        splashView.animate()
                            .alpha(0f)
                            .setDuration(250)
                            .withEndAction {
                                splashView.visibility = View.GONE
                            }
                            .start()
                    }
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(
                    view: WebView?,
                    filePathCallback: ValueCallback<Array<Uri>>,
                    fileChooserParams: FileChooserParams
                ): Boolean {
                    pendingFileCallback?.onReceiveValue(null)
                    pendingFileCallback = filePathCallback

                    return try {
                        val intent = fileChooserParams.createIntent()
                        startActivityForResult(intent, REQUEST_FILE)
                        true
                    } catch (_: Exception) {
                        pendingFileCallback?.onReceiveValue(null)
                        pendingFileCallback = null
                        false
                    }
                }
            }
            loadUrl("file:///android_asset/index.html")
        }

        val root = FrameLayout(this).apply {
            addView(
                webView,
                FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
                )
            )
            addView(
                splashView,
                FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
                )
            )
        }

        setContentView(root)
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)

        if (requestCode == REQUEST_FILE) {
            val callback = pendingFileCallback
            pendingFileCallback = null

            try {
                val result = if (resultCode == RESULT_OK && data != null) {
                    WebChromeClient.FileChooserParams.parseResult(resultCode, data)
                } else {
                    null
                }
                callback?.onReceiveValue(result)
            } catch (_: Exception) {
                callback?.onReceiveValue(null)
            }
            return
        }


    }

    private fun sendScanEvent(script: String) {
        if (activityDestroyed) return

        mainHandler.post {
            if (!activityDestroyed && ::webView.isInitialized) {
                webView.evaluateJavascript(script, null)
            }
        }
    }

    private fun runStorageScan() {
        var scanned = 0
        var totalFiles = 0
        var errors = 0
        var limitReached = false
        var fatalError = ""

        try {
            val root = Environment.getExternalStorageDirectory()
            if (!root.exists() || !root.isDirectory) {
                throw IllegalStateException("Shared storage is unavailable")
            }

            val files = ArrayList<File>()
            val stack = java.util.ArrayDeque<Pair<File, Int>>()
            val visited = HashSet<String>()
            stack.addLast(Pair(root, 0))

            while (stack.isNotEmpty() &&
                !activityDestroyed &&
                !Thread.currentThread().isInterrupted
            ) {
                val (directory, depth) = stack.removeLast()

                val canonicalDirectory = try {
                    directory.canonicalFile
                } catch (_: Exception) {
                    errors++
                    continue
                }

                if (canonicalDirectory.path != directory.absoluteFile.path) {
                    continue
                }

                if (!visited.add(canonicalDirectory.path)) {
                    continue
                }

                val children = directory.listFiles()
                if (children == null) {
                    errors++
                    continue
                }

                for (child in children) {
                    if (activityDestroyed || Thread.currentThread().isInterrupted) break

                    val canonicalChild = try {
                        child.canonicalFile
                    } catch (_: Exception) {
                        errors++
                        continue
                    }

                    if (canonicalChild.path != child.absoluteFile.path) continue

                    if (child.isDirectory) {
                        if (depth < MAX_SCAN_DEPTH) {
                            stack.addLast(Pair(child, depth + 1))
                        } else {
                            errors++
                        }
                    } else if (child.isFile) {
                        if (files.size >= MAX_SCAN_FILES) {
                            limitReached = true
                            break
                        }
                        files.add(child)
                    }
                }

                if (limitReached) break
            }

            totalFiles = files.size

            for (file in files) {
                if (activityDestroyed || Thread.currentThread().isInterrupted) break

                val fileName = file.name
                try {
                    val hash = calculateSha256(file)
                    sendScanEvent(
                        "window.SECURITYPiScanFile && " +
                            "window.SECURITYPiScanFile(" +
                            "${JSONObject.quote(fileName)}," +
                            "${JSONObject.quote(hash)},'');"
                    )
                } catch (e: InterruptedException) {
                    Thread.currentThread().interrupt()
                    break
                } catch (e: Exception) {
                    errors++
                    sendScanEvent(
                        "window.SECURITYPiScanFile && " +
                            "window.SECURITYPiScanFile(" +
                            "${JSONObject.quote(fileName)},''," +
                            "${JSONObject.quote(e.message ?: "Read error")});"
                    )
                }

                scanned++
                sendScanEvent(
                    "window.SECURITYPiScanProgress && " +
                        "window.SECURITYPiScanProgress(" +
                        "$scanned,$totalFiles,$errors,${JSONObject.quote(fileName)});"
                )
            }
        } catch (e: Exception) {
            fatalError = e.message ?: "Storage scan failed"
            errors++
        } finally {
            folderScanRunning.set(false)
            sendScanEvent(
                "window.SECURITYPiScanComplete && " +
                    "window.SECURITYPiScanComplete(" +
                    "$scanned,$totalFiles,$errors,$limitReached," +
                    "${JSONObject.quote(fatalError)});"
            )
        }
    }

    private fun calculateSha256(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        FileInputStream(file).use { stream ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                if (activityDestroyed || Thread.currentThread().isInterrupted) {
                    throw InterruptedException("Storage scan cancelled")
                }
                val count = stream.read(buffer)
                if (count < 0) break
                if (count > 0) digest.update(buffer, 0, count)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    override fun onDestroy() {
        activityDestroyed = true
        pendingFileCallback?.onReceiveValue(null)
        pendingFileCallback = null
        scanExecutor.shutdownNow()

        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.removeJavascriptInterface("SecurityPiAndroid")
            (webView.parent as? android.view.ViewGroup)?.removeView(webView)
            webView.destroy()
        }

        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
