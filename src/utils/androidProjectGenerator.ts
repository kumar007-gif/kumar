import type { CrosshairConfig } from '../types/crosshair';
import type { ZipEntryInput } from './zipBuilder';

export function generateAndroidProjectFiles(config: CrosshairConfig): ZipEntryInput[] {
  const crosshairConfigKt = `package com.crosshairx.bgmi

enum class CrosshairStyle {
    CLASSIC_PLUS,
    SIMPLE_DOT,
    CIRCLE_DOT,
    T_SHAPE,
    OPEN_CROSS,
    MINIMAL_CHEVRON,
    PRO_ESPORTS,
    MICRO_HALO,
    TACTICAL_BRACKET,
    DIAGONAL_X,
    DIAMOND_PRECISION,
    RANGEFINDER_CROSS
}

enum class ScopeTriggerMethod {
    ADS_TOUCH_ZONE,
    OPTIC_LUMA_REGION,
    MANUAL_TOGGLE
}

data class CrosshairConfig(
    val style: CrosshairStyle = CrosshairStyle.${config.style.toUpperCase()},
    val colorHex: String = "${config.color.toUpperCase()}",
    val opacityPercent: Int = ${config.opacity},
    val rotationDegrees: Float = ${config.rotation.toFixed(1)}f,
    val sizeDp: Float = ${config.size.toFixed(1)}f,
    val strokeDp: Float = ${config.thickness.toFixed(1)}f,
    val gapDp: Float = ${config.gap.toFixed(1)}f,
    val centerDot: Boolean = ${config.centerDot},
    val darkOutline: Boolean = ${config.outline},
    val floatingWindowEnabled: Boolean = ${config.floatingWindowEnabled},
    val targetAppPackage: String = "${config.targetAppPackage}",
    val autoHideOnScope: Boolean = ${config.autoHideOnScope},
    val scopeTriggerMethod: ScopeTriggerMethod = ScopeTriggerMethod.${config.scopeDetectionMethod.toUpperCase()},
    val adsZoneXPercent: Float = ${config.adsButtonZone.xPercent.toFixed(1)}f,
    val adsZoneYPercent: Float = ${config.adsButtonZone.yPercent.toFixed(1)}f
)
`;

  const crosshairViewKt = `package com.crosshairx.bgmi

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.view.View
import kotlin.math.max

class CrosshairView(context: Context) : View(context) {

    var config: CrosshairConfig = CrosshairConfig()
        set(value) {
            field = value
            invalidate()
        }

    private val primaryPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }

    private val outlinePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.BLACK
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }

    private val density = resources.displayMetrics.density
    private val arcRect = RectF()
    private val path = Path()

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val cy = height / 2f
        val r = config.sizeDp * density
        val g = config.gapDp * density
        val sw = config.strokeDp * density
        val alpha = ((config.opacityPercent.coerceIn(10, 100) / 100f) * 255).toInt()

        primaryPaint.color = try {
            Color.parseColor(config.colorHex)
        } catch (_: IllegalArgumentException) {
            Color.GREEN
        }
        primaryPaint.alpha = alpha
        primaryPaint.strokeWidth = sw

        outlinePaint.alpha = (alpha * 0.78f).toInt()
        outlinePaint.strokeWidth = sw + (2f * density)

        canvas.save()
        canvas.rotate(config.rotationDegrees, cx, cy)

        if (config.darkOutline) {
            drawReticle(canvas, cx, cy, r, g, sw, outlinePaint, isOutline = true)
        }
        drawReticle(canvas, cx, cy, r, g, sw, primaryPaint, isOutline = false)

        canvas.restore()
    }

    private fun drawReticle(
        canvas: Canvas,
        cx: Float,
        cy: Float,
        r: Float,
        g: Float,
        sw: Float,
        paint: Paint,
        isOutline: Boolean
    ) {
        val dotRadius = max(1.8f * density, sw * 0.72f) + if (isOutline) density else 0f
        paint.style = Paint.Style.STROKE

        when (config.style) {
            CrosshairStyle.CLASSIC_PLUS -> {
                canvas.drawLine(cx, cy - g, cx, cy - r, paint)
                canvas.drawLine(cx, cy + g, cx, cy + r, paint)
                canvas.drawLine(cx - g, cy, cx - r, cy, paint)
                canvas.drawLine(cx + g, cy, cx + r, cy, paint)
            }
            CrosshairStyle.SIMPLE_DOT -> {
                paint.style = Paint.Style.FILL
                canvas.drawCircle(cx, cy, max(2.6f * density, sw * 1.35f) + if (isOutline) density else 0f, paint)
                return
            }
            CrosshairStyle.CIRCLE_DOT -> {
                canvas.drawCircle(cx, cy, max(8f * density, r * 0.72f), paint)
            }
            CrosshairStyle.T_SHAPE -> {
                canvas.drawLine(cx, cy + g, cx, cy + r, paint)
                canvas.drawLine(cx - g, cy, cx - r, cy, paint)
                canvas.drawLine(cx + g, cy, cx + r, cy, paint)
            }
            CrosshairStyle.OPEN_CROSS -> {
                val wideGap = max(8f * density, g + 5f * density)
                val arm = max(wideGap + 6f * density, r)
                canvas.drawLine(cx, cy - wideGap, cx, cy - arm, paint)
                canvas.drawLine(cx, cy + wideGap, cx, cy + arm, paint)
                canvas.drawLine(cx - wideGap, cy, cx - arm, cy, paint)
                canvas.drawLine(cx + wideGap, cy, cx + arm, cy, paint)
            }
            CrosshairStyle.MINIMAL_CHEVRON -> {
                val wing = max(8f * density, r * 0.52f)
                path.reset()
                path.moveTo(cx - wing, cy + wing * 0.75f)
                path.lineTo(cx, cy - wing * 0.25f)
                path.lineTo(cx + wing, cy + wing * 0.75f)
                canvas.drawPath(path, paint)
            }
            CrosshairStyle.PRO_ESPORTS -> {
                val inner = max(4f * density, g)
                val outer = max(inner + 8f * density, r)
                val tick = max(3f * density, r * 0.2f)
                canvas.drawLine(cx, cy - inner, cx, cy - outer, paint)
                canvas.drawLine(cx, cy + inner, cx, cy + outer, paint)
                canvas.drawLine(cx - inner, cy, cx - outer, cy, paint)
                canvas.drawLine(cx + inner, cy, cx + outer, cy, paint)
                canvas.drawLine(cx - tick, cy - outer, cx + tick, cy - outer, paint)
                canvas.drawLine(cx - tick, cy + outer, cx + tick, cy + outer, paint)
            }
            CrosshairStyle.MICRO_HALO -> {
                val ringR = max(10f * density, r * 0.65f)
                arcRect.set(cx - ringR, cy - ringR, cx + ringR, cy + ringR)
                canvas.drawArc(arcRect, -135f, 90f, false, paint)
                canvas.drawArc(arcRect, 45f, 90f, false, paint)
                canvas.drawLine(cx - ringR - 5f * density, cy, cx - ringR + 2f * density, cy, paint)
                canvas.drawLine(cx + ringR - 2f * density, cy, cx + ringR + 5f * density, cy, paint)
            }
            CrosshairStyle.TACTICAL_BRACKET -> {
                val b = max(9f * density, r * 0.56f)
                val leg = max(5f * density, r * 0.34f)
                path.reset()
                path.moveTo(cx - b, cy - b + leg); path.lineTo(cx - b, cy - b); path.lineTo(cx - b + leg, cy - b)
                path.moveTo(cx + b - leg, cy - b); path.lineTo(cx + b, cy - b); path.lineTo(cx + b, cy - b + leg)
                path.moveTo(cx - b, cy + b - leg); path.lineTo(cx - b, cy + b); path.lineTo(cx - b + leg, cy + b)
                path.moveTo(cx + b - leg, cy + b); path.lineTo(cx + b, cy + b); path.lineTo(cx + b, cy + b - leg)
                canvas.drawPath(path, paint)
            }
            CrosshairStyle.DIAGONAL_X -> {
                val dIn = max(4f * density, g * 0.85f)
                val dOut = max(dIn + 7f * density, r * 0.78f)
                canvas.drawLine(cx - dIn, cy - dIn, cx - dOut, cy - dOut, paint)
                canvas.drawLine(cx + dIn, cy - dIn, cx + dOut, cy - dOut, paint)
                canvas.drawLine(cx - dIn, cy + dIn, cx - dOut, cy + dOut, paint)
                canvas.drawLine(cx + dIn, cy + dIn, cx + dOut, cy + dOut, paint)
            }
            CrosshairStyle.DIAMOND_PRECISION -> {
                val d = max(8f * density, r * 0.55f)
                path.reset()
                path.moveTo(cx, cy - d)
                path.lineTo(cx + d, cy)
                path.lineTo(cx, cy + d)
                path.lineTo(cx - d, cy)
                path.close()
                canvas.drawPath(path, paint)
                canvas.drawLine(cx - d - 6f * density, cy, cx - d, cy, paint)
                canvas.drawLine(cx + d, cy, cx + d + 6f * density, cy, paint)
            }
            CrosshairStyle.RANGEFINDER_CROSS -> {
                val inner = max(4f * density, g)
                val outer = max(inner + 10f * density, r)
                val mid = inner + (outer - inner) * 0.48f
                canvas.drawLine(cx, cy - inner, cx, cy - outer * 0.82f, paint)
                canvas.drawLine(cx, cy + inner, cx, cy + outer, paint)
                canvas.drawLine(cx - inner, cy, cx - outer, cy, paint)
                canvas.drawLine(cx + inner, cy, cx + outer, cy, paint)
                canvas.drawLine(cx - mid, cy - 3f * density, cx - mid, cy + 3f * density, paint)
                canvas.drawLine(cx + mid, cy - 3f * density, cx + mid, cy + 3f * density, paint)
                canvas.drawLine(cx - 3f * density, cy + mid, cx + 3f * density, cy + mid, paint)
            }
        }

        if (config.centerDot || config.style == CrosshairStyle.CIRCLE_DOT || config.style == CrosshairStyle.MICRO_HALO) {
            paint.style = Paint.Style.FILL
            canvas.drawCircle(cx, cy, dotRadius, paint)
        }
    }
}
`;

  const floatingOverlayServiceKt = `package com.crosshairx.bgmi

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import androidx.core.app.NotificationCompat

class FloatingOverlayService : Service() {

    companion object {
        const val ACTION_FOREGROUND_APP_CHANGED = "com.crosshairx.bgmi.FOREGROUND_CHANGED"
        const val ACTION_SCOPE_STATE_CHANGED = "com.crosshairx.bgmi.SCOPE_CHANGED"
        const val EXTRA_PACKAGE_NAME = "package_name"
        const val EXTRA_SCOPE_OPEN = "scope_open"
        private const val CHANNEL_ID = "crosshairx_overlay_channel"
    }

    private lateinit var windowManager: WindowManager
    private lateinit var crosshairView: CrosshairView
    private var floatingPadView: LinearLayout? = null
    private var currentConfig = CrosshairConfig()

    private var isTargetAppActive = false
    private var isScopeOpen = false
    private var isUserEnabled = true

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        startForegroundServiceNotification()
        windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager

        crosshairView = CrosshairView(this).apply {
            config = currentConfig
            visibility = View.GONE
        }

        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        // Click-through full-center reticle overlay
        val crosshairParams = WindowManager.LayoutParams(
            (180 * resources.displayMetrics.density).toInt(),
            (180 * resources.displayMetrics.density).toInt(),
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.CENTER
        }
        windowManager.addView(crosshairView, crosshairParams)

        if (currentConfig.floatingWindowEnabled) {
            attachFloatingController(overlayType)
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_FOREGROUND_APP_CHANGED -> {
                val pkg = intent.getStringExtra(EXTRA_PACKAGE_NAME) ?: ""
                isTargetAppActive = (pkg == currentConfig.targetAppPackage)
                if (!isTargetAppActive) isScopeOpen = false
                refreshOverlayVisibility()
            }
            ACTION_SCOPE_STATE_CHANGED -> {
                isScopeOpen = intent.getBooleanExtra(EXTRA_SCOPE_OPEN, false)
                refreshOverlayVisibility()
            }
        }
        return START_STICKY
    }

    private fun refreshOverlayVisibility() {
        val hideForScope = currentConfig.autoHideOnScope && isScopeOpen
        val showCrosshair = isUserEnabled && isTargetAppActive && !hideForScope
        crosshairView.visibility = if (showCrosshair) View.VISIBLE else View.GONE
        floatingPadView?.visibility = if (isTargetAppActive) View.VISIBLE else View.GONE
    }

    private fun attachFloatingController(overlayType: Int) {
        val padParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 40
            y = 180
        }

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setBackgroundColor(Color.parseColor("#CC151921"))
            setPadding(16, 12, 16, 12)
        }

        val toggleBtn = Button(this).apply {
            text = "Crosshair"
            setOnClickListener {
                isUserEnabled = !isUserEnabled
                refreshOverlayVisibility()
            }
        }

        val rotateBtn = Button(this).apply {
            text = "+45°"
            setOnClickListener {
                currentConfig = currentConfig.copy(
                    rotationDegrees = (currentConfig.rotationDegrees + 45f) % 360f
                )
                crosshairView.config = currentConfig
            }
        }

        val scopeBtn = Button(this).apply {
            text = "Scope"
            setOnClickListener {
                isScopeOpen = !isScopeOpen
                refreshOverlayVisibility()
            }
        }

        container.addView(toggleBtn)
        container.addView(rotateBtn)
        container.addView(scopeBtn)

        var startX = 0
        var startY = 0
        var touchX = 0f
        var touchY = 0f
        container.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    startX = padParams.x
                    startY = padParams.y
                    touchX = event.rawX
                    touchY = event.rawY
                    false
                }
                MotionEvent.ACTION_MOVE -> {
                    padParams.x = startX + (event.rawX - touchX).toInt()
                    padParams.y = startY + (event.rawY - touchY).toInt()
                    windowManager.updateViewLayout(container, padParams)
                    true
                }
                else -> false
            }
        }

        floatingPadView = container
        windowManager.addView(container, padParams)
    }

    private fun startForegroundServiceNotification() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "CrosshairX Overlay",
                NotificationManager.IMPORTANCE_LOW
            )
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }

        val notification: Notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("CrosshairX Overlay Ready")
            .setContentText("Waiting for \${currentConfig.targetAppPackage}")
            .setSmallIcon(android.R.drawable.ic_menu_compass)
            .build()

        startForeground(1001, notification)
    }

    override fun onDestroy() {
        super.onDestroy()
        windowManager.removeView(crosshairView)
        floatingPadView?.let { windowManager.removeView(it) }
    }
}
`;

  const scopeDetectorKt = `package com.crosshairx.bgmi

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.view.accessibility.AccessibilityEvent

/**
 * Monitors foreground package transitions so the overlay appears ONLY on the
 * selected app (e.g. com.pubg.imobile) and coordinates scope-open hiding.
 *
 * For automatic detection of Red Dot / 2x / 3x / 4x / 6x / 8x openings without
 * touching game files, pair this service with:
 *   1. An invisible touch-passthrough listener over the user's mapped ADS button
 *      coordinates (adsZoneXPercent / adsZoneYPercent), OR
 *   2. MediaProjection frame-border luminance sampling that detects dark scope
 *      vignettes (2x-8x) and reflex frame edges (Red Dot / Holo).
 */
class ScopeAndAppDetectorService : AccessibilityService() {

    private var lastForegroundPackage: String? = null

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event?.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            val pkg = event.packageName?.toString() ?: return
            if (pkg == lastForegroundPackage) return
            lastForegroundPackage = pkg

            val intent = Intent(this, FloatingOverlayService::class.java).apply {
                action = FloatingOverlayService.ACTION_FOREGROUND_APP_CHANGED
                putExtra(FloatingOverlayService.EXTRA_PACKAGE_NAME, pkg)
            }
            startService(intent)
        }
    }

    override fun onInterrupt() {
        // No-op
    }
}
`;

  const opticScopeMonitorKt = `package com.crosshairx.bgmi

import android.graphics.Bitmap
import android.graphics.Color
import kotlin.math.abs

/**
 * Pure pixel-analysis helper used with Android MediaProjection VirtualDisplay
 * to detect when BGMI opens an optic (Red Dot, Holo, 2x, 3x, 4x, 6x, 8x)
 * purely from screen output without reading or modifying game memory.
 */
object OpticScopeMonitor {

    /**
     * Checks whether a magnified scope vignette (2x, 3x, 4x, 6x, 8x) or reflex
     * reticle housing (Red Dot / Holo) is currently rendered on screen.
     */
    fun isScopeActive(frame: Bitmap): Boolean {
        val w = frame.width
        val h = frame.height
        if (w < 100 || h < 100) return false

        // 1. Magnified scope check (2x, 3x, 4x, 6x, 8x): outer perimeter becomes near-black
        val topLeft = frame.getPixel((w * 0.08f).toInt(), (h * 0.12f).toInt())
        val topRight = frame.getPixel((w * 0.92f).toInt(), (h * 0.12f).toInt())
        val bottomLeft = frame.getPixel((w * 0.08f).toInt(), (h * 0.88f).toInt())

        val outerDark = isNearBlack(topLeft) && isNearBlack(topRight) && isNearBlack(bottomLeft)
        if (outerDark) return true

        // 2. Reflex optic check (Red Dot / Holo): illuminated red/green center dot/ring
        val centerPixel = frame.getPixel(w / 2, h / 2)
        val r = Color.red(centerPixel)
        val g = Color.green(centerPixel)
        val b = Color.blue(centerPixel)
        val highRedDot = r > 210 && (r - g) > 95 && (r - b) > 95
        val highGreenReflex = g > 210 && (g - r) > 85 && abs(r - b) < 80

        return highRedDot || highGreenReflex
    }

    private fun isNearBlack(pixel: Int): Boolean {
        return Color.red(pixel) < 22 && Color.green(pixel) < 22 && Color.blue(pixel) < 22
    }
}
`;

  const mainActivityKt = `package com.crosshairx.bgmi

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    private val config = CrosshairConfig()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 64, 48, 48)
        }

        val title = TextView(this).apply {
            text = "CrosshairX for \${config.targetAppPackage}"
            textSize = 20f
        }

        val grantOverlayBtn = Button(this).apply {
            text = "1. Grant Display Over Other Apps"
            setOnClickListener {
                if (!Settings.canDrawOverlays(this@MainActivity)) {
                    val intent = Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:\$packageName")
                    )
                    startActivity(intent)
                }
            }
        }

        val grantAccessibilityBtn = Button(this).apply {
            text = "2. Enable App & Scope Detector"
            setOnClickListener {
                startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            }
        }

        val startOverlayBtn = Button(this).apply {
            text = "3. Start Floating Crosshair Service"
            setOnClickListener {
                val svc = Intent(this@MainActivity, FloatingOverlayService::class.java)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(svc)
                } else {
                    startService(svc)
                }
            }
        }

        root.addView(title)
        root.addView(grantOverlayBtn)
        root.addView(grantAccessibilityBtn)
        root.addView(startOverlayBtn)
        setContentView(root)
    }
}
`;

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:allowBackup="true"
        android:label="CrosshairX"
        android:supportsRtl="true"
        android:theme="@style/Theme.AppCompat.DayNight.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".FloatingOverlayService"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Custom crosshair overlay service for target game" />
        </service>

        <service
            android:name=".ScopeAndAppDetectorService"
            android:exported="false"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>
    </application>
</manifest>
`;

  const accessibilityXml = `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canRetrieveWindowContent="false"
    android:notificationTimeout="80" />
`;

  const appGradleKts = `plugins {
    alias(libs.plugins.android.application)
}

android {
    namespace = "com.crosshairx.bgmi"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.crosshairx.bgmi"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    signingConfigs {
        getByName("debug") {
            val tempKeystore = rootProject.file("debug.keystore")
            if (tempKeystore.exists()) {
                storeFile = tempKeystore
                storePassword = "android"
                keyAlias = "androiddebugkey"
                keyPassword = "android"
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
}
`;

  const libsVersionsToml = `[versions]
agp = "9.1.1"
coreKtx = "1.15.0"
appcompat = "1.7.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-appcompat = { group = "androidx.appcompat", name = "appcompat", version.ref = "appcompat" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
`;

  const settingsGradleKts = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "CrosshairX-BGMI"
include(":app")
`;

  const rootGradleKts = `plugins {
    alias(libs.plugins.android.application) apply false
}
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const androidGitignore = `*.iml
.gradle/
/local.properties
/.idea/
.DS_Store
/build/
/app/build/
/captures/
debug.keystore
*.keystore
*.jks
`;

  const githubWorkflowYml = `name: Build and Publish Debug APK

on:
  push:
    branches:
      - main
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-debug-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Temurin Java 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"

      - name: Verify Java environment
        run: |
          java -version
          echo "JAVA_HOME=\${JAVA_HOME:-<unset>}"
          JAVA_VER_LINE="$(java -version 2>&1 | head -n 1)"
          MAJOR_VER="$(echo "$JAVA_VER_LINE" | sed -E 's/.*version "([0-9]+).*/\\1/')"
          if [ "$MAJOR_VER" = "1" ]; then
            MAJOR_VER="$(echo "$JAVA_VER_LINE" | sed -E 's/.*version "1\\.([0-9]+).*/\\1/')"
          fi
          if ! echo "$MAJOR_VER" | grep -Eq '^[0-9]+$'; then
            echo "::error::Unable to detect Java major version from: $JAVA_VER_LINE"
            exit 1
          fi
          echo "Detected Java major version: $MAJOR_VER"
          if [ "$MAJOR_VER" -lt 17 ]; then
            echo "::error::Java 17 or newer is required, found Java $MAJOR_VER"
            exit 1
          fi

      - name: Set up Gradle 9.3.1
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "9.3.1"

      - name: Create temporary debug keystore
        run: |
          if [ ! -f ./debug.keystore ]; then
            "\${JAVA_HOME}/bin/keytool" -genkeypair -v \\
              -keystore ./debug.keystore \\
              -storepass android \\
              -alias androiddebugkey \\
              -keypass android \\
              -dname "CN=Android Debug,O=Android,C=US" \\
              -keyalg RSA \\
              -keysize 2048 \\
              -validity 10000 >/dev/null 2>&1
          fi
          if [ ! -f ./debug.keystore ]; then
            echo "::error::Failed to create ./debug.keystore"
            exit 1
          fi

      - name: Build debug APK
        run: gradle :app:assembleDebug --stacktrace --no-daemon

      - name: Verify debug APK
        run: |
          APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
          if [ ! -f "$APK_PATH" ]; then
            echo "::error::Expected APK not found at $APK_PATH"
            if [ -d "app/build/outputs/apk" ]; then
              echo "Discovered APK files inside app/build/outputs/apk:"
              find app/build/outputs/apk -type f -name "*.apk" || true
            fi
            exit 1
          fi
          if [ ! -s "$APK_PATH" ]; then
            echo "::error::APK file $APK_PATH is empty"
            exit 1
          fi
          case "$APK_PATH" in
            *.apk) ;;
            *)
              echo "::error::File $APK_PATH does not have .apk extension"
              exit 1
              ;;
          esac
          ls -lh "$APK_PATH"

      - name: Upload debug APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: app-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error

      - name: Prepare APK release asset
        id: prepare_asset
        run: |
          RAW_REPO="\${GITHUB_REPOSITORY##*/}"
          SAFE_REPO="$(echo "$RAW_REPO" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9._-]+/-/g; s/^-+//; s/-+$//')"
          if [ -z "$SAFE_REPO" ]; then
            SAFE_REPO="android-app"
          fi
          ASSET_DIR="$(mktemp -d)"
          ASSET_NAME="\${SAFE_REPO}-debug-build-\${GITHUB_RUN_NUMBER}.apk"
          ASSET_PATH="\${ASSET_DIR}/\${ASSET_NAME}"
          cp app/build/outputs/apk/debug/app-debug.apk "$ASSET_PATH"
          if [ ! -f "$ASSET_PATH" ] || [ ! -s "$ASSET_PATH" ]; then
            echo "::error::Prepared release asset is missing or empty"
            exit 1
          fi
          echo "asset_path=$ASSET_PATH" >> "$GITHUB_OUTPUT"
          echo "asset_name=$ASSET_NAME" >> "$GITHUB_OUTPUT"

      - name: Publish APK to GitHub Releases
        id: publish_release
        continue-on-error: true
        env:
          GH_TOKEN: \${{ github.token }}
        run: |
          gh --version
          ASSET_PATH="\${{ steps.prepare_asset.outputs.asset_path }}"
          ASSET_NAME="\${{ steps.prepare_asset.outputs.asset_name }}"
          if [ ! -f "$ASSET_PATH" ] || [ ! -s "$ASSET_PATH" ]; then
            echo "::error::Release asset missing or empty: $ASSET_PATH"
            exit 1
          fi
          case "$ASSET_PATH" in
            *.apk) ;;
            *)
              echo "::error::Release asset must be an .apk file"
              exit 1
              ;;
          esac
          TAG="debug-apk-build-\${GITHUB_RUN_NUMBER}-\${GITHUB_RUN_ATTEMPT}"
          TITLE="Debug APK Build #\${GITHUB_RUN_NUMBER}"
          NOTES="This is an automatically generated debug APK built by GitHub Actions.

          - Workflow run number: \${GITHUB_RUN_NUMBER}
          - Workflow run attempt: \${GITHUB_RUN_ATTEMPT}
          - Source commit SHA: \${GITHUB_SHA}
          - Notice: This APK is intended for testing only, is not a Play Store production release, and is signed only with a temporary debug keystore."

          gh release create "$TAG" "$ASSET_PATH" \\
            --title "$TITLE" \\
            --notes "$NOTES" \\
            --target "\${GITHUB_SHA}" \\
            --latest

          echo "release_tag=$TAG" >> "$GITHUB_OUTPUT"
          echo "release_title=$TITLE" >> "$GITHUB_OUTPUT"
          echo "asset_name=$ASSET_NAME" >> "$GITHUB_OUTPUT"

      - name: Report APK download result
        if: always()
        env:
          GH_TOKEN: \${{ github.token }}
        run: |
          if [ "\${{ steps.publish_release.outcome }}" = "success" ]; then
            TAG="\${{ steps.publish_release.outputs.release_tag }}"
            TITLE="\${{ steps.publish_release.outputs.release_title }}"
            ASSET_NAME="\${{ steps.publish_release.outputs.asset_name }}"
            RELEASE_URL="$(gh release view "$TAG" --json url --jq '.url')"
            echo "Release Tag: $TAG"
            echo "Release Title: $TITLE"
            echo "Release URL: $RELEASE_URL"
            echo "APK Asset Filename: $ASSET_NAME"
            {
              echo "### Debug APK Published to GitHub Releases"
              echo "- **Release Tag:** \\\`$TAG\\\`"
              echo "- **Release Title:** $TITLE"
              echo "- **Release Page:** $RELEASE_URL"
              echo "- **APK Asset:** \\\`$ASSET_NAME\\\` (download directly from the release **Assets** section on your phone)"
              echo "- **Backup Artifact:** Workflow artifact \\\`app-debug-apk\\\` is also available."
            } >> "$GITHUB_STEP_SUMMARY"
          else
            echo "::warning::GitHub Release publishing failed, but the debug APK build and Actions artifact upload succeeded."
            {
              echo "### Debug APK Build Succeeded (Release Publish Warning)"
              echo "GitHub Release creation failed, so no release URL was generated."
              echo "Your compiled debug APK is still available in the GitHub Actions artifact named **app-debug-apk**."
            } >> "$GITHUB_STEP_SUMMARY"
          fi
