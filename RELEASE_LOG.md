# Umkhuseli: The Protector (Sankofa Safe) — Release Log & Lineage

This document records the release lineage, demarcation between the archived FNB App of the Year 2026 hackathon baseline (`v2.5.0`) and the active commercial continuation (`v2.6.0`–`v2.6.2`), and current release governance in [`Sankofa-Digital-Studio/Umk_Commercial`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial).

> [!IMPORTANT]
> **Repository Visibility & License Reconciliation (Tracks Issue `#18`)**:
> Earlier drafts of this file described `v2.6.0+` as hosted on a closed private repository (`SankofaDigital/Umkhuseli-Core.git`). In reality, the active commercial continuation is hosted publicly at **`https://github.com/Sankofa-Digital-Studio/Umk_Commercial`**, and its source code is licensed under the **[Apache License 2.0](LICENSE)** (product names, logos, and trademarks remain reserved by Sankofa Digital Studio).
>
> For exact commit-level verification evidence and current release-gate disposition (**Hold**), see [`docs/COMMERCIAL_RELEASE_EVIDENCE.md`](docs/COMMERCIAL_RELEASE_EVIDENCE.md).

---

## 1. Release Demarcation Matrix

| Release Tag | Commit / Lineage | Status | Repository & License | Summary |
|---|---|---|---|---|
| **`v2.6.2`** *(Latest)* | `main` (v2.6.2 hardening through PR `#76`) | **Commercial Hardening (Hold for Field UAT)** | `Sankofa-Digital-Studio/Umk_Commercial` (Public, Apache-2.0) | Screen-off Doze SOS tracking (`#44`), dynamic Supabase survivor onboarding, 4 same-origin face routes (`?face=1`–`4`), authenticated offline outbox (`#76`), web dependency remediation (`#42`), repo governance & evidence (`#43`, `#67`, `#75`) |
| **`v2.6.1`** | `c2c87d9` | Released | `Sankofa-Digital-Studio/Umk_Commercial` (Public, Apache-2.0) | Interactive TCC forensic clinical guidance modal, strict TypeScript build fixes, release pipeline script |
| **`v2.6.0`** | `e6410b7` | Released | `Sankofa-Digital-Studio/Umk_Commercial` (Public, Apache-2.0) | "The Mask" 4-facade Chameleon camouflage suite (PowerCalc SA, Coco Bongo Beats, GraceShare/Daily Verse SA, Ipkiss Launcher) & `ishekomberera.vercel.app` preview |
| **`v2.5.0`** / **`FNB_AOTY_2026_MVP`** | `080a213` | Frozen Hackathon Baseline | Historical FNB AOTY 2026 submission baseline | 5-feature MVP baseline (Chameleon Disguise, ECTA Sec 15 Vault, Duress `9999` SOS, Form 2 DVA Preparation Pack, Offline 9-Province TCC Navigator) |
| **`v2.4.0`** | Tag `v2.4.0` | Historical | Baseline lineage | Mentor-feedback realignment to 5 definitive MVP features |
| **`v2.3.0`** | Tag `v2.3.0` | Historical | Baseline lineage | Android 14+ Doze foreground service, StrongBox HSM prioritization, encrypted offline outbox |
| **`v2.1.8`** | Tag `v2.1.8` | Historical | Baseline lineage | Initial Web PWA municipal decoy calculator & Gradle wrapper CI entry point |

---

## 2. Commercial Continuation Releases (`v2.6.0` – `v2.6.2`)

### Release `v2.6.2` — Doze SOS Persistence, Live Onboarding & Web Release Hardening (`2026-12-04`)

- **Android Version**: `versionName = "2.6.2"`, `versionCode = 6` (`app/build.gradle.kts`)
- **Web Version**: `"2.6.2"` (`web/package.json`)
- **Production Web Preview**: `https://ishekomberera.vercel.app`
- **Archived APK Digest**: `PowerCalc_SA_v2.6.2.apk` SHA-256 `8f7ee53f9669136ad8d493836bc771162ccfdc4c7a3293c6679714cd6ed6f83b` (signing provenance and fresh device UAT tracked in `#77`–`#81`)
- **Key Deliverables**:
  1. **Android Doze SOS Tracking (`LEGACY-B1`, closed `#44`)**: Room SQLite `sos_beacon_breadcrumbs` persistence, `SosTrackingPolicy` (72h cap, adaptive burst/movement/Doze/low-battery cadences, 5% emergency call reserve halt), `EmergencyBootReceiver` reboot recovery, and Android 14+ `VISIBILITY_SECRET` camouflaged foreground notification (`fafb396`).
  2. **Dynamic Survivor Onboarding & Same-Origin Faces (PR `#69`)**: 3-step Supabase-backed onboarding (anonymous device auth, per-user RLS, zero seeded survivor/ICE rows), same-origin `?face=1`–`4` routing (`8421`–`8424`), and verified guardian beacon telemetry (`docs/SURVIVOR_ONBOARDING_AND_FACE_ROUTING.md`).
  3. **Offline Outbox & SOS Status Honesty (PR `#76`)**: Authenticated outbox items, retention of failed/unacknowledged dispatches, expiry guards, and clear separation between server registration and unverified recipient delivery (`e04b9c8`).
  4. **Web Dependency Security Remediation (PR `#76`, tracks `#42`)**: Upgraded Vite 7, Vitest 4, `vite-plugin-pwa` 2, `jspdf` 4.2.1, and Gradle/Actions tooling. Live `npm audit --omit=dev` reports **0 production findings**; full audit reports 4 moderate dev/build-tool findings (0 critical, 0 high).
  5. **Commercial Governance & Evidence (PR `#43`, `#67`, `#75`)**: Reconciled release evidence (`docs/COMMERCIAL_RELEASE_EVIDENCE.md`), community standards, Dependabot, Secret Scanning + Push Protection, and UAT tracking issues `#77`–`#81`.
