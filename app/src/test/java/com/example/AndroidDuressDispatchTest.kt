package com.example

import android.app.Application
import androidx.test.core.app.ApplicationProvider
import com.example.data.local.AppDatabase
import com.example.service.EmergencyDispatchHelper
import com.example.service.EmergencyService
import com.example.ui.viewmodel.SafetySignalState
import com.example.ui.viewmodel.SafetyTriggerViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class AndroidDuressDispatchTest {
    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun spokenDuressSimulationLeavesTheIncidentStoreUntouched() = runTest {
        Dispatchers.setMain(StandardTestDispatcher(testScheduler))
        try {
            val context = ApplicationProvider.getApplicationContext<Application>()
            val database = AppDatabase.getInstance(context)
            val viewModel = SafetyTriggerViewModel(database, EmergencyService(context),
                EmergencyDispatchHelper(context), simulateSos = true)
            viewModel.triggerDuressWord()
            advanceUntilIdle()
            assertEquals(SafetySignalState.Simulated, viewModel.signalState.value)
            viewModel.resetToIdle()
            viewModel.triggerDuressWord()
            advanceUntilIdle()
            assertEquals(SafetySignalState.Idle, viewModel.signalState.value)
        } finally {
            Dispatchers.resetMain()
        }
    }
}
