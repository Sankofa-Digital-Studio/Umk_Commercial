import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { MunicipalPrepaidCalculator } from "./components/MunicipalPrepaidCalculator";
import { WellOfChristKingsmenPlayer } from "./components/WellOfChristKingsmenPlayer";
import { AndroidLauncherFacade } from "./components/AndroidLauncherFacade";
import { SafeHavenDashboard } from "./components/SafeHavenDashboard";
import { GuardianTrackerView } from "./components/GuardianTrackerView";
import { IosInstallGuideModal } from "./components/IosInstallGuideModal";
import { dispatchServerSos } from "./services/supabase";
import { executeSilentDuressSos } from "./services/emergencySosService";
import { clearVaultMemory } from "./services/encryptedVaultDb";
import { getDeviceTelemetry } from "./services/deviceTelemetry";
import {
  getActiveDisguise,
  getDisguiseFromSequence,
  getDisguiseUrl,
  setActiveDisguise,
  DISGUISE_EVENT_NAME,
  DisguiseType,
} from "./services/disguiseManager";
import {
  attachIosStealthSentinel,
  triggerTactileHapticPulse,
} from "./services/iosStealthManager";
import { isPanicExitSuppressed } from "./services/notificationSafetyManager";
import { requestPersistentStorage } from "./services/storagePersistence";
import { applyTheme, getInitialTheme } from "./services/themeManager";
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Analytics } from '@vercel/analytics/react';
import { getCachedLiveLocation } from "./services/liveLocationService";
const SafetyBriefingLoader = lazy(() => import("./components/SafetyBriefingLoader"));

