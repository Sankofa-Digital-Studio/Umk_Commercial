package com.example.ui.onboarding

import com.example.data.local.entity.GuardianEntity
import com.squareup.moshi.JsonClass
import com.squareup.moshi.Moshi
import com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory

@JsonClass(generateAdapter = true)
internal data class AndroidSetupDraft(
    val step: OnboardingStep,
    val legalNames: String,
    val idNumber: String,
    val contactPhone: String,
    val safeAddress: String,
    val addressWithheld: Boolean,
    val relationship: String,
    val respondentName: String,
    val useLauncherTheme: Boolean,
    val duressPin: String,
    val autoScrubMedia: Boolean,
    val guardians: List<GuardianEntity>
) {
    companion object {
        const val FILE = "setup-draft"
        val adapter = Moshi.Builder().addLast(KotlinJsonAdapterFactory()).build().adapter(AndroidSetupDraft::class.java)
    }
}
