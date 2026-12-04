package com.example.service

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import com.example.SankofaApplication
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONObject
import org.vosk.Model
import org.vosk.Recognizer
import org.vosk.android.RecognitionListener
import org.vosk.android.SpeechService
import org.vosk.android.StorageService

class DuressListeningService : Service(), RecognitionListener {
    private val handler = Handler(Looper.getMainLooper())
    private val timeout = Runnable { stopListening() }
    private var session: DuressSession? = null
    private var model: Model? = null
    private var recognizer: Recognizer? = null
    private var audio: SpeechService? = null
    private var graceWakeLock: PowerManager.WakeLock? = null
    private var stopping = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopListening()
            return START_NOT_STICKY
        }
        if (session != null || stopping) return START_NOT_STICKY

        try {
            ServiceCompat.startForeground(
                this, NOTIFICATION_ID, notification(),
                if (Build.VERSION.SDK_INT >= 30) ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE else 0
            )
            check(ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED)
            val phrase = PrivateSafetyFile(this, WORD_FILE).read().orEmpty()
            check(DuressWord.isValid(phrase))
            session = DuressSession(phrase)
            active = this
            _state.value = Status.Starting
            leftAt?.let { startGrace(it) }
            if (!stopping) {
                StorageService.unpack(this, "model-en-us", "duress-english",
                    { loaded -> startRecognizer(loaded) },
                    { fail() })
            }
        } catch (_: Exception) {
            fail()
        } catch (_: LinkageError) {
            fail()
        }
        return START_NOT_STICKY
    }

    private fun startRecognizer(loaded: Model) {
        if (stopping || session?.hasExpired(SystemClock.elapsedRealtime()) != false) {
            loaded.close()
            stopListening()
            return
        }
        model = loaded
        try {
            val engine = Recognizer(loaded, SAMPLE_RATE)
            recognizer = engine
            val speech = SpeechService(engine, SAMPLE_RATE)
            audio = speech
            check(speech.startListening(this))
            _state.value = Status.Listening
        } catch (_: Exception) {
            fail()
        } catch (_: LinkageError) {
            fail()
        }
    }

    private fun startGrace(at: Long) {
        val deadline = session?.leave(at) ?: return
        val remaining = deadline - SystemClock.elapsedRealtime()
        if (remaining <= 0) {
            stopListening()
            return
        }
        try {
            val manager = getSystemService(PowerManager::class.java)
            if (graceWakeLock == null && manager != null) {
                graceWakeLock = manager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Umkhuseli:microphone-grace")
                    .apply { acquire(remaining) }
            }
        } catch (_: SecurityException) {
            // Fail closed if the platform cannot keep the timer awake.
            stopListening()
            return
        }
        handler.removeCallbacks(timeout)
        handler.postDelayed(timeout, remaining)
    }

    private fun clearGrace() {
        handler.removeCallbacks(timeout)
        graceWakeLock?.let { if (it.isHeld) it.release() }
        graceWakeLock = null
    }

    private fun returned() {
        if (session?.enter(SystemClock.elapsedRealtime()) == true) clearGrace() else stopListening()
    }

    override fun onPartialResult(hypothesis: String?) = Unit
    override fun onResult(hypothesis: String?) {
        if (stopping || hypothesis == null) return
        val heard = runCatching { JSONObject(hypothesis).optString("text") }.getOrDefault("")
        if (session?.consumeFinal(heard, SystemClock.elapsedRealtime()) == true) {
            stopListening()
            (application as SankofaApplication).container.safetyTriggerViewModel.triggerDuressWord()
        }
    }
    override fun onFinalResult(hypothesis: String?) = Unit
    override fun onError(exception: Exception?) = fail()
    override fun onTimeout() = stopListening()

    private fun fail() {
        if (!stopping) stopListening(Status.Unavailable)
    }

    private fun stopListening(status: Status = Status.Off) {
        if (stopping) return
        stopping = true
        release()
        _state.value = status
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onTaskRemoved(rootIntent: Intent?) = stopListening()

    override fun onDestroy() {
        if (active === this) active = null
        if (!stopping) {
            stopping = true
            release()
            _state.value = Status.Off
        }
        super.onDestroy()
    }

    private fun release() {
        clearGrace()
        audio?.let {
            runCatching { it.cancel() }
            runCatching { it.shutdown() }
        }
        audio = null
        recognizer?.close()
        recognizer = null
        model?.close()
        model = null
        session = null
    }

    private fun notification(): Notification {
        val manager = getSystemService(NotificationManager::class.java)
        if (Build.VERSION.SDK_INT >= 26) {
            manager.createNotificationChannel(NotificationChannel(CHANNEL, "Microphone listening", NotificationManager.IMPORTANCE_LOW))
        }
        val stop = PendingIntent.getService(
            this, 0, Intent(this, DuressListeningService::class.java).setAction(ACTION_STOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        return NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle("Microphone listening")
            .setContentText("Speech is processed on this device.")
            .setVisibility(NotificationCompat.VISIBILITY_SECRET)
            .setOngoing(true)
            .addAction(0, "Stop listening", stop)
            .build()
    }

    enum class Status { Off, Starting, Listening, Unavailable }

    companion object {
        internal const val WORD_FILE = "duress-word"
        private const val ACTION_STOP = "stop-listening"
        private const val CHANNEL = "microphone-listening"
        private const val NOTIFICATION_ID = 6139
        private const val SAMPLE_RATE = 16000f
        private var active: DuressListeningService? = null
        private var leftAt: Long? = null
        private val _state = MutableStateFlow(Status.Off)
        val state = _state.asStateFlow()

        internal fun start(context: Context) {
            if (leftAt != null || _state.value in listOf(Status.Starting, Status.Listening)) return
            _state.value = Status.Starting
            try {
                ContextCompat.startForegroundService(context, Intent(context, DuressListeningService::class.java))
            } catch (_: Exception) {
                _state.value = Status.Unavailable
            }
        }

        internal fun stop(context: Context) {
            active?.stopListening() ?: run {
                context.stopService(Intent(context, DuressListeningService::class.java))
                _state.value = Status.Off
            }
        }

        internal fun appVisible() {
            leftAt = null
            active?.takeUnless { it.stopping }?.returned()
        }

        internal fun appHidden() {
            val now = leftAt ?: SystemClock.elapsedRealtime().also { leftAt = it }
            active?.takeUnless { it.stopping }?.startGrace(now)
        }
    }
}
