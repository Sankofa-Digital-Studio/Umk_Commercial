package com.example.service

import android.content.Context
import android.util.AtomicFile
import java.io.File

/** The vault helper's legacy fallback is disabled for new private files. */
internal class PrivateSafetyFile(context: Context, name: String) {
    private val file = AtomicFile(File(context.noBackupFilesDir, name))
    private val encryption by lazy { VaultEncryptionHelper(allowLegacyFallback = false) }

    fun read(): String? = runCatching {
        val encoded = file.readFully().decodeToString()
        encryption.decrypt(encoded).takeIf { encoded.startsWith("ENC:") && !it.startsWith("ENC:") }
    }.getOrNull()

    fun write(value: String) {
        val encoded = encryption.encrypt(value)
        check(encoded.startsWith("ENC:"))
        val stream = file.startWrite()
        try {
            stream.write(encoded.encodeToByteArray())
            file.finishWrite(stream)
        } catch (failure: Exception) {
            file.failWrite(stream)
            throw failure
        }
    }

    fun clear() = file.delete()
}
