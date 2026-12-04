package com.example

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.biometric.BiometricPrompt
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.Modifier
import androidx.core.app.ActivityCompat
import androidx.fragment.app.FragmentActivity
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.di.ViewModelFactory
import com.example.service.DuressListeningService
import com.example.service.DuressWord
import com.example.service.PrivateSafetyFile
import com.example.ui.components.SafetyTriggerOverlay
import com.example.ui.launcher.LauncherFacadeScreen
import com.example.ui.launcher.MunicipalPrepaidCalculator
import com.example.ui.safehaven.SafeHavenScreen
import com.example.ui.onboarding.SetupWizardScreen
import com.example.ui.theme.SankofaDarkBg
import com.example.ui.theme.SankofaSafeTheme
import com.example.ui.viewmodel.AppMode
import com.example.ui.viewmodel.SafetyTriggerViewModel
import com.example.ui.viewmodel.SankofaViewModel

class MainActivity : FragmentActivity() {
    private var safetyViewModel: SankofaViewModel? = null

    private var microphoneResult: ((Boolean) -> Unit)? = null

    internal fun requestMicrophoneAccess(onResult: (Boolean) -> Unit) {
        if (ActivityCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
            onResult(true)
        } else {
            microphoneResult = onResult
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.RECORD_AUDIO), MICROPHONE_REQUEST)
        }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == MICROPHONE_REQUEST) {
            val callback = microphoneResult
            microphoneResult = null
            callback?.invoke(grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED)
        }
    }

    private companion object {
        // FragmentActivity 1.2 accepts request codes that fit in 16 bits.
        const val MICROPHONE_REQUEST = 0x42
        const val EMERGENCY_PERMISSIONS_REQUEST = 0x43
    }
    override fun onStart() {
        super.onStart()
        DuressListeningService.appVisible()
    }

    override fun onStop() {
        DuressListeningService.appHidden()
        if (!isChangingConfigurations) safetyViewModel?.panicCamouflage()
        super.onStop()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        // Retrieve the application-scoped DI container
        val container = (application as SankofaApplication).container
        val factory = ViewModelFactory(container)

        setContent {
            val viewModel: SankofaViewModel = viewModel(factory = factory)
            safetyViewModel = viewModel
            val useDynamicTheme by viewModel.useDynamicTheme.collectAsStateWithLifecycle()

            SankofaSafeTheme(dynamicColor = useDynamicTheme) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = SankofaDarkBg
                ) {
                    val safetyTriggerViewModel = container.safetyTriggerViewModel

                    LaunchedEffect(Unit) {
                        if (BuildConfig.BUILD_TYPE == "simulation") return@LaunchedEffect
                        ActivityCompat.requestPermissions(
                            this@MainActivity,
                            arrayOf(
                                Manifest.permission.CALL_PHONE,
                                Manifest.permission.SEND_SMS,
                                Manifest.permission.ACCESS_FINE_LOCATION,
                                Manifest.permission.ACCESS_COARSE_LOCATION
                            ),
                            EMERGENCY_PERMISSIONS_REQUEST
                        )
                    }

                    val route by viewModel.currentMode.collectAsStateWithLifecycle()
                    val setup by viewModel.showOnboardingWizard.collectAsStateWithLifecycle()
                    androidx.compose.runtime.SideEffect {
                        val secure = android.view.WindowManager.LayoutParams.FLAG_SECURE
                        if (setup || route == AppMode.SAFE_HAVEN) window.addFlags(secure) else window.clearFlags(secure)
                    }
                    SankofaRootApp(
                        viewModel = viewModel,
                        safetyTriggerViewModel = safetyTriggerViewModel,
                        onTriggerBiometricAuth = {
                            launchBiometricPrompt(
                                biometricAuthManager = container.biometricAuthManager,
                                viewModel = viewModel
                            )
                        }
                    )
                }
            }
        }
    }

    private fun launchBiometricPrompt(
        biometricAuthManager: com.example.service.BiometricAuthManager,
        viewModel: SankofaViewModel
    ) {
        biometricAuthManager.promptBiometricAuth(
            activity = this,
            title = "Unlock Evidence Vault",
            subtitle = "Biometric Authentication Required",
            description = "Authenticate with Fingerprint, Face, or Device PIN to decrypt and access confidential domestic abuse evidence.",
            onSuccess = { viewModel.unlockVaultBiometrically() },
            onError = { errorCode, _ ->
                if (errorCode == BiometricPrompt.ERROR_NO_BIOMETRICS ||
                    errorCode == BiometricPrompt.ERROR_HW_NOT_PRESENT ||
                    errorCode == BiometricPrompt.ERROR_HW_UNAVAILABLE
                ) {
                    // Fallback: grant access when no biometric hardware is enrolled
                    viewModel.unlockVaultBiometrically()
                }
            },
            onFailed = { /* Biometric mismatch — user must retry */ }
        )
    }
}

