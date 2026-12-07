# _bEtaMobiX Release Gate Checklist (`Umk-Commercial`)

## Pre-Release Verification (NO AUTOPILOT)
- [ ] **Cold-Start Stealth:** Fresh landing renders ONLY the configured decoy face; `SafetyBriefingLoader` is never auto-opened.
- [ ] **Public DOM Hygiene:** Zero occurrences of `"Distress Codes"`, `"Distress Numbers Guide"`, `"Quick exit"`, `"Umkhuseli"`, or `"Access cheatsheet"` in public calculator header/footer/sidebar.
- [ ] **Duress & Math Coherency:** `R30` calculates normally (never triggers duress); PIN `9999` triggers silent SOS + `STS Error 30` + coherent `R200` receipt.
- [ ] **Forensic Storage & Channel Hygiene:** `localStorage` uses `pcalc_display_profile` / `pcalc_sync_buffer`; `BroadcastChannel` uses `pcalc_tariff_sync`; `0ms` panic exit scrubs `pcalc_last_beacon` and vault RAM.
- [ ] **Zero-Knowledge Vault:** `vaultIncident()` does not transmit plaintext `rawNarrativeForAi` fallback.
- [ ] **Edge Security Headers:** `vercel.json` enforces CSP, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `HSTS`, `COOP`, `Permissions-Policy`, and `nosniff`.
- [ ] **WCAG 2.2 AA & Multi-Device PWA:** `axe-core` reports 0 critical/serious violations; Cypress passes on Android (`360×800`), iOS (`390×844`), Tablet (`768×1024`), and Desktop (`1440×900`).

## Automated Evidence
- Vitest Unit / API / Routing / A11y / Security / QA: `npm --prefix web test`
- Production Build: `npm --prefix web run build`
- Cypress Multi-Device E2E: `npm --prefix web run test:e2e`
