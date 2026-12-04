package com.example

import com.example.data.local.entity.GuardianEntity
import com.example.ui.onboarding.AndroidSetupDraft
import com.example.ui.onboarding.OnboardingStep
import org.junit.Assert.assertEquals
import org.junit.Test

class AndroidSetupDraftTest {
    @Test
    fun restoresTheStepAndContactsWithTheOptionalIdLeftBlank() {
        val original = AndroidSetupDraft(
            OnboardingStep.STEP_3_OPTIMIZATION, "Test Alias", "", "", "",
            true, "Friend", "", false, "1234", true,
            listOf(GuardianEntity(name = "Test Guardian", mobileNumber1 = "0000000000"))
        )
        val encoded = AndroidSetupDraft.adapter.toJson(original)
        assertEquals(original, AndroidSetupDraft.adapter.fromJson(encoded))
    }
}
