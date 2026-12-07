# User Acceptance Testing (UAT) Criteria — All Audiences & Multi-Device PWA Matrix

**App:** `Umk-Commercial` (*PowerCalc SA — Prepaid Utility Portal*)  
**Target Platforms:** Android (360×800), iOS Safari PWA (390×844), Tablet (768×1024), Desktop (1440×900)  
**Audience Groups:** Competitors · Tech-Centric User · First-Time Tech User · Highly Volatile Survivor  

---

## 1. Audience-Driven UAT Criteria & Automated Traceability

| UAT ID | Audience Group | Dimension | Acceptance Criteria | Devices | Automated Verification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-COMP-01** | Competitors | UI/UX & Plausibility | Cold landing renders 100% authentic South African municipal electricity portal with zero safety/GBV modals, buttons, or footer exit links. | Android, iOS, Tablet, Desktop | `securityAndStealth.test.tsx`, `01-decoy-utility-and-stealth.cy.ts` |
| **UAT-COMP-02** | Competitors | Multi-Face & PWA | PWA manifest supports `orientation: 'any'`, separate `any`/`maskable` icons, and neutral `?diag=` shortcuts; Chameleon faces `?face=1..4` render cleanly. | Android, iOS, Tablet, Desktop | `pwaQaResilience.test.ts`, `03-routing-and-chameleon-faces.cy.ts` |
| **UAT-TECH-01** | Tech-Centric | Security & CSP | Production headers enforce CSP, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `HSTS`, `Permissions-Policy`, `nosniff`, without deprecated `X-XSS-Protection`. | Desktop, Android, iOS | `securityAndStealth.test.tsx` |
| **UAT-TECH-02** | Tech-Centric | API & Zero-Knowledge | `vaultIncident()` never sends plaintext `rawNarrativeForAi` fallback; offline writes buffer to `pcalc_sync_buffer`; `get-beacon` validates UUIDv4 and sets `Cache-Control: no-store, private`. | All | `apiContracts.test.ts` |
| **UAT-TECH-03** | Tech-Centric | Accessibility (WCAG AA) | `axe-core` reports zero critical/serious violations across Calculator, Error 30 modal, and Safe Haven; skip link works; `role="tablist"` supports `ArrowLeft`/`ArrowRight`/`Home`/`End`; `motion-reduce:animate-none` applied. | Desktop, Tablet, Mobile | `accessibility.test.tsx`, `04-accessibility-and-pwa-qa.cy.ts` |
| **UAT-TECH-04** | Tech-Centric | Forensic Storage | `localStorage` uses `pcalc_display_profile` (never `umkhuseli_active_disguise`); `BroadcastChannel` uses `pcalc_tariff_sync`; panic exit scrubs `pcalc_last_beacon`. | All | `securityAndStealth.test.tsx`, `02-covert-triggers-and-duress.cy.ts` |
| **UAT-FTU-01** | First-Time User | Math & Conversion | `R30`, `R200`, `R500` purchases compute accurate 15% VAT (`(G*0.15)/1.15`), net Rand, kWh, and 20-digit STS token across all 6 municipalities — `R30` NEVER triggers duress. | Android, iOS, Tablet, Desktop | `calculator.test.tsx`, `01-decoy-utility-and-stealth.cy.ts` |
| **UAT-FTU-02** | First-Time User | Mobile Ergonomics | Zero horizontal overflow (`scrollWidth <= innerWidth`) across all 4 viewports; quick-amount preset buttons render in 3-col mobile grid with `min-h-[44px]` touch targets. | Android, iOS, Tablet | `accessibility.test.tsx`, `01-decoy-utility-and-stealth.cy.ts`, `04-accessibility-and-pwa-qa.cy.ts` |
| **UAT-FTU-03** | First-Time User | Privacy & Offline | Cold load never auto-prompts Geolocation; calculations & Water/Energy/Solar/STS tabs work 100% offline during Stage 6 loadshedding. | Android, iOS | `pwaQaResilience.test.ts`, `01-decoy-utility-and-stealth.cy.ts` |
| **UAT-SURV-01** | Volatile Survivor | Covert Unlock & Duress | PIN `8426`/`1234` or 3-tap shield unlocks Safe Haven; PIN `9999` dispatches silent SOS and renders `STS Error 30` + coherent `Purchase Amount: R200` matching `78.3 kWh`. | Android, iOS, Tablet, Desktop | `camouflageTriggers.test.tsx`, `02-covert-triggers-and-duress.cy.ts` |
| **UAT-SURV-02** | Volatile Survivor | 0ms Panic & Discretion | `Escape`, `visibilitychange`, `deviceorientation`, `userproximity`, and root double-tap restore decoy in `0ms` and scrub vault RAM + `pcalc_last_beacon`; `ULTRA_DISCREET` suppresses permission toasts. | Android, iOS, Desktop | `camouflageTriggers.test.tsx`, `notificationSafetyManager.test.ts`, `02-covert-triggers-and-duress.cy.ts` |
| **UAT-SURV-03** | Volatile Survivor | Routing & Guarded Beacon | `/?diag=support-desk` opens Safe Haven SOS tab & strips query params; `/?track=<invalid>` fails closed without exposing live status. | All | `routing.test.tsx`, `guardianTrackerView.test.tsx`, `03-routing-and-chameleon-faces.cy.ts` |