- **Verification & Open Gates**:
  - GitHub Actions CI Matrix (`47250897326` on `main`): **PASSED** (Android unit tests + debug APK build; Web 262 Vitest tests across 35 suites + production build).
  - **Commercial Field Rollout Disposition: `Hold`** — open gates include `#45` (physical Android Chrome / iOS Safari offline PWA & hosted delivery), `#46` (current South African DoJ&CD protection-order form reconciliation), `#47` (Android fail-closed vault verification on hardware), `#50` (hardware/permission/adversarial safety validation), and `#77`–`#81` (UAT candidate verification & adviser provenance).

---

### Release `v2.6.1` — TCC Clinical Guidance Modal & Build Hardening (`2026-10-30`)

- **Git Tag**: `v2.6.1` (`c2c87d9`)
- **Highlights**:
  - Interactive Thuthuzela Care Centre (TCC) forensic badges with swipable service guidance modal (`66a1888`, `04a935a`).
  - Strict TypeScript compilation fixes for production Vercel builds (`e6410b7`).
  - Automated release helper (`web/scripts/release-and-push.mjs`).
- **Pending Verification**: Accessibility, offline guidance, and qualified clinical review remain tracked in Issue `#20`.

---

### Release `v2.6.0` — "The Mask" Chameleon Facades & Android Launcher Suite (`2026-10-27`)

- **Git Tag**: `v2.6.0` (`e6410b7`)
- **Highlights**:
  - Delivered 4 Chameleon camouflage facades: **Face 1** (`PowerCalc SA`), **Face 2** (`Coco Bongo Beats`), **Face 3** (`GraceShare Bible SA` / `Daily Verse SA`), and **Face 4** (`Ipkiss Minimalist Launcher`).
  - Unified covert unlock (`8426`, `*#8426#`, `08:42`, multi-tap gestures) and silent duress (`9999`, `*#9999#` MMI decoy, 4s Favorite Heart hold) with rapid-exit memory scrubbing.
  - Closed historical delivery issues `#1`–`#7` under Milestone 1 (`v2.6.0`); physical device validation across facades remains tracked in `#19` and `#50`.

---

## 3. Historical Hackathon Baseline (`v2.5.0` / `FNB_AOTY_2026_MVP`)

- **Git Tag**: `v2.5.0`, `FNB_AOTY_2026_MVP` (`080a2136c228c903ca3d5fe5188eed774d83a237`)
- **Published**: October 27, 2026
- **Scope**: Frozen 5-feature MVP submission for the First National Bank App of the Year 2026 Hackathon:
  1. Chameleon Camouflage & Rapid Panic Exit (*PowerCalc SA* + *Sankofa Wisdom Launcher*)
  2. Local AES-256-GCM & SHA-256 Hash-Chained Evidence Vault (ECTA Section 15 preparation aid)
  3. Loadshedding-Resilient Emergency Dispatch & Duress PIN `9999`
  4. Structured Form 2 DVA Protection Order Preparation Pack (review aid for Magistrates Court clerks)
  5. Offline 9-Province Thuthuzela Care Centre (TCC) & 72-Hour PEP Navigator
- **Archived Specs**: Preserved in `public/FINAL_MVP_DOCUMENTATION_INDEX.md` and `docs/*_FINAL_MVP.md`.

---

## 4. Planned Commercial Milestones (`M2` – `M4`)

Post-hardening commercial capabilities are tracked transparently as GitHub Epics and Milestones (not claimed as production-ready until their respective gates close):

- **M1 — `v2.6.x` Commercial Hardening**: `#8` (`C1.1`–`C1.4`), `#42`, `#51` (`#45`–`#50`), `#77`–`#81`
- **M2 — Controlled Enterprise Pilot**: `#9` (Enterprise Crisis Operations Centre), `#10` (Safe Journey Corridor Sentinel), `#11` (Audio Sentry On-Device Classifier), `#12` (Carrier Zero-Airtime & VAS Integration)
- **M3 — Privacy & Community Pilot**: `#13` (Private Guardian Pairing / OPRF PSI), `#14` (Vetted Responder Network), `#15` (P2P Offline Sharing / Relay), `#16` (Pseudonymous Ward-Level Forum)
- **M4 — Institutional Integrations**: `#17` (DOJ&CD Court E-Filing Integration)

See [GitHub Milestones](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestones) and [GitHub Project #7](https://github.com/orgs/Sankofa-Digital-Studio/projects/7) for live status.

---

## 5. Maintainer & Licensing

- **Maintainer**: Sankofa Digital Studio — Ntula Otto Thoso (`@OhhttooeXCIV`)
- **Contact**: `thosontula@gmail.com`
- **Source License**: [Apache License 2.0](LICENSE) (trademarks, branding, and product names remain reserved by Sankofa Digital Studio)
