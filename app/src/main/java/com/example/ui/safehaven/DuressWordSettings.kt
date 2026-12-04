package com.example.ui.safehaven

import androidx.activity.compose.LocalActivity
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.MainActivity
import com.example.service.DuressListeningService
import com.example.service.DuressWord
import com.example.service.PrivateSafetyFile

private enum class DuressPage(val title: String) {
    Overview("Duress word"),
    Setup("Set your private phrase"),
    Edit("Change your private phrase"),
    Voice("Voice activation"),
    Typed("Send SOS with your phrase")
}

@Composable
fun DuressWordSettings(
    onTypedWord: (String) -> Boolean,
    canSend: Boolean,
    typedShortcut: Boolean = false
) {
    val context = LocalContext.current
    val activity = LocalActivity.current as? MainActivity
    val store = remember(context) { PrivateSafetyFile(context, DuressListeningService.WORD_FILE) }
    var configured by remember(store) { mutableStateOf(DuressWord.isValid(store.read().orEmpty())) }
    var page by remember { mutableStateOf<DuressPage?>(null) }
    var phrase by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    var requestingPermission by remember { mutableStateOf(false) }
    val canStillSend by rememberUpdatedState(canSend)
    var mounted by remember { mutableStateOf(true) }
    DisposableEffect(Unit) { onDispose { mounted = false } }
    val status by DuressListeningService.state.collectAsStateWithLifecycle()
    val active = status == DuressListeningService.Status.Listening || status == DuressListeningService.Status.Starting

    fun show(next: DuressPage?) {
        phrase = ""
        error = ""
        page = next
    }

    if (typedShortcut) {
        TextButton(
            onClick = { show(DuressPage.Typed) },
            enabled = configured && canSend
        ) {
            Text("Send SOS with phrase")
        }
        if (!configured) Text("Set a private phrase in Plan to use typed SOS.")
    } else {
        TextButton(onClick = { show(if (configured) DuressPage.Overview else DuressPage.Setup) }) {
            Text("Duress word settings")
        }
    }
    val currentPage = page ?: return
    val goBack = {
        show(if (typedShortcut || currentPage == DuressPage.Overview || currentPage == DuressPage.Setup) null else DuressPage.Overview)
    }
    AlertDialog(
        onDismissRequest = { show(null) },
        title = { Text(currentPage.title) },
        text = {
            Column(
                Modifier.fillMaxWidth().verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                when (currentPage) {
                    DuressPage.Overview -> {
                        Text(if (active) "Voice activation is on." else "Your private phrase is set.")
                        if (!canSend && !active) Text("Add a trusted contact with SMS enabled to use SOS.")
                        if (active) {
                            Button(onClick = { DuressListeningService.stop(context) }, modifier = Modifier.fillMaxWidth()) {
                                Text("Stop listening")
                            }
                        } else {
                            Button(onClick = { show(DuressPage.Voice) }, enabled = canSend, modifier = Modifier.fillMaxWidth()) {
                                Text("Set up voice activation")
                            }
                        }
                        TextButton(onClick = { show(DuressPage.Typed) }, enabled = canSend) {
                            Text("Type phrase to send SOS")
                        }
                        TextButton(onClick = { show(DuressPage.Edit) }) { Text("Change phrase") }
                    }
                    DuressPage.Setup, DuressPage.Edit -> {
                        Text("Choose an unusual English word or short phrase you can remember.")
                        PrivatePhraseField(phrase, "New private phrase") {
                            phrase = it
                            error = ""
                        }
                    }
                    DuressPage.Voice -> {
                        Text(
                            when (status) {
                                DuressListeningService.Status.Off ->
                                    "Your phone processes speech on this device. Listening stops after 75 seconds away from the app."
                                DuressListeningService.Status.Starting -> "Starting the microphone…"
                                DuressListeningService.Status.Listening ->
                                    "Listening for your phrase. You can close this dialog and keep using the app."
                                DuressListeningService.Status.Unavailable ->
                                    "The microphone is unavailable. Try again or use your typed phrase."
                            }
                        )
                    }
                    DuressPage.Typed -> {
                        Text("Enter your private phrase to send an SOS now.")
                        PrivatePhraseField(phrase, "Enter phrase to send SOS") {
                            phrase = it
                            error = ""
                        }
                    }
                }
                if (error.isNotEmpty()) Text(error, color = MaterialTheme.colorScheme.error)
            }
        },
        confirmButton = {
            when (currentPage) {
                DuressPage.Overview -> TextButton(onClick = goBack) { Text("Done") }
                DuressPage.Setup, DuressPage.Edit -> Button(enabled = phrase.isNotBlank(), onClick = {
                    if (!DuressWord.isValid(phrase)) {
                        error = "Enter one to six English words using at least six characters."
                    } else {
                        runCatching { store.write(DuressWord.normalize(phrase)) }
                            .onSuccess {
                                DuressListeningService.stop(context)
                                configured = true
                                show(DuressPage.Overview)
                            }
                            .onFailure { error = "Could not save your phrase securely. Try again." }
                    }
                }) { Text("Save phrase") }
                DuressPage.Voice -> Button(
                    enabled = !requestingPermission && (active || canSend),
                    onClick = {
                        error = ""
                        if (active) {
                            DuressListeningService.stop(context)
                        } else if (activity != null) {
                            requestingPermission = true
                            activity.requestMicrophoneAccess { granted ->
                                requestingPermission = false
                                if (mounted && page == DuressPage.Voice) {
                                    if (granted && canStillSend) DuressListeningService.start(context)
                                    else if (!granted) error = "Allow microphone access in Android settings or use your typed phrase."
                                }
                            }
                        } else {
                            error = "The microphone is unavailable. Use your typed phrase."
                        }
                    }
                ) { Text(if (active) "Stop listening" else "Start listening") }
                DuressPage.Typed -> Button(enabled = canSend && phrase.isNotBlank(), onClick = {
                    if (onTypedWord(phrase)) show(null)
                    else {
                        phrase = ""
                        error = "Phrase did not match."
                    }
                }) { Text("Activate with phrase") }
            }
        },
        dismissButton = if (currentPage == DuressPage.Overview) null else {
            { TextButton(onClick = goBack) { Text(if (currentPage == DuressPage.Setup) "Cancel" else "Back") } }
        }
    )
}

@Composable
private fun PrivatePhraseField(value: String, label: String, onChange: (String) -> Unit) {
    OutlinedTextField(
        value = value,
        onValueChange = { onChange(it.take(60)) },
        label = { Text(label) },
        modifier = Modifier.fillMaxWidth(),
        visualTransformation = PasswordVisualTransformation(),
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
        singleLine = true
    )
}
