package com.securitypi.app

import android.app.Activity
import android.os.Bundle
import android.graphics.Color
import android.graphics.Typeface
import android.view.Gravity
import android.widget.LinearLayout
import android.widget.TextView

class MainActivity : Activity() {

    private val bg = Color.rgb(5, 12, 28)
    private val panel = Color.rgb(13, 27, 50)
    private val blue = Color.rgb(0, 190, 255)
    private val white = Color.WHITE
    private var english = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        showHome()
    }

    private fun showHome() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(22, 35, 22, 24)
            setBackgroundColor(bg)
        }

        fun text(value: String, size: Float, color: Int, bold: Boolean = false): TextView {
            return TextView(this).apply {
                text = value
                textSize = size
                setTextColor(color)
                gravity = Gravity.CENTER
                if (bold) setTypeface(null, Typeface.BOLD)
                setPadding(8, 12, 8, 12)
            }
        }

        val title = text("SECURITY Pi", 29f, blue, true)
        root.addView(title)

        root.addView(
            text(
                if (english) "ANDROID SECURITY CENTER" else "مرکز امنیت اندروید",
                14f, white
            )
        )

        val status = text(
            if (english) "● PROTECTION CENTER" else "● مرکز حفاظت",
            18f, Color.rgb(80, 230, 160), true
        )
        root.addView(status)

        val description = if (english)
            "Independent security tools for your device"
        else
            "ابزارهای مستقل امنیتی برای محافظت از دستگاه شما"

        root.addView(text(description, 14f, white))

        val features = if (english) {
            listOf(
                "FILE SCANNER" to "Scan selected files for known threats",
                "APP SECURITY" to "Review accessible app information",
                "LINK PROTECTION" to "Check suspicious website addresses",
                "PRIVACY AUDIT" to "Review permissions and privacy risks",
                "NETWORK SECURITY" to "Inspect network security settings",
                "SECURITY REPORTS" to "View scan history and findings"
            )
        } else {
            listOf(
                "اسکن فایل‌ها" to "بررسی فایل‌های انتخاب‌شده برای تهدیدات شناخته‌شده",
                "امنیت برنامه‌ها" to "بررسی اطلاعات قابل‌دسترسی برنامه‌ها",
                "محافظت از لینک‌ها" to "بررسی نشانی وب‌سایت‌های مشکوک",
                "ارزیابی حریم خصوصی" to "بررسی مجوزها و خطرات حریم خصوصی",
                "امنیت شبکه" to "ارزیابی تنظیمات امنیت شبکه",
                "گزارش‌های امنیتی" to "مشاهده سوابق و نتایج بررسی‌ها"
            )
        }

        features.forEach { item ->
            val card = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(12, 5, 12, 5)
                setBackgroundColor(panel)
            }

            card.addView(text(item.first, 16f, blue, true))
            card.addView(text(item.second, 12f, white))

            val params = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                setMargins(0, 7, 0, 7)
            }

            root.addView(card, params)
        }

        val language = TextView(this).apply {
            text = if (english) "فارسی" else "English"
            textSize = 15f
            setTextColor(blue)
            gravity = Gravity.CENTER
            setPadding(12, 18, 12, 12)
            setOnClickListener {
                english = !english
                showHome()
            }
        }

        root.addView(language)
        setContentView(root)
    }
}
