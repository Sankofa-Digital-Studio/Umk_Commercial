package com.example.service

import android.os.Build
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.security.keystore.StrongBoxUnavailableException
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

class VaultEncryptionHelper internal constructor(
    private val key: (createIfMissing: Boolean) -> SecretKey,
    private val encode: (ByteArray) -> String,
    private val decode: (String) -> ByteArray
) {
    constructor() : this(
        ::androidKey,
        { Base64.encodeToString(it, Base64.NO_WRAP) },
        { Base64.decode(it, Base64.NO_WRAP) }
    )

    fun encrypt(plainText: String): String {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, key(true))
        check(cipher.iv.size == IV_BYTES)
        return PREFIX + encode(cipher.iv + cipher.doFinal(plainText.encodeToByteArray()))
    }

    fun decrypt(encryptedText: String): String {
        require(encryptedText.startsWith(PREFIX))
        val payload = decode(encryptedText.removePrefix(PREFIX))
        require(payload.size >= IV_BYTES + TAG_BITS / 8)
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, key(false), GCMParameterSpec(TAG_BITS, payload, 0, IV_BYTES))
        return cipher.doFinal(payload, IV_BYTES, payload.size - IV_BYTES).decodeToString()
    }

    private companion object {
        const val PREFIX = "ENC:"
        const val IV_BYTES = 12
        const val TAG_BITS = 128
        const val ALIAS = "sankofa_vault_master_key"
        const val PROVIDER = "AndroidKeyStore"

        @Synchronized
        fun androidKey(createIfMissing: Boolean): SecretKey {
            val store = KeyStore.getInstance(PROVIDER).apply { load(null) }
            if (store.containsAlias(ALIAS)) {
                return checkNotNull(store.getKey(ALIAS, null) as? SecretKey)
            }
            check(createIfMissing) { "Vault key unavailable" }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                try {
                    return generateKey(strongBox = true)
                } catch (_: StrongBoxUnavailableException) {
                    // Use the standard Android Keystore when StrongBox is unavailable.
                }
            }
            return generateKey(strongBox = false)
        }

        fun generateKey(strongBox: Boolean): SecretKey {
            val spec = KeyGenParameterSpec.Builder(
                ALIAS,
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .setUserAuthenticationRequired(false)
            if (strongBox && Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                spec.setIsStrongBoxBacked(true)
            }
            return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, PROVIDER).run {
                init(spec.build())
                generateKey()
            }
        }
    }
}