@Composable
fun SankofaRootApp(
    viewModel: SankofaViewModel,
    safetyTriggerViewModel: SafetyTriggerViewModel,
    onTriggerBiometricAuth: () -> Unit
) {
    val currentMode by viewModel.currentMode.collectAsStateWithLifecycle()
    val currentTab by viewModel.currentTab.collectAsStateWithLifecycle()
    val installedApps by viewModel.installedApps.collectAsStateWithLifecycle()
    val currentProverb by viewModel.currentProverb.collectAsStateWithLifecycle()
    val drawerOpen by viewModel.drawerOpen.collectAsStateWithLifecycle()
    val appSearchQuery by viewModel.appSearchQuery.collectAsStateWithLifecycle()
    val tccSearchQuery by viewModel.tccSearchQuery.collectAsStateWithLifecycle()
    val selectedProvince by viewModel.selectedProvince.collectAsStateWithLifecycle()
    val isSirenActive by viewModel.isSirenActive.collectAsStateWithLifecycle()
    val isVaultUnlocked by viewModel.isVaultBiometricallyUnlocked.collectAsStateWithLifecycle()
    val showPinModal by viewModel.showPinModal.collectAsStateWithLifecycle()
    val incidents by viewModel.incidents.collectAsStateWithLifecycle()
    val guardians by viewModel.guardians.collectAsStateWithLifecycle()
    val showAddIncidentModal by viewModel.showNewIncidentModal.collectAsStateWithLifecycle()
    val showAddGuardianModal by viewModel.showNewGuardianModal.collectAsStateWithLifecycle()
    val exportedSummary by viewModel.exportedSummary.collectAsStateWithLifecycle()
    val statusNotification by viewModel.statusNotification.collectAsStateWithLifecycle()
    val safetySignalState by safetyTriggerViewModel.signalState.collectAsStateWithLifecycle()
    val userProfile by viewModel.userProfile.collectAsStateWithLifecycle()
    val isProfileCreated by viewModel.isProfileCreated.collectAsStateWithLifecycle()
    val showOnboardingWizard by viewModel.showOnboardingWizard.collectAsStateWithLifecycle()
    val activeJourney by viewModel.activeJourney.collectAsStateWithLifecycle()

    val context = LocalContext.current
    var simulationNotice by remember { mutableStateOf(false) }
    LaunchedEffect(currentMode) {
        if (currentMode != AppMode.SAFE_HAVEN) simulationNotice = false
    }
    fun externalAction(action: () -> Unit) {
        if (BuildConfig.BUILD_TYPE == "simulation") simulationNotice = true else action()
    }
    val submitDuressWord: (String) -> Boolean = { entered ->
        val saved = PrivateSafetyFile(context, DuressListeningService.WORD_FILE).read().orEmpty()
        DuressWord.matches(saved, entered).also { matched ->
            if (matched) {
                DuressListeningService.stop(context)
                safetyTriggerViewModel.triggerDuressWord()
            }
        }
    }

    // Derive current area from the last known signal dispatch for display
    val currentAreaName = (safetySignalState as? com.example.ui.viewmodel.SafetySignalState.Dispatched)
        ?.currentArea ?: "Detecting Area..."

    Box(modifier = Modifier.fillMaxSize()) {
        if (showOnboardingWizard) {
            SetupWizardScreen(
                initialUserProfile = userProfile,
                onCompleteProfileAndSetup = { profile, guardiansList ->
                    viewModel.saveOnboardingProfileAndGuardians(profile, guardiansList) {
                        PrivateSafetyFile(context, com.example.ui.onboarding.AndroidSetupDraft.FILE).clear()
                    }
                },
                onContinueLimitedAccess = {
                    viewModel.panicCamouflage()
                }
            )
        } else {

            when (currentMode) {
                AppMode.FACADE_LAUNCHER -> {
                    MunicipalPrepaidCalculator(
                        onSecretGestureTriggered = { viewModel.directUnlockFromSecretGesture() },
                        onDuressTriggered = { safetyTriggerViewModel.armQuickAccessSos(0) },
                        onDuressSearch = submitDuressWord
                    )
                }

                AppMode.SAFE_HAVEN -> {
                    SafeHavenScreen(
                        currentTab = currentTab,
                        onSelectTab = { viewModel.selectTab(it) },
                        onPanicExit = {
                            DuressListeningService.stop(context)
                            viewModel.panicCamouflage()
                        },
                        onTypedDuressWord = submitDuressWord,
                        lifelines = viewModel.nationalLifelines,
                        isSirenActive = isSirenActive,
                        onCallResource = { resource -> externalAction { viewModel.callResource(resource) } },
                        onCallDirect = { phone -> externalAction { viewModel.callDirect(phone) } },
                        onSendGuardianSos = { safetyTriggerViewModel.armQuickAccessSos(3) },
                        onToggleSiren = { externalAction { viewModel.toggleSiren() } },
                        selectedProvince = selectedProvince,
                        onSelectProvince = { viewModel.setProvinceFilter(it) },
                        tccSearchQuery = tccSearchQuery,
                        onTccSearchQueryChange = { viewModel.setTccSearchQuery(it) },
                        incidents = incidents,
                        onOpenAddIncidentModal = { viewModel.openNewIncidentModal() },
                        onDeleteIncident = { viewModel.deleteIncident(it) },
                        onExportSummary = { viewModel.exportProtectionOrderSummary() },
                        showAddIncidentModal = showAddIncidentModal,
                        onCloseAddIncidentModal = { viewModel.closeNewIncidentModal() },
                        onSaveIncident = { type, sev, perp, loc, desc, inj, wit, ob ->
                            viewModel.saveIncident(type, sev, perp, loc, desc, inj, wit, ob)
                        },
                        exportedSummary = exportedSummary,
                        onDismissExportDialog = { viewModel.dismissExportDialog() },
                        guardians = guardians,
                        onOpenAddGuardianModal = { viewModel.openNewGuardianModal() },
                        onDeleteGuardian = { viewModel.deleteGuardian(it) },
                        showAddGuardianModal = showAddGuardianModal,
                        onCloseAddGuardianModal = { viewModel.closeNewGuardianModal() },
                        onSaveGuardian = { name, rel, phone, primary ->
                            viewModel.saveFullIceContact(
                                name, "", phone, "", "", "", "", "", "", true, rel, primary
                            )
                        },
                        onSaveFullIceContact = { name, sur, m1, m2, e1, e2, tiktok, fb, ig, wa, rel, prim ->
                            viewModel.saveFullIceContact(name, sur, m1, m2, e1, e2, tiktok, fb, ig, wa, rel, prim)
                        },
                        isVaultUnlocked = isVaultUnlocked,
                        onTriggerBiometricAuth = onTriggerBiometricAuth,
                        onLockVault = { viewModel.lockVaultBiometrically() },
                        onDispatchWhatsApp = { contact -> externalAction { viewModel.dispatchWhatsAppAlert(contact) } },
                        onDispatchEmail = { contact -> externalAction { viewModel.dispatchEmailAlert(contact) } },
                        onDispatchSocial = { contact, platform -> externalAction { viewModel.dispatchSocialAlert(contact, platform) } },
                        onDownloadOfflineMaps = { externalAction { viewModel.promptDownloadOfflineMaps() } },
                        onOpenFindMyDevice = { externalAction { viewModel.openFindMyDevice() } },
                        currentAreaName = currentAreaName,
                        statusNotification = statusNotification,
                        onClearStatusNotification = { viewModel.clearStatusNotification() },
                        userProfile = userProfile,
                        onSaveUserProfile = { viewModel.saveUserProfile(it) },
                        onOpenSetupWizard = { viewModel.startOnboardingWizard() },
                        onSendAutoPleaseCallMe = { externalAction { viewModel.sendAutoPleaseCallMe() } },
                        onDispatch72HourBeacon = { externalAction { viewModel.dispatch72HourLiveBeacon() } },
                        activeJourneyTitle = activeJourney?.activityTitle,
                        onStartSafeJourney = {
                            externalAction { viewModel.startSafeJourney("Commute", "Campus / Transit", null, null, emptyList()) }
                        },
                        onEndSafeJourney = {
                            activeJourney?.id?.let { viewModel.endSafeJourney(it) }
                        },
                        onCallNearestFacility = { phone -> externalAction { viewModel.callNearestFacility(phone) } }
                    )
                }
            }
        }

        if (simulationNotice && currentMode == AppMode.SAFE_HAVEN) {
            AlertDialog(
                onDismissRequest = { simulationNotice = false },
                title = { Text("Simulation only") },
                text = { Text("No call, message, share, or external activity was started.") },
                confirmButton = { TextButton(onClick = { simulationNotice = false }) { Text("Done") } }
            )
        }

        // State-driven Quick-Access SOS Overlay (armed countdown, cancel, dispatch confirmation)
        SafetyTriggerOverlay(
            signalState = safetySignalState,
            onCancelSos = { safetyTriggerViewModel.cancelArmedSos() },
            onInstantDispatch = { safetyTriggerViewModel.triggerInstantSos() },
            onDismiss = { safetyTriggerViewModel.resetToIdle() },
            onCallPolice = { externalAction { safetyTriggerViewModel.callPoliceDirectly() } },
            onCallGbvcc = { externalAction { safetyTriggerViewModel.callGbvccDirectly() } },
            onDispatchWhatsApp = { externalAction { safetyTriggerViewModel.dispatchWhatsAppBeacon() } },
            onOpenFindMyDevice = { externalAction { safetyTriggerViewModel.openFindMyDevice() } },
            onDownloadOfflineMaps = { externalAction { safetyTriggerViewModel.promptDownloadOfflineMaps() } }
        )
    }
}
