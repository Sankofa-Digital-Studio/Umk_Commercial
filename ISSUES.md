# Umkhuseli: The Protector — Issue Register & Triage Guide

> **Authoritative Tracker**: [GitHub Issues (`Sankofa-Digital-Studio/Umk_Commercial`)](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues)  
> **Live Delivery Board**: [GitHub Project #7 — Umk Commercial Delivery Roadmap](https://github.com/orgs/Sankofa-Digital-Studio/projects/7)  
> **Snapshot Synchronized**: `v2.6.2` (`2026-12-04`)

This document indexes the active GitHub issue structure and preserves historical engineering root-cause records. **Always consult GitHub Issues for live status, assignees, PR links, and comments.**

---

## 1. Active Issue Landscape (`v2.6.2` / M1 Hardening)

| Track | GitHub Issues | Milestone | Current State |
|---|---|---|---|
| **Historical `v2.6.0` Facade Delivery** | `#1`–`#7` | `v2.6.0` (Closed) | Closed historical delivery records; physical device validation continues under `#19` and `#50` |
| **Legacy Baseline Completion Gate (`EPIC-B0`)** | `#51`, `#44` (Closed), `#45`–`#50` | `M1 — v2.6.x Commercial hardening` | `#44` (`LEGACY-B1`, Android Doze SOS) closed in `v2.6.2`; `#45`–`#50` remain open release gates |
| **Commercial Release Assurance (`EPIC-C1`)** | `#8`, `#18`–`#21`, `#41`, `#42` | `M1 — v2.6.x Commercial hardening` | PR `#75` (`#18`) and PR `#76` (`#42`, `#45`) merged; formal closure awaits remaining M1/UAT evidence |
| **Participant UAT & Adviser Provenance** | `#77`–`#81` | `M1 — v2.6.x Commercial hardening` | Open active UAT validation across Android, iPhone Safari/PWA, launcher neutrality, and status accuracy |
| **Controlled Enterprise Pilot (`EPIC-C2`–`C5`)** | `#9`–`#12`, `#22`–`#30` | `M2 — Controlled enterprise pilot` | Backlog — gated behind `#51` (`EPIC-B0`) |
| **Privacy & Community Pilot (`EPIC-C6`–`C9`)** | `#13`–`#16`, `#31`–`#38` | `M3 — Privacy and community pilot` | Backlog — gated behind `#51` (`EPIC-B0`) |
| **Institutional Integrations (`EPIC-C10`)** | `#17`, `#39`–`#40` | `M4 — Institutional integrations` | Backlog — gated behind `#51` (`EPIC-B0`) |

---

## 2. Priority M1 Release & UAT Gates (`v2.6.2` -> Commercial Readiness)

### Legacy Blockers (`#51` — `[EPIC-B0]`)
- **Closed**: [`#44`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/44) `[LEGACY-B1]` Screen-off SOS tracking and delivery under Android Doze (delivered in `v2.6.2` commit `fafb396`).
- **Open (P0)**:
  - [`#45`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/45) `[LEGACY-B3]` Prove offline PWA and emergency-resource resilience (web outbox hardening merged in PR `#76`; physical Android Chrome / iOS Safari & hosted delivery checks remain).
  - [`#46`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/46) `[LEGACY-B4]` Reconcile protection-order documents with current South African DoJ&CD forms.
  - [`#47`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/47) `[LEGACY-B2]` Make vault encryption fail closed and verify hardware-keystore degradation on Android.
  - [`#50`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/50) `[LEGACY-B5]` Complete native hardware, permission, and adversarial safety validation.
- **Open (P1)**:
  - [`#48`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/48) `[LEGACY-B7]` Define governed TCC/SAPS field-pilot readiness and partner approvals.
  - [`#49`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/49) `[LEGACY-B6]` Establish 12-language localization and accessibility baseline.

### Commercial Release Assurance & Security (`#8`, `#41`, `#42`)
- [`#18`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/18) `[C1.1]` Reconcile `v2.6.0`–`v2.6.2` delivery evidence and release boundaries (evidence published in PR `#75` and `RELEASE_LOG.md`; formal acceptance depends on `#46`).
- [`#19`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/19) `[C1.2]` Validate camouflage, unlock, duress, and rapid-exit panic across all four facades.
- [`#20`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/20) `[C1.3]` Verify TCC clinical guidance modal and accessibility regression.
- [`#21`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/21) `[C1.4]` Establish commercial release gates and rollback evidence.
- [`#42`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/42) `[SECURITY]` Remediate audited web dependency vulnerabilities (PR `#76` reduced production audit to 0 findings and full audit to 4 moderate dev-tool findings; awaiting owner sign-off on remaining dev-tool exceptions).

### Active UAT Candidate Findings (`#77`–`#81`)
- [`#77`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/77) `[UAT]` Validate an isolated simulation candidate across Android and iPhone (`#21`, `#45`, `#50`).
- [`#78`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/78) `[UAT]` Align emergency-contact guidance and shorten typed SOS access.
- [`#79`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/79) `[UAT]` Show one PowerCalc Android launcher entry (`#19`).
- [`#80`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/80) `[UAT]` Replace unverified emergency status and clarify simulation (`#45`, `#50`).
- [`#81`](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/issues/81) `[UAT]` Record candidate release evidence and adviser APK provenance (`#18`, `#21`, PR `#75`).

---

## 3. Historical Engineering Resolutions (`v1.0.0` – `v2.6.0`)

The following baseline engineering defects were resolved and verified prior to `v2.6.2`:

| Historical ID | Summary | Component | Status |
|---|---|---|---|
| `ISSUE-001` | KSP & AGP 9.1 source-set attachment ordering for Room DAOs | `app/build.gradle.kts` | Resolved |
| `ISSUE-002` | Migrated deprecated `kotlinOptions` DSL to `compilerOptions` | Gradle / Kotlin | Resolved |
| `ISSUE-003` | Enforced unique random 12-byte IV per AES-256-GCM record (`ENC:<base64>`) | `VaultEncryptionHelper.kt` / `crypto.ts` | Resolved |
| `ISSUE-004` | Synchronous memory scrub of decrypted vault state on panic exit | `SankofaViewModel.kt` / `App.tsx` | Resolved |
| `ISSUE-005` | URI-encoded `#` in zero-airtime USSD callback (`*120*7867#`) on Android 14 | `EmergencyDispatchHelper.kt` | Resolved |
| `ISSUE-006` | Multi-tier stepped South African municipal tariff math & 20-digit STS tokens | `MunicipalPrepaidCalculator.tsx` | Resolved |
| `ISSUE-007` | Android 14+ Doze screen-off SOS persistence (`#44` / `LEGACY-B1`) | `SosTrackingPolicy` / Room DAO / `EmergencyBootReceiver` | Closed in `v2.6.2` |
| `ISSUE-011`–`016` | `v2.6.0` 4-facade Chameleon suite & automated Vitest coverage (`#1`–`#7`) | `web/src/components/*` | Closed in `v2.6.0` |

*(Former `ISSUE-008`, `ISSUE-009`, and `ISSUE-010` have been superseded by formal GitHub gate issues `#45`, `#47`, and `#46` respectively.)*

---

## 4. Issue Triage & Reporting Process

1. **Choose the right channel**:
   - **Bug report**: [`.github/ISSUE_TEMPLATE/bug_report.yml`](.github/ISSUE_TEMPLATE/bug_report.yml)
   - **Feature proposal**: [`.github/ISSUE_TEMPLATE/feature_request.yml`](.github/ISSUE_TEMPLATE/feature_request.yml)
   - **UAT finding or device test record**: [`.github/ISSUE_TEMPLATE/uat_finding.yml`](.github/ISSUE_TEMPLATE/uat_finding.yml)
   - **Documentation correction**: [`.github/ISSUE_TEMPLATE/documentation.md`](.github/ISSUE_TEMPLATE/documentation.md)
   - **Security or privacy vulnerability**: **Never open a public issue.** Use [GitHub Private Vulnerability Reporting](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/security/advisories/new) (see [`SECURITY.md`](SECURITY.md)).
2. **Apply standard labels & milestones**:
   - Priority: `priority:P0` (release/safety gate), `priority:P1` (pilot prerequisite), `priority:P2` (subsequent capability)
   - Status: `status:backlog`, `status:in-progress`, `status:in-review`, `status:qa-uat`, `status:blocked`
   - Milestone: assign to `M1`–`M4` matching [GitHub Milestones](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestones)
3. **Link every PR**: Cite the GitHub issue number using `Tracks #<num>` (for partial/staged progress) or `Closes #<num>` (only when all acceptance criteria are verified).