`;

  const buildGuideMd = `# CrosshairX BGMI — Build & Publish Debug APK Guide

This Android Kotlin project is configured for **AGP 9.1.1**, **Gradle 9.3.1**, and **Java 17** with your exact studio settings:
- Style: ${config.style}
- Color: ${config.color}
- Opacity: ${config.opacity}%
- Rotation: ${config.rotation}°
- Target App: ${config.targetAppPackage}
- Auto-Hide On Scope: ${config.autoHideOnScope ? 'Enabled' : 'Disabled'}

## Option 1: Automatic APK & GitHub Release (No Android Studio Needed)
1. Extract this ZIP and push the contents of \`CrosshairX-BGMI/\` to the \`main\` branch of a GitHub repository.
2. GitHub Actions will automatically run \`.github/workflows/build-apk.yml\`:
   - Sets up Temurin Java 17 and Gradle 9.3.1
   - Generates a temporary \`debug.keystore\`
   - Runs \`gradle :app:assembleDebug --stacktrace --no-daemon\`
   - Uploads \`app-debug-apk\` artifact
   - Publishes the \`.apk\` file directly under **GitHub Releases** for easy download on your phone.

## Option 2: Build Locally in Android Studio
1. Extract \`CrosshairX-BGMI/\` and open it in Android Studio.
2. Run \`gradle :app:assembleDebug --stacktrace --no-daemon\` (or **Build > Build APK(s)**).
3. Install \`app/build/outputs/apk/debug/app-debug.apk\` on your Android phone.
`;

  return [
    { path: 'CrosshairX-BGMI/BUILD_APK_GUIDE.md', content: buildGuideMd },
    { path: 'CrosshairX-BGMI/.gitignore', content: androidGitignore },
    { path: 'CrosshairX-BGMI/.github/workflows/build-apk.yml', content: githubWorkflowYml },
    { path: 'CrosshairX-BGMI/gradle/libs.versions.toml', content: libsVersionsToml },
    { path: 'CrosshairX-BGMI/gradle.properties', content: gradleProperties },
    { path: 'CrosshairX-BGMI/settings.gradle.kts', content: settingsGradleKts },
    { path: 'CrosshairX-BGMI/build.gradle.kts', content: rootGradleKts },
    { path: 'CrosshairX-BGMI/app/build.gradle.kts', content: appGradleKts },
    { path: 'CrosshairX-BGMI/app/src/main/AndroidManifest.xml', content: manifestXml },
    { path: 'CrosshairX-BGMI/app/src/main/res/xml/accessibility_service_config.xml', content: accessibilityXml },
    { path: 'CrosshairX-BGMI/app/src/main/java/com/crosshairx/bgmi/CrosshairConfig.kt', content: crosshairConfigKt },
    { path: 'CrosshairX-BGMI/app/src/main/java/com/crosshairx/bgmi/CrosshairView.kt', content: crosshairViewKt },
    { path: 'CrosshairX-BGMI/app/src/main/java/com/crosshairx/bgmi/FloatingOverlayService.kt', content: floatingOverlayServiceKt },
    { path: 'CrosshairX-BGMI/app/src/main/java/com/crosshairx/bgmi/ScopeAndAppDetectorService.kt', content: scopeDetectorKt },
    { path: 'CrosshairX-BGMI/app/src/main/java/com/crosshairx/bgmi/OpticScopeMonitor.kt', content: opticScopeMonitorKt },
    { path: 'CrosshairX-BGMI/app/src/main/java/com/crosshairx/bgmi/MainActivity.kt', content: mainActivityKt },
  ];
}