export const App: React.FC = () => {
  const [mode, setMode] = useState<"DECOY_CALCULATOR" | "SAFE_HAVEN" | "GUARDIAN_TRACKER">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("track") || params.get("token")) {
        return "GUARDIAN_TRACKER";
      }
    }
    return "DECOY_CALCULATOR";
  });

  const [activeDisguise, setActiveDisguiseState] = useState<DisguiseType>(getActiveDisguise);
  const [activeBeaconToken] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("track") || params.get("token") || "";
  });
  const [vaultSessionKey, setVaultSessionKey] = useState<number>(0);
  const [safeHavenEntrySource, setSafeHavenEntrySource] = useState<"direct" | "covert" | "shortcut">("covert");
  const facadeSequenceRef = useRef<string>("");
  const facadeSequenceTimerRef = useRef<number | null>(null);

  // Safety briefing is NEVER auto-opened on cold landing to prevent adversarial shoulder-surfing exposure.
  const [showBriefing, setShowBriefing] = useState<boolean>(false);

  // Root Double-Tap Timing Reference
  const lastRootTapRef = useRef<number>(0);

  const handleSafeHavenUnlock = (source: "direct" | "covert" = "covert") => {
    setSafeHavenEntrySource(source);
    setMode("SAFE_HAVEN");
  };

  // Initialize theme mode on mount (class on <html>) & persistent storage & PWA actions
  useEffect(() => {
    applyTheme(getInitialTheme());
    requestPersistentStorage().catch(() => {});

    // Scrub legacy identifiable briefing key if present from older builds
    if (typeof window !== "undefined") {
      try {
        if (localStorage.getItem("umkhuseli_safety_briefing_seen")) {
          localStorage.setItem("pcalc_briefing_seen", "true");
          localStorage.removeItem("umkhuseli_safety_briefing_seen");
        }
      } catch {
        /* ignore storage restriction */
      }
    }

    // Handle installed PWA / APK quick-action shortcuts (innocent ?diag= params + legacy ?action= compatibility)
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const action = params.get("action");
      const diag = params.get("diag");
      if (diag === "support-desk" || action === "distress_hotline") {
        window.history.replaceState({}, document.title, window.location.pathname);
        setSafeHavenEntrySource("shortcut");
        setMode("SAFE_HAVEN");
      } else if (diag === "meter-sync" || action === "covert_sos") {
        window.history.replaceState({}, document.title, window.location.pathname);
        triggerTactileHapticPulse(100);
        const cachedLoc = getCachedLiveLocation();
        getDeviceTelemetry()
          .then((tel) =>
            dispatchServerSos({
              isDuress: true,
              areaName: cachedLoc?.areaName || "Covert PWA Shortcut Distress Beacon",
              latitude: cachedLoc?.lat,
              longitude: cachedLoc?.lng,
              accuracy: cachedLoc?.accuracy,
              batteryPercentage: tel.batteryLevel ?? undefined,
              isCharging: tel.isCharging,
              deviceModel: "PWA Native Shortcut",
            })
          )
          .catch(() => {});
      }
    }
  }, []);

  // Subscribe to disguise facade changes & URL navigation
  useEffect(() => {
    const handleDisguiseChange = (e: Event) => {
      const customEvent = e as CustomEvent<DisguiseType>;
      const nextDisguise = customEvent.detail || getActiveDisguise();
      setActiveDisguiseState(nextDisguise);
      if (typeof window !== "undefined" && mode === "DECOY_CALCULATOR") {
        window.history.replaceState({}, document.title, getDisguiseUrl(nextDisguise));
      }
    };
    const handlePopState = () => {
      setActiveDisguiseState(getActiveDisguise());
    };
    window.addEventListener(DISGUISE_EVENT_NAME, handleDisguiseChange);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener(DISGUISE_EVENT_NAME, handleDisguiseChange);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [mode]);

  // Keep document title synchronized with the active public face
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (activeDisguise === "MUSIC_PLAYER") {
      document.title = "Well of Christ - Kingsmen Player";
    } else if (activeDisguise === "ANDROID_LAUNCHER") {
      document.title = "App Launcher - Home";
    } else {
      document.title = "PowerCalc SA - Prepaid Electricity & Water Meter Portal";
    }
  }, [activeDisguise]);

  // Universal facade routing: 8421 PowerCalc, 8422 Music, 8423 Devotional, 8424 Launcher.
  // The sequence can be entered in any decoy input or typed while no control has focus.
  useEffect(() => {
    if (mode !== "DECOY_CALCULATOR") return;

    const activateSequence = (sequence: string) => {
      const disguise = getDisguiseFromSequence(sequence);
      if (!disguise) return false;
      setActiveDisguise(disguise);
      facadeSequenceRef.current = "";
      return true;
    };

    const handleInput = (event: Event) => {
      const target = event.target as HTMLInputElement | HTMLTextAreaElement | null;
      if (target && typeof target.value === "string") activateSequence(target.value.trim());
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (!/^\d$/.test(event.key)) return;
      facadeSequenceRef.current = `${facadeSequenceRef.current}${event.key}`.slice(-4);
      if (facadeSequenceTimerRef.current) window.clearTimeout(facadeSequenceTimerRef.current);
      facadeSequenceTimerRef.current = window.setTimeout(() => {
        facadeSequenceRef.current = "";
      }, 1800);
      activateSequence(facadeSequenceRef.current);
    };

    document.addEventListener("input", handleInput);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("input", handleInput);
      window.removeEventListener("keydown", handleKeyDown);
      if (facadeSequenceTimerRef.current) window.clearTimeout(facadeSequenceTimerRef.current);
    };
  }, [mode]);

  /**
   * Feature 5: 0ms Panic Camouflage Engine
   * Synchronously scrubs in-memory sensitive state, blurs DOM focus,
   * purges clipboard traces, and restores the innocent configured facade.
   */
  const trigger0msPanicCamouflage = () => {
    // 1. Instant facade restoration (0ms without transition delays)
    setMode("DECOY_CALCULATOR");

    // 2. Memory Scrub: Increment key to force total teardown & zeroing of SafeHaven state, plus memory scrub in encryptedVaultDb
    setVaultSessionKey((prev) => prev + 1);
    clearVaultMemory();

    // 2b. Scrub ephemeral distress/beacon traces from localStorage so adversary inspection finds zero evidence
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("pcalc_last_beacon");
      } catch {
        /* ignore storage restriction */
      }
    }

    // 3. Clear active element focus to close on-screen mobile keyboard & unselect text
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    // 4. Scrub clipboard of temporary legal drafts or incident tokens
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText("").catch(() => {});
    }

    // 5. Silent tactile confirmation pulse (25ms) directly to user's palm (with iOS audio haptic fallback)
    triggerTactileHapticPulse(25);
  };

  /**
   * Root Double-Tap Gesture Handler:
   * Rapid double-tap anywhere on background container triggers 0ms panic exit.
   */
  const handleRootClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== "SAFE_HAVEN") return;

    // Do not trigger on interactive form controls (inputs, buttons, select, links)
    const target = e.target as HTMLElement;
    if (target.closest("input, textarea, select, button, a")) {
      return;
    }

    const now = Date.now();
    if (now - lastRootTapRef.current < 350) {
      lastRootTapRef.current = 0;
      trigger0msPanicCamouflage();
    } else {
      lastRootTapRef.current = now;
    }
  };

  // Hardware Sensors, Proximity & Evasion Listeners
  useEffect(() => {
    if (mode !== "SAFE_HAVEN") return;

    // Visibility Evasion: screen lock or app switcher trigger
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (isPanicExitSuppressed()) return;
        trigger0msPanicCamouflage();
      }
    };

    // Flip-to-hide: device turned face down (DeviceOrientation API)
    const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta !== null && (event.beta > 150 || event.beta < -150)) {
        trigger0msPanicCamouflage();
      }
    };

    // Hardware Escape key
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        trigger0msPanicCamouflage();
      }
    };

    // Device Proximity Sensor (phone placed against body or turned facedown on surface)
    const handleProximity = (event: any) => {
      if (event.near === true || event.value === 0) {
        trigger0msPanicCamouflage();
      }
    };

    // Window blur: prevent OS task switcher snapshots from capturing domestic violence data
    // Ignored when user is interacting with system permission / notification dialogues
    const handleWindowBlur = () => {
      if (isPanicExitSuppressed()) return;
      trigger0msPanicCamouflage();
    };

    // Window pagehide
    const handlePageHide = () => {
      if (isPanicExitSuppressed()) return;
      trigger0msPanicCamouflage();
    };

    // Attach iOS Safari Stealth Sentinel (App Switcher evasion, pagehide, shake gesture)
    const cleanupIosStealth = attachIosStealthSentinel({
      onPanicExit: () => {
        if (!isPanicExitSuppressed()) {
          trigger0msPanicCamouflage();
        }
      },
    });

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("deviceorientation", handleDeviceOrientation);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("userproximity" as any, handleProximity);
    window.addEventListener("deviceproximity" as any, handleProximity);

    return () => {
      cleanupIosStealth();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("deviceorientation", handleDeviceOrientation);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("userproximity" as any, handleProximity);
      window.removeEventListener("deviceproximity" as any, handleProximity);
    };
  }, [mode]);

  // Bidirectional Acknowledgment Trigger (Guardian -> Survivor SafeHaven UI)
  useEffect(() => {
    const handleAckSignal = () => {
      applyTheme("light");
      triggerTactileHapticPulse(150);
    };

    const handleCustomEvent = (_e: Event) => {
      handleAckSignal();
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "pcalc_beacon_ack" && e.newValue) {
        handleAckSignal();
      }
    };

    let channel: BroadcastChannel | null = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        channel = new BroadcastChannel("pcalc_tariff_sync");
        channel.onmessage = (e) => {
          if (e.data?.type === "BEACON_ACKNOWLEDGED" || e.data?.type === "TARIFF_SYNC_ACK") {
            handleAckSignal();
          }
        };
      } catch {
        /* BroadcastChannel unsupported */
      }
    }

    window.addEventListener("pcalc_beacon_acknowledged", handleCustomEvent);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("pcalc_beacon_acknowledged", handleCustomEvent);
      window.removeEventListener("storage", handleStorage);
      if (channel) {
        channel.close();
      }
    };
  }, []);

  const handleDuressTrigger = async () => {
    // Silent emergency dispatch triggered by Duress PIN 9999 / KRN2 Rollover terminal
    let area = "Duress Beacon (Prepaid Portal)";
    if (activeDisguise === "MUSIC_PLAYER") {
      area = "Duress Beacon (Well of Christ Kingsmen Player)";
    } else if (activeDisguise === "ANDROID_LAUNCHER") {
      area = "Duress Beacon (App Launcher)";
    }

    const cachedBefore = getCachedLiveLocation();
    // Immediately dispatch server SOS synchronously for zero-latency duress delivery and unit tests
    dispatchServerSos({
      isDuress: true,
      areaName: cachedBefore?.areaName || area,
      latitude: cachedBefore?.lat,
      longitude: cachedBefore?.lng,
      accuracy: cachedBefore?.accuracy,
      deviceModel: "Covert Web Client"
    }).catch(() => {});

    try {
      const report = await executeSilentDuressSos({
        areaName: area,
        beaconToken: activeBeaconToken,
      });

      if (typeof localStorage !== "undefined") {
        const cachedLive = getCachedLiveLocation();
        const resolvedLat =
          report?.coordinates?.latitude && report.coordinates.latitude !== 0
            ? report.coordinates.latitude
            : cachedLive?.lat;
        const resolvedLng =
          report?.coordinates?.longitude && report.coordinates.longitude !== 0
            ? report.coordinates.longitude
            : cachedLive?.lng;
        const beaconData = {
          id: activeBeaconToken,
          token: activeBeaconToken,
          dispatchedAt: report?.dispatchedAt || new Date().toISOString(),
          latitude: resolvedLat,
          longitude: resolvedLng,
          accuracyMeters: report?.coordinates?.accuracy || cachedLive?.accuracy || undefined,
          areaName: report?.areaName || area,
          batteryPercentage: report?.telemetry?.batteryPercentage,
          isCharging: report?.telemetry?.isCharging ?? false,
        };
        localStorage.setItem("pcalc_last_beacon", JSON.stringify(beaconData));
      }
    } catch (e) {
      console.warn("Duress dispatch executed silently.", e);
    }
  };

  return (
    <div
      data-testid="root-panic-container"
      onClick={handleRootClick}
      className="w-full min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200"
    >
      {mode === "DECOY_CALCULATOR" && (
        <>
          {activeDisguise === "MUSIC_PLAYER" && (
            <WellOfChristKingsmenPlayer
              onUnlockSafeHaven={handleSafeHavenUnlock}
              onDuressTrigger={handleDuressTrigger}
            />
          )}
          {activeDisguise === "ANDROID_LAUNCHER" && (
            <AndroidLauncherFacade
              onUnlockSafeHaven={handleSafeHavenUnlock}
              onDuressTrigger={handleDuressTrigger}
            />
          )}
          {activeDisguise !== "MUSIC_PLAYER" && activeDisguise !== "ANDROID_LAUNCHER" && (
            <>
              <MunicipalPrepaidCalculator
                onUnlockSafeHaven={handleSafeHavenUnlock}
                onDuressTrigger={handleDuressTrigger}
                onOpenBriefing={() => setShowBriefing(true)}
              />

              {/* PowerCalc-only Onboarding & iOS Install Guide (never rendered on Kingsmen Player or App Launcher) */}
              {showBriefing && (
                <Suspense fallback={null}>
                  <SafetyBriefingLoader onComplete={() => setShowBriefing(false)} />
                </Suspense>
              )}

              <IosInstallGuideModal />
            </>
          )}
        </>
      )}
      {mode === "SAFE_HAVEN" && (
        <SafeHavenDashboard
          key={vaultSessionKey}
          onPanicLock={trigger0msPanicCamouflage}
          onOpenGuardianTracker={() => setMode("GUARDIAN_TRACKER")}
          entrySource={safeHavenEntrySource}
        />
      )}
      {mode === "GUARDIAN_TRACKER" && (
        <GuardianTrackerView
          beaconToken={activeBeaconToken}
          onExit={() => setMode("DECOY_CALCULATOR")}
        />
      )}
    <SpeedInsights />
    <Analytics />
	</div>
  );
};

export default App;
