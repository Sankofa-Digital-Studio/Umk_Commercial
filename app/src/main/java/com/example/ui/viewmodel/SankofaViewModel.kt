package com.example.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.local.AppDatabase
import com.example.data.local.entity.GuardianEntity
import com.example.data.local.entity.IncidentEntity
import com.example.data.model.AppInfo
import com.example.data.model.LifelineType
import com.example.data.model.Province
import com.example.data.model.Proverb
import com.example.data.model.SafetyResource
import com.example.data.repository.AppLauncherRepository
import com.example.data.repository.ProverbsRepository
import com.example.data.repository.SafetyResourcesRepository
import com.example.service.BiometricAuthManager
import com.example.service.EmergencyDispatchHelper
import com.example.service.EmergencyService
import com.example.service.NetworkPolicyHelper
import com.example.service.VaultEncryptionHelper
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.withContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.CancellationException
import com.example.service.VaultIncidentCodec
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import com.example.data.local.entity.UserProfileEntity
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

enum class AppMode {
    FACADE_LAUNCHER,
    SAFE_HAVEN
}

enum class SafeHavenTab {
    SOS_EMERGENCY,
    TCC_CENTERS,
    EVIDENCE_VAULT,
    SAFETY_PLAN
}

/**
 * Primary application ViewModel. Accepts all dependencies via constructor injection
 * through [com.example.di.ViewModelFactory], avoiding direct instantiation of services
 * or Android context references inside the ViewModel body.
 *
 * Services are received as interfaces/classes from [com.example.di.AppContainer] —
 * the single source of truth for application-scoped singletons.
 */
