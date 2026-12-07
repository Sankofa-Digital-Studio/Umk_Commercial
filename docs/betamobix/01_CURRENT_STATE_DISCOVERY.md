# _bEtaMobiX Ingestion Audit: Current State Discovery (`Umk-Commercial` / PowerCalc SA)

**Client:** Sankofa Digital (`Sankofa-Digital-Studio/Umk_Commercial`)  
**Candidate Version:** `v2.6.2` (`main` @ `b433fdd`)  
**Live Deployment:** `https://umk-commercial.vercel.app/`  
**Audit Scope:** Web PWA (`web/`), Vercel edge headers (`vercel.json`), Supabase Edge Functions (`supabase/functions/`), and baseline QA/test posture.

---

## 1. Architecture & Baseline Verification Inventory

| Layer | Technology / Assets | Pre-Critique Baseline State |
| :--- | :--- | :--- |
| **Frontend PWA** | React 18.2, Vite 7.3.8, TypeScript 5.3.3, Tailwind CSS 3.4, `vite-plugin-pwa` 2.0 | Disguise-first architecture (`MUNICIPAL_PREPAID` default + `MUSIC_PLAYER`, `DAILY_DEVOTIONAL`, `ANDROID_LAUNCHER`, `SAFE_HAVEN`, `GUARDIAN_TRACKER`). |
| **Backend / Edge** | Supabase JS `2.39.8` + Deno Edge Functions (`dispatch-sos`, `get-beacon`, `sync-vault`) | UUIDv4 responder token lookup (`get-beacon`) with `Cache-Control: no-store, private`; server-side SOS dispatch with Resend + SMS webhook. |
| **Security & Crypto** | WebCrypto AES-256-GCM + PBKDF2 + SHA-256 (`crypto.ts`, `encryptedVaultDb.ts`), WebAuthn biometrics | Client-side vault encryption + 0ms memory scrub (`clearVaultMemory()`), but `vercel.json` lacked CSP/HSTS/Referrer-Policy/Permissions-Policy. |
| **Automated Tests** | `vitest@4.1.12`, `@testing-library/react@16.3.3`, `jsdom@30.1.3` | **35 test files / 262 tests passing**, but **0 Cypress E2E**, **0 axe-core accessibility**, **0 API contract**, **0 routing**, and **0 forensic stealth regression tests**. |
| **Native Companion** | Kotlin / Jetpack Compose (`app/`) + signed APK artifacts (`PowerCalc_SA_v2.6.2.apk`) | Audited in repo context; focus of this ingestion gate is the multi-platform PWA + ADB/iOS remote testing bridge. |

---

## 2. Pre-Critique Defect Inventory (12 Verified Findings)

Every finding below was directly observed in source files on `main` (`b433fdd`) prior to hardening:

