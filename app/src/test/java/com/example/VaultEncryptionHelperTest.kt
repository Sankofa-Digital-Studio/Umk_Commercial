package com.example

import com.example.data.local.entity.IncidentEntity
import com.example.service.VaultEncryptionHelper
import com.example.service.VaultIncidentCodec
import com.example.service.htmlText
import java.security.KeyStoreException
import java.util.Base64
import javax.crypto.AEADBadTagException
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

internal fun testVaultEncryption(
    key: (Boolean) -> SecretKey = KeyGenerator.getInstance("AES").run {
        init(256)
        val secret = generateKey()
        val provider: (Boolean) -> SecretKey = { secret }
        provider
    }
) = VaultEncryptionHelper(key, Base64.getEncoder()::encodeToString, Base64.getDecoder()::decode)

class VaultEncryptionHelperTest {
    private val helper = testVaultEncryption()
    private val incident = IncidentEntity(
        dateTimeFormatted = "01 Jan 2026, 10:00",
        incidentType = "Synthetic incident",
        severityLevel = 2,
        perpetrator = "Example person",
        locationDescription = "Example address",
        description = "Synthetic statement 🔒",
        injuriesOrImpact = "",
        witnesses = "Example witness",
        policeObNumber = "EXAMPLE-123"
    )

    @Test
    fun `print export preserves punctuation as text`() {
        assertEquals("A &amp; B &lt; 5 &gt; 1 &quot;note&quot; &#39;é&#39;", htmlText("A & B < 5 > 1 \"note\" 'é'"))
    }

    @Test
    fun `encrypts even empty fields and preserves Unicode`() {
        listOf("", incident.description).forEach { plain ->
            val encrypted = helper.encrypt(plain)
            assertTrue(encrypted.startsWith("ENC:"))
            assertNotEquals(plain, encrypted)
            assertEquals(plain, helper.decrypt(encrypted))
        }
    }

    @Test
    fun `identical inputs use distinct GCM nonces`() {
        val nonces = List(32) {
            val payload = Base64.getDecoder().decode(helper.encrypt("Example").removePrefix("ENC:"))
            payload.take(12)
        }
        assertEquals(32, nonces.toSet().size)
    }

    @Test
    fun `key lookup or generation failure never returns a value`() {
        val failing = testVaultEncryption { throw KeyStoreException("Unavailable") }
        assertThrows(KeyStoreException::class.java) { failing.encrypt(incident.description) }
        assertThrows(KeyStoreException::class.java) { failing.encrypt("") }
        assertThrows(KeyStoreException::class.java) { failing.decrypt(helper.encrypt(incident.description)) }
    }

    @Test
    fun `decrypt requests an existing key and rejects malformed or tampered ciphertext`() {
        val requests = mutableListOf<Boolean>()
        val key = KeyGenerator.getInstance("AES").run { init(256); generateKey() }
        val crypto = testVaultEncryption {
            requests.add(it)
            key
        }
        val encrypted = crypto.encrypt("Example")
        assertEquals("Example", crypto.decrypt(encrypted))
        assertEquals(listOf(true, false), requests)
        val bytes = Base64.getDecoder().decode(encrypted.removePrefix("ENC:"))
        bytes[bytes.lastIndex] = (bytes.last().toInt() xor 1).toByte()
        assertThrows(AEADBadTagException::class.java) {
            crypto.decrypt("ENC:" + Base64.getEncoder().encodeToString(bytes))
        }
        assertThrows(AEADBadTagException::class.java) { helper.decrypt(encrypted) }
        listOf("Raw text", "ENC:!", "ENC:QUJD").forEach { raw ->
            assertThrows(IllegalArgumentException::class.java) { crypto.decrypt(raw) }
        }
    }

    @Test
    fun `new incident stores encrypted text in every user text field`() {
        val codec = VaultIncidentCodec(helper)
        val stored = codec.encrypt(incident)
        val fields = with(stored) {
            listOf(dateTimeFormatted, incidentType, perpetrator, locationDescription,
                description, injuriesOrImpact, witnesses, policeObNumber)
        }
        assertTrue(fields.all { it.startsWith("ENC:") })
        assertFalse(stored.toString().contains(incident.description))
        assertEquals(incident, codec.decrypt(stored).copy(photosOrAudioNotes = ""))
        assertThrows(IllegalArgumentException::class.java) {
            codec.decrypt(stored.copy(locationDescription = incident.locationDescription))
        }
    }

    @Test
    fun `legacy authenticated rows remain readable and failed rows cannot be displayed`() {
        val codec = VaultIncidentCodec(helper)
        val legacy = incident.copy(
            description = helper.encrypt(incident.description),
            witnesses = helper.encrypt(incident.witnesses)
        )
        assertEquals(incident, codec.decrypt(legacy))
        assertThrows(IllegalArgumentException::class.java) { codec.decrypt(incident) }
        assertThrows(IllegalArgumentException::class.java) {
            codec.decrypt(legacy.copy(witnesses = incident.witnesses))
        }
        assertThrows(AEADBadTagException::class.java) {
            VaultIncidentCodec(testVaultEncryption()).decrypt(legacy)
        }
    }
}
