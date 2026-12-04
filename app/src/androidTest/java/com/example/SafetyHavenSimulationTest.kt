package com.example

import android.accessibilityservice.AccessibilityService
import android.os.SystemClock
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.doubleClick
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.click
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.example.service.DuressListeningService
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class SafetyHavenSimulationTest {
    @get:Rule val compose = createAndroidComposeRule<MainActivity>()

    private fun openHaven() {
        compose.onNodeWithContentDescription("Municipal Verification Shield").performTouchInput {
            click()
            advanceEventTime(75)
            click()
            advanceEventTime(75)
            click()
        }
        compose.onNodeWithTag("panic_exit_button").assertIsDisplayed()
    }

    private fun assertFacade() {
        compose.onNodeWithContentDescription("Municipal Verification Shield").assertIsDisplayed()
    }

    private fun setPrivatePhrase() {
        compose.onNodeWithText("Duress word settings").performClick()
        if (compose.onAllNodesWithText("Change phrase").fetchSemanticsNodes().isNotEmpty()) {
            compose.onNodeWithText("Change phrase").performClick()
        }
        compose.onNodeWithText("Start listening").assertDoesNotExist()
        compose.onNodeWithText("Enter phrase to send SOS").assertDoesNotExist()
        compose.onNodeWithText("New private phrase").performTextInput("lavender lantern")
        compose.onNodeWithText("Save phrase").performClick()
        compose.onNodeWithText("New private phrase").assertDoesNotExist()
    }

    @Test
    fun microphoneStopsAfterLeavingTheApp() {
        assumeTrue(InstrumentationRegistry.getArguments().getString("exerciseMicrophone") == "true")
        assertEquals("simulation", BuildConfig.BUILD_TYPE)
        openHaven()
        compose.onNodeWithTag("nav_tab_plan").performClick()
        setPrivatePhrase()
        compose.onNodeWithText("Set up voice activation").performClick()
        compose.onNodeWithText("Enter phrase to send SOS").assertDoesNotExist()
        compose.onNodeWithText("Start listening").performClick()
        compose.waitUntil(timeoutMillis = 90_000) {
            DuressListeningService.state.value == DuressListeningService.Status.Listening
        }

        val start = SystemClock.elapsedRealtime()
        val automation = InstrumentationRegistry.getInstrumentation().uiAutomation
        assertTrue(automation.performGlobalAction(AccessibilityService.GLOBAL_ACTION_HOME))
        while (DuressListeningService.state.value == DuressListeningService.Status.Listening &&
            SystemClock.elapsedRealtime() - start < 90_000L
        ) {
            Thread.sleep(500)
        }
        assertEquals(DuressListeningService.Status.Off, DuressListeningService.state.value)
        val elapsed = SystemClock.elapsedRealtime() - start
        println("Microphone stopped after ${elapsed} ms outside the app")
        assertTrue(elapsed in 72_000L..85_000L)
    }

    @Test
    fun exitsResumeAndTypedSosUseTheIsolatedSimulation() {
        assertEquals("simulation", BuildConfig.BUILD_TYPE)
        openHaven()
        compose.onNodeWithTag("panic_exit_button").performClick()
        assertFacade()

        openHaven()
        compose.onNodeWithTag("panic_header_bar").performTouchInput { doubleClick(Offset(45f, 35f)) }
        assertFacade()

        openHaven()
        compose.activityRule.scenario.onActivity { it.onBackPressedDispatcher.onBackPressed() }
        assertFacade()

        openHaven()
        compose.onNodeWithTag("nav_tab_plan").performClick()
        compose.onNodeWithText("Open Safety Haven setup").performClick()
        compose.onNodeWithText("Initialize Protection Profile (Full Access)").performScrollTo().performClick()
        compose.onNodeWithText("Continue to ICE Guardians").performScrollTo().performClick()
        compose.onNodeWithText("STEP 2 OF 3").assertIsDisplayed()
        compose.onNodeWithText("Continue setup later").performClick()
        assertFacade()

        openHaven()
        compose.onNodeWithTag("nav_tab_plan").performClick()
        compose.onNodeWithText("Open Safety Haven setup").performClick()
        compose.onNodeWithText("STEP 2 OF 3").assertIsDisplayed()
        compose.onNodeWithText("Continue setup later").performClick()
        assertFacade()

        openHaven()
        compose.onNodeWithTag("nav_tab_plan").performClick()
        setPrivatePhrase()
        compose.onNodeWithText("Type phrase to send SOS").performClick()
        compose.onNodeWithText("Start listening").assertDoesNotExist()
        compose.onNodeWithText("Enter phrase to send SOS").performScrollTo().performTextInput("lavender")
        compose.onNodeWithText("Activate with phrase").performScrollTo().performClick()
        compose.onNodeWithText("Phrase did not match.").performScrollTo().assertIsDisplayed()
        compose.onNodeWithText("Enter phrase to send SOS").performScrollTo().performTextReplacement("lavender lantern")
        compose.onNodeWithText("Activate with phrase").performScrollTo().performClick()
        compose.onNodeWithText("Simulated SOS").assertIsDisplayed()
        compose.onNodeWithText("Done").performClick()
    }
}