| ID | Severity | File & Line | Pre-Critique Defect | Concrete Risk |
| :--- | :--- | :--- | :--- | :--- |
| **DEF-01** | **CRITICAL (Life Safety)** | `web/src/App.tsx#L53-L65` | `showBriefing` initialized to `true` whenever `pcalc_briefing_seen` was unset in `localStorage`. | Cold landing on a fresh or private browser immediately rendered an 8-slide modal titled `"Umkhuseli: Safety Briefing & Distress Codes"` exposing PINs `1234`, `8426`, `9999`, and `"Form 2"` GBV workflows. |
| **DEF-02** | **CRITICAL (Stealth)** | `web/src/components/calculator/CalculatorHeroHeader.tsx#L168-L178` & `CalculatorFooter.tsx#L58-L84` | Public header rendered a `"Distress Codes"` button; public footer rendered `"Distress Numbers Guide"` and `"⚡ Exit"` (`title="Quick exit"`). | Any adversary, partner, or competitor opening the municipal calculator on tablet/desktop sees `"Distress Codes"` and `"Quick exit"` in plain sight. |
| **DEF-03** | **CRITICAL (Stealth)** | `web/src/components/calculator/CalculatorSidebar.tsx#L322-L353` | Public sidebar card labeled `"Access cheatsheet"` and `"numeric shortcut 2468"` opened `UtilityCheatSheetModal`, which contained a `"Direct Unlock"` button straight into Safe Haven. | Zero-authentication bypass into the survivor's private vault by clicking a public sidebar button. |
| **DEF-04** | **CRITICAL (Data Leak)** | `web/src/services/supabase.ts#L141` | `vaultIncident()` transmitted `rawNarrativeForAi: input.rawNarrativeForAi || input.description`. | Sent the survivor's **plaintext** incident description alongside the AES-256-GCM ciphertext, breaking zero-knowledge guarantees. |
| **DEF-05** | **HIGH (False SOS)** | `web/src/components/MunicipalPrepaidCalculator.tsx#L159` | Duress trigger checked `cleanAmount === "30"` in addition to `"9999"`. | Entering `R30` (a routine low-income prepaid electricity purchase in South Africa) fired a live emergency SOS and halted the transaction with `Error 30`. |
| **DEF-06** | **HIGH (Math Leak)** | `web/src/components/MunicipalPrepaidCalculator.tsx#L297` & `CalculatorResultCard.tsx#L90` | Entering duress PIN `9999` computed units for `R200` (`78.3 kWh`, `VAT R26.09`) while displaying `Purchase Amount: R9999`. | A mathematically literate adversary inspecting the receipt immediately spots `R9999` vs `78.3 kWh` mismatch. |
| **DEF-07** | **HIGH (Privacy / UX)** | `web/src/components/calculator/useCalculatorEnvironment.ts#L101` | `refreshLiveLocation()` executed automatically inside mount `useEffect`. | Triggered unsolicited browser Geolocation permission prompts on cold start, caused browser auto-denials, and flooded Vitest stderr with `act(...)` warnings. |
| **DEF-08** | **HIGH (Forensics)** | `web/vite.config.ts#L44-L59`, `disguiseManager.ts#L23`, `App.tsx#L300`, `supabase.ts#L147` | PWA shortcuts used `/?action=covert_sos` and `/?action=distress_hotline`; `localStorage` used `umkhuseli_active_disguise` and `offline_vault_queue`; `BroadcastChannel` used `"pcalc_emergency_channel"`; `pcalc_last_beacon` persisted after panic lock. | OS home-screen inspection, DevTools Storage tab, or post-panic forensics exposed `"umkhuseli"`, `"covert_sos"`, `"distress_hotline"`, and `"emergency_channel"`. |
| **DEF-09** | **HIGH (Discretion)** | `web/src/components/SafeHavenDashboard.tsx#L229, L246` | Storage persistence and Notification handlers called raw `showToast(...)` instead of `handleShowToast(...)`. | Bypassed `ULTRA_DISCREET` mode, rendering visible `"Emergency push alerts enabled"` / `"Vault durable storage granted"` toasts over the UI. |
| **DEF-10** | **MEDIUM (Stealth / Perf)** | `web/src/App.tsx#L9`, `SafetyBriefingLoader.tsx#L149`, `App.tsx#L354` | `SafetyBriefingLoader` was eagerly bundled in the main chunk; dismiss had a `400ms` `setTimeout`; duress telemetry hardcoded `batteryPercentage: 90` and Null Island `(0, 0)`. | Adversaries inspecting network/bundle strings saw GBV briefing text immediately; 400ms delay left modal visible under shoulder-surfing; `(0, 0)` coordinates polluted responder maps. |
| **DEF-11** | **MEDIUM (A11y & Mobile)** | `CalculatorHeroHeader.tsx`, `CalculatorFormCard.tsx`, `vite.config.ts` | Missing skip link, missing `role="tablist"`/`role="tab"` keyboard arrow navigation, missing `motion-reduce:animate-none`, 6-column preset grid (`min-h-[36px]`) cramped on 320px–360px phones, `orientation: 'portrait'` in PWA manifest, combined `any maskable` icon. | Failed WCAG 2.2 AA tab/motion/target expectations and cramped mobile thumb ergonomics on entry-level South African Android handsets. |
| **DEF-12** | **MEDIUM (Headers)** | `vercel.json#L18-L33` | Missing `Content-Security-Policy`, `Referrer-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, and `Permissions-Policy`; shipped deprecated `X-XSS-Protection`. | Elevated XSS/referrer-leakage risk (particularly leaking `?track=<uuid>` responder tokens via `Referer` headers). |
