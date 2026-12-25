package com.example.service

import com.example.data.local.entity.IncidentEntity

/** Handles both the original field layout and new, fully encrypted text fields. */
internal class VaultIncidentCodec(private val encryption: VaultEncryptionHelper) {
    fun encrypt(incident: IncidentEntity): IncidentEntity = transform(incident, encryption::encrypt)
        .copy(photosOrAudioNotes = FORMAT)

    fun decrypt(incident: IncidentEntity): IncidentEntity {
        if (incident.photosOrAudioNotes == FORMAT) {
            return transform(incident, encryption::decrypt)
        }

        // Older rows stored metadata in cleartext. Only expose a row if its required
        // narrative and any populated optional protected fields authenticate.
        return incident.copy(
            description = encryption.decrypt(incident.description),
            injuriesOrImpact = decryptLegacyOptional(incident.injuriesOrImpact),
            witnesses = decryptLegacyOptional(incident.witnesses)
        )
    }

    private fun decryptLegacyOptional(value: String): String =
        if (value.isEmpty()) value else encryption.decrypt(value)

    private fun transform(incident: IncidentEntity, field: (String) -> String): IncidentEntity =
        incident.copy(
            dateTimeFormatted = field(incident.dateTimeFormatted),
            incidentType = field(incident.incidentType),
            perpetrator = field(incident.perpetrator),
            locationDescription = field(incident.locationDescription),
            description = field(incident.description),
            injuriesOrImpact = field(incident.injuriesOrImpact),
            witnesses = field(incident.witnesses),
            policeObNumber = field(incident.policeObNumber)
        )

    private companion object {
        const val FORMAT = "ENCRYPTED_VAULT_RECORD_V2"
    }
}
