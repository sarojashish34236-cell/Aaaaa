import { AndroidBlueprintFile } from '../types';

export const ANDROID_BLUEPRINTS: AndroidBlueprintFile[] = [
  {
    name: 'GeminiLiveClient.kt',
    path: 'app/src/main/java/com/myra/assistant/ai/GeminiLiveClient.kt',
    category: 'Core',
    description: 'Manages OkHttp WebSocket duplex connection to Gemini Live API with 16kHz PCM streaming and 24kHz reception.',
    content: `package com.myra.assistant.ai

import android.util.Base64
import android.util.Log
import okhttp3.*
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class GeminiLiveClient(
    private val apiKey: String,
    private val model: String = "gemini-3.1-flash-live-preview",
    private val voice: String = "Aoede",
    private val systemInstruction: String,
    private val listener: LiveEventsListener
) {
    interface LiveEventsListener {
        fun onConnected()
        fun onAudioChunkReceived(pcmData: ByteArray)
        fun onTranscriptReceived(text: String, isUser: Boolean)
        fun onInterrupted()
        fun onDisconnected(reason: String)
        fun onError(error: Throwable)
    }

    private val client = OkHttpClient.Builder()
        .readTimeout(0, TimeUnit.MILLISECONDS)
        .pingInterval(15, TimeUnit.SECONDS)
        .build()

    private var webSocket: WebSocket? = null

    fun connect() {
        val url = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=$apiKey"
        val request = Request.Builder().url(url).build()

        webSocket = client.newWebSocket(request, object : WebSocketListener() {
            override fun onOpen(ws: WebSocket, response: Response) {
                Log.d("MYRA_LIVE", "WebSocket opened. Sending initial setup payload...")
                sendSetupConfig()
                listener.onConnected()
            }

            override fun onMessage(ws: WebSocket, text: String) {
                handleServerMessage(text)
            }

            override fun onFailure(ws: WebSocket, t: Throwable, response: Response?) {
                Log.e("MYRA_LIVE", "WebSocket failure", t)
                listener.onError(t)
            }

            override fun onClosed(ws: WebSocket, code: Int, reason: String) {
                listener.onDisconnected(reason)
            }
        })
    }

    private fun sendSetupConfig() {
        val setupPayload = JSONObject().apply {
            put("setup", JSONObject().apply {
                put("model", "models/$model")
                put("generationConfig", JSONObject().apply {
                    put("responseModalities", JSONArray().put("AUDIO"))
                    put("speechConfig", JSONObject().apply {
                        put("voiceConfig", JSONObject().apply {
                            put("prebuiltVoiceConfig", JSONObject().apply {
                                put("voiceName", voice)
                            })
                        })
                    })
                })
                put("systemInstruction", JSONObject().apply {
                    put("parts", JSONArray().put(JSONObject().put("text", systemInstruction)))
                })
            })
        }
        webSocket?.send(setupPayload.toString())
    }

    fun sendPcmAudioChunk(pcm16k: ByteArray) {
        val base64 = Base64.encodeToString(pcm16k, Base64.NO_WRAP)
        val audioPayload = JSONObject().apply {
            put("realtimeInput", JSONObject().apply {
                put("mediaChunks", JSONArray().put(JSONObject().apply {
                    put("mimeType", "audio/pcm;rate=16000")
                    put("data", base64)
                }))
            })
        }
        webSocket?.send(audioPayload.toString())
    }

    private fun handleServerMessage(jsonText: String) {
        try {
            val json = JSONObject(jsonText)
            val serverContent = json.optJSONObject("serverContent") ?: return
            
            if (serverContent.optBoolean("interrupted", false)) {
                listener.onInterrupted()
                return
            }

            val modelTurn = serverContent.optJSONObject("modelTurn")
            if (modelTurn != null) {
                val parts = modelTurn.optJSONArray("parts") ?: return
                for (i in 0 until parts.length()) {
                    val part = parts.getJSONObject(i)
                    val inlineData = part.optJSONObject("inlineData")
                    if (inlineData != null) {
                        val base64Audio = inlineData.getString("data")
                        val pcmBytes = Base64.decode(base64Audio, Base64.DEFAULT)
                        listener.onAudioChunkReceived(pcmBytes)
                    }
                    val text = part.optString("text", "")
                    if (text.isNotEmpty()) {
                        listener.onTranscriptReceived(text, false)
                    }
                }
            }
        } catch (e: Exception) {
            Log.e("MYRA_LIVE", "Error parsing server message", e)
        }
    }

    fun disconnect() {
        webSocket?.close(1000, "User terminated session")
        webSocket = null
    }
}`
  },
  {
    name: 'AudioEngine.kt',
    path: 'app/src/main/java/com/myra/assistant/audio/AudioEngine.kt',
    category: 'Audio',
    description: 'Handles 16 kHz AudioRecord input pipeline and 24 kHz low-latency AudioTrack output pipeline with acoustic echo cancellation.',
    content: `package com.myra.assistant.audio

import android.annotation.SuppressLint
import android.media.*
import android.media.audiofx.AcousticEchoCanceler
import android.media.audiofx.NoiseSuppressor
import android.util.Log
import kotlinx.coroutines.*
import java.nio.ByteBuffer
import java.nio.ByteOrder

class AudioEngine(
    private val onAudioChunkReady: (ByteArray) -> Unit
) {
    companion object {
        const val SAMPLE_RATE_IN = 16000
        const val SAMPLE_RATE_OUT = 24000
        const val BUFFER_SIZE_FACTOR = 2
    }

    private var audioRecord: AudioRecord? = null
    private var audioTrack: AudioTrack? = null
    private var isRecording = false
    private var recordingJob: Job? = null
    private val scope = CoroutineScope(Dispatchers.IO + SupervisorJob())

    @SuppressLint("MissingPermission")
    fun startRecording() {
        val minBufferSize = AudioRecord.getMinBufferSize(
            SAMPLE_RATE_IN,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        )

        audioRecord = AudioRecord(
            MediaRecorder.AudioSource.VOICE_COMMUNICATION,
            SAMPLE_RATE_IN,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT,
            minBufferSize * BUFFER_SIZE_FACTOR
        )

        // Enable hardware AEC and Noise Suppression
        val audioSessionId = audioRecord!!.audioSessionId
        if (AcousticEchoCanceler.isAvailable()) {
            AcousticEchoCanceler.create(audioSessionId)?.enabled = true
        }
        if (NoiseSuppressor.isAvailable()) {
            NoiseSuppressor.create(audioSessionId)?.enabled = true
        }

        audioRecord?.startRecording()
        isRecording = true

        recordingJob = scope.launch {
            val buffer = ByteArray(2048)
            while (isActive && isRecording) {
                val bytesRead = audioRecord?.read(buffer, 0, buffer.size) ?: 0
                if (bytesRead > 0) {
                    val pcmData = buffer.copyOf(bytesRead)
                    onAudioChunkReady(pcmData)
                }
            }
        }
    }

    fun initAudioTrack() {
        val minBufferSize = AudioTrack.getMinBufferSize(
            SAMPLE_RATE_OUT,
            AudioFormat.CHANNEL_OUT_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        )

        audioTrack = AudioTrack.Builder()
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build()
            )
            .setAudioFormat(
                AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(SAMPLE_RATE_OUT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()
            )
            .setBufferSizeInBytes(minBufferSize * 2)
            .setTransferMode(AudioTrack.MODE_STREAM)
            .build()

        audioTrack?.play()
    }

    fun playAudioChunk(pcm24k: ByteArray) {
        if (audioTrack == null || audioTrack?.playState != AudioTrack.PLAYSTATE_PLAYING) {
            initAudioTrack()
        }
        audioTrack?.write(pcm24k, 0, pcm24k.size)
    }

    fun flushPlayback() {
        try {
            audioTrack?.pause()
            audioTrack?.flush()
            audioTrack?.play()
        } catch (e: Exception) {
            Log.e("AudioEngine", "Flush error", e)
        }
    }

    fun stop() {
        isRecording = false
        recordingJob?.cancel()
        try {
            audioRecord?.stop()
            audioRecord?.release()
            audioRecord = null
            audioTrack?.stop()
            audioTrack?.release()
            audioTrack = null
        } catch (e: Exception) {
            Log.e("AudioEngine", "Stop error", e)
        }
    }
}`
  },
  {
    name: 'CommandParser.kt',
    path: 'app/src/main/java/com/myra/assistant/commands/CommandParser.kt',
    category: 'Core',
    description: 'Interprets user intent and speech triggers for Prime Contacts, App Launchers, and Android system toggles.',
    content: `package com.myra.assistant.commands

sealed class MyraAction {
    data class OpenApp(val appName: String, val packageName: String?) : MyraAction()
    data class CallContact(val name: String, val phone: String) : MyraAction()
    data class SendSms(val name: String, val phone: String, val message: String) : MyraAction()
    data class SendWhatsApp(val phone: String, val message: String) : MyraAction()
    data class SetFlashlight(val enabled: Boolean) : MyraAction()
    data class SetWifi(val enabled: Boolean) : MyraAction()
    data class SetBluetooth(val enabled: Boolean) : MyraAction()
    data class AdjustVolume(val isIncrease: Boolean) : MyraAction()
    data class AccessibilityAction(val type: String, val target: String? = null) : MyraAction()
}

class CommandParser(
    private val primeContacts: Map<String, Pair<String, String>> // nickname -> (FullName, Phone)
) {
    fun parse(input: String): MyraAction? {
        val text = input.lowercase().trim()

        // 1. Prime Contact Calls (e.g. "close friend ko call karo", "meri jaan ko call lagao")
        if (text.contains("call") || text.contains("phone")) {
            for ((nickname, contact) in primeContacts) {
                if (text.contains(nickname.lowercase())) {
                    return MyraAction.CallContact(contact.first, contact.second)
                }
            }
        }

        // 2. Messaging / WhatsApp
        if (text.contains("whatsapp") || text.contains("message")) {
            for ((nickname, contact) in primeContacts) {
                if (text.contains(nickname.lowercase())) {
                    return MyraAction.SendWhatsApp(contact.second, "Hey!")
                }
            }
        }

        // 3. Flashlight
        if (text.contains("flashlight") || text.contains("torch")) {
            val on = text.contains("on") || text.contains("jalao") || text.contains("chalao")
            return MyraAction.SetFlashlight(on)
        }

        // 4. Wi-Fi
        if (text.contains("wifi") || text.contains("wi-fi")) {
            val on = !text.contains("off") && !text.contains("band")
            return MyraAction.SetWifi(on)
        }

        // 5. Bluetooth
        if (text.contains("bluetooth")) {
            val on = !text.contains("off") && !text.contains("band")
            return MyraAction.SetBluetooth(on)
        }

        // 6. Volume
        if (text.contains("volume") || text.contains("awaz")) {
            val increase = text.contains("up") || text.contains("badhao") || text.contains("increase")
            return MyraAction.AdjustVolume(increase)
        }

        // 7. App Opening
        if (text.startsWith("open ") || text.endsWith(" kholo")) {
            val app = text.replace("open ", "").replace(" kholo", "").trim()
            return MyraAction.OpenApp(app, null)
        }

        return null
    }
}`
  },
  {
    name: 'FloatingOrbService.kt',
    path: 'app/src/main/java/com/myra/assistant/overlay/FloatingOrbService.kt',
    category: 'Service',
    description: 'Draggable system window overlay using TYPE_APPLICATION_OVERLAY, responds to taps and double power clicks.',
    content: `package com.myra.assistant.overlay

import android.annotation.SuppressLint
import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.IBinder
import android.view.*
import android.widget.ImageView
import com.myra.assistant.R

class FloatingOrbService : Service() {

    private lateinit var windowManager: WindowManager
    private lateinit var orbView: View
    private lateinit var layoutParams: WindowManager.LayoutParams

    override fun onBind(intent: Intent?): IBinder? = null

    @SuppressLint("ClickableViewAccessibility")
    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager

        orbView = LayoutInflater.from(this).inflate(R.layout.layout_floating_orb, null)

        layoutParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 100
            y = 300
        }

        var initialX = 0
        var initialY = 0
        var initialTouchX = 0f
        var initialTouchY = 0f

        orbView.setOnTouchListener { v, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = layoutParams.x
                    initialY = layoutParams.y
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    layoutParams.x = initialX + (event.rawX - initialTouchX).toInt()
                    layoutParams.y = initialY + (event.rawY - initialTouchY).toInt()
                    windowManager.updateViewLayout(orbView, layoutParams)
                    true
                }
                MotionEvent.ACTION_UP -> {
                    val diffX = Math.abs(event.rawX - initialTouchX)
                    val diffY = Math.abs(event.rawY - initialTouchY)
                    if (diffX < 10 && diffY < 10) {
                        v.performClick()
                        triggerVoiceListening()
                    }
                    true
                }
                else -> false
            }
        }

        windowManager.addView(orbView, layoutParams)
    }

    private fun triggerVoiceListening() {
        // Broadcasts or invokes Live voice listener
    }

    override fun onDestroy() {
        super.onDestroy()
        if (::orbView.isInitialized) {
            windowManager.removeView(orbView)
        }
    }
}`
  },
  {
    name: 'MyraAccessibilityService.kt',
    path: 'app/src/main/java/com/myra/assistant/accessibility/MyraAccessibilityService.kt',
    category: 'Service',
    description: 'Accessibility Service executing click, type, scroll, and system back actions across foreign apps.',
    content: `package com.myra.assistant.accessibility

import android.accessibilityservice.AccessibilityService
import android.os.Bundle
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo

class MyraAccessibilityService : AccessibilityService() {

    companion object {
        var instance: MyraAccessibilityService? = null
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Monitor UI changes if needed
    }

    override fun onInterrupt() {}

    fun clickNodeByText(text: String): Boolean {
        val root = rootInActiveWindow ?: return false
        val nodes = root.findAccessibilityNodeInfosByText(text)
        for (node in nodes) {
            if (node.isClickable) {
                return node.performAction(AccessibilityNodeInfo.ACTION_CLICK)
            }
            node.parent?.let { parent ->
                if (parent.isClickable) {
                    return parent.performAction(AccessibilityNodeInfo.ACTION_CLICK)
                }
            }
        }
        return false
    }

    fun inputText(text: String): Boolean {
        val root = rootInActiveWindow ?: return false
        val focused = root.findFocus(AccessibilityNodeInfo.FOCUS_INPUT) ?: return false
        val arguments = Bundle().apply {
            putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, text)
        }
        return focused.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, arguments)
    }

    fun scrollForward(): Boolean {
        val root = rootInActiveWindow ?: return false
        return root.performAction(AccessibilityNodeInfo.ACTION_SCROLL_FORWARD)
    }

    fun pressBack(): Boolean {
        return performGlobalAction(GLOBAL_ACTION_BACK)
    }

    override fun onDestroy() {
        super.onDestroy()
        instance = null
    }
}`
  },
  {
    name: 'IncomingCallReceiver.kt',
    path: 'app/src/main/java/com/myra/assistant/telecom/IncomingCallReceiver.kt',
    category: 'Service',
    description: 'Telephony state listener that detects incoming calls, identifies caller via Prime Contacts, and prompts user.',
    content: `package com.myra.assistant.telecom

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.telephony.TelephonyManager

class IncomingCallReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == TelephonyManager.ACTION_PHONE_STATE_CHANGED) {
            val state = intent.getStringExtra(TelephonyManager.EXTRA_STATE)
            val incomingNumber = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER)

            if (state == TelephonyManager.EXTRA_STATE_RINGING && incomingNumber != null) {
                // Trigger MYRA Incoming Call voice prompt:
                // "Incoming call from [Name]. Should I accept or reject?"
                val serviceIntent = Intent(context, MyraCallAssistantService::class.java).apply {
                    putExtra("INCOMING_NUMBER", incomingNumber)
                }
                context.startService(serviceIntent)
            }
        }
    }
}`
  },
  {
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    category: 'Manifest',
    description: 'Permissions for AudioRecord, Overlay, Phone Calls, Bluetooth, Camera Flashlight, and Accessibility Service.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools"
    package="com.myra.assistant">

    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.READ_PHONE_STATE" />
    <uses-permission android:name="android.permission.CALL_PHONE" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.BLUETOOTH" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-permission android:name="android.permission.CHANGE_WIFI_STATE" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="MYRA"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.MyraAssistant">

        <activity
            android:name=".ui.MainActivity"
            android:exported="true"
            android:theme="@style/Theme.MyraAssistant">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".overlay.FloatingOrbService"
            android:enabled="true"
            android:exported="false" />

        <service
            android:name=".accessibility.MyraAccessibilityService"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"
            android:exported="true">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>

        <receiver
            android:name=".telecom.IncomingCallReceiver"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.PHONE_STATE" />
            </intent-filter>
        </receiver>

    </application>
</manifest>`
  },
  {
    name: 'build.gradle.kts',
    path: 'app/build.gradle.kts',
    category: 'Core',
    description: 'Gradle setup with Kotlin, minSdk 26, targetSdk 34, OkHttp 4.12, Coroutines, and Jetpack Compose.',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "com.myra.assistant"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.myra.assistant"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.8"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.7.0")
    implementation("androidx.activity:activity-compose:1.8.2")
    implementation(platform("androidx.compose:compose-bom:2024.02.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")

    // Networking & WebSockets
    implementation("com.squareup.okhttp3:okhttp:4.12.0")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3")

    // JSON handling
    implementation("org.json:json:20231013")
}`
  }
];
