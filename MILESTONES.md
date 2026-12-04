# Umkhuseli: The Protector — Project Milestones & Roadmap

> **Authoritative Milestones**: [GitHub Milestones (`Sankofa-Digital-Studio/Umk_Commercial`)](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestones)  
> **Delivery Board**: [GitHub Project #7 — Umk Commercial Delivery Roadmap](https://github.com/orgs/Sankofa-Digital-Studio/projects/7)  
> **Current Version**: `v2.6.2` (`M1 — v2.6.x Commercial hardening`)

---

## 1. Commercial Release Milestones (`v2.6.0+`)

```mermaid
flowchart LR
    H["v2.5.0<br/>FNB AOTY Baseline<br/>(Frozen)"] --> R26["v2.6.0<br/>Chameleon Facades<br/>(Closed)"]
    R26 --> M1["M1: v2.6.x<br/>Commercial Hardening<br/>(Active — v2.6.2)"]
    M1 --> M2["M2: Controlled<br/>Enterprise Pilot"]
    M2 --> M3["M3: Privacy &<br/>Community Pilot"]
    M3 --> M4["M4: Institutional<br/>Integrations"]
```

| Milestone | GitHub Link | Status | Exit Gate Summary | Key Epics / Issues |
|---|---|---|---|---|
| **v2.6.0 — Chameleon Facades & Android Launcher Suite** | [Milestone #1](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestone/1) | **Closed** (`2026-10-27`) | 4 decoy facades (`PowerCalc SA`, `Coco Bongo`, `GraceShare`, `Ipkiss Launcher`) and automated Vitest facade suite delivered | `#1`–`#7` (7/7 closed) |
| **M1 — `v2.6.x` Commercial Hardening** | [Milestone #3](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestone/3) | **Active (`v2.6.2`)** | Reconciled release lineage, legacy baseline gates (`#51`), security remediation (`#42`), four-facade & TCC verification, reproducible release/rollback gates, and Android/iOS UAT evidence accepted | `#8`, `#18`–`#21`, `#41`, `#42`, `#44` (closed), `#45`–`#51`, `#77`–`#81` |
| **M2 — Controlled Enterprise Pilot** | [Milestone #4](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestone/4) | **Planned (Gated by `#51`)** | Tenant isolation, operational triage, and controlled Safe Journey / Audio Sentry / carrier pilot evidence accepted with confirmed partner agreements | `#9`–`#12`, `#22`–`#30` |
| **M3 — Privacy & Community Pilot** | [Milestone #5](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestone/5) | **Planned (Gated by `#51`)** | Consented OPRF/PSI pairing, vetted responder safeguarding, bounded offline relay, and moderated ward forum pass privacy, abuse, and reliability review | `#13`–`#16`, `#31`–`#38` |
| **M4 — Institutional Integrations** | [Milestone #6](https://github.com/Sankofa-Digital-Studio/Umk_Commercial/milestone/6) | **Planned (Gated by `#51`)** | Authorized DOJ&CD court sandbox integration, qualified legal document review, and explicit submission acknowledgement validated; local export fallback retained | `#17`, `#39`–`#40` |

> [!NOTE]
> Legacy Milestone #2 (`v2.7.0 - Enterprise C2 Crisis Operations & Carrier USSD Gateway`) is superseded by **M2 — Controlled enterprise pilot** (`#4`) for granular epic tracking.

---

## 2. Active Milestone Detail: M1 — `v2.6.x` Commercial Hardening

### Completed in `v2.6.1` – `v2.6.2`
- [x] **Interactive TCC Clinical Guidance Modal (`v2.6.1`)**: Swipable forensic guidance modal and refreshed directory (`#68`, `04a935a`).
- [x] **Screen-Off Android Doze SOS Tracking (`#44` / `LEGACY-B1`)**: Room SQLite `sos_beacon_breadcrumbs` persistence, `SosTrackingPolicy` adaptive cadences + 5% emergency call reserve halt, `EmergencyBootReceiver` reboot recovery, and Android 14+ `VISIBILITY_SECRET` notification audit (`fafb396`).
- [x] **Live Survivor Onboarding & Same-Origin Face Routing (PR `#69`)**: 3-step Supabase-backed onboarding with anonymous device auth, per-user RLS, zero seeded survivor/ICE rows, and `/?face=1`–`4` (`8421`–`8424`) routing (`docs/SURVIVOR_ONBOARDING_AND_FACE_ROUTING.md`).
- [x] **Commercial Release Evidence & Governance (PR `#43`, `#67`, `#75`)**: Published `docs/COMMERCIAL_RELEASE_EVIDENCE.md`, community health files, Dependabot, Secret Scanning + Push Protection, and reconciled `RELEASE_LOG.md`.
- [x] **Web Dependency & Offline Outbox Hardening (PR `#76`)**: Remediated all critical/high web dependency vulnerabilities (0 production findings; 4 moderate dev-tool findings) and hardened authenticated offline outbox & SOS status reporting (`878d792`, `e04b9c8`).

### Remaining M1 Exit Criteria (Commercial Field Rollout Currently `Hold`)
- [ ] **Offline PWA & Hosted Delivery Proof (`#45`, `#77`, `#80`)**: Complete physical Android Chrome + iPhone Safari (browser & installed PWA) tests including warm offline reload, interrupted service-worker update, reconnect, and distinct simulation/queued/sent/failed statuses.
- [ ] **Legal Form Reconciliation (`#46`)**: Reconcile Form 2 protection-order output against current South African DoJ&CD forms with qualified review.
- [ ] **Android Vault Fail-Closed Verification (`#47`)**: Complete and verify fail-closed encryption and StrongBox/TEE degradation behavior on physical Android hardware.
- [ ] **Hardware, Permission, Launcher & Adversarial Validation (`#19`, `#20`, `#50`, `#78`, `#79`)**: Single `PowerCalc SA` release launcher entry, shortened typed SOS access, four-facade duress/exit verification, and accessibility regression checks.
- [ ] **Release Gates, Rollback & Adviser Provenance (`#18`, `#21`, `#42`, `#81`)**: Finalize rollback rehearsal, adviser APK SHA-256 provenance, and owner sign-off on remaining dev-tool dependency findings.

---

## 3. Historical Foundation Milestones (`v1.0.0` – `v2.6.0`)

| Historical Phase | Version | Delivered | Key Outcome |
|---|---|---|---|
| **Foundation 1: Stealth Facade & Launcher** | `v1.0.0` – `v2.0.0` | `2026-08-30` | Dual-persona launcher + calculator facade and rapid-exit memory scrub |
| **Foundation 2: Cryptography & Evidence Vault** | `v2.1.x` | `2026-09-25` | AES-256-GCM with 12-byte random IVs, Room encrypted persistence, BiometricPrompt |
| **Foundation 3: Zero-Data SOS & SA Directory** | `v2.2.0` – `v2.3.0` | `2026-10-25` | Tactile abort countdown, 5 ICE guardians, USSD `*120*7867#`, 9-province offline TCC directory, StrongBox prioritization |
| **Foundation 4: Form 2 Export & Municipal PWA** | `v2.4.0` | `2026-10-26` | 5-feature MVP focus, Form 2 preparation PDF exporter, realistic Eskom/municipal tariff decoy |
| **Foundation 5: FNB AOTY 2026 Hackathon MVP** | `v2.5.0` | `2026-10-27` | Frozen hackathon submission (`FNB_AOTY_2026_MVP`), Supabase RLS schema, GitHub Actions CI |
| **Commercial 1: Chameleon 4-Facade Suite** | `v2.6.0` | `2026-10-27` | 4 decoy faces (`PowerCalc SA`, `Coco Bongo Beats`, `GraceShare`, `Ipkiss Launcher`) and automated facade tests (`#1`–`#7`) |
