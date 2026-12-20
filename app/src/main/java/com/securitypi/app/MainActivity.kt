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
        private const val REQUEST_FOLDER = 1001
        private const val REQUEST_FILE = 1002
        private const val MAX_SCAN_FILES = 10000
        private const val MAX_SCAN_DEPTH = 64
    }

    @Volatile private var selectedFolderUri: Uri? = null
    @Volatile private var activityDestroyed = false
    private val folderScanRunning = AtomicBoolean(false)
    private val scanExecutor = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())

    inner class StorageBridge {
        @JavascriptInterface
        fun hasSelectedFolder(): Boolean {
            return selectedFolderUri != null
        }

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
        fun chooseFolder() {
            runOnUiThread {
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
                    addFlags(Intent.FLAG_GRANT_PREFIX_URI_PERMISSION)
                }
                startActivityForResult(intent, REQUEST_FOLDER)
            }
        }

        @JavascriptInterface
        fun startFolderScan(): Boolean {
            val folderUri = selectedFolderUri ?: return false
            if (!folderScanRunning.compareAndSet(false, true)) return false

            return try {
                scanExecutor.execute {
                    runFolderScan(folderUri)
                }
                true
            } catch (_: RejectedExecutionException) {
                folderScanRunning.set(false)
                false
            }
        }
    }


    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)

        val prefs = getSharedPreferences("security_pi", MODE_PRIVATE)
        selectedFolderUri = prefs.getString("selected_folder_uri", null)
            ?.let { Uri.parse(it) }
            ?.takeIf { savedUri ->
                contentResolver.persistedUriPermissions.any {
                    it.uri == savedUri && it.isReadPermission
                }
            }
        if (selectedFolderUri == null) {
            prefs.edit().remove("selected_folder_uri").apply()
        }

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

        if (requestCode != REQUEST_FOLDER) return

        val uri = if (resultCode == RESULT_OK) data?.data else null
        val success = try {
            if (uri != null) {
                val flags = data?.flags?.and(Intent.FLAG_GRANT_READ_URI_PERMISSION) ?: 0
                if (flags and Intent.FLAG_GRANT_READ_URI_PERMISSION == 0) {
                    false
                } else {
                    val previousUri = selectedFolderUri
                    contentResolver.takePersistableUriPermission(uri, flags)

                    selectedFolderUri = uri
                    getSharedPreferences("security_pi", MODE_PRIVATE)
                        .edit().putString("selected_folder_uri", uri.toString()).apply()

                    if (previousUri != null && previousUri != uri) {
                        try {
                            contentResolver.releasePersistableUriPermission(
                                previousUri,
                                Intent.FLAG_GRANT_READ_URI_PERMISSION
                            )
                        } catch (_: Exception) {
                            // Keep the new folder selection even if old grant cleanup fails.
                        }
                    }
                    true
                }
            } else false
        } catch (_: Exception) {
            false
        }

        val hasSelectedFolder = selectedFolderUri != null

        if (::webView.isInitialized) {
            webView.post {
                if (!activityDestroyed) {
                    webView.evaluateJavascript(
                        "window.SECURITYPiFolderResult && window.SECURITYPiFolderResult($hasSelectedFolder);",
                        null
                    )
                }
            }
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

    private fun runFolderScan(folderUri: Uri) {
        var scanned = 0
        var errors = 0
        var limitReached = false
        var fatalError = ""

        try {
            val root = DocumentFile.fromTreeUri(this, folderUri)
                ?: throw IllegalStateException("Selected folder is unavailable")

            if (!root.isDirectory) {
                throw IllegalStateException("Selected location is not a folder")
            }

            val stack = java.util.ArrayDeque<Pair<DocumentFile, Int>>()
            stack.addLast(Pair(root, 0))

            while (stack.isNotEmpty() && !activityDestroyed && !Thread.currentThread().isInterrupted) {
                val (directory, depth) = stack.removeLast()

                val children = try {
                    directory.listFiles()
                } catch (_: Exception) {
                    errors++
                    continue
                }

                for (child in children) {
                    if (activityDestroyed || Thread.currentThread().isInterrupted) break
                    if (child.isDirectory) {
                        if (depth < MAX_SCAN_DEPTH) {
                            stack.addLast(Pair(child, depth + 1))
                        } else {
                            errors++
                        }
                    } else if (child.isFile) {
                        if (scanned >= MAX_SCAN_FILES) {
                            limitReached = true
                            break
                        }

                        scanned++
                        val fileName = child.name ?: "unknown"

                        try {
                            val hash = calculateSha256(child)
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

                        sendScanEvent(
                            "window.SECURITYPiScanProgress && " +
                            "window.SECURITYPiScanProgress(" +
                            "$scanned,$errors,${JSONObject.quote(fileName)});"
                        )
                    }
                }

                if (limitReached) break
            }
        } catch (e: Exception) {
            fatalError = e.message ?: "Folder scan failed"
            errors++
        } finally {
            folderScanRunning.set(false)

            sendScanEvent(
                "window.SECURITYPiScanComplete && " +
                "window.SECURITYPiScanComplete(" +
                "$scanned,$errors,$limitReached," +
                "${JSONObject.quote(fatalError)});"
            )
        }
    }

    private fun calculateSha256(file: DocumentFile): String {
        val digest = MessageDigest.getInstance("SHA-256")
        val input = contentResolver.openInputStream(file.uri)
            ?: throw IllegalStateException("Cannot open file")
        input.use { stream ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                if (activityDestroyed || Thread.currentThread().isInterrupted) {
                    throw InterruptedException("Folder scan cancelled")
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
