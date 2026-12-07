# Implementation Audit & Verification Changelog (`Umk-Commercial`)

**Branch:** `feat/betamobix-audit-and-hardening` (branched from `main` @ `b433fdd`)  
**Audit Authority:** `_bEtaMobiX` QA Studio (Sankofa Digital)  

---

## 1. File-by-File Implementation Changelog

| Area | File | Change Summary |
| :--- | :--- | :--- |
| **Cold-Start & Panic Core** | `web/src/App.tsx` | Suppressed cold-start `SafetyBriefingLoader` (`showBriefing = false`); lazy-loaded `SafetyBriefingLoader`; added `?diag=meter-sync` & `?diag=support-desk` shortcut routing; scrubbed `pcalc_last_beacon` on `0ms` panic exit; renamed `BroadcastChannel` to `pcalc_tariff_sync`; removed hardcoded `90%` / `(0,0)` Null Island fallback; guarded `handleKeyDown` with `target instanceof Element`. |
| **Briefing Modal** | `web/src/components/SafetyBriefingLoader.tsx` | Defaulted `dontShowAgain` to `true`; removed `400ms` fade timeout for synchronous `0ms` dismiss; added `Escape` key instant dismiss. |
| **Public Decoy Header** | `web/src/components/calculator/CalculatorHeroHeader.tsx` | Removed exposed `"Distress Codes"` button; added `#main-calculator` skip link; added `focus-visible` ring on crest button; upgraded utility tabs to WAI-ARIA `role="tablist"`/`role="tab"` with `ArrowLeft`/`ArrowRight`/`Home`/`End`; added `motion-reduce:animate-none`. |
| **Public Decoy Footer** | `web/src/components/calculator/CalculatorFooter.tsx` | Removed `"Distress Numbers Guide"`, `"Consumer Portal"`, and `"⚡ Exit"` (`Quick exit`) links from public footer. |
| **Public Decoy Sidebar** | `web/src/components/calculator/CalculatorSidebar.tsx` | Replaced `"Consumer Portal & Downloads"` / `"Access cheatsheet"` / `"2468"` hint (which exposed `Direct Unlock`) with neutral `"Offline Utility App & STS Guide"` linking to `sts_guide`. |
| **Calculator & Receipt** | `web/src/components/MunicipalPrepaidCalculator.tsx`, `CalculatorResultCard.tsx`, `CalculatorFormCard.tsx` | Removed `cleanAmount === "30"` false-positive duress bug; passed `displayAmount="200"` on PIN `9999` duress receipt; replaced `"No Johannesburg default is applied."` copy; upgraded presets to `grid-cols-3 sm:grid-cols-6` with `min-h-[44px]` touch targets; added `id="main-calculator"` landmark and `aria-describedby`. |
| **Permissions & Privacy** | `web/src/components/calculator/useCalculatorEnvironment.ts` | Removed unsolicited cold-start `refreshLiveLocation()` call on mount. |
| **Zero-Knowledge & Storage** | `web/src/services/supabase.ts`, `disguiseManager.ts` | Removed plaintext `rawNarrativeForAi: input.description` fallback; renamed `offline_vault_queue` → `pcalc_sync_buffer` and `umkhuseli_active_disguise` → `pcalc_display_profile` with legacy scrubbing. |
| **Discreet Alerts** | `web/src/components/SafeHavenDashboard.tsx` | Routed storage & notification permission feedback through `handleShowToast()` to respect `ULTRA_DISCREET`; shortcut entry defaults to `sos` tab. |
| **PWA & Edge Headers** | `web/vite.config.ts`, `web/index.html`, `vercel.json` | Neutralized PWA shortcut URLs (`?diag=*`); set `orientation: 'any'`; split `any`/`maskable` icons; added `mobile-web-app-capable` and `referrer=no-referrer`; added CSP, HSTS, `Referrer-Policy: no-referrer`, COOP, and `Permissions-Policy` in `vercel.json`. |
| **Test Suites & CI** | `web/package.json`, `web/cypress.config.ts`, `web/cypress/**`, `web/src/__tests__/{apiContracts,routing,accessibility,securityAndStealth,pwaQaResilience}.*`, `.github/**` | Added `cypress@16.5.0`, `axe-core@4.14.1`, `vitest-axe@0.1.0`; added 5 specialized Vitest suites + 4 Cypress multi-device specs + GitHub Actions QA gate + PR release checklist. |

---

## 2. Observed Verification Results (Post-Final Edit)

| Check | Command | Observed Outcome |
| :--- | :--- | :--- |
| **Vitest Full Suite** | `npm --prefix web test` | **40 test files passed (40), 286 tests passed (286)** (`0` failed, `0` skipped) — covers Unit, API Contracts, Routing, `axe-core` Accessibility, Forensic Security/Stealth, and PWA QA. |
| **Production Build** | `npm --prefix web run build` | `tsc && vite build` passed in **35.27s** (`2298 modules transformed`); `SafetyBriefingLoader` isolated into `dist/assets/SafetyBriefingLoader-C1J9hheg.js` (`12.83 kB` / `4.81 kB` gzip); PWA generated `21` precache entries (`1744.79 KiB`). |
| **Cypress Multi-Device E2E** | `npx cypress run` (against `vite preview` on `127.0.0.1:4173`) | **4 specs passed (4), 14 tests passed (14), 0 failures** (`42.19s` total, Electron 150 headless) across Android (`360×800`), iOS (`390×844`), Tablet (`768×1024`), and Desktop (`1440×900`). |