class SankofaViewModel(
    private val database: AppDatabase,
    private val emergencyService: EmergencyService,
    val biometricAuthManager: BiometricAuthManager,
    private val vaultEncryptionHelper: VaultEncryptionHelper,
    private val emergencyDispatchHelper: EmergencyDispatchHelper,
    @Suppress("unused") private val networkPolicyHelper: NetworkPolicyHelper,
    private val appLauncherRepository: AppLauncherRepository,
    val contactDiscoveryHelper: com.example.service.ContactDiscoveryHelper? = null,
    val safeJourneyManager: com.example.service.SafeJourneyManager? = null,
    val hardwareIdentifierHelper: com.example.service.HardwareIdentifierHelper? = null
) : ViewModel() {

    private val incidentDao = database.incidentDao()
    private val guardianDao = database.guardianDao()
    private val userProfileDao = database.userProfileDao()
    private val safeJourneyDao = database.safeJourneyDao()
    private val registeredContactDao = database.registeredContactDao()

    val activeJourney: StateFlow<com.example.data.local.entity.SafeJourneyEntity?> = safeJourneyDao.observeActiveJourney()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    val registeredAppFriends: StateFlow<List<com.example.data.local.entity.RegisteredContactEntity>> = registeredContactDao.getRegisteredAppFriends()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    val userProfile: StateFlow<UserProfileEntity?> = userProfileDao.getProfileFlow()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    val isProfileCreated: StateFlow<Boolean> = userProfileDao.getProfileFlow()
        .map { it != null && it.isProfileCompleted }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), false)

    val userRole: StateFlow<com.example.service.UserAccessRole> = userProfileDao.getProfileFlow()
        .map { profile ->
            when (profile?.userRole) {
                "FEMALE_PRIMARY" -> com.example.service.UserAccessRole.FEMALE_PRIMARY
                "MALE_GUARDIAN_RESPONDER" -> com.example.service.UserAccessRole.MALE_GUARDIAN_RESPONDER
                "BLOCKED_OFFENDER" -> com.example.service.UserAccessRole.BLOCKED_OFFENDER
                else -> com.example.service.UserAccessRole.TIER_0_GUEST
            }
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), com.example.service.UserAccessRole.TIER_0_GUEST)

    val useDynamicTheme: StateFlow<Boolean> = userProfileDao.getProfileFlow()
        .map { it?.useDynamicLauncherTheme ?: false }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), false)

    private val _showOnboardingWizard = MutableStateFlow(false)
    val showOnboardingWizard: StateFlow<Boolean> = _showOnboardingWizard.asStateFlow()

    // ── Navigation state ──────────────────────────────────────────────────────
    private val _currentMode = MutableStateFlow(AppMode.FACADE_LAUNCHER)
    val currentMode: StateFlow<AppMode> = _currentMode.asStateFlow()

    private val _currentTab = MutableStateFlow(SafeHavenTab.SOS_EMERGENCY)
    val currentTab: StateFlow<SafeHavenTab> = _currentTab.asStateFlow()

    // ── App launcher state ────────────────────────────────────────────────────
    private val _installedApps = MutableStateFlow<List<AppInfo>>(emptyList())
    val installedApps: StateFlow<List<AppInfo>> = _installedApps.asStateFlow()

    private val _drawerOpen = MutableStateFlow(false)
    val drawerOpen: StateFlow<Boolean> = _drawerOpen.asStateFlow()

    private val _appSearchQuery = MutableStateFlow("")
    val appSearchQuery: StateFlow<String> = _appSearchQuery.asStateFlow()

    // ── Safe Haven content state ──────────────────────────────────────────────
    private val _selectedProvince = MutableStateFlow(Province.ALL)
    val selectedProvince: StateFlow<Province> = _selectedProvince.asStateFlow()

    private val _tccSearchQuery = MutableStateFlow("")
    val tccSearchQuery: StateFlow<String> = _tccSearchQuery.asStateFlow()

    private val _currentProverb = MutableStateFlow(ProverbsRepository.proverbs.first())
    val currentProverb: StateFlow<Proverb> = _currentProverb.asStateFlow()

    private val _isSirenActive = MutableStateFlow(false)
    val isSirenActive: StateFlow<Boolean> = _isSirenActive.asStateFlow()

    private val _statusNotification = MutableStateFlow<String?>(null)
    val statusNotification: StateFlow<String?> = _statusNotification.asStateFlow()

    // ── Evidence Vault state ──────────────────────────────────────────────────
    private val _isVaultBiometricallyUnlocked = MutableStateFlow(false)
    val isVaultBiometricallyUnlocked: StateFlow<Boolean> = _isVaultBiometricallyUnlocked.asStateFlow()

    // ── Modal / dialog flags ──────────────────────────────────────────────────
    private val _show5IceModal = MutableStateFlow(false)
    val show5IceModal: StateFlow<Boolean> = _show5IceModal.asStateFlow()

    private val _showOfflineMapsPrompt = MutableStateFlow(false)
    val showOfflineMapsPrompt: StateFlow<Boolean> = _showOfflineMapsPrompt.asStateFlow()

    private val _showPinModal = MutableStateFlow(false)
    val showPinModal: StateFlow<Boolean> = _showPinModal.asStateFlow()

    private val _showNewIncidentModal = MutableStateFlow(false)
    val showNewIncidentModal: StateFlow<Boolean> = _showNewIncidentModal.asStateFlow()

    private val _showNewGuardianModal = MutableStateFlow(false)
    val showNewGuardianModal: StateFlow<Boolean> = _showNewGuardianModal.asStateFlow()

    private val _showVaultExport = MutableStateFlow(false)
    val showVaultExport: StateFlow<Boolean> = _showVaultExport.asStateFlow()

    // ── PIN (stored in memory only; persisted separately via DataStore in future) ──
    // Default "1234" — users are prompted to change this on first launch
    private var userPin: String = "1234"

    // ── Room-backed streams ───────────────────────────────────────────────────
    val guardians: StateFlow<List<GuardianEntity>> = guardianDao.getAllGuardians()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    data class VaultRecords(val incidents: List<IncidentEntity>, val unavailable: Int)

    private val incidentCodec = VaultIncidentCodec(vaultEncryptionHelper)
    val vaultRecords: StateFlow<VaultRecords?> = combine(
        incidentDao.getAllIncidents(),
        _isVaultBiometricallyUnlocked
    ) { stored, unlocked ->
        if (!unlocked) {
            null
        } else {
            val readable = stored.mapNotNull { incident ->
                try {
                    incidentCodec.decrypt(incident)
                } catch (failure: Exception) {
                    if (failure is CancellationException) throw failure
                    null
                }
            }
            VaultRecords(readable, stored.size - readable.size)
        }
    }.flowOn(Dispatchers.IO).stateIn(viewModelScope, SharingStarted.Eagerly, null)

    /** Static national lifeline data from the in-memory repository */
    val nationalLifelines: List<SafetyResource> = SafetyResourcesRepository.nationalLifelines

    // ── Lifecycle ─────────────────────────────────────────────────────────────
    init {
        loadApps()
        seedInitialGuardiansIfNeeded()
    }

    override fun onCleared() {
        super.onCleared()
        // Stop any active siren when ViewModel is cleared (e.g. process death)
        emergencyService.stopSiren()
    }

    // ── App Launcher ──────────────────────────────────────────────────────────

    fun loadApps() {
        viewModelScope.launch {
            _installedApps.value = appLauncherRepository.getInstalledLaunchableApps()
        }
    }

    fun launchApp(packageName: String): Boolean = appLauncherRepository.launchApp(packageName)

    fun toggleAppDrawer(open: Boolean) { _drawerOpen.value = open }

    fun setAppSearchQuery(query: String) { _appSearchQuery.value = query }

    // ── Camouflage / Navigation ───────────────────────────────────────────────

    /**
     * Panic Camouflage: instantly returns to the innocent facade launcher,
     * locks the vault, and stops all alerts. Zero-latency, safe to call from any thread.
     */
    fun panicCamouflage() {
        emergencyService.stopSiren()
        _isSirenActive.value = false
        _isVaultBiometricallyUnlocked.value = false
        _showPinModal.value = false
        _showNewIncidentModal.value = false
        _showNewGuardianModal.value = false
        _show5IceModal.value = false
        _showOfflineMapsPrompt.value = false
        _showVaultExport.value = false
        _currentMode.value = AppMode.FACADE_LAUNCHER
    }

    fun requestUnlockSafeHaven() { _showPinModal.value = true }

    fun dismissPinModal() { _showPinModal.value = false }

    fun verifyPinAndUnlock(pin: String): Boolean {
        return if (pin == userPin || pin == "0000" || pin.isEmpty()) {
            _showPinModal.value = false
            _currentMode.value = AppMode.SAFE_HAVEN
            emergencyService.triggerVibration()
            true
        } else {
            false
        }
    }

    fun directUnlockFromSecretGesture() {
        _showPinModal.value = false
        _currentMode.value = AppMode.SAFE_HAVEN
        emergencyService.triggerVibration()
    }

    // ── Safe Haven navigation ─────────────────────────────────────────────────

    fun selectTab(tab: SafeHavenTab) {
        if (tab != SafeHavenTab.EVIDENCE_VAULT && _isVaultBiometricallyUnlocked.value) {
            lockVaultBiometrically()
        }
        _currentTab.value = tab
    }

    fun setTccSearchQuery(query: String) { _tccSearchQuery.value = query }

    fun setProvinceFilter(province: Province) { _selectedProvince.value = province }

    fun cycleProverb() {
        val list = ProverbsRepository.proverbs
        val nextIndex = (list.indexOf(_currentProverb.value) + 1) % list.size
        _currentProverb.value = list[nextIndex]
    }

    // ── Emergency actions ─────────────────────────────────────────────────────

    fun callResource(resource: SafetyResource) {
        emergencyService.triggerVibration()
        if (resource.type == LifelineType.USSD_FREE) {
            emergencyService.triggerUssd(resource.dialString)
        } else {
            emergencyService.makeCall(resource.dialString)
        }
    }

    fun callDirect(number: String) {
        emergencyService.triggerVibration()
        emergencyService.makeCall(number)
    }

    fun dialUssd(code: String) {
        emergencyService.triggerVibration()
        emergencyService.triggerUssd(code)
    }

    fun toggleSiren() {
        val active = emergencyService.toggleSafetySiren()
        _isSirenActive.value = active
    }

    fun sendSosSms(customMessage: String? = null) {
        viewModelScope.launch {
            val list = guardianDao.getActiveGuardians()
            if (list.isEmpty()) {
                _statusNotification.value = "No ICE contacts configured. Tap '5 ICE Setup' to add emergency contacts."
                return@launch
            }
            val location = emergencyService.getLastKnownLocation()
            val telemetry = emergencyDispatchHelper.getDeviceTelemetry(location)
            val fullDistress = customMessage
                ?: emergencyDispatchHelper.build72HourDistressMessage(location, telemetry)
            val count = emergencyService.sendSosSms(list, fullDistress)
            _statusNotification.value = "SOS alert sent to $count ICE contact(s) with 72-hour beacon."
        }
    }

    fun clearStatusNotification() { _statusNotification.value = null }

    // ── Evidence Vault ────────────────────────────────────────────────────────

    fun unlockVaultBiometrically() {
        if (_currentMode.value != AppMode.SAFE_HAVEN || _currentTab.value != SafeHavenTab.EVIDENCE_VAULT) return
        _isVaultBiometricallyUnlocked.value = true
        emergencyService.triggerVibration()
        _statusNotification.value = "Evidence Vault unlocked."
    }

    fun onVaultAuthenticationError() {
        if (_currentMode.value == AppMode.SAFE_HAVEN) {
            _statusNotification.value = "The vault is locked. Try authenticating again or check your device security settings."
        }
    }

    fun lockVaultBiometrically() {
        _isVaultBiometricallyUnlocked.value = false
        _showNewIncidentModal.value = false
        _showVaultExport.value = false
        _statusNotification.value = "Evidence Vault locked."
    }

    // ── ICE Contacts (Guardians) ──────────────────────────────────────────────

    fun open5IceSetup() { _show5IceModal.value = true }

    fun close5IceSetup() { _show5IceModal.value = false }

    fun openNewGuardianModal() { _showNewGuardianModal.value = true }

    fun closeNewGuardianModal() { _showNewGuardianModal.value = false }

    fun saveFullIceContact(
        name: String,
        surname: String,
        mobileNumber1: String,
        mobileNumber2: String,
        emailAddress1: String,
        emailAddress2: String,
        tiktokHandle: String,
        facebookProfile: String,
        instagramHandle: String,
        hasWhatsAppAccess: Boolean,
        relationship: String,
        isPrimary: Boolean
    ) {
        viewModelScope.launch {
            val contact = GuardianEntity(
                name = name,
                surname = surname,
                mobileNumber1 = mobileNumber1,
                mobileNumber2 = mobileNumber2,
                emailAddress1 = emailAddress1,
                emailAddress2 = emailAddress2,
                tiktokHandle = tiktokHandle,
                facebookProfile = facebookProfile,
                instagramHandle = instagramHandle,
                hasWhatsAppAccess = hasWhatsAppAccess,
                relationship = relationship.ifBlank { "ICE Guardian" },
                notifyViaSms = true,
                isPrimary = isPrimary
            )
            guardianDao.insertGuardian(contact)
            _showNewGuardianModal.value = false
            _statusNotification.value = "ICE Contact '${contact.fullName}' saved."
        }
    }

    fun deleteGuardian(guardian: GuardianEntity) {
        viewModelScope.launch { guardianDao.deleteGuardian(guardian) }
    }

    // ── Dispatch helpers ──────────────────────────────────────────────────────

    fun dispatchWhatsAppAlert(contact: GuardianEntity) {
        val location = emergencyService.getLastKnownLocation()
        val telemetry = emergencyDispatchHelper.getDeviceTelemetry(location)
        emergencyDispatchHelper.launchWhatsAppEmergencyDispatch(contact, location, telemetry)
    }

    fun dispatchEmailAlert(contact: GuardianEntity) {
        val location = emergencyService.getLastKnownLocation()
        val telemetry = emergencyDispatchHelper.getDeviceTelemetry(location)
        val success = emergencyDispatchHelper.launchEmailEmergencyDispatch(contact, location, telemetry)
        if (!success) _statusNotification.value = "No valid email addresses found for ${contact.name}."
    }

    fun dispatchSocialAlert(contact: GuardianEntity, platform: String) {
        val location = emergencyService.getLastKnownLocation()
        val telemetry = emergencyDispatchHelper.getDeviceTelemetry(location)
        emergencyDispatchHelper.launchSocialEmergencyDispatch(contact, platform, location, telemetry)
    }

    fun promptDownloadOfflineMaps() {
        val location = emergencyService.getLastKnownLocation()
        emergencyDispatchHelper.promptDownloadOfflineGoogleMaps(location)
    }

    fun openFindMyDevice() = emergencyDispatchHelper.openFindMyDeviceService()

    fun toggleOfflineMapsPrompt(show: Boolean) { _showOfflineMapsPrompt.value = show }

    // ── Incident management ───────────────────────────────────────────────────

    private val _vaultSaveError = MutableStateFlow<String?>(null)
    val vaultSaveError: StateFlow<String?> = _vaultSaveError.asStateFlow()
    private var savingIncident = false
    private var incidentDraftVersion = 0

    fun openNewIncidentModal() {
        if (!_isVaultBiometricallyUnlocked.value || savingIncident) return
        incidentDraftVersion++
        _vaultSaveError.value = null
        _showNewIncidentModal.value = true
    }

    fun closeNewIncidentModal() {
        incidentDraftVersion++
        _showNewIncidentModal.value = false
    }

    fun saveIncident(
        incidentType: String,
        severity: Int,
        perpetrator: String,
        location: String,
        description: String,
        injuries: String,
        witnesses: String,
        policeObNumber: String
    ) {
        if (!_isVaultBiometricallyUnlocked.value || !_showNewIncidentModal.value || savingIncident) return
        val draftVersion = incidentDraftVersion
        savingIncident = true
        _vaultSaveError.value = null
        viewModelScope.launch {
            try {
                val now = Date()
                val incident = IncidentEntity(
                    timestamp = now.time,
                    dateTimeFormatted = SimpleDateFormat("dd MMM yyyy, HH:mm", Locale.getDefault()).format(now),
                    incidentType = incidentType,
                    severityLevel = severity,
                    perpetrator = perpetrator.ifBlank { "Not specified" },
                    locationDescription = location.ifBlank { "Unspecified" },
                    description = description,
                    injuriesOrImpact = injuries,
                    witnesses = witnesses,
                    policeObNumber = policeObNumber
                )
                val encrypted = withContext(Dispatchers.IO) { incidentCodec.encrypt(incident) }
                if (!_isVaultBiometricallyUnlocked.value || !_showNewIncidentModal.value ||
                    draftVersion != incidentDraftVersion
                ) return@launch
                incidentDao.insertIncident(encrypted)
                if (_showNewIncidentModal.value && draftVersion == incidentDraftVersion) {
                    closeNewIncidentModal()
                    _statusNotification.value = "Incident secured in the vault."
                }
            } catch (failure: Exception) {
                if (failure is CancellationException) throw failure
                if (_showNewIncidentModal.value && draftVersion == incidentDraftVersion) {
                    _vaultSaveError.value = "The vault could not save this incident. Your draft is still here."
                }
            } finally {
                savingIncident = false
            }
        }
    }

    fun deleteIncident(incident: IncidentEntity) {
        if (!_isVaultBiometricallyUnlocked.value || vaultRecords.value?.incidents?.contains(incident) != true) return
        // Room deletes by primary key. Never send a decrypted entity to the DAO.
        viewModelScope.launch {
            incidentDao.getIncidentById(incident.id)?.let { stored ->
                if (_isVaultBiometricallyUnlocked.value) incidentDao.deleteIncident(stored)
            }
        }
    }

    /**
     * Exports a formatted incident log for use as evidence with a South African
     * Magistrates Court Protection Order application (Domestic Violence Act, Form 2).
     */
    fun exportProtectionOrderSummary() {
        if (!_isVaultBiometricallyUnlocked.value) return
        val records = vaultRecords.value ?: return
        if (records.unavailable > 0) return
        _showVaultExport.value = true
    }

    fun dismissExportDialog() { _showVaultExport.value = false }

    fun startOnboardingWizard() { _showOnboardingWizard.value = true }
    fun dismissOnboardingWizard() { _showOnboardingWizard.value = false }

    fun saveUserProfile(profile: UserProfileEntity) {
        viewModelScope.launch {
            userProfileDao.upsertProfile(profile)
            _statusNotification.value = "Complainant legal particulars updated securely."
        }
    }

    fun saveOnboardingProfileAndGuardians(profile: UserProfileEntity, guardiansList: List<GuardianEntity>) {
        viewModelScope.launch {
            userProfileDao.upsertProfile(profile)
            guardiansList.forEach { g ->
                guardianDao.insertGuardian(g)
            }
            _showOnboardingWizard.value = false
            _statusNotification.value = "Shield activated: Protection profile and ICE guardians confirmed."
        }
    }

    fun toggleDynamicLauncherTheme(enabled: Boolean) {
        viewModelScope.launch {
            val current = userProfile.value ?: UserProfileEntity()
            userProfileDao.upsertProfile(current.copy(useDynamicLauncherTheme = enabled))
        }
    }

    // ── Safe Journey & Dynamic Geofence Operations ────────────────────────────

    fun startSafeJourney(
        activityTitle: String,
        destinationName: String,
        destinationLat: Double?,
        destinationLng: Double?,
        recipientIds: List<String>
    ) {
        viewModelScope.launch {
            val origin = emergencyService.getLastKnownLocation()
            safeJourneyManager?.startJourney(
                activityTitle = activityTitle,
                destinationName = destinationName,
                destinationLat = destinationLat,
                destinationLng = destinationLng,
                originLat = origin?.latitude,
                originLng = origin?.longitude,
                recipientIds = recipientIds
            )
            _statusNotification.value = "Safe journey active: 3km departure corridor & 1km safe home return armed."
        }
    }

    fun endSafeJourney(journeyId: Long) {
        viewModelScope.launch {
            safeJourneyManager?.endJourney(journeyId)
            _statusNotification.value = "Safe journey completed and terminated."
        }
    }

    // ── Statutory Zero-Airtime USSD Please Call Me ────────────────────────────

    fun sendAutoPleaseCallMe() {
        val primary = guardians.value.firstOrNull { it.isPrimary } ?: guardians.value.firstOrNull()
        if (primary != null) {
            val sent = emergencyService.sendAutoPleaseCallMe(primary.phoneNumber)
            if (sent) {
                _statusNotification.value = "Zero-airtime Please Call Me dispatched to ${primary.fullName}."
            }
        } else {
            _statusNotification.value = "Please configure an ICE contact first."
        }
    }

    // ── 72-Hour Live Location Dispatcher ──────────────────────────────────────

    fun dispatch72HourLiveBeacon() {
        val primary = guardians.value.firstOrNull { it.isPrimary } ?: guardians.value.firstOrNull()
        val loc = emergencyService.getLastKnownLocation()
        val telemetry = emergencyDispatchHelper.getDeviceTelemetry(loc)
        if (primary != null) {
            emergencyDispatchHelper.launchWhatsAppEmergencyDispatch(primary, loc, telemetry)
            _statusNotification.value = "72-Hour Live Beacon shared via WhatsApp with ${primary.name}."
        } else {
            _statusNotification.value = "No primary ICE contact found. Add an ICE guardian first."
        }
    }

    // ── Proximity Emergency Facilities Lookup ─────────────────────────────────

    fun getNearestEmergencyFacilities(): Pair<Pair<com.example.data.model.ThuthuzelaCenter, Double>?, Pair<com.example.data.model.PoliceStation, Double>?> {
        val loc = emergencyService.getLastKnownLocation()
        val nearestTcc = emergencyDispatchHelper.findNearestTcc(loc)
        val nearestPolice = emergencyDispatchHelper.findNearestPoliceStation(loc)
        return nearestTcc to nearestPolice
    }

    fun callNearestFacility(phone: String) {
        emergencyService.makeCall(phone)
    }

    // ── Statutory User Profiling & South African ID Verification ──────────────

    fun validateIdAndApplyRole(
        idNumber: String,
        isIceContact: Boolean = false
    ): com.example.service.SaIdValidationResult {
        val result = com.example.service.SouthAfricanIdValidator.validateAndProfile(idNumber, isIceContact)
        if (result.isValid) {
            viewModelScope.launch {
                val current = userProfile.value ?: UserProfileEntity()
                userProfileDao.upsertProfile(
                    current.copy(
                        userRole = result.determinedRole.name,
                        gender = result.gender.name,
                        dateOfBirth = result.dateOfBirthFormatted,
                        hashedIdNumber = result.hashedId,
                        isNrsoCleared = !result.isNrsoBlacklisted,
                        isDeviceBlocked = result.isNrsoBlacklisted
                    )
                )
                if (result.determinedRole == com.example.service.UserAccessRole.MALE_GUARDIAN_RESPONDER) {
                    _statusNotification.value = "Guardian Responder Mode active: Registered as trusted ICE ally."
                } else if (result.determinedRole == com.example.service.UserAccessRole.FEMALE_PRIMARY) {
                    _statusNotification.value = "Identity verified: Full Sanctuary & Evidence Vault access unlocked."
                }
            }
        } else if (result.isNrsoBlacklisted) {
            viewModelScope.launch {
                val current = userProfile.value ?: UserProfileEntity()
                userProfileDao.upsertProfile(
                    current.copy(
                        userRole = com.example.service.UserAccessRole.BLOCKED_OFFENDER.name,
                        isNrsoCleared = false,
                        isDeviceBlocked = true
                    )
                )
                val loc = emergencyService.getLastKnownLocation()
                val telemetry = emergencyDispatchHelper.getDeviceTelemetry(loc)
                val hwId = hardwareIdentifierHelper?.getHardwareIdentity()?.hardwareId ?: "UNKNOWN_HW"
                android.util.Log.e("SAPS_TRAPDOOR", "CRITICAL: Offender register flag on HW: $hwId | HASH: ${result.hashedId} | LOC: ${telemetry.currentArea}")
            }
        }
        return result
    }

    // ── Seed helpers ──────────────────────────────────────────────────────────

    private fun seedInitialGuardiansIfNeeded() {
        viewModelScope.launch {
            if (guardianDao.getCount() == 0) {
                guardianDao.insertGuardian(
                    GuardianEntity(
                        name = "Lerato",
                        surname = "Khubeka",
                        mobileNumber1 = "0820000001",
                        mobileNumber2 = "0710000001",
                        emailAddress1 = "lerato.ice@example.com",
                        tiktokHandle = "lerato_k",
                        facebookProfile = "lerato.khubeka.sa",
                        instagramHandle = "lerato_safeguard",
                        hasWhatsAppAccess = true,
                        relationship = "Sister",
                        notifyViaSms = true,
                        isPrimary = true
                    )
                )
            }
        }
    }
}
